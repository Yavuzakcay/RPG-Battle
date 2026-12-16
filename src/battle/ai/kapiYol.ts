/**
 * Görev V2-KILIT PR A (kural sürümü 148): yolu kesen kapının saf yardımcıları (yapay zekâ). Komut değil: yol karşılaştırması
 * için kapının açık sayıldığı durum kopyası. Karar `ai.ts` `doorPathCommand`.
 */
import type { BattleState, MapObject } from '../types';
import { OBJECTS } from '../objectData';

/** Kapalı ya da kilitli, taşınmayan, yıkılmamış, gizli olmayan kapılar (`door` işaretli nesneler: kapı, kale kapısı). */
export function closedDoors(state: BattleState): MapObject[] {
  return (state.map?.objects ?? []).filter((o) => OBJECTS[o.kind]?.door && o.state !== 'open' && !o.carriedBy && (o.hp ?? 1) > 0 && !(o.gizli && !o.found));
}

const OPEN = new WeakMap<BattleState, Map<string, BattleState>>();
/** Bu kapılar açık sayılan durum kopyası (durum başına önbellekli; aynı kopya yol alanı önbelleğini de paylaşır). */
export function doorsOpen(state: BattleState, ids: readonly string[]): BattleState {
  if (!state.map) return state;
  let m = OPEN.get(state);
  if (!m) { m = new Map(); OPEN.set(state, m); }
  const k = [...ids].sort().join('|');
  let s = m.get(k);
  if (!s) {
    const set = new Set(ids);
    s = { ...state, map: { ...state.map, objects: (state.map.objects ?? []).map((o) => (set.has(o.id) ? { ...o, state: 'open' as const } : o)) } };
    m.set(k, s);
  }
  return s;
}
