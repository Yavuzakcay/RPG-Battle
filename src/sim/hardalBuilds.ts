/**
 * Görev HARDAL-BUILD (yalnız ölçüm; yeni mekanik yok): yoldaş Hardal Demirdöğen'in build bölünmeleri. Human, Soldier;
 * Cleric (Demirci Manastırı, `demirci-alani`) ana sınıf, Barbarian (Kutsal Hiddet Yolu, `vahset-yolu`) yan sınıf.
 * Skorlar görev metnindeki satır: STR 17, CON 15, WIS 13, DEX 12, INT 11, CHA 9 (ham 15/12/14/10/13/8 nokta alımı,
 * Soldier +2 STR +1 CON, Khadyrga +1 INT +1 CHA). Seçimler oyuncu seçimleri (oluşturucu kurallarına uyar; test denetler).
 * Uygulama içe aktarmaz; `src/sim/hardalRun.ts` ve `src/sim/hardal.test.ts` kullanır.
 */
import { classesOf, syncClassFields } from '../rules/multiclass';
import { sheetAdvancementSlots, type Advancement } from '../rules/advancement';
import { spellLimits } from '../rules/builder';
import { classKit } from '../rules/classFeatures';
import type { CharacterSheet, Scores } from '../rules/stats';
import type { Skill } from '../rules/skills';

export type Ability = keyof Scores;
/** Zırh düzeni: orta zırh + kalkan (Rage açık), ağır zırh + kalkan (Rage yok), orta zırh + iki elli Greataxe (Rage açık). */
export type ArmorKit = 'orta-kalkan' | 'agir-kalkan' | 'orta-iki-el';
export interface HardalSplit { id: string; barbarian: number; cleric: number }

/**
 * Görev HARDAL-BUILD (kullanıcı kararı: yalnız iki bölünme). Seviye 20 ve 12 ara durağı.
 * A: Barbarian 12 / Cleric 8; 12. seviyede Barbarian 7 / Cleric 5 (20'deki oran ≈ 0,6; Barbarian ≥ 5 Extra Attack, Cleric ≥ 3 alt sınıf).
 * B: Cleric 17 / Barbarian 3; 12. seviyede Cleric 9 / Barbarian 3 (Barbarian 3 alt sınıf için erken alınır).
 */
export const BUILDS: Record<'A' | 'B', Record<12 | 20, HardalSplit>> = {
  A: { 20: { id: 'B12-C8', barbarian: 12, cleric: 8 }, 12: { id: 'B7-C5', barbarian: 7, cleric: 5 } },
  B: { 20: { id: 'C17-B3', barbarian: 3, cleric: 17 }, 12: { id: 'C9-B3', barbarian: 3, cleric: 9 } },
};

/**
 * Görev YOLDAS-KARAR (kullanıcı kararı 2026-12-11): Hardal partiye 10. seviyede Cleric 8 / Barbarian 2 (Cleric ilk sınıf,
 * Demirci Manastırı; Barbarian 2'de alt sınıf yok) olarak katılır; sonraki seviyelerin hepsi Barbarian (Barbarian 3'te Kutsal
 * Hiddet Yolu), 20'de build A ile aynı kâğıt (Barbarian 12 / Cleric 8). Seviye yuvaları katılış kâğıdının yuvalarıyla aynı başlar.
 */
export const KATILIS_SEVIYESI = 10;
export const KATILIS: HardalSplit = { id: 'C8-B2', barbarian: 2, cleric: 8 };

/**
 * Katalogdaki silah: tek elli (kalkanla) ve bütün güçleri "çalışır" olan efsanevi adaylardan Sacred Yataghan (uzun kılıç tabanı,
 * +3, ışıltı hasarı, Fiend/Undead'e +2d10, günde bir 6d8 Nur Patlaması); `HARDAL_SILAH` ile Under Flame ölçülür.
 */
export const CATALOG_WEAPONS = ['Sacred Yataghan', 'Under Flame'] as const;
export type CatalogWeapon = (typeof CATALOG_WEAPONS)[number];

/** Ham skorlar (27 puan nokta alımı) ve Soldier bonusu; soy bonusu türün `etki`sinden (Khadyrga +1 INT +1 CHA). */
const BASE: Scores = { str: 15, dex: 12, con: 14, int: 10, wis: 13, cha: 8 };
const BG: Partial<Scores> = { str: 2, con: 1 };
const LINEAGE_BONUS: Record<string, Partial<Scores>> = { khadyrga: { int: 1, cha: 1 }, tenhausser: { str: 1, con: 1 } };

/** Cleric hazır büyü önceliği (savaş değeri; Rage büyüyü ve konsantrasyonu kestiğinden konsantrasyonsuzlar önde). */
const CLERIC_PRIORITY = [
  'Healing Word', 'Bless', 'Spiritual Weapon', 'Cure Wounds', 'Spirit Guardians', 'Shield of Faith', 'Aid', 'Guardian of Faith',
  'Mass Healing Word', 'Flame Strike', 'Heal', 'Guiding Bolt', 'Hold Person', 'Death Ward', 'Revivify', 'Mass Cure Wounds',
  'Blade Barrier', 'Command', 'Beacon of Hope', 'Banishment', 'Lesser Restoration', 'Inflict Wounds', 'Prayer of Healing',
  'Dispel Magic', 'Greater Restoration', 'Harm', 'Sanctuary', 'Warding Bond', 'Protection from Energy', 'Freedom of Movement', 'Bane',
];
/** Cleric 13+ (7.–9. seviye): sıranın başına girer. */
const CLERIC_HIGH = ['Mass Heal', 'Holy Aura', 'Fire Storm', 'Power Word Heal', 'Sunburst', 'Divine Word', 'Regenerate', 'Conjure Celestial'];
const CLERIC_CANTRIPS = ['Sacred Flame', 'Guidance', 'Resistance', 'Spare the Dying', 'Light'];
const SPELL_LEVEL: Record<string, number> = {
  'Healing Word': 1, Bless: 1, 'Cure Wounds': 1, 'Shield of Faith': 1, 'Guiding Bolt': 1, Command: 1, 'Inflict Wounds': 1, Sanctuary: 1, Bane: 1,
  'Spiritual Weapon': 2, Aid: 2, 'Hold Person': 2, 'Lesser Restoration': 2, 'Prayer of Healing': 2, 'Warding Bond': 2,
  'Spirit Guardians': 3, 'Mass Healing Word': 3, Revivify: 3, 'Beacon of Hope': 3, 'Dispel Magic': 3, 'Protection from Energy': 3,
  'Guardian of Faith': 4, 'Death Ward': 4, Banishment: 4, 'Freedom of Movement': 4,
  'Flame Strike': 5, 'Mass Cure Wounds': 5, 'Greater Restoration': 5, Heal: 6, 'Blade Barrier': 6, Harm: 6,
  'Fire Storm': 7, 'Divine Word': 7, Regenerate: 7, 'Conjure Celestial': 7, 'Holy Aura': 8, Sunburst: 8, 'Mass Heal': 9, 'Power Word Heal': 9,
};

/** Yetenek artışı sırası: STR 20, DEX 14 (orta zırhta +1 AC), CON 20, WIS (ağır zırhta DEX atlanır). */
function nextAsi(s: Scores, kit: ArmorKit): Partial<Scores> {
  if (s.str <= 18) return { str: 2 };
  if (s.str === 19) return s.con < 20 ? { str: 1, con: 1 } : { str: 1, wis: 1 };
  if (kit !== 'agir-kalkan' && s.dex < 14) return { dex: 2 };
  if (s.con <= 18) return { con: 2 };
  if (s.con === 19) return { con: 1, wis: 1 };
  return { wis: Math.min(2, 20 - s.wis) || 1 };
}

export interface HardalOpts { kit?: ArmorKit; /** Katalog silahı (uzun kılıca bağlı; yoksa katalogsuz). */ silah?: CatalogWeapon; lineage?: 'khadyrga' | 'tenhausser'; /** ASI yuvalarından birine Defense (zırhla +1 AC). */ defense?: boolean }

/** Bölünmenin karakter kâğıdı (oyuncu seçimleri; oluşturucu kurallarına uyar). */
export function hardalSheet(split: HardalSplit, opts: HardalOpts = {}): CharacterSheet {
  const kit = opts.kit ?? 'orta-kalkan';
  const lineage = opts.lineage ?? 'khadyrga';
  const level = split.barbarian + split.cleric;
  const multi = split.cleric > 0 && split.barbarian > 0;
  const classes = multi
    ? [{ classId: 'cleric', level: split.cleric, ...(split.cleric >= 3 ? { subclassId: 'demirci-alani' } : {}) },
      { classId: 'barbarian', level: split.barbarian, ...(split.barbarian >= 3 ? { subclassId: 'vahset-yolu' } : {}) }]
    : undefined;
  const solo = split.cleric > 0 ? { classId: 'cleric', subclassId: 'demirci-alani' } : { classId: 'barbarian', subclassId: 'vahset-yolu' };
  // Beceriler: Soldier (Athletics, Intimidation), ilk sınıfın iki becerisi, Human Skillful (Perception).
  // Saf Barbarian: 3. seviyede Primal Knowledge bir Barbarian becerisi daha (Nature).
  const classSkills: Skill[] = split.cleric > 0 ? ['insight', 'religion'] : ['animalHandling', 'survival', ...(split.barbarian >= 3 ? ['nature' as const] : [])];
  const skills: Skill[] = ['athletics', 'intimidation', ...classSkills, 'perception'];
  const draft: CharacterSheet = {
    name: 'Hardal Demirdöğen', raceId: 'human', lineageId: lineage, gender: 'erkek',
    classId: solo.classId, subclassId: solo.subclassId, level,
    ...(classes ? { classes } : {}),
    baseScores: { ...BASE }, backgroundId: 'soldier', backgroundBonuses: { ...BG }, originFeat: 'savage-attacker', speciesFeat: 'alert',
    armorName: kit === 'agir-kalkan' ? 'Plate Armor' : 'Half Plate Armor', shield: kit !== 'orta-iki-el',
    itemNames: opts.silah ? [opts.silah] : [], ...(opts.silah ? { silahBagi: { [opts.silah]: 'Longsword' } } : {}),
    weapons: kit === 'orta-iki-el'
      ? [{ name: 'Greataxe' }, { name: 'Battleaxe' }, { name: 'Javelin' }]
      : opts.silah ? [{ name: 'Longsword' }, { name: 'Javelin' }] : [{ name: 'Battleaxe' }, { name: 'Longsword' }, { name: 'Warhammer' }, { name: 'Javelin' }],
    skills, advancements: [],
    ...(split.cleric > 0 ? { featureChoices: { 'cleric:divine-order': 'protector' } } : {}),
  };
  const sheet = classes ? syncClassFields(draft) : draft;
  // Seviye yuvaları: sınıf başına ASI (Barbarian 19: Epic Boon).
  const scores: Scores = { ...BASE };
  for (const [k, v] of Object.entries({ ...BG })) scores[k as Ability] += v ?? 0;
  for (const [k, v] of Object.entries(LINEAGE_BONUS[lineage] ?? {})) scores[k as Ability] = Math.min(20, scores[k as Ability] + (v ?? 0));
  const advancements: Advancement[] = [];
  let defenseLeft = !!opts.defense && kit !== 'orta-iki-el';
  for (const slot of sheetAdvancementSlots(sheet)) {
    const cls = slot.classId ? { classId: slot.classId } : {};
    if (slot.kind === 'epic') { advancements.push({ level: slot.level, featId: 'boon-of-combat-prowess', abilities: { str: 1 }, ...cls }); continue; }
    if (slot.kind === 'style') continue;
    if (defenseLeft) { advancements.push({ level: slot.level, featId: 'defense', ...cls }); defenseLeft = false; continue; }
    const inc = nextAsi(scores, kit);
    for (const [k, v] of Object.entries(inc)) scores[k as Ability] += v ?? 0;
    advancements.push({ level: slot.level, featId: 'ability-score-improvement', abilities: inc, ...cls });
  }
  // Cleric büyüleri: cantrip ve hazır büyü sayısı Cleric seviyesiyle (çoklu sınıfta sınıf başına).
  let spellNames: string[] = [];
  if (split.cleric > 0) {
    const lim = spellLimits('cleric', split.cleric, sheet.featureChoices, undefined, split.cleric >= 3 ? 'demirci-alani' : undefined);
    const always = new Set(classKit('cleric', split.cleric, split.cleric >= 3 ? 'demirci-alani' : undefined, sheet.featureChoices).alwaysPrepared);
    const prepared = [...CLERIC_HIGH, ...CLERIC_PRIORITY].filter((n) => (SPELL_LEVEL[n] ?? 99) <= lim.maxLevel && !always.has(n)).slice(0, lim.prepared);
    spellNames = [...CLERIC_CANTRIPS.slice(0, lim.cantrips), ...prepared];
  }
  // Weapon Mastery (Barbarian; çoklu sınıfta en yüksek hak).
  const mastery = split.barbarian > 0 ? classKit('barbarian', split.barbarian, 'vahset-yolu').weaponMastery?.count ?? 0 : 0;
  const masteryPool = kit === 'orta-iki-el' ? ['greataxe', 'battleaxe', 'javelin'] : opts.silah ? ['longsword', 'javelin'] : ['battleaxe', 'longsword', 'warhammer', 'javelin'];
  return {
    ...sheet, advancements, spellNames, weaponMasteries: masteryPool.slice(0, mastery),
    ...(classes ? { classes: classesOf(sheet).map((e) => ({ ...e })) } : {}),
  };
}

/** Oluşturucu kaydı (sorun denetimi `characterIssues` için): sınıf becerileri ve diğer beceriler ayrı. */
export function hardalSaved(sheet: CharacterSheet) {
  const other: Skill[] = ['athletics', 'intimidation', 'perception'];
  return { id: 'hardal', method: 'pointBuy' as const, classSkills: (sheet.skills ?? []).filter((k) => !other.includes(k)), otherSkills: other, sheet };
}

/** Kâğıdın sınıf etiketi ("Cleric 3 · Barbarian 17"). */
export const splitLabel = (s: HardalSplit) => (s.cleric > 0 && s.barbarian > 0 ? `Cleric ${s.cleric} · Barbarian ${s.barbarian}` : s.cleric > 0 ? `Cleric ${s.cleric}` : `Barbarian ${s.barbarian}`);
