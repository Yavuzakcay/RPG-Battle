/**
 * Görev SD3: oluşturucunun "önerilen" başlangıç değerleri (yalnızca Builder parçasında; kural, komut ya da kayıt alanı
 * eklemez). Yeni karakterde ad, sınıf becerileri, geçmiş bonusu ve donanım hazır gelir: "Devam"a basınca makul bir
 * karakter çıkar. Kullanıcı seçimini değiştirdiyse sınıf ya da geçmiş değişince ezilmez (`isAuto…`).
 */
import { armor, classes, getClass, obtainable, races, weapons } from '../data';
import { ABILITIES, type Ability } from '../rules/abilities';
import { SKILLS, SKILL_IDS, type Skill } from '../rules/skills';
import { backgroundById, backgroundOf, backgroundSkills, magicInitiateOf, magicInitiateOptions, originFeatOf, speciesSkillChoice, type Background } from '../rules/backgrounds';
import { classKit, defaultSubclass, subclassesOf } from '../rules/classFeatures';
import { ASI_FEAT, advSlotKey, allFeats, applyIncreases, featById, featTaken, fitAdvancements, isStyleChoice, scoresBeforeSlot, sheetAdvancementSlots, type Advancement } from '../rules/advancement';
import { classesOf, isMultiSheet } from '../rules/mcHook';
import { bonusesOf } from '../rules/backgrounds';
import { masteryOptions } from '../rules/mastery';
import { backgroundPattern, expertiseKit, needsSubclass, settleAdvancements, spellLimits, withSkills, type SavedCharacter } from '../rules/builder';
import { proficientSkills } from '../rules/stats';
import { invocationSlots } from '../rules/invocations';
import { genderVisible, packExperimental } from '../rules/subclasses';
import { pickCulture } from '../ui/lineageLook';
import type { SubclassDef } from '../data/types';
import { classSpellList } from '../rules/spellList';
import type { CharacterSheet } from '../rules/stats';
import data from '../../data/onerilen-baslangic.json';
import { getLang, type Lang } from '../i18n';
import cokSinif from '../../data/cok-sinif.json';

interface KitDef { zirh: string; kalkan: boolean; silahlar: string[] }
const KITS = data.siniflar as Record<string, KitDef>;
const SPELL_PRIO = data.buyuOnceligi as Record<string, string[]>;
/** ARAYUZ-SADE-2: soyu isteğe bağlı türde önerilen kültür, Fighting Style önerisi, Human Versatile öneri sırası (veride). */
const KULTUR = data.kultur as unknown as Record<string, string>;
const STIL = data.stil as unknown as Record<string, string[]>;
const TUR_FEAT = data.turFeat.sira as string[];
/** ARAYUZ-SADE-2: normal/APK modunun geçmiş önerisi kuralı (Serüven modu ileride kendi kuralını `seruven` anahtarıyla ekler). */
const GECMIS = data.modlar.normal.gecmis as { adaylar: string[]; varsayilan: string };
const ANA_YETENEK = cokSinif.siniflar as unknown as Record<string, { anaYetenek: { hepsi?: string[]; biri?: string[] } }>;

export interface RecommendedKit { armorName: string; shield: boolean; weapons: Array<{ name: string }> }

/** Sınıfın önerilen başlangıç donanımı (verideki ad armor/weapons listesinde yoksa Zırhsız ve silahsız). */
export function recommendedKit(classId: string): RecommendedKit {
  const k = KITS[classId];
  if (!k) return { armorName: 'Zırhsız', shield: false, weapons: [] };
  return {
    armorName: armor.some((a) => a.name === k.zirh) ? k.zirh : 'Zırhsız',
    shield: k.kalkan,
    weapons: k.silahlar.filter((n) => obtainable(weapons.find((w) => w.name === n))).map((name) => ({ name })),
  };
}

/** Önerilen sınıf becerileri: sınıf listesinden, sınıfın en önemli yetenekleriyle uyuşanlar önce; geçmişten gelenler atlanır. */
export function recommendedSkills(classId: string, level: number, subclassId: string | undefined, bgSkills: Skill[]): Skill[] {
  const cls = getClass(classId);
  const list: Skill[] = cls.skillChoices.from === 'any' ? SKILL_IDS : cls.skillChoices.from;
  const max = cls.skillChoices.count + classKit(classId, level, subclassId).extraClassSkills;
  const rank = (k: Skill) => { const i = cls.abilityPriority.indexOf(SKILLS[k].ability as Ability); return i < 0 ? 99 : i; };
  return list.filter((k) => !bgSkills.includes(k))
    .map((k, i) => ({ k, i }))
    .sort((a, b) => rank(a.k) - rank(b.k) || a.i - b.i)
    .slice(0, max).map((x) => x.k);
}

/** Önerilen geçmiş bonusu: geçmişin üç yeteneğinden sınıfın en önemlisine +2, sonrakine +1. */
export function recommendedBonuses(classId: string, bg: Pick<Background, 'abilities'> | undefined): Partial<Record<Ability, number>> {
  if (!bg) return {};
  const order = getClass(classId).abilityPriority;
  const sorted = [...bg.abilities].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const out: Partial<Record<Ability, number>> = {};
  if (sorted[0]) out[sorted[0]] = 2;
  if (sorted[1]) out[sorted[1]] = 1;
  return out;
}

/** Önerilen ustalık seçimleri: önerilen silahlardan, sınıfın ustalık hakkı kadar. */
export function recommendedMasteries(sheet: CharacterSheet): string[] {
  const own = new Set((sheet.weapons ?? []).map((w) => w.name));
  const count = classKit(sheet.classId, sheet.level, sheet.subclassId).weaponMastery?.count ?? 0;
  return masteryOptions(sheet).filter((w) => own.has(w.name)).slice(0, count).map((w) => w.id);
}

/**
 * Önerilen büyüler (SD3): sınıfın öncelik listesinden, SRD sınıf tablosundaki cantrip / hazırlanan (Wizard'da büyü kitabı)
 * sayılarına kadar; her zaman hazır büyüler ve oyunda çalışmayanlar atlanır, erişilemeyen seviyeler seçilmez.
 */
export function recommendedSpells(sheet: CharacterSheet): { spellNames: string[]; spellbook?: string[] } {
  const lim = spellLimits(sheet.classId, sheet.level, sheet.featureChoices, sheet.invocations, sheet.subclassId);
  const kit = classKit(sheet.classId, sheet.level, sheet.subclassId);
  const prio = SPELL_PRIO[sheet.classId] ?? [];
  const rank = (n: string) => { const i = prio.indexOf(n); return i < 0 ? 1000 : i; };
  const usable = classSpellList(sheet.classId)
    .map((x, i) => ({ x, i }))
    .filter(({ x }) => !!x.spell && !kit.alwaysPrepared.includes(x.name) && !x.spell.mechanics.unsupported && x.level <= lim.maxLevel)
    .sort((a, b) => rank(a.x.name) - rank(b.x.name) || a.i - b.i)
    .map(({ x }) => x);
  const cantrips = usable.filter((x) => x.level === 0).slice(0, lim.cantrips).map((x) => x.name);
  const leveled = usable.filter((x) => x.level > 0).map((x) => x.name);
  if (lim.spellbook !== null) {
    // Evocation Savant: kitabın ek büyüleri okuldan (`bookSchool`); okul dışı büyüler temel sınırda durur.
    const free = lim.bookSchool ? lim.spellbook - lim.bookSchool.count : Infinity;
    let other = 0;
    const book = usable.filter((x) => x.level > 0 && (x.spell?.school === lim.bookSchool?.school || other++ < free)).slice(0, lim.spellbook).map((x) => x.name);
    return { spellNames: [...cantrips, ...book.slice(0, lim.prepared)], spellbook: book };
  }
  return { spellNames: [...cantrips, ...leveled.slice(0, lim.prepared)] };
}

/** Büyü listesi boş ya da bu sınıf ve seviyenin önerisiyle aynı mı (kullanıcı dokunmamış). */
export function isAutoSpells(c: SavedCharacter): boolean {
  const cur = c.sheet.spellNames ?? [];
  if (cur.length === 0) return true;
  try { return sameSet(cur, recommendedSpells(c.sheet).spellNames); } catch { return false; }
}

/** Önerilen büyüler bu karaktere yazılır (yalnız büyü alanları). */
function withSpells(c: SavedCharacter): SavedCharacter {
  let rec: ReturnType<typeof recommendedSpells>;
  try { rec = recommendedSpells(c.sheet); } catch { return c; }
  const sheet: CharacterSheet = { ...c.sheet, spellNames: rec.spellNames };
  if (rec.spellbook) sheet.spellbook = rec.spellbook; else delete sheet.spellbook;
  return { ...c, sheet };
}

/**
 * Soyu zorunlu türde ilk soy; soyu isteğe bağlı türde (Human kültürü) verideki öneri (`onerilen-baslangic.json` `kultur`;
 * ARAYUZ-SADE-2: kültür isteğe bağlı kalır, yalnız ön seçim).
 */
function defaultLineage(raceId: string): string | undefined {
  const r = races.find((x) => x.id === raceId);
  if (!r) return undefined;
  if (!r.lineageOptional) return r.lineages?.[0]?.id;
  const k = KULTUR[raceId];
  return k && r.lineages?.some((l) => l.id === k) ? k : undefined;
}

/** Önerilen soy bu sayfaya yazılır (yalnız soy boşken; Human'da kültürün ten tonuyla, `pickCulture`). */
function withLineage(s: CharacterSheet): CharacterSheet {
  if (s.lineageId) return s;
  const id = defaultLineage(s.raceId);
  if (!id) return s;
  return s.raceId === 'human' ? { ...s, ...pickCulture(s, id) } : { ...s, lineageId: id };
}

/**
 * ARAYUZ-SADE-2 (kullanıcı kararı 2026-11-29; yalnız normal/APK modu): sınıfa önerilen geçmiş. Veri `modlar.normal.gecmis`:
 * adaylardan sınıfın ana yeteneklerini (`data/cok-sinif.json` `anaYetenek`) en çok içeren; eşitlikte Magic Initiate listesi
 * sınıfın kendisi olan, sonra üç yeteneğin sınıf öncelik sırası toplamı en küçük olan, sonra aday sırası; hiçbiri ana yetenek
 * içermiyorsa varsayılan (Asker). Sonuç: Cleric Acolyte, Wizard Sage, Rogue Criminal, Bard/Sorcerer/Warlock Acolyte, Druid Sage,
 * diğerleri Asker.
 */
export function recommendedBackground(classId: string): string {
  const a = ANA_YETENEK[classId]?.anaYetenek;
  const prim = [...(a?.hepsi ?? []), ...(a?.biri ?? [])];
  const order = getClass(classId).abilityPriority;
  const best = GECMIS.adaylar
    .flatMap((id, i) => {
      const b = backgroundById(id);
      if (!b) return [];
      const hit = b.abilities.filter((x) => prim.includes(x)).length;
      const mi = b.feat === 'magic-initiate' && b.featList === classId ? 0 : 1;
      const rank = b.abilities.reduce((n, x) => n + Math.max(0, order.indexOf(x)), 0);
      return hit > 0 ? [{ id, i, hit, mi, rank }] : [];
    })
    .sort((x, y) => y.hit - x.hit || x.mi - y.mi || x.rank - y.rank || x.i - y.i)[0];
  return best?.id ?? GECMIS.varsayilan;
}

/** Geçmiş boş ya da bu sınıfın önerisi mi (kullanıcı dokunmamış). */
export const isAutoBackground = (c: SavedCharacter): boolean => !c.sheet.backgroundId || c.sheet.backgroundId === recommendedBackground(c.sheet.classId);

/**
 * ARAYUZ-SADE-2: geçmişin Magic Initiate'i (Acolyte, Sage) eksikse önerilir: listenin öncelik sırasından (`buyuOnceligi`)
 * 2 cantrip ve 1 büyü, sınıfın kendi büyülerinden farklıları önce; yetenek sınıfın büyü yeteneği (INT/WIS/CHA ise). Var olan
 * eksiksiz seçime dokunulmaz.
 */
function withMagicInitiate(c: SavedCharacter): SavedCharacter {
  const mi = magicInitiateOf(c.sheet);
  if (!mi || (mi.cantrips.length >= 2 && mi.spell)) return c;
  const opt = magicInitiateOptions(mi.list);
  const prio = SPELL_PRIO[mi.list] ?? [];
  const own = new Set(c.sheet.spellNames ?? []);
  const rank = (n: string) => (own.has(n) ? 2000 : 0) + (prio.indexOf(n) < 0 ? 1000 : prio.indexOf(n));
  const sorted = (xs: string[]) => xs.map((x, i) => ({ x, i })).sort((a, b) => rank(a.x) - rank(b.x) || a.i - b.i).map((v) => v.x);
  const cantrips = mi.cantrips.length >= 2 ? mi.cantrips : sorted(opt.cantrips).slice(0, 2);
  const spell = mi.spell ?? sorted(opt.spells)[0];
  if (cantrips.length < 2 || !spell) return c;
  const ab = getClass(c.sheet.classId).casting?.ability;
  const ability = ab === 'int' || ab === 'wis' || ab === 'cha' ? ab : undefined;
  return { ...c, sheet: { ...c.sheet, magicInitiate: { ...(c.sheet.magicInitiate ?? {}), [mi.list]: { cantrips, spell, ...(ability ? { ability } : {}) } } } };
}

/** Geçmiş yeni sınıfa göre önerilene çevrilir (dokunulmamışsa); bonus, çakışan beceri ve Magic Initiate buna göre. */
function withRecommendedBackground(before: SavedCharacter, c: SavedCharacter): SavedCharacter {
  if (!isAutoBackground(before)) return c;
  const id = recommendedBackground(c.sheet.classId);
  if (id === c.sheet.backgroundId) return withMagicInitiate(c);
  return withMagicInitiate(reSuggestAfterBackground(c, { ...c, sheet: { ...c.sheet, backgroundId: id } }));
}

/** Önerilen Metamagic (ilk N) ve ön koşulsuz, tekrarsız, oyunda çalışan Invocation'lar (ilk N); hak yoksa null. */
function recommendedMetamagic(s: CharacterSheet): { list: string[]; count: number } | null {
  const mm = classKit(s.classId, s.level, s.subclassId).metamagic;
  return mm && mm.count > 0 ? { list: Object.keys(mm.costs), count: mm.count } : null;
}
function recommendedInvocations(s: CharacterSheet): { list: string[]; count: number } | null {
  const slots = invocationSlots(s.classId, s.level);
  if (!slots || slots.count <= 0) return null;
  const ok = slots.list.filter((v) => !v.requires && !v.repeatable && !v.effect?.rituals && !v.effect?.pactWeapon && v.status !== 'none' && v.minLevel <= s.level);
  return ok.length >= slots.count ? { list: ok.map((v) => v.id), count: slots.count } : null;
}
/**
 * Görev OLUSTURUCU-YUVA-HATASI: sayılı seçim (Metamagic, Invocation) seviyenin hakkına göre: boş ya da dokunulmamış (önceki
 * seviyenin önerisi) liste yeniden önerilir; oyuncunun listesi korunur, yalnız eksiği önerilenle tamamlanır. Değişmezse null.
 */
function fillChoices(cur: string[] | undefined, rec: { list: string[]; count: number } | null, was?: { list: string[]; count: number } | null): string[] | null {
  if (!rec) return null;
  const have = cur ?? [];
  if (have.length === 0 || (was && sameSet(have, was.list.slice(0, was.count)))) return sameSet(have, rec.list.slice(0, rec.count)) ? null : rec.list.slice(0, rec.count);
  const add = rec.list.filter((x) => !have.includes(x)).slice(0, Math.max(0, rec.count - have.length));
  return add.length ? [...have, ...add] : null;
}

/** Sınıf becerileri hakka göre: dokunulmamış öneri yenilenir, oyuncunun seçimleri kalır ve eksiği önerilenle tamamlanır. */
function fillSkills(before: SavedCharacter, c: SavedCharacter): Skill[] {
  const s = c.sheet;
  const rec = recommendedSkills(s.classId, s.level, s.subclassId, backgroundSkills(s));
  if (isAutoSkills(before)) return rec;
  return [...c.classSkills, ...rec.filter((k) => !c.classSkills.includes(k)).slice(0, Math.max(0, rec.length - c.classSkills.length))];
}

/**
 * Sınıfın zorunlu özel seçimleri boşsa önerilir (yalnız boşken): alt sınıf (SRD'nin ilk alt sınıfı; ev kuralı ve dış paket
 * alt sınıfları seçilmez), Metamagic (ilk N), Eldritch Invocation (ön koşulsuz, tekrarsız, oyunda çalışan ilk N). Böylece
 * "İleri"ye basan çocuğun karakteri bu yüzden eksik kalmaz.
 */
export function withClassChoices(c: SavedCharacter, before?: SavedCharacter): SavedCharacter {
  let s = c.sheet;
  // Çoklu sınıfta alt sınıf sınıf başına (Sınıflar paneli); `subclassId` tek başına yazılmaz.
  if (needsSubclass(s) && !s.subclassId && !isMultiSheet(s)) {
    // Görev AS2: önce sınıfın varsayılanı (data/alt-sinif-gorunum.json `varsayilan`), yoksa ilk tam çalışan paket alt sınıfı.
    const sub = recommendedSubclassId(s);
    if (sub) s = { ...s, subclassId: sub };
  }
  const was = before?.sheet.classId === s.classId ? before.sheet : undefined;
  const metamagic = fillChoices(s.metamagic, recommendedMetamagic(s), was && recommendedMetamagic(was));
  if (metamagic) s = { ...s, metamagic };
  const invocations = fillChoices(s.invocations, recommendedInvocations(s), was && recommendedInvocations(was));
  if (invocations) s = { ...s, invocations };
  return s === c.sheet ? c : { ...c, sheet: s };
}

/**
 * AD-HAVUZU: önerilen adlar sınıf × cinsiyet × dil havuzundan (mitoloji, destan, tarih; `data/onerilen-baslangic.json`
 * `adHavuzu`). TR arayüzde TR havuzu, EN arayüzde EN havuzu. Seçim karakter kimliğinden kararlı; `taken` (partideki diğer
 * karakterlerin adları) atlanır, aynı ad iki kez önerilmez.
 */
type NameGender = 'erkek' | 'kadin';
type AdHavuzu = Record<'tr' | 'en', Record<string, Record<NameGender, Array<{ ad: string; kaynak: string }>>>>;
const AD_HAVUZU = data.adHavuzu as unknown as AdHavuzu;
const poolLang = (lang: Lang): 'tr' | 'en' => (lang === 'en' ? 'en' : 'tr');
export function namePool(classId: string, gender: NameGender | undefined, lang: Lang = getLang()): string[] {
  const byClass = AD_HAVUZU[poolLang(lang)];
  const list = byClass[classId]?.[gender ?? 'erkek'];
  return (list?.length ? list : Object.values(byClass).flatMap((g) => g[gender ?? 'erkek'])).map((x) => x.ad);
}
const nameKey = (n: string) => n.trim().toLocaleLowerCase('tr');
export function suggestedName(id: string, sheet?: Pick<CharacterSheet, 'classId' | 'gender'>, taken: readonly string[] = [], lang: Lang = getLang()): string {
  const names = namePool(sheet?.classId ?? '', sheet?.gender, lang);
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const used = new Set(taken.map(nameKey));
  for (let i = 0; i < names.length; i++) {
    const n = names[(h + i) % names.length] as string;
    if (!used.has(nameKey(n))) return n;
  }
  return names[h % names.length] ?? '';
}
/** Ad boş ya da bu sınıf/cinsiyetin havuzundan (iki dilde) önerilmiş bir ad mı (kullanıcı kendi adını yazmamış). */
export function isAutoName(sheet: Pick<CharacterSheet, 'name' | 'classId' | 'gender'>): boolean {
  if (!sheet.name) return true;
  const k = nameKey(sheet.name);
  return (['tr', 'en'] as const).some((l) => namePool(sheet.classId, sheet.gender, l).some((n) => nameKey(n) === k));
}
/** Sınıf ya da cinsiyet değişti: dokunulmamış ad yeni havuzdan yenilenir (yalnız ad). */
export function reSuggestName(before: SavedCharacter, after: SavedCharacter, taken: readonly string[] = []): SavedCharacter {
  const a = after.sheet;
  if (!isAutoName(before.sheet) || (before.sheet.classId === a.classId && (before.sheet.gender ?? 'erkek') === (a.gender ?? 'erkek'))) return after;
  return { ...after, sheet: { ...a, name: suggestedName(after.id, a, taken) } };
}

const sameSet = <T,>(a: readonly T[], b: readonly T[]) => a.length === b.length && a.every((x) => b.includes(x));
const bonusEq = (a: Partial<Record<Ability, number>>, b: Partial<Record<Ability, number>>) => ABILITIES.every((k) => (a[k] ?? 0) === (b[k] ?? 0));

/** Beceriler boş ya da bu sınıfın önerisiyle aynı mı (kullanıcı dokunmamış). */
export function isAutoSkills(c: SavedCharacter): boolean {
  const s = c.sheet;
  return c.classSkills.length === 0 || sameSet(c.classSkills, recommendedSkills(s.classId, s.level, s.subclassId, backgroundSkills(s)));
}
export function isAutoBonuses(c: SavedCharacter): boolean {
  const b = c.sheet.backgroundBonuses ?? {};
  return Object.keys(b).length === 0 || bonusEq(b, recommendedBonuses(c.sheet.classId, backgroundById(c.sheet.backgroundId)));
}
export function isAutoKit(c: SavedCharacter): boolean {
  const s = c.sheet;
  const k = recommendedKit(s.classId);
  const blank = s.armorName === 'Zırhsız' && !s.shield && (s.weapons ?? []).length === 0;
  return blank || (s.armorName === k.armorName && !!s.shield === k.shield && sameSet((s.weapons ?? []).map((w) => w.name), k.weapons.map((w) => w.name)));
}

/** Donanım + ustalık önerisi bu karaktere yazılır (yalnız bu alanlar). */
function withKit(c: SavedCharacter): SavedCharacter {
  const k = recommendedKit(c.sheet.classId);
  const sheet: CharacterSheet = { ...c.sheet, armorName: k.armorName, shield: k.shield, weapons: k.weapons, offHand: undefined };
  const masteries = recommendedMasteries(sheet);
  return { ...c, sheet: { ...sheet, weaponMasteries: masteries.length ? masteries : undefined } };
}

/** Görev BECERI-SRD (D11): türün beceri hakkı (Human Skillful, Elf Keen Senses) önerilir; geçerli seçimler kalır, sınıf ya da
 * geçmişle çakışan ve türün listesinde olmayanlar çıkar. Geçmişsiz eski kayda dokunulmaz. */
const SPECIES_SKILL_PREF: Skill[] = ['perception', 'insight', 'survival', 'athletics', 'stealth', 'acrobatics'];
export function withSpeciesSkills(c: SavedCharacter): SavedCharacter {
  const s = c.sheet;
  if (!backgroundOf(s)) return c;
  const sc = speciesSkillChoice(s);
  const need = sc?.count ?? 0;
  const taken = new Set<Skill>([...backgroundSkills(s), ...c.classSkills]);
  const ok = (k: Skill) => !taken.has(k) && (!sc?.from || sc.from.includes(k));
  const kept = c.otherSkills.filter(ok).slice(0, need);
  const pool = [...SPECIES_SKILL_PREF, ...SKILL_IDS].filter((k, i, a) => a.indexOf(k) === i && ok(k) && !kept.includes(k));
  const next = [...kept, ...pool.slice(0, Math.max(0, need - kept.length))];
  return next.length === c.otherSkills.length && next.every((k, i) => k === c.otherSkills[i]) ? c : { ...c, otherSkills: next };
}

/** Görev BECERI-SRD (D12): eksik uzmanlık hakları yetkin becerilerden önerilir (önce listeyle sınırlı haklar, sonra sınıfın
 * en önemli yeteneğine bağlı beceriler); yalnız ekler, kullanıcının seçimlerine dokunmaz. */
export function withExpertise(c: SavedCharacter): SavedCharacter {
  const s = c.sheet;
  const kit = expertiseKit(s);
  const prof = proficientSkills(withSkills(c).sheet);
  // Yetkinliği kalkan becerinin (alt sınıf ya da sınıf değişti) uzmanlığı düşer, yeri önerilenle dolar.
  const kept = (s.expertise ?? []).filter((k) => prof.includes(k));
  if (kept.length >= kit.expertise || prof.every((k) => kept.includes(k))) return c;
  const order = getClass(s.classId).abilityPriority;
  const rank = (k: Skill) => { const i = order.indexOf(SKILLS[k].ability as Ability); return i < 0 ? 99 : i; };
  const ranked = [...prof].sort((a, b) => rank(a) - rank(b));
  const out = [...kept];
  for (const g of kit.expertiseLimited) {
    const have = out.filter((k) => g.skills.includes(k)).length;
    out.push(...ranked.filter((k) => g.skills.includes(k) && !out.includes(k)).slice(0, Math.max(0, g.count - have)));
  }
  out.push(...ranked.filter((k) => !out.includes(k)).slice(0, Math.max(0, kit.expertise - out.length)));
  return { ...c, sheet: { ...s, expertise: out.length ? out : undefined } };
}

/** Yeni karakter: ad, beceriler, geçmiş bonusu ve donanım önerisiyle dolu (kayıtta var olan alanlar). */
export function withSuggestions(c0: SavedCharacter, takenNames: readonly string[] = []): SavedCharacter {
  // Önce sınıfın zorunlu seçimleri (alt sınıf ek beceri verebilir), sonra beceriler, donanım, büyüler, yetenek artışı.
  const c = withClassChoices(c0);
  const s = c.sheet;
  const bg = backgroundById(s.backgroundId);
  const next: SavedCharacter = {
    ...c,
    classSkills: c.classSkills.length ? c.classSkills : recommendedSkills(s.classId, s.level, s.subclassId, backgroundSkills(s)),
    sheet: { ...withLineage(s), name: s.name || suggestedName(c.id, s, takenNames),
      backgroundBonuses: Object.keys(s.backgroundBonuses ?? {}).length ? s.backgroundBonuses : recommendedBonuses(s.classId, bg) },
  };
  const kitted = isAutoKit(next) ? withKit(next) : next;
  // ARAYUZ-SADE-2: geçmiş sınıfa göre (Asker varsayılanı dokunulmamış sayılır), büyüler ondan sonra (Magic Initiate çakışmasın).
  const bgDone = withRecommendedBackground({ ...kitted, sheet: { ...kitted.sheet, backgroundId: kitted.sheet.backgroundId === 'soldier' ? undefined : kitted.sheet.backgroundId } }, kitted);
  // Yeni karakterin bonusu (`newCharacter`: Asker + Fighter sırası) geçmiş değişince ya da geçmişe uymuyorsa önerilene çevrilir.
  const fits = ['2-1', '1-1-1'].includes(backgroundPattern(bonusesOf(bgDone.sheet)));
  const withBg = bgDone.sheet.backgroundId !== kitted.sheet.backgroundId || !fits
    ? withMagicInitiate({ ...bgDone, sheet: { ...bgDone.sheet, backgroundBonuses: recommendedBonuses(s.classId, backgroundById(bgDone.sheet.backgroundId)) } })
    : bgDone;
  return withExpertise(withSpeciesSkills(withMagicInitiate(withSpells({ ...withBg, sheet: withRecommendedAsi(withBg.sheet) }))));
}

/** Sınıf değişti: dokunulmamış öneriler yeni sınıfa göre yenilenir; kullanıcının seçimleri ve geri gelen taslak ezilmez. */
export function reSuggestAfterClassSwitch(before: SavedCharacter, after: SavedCharacter, takenNames: readonly string[] = []): SavedCharacter {
  let c = settleAdvancements(reSuggestName(before, withClassChoices(after), takenNames), true);
  const s = c.sheet;
  if (isAutoSkills(before) && c.classSkills.length === 0) {
    c = { ...c, classSkills: recommendedSkills(s.classId, s.level, s.subclassId, backgroundSkills(s)) };
  }
  if (isAutoBonuses(before)) {
    c = { ...c, sheet: { ...c.sheet, backgroundBonuses: recommendedBonuses(s.classId, backgroundById(s.backgroundId)) } };
  }
  if (isAutoKit(before)) c = withKit(c);
  if (isAutoSpells(before) && (c.sheet.spellNames ?? []).length === 0) c = withSpells(c);
  // ARAYUZ-SADE-2: dokunulmamış geçmiş yeni sınıfın önerisine geçer (bonus, beceri çakışması ve Magic Initiate ona göre).
  c = withRecommendedBackground(before, c);
  return withExpertise(withSpeciesSkills({ ...c, sheet: withRecommendedAsi(c.sheet) }));
}

/** Geçmiş değişti: dokunulmamış bonus yeni geçmişe göre yenilenir; geçmişten gelen becerilerle çakışan sınıf becerisi çıkar. */
export function reSuggestAfterBackground(before: SavedCharacter, after: SavedCharacter): SavedCharacter {
  let c = after;
  if (isAutoBonuses(before)) c = { ...c, sheet: { ...c.sheet, backgroundBonuses: recommendedBonuses(c.sheet.classId, backgroundById(c.sheet.backgroundId)) } };
  // Dokunulmamış beceri önerisi yeni geçmişe göre hep yenilenir (yoksa çakışma olmayınca eski öneri "oyuncunun seçimi" sayılıyordu).
  const bgSkills = backgroundSkills(c.sheet);
  if (c.classSkills.length && isAutoSkills(before)) c = { ...c, classSkills: recommendedSkills(c.sheet.classId, c.sheet.level, c.sheet.subclassId, bgSkills) };
  else if (c.classSkills.some((k) => bgSkills.includes(k))) c = { ...c, classSkills: c.classSkills.filter((k) => !bgSkills.includes(k)) };
  // ARAYUZ-SADE-2: yeni geçmişin Magic Initiate seçimleri ve türün ek köken feat'i (geçmişin feat'iyle çakışmasın).
  const m = withMagicInitiate(c);
  const sf = withSpeciesFeat(m.sheet);
  return withSpeciesSkills(sf === m.sheet ? m : { ...m, sheet: sf });
}

/** Şu anki sınıf listesi içinde mi (güvenlik). */
export const knownClass = (id: string) => classes.some((k) => k.id === id);

/**
 * Yetenek artışı önerisi (yuva için): sınıfın en önemli yeteneğine +2 (skor 20'yi aşmayan ilki). Yuvanın seviyesinden önceki
 * skorlar (taban + geçmiş + önceki yuvalar) esas alınır. Boş yuva da geçerli; öneri yalnız yeni karakterde kendiliğinden yazılır.
 */
export function recommendedAsi(sheet: CharacterSheet, level: number, list: Advancement[]): Advancement | null {
  const bonus = bonusesOf(sheet);
  const created = Object.fromEntries(ABILITIES.map((ab) => [ab, Math.min(20, sheet.baseScores[ab] + (bonus[ab] ?? 0))])) as Record<Ability, number>;
  const before = scoresBeforeSlot(created, list, level);
  const ab = getClass(sheet.classId).abilityPriority.find((a) => before[a] + 2 <= 20);
  return ab ? { level, featId: ASI_FEAT, abilities: { [ab]: 2 } } : null;
}

/**
 * Yeni karakterde boş yetenek artışı yuvalarına önerilen +2, boş Fighting Style yuvalarına önerilen stil yazılır (var olan
 * seçimlere dokunulmaz). Görev OLUSTURUCU-YUVA-HATASI: yuvalar karakterin kendi dağılımından (çoklu sınıfta sınıf başına, seçim
 * sınıfıyla yazılır; alt sınıf yuvası yalnız seçili alt sınıfta var), aynı feat iki yuvaya önerilmez. `only`: yalnız bu yuvalar.
 */
export function withRecommendedAsi(sheet0: CharacterSheet, only?: ReadonlySet<string>): CharacterSheet {
  const sheet = withSpeciesFeat(sheet0);
  let list = sheet.advancements ?? [];
  const bonus = bonusesOf(sheet);
  const created = Object.fromEntries(ABILITIES.map((ab) => [ab, Math.min(20, sheet.baseScores[ab] + (bonus[ab] ?? 0))])) as Record<Ability, number>;
  const { slots, bySlot } = fitAdvancements(sheet);
  const styleFeats = allFeats().filter((f) => f.category === 'Fighting Style').map((f) => f.id);
  for (const slot of slots) {
    const key = advSlotKey(sheet, slot);
    if (bySlot.has(key) || (only && !only.has(key))) continue;
    const cls = slot.classId ? { classId: slot.classId } : {};
    // ARAYUZ-SADE-2: boş Fighting Style yuvasına verideki sıradan henüz alınmamış ilki (`onerilen-baslangic.json` `stil`).
    if (slot.kind === 'style') {
      const prio = STIL[slot.classId ?? sheet.classId];
      const next = [...(Array.isArray(prio) ? prio : []), ...styleFeats].find((id) => isStyleChoice(id) && !featTaken({ ...sheet, advancements: list }, id));
      if (next) list = [...list, { level: slot.level, featId: next, ...cls }];
      continue;
    }
    if (slot.kind !== 'asi') continue;
    // Bütün seçimlerin üstüne tam +2 kazandıran ilk yetenek (sonraki yuvalar ya da öbür sınıf 20'ye çıkardıysa sıradaki).
    const now = applyIncreases(created, list);
    const ab = getClass(sheet.classId).abilityPriority.find((x) => now[x] + 2 <= 20);
    if (ab) list = [...list, { level: slot.level, featId: ASI_FEAT, abilities: { [ab]: 2 }, ...cls }];
  }
  return list.length === (sheet.advancements ?? []).length ? sheet : { ...sheet, advancements: list };
}

/**
 * ARAYUZ-SADE-2: türün ek köken feat'i (Human Versatile) boşsa verideki sıradan (`turFeat.sira`) geçmişin feat'iyle aynı
 * olmayan ilki; önerilen feat geçmiş değişince geçmişin feat'iyle çakışırsa yenisine geçer (kullanıcı seçimi korunur).
 */
export function withSpeciesFeat(sheet: CharacterSheet): CharacterSheet {
  if (!races.find((r) => r.id === sheet.raceId)?.originFeat) return sheet;
  const origin = originFeatOf(sheet);
  const cur = sheet.speciesFeat?.split('@')[0];
  if (cur && !(cur === origin && TUR_FEAT.includes(cur))) return sheet;
  // Görev OLUSTURUCU-YUVA-HATASI: seviye yuvasında zaten alınmış feat de önerilmez.
  const pick = TUR_FEAT.find((id) => id !== origin && featById(id)?.category === 'Origin' && !featTaken({ ...sheet, speciesFeat: undefined }, id));
  return pick && pick !== sheet.speciesFeat ? { ...sheet, speciesFeat: pick } : sheet;
}

/** ARAYUZ-SADE-2: tür değişti (yeni karakter oturumu): önerilen soy/kültür ve türün ek köken feat'i. */
export function reSuggestAfterRace(c: SavedCharacter): SavedCharacter {
  const s = withSpeciesFeat(withLineage(c.sheet));
  return withSpeciesSkills(s === c.sheet ? c : { ...c, sheet: s });
}

/** Seviye değişti (yeni karakter oturumu): dokunulmamış büyü ve yetenek artışı önerileri yeni seviyeye göre yenilenir. */
export function reSuggestAfterLevel(before: SavedCharacter, after: SavedCharacter): SavedCharacter {
  return reSuggestAfterSubclass(before, withClassChoices(after, before));
}

/** Alt sınıf (ya da seviye) değişti: dokunulmamış beceri, büyü, uzmanlık ve boş yuva önerileri yenilenir (alt sınıf seçilmez). */
export function reSuggestAfterSubclass(before: SavedCharacter, after: SavedCharacter): SavedCharacter {
  let c = settleAdvancements(after, true);
  c = { ...c, classSkills: fillSkills(before, c) };
  if (isAutoSpells(before)) c = withSpells(c);
  return withExpertise(withSpeciesSkills({ ...c, sheet: withRecommendedAsi(c.sheet) }));
}

/** Yuva dağılımını belirleyen alanlar: sınıflar, seviyeleri, alt sınıfları; geçmişin ve türün feat'i. */
const slotShape = (s: CharacterSheet): string =>
  JSON.stringify([classesOf(s).map((e) => [e.classId, e.level, e.subclassId ?? null]), originFeatOf(s) ?? null, s.raceId, s.speciesFeat ?? null]);

/**
 * Görev OLUSTURUCU-YUVA-HATASI: oluşturucudaki her adımın ortak sonu (`Builder` `setC`). Yuvası kalmayan seçimler taslağa iner,
 * yuvası geri gelenler döner (`settleAdvancements`); yeni karakterde yalnız bu adımın açtığı ya da boşalttığı yuvalar öneriyle
 * dolar (oyuncunun kendi boşalttığı yuva boş kalır).
 */
export function afterStep(before: SavedCharacter, after: SavedCharacter, suggest: boolean): SavedCharacter {
  if (after === before) return after;
  const changed = slotShape(before.sheet) !== slotShape(after.sheet);
  const c = settleAdvancements(after, changed);
  if (!suggest || !changed) return c;
  const old = new Set(sheetAdvancementSlots(before.sheet).map((x) => advSlotKey(before.sheet, x)));
  const was = fitAdvancements(after.sheet, { strict: true });
  const lost = new Set(was.loose.map((a) => `${a.classId ?? after.sheet.classId}:${a.level}`));
  const only = new Set(sheetAdvancementSlots(c.sheet).filter((x) => !old.has(advSlotKey(c.sheet, x)) || lost.has(`${x.classId ?? c.sheet.classId}:${x.level}`))
    .map((x) => advSlotKey(c.sheet, x)));
  const sheet = withRecommendedAsi(c.sheet, only);
  return sheet === c.sheet ? c : settleAdvancements({ ...c, sheet });
}

// ------------------------------------------------------------------ SD11: açık "Önerilen" etiketi ve toplu doldur/temizle

export type RecoPart = 'skills' | 'spells' | 'kit' | 'class' | 'bonuses' | 'asi' | 'all';
const ALL_PARTS: Exclude<RecoPart, 'all'>[] = ['bonuses', 'class', 'skills', 'kit', 'spells', 'asi'];

/** Önerilen alt sınıf kimliği (yalnız alt sınıf gereken seviyede; `withClassChoices` ile aynı seçim). */
export function recommendedSubclassId(sheet: CharacterSheet): string | undefined {
  if (!needsSubclass(sheet)) return undefined;
  return pickSubclass(defaultSubclass(sheet.classId), subclassesOf(sheet.classId).filter((x) => genderVisible(x, sheet)));
}

/**
 * Önerilen alt sınıf seçimi: sınıfın varsayılanı (dış paket), yoksa ilk tam çalışan paket alt sınıfı; ARAYUZ-SADE-2 (kullanıcı
 * kararı 2026-11-29): o da yoksa (`icerik/` yok: mobil/APK) sınıfın imza alt sınıfı (ev kuralı, AS2'den beri her zaman
 * seçilebilir; Karadul gibi özellik değiştiren ev alt sınıfı değil), cinsiyet kuralına uyan liste içinden.
 */
export function pickSubclass(def: string | undefined, list: SubclassDef[]): string | undefined {
  // İmza alt sınıfları `evKurali` taşır (Birlik Manastırı'nda null); Karadul Çemberi gibi özellik değiştiren ev alt sınıfı önerilmez.
  return def ?? list.find((x) => !x.ev && !packExperimental(x))?.id ?? list.find((x) => x.ev && x.evKurali !== undefined && !x.replaces?.length)?.id;
}

/** Etiket için öneri kümeleri: etiket, seçili öğe bu kümelerdeyse gösterilir (oyuncu çıkarınca kalanlarda sürer, kendi eklediğinde yok). */
export function recoSets(c: SavedCharacter) {
  const s = c.sheet;
  let spells: string[] = [];
  try { spells = recommendedSpells(s).spellNames; } catch { /* sınıf verisi yok */ }
  const kit = recommendedKit(s.classId);
  return {
    skills: recommendedSkills(s.classId, s.level, s.subclassId, backgroundSkills(s)) as string[],
    spells,
    armor: kit.armorName, shield: kit.shield, weapons: kit.weapons.map((w) => w.name),
    subclass: recommendedSubclassId(s),
    bonuses: recommendedBonuses(s.classId, backgroundById(s.backgroundId)),
  };
}

const withoutAsi = (s: CharacterSheet): CharacterSheet => {
  const { slots, bySlot } = fitAdvancements(s);
  const asi = new Set(slots.filter((x) => x.kind === 'asi').map((x) => bySlot.get(advSlotKey(s, x))));
  return { ...s, advancements: (s.advancements ?? []).filter((a) => !asi.has(a)) };
};

/** Bölümü önerilenle doldurur (mevcut seçimin üstüne yazar). */
export function applyReco(c: SavedCharacter, part: RecoPart): SavedCharacter {
  if (part === 'all') return ALL_PARTS.reduce((x, p) => applyReco(x, p), c);
  const s = c.sheet;
  switch (part) {
    case 'bonuses': return { ...c, sheet: { ...s, backgroundBonuses: recommendedBonuses(s.classId, backgroundById(s.backgroundId)) } };
    case 'skills': return withSpeciesSkills({ ...c, classSkills: recommendedSkills(s.classId, s.level, s.subclassId, backgroundSkills(s)) });
    case 'kit': return withKit({ ...c, sheet: { ...s, offHand: undefined } });
    case 'spells': return withSpells({ ...c, sheet: { ...s, spellNames: [], spellbook: undefined } });
    case 'class': return withClassChoices({ ...c, sheet: { ...s, ...(isMultiSheet(s) ? {} : { subclassId: undefined }), metamagic: [], invocations: [] } });
    case 'asi': return { ...c, sheet: withRecommendedAsi(withoutAsi(s)) };
  }
}

/** Bölümü boşaltır. */
export function clearReco(c: SavedCharacter, part: RecoPart): SavedCharacter {
  if (part === 'all') return ALL_PARTS.reduce((x, p) => clearReco(x, p), c);
  const s = c.sheet;
  switch (part) {
    case 'bonuses': return { ...c, sheet: { ...s, backgroundBonuses: {} } };
    case 'skills': return { ...c, classSkills: [] };
    case 'kit': return { ...c, sheet: { ...s, armorName: 'Zırhsız', shield: false, weapons: [], offHand: undefined, weaponMasteries: undefined } };
    case 'spells': return { ...c, sheet: { ...s, spellNames: [], spellbook: undefined } };
    case 'class': return { ...c, sheet: { ...s, ...(isMultiSheet(s) ? {} : { subclassId: undefined }), metamagic: [], invocations: [] } };
    case 'asi': return { ...c, sheet: withoutAsi(s) };
  }
}

const pick = (c: SavedCharacter, part: Exclude<RecoPart, 'all'>): unknown => {
  const s = c.sheet;
  switch (part) {
    case 'bonuses': return Object.entries(s.backgroundBonuses ?? {}).filter(([, v]) => v).sort();
    case 'skills': return [...c.classSkills].sort();
    case 'kit': return [s.armorName, !!s.shield, (s.weapons ?? []).map((w) => w.name).sort()];
    case 'spells': return [...(s.spellNames ?? [])].sort();
    case 'class': return [s.subclassId ?? null, [...(s.metamagic ?? [])].sort(), [...(s.invocations ?? [])].sort()];
    case 'asi': { const kept = new Set(withoutAsi(s).advancements); return JSON.stringify((s.advancements ?? []).filter((a) => !kept.has(a))); }
  }
};
/** Bölümde oyuncunun önerilenden farklı (dolu) seçimi var mı: doldururken tek satır onay gerekir. */
export function recoWouldOverwrite(c: SavedCharacter, part: RecoPart): boolean {
  const parts = part === 'all' ? ALL_PARTS : [part];
  return parts.some((p) => {
    const cur = pick(c, p);
    const empty = Array.isArray(cur) ? cur.length === 0 || (p === 'kit' && cur[0] === 'Zırhsız' && !cur[1] && (cur[2] as unknown[]).length === 0) || (p === 'class' && cur[0] === null && (cur[1] as unknown[]).length === 0 && (cur[2] as unknown[]).length === 0) : cur === '[]';
    return !empty && JSON.stringify(cur) !== JSON.stringify(pick(applyReco(c, p), p));
  });
}
