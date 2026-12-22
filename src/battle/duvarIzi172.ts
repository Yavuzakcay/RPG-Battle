/**
 * Görev YZ-DUVAR-ZAMAN (172+): `Combatant.duvarBos` sayacı. Kendi konsantrasyon duvarı sürerken karşı tarafa hasar vermeden biten kendi
 * turlarının art arda sayısı (`n`); hasar verilince ya da duvar kalkınca sıfırlanır. Yalnız boss profilli kâğıt düşman; Time Stop'un
 * ek turları sayılmaz. Reducer olaylardan türetir (olay yok, replay aynı). Saf.
 */
import type { BattleEvent, BattleState, Combatant } from './types';
import { sheetFoe } from './create';
import { yzDuvarOn } from './yzDuvarZamanSurum';
import { zoneSpecOf } from './zones';

/** Boss profilli kâğıt düşman mı (172+). */
export const boss172 = (state: Pick<BattleState, 'kuralSurumu'>, c: Combatant): boolean => !!c.bossProfil && yzDuvarOn(state) && sheetFoe(c);

/** Yaratığın süren konsantrasyon duvarı (geçilmez alan) var mı. */
export const duvariVar = (state: BattleState, c: Combatant): boolean =>
  !!c.concentration && !!state.map?.zones?.some((z) => z.casterId === c.id && z.concentration === c.concentration?.spell && zoneSpecOf(z)?.solid && !zoneSpecOf(z)?.cage);

export function duvarIzi(state: BattleState, event: BattleEvent): BattleState {
  if (event.type !== 'attack_resolved' && event.type !== 'save_resolved' && event.type !== 'turn_ended') return state;
  const c = state.combatants[event.actorId];
  if (!c || !boss172(state, c)) return state;
  const yaz = (duvarBos: Combatant['duvarBos']): BattleState => {
    const { duvarBos: _d, ...rest } = c;
    return { ...state, combatants: { ...state.combatants, [c.id]: duvarBos ? { ...rest, duvarBos } : rest } };
  };
  if (event.type !== 'turn_ended') {
    if (event.appliedDamage <= 0 || state.combatants[event.targetId]?.side === c.side || c.duvarBos?.vurdu || !duvariVar(state, c)) return state;
    return yaz({ n: c.duvarBos?.n ?? 0, vurdu: true });
  }
  if (state.timeStop || state.timeStopTurn) return state;
  if (!duvariVar(state, c)) return c.duvarBos ? yaz(undefined) : state;
  return yaz({ n: c.duvarBos?.vurdu ? 0 : (c.duvarBos?.n ?? 0) + 1 });
}
