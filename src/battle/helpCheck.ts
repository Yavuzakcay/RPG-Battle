/**
 * Görev BECERI-SRD (kural sürümü 144; SRD 5.2.1 s. 182–183 Help "Assist an Ability Check"): kontrole yardım ve ortak beceri
 * yardımcıları.
 *
 * Yardım eden, yetkin olduğu bir beceriyi ya da aleti seçer; 5 ft içindeki bir dost o beceri/aletle yapacağı bir sonraki kontrolde
 * avantaj alır, yardım edenin sonraki turu başlayana dek (`untilSourceTurn`). Kapsam yalnız savaşta gerçekten atılan kontroller
 * (`data/yardim-kontrol.json`): tırmanma, yakalamadan/Restrained'dan kaçış, etki ve batak kaçışı, dostu kurtarma, stabilize/ilk
 * yardım, kilit açma. Sosyal, bilgi ve keşif kontrolleri Serüven'de (DECISIONS.md BECERI-SRD).
 *
 * Kapsamdaki her kontrol yeri `helpFor` ile etkiyi bulur, temel kipi avantaja çevirir (`helpBase`; dezavantajla birbirini götürür,
 * `checkBase` birleştirir) ve kontrolün olaylarına `helpUsed` ekler (etki biter: "sonraki kontrol"). Pasif skorlar (Pasif Algı)
 * zar atmadığı için yardımı tüketmez ve almaz. 143 ve altı savaşta yardım etkisi oluşmaz, `helpFor` hiçbir şey döndürmez.
 */
import yardim from '../../data/yardim-kontrol.json';
import { SKILLS, isSkill, checkMode, skillBonus, type Skill } from '../rules/skills';
import { beceriSrdOn } from './beceriSrdSurum';
import { checkBase, checkBasePasif } from './ruleVersion';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';

/** Kontrole yardımla seçilebilen anahtarlar: beceri kimliği ya da `thieves-tools` (alet). */
export type HelpKey = Skill | 'thieves-tools';
export const HELP_CHECK_KEYS = yardim.anahtarlar as HelpKey[];
export const HELP_CHECK_FT: number = yardim.menzilFt;
export const HELP_CHECK_PREFIX = 'yardim-kontrol:';

/** Anahtarın görünen adı (alet SRD adıyla). */
export const helpKeyName = (k: string): string => (isSkill(k) ? SKILLS[k].name : k === 'thieves-tools' ? "Thieves' Tools" : k);

/**
 * Yetkinlik: beceri `skills` tablosunda ve alt soy ekiyle eklenmemiş (`nonProfSkills`); alet `toolProfs`'ta. Canavarın stat bloğu
 * becerileri yetkin sayılır.
 */
export function proficientIn(c: Pick<Combatant, 'skills' | 'nonProfSkills' | 'toolProfs'>, key: string): boolean {
  if (key === 'thieves-tools') return !!c.toolProfs?.includes('thieves-tools');
  return isSkill(key) && c.skills[key] !== undefined && !c.nonProfSkills?.includes(key);
}

/** Savaşçının bu anahtardaki yardım etkisi (144+). */
export function helpFor(state: Pick<BattleState, 'kuralSurumu'>, c: Combatant, key: string): ActiveEffect | undefined {
  if (!beceriSrdOn(state)) return undefined;
  return c.effects?.find((e) => e.helpCheck === key);
}

/** Yardım varsa temel kip avantaj (dezavantaj kaynaklarıyla `checkBase`/`checkMode` birleştirir). */
export const helpBase = (help: ActiveEffect | undefined, base: 'normal' | 'advantage' | 'disadvantage' = 'normal'): 'normal' | 'advantage' | 'disadvantage' =>
  !help ? base : base === 'disadvantage' ? 'normal' : 'advantage';

/** Kullanılan yardım biter (bir sonraki kontrol). */
export const helpUsed = (c: Combatant, help: ActiveEffect | undefined): BattleEvent[] =>
  help ? [{ type: 'effect_ended', targetId: c.id, effectId: help.id, name: help.name, reason: 'used' }] : [];

/** Ortak yoldan beceri kontrolünün kipi (yardım dahil). */
export function skillCheckMode(state: BattleState, c: Combatant, skill: Skill, help?: ActiveEffect, base: 'normal' | 'advantage' | 'disadvantage' = 'normal'): 'normal' | 'advantage' | 'disadvantage' {
  return checkMode(c, skill, checkBase(state, c, helpBase(help, base), skill));
}

/** Pasif beceri skoru (SRD 5.2.1 s. 186): 10 + beceri bonusu, avantajda +5, dezavantajda −5 (ortak kip). */
export function passiveSkill(state: BattleState, c: Combatant, skill: Skill, base: 'normal' | 'disadvantage' = 'normal'): number {
  const mode = checkMode(c, skill, checkBasePasif(state, c, base, skill));
  return 10 + skillBonus(c, skill) + (mode === 'advantage' ? 5 : mode === 'disadvantage' ? -5 : 0);
}

/**
 * Paket `zarYarisi` gibi serbest metin beceri anahtarı: kimlik ("insight"), SRD adı ("Insight", "Sleight of Hand") ya da
 * küçük harf; beceri değilse null.
 */
export function skillKeyOf(key: string | undefined): Skill | null {
  if (!key) return null;
  if (isSkill(key)) return key;
  const flat = key.replace(/[\s_'-]/g, '').toLowerCase();
  return (Object.keys(SKILLS) as Skill[]).find((s) => s.toLowerCase() === flat || SKILLS[s].name.replace(/[\s']/g, '').toLowerCase() === flat) ?? null;
}
