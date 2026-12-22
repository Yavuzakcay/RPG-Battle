/**
 * Paket ışınlanmasının kendiliğinden varış yeri (yaprak modül): BOSS-ESYA-KANCA (113) Gölge Kayması'nın tepki ardı
 * ışınlanması (`p113.ts`) ve PAKET-DUZELT-156 `isinlan` `hasarAlinca` tetiği (`index.ts`) aynı seçimi kullanır.
 */
import type { BattleState, Combatant } from '../types';
import { teleportProblem } from '../teleport';
import { distance, isInside, type Offset } from '../../rules/hex';
import { ftToHex } from '../../rules/hexScale';
import { alive } from './core';
import { uzak169 } from '../govde169';

/** Görüş hattındaki `feet` içinde düşmanlardan en uzak boş altıgen (ışınlanma girişiyle denetlenir). */
export function escapeHex(state: BattleState, c: Combatant, feet: number): Offset | null {
  if (!state.map || !c.pos) return null;
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const r = Math.floor(ftToHex(feet, state));
  const foes = Object.values(state.combatants).filter((f) => alive(f) && f.side !== c.side && !f.civilian && f.pos);
  let best: { at: Offset; d: number } | null = null;
  for (let row = c.pos.row - r - 1; row <= c.pos.row + r + 1; row++) for (let col = c.pos.col - r - 1; col <= c.pos.col + r + 1; col++) {
    const at = { col, row };
    if (!isInside(at, size) || distance(at, c.pos) > r || (col === c.pos.col && row === c.pos.row)) continue;
    if (teleportProblem(state, c, at, { rangeFt: feet, sight: true })) continue;
    const d = foes.length ? Math.min(...foes.map((f) => uzak169(state, f, { ...c, pos: at }))) : 0;
    if (!best || d > best.d) best = { at, d };
  }
  return best?.at ?? null;
}
