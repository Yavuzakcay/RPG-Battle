/**
 * Paket ışınlanmasının kendiliğinden varış yeri (yaprak modül): BOSS-ESYA-KANCA (113) Gölge Kayması'nın tepki ardı
 * ışınlanması (`p113.ts`) ve PAKET-DUZELT-156 `isinlan` `hasarAlinca` tetiği (`index.ts`) aynı seçimi kullanır.
 */
import type { BattleState, Combatant } from '../types';
import { teleportProblem } from '../teleport';
import { distance, isInside, offsetToAxial, type Offset } from '../../rules/hex';
import { ftToHex, hexToFt } from '../../rules/hexScale';
import { askChoice } from '../../rules/choice';
import type { Rng } from '../../rules/dice';
import { hexLabel } from '../movement';
import { alive } from './core';
import { uzak169 } from '../govde169';

/** Altı yön, kuzeyden saat yönünde. */
export const YONLER = ['Kuzey', 'Kuzeydoğu', 'Güneydoğu', 'Güney', 'Güneybatı', 'Kuzeybatı'] as const;
/** Altıgen merkezinin düzlemdeki yeri (kenar uzunluğu 1). */
const nokta = (h: Offset): { x: number; y: number } => { const a = offsetToAxial(h); return { x: 1.5 * a.q, y: Math.sqrt(3) * (a.r + a.q / 2) }; };
/** `b`, `a`nın hangi yanında (0 kuzey, saat yönünde). */
export function yan(a: Offset, b: Offset): number {
  const p = nokta(a), q = nokta(b);
  return ((Math.round(Math.atan2(q.x - p.x, p.y - q.y) / (Math.PI / 3)) % 6) + 6) % 6;
}

interface Kacis { at: Offset; /** En yakın düşmana uzaklık (altıgen). */ d: number }
/** Görüş hattındaki `feet` içindeki boş altıgenler (ışınlanma girişiyle denetlenir). */
function kacisYerleri(state: BattleState, c: Combatant, feet: number): Kacis[] {
  if (!state.map || !c.pos) return [];
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const r = Math.floor(ftToHex(feet, state));
  const foes = Object.values(state.combatants).filter((f) => alive(f) && f.side !== c.side && !f.civilian && f.pos);
  const out: Kacis[] = [];
  for (let row = c.pos.row - r - 1; row <= c.pos.row + r + 1; row++) for (let col = c.pos.col - r - 1; col <= c.pos.col + r + 1; col++) {
    const at = { col, row };
    if (!isInside(at, size) || distance(at, c.pos) > r || (col === c.pos.col && row === c.pos.row)) continue;
    if (teleportProblem(state, c, at, { rangeFt: feet, sight: true })) continue;
    out.push({ at, d: foes.length ? Math.min(...foes.map((f) => uzak169(state, f, { ...c, pos: at }))) : 0 });
  }
  return out;
}
const enUzak = (l: Kacis[]): Kacis | null => l.reduce<Kacis | null>((b, x) => (!b || x.d > b.d ? x : b), null);

/** Görüş hattındaki `feet` içinde düşmanlardan en uzak boş altıgen (ışınlanma girişiyle denetlenir). */
export const escapeHex = (state: BattleState, c: Combatant, feet: number): Offset | null => enUzak(kacisYerleri(state, c, feet))?.at ?? null;

/** Görev KATALOG-GUC (218+): varış altıgenini sahibi seçer: önce yön, sonra o yöndeki altıgen (öneri `escapeHex`'in yeri; seçmezse yerinde kalır). */
export function kacisSec(state: BattleState, c: Combatant, feet: number, name: string, rng: Rng): Offset | null {
  const l = kacisYerleri(state, c, feet);
  const oneri = enUzak(l);
  if (!oneri || !c.pos) return null;
  const pos = c.pos, id = (h: Offset) => `${h.col},${h.row}`;
  const yonler = YONLER.map((ad, i) => ({ ad, i, yer: l.filter((x) => yan(pos, x.at) === i) })).filter((y) => y.yer.length);
  const y = askChoice(rng, { actorId: c.id, label: `${name}, yön`, options: yonler.map((q) => ({ id: String(q.i), label: q.ad })), suggested: String(yan(pos, oneri.at)) });
  const secilen = yonler.find((q) => String(q.i) === y);
  if (!secilen) return null;
  const at = askChoice(rng, { actorId: c.id, label: `${name}, varış altıgeni`, options: secilen.yer.map((x) => ({ id: id(x.at), label: `${hexToFt(distance(pos, x.at), state)} ft: ${hexLabel(x.at)}` })),
    suggested: id((secilen.yer.includes(oneri) ? oneri : enUzak(secilen.yer) as Kacis).at) });
  return secilen.yer.find((x) => id(x.at) === at)?.at ?? null;
}
