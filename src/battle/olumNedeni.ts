/**
 * Görev KADRO-YEDEK: karakterin savaşta nasıl öldüğü (yalnız gösterim; saf, durum değiştirmez). Olay günlüğü sondan taranır: öldüren
 * olay bulunur; ölüm kurtarmasıyla öldüyse onu düşüren son isabet. Kaynağı olmayan ölümde (tür olayda yazmıyorsa) yalnız tur döner.
 */
import type { BattleEvent, BattleState, DamageEffect } from './types';

/** Olayların bu işte okunan alanları (birleşim türünün ortak görünümü). */
type Gevsek = {
  type: string; actorId?: string; targetId?: string; label?: string; name?: string; effects?: DamageEffect[]; outcome?: string; life?: string; level?: number; dies?: boolean;
};

const dusuren = (e: Gevsek) => !!e.effects?.some((x) => x.kind === 'dying');
const olduren = (e: Gevsek) => !!e.effects?.some((x) => x.kind === 'instant_death' || (x.kind === 'death_save_failed' && x.died));

/** Öldüren olay mı (reducer'ın `life: 'dead'` yazdığı yollar). */
function olum(e: Gevsek, id: string, canYok: boolean): boolean {
  if (e.type === 'death_save') return e.actorId === id && e.outcome === 'dead';
  if (e.type === 'fell_into_lava') return e.actorId === id;
  if (e.targetId !== id) return false;
  return olduren(e) || e.type === 'exiled' || (e.type === 'hp_adjusted' && e.life === 'dead') || (e.type === 'exhaustion_changed' && (e.level ?? 0) >= 6)
    || (e.type === 'ability_drained' && !!e.dies) || (e.type === 'max_hp_drained' && canYok);
}

export function olumNedeni(state: BattleState, events: readonly BattleEvent[] | undefined, id: string): { tur?: number; kim?: string; neyle?: string } {
  const c = state.combatants[id];
  const tur = c?.diedRound ?? state.round;
  const log = (events ?? []) as unknown as Gevsek[];
  let i = log.length - 1;
  while (i >= 0 && !olum(log[i]!, id, c?.maxHp === 0)) i--;
  let e = log[i];
  // Ölüm kurtarmasıyla ölende asıl neden onu 0 HP'ye düşüren olay; adsız ani ölümde (`hp_adjusted`) hemen önceki isabet ya da kurtarma.
  if (e?.type === 'death_save' || e?.type === 'hp_adjusted') {
    const kurtarma = e.type === 'death_save', son = kurtarma ? 0 : Math.max(0, i - 6);
    let j = i;
    while (j >= son && !(log[j]!.targetId === id && (kurtarma ? dusuren(log[j]!) : !!log[j]!.label && !!log[j]!.actorId))) j--;
    if (j >= son) e = log[j];
  }
  const kim = e?.actorId && e.actorId !== id ? state.combatants[e.actorId]?.name : undefined;
  const neyle = e?.label ?? e?.name ?? (e?.type === 'exhaustion_changed' ? 'Exhaustion' : undefined);
  return { ...(tur ? { tur } : {}), ...(kim ? { kim } : {}), ...(neyle ? { neyle: neyle.slice(0, 60) } : {}) };
}
