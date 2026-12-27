/**
 * Görev HAZIR-24 (madde 8): hazır karakter sihirbazda düzenlenirken. Seviye değişince dokunulmamış seçimler plandan (`hazir.ts`) gelir,
 * oyuncunun değiştirdiği kalır: her alan üç yönlü birleşir (eski seviyenin planı, şimdiki seçim, yeni seviyenin planı). İz karakterin
 * taslağında (`hazirIz`): `ekle` oyuncunun seçtiği, `cikar` planından çıkardığı, `bekleyen` bu seviyede seçilemeyen (seviye çıkınca döner),
 * `dolgu` boş hakkı dolduran öneri, `dusen` yer kalmadığı için gelmeyen plan seçimi. Sınıf değişince dokunulmamış her şey öneri yolundan.
 * Plan ve şablon değişmez; kayda iz yazılmaz. Saf; tembel parça.
 */
import { getClass, monsters, spells, weapons } from '../../data';
import { altSinifSekli, eligibleForms, shapeLimits } from '../../battle/druid';
import { ABILITIES, type Ability } from '../../rules/abilities';
import { ASI_FEAT, isStyleChoice, type Advancement } from '../../rules/advancement';
import { backgroundSkills, bonusesOf, originFeatOf } from '../../rules/backgrounds';
import { classSkillTotal, expertiseKit, newCharacter, spellCounts, spellLimits, spellOptions, suggestedScores, withSkills, type SavedCharacter } from '../../rules/builder';
import { classKit } from '../../rules/classFeatures';
import { invocationSlots, parseInvocation } from '../../rules/invocations';
import { aileEsyasiMi, anaAilesiniOturt, evreEsyasi, onerilenTakim, TAKIM_YERLERI, yadigarDonanimi, yerdeki } from '../../rules/altSinifEsya';
import { esyaKazan, girdiAdi, kusan, kusanmaEsyasi, kusanmaTuruAd, silahGirdileri } from '../../rules/kusanma';
import { masteryRight } from '../../rules/mastery';
import { isMulticlass } from '../../rules/multiclass';
import { attunementCount, maxAttuned, proficientSkills, type CharacterSheet } from '../../rules/stats';
import type { Skill } from '../../rules/skills';
import { findSubclass, subclassForGender } from '../../rules/subclasses';
import { afterStep, reSuggestAfterSubclass, recommendedSkills, recommendedSpells, withCountedChoices, withExpertise, withMasteries, withRecommendedAsi, withSpeciesSkills, withSuggestions, yerDegis } from '../builderDefaults';
import { silahlarAt, HAZIRLAR, esyalarAt, esyayiVer, hazirKarakter, type HazirPlan } from './hazir';

type Iz = NonNullable<SavedCharacter['hazirIz']>;
const planOf = (iz: Iz | undefined): HazirPlan | undefined => HAZIRLAR.find((p) => p.id === iz?.id);
const ilkHal = (p: HazirPlan, c: SavedCharacter, level: number): SavedCharacter => hazirKarakter(p, { seviye: level, esyali: c.hazirIz!.esyali, id: c.id });

/** "Hazır hâline dön": planın bu seviyedeki hâli (ad, tür ve görünüm dahil). */
export function hazirHali(c: SavedCharacter, takenNames?: readonly string[]): SavedCharacter | null {
  const p = planOf(c.hazirIz);
  return p ? hazirKarakter(p, { seviye: c.sheet.level, esyali: c.hazirIz!.esyali, id: c.id, ...(takenNames ? { takenNames } : {}) }) : null;
}

/** Alan sırasından bağımsız yazım (seviye yuvası seçimi). */
const yuva = (a: Advancement): string => { const { level, featId, abilities, ...rest } = a; return JSON.stringify({ level, featId, ...(abilities ? { abilities: Object.fromEntries(ABILITIES.filter((k) => abilities[k]).map((k) => [k, abilities[k]])) } : {}), ...rest }); };
const seviyeOf = (n: string): number => spells.find((x) => x.name === n)?.level ?? 0;

/** Seviyeyle değişen liste alanları (hepsi yazı listesi). `canta/` öneki: taşınan, takılı olmayan eşya. */
const oku = ({ classSkills, sheet: s }: SavedCharacter): Record<string, string[]> => ({
  beceri: classSkills, uzmanlik: s.expertise ?? [], ustalik: s.weaponMasteries ?? [], metamagic: s.metamagic ?? [], invocation: s.invocations ?? [], bicim: s.wildShapeForms ?? [],
  buyu: s.spellNames ?? [], kitap: s.spellbook ?? [], ilerleme: (s.advancements ?? []).map(yuva), secim: Object.entries(s.featureChoices ?? {}).map(([k, v]) => `${k}=${v}`),
  silah: (s.weapons ?? []).filter((w) => !w.esya).map((w) => w.name), esya: [...s.itemNames, ...(s.canta ?? []).map((n) => `canta/${n}`)],
});

/**
 * Seviye değişti: `null` ise karakter artık planın yolunda değil (sınıf ya da alt sınıf değişmiş, çoklu sınıf): var olan öneri yolu çalışır.
 */
export function hazirSeviye(c: SavedCharacter, level: number): SavedCharacter | null {
  const p = planOf(c.hazirIz);
  if (!p || isMulticlass(c.sheet)) return null;
  const once = ilkHal(p, c, c.sheet.level), yeni = ilkHal(p, c, level);
  if (c.sheet.classId !== p.sinif || (c.sheet.subclassId ?? '') !== (once.sheet.subclassId ?? '')) return null;
  // Planın alt sınıfı bu cinsiyete kapalı (Karadul): öneri yolu.
  if (kapali(p, c.sheet.gender)) return null;
  const cur = oku(c), eski = oku(once), hedef = oku(yeni);
  const iz0 = c.hazirIz!.alan ?? {};
  const ekle: Record<string, string[]> = {}, cikar: Record<string, string[]> = {}, bekleyen: Record<string, string[]> = {};
  for (const f of Object.keys(cur)) {
    const a = iz0[f] ?? {}, now = cur[f]!, was = eski[f]!;
    ekle[f] = [...new Set([...now.filter((x) => !was.includes(x) && !a.dolgu?.includes(x)), ...(a.ekle ?? []).filter((x) => was.includes(x) && now.includes(x)), ...(a.bekleyen ?? [])])];
    cikar[f] = [...new Set([...was.filter((x) => !now.includes(x) && !a.dusen?.includes(x)), ...(a.cikar ?? []).filter((x) => !was.includes(x))])];
  }
  // ALT-SINIF-ESYA: oyuncunun çıkardığı sınıf silahı öbür evresiyle de geri gelmez.
  for (const mi of TAKIM_YERLERI.map((yer) => (n: string) => kusanmaEsyasi(n)?.yer === yer)) if (cikar.esya!.some(mi)) cikar.esya = [...new Set([...cikar.esya!, ...hedef.esya!.filter(mi)])];
  /** Planın yeni hâli + oyuncunun değişiklikleri; bu seviyede uymayan seçim bekler, fazlası plandan düşer. */
  const birlestir = (f: string, uyar: (x: string) => boolean = () => true, hak = Infinity): string[] => {
    bekleyen[f] = ekle[f]!.filter((x) => !uyar(x));
    const benim = ekle[f]!.filter(uyar), plan = hedef[f]!.filter((x) => !cikar[f]!.includes(x) && !benim.includes(x));
    const kalan = plan.slice(0, Math.max(0, hak - benim.length));
    return [...kalan, ...benim].slice(0, hak);
  };

  /** Bu seviyede hakkı olmayan alan: oyuncunun seçimi bekler. */
  const bekle = (f: string): undefined => { birlestir(f, () => false, 0); return undefined; };

  let out: SavedCharacter = { ...c, sheet: { ...c.sheet, level } };
  const put = (patch: Partial<CharacterSheet>) => { out = { ...out, sheet: { ...out.sheet, ...patch } }; };
  if (yeni.sheet.subclassId) put({ subclassId: yeni.sheet.subclassId }); else { const { subclassId: _s, ...rest } = out.sheet; out = { ...out, sheet: rest }; }
  // Sınıf özelliklerinin seçenekleri (anahtar başına tek değer).
  const erken = (x: string) => p.secim.some(([k, , a]) => x.startsWith(`${k}=`) && a > level);
  const secim = birlestir('secim', (x) => !erken(x));
  put({ featureChoices: secim.length ? Object.fromEntries(secim.map((x) => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; })) : undefined });

  put({ advancements: ilerleme(birlestir('ilerleme', (x) => (JSON.parse(x) as Advancement).level <= level).map((x) => JSON.parse(x) as Advancement), out.sheet, new Set(ekle.ilerleme)) });
  out = { ...out, sheet: withRecommendedAsi(out.sheet) };

  const bg = backgroundSkills(out.sheet);
  const beceri = birlestir('beceri', (x) => !bg.includes(x as Skill), classSkillTotal(out.sheet)) as Skill[];
  for (const k of recommendedSkills(p.sinif, level, out.sheet.subclassId, bg)) if (beceri.length < classSkillTotal(out.sheet) && !beceri.includes(k) && !out.otherSkills.includes(k)) beceri.push(k);
  out = withSpeciesSkills({ ...out, classSkills: beceri });
  const yetkin = proficientSkills(withSkills(out).sheet);
  put({ expertise: birlestir('uzmanlik', (x) => yetkin.includes(x as Skill), expertiseKit(out.sheet).expertise) as Skill[] });
  out = withExpertise(out);
  put({ weaponMasteries: birlestir('ustalik', undefined, masteryRight(out.sheet)?.count ?? 0) });
  donat(p, out, once, yeni, level, birlestir, ekle, put);
  out = withMasteries(out);

  const kit = classKit(p.sinif, level, out.sheet.subclassId, out.sheet.featureChoices);
  put({ metamagic: kit.metamagic ? birlestir('metamagic', undefined, kit.metamagic.count) : bekle('metamagic') });
  const inv = invocationSlots(p.sinif, level);
  put({ invocations: inv ? birlestir('invocation', (x) => (inv.list.find((v) => v.id === parseInvocation(x)[0])?.minLevel ?? 99) <= level, inv.count) : bekle('invocation') });
  buyuler(p, () => out.sheet, level, birlestir, put);
  if (kit.metamagic || inv) out = withCountedChoices(out);
  const ws = kit.usable.find((u) => u.effect.kind === 'wildShape');
  if (ws) {
    const ek = altSinifSekli(p.sinif, out.sheet.subclassId, level), uygun = eligibleForms(monsters, ws, level, undefined, ek).map((m) => m.id), hak = shapeLimits(ws, level, ek)!.known;
    const bicim = birlestir('bicim', (x) => uygun.includes(x), hak);
    put({ wildShapeForms: [...bicim, ...uygun.filter((x) => !bicim.includes(x))].slice(0, hak) });
  } else put({ wildShapeForms: bekle('bicim') });

  const son = oku(out), alan: NonNullable<Iz['alan']> = {};
  for (const f of Object.keys(cur)) {
    const k = { ekle: ekle[f]!.filter((x) => !bekleyen[f]?.includes(x)), cikar: cikar[f]!, bekleyen: bekleyen[f] ?? [], dolgu: son[f]!.filter((x) => !hedef[f]!.includes(x) && !ekle[f]!.includes(x)), dusen: hedef[f]!.filter((x) => !son[f]!.includes(x) && !cikar[f]!.includes(x)) };
    const dolu = Object.fromEntries(Object.entries(k).filter(([, v]) => v.length));
    if (Object.keys(dolu).length) alan[f] = dolu;
  }
  // Oyuncu Pact of the Blade'i planından ayrı seçtiyse ana silahı da ona uyar ve planın ana silahıyla birlikte evre atlar.
  const evresi = (s: CharacterSheet) => kusanmaEsyasi(yerdeki(s, 'ana') ?? '')?.evre, planda = evresi(out.sheet) === evresi(once.sheet) ? evresi(yeni.sheet) : undefined;
  return { ...out, sheet: anaAilesiniOturt(c.sheet, out.sheet, planda), hazirIz: { id: p.id, esyali: c.hazirIz!.esyali, ...(Object.keys(alan).length ? { alan } : {}) } };
}

type Birlestir = (f: string, uyar?: (x: string) => boolean, hak?: number) => string[];

/** Oyuncunun değişikliğiyle bozulan plan yuvası (skoru 20'yi aşan artış, zaten alınmış feat) boşalır; öneri doldurur. */
function ilerleme(list: Advancement[], s: CharacterSheet, benim: Set<string>): Advancement[] {
  const skor = Object.fromEntries(ABILITIES.map((a) => [a, s.baseScores[a] + (bonusesOf(s)[a] ?? 0)])) as Record<Ability, number>;
  const alinan = new Set([s.speciesFeat, originFeatOf(s), ...list.filter((a) => benim.has(yuva(a))).map((a) => a.featId)].filter((x) => x && x !== ASI_FEAT));
  const out: Advancement[] = [], stil = list.filter((a) => isStyleChoice(a.featId)), diger = list.filter((a) => !isStyleChoice(a.featId)).sort((a, b) => a.level - b.level);
  for (const a of diger) {
    const tavan = a.level >= 19 ? 30 : 20;
    const uyar = benim.has(yuva(a)) || (!alinan.has(a.featId) && ABILITIES.every((k) => !a.abilities?.[k] || skor[k] + (a.abilities[k] ?? 0) <= tavan));
    if (!uyar) continue;
    out.push(a);
    for (const k of ABILITIES) skor[k] += a.abilities?.[k] ?? 0;
  }
  return [...stil, ...out].sort((a, b) => a.level - b.level);
}

/** Zırh, kalkan, silah ve eşya: plandan gelenler, sonra oyuncunun kendi seçimleri (onlar üstün). */
function donat(p: HazirPlan, c: SavedCharacter, once: SavedCharacter, yeni: SavedCharacter, level: number, birlestir: Birlestir, ekle: Record<string, string[]>, put: (x: Partial<CharacterSheet>) => void) {
  const s0 = c.sheet, a = once.sheet, b = yeni.sheet;
  const zirhBenim = s0.armorName !== a.armorName, kalkanBenim = !!s0.shield !== !!a.shield;
  const silah = birlestir('silah'), esya = birlestir('esya');
  const planSilah = silahlarAt(p, level).filter((n) => silah.includes(n) || !oku(yeni).silah!.includes(n));
  const { canta: _c, esyaTaban: _t, offHand: _o, ...rest } = s0;
  let s: CharacterSheet = { ...rest, itemNames: [], armorName: zirhBenim ? s0.armorName : b.armorName, shield: kalkanBenim ? s0.shield : b.shield, weapons: planSilah.map((name) => ({ name })), ...(p.yanEl && planSilah.includes(p.yanEl) ? { offHand: p.yanEl } : {}) };
  const benimEsya = ekle.esya!, uyum = (list: string[]) => attunementCount([...list, ...benimEsya.filter((x) => !x.startsWith('canta/'))]);
  for (const e of c.hazirIz!.esyali ? esyalarAt(p, level) : []) {
    const tur = kusanmaTuruAd(e.ad);
    if (!esya.includes(e.ad) || benimEsya.includes(e.ad) || (tur === 'zirh' && zirhBenim) || (tur === 'kalkan' && kalkanBenim) || uyum([...s.itemNames, e.ad]) > maxAttuned(s)) continue;
    s = esyayiVer(s, e);
  }
  for (const n of ekle.silah!) if (!(s.weapons ?? []).some((w) => w.name === n)) s = { ...s, weapons: [...(s.weapons ?? []), { name: n }] };
  for (const n of benimEsya) {
    if (n.startsWith('canta/')) s = { ...s, canta: [...(s.canta ?? []), n.slice(6)], ...(s0.esyaTaban?.[n.slice(6)] ? { esyaTaban: { ...s.esyaTaban, [n.slice(6)]: s0.esyaTaban[n.slice(6)]! } } : {}) };
    else s = kusan(s, n, s0.esyaTaban?.[n] ? { taban: s0.esyaTaban[n]! } : {});
  }
  if (s0.offHand !== a.offHand) { const { offHand: _x, ...r } = s; s = s0.offHand ? { ...r, offHand: s0.offHand } : r; }
  // Oyuncu değiştirmediyse pact silahı planınkidir (Pakt Kılıcı evre atlayınca o da).
  const pact = s0.pactWeapon === a.pactWeapon && b.pactWeapon && silahGirdileri(s).some((w) => girdiAdi(w) === b.pactWeapon) ? b.pactWeapon : s0.pactWeapon;
  put({ canta: undefined, esyaTaban: undefined, offHand: undefined, ...s, ...(pact ? { pactWeapon: pact } : {}) });
}

function buyuler(p: HazirPlan, sheet: () => CharacterSheet, level: number, birlestir: Birlestir, put: (x: Partial<CharacterSheet>) => void) {
  const s = sheet(), lim = spellLimits(p.sinif, level, s.featureChoices, s.invocations, s.subclassId);
  if (!lim.cantrips && !lim.prepared) return;
  const liste = new Set(spellOptions(p.sinif, level, s.subclassId));
  const uyar = (n: string) => seviyeOf(n) <= lim.maxLevel && liste.has(n);
  if (lim.spellbook !== null) put({ spellbook: birlestir('kitap', uyar, lim.spellbook) });
  put({ spellNames: birlestir('buyu', uyar) });
  /** Hak aşılırsa plandan en düşük seviyelisi düşer, eksik kalırsa öneri yolu doldurur. */
  const fazla = (cantrip: boolean) => { const n = spellCounts(sheet()); return cantrip ? n.cantrips - lim.cantrips : n.prepared - lim.prepared; };
  const planBuyu = new Set(p.buyu.map(([n]) => n));
  for (const cantrip of [true, false]) {
    while (fazla(cantrip) > 0) {
      const x = [...sheet().spellNames!].filter((n) => (seviyeOf(n) === 0) === cantrip).sort((a, b) => Number(planBuyu.has(b)) - Number(planBuyu.has(a)) || seviyeOf(a) - seviyeOf(b))[0]!;
      put({ spellNames: sheet().spellNames!.filter((n) => n !== x) });
    }
    if (fazla(cantrip) === 0) continue;
    const aday = [...recommendedSpells(sheet(), { ...sheet(), level: Math.max(1, level - 1) }).spellNames, ...recommendedSpells({ ...sheet(), spellNames: [] }).spellNames];
    for (const n of new Set(aday)) {
      if (fazla(cantrip) >= 0) break;
      if ((seviyeOf(n) === 0) !== cantrip || !uyar(n) || sheet().spellNames!.includes(n) || (!cantrip && lim.spellbook !== null && !sheet().spellbook!.includes(n))) continue;
      put({ spellNames: [...sheet().spellNames!, n] });
    }
  }
}

/** Sınıf değişti: oyuncunun dokunduğu kimlik, puan, geçmiş ve eşya kalır; kalanı yeni sınıfa göre öneri yolundan (planın sınıfına dönünce plandan). */
export function hazirSinif(c: SavedCharacter, classId: string, takenNames: readonly string[] = []): SavedCharacter | null {
  const p = planOf(c.hazirIz);
  if (!p || !getClass(classId)) return null;
  const s = c.sheet, ilk = ilkHal(p, c, s.level), a = ilk.sheet, bos = newCharacter(c.id);
  const kimlik: Partial<CharacterSheet> = { name: s.name, raceId: s.raceId, level: s.level, ...(s.gender ? { gender: s.gender } : {}), ...(s.skinTone ? { skinTone: s.skinTone } : {}), ...(s.exileCulture ? { exileCulture: s.exileCulture } : {}), ...(s.lineageId ? { lineageId: s.lineageId } : {}),
    ...(s.celestialAwakening ? { celestialAwakening: s.celestialAwakening } : {}), ...(s.classId === p.sinif && s.speciesFeat && s.speciesFeat !== a.speciesFeat ? { speciesFeat: s.speciesFeat } : {}) };
  // Oyuncunun puanı: planınkinden (başka sınıftayken o sınıfın önerisinden) farklıysa kalır.
  const onceki = s.classId === p.sinif ? a.baseScores : suggestedScores(s.classId);
  const puan = ABILITIES.some((k) => s.baseScores[k] !== onceki[k]) ? s.baseScores : null;
  const { classDrafts: _d, looseAdvancements: _l, buyuluOneri: _b, ...ortak } = c;
  const iz = { id: p.id, esyali: c.hazirIz!.esyali };
  if (classId === p.sinif) return { ...ortak, classSkills: ilk.classSkills, otherSkills: s.raceId === p.tur ? ilk.otherSkills : c.otherSkills, featSkills: ilk.featSkills, sheet: { ...a, ...kimlik, ...(puan ? { baseScores: puan } : {}) }, hazirIz: iz };
  const gecmis = s.backgroundId && s.backgroundId !== a.backgroundId && s.classId === p.sinif ? { backgroundId: s.backgroundId, backgroundBonuses: s.backgroundBonuses } : {};
  const taban: SavedCharacter = { ...ortak, classSkills: [], otherSkills: [], featSkills: undefined, sheet: { ...bos.sheet, ...kimlik, ...gecmis, classId, baseScores: puan ?? suggestedScores(classId) }, hazirIz: iz, buyuluOneri: iz.esyali };
  let out = withSuggestions(taban, takenNames);
  // Boş kültür boş kalır (öneri doldurmaz).
  if (!s.lineageId && out.sheet.lineageId) { const { lineageId: _x, exileCulture: _e, skinTone: _k, ...rest } = out.sheet; out = { ...out, sheet: { ...rest, ...(s.skinTone ? { skinTone: s.skinTone } : {}) } }; }
  const benim = s.itemNames.filter((n) => !a.itemNames.includes(n) && !aileEsyasiMi(n));
  return { ...out, sheet: benim.reduce((x, n) => esyaKazan(x, n, s.esyaTaban?.[n]), out.sheet) };
}

const kapali = (p: HazirPlan, g: string | undefined): boolean => { const x = findSubclass(p.sinif, p.altSinif)?.cinsiyet; return !!x && x !== (g ?? 'erkek'); };

/** ALT-SINIF-ESYA: önceki alt sınıfın önerilen silahı (planda yoksa) yerini yenisininkine bırakır; kalkan yalnız eli boş olana eklenir. */
function yadigarDegis(p: HazirPlan, once: CharacterSheet, s0: CharacterSheet): CharacterSheet {
  // TAS-VE-DORT-YER: önceki alt sınıfın aile eşyası yerinde yenisininkiyle, aynı evrede değişir (oyuncunun çıkardığı gelmez).
  const [e, n] = [onerilenTakim(once), onerilenTakim(s0)];
  const s = TAKIM_YERLERI.reduce((x, yer) => { const a = x.itemNames.map(kusanmaEsyasi).find((i) => i?.yer === yer), b = n[yer]?.aile; return a && a.aile === e[yer]?.aile && a.aile !== b ? yerDegis(x, yer, a.name, (b && evreEsyasi(b, a.evre ?? 1)?.name) || null) : x; }, s0);
  const eski = yadigarDonanimi(once).silahlar.filter((n) => !silahlarAt(p, once.level).includes(n)), y = yadigarDonanimi(s);
  const kalan = (s.weapons ?? []).filter((w) => !eski.includes(w.name));
  const out = { ...s, weapons: [...kalan, ...y.silahlar.filter((n) => !kalan.some((w) => w.name === n)).map((name) => ({ name }))] };
  const ikiElli = silahGirdileri(out).some((w) => w.ikiEl || weapons.find((x) => x.name === w.name)?.twoHanded);
  return y.kalkan && !out.shield && !out.offHand && !ikiElli ? { ...out, shield: true } : out;
}

/** Saklanan hâl, şimdiki ad, tür, görünüm ve seviyeyle. */
function geriGetir(sakli: SavedCharacter, y: SavedCharacter): SavedCharacter {
  const s = y.sheet, { lineageId: _l, exileCulture: _e, skinTone: _t, ...rest } = sakli.sheet;
  const geri: SavedCharacter = { ...sakli, sheet: { ...rest, name: s.name, ...(s.gender ? { gender: s.gender } : {}), raceId: s.raceId, ...(s.lineageId ? { lineageId: s.lineageId } : {}), ...(s.exileCulture ? { exileCulture: s.exileCulture } : {}), ...(s.skinTone ? { skinTone: s.skinTone } : {}) } };
  return s.level === geri.sheet.level ? geri : hazirSeviye(geri, s.level) ?? geri;
}

/**
 * Oyuncu başka alt sınıf seçti: yeni alt sınıfta geçersiz kalan seçimler (başka listeden büyü, fazla hazır büyü, eski alt sınıfın
 * seçenekleri) düşer, boşluğu var olan öneri yolu doldurur. Planın alt sınıfına dönünce saklanan hâl gelir. Başka durumda `null`.
 */
export function hazirAltSinif(x: SavedCharacter, y: SavedCharacter): SavedCharacter | null {
  const p = planOf(x.hazirIz), yeni = y.sheet.subclassId, eski = x.sheet.subclassId;
  if (!p || yeni === eski || !yeni || x.sheet.classId !== p.sinif || y.sheet.classId !== p.sinif || x.sheet.level !== y.sheet.level) return null;
  const { sakli, ...iz } = x.hazirIz!;
  if (yeni === p.altSinif && sakli) return geriGetir(sakli, y);
  const L = x.sheet.level, secim = Object.fromEntries(Object.entries(x.sheet.featureChoices ?? {}).filter(([k]) => !k.startsWith(`${p.sinif}/${eski}:`)));
  const lim = spellLimits(p.sinif, L, secim, x.sheet.invocations, yeni), liste = new Set(spellOptions(p.sinif, L, yeni));
  let sheet: CharacterSheet = { ...x.sheet, featureChoices: Object.keys(secim).length ? secim : undefined, spellNames: (x.sheet.spellNames ?? []).filter((n) => liste.has(n)) };
  for (const cantrip of [true, false]) {
    const fazla = () => { const n = spellCounts({ ...sheet, subclassId: yeni }); return cantrip ? n.cantrips - lim.cantrips : n.prepared - lim.prepared; };
    while (fazla() > 0) { const at = sheet.spellNames!.filter((n) => (seviyeOf(n) === 0) === cantrip).sort((a, b) => seviyeOf(a) - seviyeOf(b))[0]!; sheet = { ...sheet, spellNames: sheet.spellNames!.filter((n) => n !== at) }; }
  }
  const once: SavedCharacter = { ...x, sheet, hazirIz: { ...iz, sakli: sakli ?? x } };
  return afterStep(once, reSuggestAfterSubclass(once, { ...once, sheet: yadigarDegis(p, sheet, { ...sheet, subclassId: yeni }) }), true);
}

/**
 * Cinsiyet değişti ve planın alt sınıfı yeni cinsiyete kapalı (Karadul Çemberi): alt sınıf ve ona bağlı seçimler (büyü, biçim, seçenek)
 * sınıfın önerisine döner; önceki hâl izde saklanır, cinsiyet geri dönünce gelir (ad, tür ve bu arada değişen seviye korunur). Başka
 * durumda `null`. `y`: cinsiyeti (ve adı) değişmiş hâli.
 */
export function hazirCinsiyet(x: SavedCharacter, y: SavedCharacter): SavedCharacter | null {
  const p = planOf(x.hazirIz), g = y.sheet.gender ?? 'erkek';
  if (!p || (x.sheet.gender ?? 'erkek') === g || x.sheet.classId !== p.sinif || y.sheet.classId !== p.sinif) return null;
  const sakli = x.hazirIz!.sakli;
  if (!kapali(p, g)) return sakli && !y.sheet.subclassId === !sakli.sheet.subclassId ? geriGetir(sakli, y) : null;
  const { subclassId, featureChoices: _f, wildShapeForms: _w, ...kalan } = y.sheet;
  const to = subclassId ? subclassForGender(p.sinif, p.altSinif, g)?.to : undefined;
  const { sakli: _s, ...iz } = x.hazirIz!;
  // Büyüler boşalır ki alt sınıfın önerisi dolsun; seçenekler (Primal Order gibi) sınıfın kendi varsayılanıyla gelir.
  const secim = Object.fromEntries(Object.entries(y.sheet.featureChoices ?? {}).filter(([k]) => !k.startsWith(`${p.sinif}/${p.altSinif}:`)));
  const bos: SavedCharacter = { ...y, sheet: { ...kalan, spellNames: [], ...(Object.keys(secim).length ? { featureChoices: secim } : {}) }, hazirIz: { ...iz, sakli: x } };
  const next: SavedCharacter = { ...bos, sheet: { ...bos.sheet, ...(to ? { subclassId: to } : {}) } };
  return reSuggestAfterSubclass(bos, next);
}
