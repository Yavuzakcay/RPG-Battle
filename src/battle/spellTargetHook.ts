/**
 * Görev BOSS-ESYA-KANCA (113): tek hedefli büyü yapılırken hedefin tepki kancaları (Kör Nokta Perdesi; `paket/p113.ts`
 * kaydeder). Büyü yapma (`spells.ts`) çağırır; kayıt yoksa olay yok. Yaprak modül (döngüsel içe aktarma yok). Saf.
 */
import type { Rng } from '../rules/dice';
import type { BattleEvent, BattleState, Combatant } from './types';

export type SpellTargetHook = (state: BattleState, caster: Combatant, targetIds: string[], spellName: string, rng: Rng) => { countered: boolean; events: BattleEvent[] } | null;
const HOOKS: SpellTargetHook[] = [];
export const registerSpellTargetHook = (h: SpellTargetHook): void => { if (!HOOKS.includes(h)) HOOKS.push(h); };
export function spellTargetHookEvents(state: BattleState, caster: Combatant, targetIds: string[], spellName: string, rng: Rng): { countered: boolean; events: BattleEvent[] } | null {
  for (const h of HOOKS) { const r = h(state, caster, targetIds, spellName, rng); if (r) return r; }
  return null;
}
