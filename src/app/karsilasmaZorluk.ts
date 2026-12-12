/**
 * Görev TEMIZLIK-DND C kararı (2026-12-12): Game Master kurulumunda karşılaşmanın SRD 5.2.1 bütçesindeki yeri ve tek boss
 * ipucu. Saf; savaşı, canavar verisini ve kural sürümünü değiştirmez. XP: SRD "Experience Points by Challenge Rating"
 * (`data/butce.json` `crXp`); kâğıt düşmanlar (karakter kâğıdı) sayılmaz.
 */
import butce from '../../data/butce.json';
import efsanevi from '../../data/efsanevi.json';
import { encounterBudget, encounterTier, type EncounterTier } from '../rules/budget';
import type { BattlePlan } from './setup';

const CR_XP = (butce as { crXp: Record<string, number> }).crXp;
const BOSSES = new Set(Object.keys((efsanevi as { monsters: Record<string, unknown> }).monsters));

export interface PlanDifficulty {
  tier: EncounterTier;
  xp: number;
  /** Partinin High bütçesi (gösterim). */
  high: number;
  /**
   * Tek efsanevi düşman High bütçesini aşmıyorsa adı (ikinci tehdit ipucu): ölçümde tek boss, bütçe Orta/Yüksek dese de
   * dört kişilik partiye karşı %90+ kaybediyor (eylem ekonomisi; harita/belgeler/DENGE.md TEMIZLIK-DND C).
   */
  soloBoss?: string;
}

export function planDifficulty(plan: Pick<BattlePlan, 'party' | 'enemies' | 'sheetEnemies'>): PlanDifficulty | null {
  const levels = plan.party.map((p) => p.sheet.level);
  const xp = plan.enemies.reduce((n, e) => n + (CR_XP[String(e.monster.cr)] ?? 0) * e.count, 0);
  const tier = encounterTier(levels, xp);
  if (!tier) return null;
  const count = plan.enemies.reduce((n, e) => n + e.count, 0) + (plan.sheetEnemies ?? []).reduce((n, e) => n + (e.count ?? 1), 0);
  const only = plan.enemies.length === 1 ? plan.enemies[0]! : undefined;
  const soloBoss = count === 1 && tier !== 'over' && only && BOSSES.has(only.monster.id) ? only.monster.name : undefined;
  return { tier, xp, high: encounterBudget(levels, 'high'), ...(soloBoss ? { soloBoss } : {}) };
}
