/**
 * Görev MALEK-CAGIRMA (kural sürümü 184+): süzülen bossun turu.
 * - `suzulme.ucusFt`: kendi turunun başında uçuş etkisi (yürüme hızında, en çok `ucusFt` yükseklik) eklenir; turun sonunda, harita
 *   etkilerinden önce kalkar ve boss süzülme yüksekliğine (`ft`) hasarsız iner. İneceği hücre doluysa yanındaki boş altıgene.
 * - `suzulmeYasak`: yapay zekânın turunu bitirmeyeceği yer (lav, uçurum, yarık, asit; partinin yürüyerek ulaşamadığı ada).
 *   Yalnız yapay zekâ okur (`ai.ts`); oyuncu ve Game Master komutu serbest.
 */
import { neighbors, type Offset } from '../rules/hex';
import { isIncapacitated } from '../rules/conditions';
import { bodyAt } from './body';
import { bandOf } from './cells';
import { landingSpot } from './fall';
import { fissureDepthAt } from './altitude';
import { occupantAt, terrainAt } from './movement';
import { homeSide } from './allegiance';
import { zoneSpecOf } from './zones';
import { bossSuzulur, KANAT_ID } from './suzulmeCore';
import { registerTurnStart } from './turnHooks';
import type { BattleEvent, BattleState, Combatant } from './types';

/** Tur başı: uçabilen süzülen bossun uçuş etkisi (yalnız bu tur). */
export function suzulmeTurBasi(state: BattleState, id: string): BattleEvent[] {
  const c = state.combatants[id];
  const ft = c?.bossProfil?.suzulme?.ucusFt;
  if (!c || !ft || c.hp <= 0 || !c.pos || isIncapacitated(c.conditions) || c.effects?.some((e) => e.id === KANAT_ID)) return [];
  return [{ type: 'effect_added', targetId: id, effect: { id: KANAT_ID, name: 'Süzülme (uçuş)', sourceId: id, until: state.round, fly: c.speed, flyCapFt: ft, icon: '🪶' } }];
}
registerTurnStart((s, id) => suzulmeTurBasi(s, id));

/** Tur sonu: uçuş etkisi kalkar, boss süzülme yüksekliğine iner (hasarsız). */
export function suzulmeTurSonu(state: BattleState, id: string): BattleEvent[] {
  const c = state.combatants[id];
  const s = c?.bossProfil?.suzulme;
  if (!c || !s || !c.effects?.some((e) => e.id === KANAT_ID)) return [];
  const out: BattleEvent[] = [{ type: 'effect_ended', targetId: id, effectId: KANAT_ID, name: 'Süzülme (uçuş)', reason: 'turn' }];
  if (!c.pos || (c.altitudeFt ?? 0) <= s.ft) return out;
  const at = c.pos;
  const bos = (ft: number) => bodyAt(state, c, at).every((h) => !occupantAt(state, h, id, bandOf(c, ft)));
  const to = bos(s.ft) ? s.ft : bos(0) && terrainAt(state, at).movement !== 'blocked' ? 0 : null;
  out.push({ type: 'altitude_changed', targetId: id, altitudeFt: to ?? s.ft, label: 'süzülme yüksekliğine indi', byId: id, gentle: false });
  if (to === null) {
    const yan = landingSpot(state, c, at, s.ft);
    if (yan.col !== at.col || yan.row !== at.row) out.push({ type: 'map_effect', rule: 'fall', targetId: id, text: 'altındaki hücre dolu, yanına indi', moveTo: yan });
  }
  return out;
}

const anahtar = (h: Offset) => `${h.col},${h.row}`;
/** Süzülenin üstünde durmaması gereken altıgen: lav, uçurum, coşkun nehir, kayalık çukur, açık yarık, düşman asit alanı. */
function kotuZemin(state: BattleState, c: Combatant, h: Offset): boolean {
  const t = terrainAt(state, h);
  if (t.movement === 'deadly' || t.flyersPass || t.rule === 'pitFall' || fissureDepthAt(state, h) > 0) return true;
  return (state.map?.zones ?? []).some((z) => {
    if (z.casterId === c.id || !z.hexes.some((x) => x.col === h.col && x.row === h.row)) return false;
    const d = zoneSpecOf(z)?.damageType;
    return d === 'acid' && !c.immunities.includes('acid');
  });
}

/** Karşı tarafın yürüyerek ulaşabildiği altıgenler (yaratıklar, kapılar ve yükseklik farkı sayılmaz); harita ve yerler aynıyken bir kez. */
const ERISIM = new WeakMap<object, Map<string, Set<string>>>();
function partiErisimi(state: BattleState, c: Combatant): Set<string> {
  const map = state.map as NonNullable<BattleState['map']>;
  const karsi = Object.values(state.combatants).filter((o) => homeSide(o) !== homeSide(c) && o.pos && o.hp > 0 && !o.civilian);
  const k = karsi.map((o) => anahtar(o.pos as Offset)).sort().join(';');
  let m = ERISIM.get(map);
  if (!m) { m = new Map(); ERISIM.set(map, m); }
  const hit = m.get(k);
  if (hit) return hit;
  const size = { cols: map.tiles[0]?.length ?? 0, rows: map.tiles.length };
  const kapi = new Set((map.objects ?? []).filter((o) => o.kind === 'door' || o.kind === 'gate').map((o) => anahtar(o.at)));
  const gor = new Set<string>(karsi.map((o) => anahtar(o.pos as Offset)));
  const sira: Offset[] = karsi.map((o) => o.pos as Offset);
  for (let h = sira.pop(); h; h = sira.pop()) {
    for (const n of neighbors(h, size)) {
      const nk = anahtar(n);
      if (gor.has(nk)) continue;
      const t = terrainAt(state, n);
      if ((t.movement === 'blocked' && !kapi.has(nk) && t.char !== 'O') || t.movement === 'deadly') continue;
      gor.add(nk);
      sira.push(n);
    }
  }
  m.set(k, gor);
  return gor;
}

/** Yapay zekâ: süzülen boss `h`de turunu bitirmemeli mi (kötü zemin; ya da şimdi partinin ulaştığı yerdeyken ulaşamadığı yer). */
export function suzulmeYasak(state: BattleState, c: Combatant, h: Offset): boolean {
  if (!bossSuzulur(c) || !state.map) return false;
  if (bodyAt(state, c, h).some((b) => kotuZemin(state, c, b))) return true;
  const e = partiErisimi(state, c);
  return e.size > 0 && !!c.pos && e.has(anahtar(c.pos)) && !e.has(anahtar(h));
}
/** Boss şu an kötü zeminin üstünde mi (itilmiş, çekilmiş): tur bitmeden çıkmalı. */
export const suzulmeKotuYerde = (state: BattleState, c: Combatant): boolean =>
  bossSuzulur(c) && !!c.pos && !!state.map && bodyAt(state, c, c.pos).some((b) => kotuZemin(state, c, b));
