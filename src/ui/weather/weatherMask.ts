/**
 * Görev HAVA-H3-EK (yalnız görsel): hava katmanı tavan altındaki altıgenlerde çizilmez; mekaniğin muafiyetiyle aynı kural
 * (`battle/hava.ts` `havaKapali`). Açık altıgenler beyaz bir SVG maskesi (CSS `mask-image`, dünya koordinatları). Hiç kapalı
 * altıgen yoksa maske yok (`null`), hepsi kapalıysa katman hiç çizilmez (`'none'`).
 */
import { havaKapali } from '../../battle/hava';
import type { BattleState } from '../../battle/types';
import { allHexes, gridOf, hexPoints, worldOf } from '../mapView';

export function weatherMask(state: Pick<BattleState, 'map' | 'kuralSurumu'>): string | 'none' | null {
  if (!state.map?.weather) return null;
  const hexes = allHexes(gridOf(state));
  const open = hexes.filter((h) => !havaKapali(state, h));
  if (open.length === hexes.length) return null;
  if (!open.length) return 'none';
  const w = worldOf(gridOf(state));
  // İnce kontur komşu altıgenler arasında dikiş bırakmaz.
  const polys = open.map((h) => `<polygon points="${hexPoints(h)}"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.w.toFixed(1)} ${w.h.toFixed(1)}" preserveAspectRatio="none">`
    + `<g fill="#fff" stroke="#fff" stroke-width="1.5">${polys}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
