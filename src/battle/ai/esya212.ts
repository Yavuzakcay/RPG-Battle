/**
 * Görev METIN-DUZELT PR G (212 eşya verisi; yalnız yapay zekâ kararı, saf): başkasını ışınlama (Konum Kaydır).
 * - `konumAdaylari`: düşmanı yanan, asitli… altıgene koyan adaylar; puanı değerlendirici kuru çalıştırmayla verir (`paket/index.ts`).
 * - `konumAdimi`: canı azalan yaratık, yanındaki tek düşmanı kendisinden en uzağa gönderir.
 */
import yz from '../../../data/yapay-zeka.json';
import { distance, hexKey, withinRange, type Offset } from '../../rules/hex';
import { ftToHex, hexToFt } from '../../rules/hexScale';
import { gap64 } from '../adjacency';
import { dugmeler, type Dugme } from '../paket/core';
import { surfaceRisk } from '../surfaces';
import type { BattleState, Combatant, Command } from '../types';

export const konumDugmesi = (d: Dugme) => d.prims.find((x) => x.p.tur === 'isinlan' && x.p.baskasi === true)?.p;
const cevre = (state: BattleState, f: Combatant, ft: number): Offset[] =>
  (state.map && f.pos ? withinRange(f.pos, ftToHex(ft, state), { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length }) : []);

/** Düşmanın gönderilebileceği en zararlı (en çok iki) yüzey altıgeni; zaten böyle bir yerde duran sayılmaz. */
export function konumAdaylari(state: BattleState, d: Dugme, f: Combatant): Offset[] {
  const p = konumDugmesi(d);
  if (!p || !f.pos || !state.map?.zones?.length || surfaceRisk(state, f.pos, false) > 0) return [];
  const yuzey = new Set(state.map.zones.flatMap((z) => (z.surface ? z.hexes.map(hexKey) : [])));
  return cevre(state, f, Number(p.mesafeFt)).filter((h) => yuzey.has(hexKey(h))).map((h) => ({ h, r: surfaceRisk(state, h, false) })).filter((x) => x.r > 0).sort((a, b) => b.r - a.r).slice(0, 2).map((x) => x.h);
}

export function konumAdimi(state: BattleState, a: Combatant, foes: () => Combatant[], ok: (c: Command) => boolean): Command | null {
  if (!a.paket || !a.pos || a.economy.action || a.hp > a.maxHp * yz.yz212.kovaCan) return null;
  const d = dugmeler(a.paket).find((x) => konumDugmesi(x));
  if (!d) return null;
  const yakin = foes().filter((f) => f.pos && hexToFt(gap64(state, a, f), state) <= 5);
  const f = yakin[0];
  if (yakin.length !== 1 || !f) return null;
  const me = a.pos;
  const uzak = cevre(state, f, Number(konumDugmesi(d)?.mesafeFt)).sort((x, y) => distance(y, me) - distance(x, me)).slice(0, 6);
  for (const to of uzak) { const c = { type: 'use_feature', actorId: a.id, feature: d.key, targetId: f.id, to } as Command; if (ok(c)) return c; }
  return null;
}
