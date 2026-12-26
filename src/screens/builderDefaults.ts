/**
 * Görev SD3: oluşturucunun "önerilen" başlangıç değerleri (yalnızca Builder parçasında; kural, komut ya da kayıt alanı
 * eklemez). Yeni karakterde ad, sınıf becerileri, geçmiş bonusu ve donanım hazır gelir: "Devam"a basınca makul bir
 * karakter çıkar. Kullanıcı seçimini değiştirdiyse sınıf ya da geçmiş değişince ezilmez (`isAuto…`).
 */
import { armor, classes, getClass, obtainable, races, spells, weapons, type Invocation, type Spell } from '../data';
import { ABILITIES, type Ability } from '../rules/abilities';
import { SKILLS, SKILL_IDS, type Skill } from '../rules/skills';
import { backgroundById, backgroundOf, backgroundSkills, magicInitiateOf, magicInitiateOptions, originFeatOf, speciesSkillChoice, type Background } from '../rules/backgrounds';
import { classKit, defaultSubclass, gainedFeatures, subclassesOf } from '../rules/classFeatures';
import { ASI_FEAT, advSlotKey, allFeats, applyIncreases, featById, featMechanic, featProblem, featTaken, fitAdvancements, isStyleChoice, knownClasses, scoresBeforeSlot, sheetAdvancementSlots, sheetFeatCtx, type Advancement, type AdvancementSlot } from '../rules/advancement';
import { classesOf, isMultiSheet } from '../rules/mcHook';
import { bonusesOf } from '../rules/backgrounds';
import { masteryOptions, masteryRight, sheetWeaponProficient, weaponMasteryId } from '../rules/mastery';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { bookPicks } from '../battle/create';
import { esyaSil, girdiAdi, kusan, silahGirdileri, yuvaDuzelt } from '../rules/kusanma';
import { kusanili } from '../rules/kusanmaHook';
import { acikAltSiniflar, gucluYetenek, kalkanlari, kolKalkani, kolKalkaniMi, oneriEsyalari, sinifKalkani, sinifKalkaniMi, sinifKalkaniOnerisi, sinifSilahiMi, sinifSilahi, sinifSilahiOnerisi, sinifSilahiSigar, sinifSilahlari, yanSilah, type SinifSilahi, yadigarDonanimi } from '../rules/altSinifEsya';
import { metamagicProblem } from '../battle/sorcerer';
import type { BattleState, Combatant } from '../battle/types';
import { levelCapOf, pickSpells, spellCondition, spellOffCombat } from './spellReco';
import { backgroundPattern, expertiseKit, featSkillCount, needsSubclass, otherSkillsOf, settleAdvancements, spellLimits, withSkills, type CharacterIssue, type SavedCharacter } from '../rules/builder';
import { bareScores, proficientSkills, sheetArmorProficient, spellSlotsFor } from '../rules/stats';
import { eligibleCantrips, invocationKit, invocationSlots, parseInvocation } from '../rules/invocations';
import { genderVisible, packExperimental } from '../rules/subclasses';
import { pickCulture } from '../ui/lineageLook';
import type { SubclassDef } from '../data/types';
import { classSpellList } from '../rules/spellList';
import type { CharacterSheet } from '../rules/stats';
import data from '../../data/onerilen-baslangic.json';
import { getLang, t, type Lang } from '../i18n';
import cokSinif from '../../data/cok-sinif.json';

interface KitDef { zirh: string; kalkan: boolean; silahlar: string[] }
/** Görev ONERI-ROL: koşullu set: `yetenek` STR/DEX'ten yükseği, `altSinif` alt sınıf kimlikleri; yetkin olunmayan set atlanır. */
interface KitVariant extends KitDef { kosul: { yetenek?: 'str' | 'dex'; altSinif?: string[] } }
const KITS = data.siniflar as unknown as Record<string, KitDef & { setler?: KitVariant[] }>;
const SPARE_ARMOR = data.yedekZirh as string[];
const SKILL_PRIO = data.beceriOnceligi as unknown as Record<string, string[]>;
const MASTERY_PRIO = data.ustalikOnceligi.sira as string[];
const METAMAGIC_PRIO = data.metamagicOnceligi.sira as string[];
const INVOCATION_PRIO = data.invocationOnceligi as unknown as { genel: string[]; altSinif: Record<string, string[]>; haric: Record<string, string[]> };
const SPELL_PRIO = data.buyuOnceligi as Record<string, string[]>;
/** ARAYUZ-SADE-2: soyu isteğe bağlı türde önerilen kültür, Fighting Style önerisi, Human Versatile öneri sırası (veride). */
const KULTUR = data.kultur as unknown as Record<string, string>;
const STIL = data.stil as unknown as Record<string, string[]>;
const TUR_FEAT = data.turFeat.sira as string[];
/** UNUTULANLAR-1: 19. seviye Epic Boon yuvasının önerisi (sınıf → feat sırası; `genel` her sınıfın devamı). */
const DESTANSI = data.destansi as unknown as Record<string, string[]>;
/** ARAYUZ-SADE-2: normal/APK modunun geçmiş önerisi kuralı (Serüven modu ileride kendi kuralını `seruven` anahtarıyla ekler). */
const GECMIS = data.modlar.normal.gecmis as { adaylar: string[]; varsayilan: string };
const ANA_YETENEK = cokSinif.siniflar as unknown as Record<string, { anaYetenek: { hepsi?: string[]; biri?: string[] } }>;

export interface RecommendedKit { armorName: string; shield: boolean; weapons: Array<{ name: string }>; /** ALT-SINIF-ESYA: sınıfın silah ailesinden bu seviyenin evresi (eşya adı). */ esya?: string; /** Onun yanındaki ikinci sınıf silahı (Uçan Kılıç'ın yanında asa). */ yanEsya?: string; /** Kalkan ailesinden bu seviyenin evresi. */ kalkanEsya?: string }

/** Önerinin sınıfının kendi seviyesi (çoklu sınıfta ilk sınıfınki). */
const ownLevel = (s: CharacterSheet): number => (isMultiSheet(s) ? classesOf(s).find((e) => e.classId === s.classId)?.level : undefined) ?? s.level;
/** Kalıcı STR ve DEX puanları (eşyasız; hesaplanamazsa taban puanlar). */
function bodyScores(s: CharacterSheet): { str: number; dex: number } {
  try { return bareScores(s); } catch { return s.baseScores; }
}
const strongAbility = (s: CharacterSheet): 'str' | 'dex' => gucluYetenek(s) ?? 'str';

/**
 * Sınıfın önerilen başlangıç donanımı (verideki ad armor/weapons listesinde yoksa Zırhsız ve silahsız). Görev ONERI-ROL:
 * sayfa verilirse koşulu tutan ilk giyilebilir set (`setler`: STR/DEX ve alt sınıf), yoksa sınıfın varsayılan seti; zırh eğitime
 * ve gerekli STR'ye uymazsa yedek sıradaki ilk uygun zırh, yetkin olunmayan silah atlanır. Görev ALT-SINIF-ESYA: alt sınıfın silah ya
 * da kalkan biçimli yadigârı sete eklenir; `buyulu` açıkken sınıfın kendi silahı da (`sinifSilahiOnerisi`).
 */
export function recommendedKit(classId: string, sheet?: CharacterSheet, buyulu = false): RecommendedKit {
  const k = KITS[classId];
  if (!k) return { armorName: 'Zırhsız', shield: false, weapons: [] };
  const trained = (type: Parameters<typeof sheetArmorProficient>[1]) => !sheet || sheetArmorProficient(sheet, type);
  const armorOk = (name: string) => {
    const a = armor.find((x) => x.name === name);
    return !!a && trained(a.type) && (!sheet || (a.strength ?? 0) <= bodyScores(sheet).str);
  };
  const weaponOk = (name: string) => {
    const w = weapons.find((x) => x.name === name);
    return !!w && obtainable(w) && (!sheet || sheetWeaponProficient(sheet, w));
  };
  const fits = (v: KitVariant) => !!sheet && (!v.kosul.yetenek || v.kosul.yetenek === strongAbility(sheet)) && (!v.kosul.altSinif || acikAltSiniflar(sheet).some((e) => e.classId === classId && v.kosul.altSinif?.includes(e.subclassId)))
    && armorOk(v.zirh) && (!v.kalkan || trained('shield')) && v.silahlar.every(weaponOk);
  const kosullu = k.setler?.find(fits), set: KitDef = kosullu ?? k;
  const own = sheet?.classId === classId ? sheet : undefined;
  const yadigar = own && yadigarDonanimi(own);
  const shield = (set.kalkan || !!yadigar?.kalkan) && trained('shield');
  const silahlar = set.silahlar.filter(weaponOk);
  const sinif = own && buyulu ? sinifSilahiOnerisi(own, { shield, weapons: silahlar, dex: kosullu?.kosul.yetenek === 'dex' }) : null;
  const kalan = sinif?.kalan ?? silahlar, kalkanEsya = own && buyulu ? sinifKalkaniOnerisi(own, { shield }, sinif ? [sinif.ad, ...(sinif.yan ? [sinif.yan] : [])] : []) : null;
  return {
    armorName: [set.zirh, ...SPARE_ARMOR].find(armorOk) ?? 'Zırhsız', shield, ...(sinif ? { esya: sinif.ad } : {}), ...(sinif?.yan ? { yanEsya: sinif.yan } : {}), ...(kalkanEsya ? { kalkanEsya } : {}),
    weapons: [...kalan, ...((sinif && own ? yadigarDonanimi(own, sinif.aileler) : yadigar)?.silahlar ?? []).filter((n) => !kalan.includes(n))].map((name) => ({ name })),
  };
}

/**
 * Önerilen sınıf becerileri: sınıf listesinden, sınıfın öncelik sırasıyla (Görev ONERI-ROL: veride `beceriOnceligi`; yazılmayan
 * beceri sonra, sınıfın en önemli yetenekleriyle uyuşan önce); geçmişten gelenler atlanır.
 */
export function recommendedSkills(classId: string, level: number, subclassId: string | undefined, bgSkills: Skill[]): Skill[] {
  const cls = getClass(classId);
  const list: Skill[] = cls.skillChoices.from === 'any' ? SKILL_IDS : cls.skillChoices.from;
  const max = cls.skillChoices.count + classKit(classId, level, subclassId).extraClassSkills;
  const prio = SKILL_PRIO[classId] ?? [];
  const rank = (k: Skill) => { const p = prio.indexOf(k); const i = cls.abilityPriority.indexOf(SKILLS[k].ability as Ability); return p >= 0 ? p : 100 + (i < 0 ? 99 : i); };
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

/** Silahın ortalama hasarı (öneri sıralaması). */
const avgDamage = (d: string): number => { const m = /^(\d+)d(\d+)/.exec(d); return m ? (Number(m[1]) * (Number(m[2]) + 1)) / 2 : Number(d) || 0; };

/**
 * Önerilen ustalık seçimleri: `keep` (oyuncunun seçtikleri), sonra taşınan silahlar; Görev ONERI-ROL: kalan hak sınıfın
 * kullanabildiği silahlardan: karakterin yeteneğine uyan, ustalık özelliği henüz seçilmemiş, donanıma (kalkan) uyan, sonra
 * `ustalikOnceligi` sırası ve hasar. Hak boş kalmaz.
 */
export function recommendedMasteries(sheet: CharacterSheet, keep: readonly string[] = []): string[] {
  // ALT-SINIF-ESYA: hak taşınan silahlara yetmezse önce sınıf silahı, sonra seçilme sırası (ilk yazılan asıl silahtır).
  const own = [...new Set([...silahGirdileri(sheet)].sort((a, b) => Number(sinifSilahiMi(sheet, b.esya ?? '')) - Number(sinifSilahiMi(sheet, a.esya ?? ''))).map((w) => w.name))];
  const count = masteryRight(sheet)?.count ?? 0;
  const options = masteryOptions(sheet);
  const best = strongAbility(sheet);
  const out = keep.filter((id) => options.some((w) => w.id === id)).slice(0, count);
  for (const w of own.flatMap((n) => options.filter((o) => o.name === n))) if (out.length < count && !out.includes(w.id)) out.push(w.id);
  while (out.length < count) {
    const taken = new Set(out.map(weaponMasteryId));
    const score = (w: (typeof options)[number]) => {
      const m = weaponMasteryId(w.id) as string;
      const p = MASTERY_PRIO.indexOf(m);
      return [w.finesse || (w.ranged ? 'dex' : 'str') === best ? 0 : 1, taken.has(m as ReturnType<typeof weaponMasteryId>) ? 1 : 0, sheet.shield && w.twoHanded ? 1 : 0, p < 0 ? 99 : p, -avgDamage(w.damage)];
    };
    const next = options.filter((w) => !out.includes(w.id)).map((w, i) => ({ w, i, s: score(w) }))
      .sort((a, b) => a.s.reduce((r, v, k) => r || v - (b.s[k] ?? 0), 0) || a.i - b.i)[0];
    if (!next) break;
    out.push(next.w.id);
  }
  return out;
}

/** Sınıfın öncelik sırası, sonra bütün sınıfların ortak sırası (`buyuOnceligi.genel`). */
const spellRank = (classId: string) => { const prio = [...(SPELL_PRIO[classId] ?? []), ...(SPELL_PRIO.genel ?? [])]; return (n: string) => { const i = prio.indexOf(n); return i < 0 ? 1000 : i; }; };
const spellOf = (n: string): Spell | undefined => spells.find((x) => x.name === n);
const spellsOf = (names: readonly string[] | undefined): Spell[] => (names ?? []).map(spellOf).filter((x): x is Spell => !!x);
const limitsOf = (s: CharacterSheet) => spellLimits(s.classId, ownLevel(s), s.featureChoices, s.invocations, s.subclassId);
/** Magic Initiate'in (geçmişten) verdiği büyüler: sınıf seçiminde yinelenmez. */
/** Büyünün öneri koşulu bu karakterde tutuyor mu (`zirhsiz`: zırh yok, sınıfın zırhsız AC'si taban 13'ten iyi değil). */
function spellFits(s: CharacterSheet, x: Spell): boolean {
  if (spellCondition(x) !== 'zirhsiz') return true;
  if (s.armorName !== 'Zırhsız') return false;
  const ud = classKit(s.classId, ownLevel(s), s.subclassId, s.featureChoices).unarmoredDefense;
  if (!ud) return true;
  let scores = s.baseScores;
  try { scores = bareScores(s); } catch { /* taban puanlar */ }
  return ud.abilities.filter((a) => a !== 'dex').reduce((n, a) => n + Math.floor((scores[a] - 10) / 2), 0) < 3;
}
const initiateNames = (s: CharacterSheet): string[] => { const mi = magicInitiateOf(s); return mi ? [...mi.cantrips, ...(mi.spell ? [mi.spell] : [])] : []; };

/**
 * Önerilen büyüler (SD3; Görev ONERI-ROL: `pickSpells`): SRD sınıf tablosundaki cantrip / hazırlanan (Wizard'da büyü kitabı)
 * sayılarına kadar, farklı kullanım alanlarından en yüksek seviyeliler; her zaman hazır büyüler ve oyunda çalışmayanlar atlanır,
 * erişilemeyen seviyeler seçilmez. `from`: oyuncunun dokunduğu liste bu sayfadan yeni hakka geçiyor: seçimleri kalır, yalnız
 * `from`'a göre artan hak dolar.
 */
export function recommendedSpells(sheet: CharacterSheet, from?: CharacterSheet): { spellNames: string[]; spellbook?: string[] } {
  const lim = limitsOf(sheet);
  const was = from && limitsOf(from);
  const always = classKit(sheet.classId, ownLevel(sheet), sheet.subclassId, sheet.featureChoices).alwaysPrepared;
  const listed = classSpellList(sheet.classId)
    .filter((x) => !!x.spell && !always.includes(x.name) && !x.spell.mechanics.unsupported && x.level <= lim.maxLevel && spellFits(sheet, x.spell)).map((x) => x.spell as Spell);
  const base = { classId: sheet.classId, rank: spellRank(sheet.classId) };
  const slots = spellSlotsFor(sheet.classId, ownLevel(sheet));
  const elsewhere = new Set([...initiateNames(sheet), ...bookPicks(sheet)]);
  /** Başka kaynaktan zaten bilinen büyü yalnız hak başka türlü dolmuyorsa. */
  const fill = (pool: Spell[], count: number, keep: Spell[], skip: ReadonlySet<string>): Spell[] => {
    const first = pickSpells(pool.filter((x) => !skip.has(x.name)), { ...base, count, keep, levelCap: levelCapOf(slots) });
    return first.length < count ? [...first, ...pickSpells(pool, { ...base, count: count - first.length, keep: [...keep, ...first] })] : first;
  };
  const kept = from ? spellsOf(sheet.spellNames) : [];
  const keptOf = (cantrip: boolean) => kept.filter((x) => (x.level === 0) === cantrip && !always.includes(x.name));
  const room = (max: number, old: number | undefined, have: number) => Math.max(0, Math.min(max - have, old === undefined ? max : max - old));
  const cantrips = fill(listed.filter((x) => x.level === 0), room(lim.cantrips, was?.cantrips, keptOf(true).length), keptOf(true), elsewhere);
  const leveled = listed.filter((x) => x.level > 0);
  const prepared = room(lim.prepared, was?.prepared, keptOf(false).length);
  const done = (more: Spell[]) => [...kept, ...cantrips, ...more].map((x) => x.name);
  if (lim.spellbook === null) return { spellNames: done(fill(leveled, prepared, keptOf(false), elsewhere)) };
  // Büyü kitabı: Evocation Savant'ın ek büyüleri okuldan (`bookSchool`; en az `base` tanesi düşük seviyeli); okul dışı temel sınırda.
  const had = from ? spellsOf(sheet.spellbook ?? sheet.spellNames?.filter((n) => (spellOf(n)?.level ?? 0) > 0)) : [];
  const size = room(lim.spellbook, was?.spellbook ?? undefined, had.length);
  const school = lim.bookSchool;
  const low = school && !from ? pickSpells(leveled.filter((x) => x.school === school.school && x.level <= (school.maxBaseLevel ?? 9)), { ...base, count: school.base ?? 0 }) : [];
  const free = school ? lim.spellbook - school.count : Infinity;
  const book = [...had, ...low, ...pickSpells(leveled, { ...base, count: size - low.length, keep: [...had, ...low], seeds: low, levelCap: levelCapOf(slots, lim.spellbook / Math.max(1, lim.prepared)),
    allow: (x, cur) => !school || x.school === school.school || cur.filter((y) => y.school !== school.school).length < free })];
  return { spellNames: done(fill(book, prepared, keptOf(false), elsewhere)), spellbook: book.map((x) => x.name) };
}

/** Büyü seçimi isteyen sınıf özelliklerinin (`spellPicks`: Mystic Arcanum, Spell Mastery, Signature Spells) bu seviyedeki yuvaları. */
const pickSlots = (s: CharacterSheet) => gainedFeatures(s.classId, ownLevel(s), s.subclassId)
  .flatMap((f) => (f.mechanic?.spellPicks ?? []).filter((p) => ownLevel(s) >= (p.minClassLevel ?? 1)).map((p) => ({ key: `${f.key}/${p.slot}`, p })));
/** Boş (ya da artık kitapta olmayan) `spellPicks` yuvaları aynı yardımcıyla dolar; oyuncunun geçerli seçimi kalır. */
function withSpellPicks(s: CharacterSheet): CharacterSheet {
  const slots = pickSlots(s);
  if (!slots.length) return s;
  const choices: Record<string, string> = { ...(s.featureChoices ?? {}) };
  const book = new Set([...(s.spellbook ?? []), ...(s.spellNames ?? [])]);
  const cls = getClass(s.classId).spellCode;
  const chosen: Spell[] = [];
  for (const { key, p } of slots) {
    const pool = spells.filter((x) => x.level === p.level && x.classes.includes(p.cls ?? cls ?? '') && !x.mechanics.unsupported
      && (!p.castingTime || x.castingTime === p.castingTime) && (!p.fromBook || book.has(x.name)));
    const cur = pool.find((x) => x.name === choices[key]);
    const next = cur ?? pickSpells(pool, { classId: s.classId, rank: spellRank(s.classId), count: 1, keep: chosen })[0];
    if (!next) continue;
    chosen.push(next);
    choices[key] = next.name;
  }
  return { ...s, featureChoices: choices };
}
const withoutSpellPicks = (s: CharacterSheet): CharacterSheet => {
  const keys = new Set(pickSlots(s).map((x) => x.key));
  if (!keys.size || !s.featureChoices) return s;
  return { ...s, featureChoices: Object.fromEntries(Object.entries(s.featureChoices).filter(([k]) => !keys.has(k))) };
};

/** Büyü listesi boş ya da bu sınıf ve seviyenin önerisiyle aynı mı (kullanıcı dokunmamış). */
export function isAutoSpells(c: SavedCharacter): boolean {
  const cur = c.sheet.spellNames ?? [];
  if (cur.length === 0) return true;
  try { return sameSet(cur, recommendedSpells(c.sheet).spellNames); } catch { return false; }
}

/** Önerilen büyüler bu karaktere yazılır (yalnız büyü alanları). */
function withSpells(c: SavedCharacter): SavedCharacter {
  const write = (s: CharacterSheet): CharacterSheet => {
    const rec = recommendedSpells(s);
    const sheet: CharacterSheet = { ...s, spellNames: rec.spellNames };
    if (rec.spellbook) sheet.spellbook = rec.spellbook; else delete sheet.spellbook;
    return sheet;
  };
  try {
    const first = write(c.sheet);
    const picked = withSpellPicks(first);
    // Kitaptan seçilen her zaman hazır büyü (Spell Mastery) hazırlananlardan yer yemez.
    return { ...c, sheet: picked === first ? first : write(picked) };
  } catch { return c; }
}

/** Görev ONERI-ROL: oyuncunun dokunduğu büyü listesinde seçimleri kalır, yalnız `before`'a göre yeni açılan hak dolar. */
function withNewSpells(before: SavedCharacter, c: SavedCharacter): SavedCharacter {
  if (before.sheet.classId !== c.sheet.classId) return c;
  try {
    const rec = recommendedSpells(c.sheet, before.sheet);
    return { ...c, sheet: withSpellPicks({ ...c.sheet, spellNames: rec.spellNames, ...(rec.spellbook ? { spellbook: rec.spellbook } : {}) }) };
  } catch { return c; }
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
 * ARAYUZ-SADE-2: geçmişin Magic Initiate'i (Acolyte, Sage) eksikse önerilir: 2 cantrip ve 1 büyü; Görev ONERI-ROL: sınıf
 * büyüleriyle aynı yardımcıdan (`pickSpells`), sınıfın kendi büyülerinde olmayan kullanım alanları önce; yetenek sınıfın büyü
 * yeteneği (INT/WIS/CHA ise). Var olan eksiksiz seçime dokunulmaz.
 */
export function withMagicInitiate(c: SavedCharacter): SavedCharacter {
  const mi = magicInitiateOf(c.sheet);
  if (!mi || (mi.cantrips.length >= 2 && mi.spell)) return c;
  const opt = magicInitiateOptions(mi.list);
  const own = spellsOf([...(c.sheet.spellNames ?? []), ...classKit(c.sheet.classId, ownLevel(c.sheet), c.sheet.subclassId, c.sheet.featureChoices).alwaysPrepared]);
  const pickFrom = (names: string[], have: string[], count: number): string[] => {
    const pool = spellsOf(names).filter((x) => !x.mechanics.unsupported && spellFits(c.sheet, x));
    const cantrip = pool[0]?.level === 0;
    const o = { classId: mi.list, rank: spellRank(mi.list) };
    const keep = [...own.filter((x) => (x.level === 0) === cantrip), ...spellsOf(have)];
    const first = pickSpells(pool, { ...o, count, keep });
    // Liste sınıfın bildikleriyle tükendiyse yinelenen seçilir.
    return [...first, ...(first.length < count ? pickSpells(pool, { ...o, count: count - first.length, keep: [...first, ...spellsOf(have)] }) : [])].map((x) => x.name);
  };
  const cantrips = mi.cantrips.length >= 2 ? mi.cantrips : [...mi.cantrips, ...pickFrom(opt.cantrips, mi.cantrips, 2 - mi.cantrips.length)];
  const spell = mi.spell ?? pickFrom(opt.spells, [], 1)[0];
  if (cantrips.length < 2 || !spell) return c;
  const ab = getClass(c.sheet.classId).casting?.ability;
  const ability = ab === 'int' || ab === 'wis' || ab === 'cha' ? ab : undefined;
  return { ...c, sheet: { ...c.sheet, magicInitiate: { ...(c.sheet.magicInitiate ?? {}), [mi.list]: { cantrips, spell, ...(ability ? { ability } : {}) } } } };
}

/** Magic Initiate seçimi önerinin kendisi mi (dokunulmamış). */
function isAutoInitiate(c: SavedCharacter): boolean {
  const mi = magicInitiateOf(c.sheet);
  if (!mi) return true;
  const rec = magicInitiateOf(withMagicInitiate(withoutInitiate(c)).sheet);
  return !!rec && rec.spell === mi.spell && sameSet(rec.cantrips, mi.cantrips);
}
const withoutInitiate = (c: SavedCharacter): SavedCharacter => {
  const mi = magicInitiateOf(c.sheet);
  if (!mi) return c;
  const rest = Object.fromEntries(Object.entries(c.sheet.magicInitiate ?? {}).filter(([k]) => k !== mi.list));
  return { ...c, sheet: { ...c.sheet, magicInitiate: rest } };
};

/** Geçmiş yeni sınıfa göre önerilene çevrilir (dokunulmamışsa); bonus, çakışan beceri ve Magic Initiate buna göre. */
function withRecommendedBackground(before: SavedCharacter, c: SavedCharacter): SavedCharacter {
  if (!isAutoBackground(before)) return c;
  const id = recommendedBackground(c.sheet.classId);
  if (id === c.sheet.backgroundId) return withMagicInitiate(c);
  return withMagicInitiate(reSuggestAfterBackground(c, { ...c, sheet: { ...c.sheet, backgroundId: id } }));
}

/** Metamagic seçeneği bu büyüde kullanılabilir mi (motorun kendi denetimi, puan sınırı olmadan). */
function metamagicFits(id: string, spell: Spell): boolean {
  const actor = { metamagic: { [id]: 0 }, traits: [], economy: {}, resources: {}, features: {} } as unknown as Combatant;
  return metamagicProblem({ kuralSurumu: CURRENT_RULES, order: [], turnIndex: 0, round: 1 } as unknown as BattleState, actor, [id], spell) === null;
}
/**
 * Önerilen Metamagic (hak yoksa null): `keep`, sonra verideki sıradan (`metamagicOnceligi`) karakterin savaş büyülerinden en az
 * birinde kullanılabilenler; ancak hak başka türlü dolmuyorsa kalanlar. `known`: karakterin büyüleri.
 */
function recommendedMetamagic(s: CharacterSheet, known: () => string[], keep: readonly string[] = []): { list: string[]; count: number } | null {
  const mm = classKit(s.classId, ownLevel(s), s.subclassId).metamagic;
  if (!mm || mm.count <= 0) return null;
  const kit = classKit(s.classId, ownLevel(s), s.subclassId, s.featureChoices);
  const mine = spellsOf([...known(), ...kit.alwaysPrepared]).filter((x) => !spellOffCombat(x));
  const all = [...METAMAGIC_PRIO.filter((x) => mm.costs[x] !== undefined), ...Object.keys(mm.costs).filter((x) => !METAMAGIC_PRIO.includes(x))];
  const works = all.filter((id) => mine.some((x) => metamagicFits(id, x)));
  return { list: [...new Set([...keep, ...works, ...all])].slice(0, Math.max(mm.count, keep.length)), count: mm.count };
}

/**
 * Önerilen Eldritch Invocation'lar (hak yoksa null). Görev ONERI-ROL: verideki sıra (`invocationOnceligi`; alt sınıfınki önce),
 * yalnız ön koşulu tutanlar: seviye, gereken Invocation (zincir birlikte eklenir, sığmıyorsa atlanır), uygun cantrip, pact
 * silahı olacak yakın dövüş silahı. `known`: karakterin büyüleri; `keep`: oyuncunun seçtikleri.
 */
function recommendedInvocations(s: CharacterSheet, known: () => string[], keep: readonly string[] = []): { list: string[]; count: number } | null {
  const slots = invocationSlots(s.classId, ownLevel(s));
  if (!slots || slots.count <= 0) return null;
  const byId = new Map(slots.list.map((v) => [v.id, v]));
  const names = known();
  const rank = spellRank(s.classId);
  const elde = silahGirdileri(s);
  const arms = elde.length ? elde : recommendedKit(s.classId, s).weapons;
  /** Kayda yazılacak değer (`kimlik` ya da `kimlik:seçim`); ön koşul tutmuyorsa null. */
  const entry = (v: Invocation): string | null => {
    if (INVOCATION_PRIO.haric[s.subclassId ?? '']?.includes(v.id) || v.status === 'none' || v.minLevel > ownLevel(s)) return null;
    if (v.repeatable === 'feat') { const f = TUR_FEAT.find((id) => id !== originFeatOf(s) && !featTaken(s, id)); return f ? `${v.id}:${f}` : null; }
    if (v.repeatable) { const best = eligibleCantrips(v, names).sort((a, b) => rank(a) - rank(b))[0]; return best ? `${v.id}:${best}` : null; }
    if (v.effect?.rituals) {
      const r = pickSpells(spellsOf(v.ritualOptions).filter((x) => !names.includes(x.name)), { classId: s.classId, rank, count: v.effect.rituals });
      return r.length === v.effect.rituals ? `${v.id}:${r.map((x) => x.name).join('|')}` : null;
    }
    return v.effect?.pactWeapon && !arms.some((w) => !weapons.find((x) => x.name === w.name)?.ranged) ? null : v.id;
  };
  const out = [...keep];
  const taken = () => new Set(out.map((x) => parseInvocation(x)[0]));
  for (const id of new Set([...(INVOCATION_PRIO.altSinif[s.subclassId ?? ''] ?? []), ...INVOCATION_PRIO.genel, ...byId.keys()])) {
    const have = taken();
    const chain: string[] = [];
    let ok = true;
    for (let v = byId.get(id); v && !have.has(v.id); v = v.requires ? byId.get(v.requires) : undefined) {
      const e = entry(v);
      if (!e) { ok = false; break; }
      chain.unshift(e);
    }
    if (ok && out.length + chain.length <= slots.count) out.push(...chain);
  }
  return { list: out, count: slots.count };
}
/**
 * Görev OLUSTURUCU-YUVA-HATASI: sayılı seçim (Metamagic, Invocation) seviyenin hakkına göre: boş ya da dokunulmamış (önceki
 * seviyenin önerisi) liste yeniden önerilir; oyuncunun listesi korunur, yalnız eksiği önerilenle tamamlanır. Değişmezse null.
 */
function fillChoices(cur: string[] | undefined, rec: (keep?: readonly string[]) => { list: string[]; count: number } | null, was?: { list: string[] } | null): string[] | null {
  const have = cur ?? [];
  const next = have.length === 0 || (was && sameSet(have, was.list)) ? rec()?.list : rec(have)?.list;
  return !next || sameSet(have, next) ? null : next;
}

/** Pact silahı isteyen Invocation varken seçilmemiş (ya da artık taşınmayan) pact silahı: en çok hasarlı yakın dövüş silahı. */
function withPactWeapon(s: CharacterSheet): CharacterSheet {
  if (!invocationKit(s.classId, ownLevel(s), s.invocations).pactWeapon) return s;
  // Görev KUSANMA: büyülü silah da pact silahı olur (kendi adıyla).
  const melee = silahGirdileri(s).flatMap((x) => { const w = weapons.find((y) => y.name === x.name); return w && !w.ranged ? [{ ad: girdiAdi(x), damage: w.damage }] : []; });
  if (melee.some((w) => w.ad === s.pactWeapon)) return s;
  const best = [...melee].sort((a, b) => avgDamage(b.damage) - avgDamage(a.damage))[0];
  return best ? { ...s, pactWeapon: best.ad } : s;
}

/** Sınıf becerileri hakka göre: dokunulmamış öneri yenilenir, oyuncunun seçimleri kalır ve eksiği önerilenle tamamlanır; hak azaldıysa sondakiler düşer. */
function fillSkills(before: SavedCharacter, c: SavedCharacter): Skill[] {
  const s = c.sheet;
  const rec = recommendedSkills(s.classId, s.level, s.subclassId, backgroundSkills(s));
  if (isAutoSkills(before)) return rec;
  return [...c.classSkills, ...rec.filter((k) => !c.classSkills.includes(k))].slice(0, rec.length);
}

/** Boş alt sınıf önerilir (yalnız boşken). Çoklu sınıfta alt sınıf sınıf başına (Sınıflar paneli); `subclassId` tek başına yazılmaz. */
function withSubclass(c: SavedCharacter): SavedCharacter {
  const s = c.sheet;
  if (!needsSubclass(s) || s.subclassId || isMultiSheet(s)) return c;
  // Görev AS2: önce sınıfın varsayılanı (data/alt-sinif-gorunum.json `varsayilan`), yoksa ilk tam çalışan paket alt sınıfı.
  const sub = recommendedSubclassId(s);
  return sub ? { ...c, sheet: { ...s, subclassId: sub } } : c;
}

/** Metamagic ve Invocation hakları (boş ya da dokunulmamışsa öneri, oyuncunun listesinde yalnız eksik). */
export function withCountedChoices(c: SavedCharacter, before?: SavedCharacter): SavedCharacter {
  let s = c.sheet;
  const was = before?.sheet.classId === s.classId ? before.sheet : undefined;
  // Büyüler dokunulmamışsa bu adımda yeniden önerilecek: seçenekler o listeye göre.
  const auto = isAutoSpells(was && before ? before : c);
  const known = (x: CharacterSheet, fresh: boolean) => () => {
    if (!fresh) return x.spellNames ?? [];
    try { return recommendedSpells(x).spellNames; } catch { return x.spellNames ?? []; }
  };
  const bare = (x: CharacterSheet) => ({ ...x, invocations: [] });
  const invocations = fillChoices(s.invocations, (keep) => recommendedInvocations(s, known(auto ? bare(s) : s, auto), keep), was && recommendedInvocations(was, known(auto ? bare(was) : was, auto)));
  if (invocations) s = withPactWeapon({ ...s, invocations });
  const next = s;
  const metamagic = fillChoices(s.metamagic, (keep) => recommendedMetamagic(next, known(next, auto), keep), was && recommendedMetamagic(was, known(was, auto)));
  if (metamagic) s = { ...s, metamagic };
  return s === c.sheet ? c : { ...c, sheet: s };
}

/**
 * Sınıfın zorunlu özel seçimleri boşsa önerilir: alt sınıf, Metamagic, Eldritch Invocation (Görev ONERI-ROL: sıra veride). Böylece
 * "İleri"ye basan çocuğun karakteri bu yüzden eksik kalmaz.
 */
export function withClassChoices(c: SavedCharacter, before?: SavedCharacter): SavedCharacter {
  return withCountedChoices(withSubclass(c), before);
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
  const blank = s.armorName === 'Zırhsız' && !s.shield && (s.weapons ?? []).length === 0 && !oneriEsyalari(s).length;
  return blank || kitKey(gearOf(s)) === kitKey(recommendedKit(s.classId, s, c.buyuluOneri));
}
/** Sayfadaki donanım, önerilen donanımla aynı biçimde (karşılaştırma için). */
const gearOf = (s: CharacterSheet): RecommendedKit => ({ armorName: s.armorName, shield: !!s.shield || kalkanlari(s).some(sinifKalkaniMi), weapons: s.weapons ?? [], ...((l) => (l.length ? { esya: l[0]!, ...(l.length > 1 ? { yanEsya: l.slice(1).join() } : {}) } : {}))(sinifSilahlari(s)), ...((l) => (l.length ? { kalkanEsya: l.join() } : {}))(kalkanlari(s)) });
const kitKey = (k: RecommendedKit): string => JSON.stringify([k.armorName, !!k.shield, k.weapons.map((w) => w.name).sort(), [k.esya, k.yanEsya].filter(Boolean).sort().join(), k.kalkanEsya ?? null]);
/** Sınıf silahı bütünüyle çıkar; `duz`: yerine aynı türden düz silah kalır. Pact silahı ve yan el yenisini gösterir. */
function silahDegis(s: CharacterSheet, eski: string, yeni: string | null, duz?: string): CharacterSheet {
  const ad = yeni ?? duz;
  let x = esyaSil(s, eski);
  if (yeni) x = kusan(x, yeni);
  else if (duz && !x.weapons?.some((w) => w.name === duz)) x = { ...x, weapons: [...(x.weapons ?? []), { name: duz }] };
  return { ...x, ...(ad && s.pactWeapon === eski ? { pactWeapon: ad } : {}), ...(ad && s.offHand === eski ? { offHand: ad } : {}) };
}

/** Sınıf silahının yerini aldığı düz silah; `ek` silah kimsenin yerini almaz. */
const duzu = (e: SinifSilahi): string | undefined => (e.yer === 'ek' ? undefined : e.taban.name);
/** Önerilen sınıf silahları (ve yanındaki) çıkar, yerlerinde aynı türden düz silah kalır. */
function silahlariDuzle(s: CharacterSheet, oneri: CharacterSheet): CharacterSheet {
  return [sinifSilahi(oneri), yanSilah(oneri)].reduce((x, e) => (e && x.itemNames.includes(e.it.name) ? silahDegis(x, e.it.name, null, duzu(e)) : x), s);
}

/** Donanım + ustalık önerisi bu karaktere yazılır (yalnız bu alanlar). */
function withKit(c: SavedCharacter): SavedCharacter {
  const soyunuk = oneriEsyalari(c.sheet).reduce(esyaSil, c.sheet);
  const k = recommendedKit(c.sheet.classId, soyunuk, c.buyuluOneri);
  const giyik: CharacterSheet = { ...soyunuk, armorName: k.armorName, shield: k.shield, weapons: k.weapons, offHand: undefined };
  // Asa ana elde, Uçan Kılıç yanında: önce yanındaki yazılır.
  const elde = [k.yanEsya, k.esya, k.kalkanEsya].reduce<CharacterSheet>((x, n) => (n ? kusan(x, n) : x), giyik);
  const sheet = withPactWeapon(k.esya && invocationKit(elde.classId, ownLevel(elde), elde.invocations).pactWeapon ? { ...elde, pactWeapon: k.esya } : elde);
  const masteries = recommendedMasteries(sheet);
  return { ...c, sheet: { ...sheet, weaponMasteries: masteries.length ? masteries : undefined } };
}

/** Görev ONERI-ROL: ustalık seçimleri kalır, boş hak dolar (hak hiç boş kalmaz); seviye düşünce fazlası yalnız dokunulmamış öneride çıkar. */
export function withMasteries(c: SavedCharacter, before?: SavedCharacter): SavedCharacter {
  const cur = c.sheet.weaponMasteries ?? [];
  const count = masteryRight(c.sheet)?.count ?? 0;
  if (cur.length === count || (cur.length > count && !(before && sameSet(cur, recommendedMasteries(before.sheet))))) return c;
  return { ...c, sheet: { ...c.sheet, weaponMasteries: recommendedMasteries(c.sheet, cur) } };
}

/** Görev BECERI-SRD (D11): türün beceri hakkı (Human Skillful, Elf Keen Senses) önerilir; geçerli seçimler kalır, sınıf ya da
 * geçmişle çakışan ve türün listesinde olmayanlar çıkar. Geçmişsiz eski kayda dokunulmaz. */
const SPECIES_SKILL_PREF: Skill[] = ['perception', 'insight', 'survival', 'athletics', 'stealth', 'acrobatics'];
export function withSpeciesSkills(c: SavedCharacter): SavedCharacter {
  const s = c.sheet;
  if (!backgroundOf(s)) return withFeatSkills(c);
  const sc = speciesSkillChoice(s);
  const need = sc?.count ?? 0;
  const taken = new Set<Skill>([...backgroundSkills(s), ...c.classSkills]);
  const ok = (k: Skill) => !taken.has(k) && (!sc?.from || sc.from.includes(k));
  const kept = c.otherSkills.filter(ok).slice(0, need);
  const pool = [...SPECIES_SKILL_PREF, ...SKILL_IDS].filter((k, i, a) => a.indexOf(k) === i && ok(k) && !kept.includes(k));
  const next = [...kept, ...pool.slice(0, Math.max(0, need - kept.length))];
  return withFeatSkills(next.length === c.otherSkills.length && next.every((k, i) => k === c.otherSkills[i]) ? c : { ...c, otherSkills: next });
}

/** Görev HAZIR-24: Skilled feat'inin (geçmişten) becerileri önerilir: geçerli seçimler kalır, başka kaynaktan zaten gelen
 * beceri çıkar, boş hak sınıfın beceri sırasıyla dolar. Skilled yoksa dokunulmaz. */
function withFeatSkills(c: SavedCharacter): SavedCharacter {
  const need = featSkillCount(c);
  if (need === 0) return c;
  const taken = new Set<Skill>([...backgroundSkills(c.sheet), ...c.classSkills, ...otherSkillsOf(c)]);
  const cur = c.featSkills ?? [];
  const kept = cur.filter((k, i) => !taken.has(k) && cur.indexOf(k) === i).slice(0, need);
  const pool = [...(SKILL_PRIO[c.sheet.classId] ?? []) as Skill[], ...SPECIES_SKILL_PREF, ...SKILL_IDS].filter((k, i, a) => a.indexOf(k) === i && !taken.has(k) && !kept.includes(k));
  const next = [...kept, ...pool.slice(0, need - kept.length)];
  return sameSet(cur, next) ? c : { ...c, featSkills: next };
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
  // Görev ONERI-ROL: önce sınıfın büyüleri, sonra Magic Initiate (öneriyse) kalan kullanım alanlarından; donanım son puanlara göre.
  const scored: SavedCharacter = { ...withBg, sheet: { ...withRecommendedAsi(withBg.sheet), magicInitiate: s.magicInitiate } };
  // Görev HAZIR-24: hazır gelen donanımda yalnız boş ustalık hakkı dolar.
  const armed = isAutoKit(next) ? withKit(scored) : withMasteries(scored);
  return withExpertise(withSpeciesSkills(withMagicInitiate(withSpells(armed))));
}

/** Sınıf değişti: dokunulmamış öneriler yeni sınıfa göre yenilenir; kullanıcının seçimleri ve geri gelen taslak ezilmez. */
export function reSuggestAfterClassSwitch(before: SavedCharacter, after0: SavedCharacter, takenNames: readonly string[] = []): SavedCharacter {
  // ALT-SINIF-ESYA: önceki sınıfın silahı yeni sınıfta uyumlanamaz: yerinde aynı türden düz silah kalır (donanım dokunulmamışsa o da yenilenir).
  const after = before.buyuluOneri && before.sheet.classId !== after0.sheet.classId ? { ...after0, sheet: silahlariDuzle(after0.sheet, before.sheet) } : after0;
  let c = settleAdvancements(reSuggestName(before, withClassChoices(after), takenNames), true);
  const s = c.sheet;
  if (isAutoSkills(before) && c.classSkills.length === 0) {
    c = { ...c, classSkills: recommendedSkills(s.classId, s.level, s.subclassId, backgroundSkills(s)) };
  }
  if (isAutoBonuses(before)) {
    c = { ...c, sheet: { ...c.sheet, backgroundBonuses: recommendedBonuses(s.classId, backgroundById(s.backgroundId)) } };
  }
  if (isAutoKit(before)) c = withKit(c);
  c = withMasteries(c);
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
      const next = [...(STIL[tutus(sheet)] ?? []), ...(STIL[slot.classId ?? sheet.classId] ?? []), ...styleFeats].find((id) => isStyleChoice(id) && !featTaken({ ...sheet, advancements: list }, id));
      if (next) list = [...list, { level: slot.level, featId: next, ...cls }];
      continue;
    }
    if (slot.kind === 'epic') {
      const next = recommendedBoon({ ...sheet, advancements: list }, slot, applyIncreases(created, list));
      if (next) list = [...list, { ...next, ...cls }];
      continue;
    }
    // Bütün seçimlerin üstüne tam +2 kazandıran ilk yetenek (sonraki yuvalar ya da öbür sınıf 20'ye çıkardıysa sıradaki).
    const now = applyIncreases(created, list);
    const ab = getClass(sheet.classId).abilityPriority.find((x) => now[x] + 2 <= 20);
    if (ab) list = [...list, { level: slot.level, featId: ASI_FEAT, abilities: { [ab]: 2 }, ...cls }];
  }
  return list.length === (sheet.advancements ?? []).length ? sheet : { ...sheet, advancements: list };
}

/** Karakterin asıl silahının tutuşu (sınıf silahı düz silahın yerine geçtiyse o, yoksa ilk silah): Fighting Style önerisi ona göre. */
function tutus(s: CharacterSheet): 'ikiElli' | 'menzilli' | 'tekElli' {
  const elde = silahGirdileri(s), sinif = sinifSilahi(s);
  const ana = weapons.find((w) => w.name === ((sinif?.yer === 'ana' && elde.find((x) => sinifSilahiMi(s, x.esya ?? ''))) || elde[0])?.name);
  return ana?.ranged ? 'menzilli' : ana?.twoHanded && !kusanili(s).shield ? 'ikiElli' : 'tekElli';
}
/** ALT-SINIF-ESYA: silah değişince dokunulmamış Fighting Style önerisi yenisine geçer (oyuncunun seçtiği stil kalır). */
function refitStil(before: SavedCharacter, after: SavedCharacter): SavedCharacter {
  const [a, b] = [before.sheet, after.sheet];
  if (a.classId !== b.classId || tutus(a) === tutus(b)) return after;
  const stiller = (s: CharacterSheet) => (s.advancements ?? []).filter((x) => isStyleChoice(x.featId));
  const oneri = (s: CharacterSheet) => stiller(withRecommendedAsi({ ...s, advancements: (s.advancements ?? []).filter((x) => !isStyleChoice(x.featId)) }));
  const id = (l: Advancement[]) => l.map((x) => x.featId).join();
  // Bu elle bu seviyede eski silaha önerilecek olan duruyorsa oyuncu dokunmamıştır.
  const eskiSilahla = oneri({ ...b, weapons: a.weapons, itemNames: a.itemNames, canta: a.canta, esyaTaban: a.esyaTaban, armorName: a.armorName, shield: a.shield });
  const elde = stiller(b);
  if (!elde.length || id(elde) !== id(eskiSilahla)) return after;
  return { ...after, sheet: { ...b, advancements: [...(b.advancements ?? []).filter((x) => !isStyleChoice(x.featId)), ...oneri(b)] } };
}

/** UNUTULANLAR-1: Epic Boon yuvasına verideki sıradan ön koşulu tutan, alınmamış ilk boon; +1 sınıfın ilk uygun yeteneğine (tavan 30). */
function recommendedBoon(sheet: CharacterSheet, slot: AdvancementSlot, now: Record<Ability, number>): Advancement | null {
  const cls = slot.classId ?? sheet.classId;
  const ctx = sheetFeatCtx(sheet, now);
  for (const id of [...(DESTANSI[cls] ?? []), ...(DESTANSI.genel ?? [])]) {
    const f = featById(id);
    if (!f || featTaken(sheet, id) || featProblem(f, slot, ctx) !== null) continue;
    const m = featMechanic(id)?.abilityIncrease;
    const n = m?.amount ?? 1;
    const ab = m && getClass(cls).abilityPriority.find((x) => (!m.choices || m.choices.includes(x)) && now[x] + n <= (m.max ?? 20));
    return { level: slot.level, featId: id, ...(ab ? { abilities: { [ab]: n } } : {}) };
  }
  return null;
}

/** UNUTULANLAR-1: oluşturucunun sorun listesi: boş Epic Boon yuvaları (yalnız oluşturucu sorar; kayıtlı karakter listede ve savaşta engellenmez). */
export function emptyBoonIssues(sheet: CharacterSheet): CharacterIssue[] {
  if (!knownClasses(sheet)) return [];
  const { slots, bySlot } = fitAdvancements(sheet);
  return slots.filter((x) => x.kind === 'epic' && !bySlot.has(advSlotKey(sheet, x)))
    .map((x) => ({ step: 'progress', text: t().builder.wiz.boonEmpty(x.level), slot: advSlotKey(sheet, x) }));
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
  return reSuggestAfterSubclass(before, withSubclass(after));
}

/** Alt sınıf (ya da seviye) değişti: dokunulmamış beceri, büyü, uzmanlık ve boş yuva önerileri yenilenir (alt sınıf seçilmez). */
export function reSuggestAfterSubclass(before: SavedCharacter, after: SavedCharacter): SavedCharacter {
  let c = withCountedChoices(settleAdvancements(after, true), before);
  c = withMasteries({ ...c, classSkills: fillSkills(before, c) }, before);
  // Dokunulmamış Magic Initiate sınıfın önerisinden yer almasın: önce sınıfın büyüleri, sonra kalanlardan o.
  c = !isAutoSpells(before) ? withNewSpells(before, c)
    : isAutoInitiate(before) ? withMagicInitiate(withSpells(withoutInitiate(c))) : withSpells(c);
  return withExpertise(withSpeciesSkills({ ...c, sheet: withRecommendedAsi(c.sheet) }));
}

/**
 * Görev ONERI-ROL: puan, alt sınıf ya da seçenek değişince dokunulmamış donanım önerisi yeniden seçilir (STR/DEX seti, zırhın
 * STR şartı, eğitim). Bu adımda ya da önce elle değiştirilmiş ve temizlenmiş donanıma dokunulmaz.
 */
function refitKit(before: SavedCharacter, after: SavedCharacter): SavedCharacter {
  const [a, b] = [before.sheet, after.sheet];
  if (a.classId !== b.classId || a.armorName !== b.armorName || a.shield !== b.shield || a.weapons !== b.weapons || a.itemNames !== b.itemNames || a.canta !== b.canta) return after;
  const now = kitKey(gearOf(b));
  if (now !== kitKey(recommendedKit(a.classId, a, before.buyuluOneri)) || now === kitKey(recommendedKit(b.classId, b, after.buyuluOneri))) return sinifSilahiYenile(before, after);
  const own = sameSet(a.weaponMasteries ?? [], recommendedMasteries(a)) ? undefined : b.weaponMasteries;
  const next = withKit(after);
  return own ? withMasteries({ ...next, sheet: { ...next.sheet, weaponMasteries: own } }) : next;
}

/** ALT-SINIF-ESYA: oyuncu donanımın kalanını değiştirmiş olsa da önerilen sınıf silahı seviyeyle evre atlar; çıkarılmış olan geri gelmez. */
function sinifSilahiYenile(before: SavedCharacter, after: SavedCharacter): SavedCharacter {
  const [a, b] = [before.sheet, after.sheet];
  if (!after.buyuluOneri || a.level === b.level) return after;
  const silahli = silahYenile(after, a, b), s = silahli.sheet, kol = s.itemNames.some(kolKalkaniMi), eskiK = kol ? kolKalkani(a) : sinifKalkani(a);
  if (!eskiK || !s.itemNames.includes(eskiK.name)) return silahli;
  const yeniK = kol ? kolKalkani(s) : sinifKalkani(s), ad = yeniK && sinifSilahiSigar(s, yeniK, sinifSilahlari(s)) ? yeniK.name : null;
  if (ad === eskiK.name) return silahli;
  const x = esyaSil(s, eskiK.name);
  return { ...silahli, sheet: ad ? kusan(x, ad) : kol ? x : { ...x, shield: true } };
}
function silahYenile(after: SavedCharacter, a: CharacterSheet, b0: CharacterSheet): SavedCharacter {
  const x = silahAtla(after, sinifSilahi(a), sinifSilahi(b0), b0);
  return silahAtla(x, yanSilah(a), yanSilah(x.sheet), x.sheet, [sinifSilahi(x.sheet)?.it.name ?? ''].filter((n) => x.sheet.itemNames.includes(n)));
}
function silahAtla(after: SavedCharacter, eski: SinifSilahi | null, yeni: SinifSilahi | null, b: CharacterSheet, yaninda: readonly string[] = []): SavedCharacter {
  if (!eski || !b.itemNames.includes(eski.it.name)) return after;
  if (yeni?.it === eski.it || (yeni && !sinifSilahiSigar(b, yeni.it, yaninda) && sinifSilahiSigar({ ...b, itemNames: [] }, eski.it))) return after;
  const ad = yeni && sinifSilahiSigar(b, yeni.it, yaninda) ? yeni.it.name : null;
  return { ...after, sheet: silahDegis(b, eski.it.name, ad, duzu(eski)) };
}

/** ALT-SINIF-ESYA: Donanım adımındaki "Büyülü eşyalarla" kutusu; dokunulmamış donanım yenilenir, oyuncununki kalır. */
export function buyuluOneriSec(c: SavedCharacter, acik: boolean): SavedCharacter {
  const next = { ...c, buyuluOneri: acik };
  if (isAutoKit(c)) return withKit(next);
  if (acik) return next;
  const k = sinifKalkani(c.sheet)?.name, s = silahlariDuzle(c.sheet, c.sheet);
  const kol = kolKalkani(s)?.name, s1 = kol && s.itemNames.includes(kol) ? esyaSil(s, kol) : s;
  return { ...next, sheet: k && s1.itemNames.includes(k) ? { ...esyaSil(s1, k), shield: true } : s1 };
}

/** Zırh ya da puan değişince dokunulmamış büyü önerisi yenilenir (ör. zırh giyilince Mage Armor yerine başkası). */
function refitSpells(before: SavedCharacter, after: SavedCharacter): SavedCharacter {
  const [a, b] = [before.sheet, after.sheet];
  if (a.spellNames !== b.spellNames || !b.spellNames?.length || a.classId !== b.classId || isMultiSheet(b)) return after;
  const same = a.armorName === b.armorName && a.baseScores === b.baseScores && a.backgroundBonuses === b.backgroundBonuses && a.advancements === b.advancements;
  return same || isAutoSpells(after) || !isAutoSpells(before) ? after : withSpells(after);
}

/** Yuva dağılımını belirleyen alanlar: sınıflar, seviyeleri, alt sınıfları; geçmişin ve türün feat'i. */
const slotShape = (s: CharacterSheet): string =>
  JSON.stringify([classesOf(s).map((e) => [e.classId, e.level, e.subclassId ?? null]), originFeatOf(s) ?? null, s.raceId, s.speciesFeat ?? null]);

/**
 * Görev OLUSTURUCU-YUVA-HATASI: oluşturucudaki her adımın ortak sonu (`Builder` `setC`). Yuvası kalmayan seçimler taslağa iner,
 * yuvası geri gelenler döner (`settleAdvancements`); yeni karakterde yalnız bu adımın açtığı ya da boşalttığı yuvalar öneriyle
 * dolar (oyuncunun kendi boşalttığı yuva boş kalır).
 */
export function afterStep(before: SavedCharacter, son: SavedCharacter, suggest: boolean): SavedCharacter {
  if (son === before) return son;
  // Görev KUSANMA PR 2: zırh ya da kalkan değişince yuvası kalmayan Mühür Taşı çantaya döner.
  const yuva = yuvaDuzelt(son.sheet), after = yuva.sheet === son.sheet ? son : { ...son, sheet: yuva.sheet };
  const changed = slotShape(before.sheet) !== slotShape(after.sheet);
  const c = settleAdvancements(suggest ? refitSpells(before, refitKit(before, after)) : after, changed);
  if (!suggest) return c;
  if (!changed) return refitStil(before, c);
  const old = new Set(sheetAdvancementSlots(before.sheet).map((x) => advSlotKey(before.sheet, x)));
  const was = fitAdvancements(after.sheet, { strict: true });
  const lost = new Set(was.loose.map((a) => `${a.classId ?? after.sheet.classId}:${a.level}`));
  const only = new Set(sheetAdvancementSlots(c.sheet).filter((x) => !old.has(advSlotKey(c.sheet, x)) || lost.has(`${x.classId ?? c.sheet.classId}:${x.level}`))
    .map((x) => advSlotKey(c.sheet, x)));
  const sheet = withRecommendedAsi(c.sheet, only);
  return refitStil(before, sheet === c.sheet ? c : settleAdvancements({ ...c, sheet }));
}

// ------------------------------------------------------------------ SD11: açık "Önerilen" etiketi ve toplu doldur/temizle

export type RecoPart = 'skills' | 'spells' | 'kit' | 'class' | 'bonuses' | 'asi' | 'all';
// Görev ONERI-ROL: donanım son puanlara (ASI) göre.
const ALL_PARTS: Exclude<RecoPart, 'all'>[] = ['bonuses', 'class', 'skills', 'asi', 'kit', 'spells'];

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
  const kit = recommendedKit(s.classId, s, c.buyuluOneri);
  return {
    skills: recommendedSkills(s.classId, s.level, s.subclassId, backgroundSkills(s)) as string[],
    spells,
    armor: kit.armorName, shield: kit.shield, weapons: [...kit.weapons.map((w) => w.name), ...(kit.esya ? [kit.esya] : []), ...(kit.yanEsya ? [kit.yanEsya] : []), ...(kit.kalkanEsya ? [kit.kalkanEsya] : [])],
    subclass: recommendedSubclassId(s),
    bonuses: recommendedBonuses(s.classId, backgroundById(s.backgroundId)),
  };
}

const withoutAsi = (s: CharacterSheet): CharacterSheet => {
  const { slots, bySlot } = fitAdvancements(s);
  const asi = new Set(slots.filter((x) => x.kind !== 'style').map((x) => bySlot.get(advSlotKey(s, x))));
  return { ...s, advancements: (s.advancements ?? []).filter((a) => !asi.has(a)) };
};

/** Bölümü önerilenle doldurur (mevcut seçimin üstüne yazar). */
export function applyReco(c: SavedCharacter, part: RecoPart): SavedCharacter {
  // Hepsi yenilenecek: sınıf seçenekleri eski büyü ve silahlara göre seçilmesin.
  if (part === 'all') return ALL_PARTS.reduce((x, p) => applyReco(x, p), clearReco(clearReco(c, 'kit'), 'spells'));
  const s = c.sheet;
  switch (part) {
    case 'bonuses': return { ...c, sheet: { ...s, backgroundBonuses: recommendedBonuses(s.classId, backgroundById(s.backgroundId)) } };
    case 'skills': return withSpeciesSkills({ ...c, classSkills: recommendedSkills(s.classId, s.level, s.subclassId, backgroundSkills(s)) });
    case 'kit': return withKit({ ...c, sheet: { ...s, offHand: undefined } });
    case 'spells': return withSpells({ ...c, sheet: { ...withoutSpellPicks(s), spellNames: [], spellbook: undefined } });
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
    case 'kit': return { ...c, sheet: { ...oneriEsyalari(s).reduce(esyaSil, s), armorName: 'Zırhsız', shield: false, weapons: [], offHand: undefined, weaponMasteries: undefined } };
    case 'spells': return { ...c, sheet: { ...withoutSpellPicks(s), spellNames: [], spellbook: undefined } };
    case 'class': return { ...c, sheet: { ...s, ...(isMultiSheet(s) ? {} : { subclassId: undefined }), metamagic: [], invocations: [] } };
    case 'asi': return { ...c, sheet: withoutAsi(s) };
  }
}

const pick = (c: SavedCharacter, part: Exclude<RecoPart, 'all'>): unknown => {
  const s = c.sheet;
  switch (part) {
    case 'bonuses': return Object.entries(s.backgroundBonuses ?? {}).filter(([, v]) => v).sort();
    case 'skills': return [...c.classSkills].sort();
    case 'kit': return [s.armorName, !!s.shield, [...(s.weapons ?? []).map((w) => w.name), ...oneriEsyalari(s)].sort()];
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
