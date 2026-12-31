/**
 * Karakter oluşturucu kuralları (Adım 13): skor belirleme (standart dizi veya point buy),
 * geçmiş bonusu, beceri seçimi, büyü ve donanım denetimi. Saf fonksiyonlar; ekranı bilmez.
 * SRD 5.2.1 "Character Creation": standart dizi 15, 14, 13, 12, 10, 8; point buy 27 puan,
 * skorlar 8–15, maliyet tablosu aşağıda. Ability bonusları geçmişten (+2/+1 veya +1/+1/+1).
 */
import { LEVEL_CAP } from '../app/limits';
import { cleanStory, type Hikaye } from './story';
import ALT_SOY_GORUNUM from '../../data/alt-soy-gorunum.json';
import type { Alignment } from './alignment';
import { invocationKit, invocationProblems, invocationSlots, parseInvocation } from './invocations';
import { armor, classes, getClass, items, races, spells, weapons } from '../data';
import { ABILITIES, type Ability } from './abilities';
import { rollDice, rollTag, type Rng } from './dice';
import { SKILL_IDS, SKILLS, type Skill } from './skills';
import { backgroundById, backgroundOf, backgroundSkills, bonusesOf, magicInitiateProblems, otherSkillMax, speciesSkillChoice } from './backgrounds';
import { MAX_ATTUNED, attunementCount, bareScores, classLockMet, classSkillProblem, deriveStats, finalScores, maxAttuned, proficientSkills, requirementMet, spellSlotsFor, type CharacterSheet, type Scores } from './stats';
import { activeSheet, advancementIssues, featEffects, fitAdvancements, isStyleChoice, knownClasses, sheetFeatCtx, sheetFeats, slottedSheet, speciesFeatClash, type Advancement } from './advancement';
import { classesOf, isMultiSheet as isMulticlass, mcImpl } from './mcHook';
import { classKit, gainedFeatures, optionTraining, subclassLevel, subclassesOf, tableValue } from './classFeatures';
import { subclassMissing } from './subclasses';
import { masteryProblems } from './mastery';
import { carryLoad, type CarryRule } from './carry';
import { offHandProblem } from './hands';
import type { CharacterStatus } from './characterRest';
import type { DudukDurumu, SikYoldas, YoldasIzni } from './duduk';
import type { Yoldas } from './yoldas';
import { I } from './issueText';
import { kusanili, kusanmaImpl } from './kusanmaHook';

export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8] as const;
export const POINT_BUY_BUDGET = 27;
const POINT_COST: Record<number, number> = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };

/** Görev K2a: `roll` zarla 4d6 (en düşük atılır, 6 kez); değerler `rolled`'da kalır, yeniden atılmaz. */
export type ScoreMethod = 'standard' | 'pointBuy' | 'roll';

/** HIZALANMA-DUZENLE: `oda` oda kaydının kimliği, `no` üyelik numarası (`room/masa/uyelik.ts`), `ad` odanın adı. Liste işlemleri `rules/odaUyeligi.ts`. */
export interface OdaUyeligi { oda: string; no: string; ad: string }

/** Kayıtlı karakter: form ve oluşturucunun ek bilgileri. */
export interface SavedCharacter {
  id: string;
  method: ScoreMethod;
  /** Görev K2a: zarla atılan altı skor (atış sırasıyla); kutulara standart dizi gibi dağıtılır. */
  rolled?: number[];
  /** Sınıftan seçilen beceriler (sınıf listesine göre denetlenir). */
  classSkills: Skill[];
  /** Geçmiş ve türden gelen beceriler (en çok 3). */
  otherSkills: Skill[];
  /** Görev K20: Skilled feat'inin becerileri (feat başına 3; İlerleme adımında seçilir). Yoksa eski kayıt (`normalizeFeatSkills`). */
  featSkills?: Skill[];
  sheet: CharacterSheet;
  /** Savaşlar arası durum (kalan HP, HP zarı, kaynak, slot); yoksa dinlenmiş (Görev N). */
  status?: CharacterStatus;
  /** Görev KADRO-YEDEK: kadro durumu; yoksa (eski kayıt) Aktif. Ölü buradan değil `status.dead`'den okunur (`rules/kadro.ts` `kadroOf`). */
  kadro?: 'yedek';
  /** Görev YOLDAS-SAVAS: karakterin yoldaşları ve savaşa götürdüğü (`rules/yoldas.ts`). */
  yoldaslar?: Yoldas[];
  yoldasSecili?: string;
  /** Görev YOLDAS-DUDUK: özel düdüklerin hâli, sık çağrılanlar, Game Master'ın verdiği yaratıklar, seviye muafiyeti (`rules/duduk.ts`). */
  dudukDurum?: Record<string, DudukDurumu>;
  sikYoldas?: SikYoldas[];
  yoldasIzni?: YoldasIzni;
  evreMuaf?: string[];
  /** Kuyruk K49: Game Master seviye değişiklikleri (olay günlüğü; yalnızca eklenir). Yoksa değişiklik yapılmamış. */
  levelLog?: Array<{ from: number; to: number; at: string; by: 'gm' }>;
  /** Kuyruk K51: hizalanma (ev kuralı `hizalanma`); yoksa 0/0 (eski kayıt). */
  hizalanma?: Alignment;
  /** SD8 eki (yalnız görünüm): karakterin seçtiği zar ('klasik', 'sinif', 'irk', açılmış tema kimliği); yoksa oyuncu profili yedeği, o da yoksa sınıf zarı. Otomatik değiştirilmez. */
  zar?: string;
  /** SD8 eki: açılmış Alignment zarları (`hizalanma-<kare>`, tekrarsız); açılan zar kalıcıdır. */
  hizalanmaZarlar?: string[];
  /** HIZALANMA-DUZENLE: süren oda üyelikleri (oda başına bir; yalnız o odanın Game Master'ının "Odadan at"ı kaldırır); en az biri varken oyuncu Alignment'ı düzenleyemez. Yoksa odasız. */
  uyelikler?: OdaUyeligi[];
  /** Kuyruk KQ4 CK1: isteğe bağlı hikâye metinleri (boş alanlar yazılmaz); yoksa eski kayıt. */
  hikaye?: Hikaye;
  /** Kuyruk K51: karakter kayıt sürümü (yoksa 1; 2 = hizalanma alanı, 3 = hikâye alanı tanınır, 4 = çoklu sınıf `sheet.classes`, Görev MC1, 5 = on iki eksenli hizalanma, HIZALANMA-8EKSEN). */
  surum?: number;
  /**
   * Görev K17: oluşturucu taslağı; sınıf değişince eski sınıfın seçimleri burada sınıf kimliğiyle saklanır (eski sınıfa
   * dönünce uyanları geri gelir). Kayıtlı karaktere yazılmaz (`savableCharacter`).
   */
  classDrafts?: Record<string, ClassDraft>;
  /**
   * Görev HAZIR-24: oluşturucu taslağı; hazır karakterden düzenleniyorsa planın kimliği ve oyuncunun değiştirdikleri (seviye değişince
   * dokunulmamış seçimler plandan gelir). Kayıtlı karaktere yazılmaz (`savableCharacter`); okuyan `src/screens/builder/hazirDuzen.ts`.
   */
  hazirIz?: { id: string; esyali: boolean; /** Cinsiyete kapalı alt sınıftan önceki hâl (cinsiyet dönünce gelir). */ sakli?: SavedCharacter; alan?: Record<string, Partial<Record<'ekle' | 'cikar' | 'bekleyen' | 'dolgu' | 'dusen', string[]>>> };
  /**
   * Görev OLUSTURUCU-YUVA-HATASI: oluşturucu taslağı; yuvası kalmayan seviye seçimleri (sınıflarıyla). Yuva geri gelince ve boşsa
   * yerine döner. Kayıtlı karaktere yazılmaz (`savableCharacter`).
   */
  looseAdvancements?: Advancement[];
  /** Görev ALT-SINIF-ESYA: oluşturucu taslağı; "Büyülü eşyalarla" kutusu (yeni karakterde açık): sınıfın silah ailesi önerilir. Kayda yazılmaz. */
  buyuluOneri?: boolean;
}

/** Görev K17: sınıfa bağlı seçimler (büyüler, Invocation, Metamagic, pact silahı, biçimler, alt sınıf, seviye yuvaları…). */
export const CLASS_BOUND = ['spellNames', 'spellbook', 'invocations', 'metamagic', 'pactWeapon', 'wildShapeForms', 'subclassId',
  'advancements', 'expertise', 'weaponMasteries'] as const;
type ClassBound = (typeof CLASS_BOUND)[number];
export interface ClassDraft { sheet: Partial<Pick<CharacterSheet, ClassBound>>; classSkills: Skill[] }

/** Point buy harcaması; skor 8–15 dışındaysa null. */
export function pointBuyCost(scores: Scores): number | null {
  let total = 0;
  for (const a of ABILITIES) {
    const cost = POINT_COST[scores[a]];
    if (cost === undefined) return null;
    total += cost;
  }
  return total;
}

/** Skorlar standart diziyi tam olarak kullanıyor mu. */
export function usesStandardArray(scores: Scores): boolean {
  return ABILITIES.map((a) => scores[a]).sort((x, y) => y - x).join(',') === STANDARD_ARRAY.join(',');
}

/**
 * Görev K2a (SRD 5.2.1 "Generate Your Scores", Random Generation): 4d6 at, en düşüğü at, altı kez. Zarlar Rng
 * üstünden (`kind: 'ability'`): elle zar defterinde her grup ayrı istenir, kancasız Rng'de (Math.random, tohumlu)
 * otomatik. Atış sırasıyla altı toplam.
 */
export function rollAbilityScores(rng: Rng): number[] {
  return Array.from({ length: 6 }, () => {
    const r = rollDice('4d6', rollTag(rng, { kind: 'ability' })).rolls;
    return r.reduce((a, b) => a + b, 0) - Math.min(...r);
  });
}

/** Atılan değerler sınıfın öncelik sırasıyla (büyükten küçüğe) kutulara. */
export function rolledScores(classId: string, rolled: number[]): Scores {
  const sorted = [...rolled].sort((x, y) => y - x);
  const out = {} as Scores;
  getClass(classId).abilityPriority.forEach((a, i) => { out[a] = sorted[i] ?? 8; });
  return out;
}

/**
 * Görev K16: dağıtım yöntemlerinde (standart dizi, zarla) bir yeteneğe değer verme. Değer başka yetenekteyse ikisi yer
 * değiştirir (takas); puan satın almada doğrudan yazılır.
 */
export function assignScore(method: ScoreMethod, scores: Scores, a: Ability, v: number): Scores {
  if (method === 'pointBuy') return { ...scores, [a]: v };
  const other = ABILITIES.find((b) => b !== a && scores[b] === v);
  return { ...scores, [a]: v, ...(other ? { [other]: scores[a] } : {}) };
}

/** Görev K16: "Sınıfa göre öner": sınıfın SRD önerisi (ana yetenek en yüksek; zarla atılanlar büyükten küçüğe aynı sırayla). */
export function suggestScores(method: ScoreMethod, classId: string, rolled?: number[]): Scores | null {
  if (method === 'standard') return suggestedScores(classId);
  if (method === 'roll' && rolled?.length === 6) return rolledScores(classId, rolled);
  return null;
}

/** Görev K16: "Sıfırla": değerler yetenek sırasıyla (STR'den CHA'ya büyükten küçüğe); puan satın almada hepsi 8. */
export function resetScores(method: ScoreMethod, rolled?: number[]): Scores {
  const vals = method === 'standard' ? [...STANDARD_ARRAY] : method === 'roll' && rolled?.length === 6 ? [...rolled].sort((x, y) => y - x) : [8, 8, 8, 8, 8, 8];
  return Object.fromEntries(ABILITIES.map((a, i) => [a, vals[i] ?? 8])) as Scores;
}

/** Skorlar atılan değerlerin bir dağılımı mı (her değer bir kez). */
export function usesRolled(scores: Scores, rolled: number[] | undefined): boolean {
  if (!rolled || rolled.length !== 6) return false;
  return ABILITIES.map((a) => scores[a]).sort((x, y) => x - y).join(',') === [...rolled].sort((x, y) => x - y).join(',');
}

/** Sınıfın önerdiği sırayla standart dizi (oluşturucunun başlangıç değeri). */
export function suggestedScores(classId: string): Scores {
  const order = getClass(classId).abilityPriority;
  const out = {} as Scores;
  order.forEach((a, i) => { out[a] = STANDARD_ARRAY[i] ?? 8; });
  return out;
}

/** Bu sınıf ve seviyede yapılabilen en yüksek büyü seviyesi (0: yalnızca cantrip ya da hiç). */
export function maxSpellLevel(classId: string, level: number): number {
  const slots = spellSlotsFor(classId, level);
  let max = 0;
  slots.forEach((n, i) => { if (n > 0) max = i + 1; });
  return max;
}

/** Sınıfın bu seviyede seçebileceği büyüler (cantrip dahil, en yüksek slot seviyesine kadar). */
/**
 * Yuva seçeneğinin (Blessed Warrior) verdiği cantrip'ler: seçilen seçeneğin listesindeki cantrip'ler ve en çok kaç tane.
 * Seçenek yoksa boş.
 */
export function alternativeCantrips(s: Pick<CharacterSheet, 'classId' | 'level' | 'subclassId' | 'advancements'>): { options: string[]; max: number } {
  const chosen = classKit(s.classId, s.level, s.subclassId).slotAlternatives.filter((alt) => (s.advancements ?? []).some((a) => a.featId === alt.id && a.level === alt.level));
  const options = spells.filter((sp) => sp.level === 0 && chosen.some((alt) => sp.classes.includes(alt.spellList))).map((sp) => sp.name);
  return { options, max: chosen.reduce((n, alt) => n + alt.cantrips, 0) };
}

/**
 * Görev B93: Pact of the Tome'un cantrip'leri herhangi bir sınıfın listesinden (SRD 5.2.1 s. 74 "from any class's spell
 * list"); sayı Invocation kitinden (`cantrips`, sınıf cantrip sınırına da eklenir). Başka listeden en çok bu kadar.
 */
export function tomeCantrips(s: Pick<CharacterSheet, 'classId' | 'level' | 'invocations'>): { options: string[]; max: number } {
  const n = invocationKit(s.classId, s.level, s.invocations).cantrips;
  return n > 0 ? { options: spells.filter((sp) => sp.level === 0).map((sp) => sp.name), max: n } : { options: [], max: 0 };
}

/** Görev K6: sınıfın bu seviyedeki büyü sınırları (SRD sınıf tablosu "Cantrips", "Prepared Spells"; Wizard büyü kitabı). */
export interface SpellLimits { cantrips: number; prepared: number; maxLevel: number; spellbook: number | null;
  /** Görev UC-ALT-SINIF (Glargin Aç El): seviyeli büyü yok; hazırlanmış kalanlar sorun sayılmaz, savaşta yapılamaz. */ seviyeliYok?: true;
  /** Görev B93 (Evocation Savant): kitabın bu okuldan olması gereken ek büyüleri; KAPSAM103: ilk `base` tanesi en çok `maxBaseLevel`. */
  bookSchool?: { school: string; count: number; base?: number; maxBaseLevel?: number } }
export function spellLimits(classId: string, level: number, choices?: Record<string, string>, invocations?: string[], subclassId?: string): SpellLimits {
  const num = (v: number | string | null) => (typeof v === 'number' ? v : Number.parseInt(String(v ?? '0'), 10) || 0);
  const book = getClass(classId).spellbook;
  const extra = bookBonus(classId, level, subclassId);
  const seviyeliYok = !!subclassId && !!classKit(classId, level, subclassId).acEl;
  return {
    // Görev CLERIC: Thaumaturge ek cantrip (seçenekli özellikten).
    cantrips: num(tableValue(classId, level, 'Cantrips')) + (num(tableValue(classId, level, 'Cantrips')) > 0 ? optionTraining(classId, choices).cantrips : 0)
      // Görev WARLOCK: Pact of the Tome (+3 cantrip).
      + invocationKit(classId, level, invocations).cantrips,
    prepared: seviyeliYok ? 0 : num(tableValue(classId, level, 'Prepared Spells')),
    maxLevel: seviyeliYok ? 0 : maxSpellLevel(classId, level),
    ...(seviyeliYok ? { seviyeliYok: true as const } : {}),
    spellbook: book ? book.initial + book.perLevel * (Math.max(1, level) - 1) + (extra?.count ?? 0) : null,
    ...(book && extra ? { bookSchool: extra } : {}),
  };
}

/** Görev B93: alt sınıf özelliğinin bedelsiz kitap büyüleri (`spellbookBonus`; Evocation Savant). */
function bookBonus(classId: string, level: number, subclassId?: string): { school: string; count: number; base: number; maxBaseLevel: number } | null {
  const f = subclassId ? gainedFeatures(classId, level, subclassId).find((x) => x.mechanic?.spellbookBonus) : undefined;
  const b = f?.mechanic?.spellbookBonus;
  if (!f || !b) return null;
  return { school: b.school, count: b.base + b.perNewSlotLevel * Math.max(0, maxSpellLevel(classId, level) - maxSpellLevel(classId, f.level)),
    base: b.base, maxBaseLevel: b.maxBaseLevel };
}

/**
 * Seçimlerin sayıları: sınıfın kendi cantrip'leri (Blessed Warrior gibi seçenekten gelenler hariç), hazırlanan seviyeli
 * büyüler (her zaman hazır olanlar ve soy büyüleri `spellNames`'te değil), büyü kitabı (yoksa hazırlananlar kitapta sayılır).
 */
export function spellCounts(s: Pick<CharacterSheet, 'classId' | 'level' | 'subclassId' | 'advancements' | 'spellNames' | 'spellbook'> & { featureChoices?: CharacterSheet['featureChoices'] }): { cantrips: number; prepared: number; book: string[] } {
  const alt = new Set(alternativeCantrips(s).options);
  const own = new Set(spellOptions(s.classId, 20));
  // Görev B94 (SRD 5.2.1 "always prepared … doesn't count against the number of spells you can prepare"; Ranger s. 58
  // Hunter's Mark): her zaman hazır büyü listede kalmış olsa da (eski kayıt) sayılmaz.
  const always = classes.some((k) => k.id === s.classId) ? classKit(s.classId, s.level, s.subclassId, s.featureChoices).alwaysPrepared : [];
  const found = new Set([...discoveredSpells(s), ...always]);
  const chosen = (s.spellNames ?? []).filter((n) => !found.has(n)).map((n) => spells.find((x) => x.name === n)).filter((x): x is NonNullable<typeof x> => !!x);
  const cantrips = chosen.filter((x) => x.level === 0 && (own.has(x.name) || !alt.has(x.name))).length;
  const leveled = chosen.filter((x) => x.level > 0).map((x) => x.name);
  return { cantrips, prepared: leveled.length, book: s.spellbook ?? leveled };
}

export function spellOptions(classId: string, level: number, subclassId?: string): string[] {
  const code = getClass(classId).spellCode;
  if (!code) return [];
  const max = maxSpellLevel(classId, level);
  // Kuyruk 39: Magical Secrets (veride `spellLists`): başka sınıfların listeleri de seçilebilir. Kuyruk 18 H3: alt sınıf
  // özelliğinin listeleri de (Magical Discoveries; sayı sınırı `discoveryCap`).
  const codesOf = (ids: string[]) => ids.map((id) => getClass(id).spellCode).filter((c): c is NonNullable<typeof c> => !!c);
  const secret = new Set(codesOf(gainedFeatures(classId, level).flatMap((f) => (f.mechanic as { spellLists?: string[] } | undefined)?.spellLists ?? [])));
  const found = new Set(codesOf(gainedFeatures(classId, level, subclassId).filter((f) => f.from !== 'class').flatMap((f) => (f.mechanic as { spellLists?: string[] } | undefined)?.spellLists ?? [])));
  // Görev B94 (SRD 5.2.1 s. 33): Magical Secrets yalnız hazırlanan (1+ seviye) büyüleri genişletir; başka listeden cantrip
  // yalnız alt sınıf listesiyle (Magical Discoveries "cantrip ya da slotu olan seviye").
  return spells.filter((s) => s.level <= max && s.classes.some((c) => c === code || found.has(c) || (s.level > 0 && secret.has(c)))).map((s) => s.name);
}

/** Görev B94: sınıfın kendi özelliğiyle (Magical Secrets) başka listelerden hazırlanan büyü seçilebiliyor mu. */
export const secretsOpen = (classId: string, level: number): boolean =>
  gainedFeatures(classId, level).some((f) => (f.mechanic as { spellLists?: string[] } | undefined)?.spellLists?.length);

/**
 * Kuyruk 18 H3: Magical Discoveries (Lore 6): başka listelerden seçilebilecek büyü sayısı (`discoveries`); bu büyüler
 * her zaman hazırdır (hazırlanan/cantrip sayısına girmez). Özellik yoksa 0. Görev B94 (SRD 5.2.1 s. 35 "always have them
 * prepared"): Magical Secrets (10+) varken de sınır sürer ve büyüler sayıya girmez (eskiden null: sınır kalkıp hepsi sayıya
 * giriyordu, Lore 10+'da 2 hazır büyü + 1 cantrip eksik kalıyordu).
 */
export function discoveryCap(classId: string, level: number, subclassId?: string): number | null {
  const feats = gainedFeatures(classId, level, subclassId).map((f) => f.mechanic as { spellLists?: string[]; discoveries?: number } | undefined);
  return feats.reduce((n, m) => n + (m?.discoveries ?? 0), 0);
}

/**
 * Kuyruk 18 H3: seçilen, sınıfın kendi listesinde olmayan (Magical Discoveries) büyüler. Görev B94: Magical Secrets varken
 * başka listeden cantrip yalnız Discoveries olabilir, önce onlar; kalan hak sıradaki başka liste büyülerine (hangisinin
 * Discoveries sayıldığı sonucu değiştirmez: her biri bir hazır büyü yerini boşaltır).
 */
export function discoveredSpells(s: Pick<CharacterSheet, 'classId' | 'level' | 'subclassId' | 'spellNames'>): string[] {
  const cap = discoveryCap(s.classId, s.level, s.subclassId);
  if (!cap) return [];
  const code = getClass(s.classId).spellCode;
  const off = (s.spellNames ?? []).map((n) => spells.find((y) => y.name === n)).filter((x): x is NonNullable<typeof x> => !!x && !x.classes.some((c) => c === code));
  return [...off.filter((x) => x.level === 0), ...off.filter((x) => x.level > 0)].slice(0, cap).map((x) => x.name);
}

/** Seçimin anahtarındaki sınıf (`druid:primal-order`, `druid/circle-of-the-land:...`); sınıf anahtarı değilse null. */
const choiceClass = (key: string): string | null => {
  const id = key.split(/[:/]/)[0] ?? '';
  return classes.some((k) => k.id === id) ? id : null;
};

/**
 * Görev K17: etkin seçimler yalnızca aktif sınıftan. Sınıfın listesinde hiç olmayan seçimler (başka sınıfın büyüsü,
 * Invocation'ı, Metamagic'i, Wild Shape biçimi, seçenekli özelliği, pact silahı) sessizce yok sayılır: uyarı yok, kayda
 * yazılmaz. Listede olan ama seviyeye ya da sayıya uymayan seçimler kalır (uyarılı, kayıt engelli; K6).
 */
export function classScoped(s: CharacterSheet): CharacterSheet {
  if (!classes.some((k) => k.id === s.classId)) return s;
  // Görev MC2: çoklu sınıfta "aktif sınıf" karakterin bütün sınıfları (her sınıfın seçimleri kalır).
  const own0 = classesOf(s).filter((e) => classes.some((k) => k.id === e.classId));
  const own = new Set([...own0.flatMap((e) => spellOptions(e.classId, 20, e.subclassId)), ...alternativeCantrips(s).options, ...tomeCantrips(s).options]);
  const out: CharacterSheet = { ...s };
  if (s.spellNames) out.spellNames = s.spellNames.filter((n) => own.has(n));
  if (s.spellbook) out.spellbook = s.spellbook.filter((n) => own.has(n));
  const invocations = own0.some((e) => !!invocationSlots(e.classId, 20));
  if (!invocations) { delete out.invocations; delete out.pactWeapon; }
  if (!own0.some((e) => classKit(e.classId, 20, e.subclassId).metamagic)) delete out.metamagic;
  if (!own0.some((e) => gainedFeatures(e.classId, 20).some((f) => f.mechanic?.effect?.kind === 'wildShape'))) delete out.wildShapeForms;
  if (s.featureChoices) {
    const kept = Object.entries(s.featureChoices).filter(([k]) => { const c = choiceClass(k); return c === null || own0.some((e) => e.classId === c); });
    if (kept.length) out.featureChoices = Object.fromEntries(kept); else delete out.featureChoices;
  }
  // Görev OLUSTURUCU-YUVA-HATASI: yuvası olmayan ya da yinelenen seviye seçimleri de yok sayılır ve kayda yazılmaz.
  return slottedSheet(out);
}

/**
 * Görev OLUSTURUCU-YUVA-HATASI: oluşturucuda her adımdan sonra sayfa yuvalara oturtulur: yuvası kalmayan seçimler taslağa
 * (`looseAdvancements`, sınıf + seviye + tür başına en yenisi) iner, `restore` ile (sınıf, alt sınıf, seviye değişti) yuvası geri
 * gelenler boş yuvalarına döner. Geçmişin feat'iyle çakışan tür feat'i boşalır. Değişiklik yoksa aynı nesne.
 */
export function settleAdvancements(c: SavedCharacter, restore = false): SavedCharacter {
  const missing = classesOf(c.sheet).some((e) => subclassMissing(e.classId, e.subclassId));
  const s = speciesFeatClash(c.sheet) && !missing ? { ...c.sheet, speciesFeat: undefined } : c.sheet;
  if (!knownClasses(s)) return c;
  const old = c.looseAdvancements ?? [];
  const back = restore ? old : [];
  const list = s.advancements ?? [];
  const fit = fitAdvancements({ ...s, advancements: [...list, ...back] }, { strict: true });
  const fresh = fit.loose.filter((a) => !back.includes(a));
  if (s === c.sheet && fresh.length === 0 && fit.kept.length === list.length) return c;
  const loose = new Map<string, Advancement>();
  for (const a of [...(restore ? fit.loose.filter((x) => back.includes(x)) : old), ...fresh]) {
    const own = { ...a, classId: a.classId ?? s.classId };
    loose.set(`${own.classId}:${own.level}:${isStyleChoice(own.featId)}`, own);
  }
  const { looseAdvancements: _old, ...rest } = c;
  const advancements = [...fit.kept].sort((x, y) => x.level - y.level);
  return { ...rest, sheet: { ...s, ...(s.advancements || advancements.length ? { advancements } : {}) }, ...(loose.size ? { looseAdvancements: [...loose.values()] } : {}) };
}

/**
 * Görev K17: eski sınıfa dönünce geri gelen seçimlerden yalnızca şimdiki seviye, ön koşul ve sayı sınırına uyanlar
 * kalır (uymayanlar düşer). Aynı sınıfta seviye düşürmede kullanılmaz: orada fazlası uyarılı kalır.
 */
export function fitRestored(s: CharacterSheet): CharacterSheet {
  const at = new Set([...spellOptions(s.classId, s.level, s.subclassId), ...alternativeCantrips(s).options]);
  const lim = spellLimits(s.classId, s.level, s.featureChoices, s.invocations, s.subclassId);
  const byName = (n: string) => spells.find((x) => x.name === n);
  let cantrips = 0; let prepared = 0;
  let book = s.spellbook?.filter((n) => at.has(n));
  if (book && lim.spellbook !== null) book = book.slice(0, lim.spellbook);
  const spellNames = (s.spellNames ?? []).filter((n) => {
    const sp = byName(n);
    if (!sp || !at.has(n)) return false;
    if (sp.level === 0) return ++cantrips <= lim.cantrips;
    if (book && !book.includes(n)) return false;
    return ++prepared <= lim.prepared;
  });
  const slots = invocationSlots(s.classId, s.level);
  let invocations = s.invocations;
  if (invocations) {
    const ids = invocations.map((x) => parseInvocation(x)[0]);
    invocations = slots ? invocations.filter((x) => {
      const inv = slots.list.find((v) => v.id === parseInvocation(x)[0]);
      return !!inv && inv.minLevel <= s.level && (!inv.requires || ids.includes(inv.requires));
    }).slice(0, slots.count) : [];
  }
  const mm = classKit(s.classId, s.level, s.subclassId).metamagic;
  const masteries = classKit(s.classId, s.level, s.subclassId).weaponMastery?.count ?? 0;
  const expertise = classKit(s.classId, s.level, s.subclassId).expertise;
  return {
    ...s, spellNames,
    ...(book ? { spellbook: book } : {}),
    ...(invocations ? { invocations } : {}),
    ...(s.metamagic ? { metamagic: s.metamagic.slice(0, mm?.count ?? 0) } : {}),
    ...(s.advancements ? { advancements: s.advancements.filter((a) => a.level <= s.level) } : {}),
    ...(s.weaponMasteries ? { weaponMasteries: s.weaponMasteries.slice(0, masteries) } : {}),
    ...(s.expertise ? { expertise: s.expertise.slice(0, expertise) } : {}),
  };
}

/**
 * Görev K17: sınıf değişimi. Eski sınıfın seçimleri taslakta (`classDrafts`) saklanır; yeni sınıfın daha önce
 * saklanmış seçimleri geri gelir (şimdiki seviye ve sınırlara uyanlar), yoksa boş başlar.
 */
export function switchClass(c: SavedCharacter, id: string, opts: { baseScores?: Scores } = {}): SavedCharacter {
  const old = c.sheet.classId;
  if (old === id) return c;
  const pick = (s: CharacterSheet): ClassDraft['sheet'] => Object.fromEntries(CLASS_BOUND.filter((k) => s[k] !== undefined).map((k) => [k, s[k]]));
  const drafts = { ...(c.classDrafts ?? {}), [old]: { sheet: pick(c.sheet), classSkills: c.classSkills } };
  const back = drafts[id];
  const cleared = Object.fromEntries(CLASS_BOUND.map((k) => [k, undefined])) as Partial<CharacterSheet>;
  let sheet: CharacterSheet = { ...c.sheet, ...cleared, classId: id, spellNames: [], advancements: [], expertise: [], weaponMasteries: [],
    ...(back?.sheet ?? {}), ...(opts.baseScores ? { baseScores: opts.baseScores } : {}) };
  for (const k of CLASS_BOUND) if (sheet[k] === undefined) delete sheet[k];
  if (back) sheet = fitRestored(sheet);
  return { ...c, classSkills: back?.classSkills ?? [], sheet, classDrafts: drafts };
}

/** Görev K17: kayda giden karakter: taslak alanı ve başka sınıfa ait seçimler yazılmaz. */
export function savableCharacter(c: SavedCharacter): SavedCharacter {
  const { classDrafts: _drafts, looseAdvancements: _loose, hazirIz: _iz, buyuluOneri: _b, hikaye: story, ...rest } = c;
  const hikaye = cleanStory(story);
  return { ...rest, ...(hikaye ? { hikaye } : {}), sheet: classScoped(c.sheet) };
}

/** Formdaki bütün sorunlar (boşsa karakter kaydedilebilir ve savaşa girebilir). */
/** Görev K1: sihirbazın adımları (oluşturucu ekranı; sorunlar adıma bağlanır). */
/** Görev K3: kimlik, tür (soy) ve sınıf tek ilk adımda (`character`). */
export type BuilderStep = 'character' | 'scores' | 'skills' | 'progress' | 'equipment' | 'spells' | 'story' | 'summary' | 'alignment';
/** `slot`: Görev OLUSTURUCU-YUVA-HATASI: "Düzelt"in götüreceği yer (İlerleme adımında yuva anahtarı ya da `origin`). */
export interface CharacterIssue { step: BuilderStep; text: string; slot?: string }

/** Karakterin sorunları (kaydetmeyi engeller), her biri ilgili sihirbaz adımıyla. Kurallar `characterProblems` ile aynı. */
export function characterIssues(c0: SavedCharacter, opts: { carryRule?: CarryRule } = {}): CharacterIssue[] {
  // Görev K20: eski kayıtta Skilled becerileri diğer becerilerin içinde.
  const c = normalizeFeatSkills(c0);
  // Görev K17: başka sınıfa ait seçimler sessizce yok sayılır; OLUSTURUCU-YUVA-HATASI: yuvaya oturmayan seçimler de.
  const s = activeSheet(classScoped(c.sheet));
  // Görev MC2: çoklu sınıf (tek sınıfta `entries` tek öğe, aşağıdaki denetimler eskisi gibi).
  const multi = isMulticlass(s);
  const entries = classesOf(s);
  const out: CharacterIssue[] = [];
  let step: BuilderStep = 'character';
  const push = (text: string, slot?: string) => out.push({ step, text, ...(slot ? { slot } : {}) });
  if (s.name.trim() === '') push(I().nameEmpty);
  const race = races.find((r) => r.id === s.raceId);
  if (!race) push(I().raceMissing);
  if (!classes.some((k) => k.id === s.classId)) push(I().classMissing);
  if (!Number.isInteger(s.level) || s.level < 1 || s.level > LEVEL_CAP) push(I().levelRange);
  if (race?.lineages && race.lineages.length > 0 && !race.lineageOptional && !race.lineages.some((l) => l.id === s.lineageId)) {
    push(I().lineageMissing(race.name));
  }
  // SD5: Sur Dışı'nda Sürgün kültürü seçimi zorunlu (yalnız görünüm; ton buradan gelir).
  if (race?.id === 'human' && s.lineageId === ALT_SOY_GORUNUM.ten.surgun.kultur && !ALT_SOY_GORUNUM.ten.surgun.secenekler.includes(s.exileCulture ?? '')) push(I().exileMissing);
  step = 'scores';
  if (c.method === 'standard' && !usesStandardArray(s.baseScores)) push(I().standardArray);
  // Görev TE99 (SRD 5.2.1 s. 21 "increase one of these scores by 2 and a different one by 1, or increase all three by 1"):
  // geçmiş seçiliyse artış zorunlu (geçmiş değişince sıfırlanan bonus da). Geçmişsiz eski kayıt muaf.
  const bgOf = backgroundOf(s);
  if (bgOf && backgroundPattern(bonusesOf(s)) === 'none') push(I().backgroundBonusMissing(bgOf.name));
  if (c.method === 'roll' && !usesRolled(s.baseScores, c.rolled)) push(c.rolled ? I().rolledArray : I().rollNeeded);
  if (c.method === 'pointBuy') {
    const cost = pointBuyCost(s.baseScores);
    if (cost === null) push(I().pointBuyRange);
    else if (cost > POINT_BUY_BUDGET) push(I().pointBuyCost(cost, POINT_BUY_BUDGET));
  }
  step = 'skills';
  if (classes.some((k) => k.id === s.classId)) {
    const level = Number.isInteger(s.level) && s.level >= 1 && s.level <= LEVEL_CAP ? s.level : 1;
    // Görev BECERI-SRD (D13): çoklu sınıfta Primal Knowledge'ın ek becerisi Barbarian'ın kendi seviyesiyle ve listesinden.
    const rule = classSkillRule({ ...s, level });
    const skillProblem = rule.extraFrom.length ? multiSkillProblem(rule, c.classSkills) : classSkillProblem(s.classId, c.classSkills, rule.count - getClass(s.classId).skillChoices.count);
    if (skillProblem) push(I().classSkills(skillProblem));
  }
  // Görev K20: Skilled becerileri ayrı (İlerleme adımı); geçmişsiz eski kayıtta geçmiş ve türden en çok 3. Görev BECERI-SRD
  // (D11): geçmiş varken sınır türün hakkı (`otherSkillMax`; fazlası `otherSkillsOf` ile zaten yok sayılır, sorun değil) ve
  // türün beceri hakkı seçilmeli (SRD 5.2.1 s. 85–86 Human Skillful, Elf Keen Senses).
  if (backgroundOf(s)) {
    const need = speciesSkillChoice(s)?.count ?? 0;
    if (need > 0 && otherSkillsOf(c).length < need && race) push(I().speciesSkillMissing(race.name, need));
  } else if (c.otherSkills.length > 3) push(I().otherSkillsMax);
  if (c.otherSkills.some((x) => c.classSkills.includes(x))) push(I().skillBothSources);
  // Görev G1: geçmişin iki becerisi kilitli; sınıftan da seçilmişse çakışma (K20 uyarısı gibi).
  for (const x of backgroundSkills(s)) if (c.classSkills.includes(x)) push(I().skillFromBackground(SKILLS[x].name));
  if (c.otherSkills.some((x) => !SKILL_IDS.includes(x))) push(I().skillUnknown);
  // Görev TE99 (SRD 5.2.1 s. 85 Keen Senses): Elf'in tür becerisi yalnız Insight, Perception ya da Survival.
  const sc = backgroundSkills(s).length ? speciesSkillChoice(s) : undefined;
  if (sc?.from && otherSkillsOf(c).some((x) => !sc.from?.includes(x))) push(I().speciesSkillList(sc.from.map((x) => SKILLS[x].name).join(', ')));
  step = 'equipment';
  if (!armor.some((a) => a.name === s.armorName)) push(I().armorMissing);
  // Görev K4: SRD "Attunement": en çok 3 uyumlu eşya (HARIS-ESYA: Thief 13'te 4; fazlasının etkisi savaşta uygulanmaz).
  // Görev KUSANMA: kuşanılanlar (çantadaki uyum istemez); türü seçilmemiş büyülü silah ya da zırh.
  const kus = kusanili(s);
  const attuned = attunementCount(kus.itemNames, kus);
  for (const it of kusanmaImpl()?.tabansizlar(s as never) ?? []) push(I().tabanSec(it.name));
  const attuneMax = attuned > MAX_ATTUNED ? maxAttuned(s) : MAX_ATTUNED;
  if (attuned > attuneMax) push(I().attuneMax(attuneMax, attuned));
  // Görev MORA-CUBBE-VE-DENGE: eşyanın giyme şartı (`Item.requires`) çıplak puana bakar (eşya/büyü/süren etki artışı hariç);
  // karşılanmazsa eşya savaşta etkisiz.
  const gated = s.itemNames.map((n) => items.find((i) => i.name === n)).filter((i) => i?.requires);
  if (gated.length) {
    let sc: Scores | null = null;
    try { sc = bareScores(s); } catch { sc = null; }
    if (sc) for (const it of gated) if (!requirementMet(it, sc)) push(I().itemRequires(it!.name, it!.requires!.ability.toUpperCase(), it!.requires!.min, sc[it!.requires!.ability]));
  }
  // Görev SILAH-AILELERI: sınıfa kilitli uyum; bir aileden tek eşya (yuva aile anahtarlı).
  const fam = s.itemNames.map((n) => items.find((i) => i.name === n)).filter((i): i is NonNullable<typeof i> => !!i?.uyumSinif || !!i?.aile);
  for (const it of fam) if (it.uyumSinif && !classLockMet(it, s)) {
    const cls = it.uyumSinif.map((x) => classes.find((k) => k.id === x)?.name ?? x).join('/');
    push(I().itemClassLock(it.name, it.uyumKosul === 'pact-of-the-blade' ? `${cls} (Pact of the Blade)` : cls));
  }
  const famW = fam.filter((i) => i.aile);
  for (let a = 0; a < famW.length; a++) for (let b = a + 1; b < famW.length; b++) {
    const x = famW[a]!, y = famW[b]!;
    if (x.aile === y.aile) push(I().familyDup(x.name, y.name));
  }
  // Görev K5: SRD taşıma sınırı (yalnızca oluşturucu sorar; kayıtlı karakter listede ve savaşta engellenmez).
  if (opts.carryRule === 'srd') {
    const load = carryLoad(s, 'srd');
    if (load.level === 'over') push(I().carryOver(load.weight, load.capacity));
  }
  for (const w of s.weapons ?? []) if (!weapons.some((x) => x.name === w.name)) push(I().weaponUnknown(w.name));
  step = 'spells';
  if (classes.some((k) => k.id === s.classId) && s.level >= 1 && s.level <= LEVEL_CAP) {
    const alt = alternativeCantrips(s);
    const own = new Set(spellOptions(s.classId, s.level));
    const tome = tomeCantrips(s);
    // Görev MC2: çoklu sınıfta her sınıfın listesi kendi seviyesiyle; sınıf başına sayı sınırları MC3'te (aşağıdaki sınır
    // denetimleri tek sınıf içindir).
    const allowed = new Set([...(multi ? entries.flatMap((e) => spellOptions(e.classId, e.level, e.subclassId)) : spellOptions(s.classId, s.level, s.subclassId)), ...alt.options, ...tome.options]);
    for (const sp of s.spellNames ?? []) if (!allowed.has(sp)) push(I().spellNotAllowed(sp));
    if (!multi) {
    // Kuyruk 18 H3: Magical Discoveries sınırı (başka listelerden en çok N büyü).
    const cap = discoveryCap(s.classId, s.level, s.subclassId);
    // Görev B94: Magical Secrets (10+) varken başka listeden hazırlanan büyü serbest (sayıya girer); sınır yalnız cantrip'te.
    const secrets = secretsOpen(s.classId, s.level);
    const off = (s.spellNames ?? []).filter((n) => !own.has(n) && !alt.options.includes(n) && allowed.has(n)
      && (!secrets || (spells.find((x) => x.name === n)?.level ?? 1) === 0)).length;
    if (cap !== null && cap > 0 && off > cap) push(I().discoveryCap(cap, off));
    const altChosen = (s.spellNames ?? []).filter((n) => !own.has(n) && alt.options.includes(n)).length;
    if (altChosen > alt.max) push(I().altCantripCap(alt.max, altChosen));
    // Görev B93: Pact of the Tome: başka listeden cantrip en çok Tome sayısı kadar.
    const tomeChosen = (s.spellNames ?? []).filter((n) => !own.has(n) && !alt.options.includes(n) && tome.options.includes(n)).length;
    if (tome.max > 0 && tomeChosen > tome.max) push(I().altCantripCap(tome.max, tomeChosen));
    // Görev K6: SRD tablosundaki sınırlar; fazla seçim sessizce ayıklanmaz, eksik olarak görünür.
    const lim = spellLimits(s.classId, s.level, s.featureChoices, s.invocations, s.subclassId);
    const cnt = spellCounts(s);
    if (cnt.cantrips > lim.cantrips) push(I().cantripsOver(cnt.cantrips, lim.cantrips));
    if (cnt.prepared > lim.prepared && !lim.seviyeliYok) push(I().preparedOver(cnt.prepared, lim.prepared));
    if (lim.spellbook !== null) {
      if (cnt.book.length > lim.spellbook) push(I().bookOver(cnt.book.length, lim.spellbook));
      // Görev B93 (Evocation Savant): ek büyüler okuldan; okul dışı büyüler temel sınırı aşamaz.
      if (lim.bookSchool) {
        const other = cnt.book.filter((n) => spells.find((x) => x.name === n)?.school !== lim.bookSchool!.school).length;
        if (other > lim.spellbook - lim.bookSchool.count) push(I().bookSchool(lim.bookSchool.school, lim.bookSchool.count));
        // KAPSAM103 (SRD 5.2.1 s. 82 Evocation Savant "Choose two Wizard spells from the Evocation school, each of which must be no
        // higher than level 2"): okul büyülerinden en az `base` tanesi en çok `maxBaseLevel` seviyede (sürümsüz, oluşturucu).
        const bs = lim.bookSchool;
        if (bs.base && bs.maxBaseLevel) {
          const low = cnt.book.filter((n) => { const x = spells.find((y) => y.name === n); return x?.school === bs.school && x.level <= (bs.maxBaseLevel ?? 9); }).length;
          const school = cnt.book.filter((n) => spells.find((x) => x.name === n)?.school === bs.school).length;
          if (school >= bs.count && low < bs.base) push(I().bookSchoolLow(bs.school, bs.base, bs.maxBaseLevel));
        }
      }
      for (const n of s.spellNames ?? []) {
        if ((spells.find((x) => x.name === n)?.level ?? 0) > 0 && !cnt.book.includes(n)) push(I().notInBook(n));
      }
    }
    }
    // Alt sınıf, seviye yuvaları (ASI/feat), uzmanlık hakkı (Görev N).
    // Kayıtta olmayan alt sınıf (dış içerik silindi ya da kapalı; Görev E1) sorun sayılmaz: karakter bozulmaz, alt sınıf
    // özellikleri olmadan oynar, listede "içerik eksik" görünür (`subclassMissing`).
    step = 'character';
    // ALT-SINIF-KAPI-1 (kullanıcı kararı 2026-12-05): alt sınıf zorunlu değil; alt sınıf seviyesinde boş alt sınıf sorun
    // sayılmaz (kayıt, Game Master ve oda listesi engellenmez). Serüven'de alt sınıfa geçiş kapıyla (ALT-SINIF-KAPI-3).
    // Görev MC2/MC3: ön koşul, sınır, sınıf başına alt sınıf ve büyü hazırlama (tembel çoklu sınıf modülü).
    // Görev BECERI-SRD (D13): ek beceri denetimi oluşturucunun kendi seçtiği becerilerle (kayıtlı sayfa ek beceriyi de taşıyabilir).
    if (multi) mcImpl().issueTexts(s, withSkills(c).sheet.skills).forEach((x) => push(x));
    // Görev MC2: sınıfa bağlı seçimler, o özelliği veren sınıfın kendi seviyesiyle (Metamagic, Invocation, uzmanlık).
    const of = (has: (e: { classId: string; level: number; subclassId?: string }) => boolean) => entries.find(has) ?? entries[0]!;
    // Görev SORCERER: Metamagic seçenekleri (sayı sınıf verisinden).
    const mmE = of((e) => !!classKit(e.classId, e.level, e.subclassId).metamagic);
    const mm = classKit(mmE.classId, mmE.level, mmE.subclassId).metamagic;
    const picked = s.metamagic ?? [];
    if (mm && mm.count > 0 && picked.length !== mm.count) push(I().metamagicCount(mm.count, picked.length));
    if (mm && picked.some((id) => mm.costs[id] === undefined)) push(I().metamagicUnknown);
    // Görev WARLOCK: Eldritch Invocations (sayı SRD tablosundan) ve pact silahı.
    const invE = of((e) => !!invocationSlots(e.classId, e.level));
    invocationProblems(invE.classId, invE.level, s.invocations, s.spellNames ?? []).forEach((x) => push(x));
    // Görev B93 (SRD 5.2.1 s. 74): pact silahı Simple ya da Martial Melee silah olmalı (menzilli silah uyarılır).
    if (invocationKit(invE.classId, invE.level, s.invocations).pactWeapon && !(kus.weapons ?? []).some((w) => (w.esya ?? w.name) === s.pactWeapon && !weapons.find((x) => x.name === w.name)?.ranged)) {
      push(I().pactBlade);
    }
    step = 'progress';
    featSkillProblems(c).forEach((x) => push(x, 'origin'));
    // Görev G1: Magic Initiate (Acolyte, Sage) iki cantrip ve bir 1. seviye büyü.
    magicInitiateProblems(s).forEach((x) => push(x));
    try {
      advancementIssues(s, sheetFeatCtx(s, finalScores({ ...s, advancements: [] }))).forEach((x) => push(x.text, x.slot));
    } catch (e) {
      push(e instanceof Error ? e.message : String(e));
    }
    step = 'skills';
    // Görev MC2: çoklu sınıfta uzmanlık hakları sınıfların toplamı (her biri kendi seviyesiyle).
    const ekit = expertiseKit(s);
    const allowedExpertise = ekit.expertise;
    const chosen = s.expertise ?? [];
    if (chosen.length > allowedExpertise) push(I().expertiseMax(allowedExpertise, chosen.length));
    // Görev BECERI-SRD (D12): eksik ve yinelenen uzmanlık (SRD 5.2.1 Expertise: seçilen her beceride bir kez); yetkin beceri
    // yetmiyorsa eksik sayılmaz.
    if (new Set(chosen).size !== chosen.length) push(I().expertiseDup);
    else if (chosen.length < allowedExpertise && chosen.length < proficientSkills(withSkills(c).sheet).length) push(I().expertiseMissing(allowedExpertise, chosen.length));
    // Kuyruk 19: listeyle sınırlı uzmanlık (Scholar): serbest hak sayısını aşan seçimler listeden olmalı.
    const limited = ekit.expertiseLimited.reduce((n, g) => n + g.count, 0);
    if (limited > 0) {
      const pool = new Set(ekit.expertiseLimited.flatMap((g) => g.skills));
      const outside = chosen.filter((k) => !pool.has(k)).length;
      if (outside > allowedExpertise - limited) push(I().expertiseList(limited, [...pool].join(', ')));
    }
    step = 'equipment';
    masteryProblems(s).forEach((p) => push(I().masteryPrefix(p)));
    const hand = offHandProblem(s);
    if (hand) push(I().handPrefix(hand));
  }
  if (out.length === 0) {
    step = 'summary';
    try {
      // Görev BECERI-SRD (D12): uzmanlık denetimi seçilen becerilerle (taslakta `sheet.skills` henüz yazılmamış olabilir).
      deriveStats({ ...s, skills: withSkills(c).sheet.skills });
    } catch (e) {
      push(e instanceof Error ? e.message : String(e));
    }
  }
  return out;
}

/** Karakter alt sınıf seçmiş olmalı mı (alt sınıf seviyesine ulaştı). */
/** Kaydetmeyi engelleyen sorunlar (metin). */
export function characterProblems(c: SavedCharacter, opts: { carryRule?: CarryRule } = {}): string[] {
  return characterIssues(c, opts).map((x) => x.text);
}

export function needsSubclass(s: Pick<CharacterSheet, 'classId' | 'level'>): boolean {
  const at = subclassLevel(s.classId);
  // Görev K1: veride alt sınıfı olmayan sınıfta alt sınıf eksik sayılmaz ("Yakında").
  return at !== null && s.level >= at && subclassesOf(s.classId).length > 0;
}

// ALT-SINIF-KAPI-1: eski "alt sınıfsız 3+ karaktere varsayılan alt sınıf ata" göçü (`migrateSubclasses`) kaldırıldı;
// alt sınıfsız karakter olduğu gibi kalır, dolu alt sınıf hiç değişmez.

/** Oluşturucunun formu kayıtlı karaktere çevirmesi: beceri listesi sınıf + diğerleri. */
/** Görev K20: Skilled'ın gerektirdiği beceri sayısı (seçili feat'lerden; sınıf bilinmiyorsa 0). */
export function featSkillCount(c: SavedCharacter): number {
  return classes.some((k) => k.id === c.sheet.classId) ? featEffects(sheetFeats(activeSheet(c.sheet))).extraSkills : 0;
}

/**
 * Görev K20: eski kayıtlarda Skilled becerileri "diğer beceriler"in içindeydi (en çok 3 + feat); 3'ü aşan kısım Skilled'a
 * taşınır. `featSkills` yazılmışsa olduğu gibi.
 */
export function normalizeFeatSkills(c: SavedCharacter): SavedCharacter {
  if (c.featSkills !== undefined) return c;
  if (featSkillCount(c) === 0 || c.otherSkills.length <= 3) return c;
  return { ...c, otherSkills: c.otherSkills.slice(0, 3), featSkills: c.otherSkills.slice(3) };
}

/**
 * Görev G1: geçerli serbest "geçmiş ve tür" becerileri. Geçmiş seçiliyse onun becerileri ayrı (kilitli); serbest
 * listeden geçmişle aynı olanlar ve hakkı aşanlar sessizce yok sayılır (geçmiş kaldırılınca geri gelir).
 */
export function otherSkillsOf(c: Pick<SavedCharacter, 'otherSkills' | 'sheet'>): Skill[] {
  const bg = backgroundSkills(c.sheet);
  if (bg.length === 0) return c.otherSkills;
  return c.otherSkills.filter((x) => !bg.includes(x)).slice(0, otherSkillMax(c.sheet));
}

/** Görev K20: Skilled seçim sorunları (sayı, bilinmeyen, başka kaynaktan zaten gelen beceri). */
export function featSkillProblems(c: SavedCharacter): string[] {
  const need = featSkillCount(c);
  const chosen = c.featSkills ?? [];
  if (need === 0) return [];
  const out: string[] = [];
  if (chosen.length !== need) out.push(I().skilledCount(need, chosen.length));
  if (new Set(chosen).size !== chosen.length) out.push(I().skilledDup);
  if (chosen.some((x) => !SKILL_IDS.includes(x))) out.push(I().skilledUnknown);
  for (const x of chosen) {
    if (c.classSkills.includes(x)) out.push(I().skilledFromClass(x));
    else if (otherSkillsOf(c).includes(x) || backgroundSkills(c.sheet).includes(x)) out.push(I().skilledFromOther(x));
  }
  return out;
}

/**
 * Görev BECERI-SRD (D13): sınıf beceri hakkı. İlk sınıfın seçim sayısı + ek hakkı (Primal Knowledge) o sınıfın kendi seviyesiyle;
 * çoklu sınıfta sonraki sınıfların ek hakları (Barbarian 3) kendi seviyeleriyle ve kendi listelerinden (`extraFrom`). Tek sınıfta
 * eskisi gibi (`count` = sayı + ek).
 */
export function classSkillRule(s: Pick<CharacterSheet, 'classId' | 'level' | 'subclassId' | 'classes'>): { count: number; from: Skill[] | 'any'; extraFrom: Array<{ count: number; from: Skill[] | 'any' }> } {
  const entries = classesOf(s);
  const first = entries[0] ?? { classId: s.classId, level: s.level, subclassId: s.subclassId };
  const cls = getClass(first.classId);
  const count = cls.skillChoices.count + classKit(first.classId, first.level, first.subclassId).extraClassSkills;
  const extraFrom = entries.slice(1).map((e) => ({ count: classKit(e.classId, e.level, e.subclassId).extraClassSkills, from: getClass(e.classId).skillChoices.from }))
    .filter((x) => x.count > 0);
  return { count, from: cls.skillChoices.from, extraFrom };
}

/** Görev BECERI-SRD (D13): çoklu sınıfta ek haklı sınıf becerisi sorunu (sayı, tekrar, liste). */
function multiSkillProblem(rule: ReturnType<typeof classSkillRule>, chosen: readonly Skill[]): string | null {
  const total = rule.count + rule.extraFrom.reduce((n, x) => n + x.count, 0);
  if (chosen.length !== total) return I().skillCount(total, chosen.length);
  if (new Set(chosen).size !== chosen.length) return I().skillDup;
  const inList = (from: Skill[] | 'any', k: Skill) => from === 'any' || from.includes(k);
  const outside = chosen.filter((k) => !inList(rule.from, k));
  const extraCount = rule.extraFrom.reduce((n, x) => n + x.count, 0);
  const bad = outside.filter((k) => !rule.extraFrom.some((x) => inList(x.from, k)));
  if (bad.length || outside.length > extraCount) return I().skillNotInClass((bad.length ? bad : outside).join(', '));
  return null;
}

/** Görev MC2 / BECERI-SRD (D12): uzmanlık hakkı sınıf başına kendi seviyesiyle (toplam) ve listeyle sınırlı haklar (Scholar). */
export function expertiseKit(s: Pick<CharacterSheet, 'classId' | 'level' | 'subclassId' | 'classes'>): { expertise: number; expertiseLimited: Array<{ count: number; skills: Skill[] }> } {
  const ekits = classesOf(s).map((e) => classKit(e.classId, e.level, e.subclassId));
  return { expertise: ekits.reduce((n, k) => n + k.expertise, 0), expertiseLimited: ekits.flatMap((k) => k.expertiseLimited) as Array<{ count: number; skills: Skill[] }> };
}

/** Sınıf becerisi hakkının toplamı (oluşturucu sayaçları). */
export const classSkillTotal = (s: Pick<CharacterSheet, 'classId' | 'level' | 'subclassId' | 'classes'>): number =>
  ((r) => r.count + r.extraFrom.reduce((n, x) => n + x.count, 0))(classSkillRule(s));

export function withSkills(c0: SavedCharacter): SavedCharacter {
  const c = normalizeFeatSkills(c0);
  const feat = (c.featSkills ?? []).slice(0, featSkillCount(c));
  // Görev G1: geçmişin becerileri kilitli; serbest "diğer" beceriler geçmişin hakkı kadar azalır (`otherSkillsOf`).
  const other = [...backgroundSkills(c.sheet), ...otherSkillsOf(c)];
  const base = [...c.classSkills, ...other.filter((x) => !c.classSkills.includes(x))];
  const skills = [...base, ...feat.filter((x) => !base.includes(x))];
  // Uzmanlık yalnızca yetkin olunan becerilerde: seçimden çıkan beceri uzmanlıktan da düşer. Görev BECERI-SRD (D12): alt sınıf
  // ve çoklu sınıf becerileri de yetkin (`proficientSkills`).
  const prof = proficientSkills({ ...c.sheet, skills });
  const expertise = (c.sheet.expertise ?? []).filter((x) => prof.includes(x));
  return { ...c, sheet: { ...c.sheet, skills, ...(c.sheet.expertise ? { expertise } : {}) } };
}

/**
 * Görev G1: sihirbazdaki yeni karakter: boş karakter + varsayılan geçmiş (Fighter → Soldier). Geçmişsiz yalnızca eski
 * kayıtlar (ve testlerin `blankCharacter`'ı).
 */
/**
 * Görev B93 (A2): yalnız sayfası olan üyeden (Serüven partisi) oluşturucu kaydı: sınıf becerileri sayfanın becerilerinden
 * geçmişinkiler düşülerek (kaynakları sayfada tutulmaz; seçim kipinde açılıştaki sorunlar sayılmaz).
 */
export function characterFromSheet(id: string, sheet: CharacterSheet): SavedCharacter {
  const bg = backgroundSkills(sheet);
  return { ...blankCharacter(id), sheet, classSkills: (sheet.skills ?? []).filter((k) => !bg.includes(k)), otherSkills: [] };
}

export function newCharacter(id: string): SavedCharacter {
  const c = blankCharacter(id);
  // Görev TE99: geçmiş bonusu zorunlu; yeni karakter sınıfın öncelik sırasıyla +2/+1 başlar (oluşturucu önerisiyle aynı).
  const bg = backgroundById('soldier');
  const order = getClass(c.sheet.classId).abilityPriority;
  const [a, b] = [...(bg?.abilities ?? [])].sort((x, y) => order.indexOf(x) - order.indexOf(y));
  return { ...c, sheet: { ...c.sheet, backgroundId: 'soldier', backgroundBonuses: { ...(a ? { [a]: 2 } : {}), ...(b ? { [b]: 1 } : {}) } } };
}

/** Boş bir karakter (Human Fighter, standart dizi). */
export function blankCharacter(id: string): SavedCharacter {
  return {
    id, method: 'standard', classSkills: [], otherSkills: [],
    sheet: {
      name: '', raceId: 'human', classId: 'fighter', level: 1, gender: 'erkek',
      baseScores: suggestedScores('fighter'), backgroundBonuses: {}, armorName: 'Zırhsız', shield: false,
      itemNames: [], spellNames: [], weapons: [],
    },
  };
}

/** Geçmiş bonusu kalıbı: +2/+1 veya +1/+1/+1 (boş da geçerli: henüz seçilmedi). */
export function backgroundPattern(bonuses: Partial<Record<Ability, number>>): '2-1' | '1-1-1' | 'none' | 'invalid' {
  const v = Object.values(bonuses).filter((x) => x !== 0 && x !== undefined).sort().join(',');
  return v === '' ? 'none' : v === '1,2' ? '2-1' : v === '1,1,1' ? '1-1-1' : 'invalid';
}

/**
 * Geçmiş bonusunda bu skor bir artırılabilir mi: sonuç +2/+1 ya da +1/+1/+1 kalıbına (ya da onun eksik
 * hâline: +1, +2, +1/+1) uymalı; bir skora en fazla +2.
 */
export function canRaiseBonus(bonuses: Partial<Record<Ability, number>>, a: Ability): boolean {
  const next = { ...bonuses, [a]: (bonuses[a] ?? 0) + 1 };
  const v = Object.values(next).filter((x) => x !== 0 && x !== undefined).sort().join(',');
  return ['1', '2', '1,1', '1,2', '1,1,1'].includes(v);
}
