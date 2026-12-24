/**
 * Görev SAVAS-SONU: telefonda kısa titreşim (kritik vuruş, kahramanın düşmesi, zafer). Yalnız canlı olaylarda; Ayarlar'dan kapanır,
 * "hareketi azalt" açıkken çalışmaz, Vibration API'si olmayan cihazda sessizce atlanır. Desenler `data/savas-sonu.json`.
 */
import cfg from '../../data/savas-sonu.json';
import type { BattleEvent, BattleState } from '../battle/types';
import { reducedMotion } from './effectsSetting';

const KEY = 'rpg-battle-titresim';
export type Titresim = 'kritik' | 'dusme' | 'zafer';

export function storedTitresim(): boolean {
  try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }
}
export function saveTitresim(on: boolean): void {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* yalnızca bu oturumda */ }
}

/** Yeni olaylar için tek titreşim: zafer, yoksa 0 HP'ye düşen kahraman, yoksa kritik vuruş. */
export function titresimOf(fresh: readonly BattleEvent[], state: Pick<BattleState, 'combatants'>): Titresim | null {
  if (fresh.some((e) => e.type === 'battle_finished' && e.winner === 'party')) return 'zafer';
  const kahraman = (id: string) => { const c = state.combatants[id]; return !!c && (c.allegiance?.side ?? c.side) === 'party' && !c.civilian && !c.summon; };
  const dustu = fresh.some((e) => 'targetId' in e && typeof e.targetId === 'string' && kahraman(e.targetId)
    && 'effects' in e && Array.isArray(e.effects) && e.effects.some((f) => f.kind === 'dying' || f.kind === 'instant_death'));
  if (dustu) return 'dusme';
  return fresh.some((e) => e.type === 'attack_resolved' && e.hit && e.critical) ? 'kritik' : null;
}

/** Titretir; ayar kapalıysa, hareket azaltılmışsa ya da cihaz desteklemiyorsa hiçbir şey yapmaz (`false`). */
export function titret(t: Titresim): boolean {
  if (!storedTitresim() || reducedMotion()) return false;
  try { return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' && navigator.vibrate(cfg.titresim[t]); } catch { return false; }
}
