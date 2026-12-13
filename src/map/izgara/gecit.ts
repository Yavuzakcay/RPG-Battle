/**
 * Görev V2-HARITA-MEKANIK: oynanır haritanın geçit denetimi (saf; derleme betiği ve test). Çok altıgenli gövde (3 ft'te Medium 3,
 * Large 7 altıgen) partinin başlangıcından nereye yürüyebiliyor: kapalı kapı (`O`) geçilir sayılır, 2+ seviye farkı rampasız
 * geçilmez. Sorun yalnız v1'de yürünebilen bir bağın v2'de Medium gövdeyle kopması (kullanıcı kararı: ana yollar ≥ 2 altıgen).
 */
import { footprint, type FootprintSize } from '../../rules/footprint';
import { neighbors, type Offset } from '../../rules/hex';
import type { RawMap } from '../maps';
import { isStandable, terrainOf } from '../terrain';

export interface GecitRaporu { tek: number; medium: number; large: number; ulasilan: Set<string>; sorunlar: string[] }
const key = (o: Offset): string => `${o.col},${o.row}`;

/** Başlangıç bölgesinin altıgenleri (1 tabanlı; liste yoksa sütun aralığının ayakta durulur altıgenleri). */
const bolge = (m: RawMap, yan: 'players' | 'enemies'): readonly (readonly number[])[] => {
  const z = m.startZones[yan];
  if (z.hexes?.length) return z.hexes;
  return m.tiles.flatMap((s, r) => [...s].flatMap((ch, c) => (c + 1 >= z.colRange[0]! && c + 1 <= z.colRange[1]! && isStandable(terrainOf(ch)) ? [[c + 1, r + 1]] : [])));
};

/** Partinin başlangıcından yürüyerek kaplanabilen altıgenler. */
export function ulasilan(m: RawMap, size: FootprintSize, baslangic?: readonly Offset[]): Set<string> {
  const grid = { cols: m.tiles[0]!.length, rows: m.tiles.length };
  const ramp = new Set((m.ramps ?? []).map(([c, r]) => `${c - 1},${r - 1}`));
  const acik = (o: Offset): boolean => { const ch = m.tiles[o.row]?.[o.col]; return ch !== undefined && (ch === 'O' || isStandable(terrainOf(ch))); };
  const h = (o: Offset): number => m.heights?.[o.row]?.[o.col] ?? 0;
  const govde = (o: Offset): Offset[] => footprint(o, size, m.hexFeet);
  const sigar = (o: Offset): boolean => govde(o).every(acik);
  const bas = baslangic ?? bolge(m, 'players').map(([c, r]) => ({ col: c! - 1, row: r! - 1 }));
  const sira = bas.filter(sigar), gor = new Set(sira.map(key)), out = new Set<string>();
  for (let i = 0; i < sira.length; i++) {
    const o = sira[i] as Offset;
    for (const b of govde(o)) out.add(key(b));
    for (const n of neighbors(o, grid)) {
      if (gor.has(key(n)) || !sigar(n) || (Math.abs(h(n) - h(o)) > 1 && !ramp.has(key(n)) && !ramp.has(key(o)))) continue;
      gor.add(key(n));
      sira.push(n);
    }
  }
  return out;
}

export function gecitRaporu(m: RawMap): GecitRaporu {
  const acik = m.tiles.reduce((t, s) => t + [...s].filter((ch) => isStandable(terrainOf(ch))).length, 0);
  const tek = ulasilan(m, 'T'), medium = ulasilan(m, 'M'), large = ulasilan(m, 'L');
  const yuzde = (s: Set<string>): number => Math.round((100 * s.size) / acik);
  const sorunlar: string[] = [];
  const hedef = (ad: string, hexes: readonly (readonly number[])[]): void => {
    const ks = hexes.map(([c, r]) => `${c! - 1},${r! - 1}`);
    if (!ks.length || !ks.some((k) => tek.has(k))) return;
    const n = ks.filter((k) => medium.has(k)).length;
    if (n * 2 < ks.length) sorunlar.push(`Medium gövde ${ad} altıgenlerinin ${n}/${ks.length} kadarına ulaşıyor (geçit dar)`);
  };
  hedef('düşman başlangıcı', bolge(m, 'enemies'));
  for (const [i, g] of (m.goals?.list ?? []).entries()) if (g.hexes?.length) hedef(`hedef ${i + 1}`, g.hexes);
  return { tek: yuzde(tek), medium: yuzde(medium), large: yuzde(large), ulasilan: medium, sorunlar };
}
