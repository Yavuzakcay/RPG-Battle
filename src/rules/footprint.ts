/**
 * Görev A6: çok altıgenli boyut (ayak izi). Saf geometri; savaş motoru `BattleState.multiHex` açıkken kullanır
 * (harita/belgeler/COKLU-ALTIGEN.md). Şekiller sabit (döndürme yok), çapa altıgenine göre eksenel (axial) göreli konumlar.
 * Görev V2-HARITA B (PR-B2): boyut → altıgen sayısı `data/ayak-izi.json`'dan, altıgen genişliğine (ft) göre; şekil sayıdan:
 * - 1: tek altıgen (çapa).
 * - 3: üçgen: çapa + doğu (q+1) + güneydoğu-altı (r+1); çapa sol üst köşe.
 * - 7 / 19 / 37: çapa (orta) + 1 / 2 / 3 halka.
 * 5 ft ızgarada (v1): T/S/M 1, L 3, H 7, G 19 (eski sabit tabloyla aynı). 3 ft ızgarada: T 1, S/M 3, L 7, H 19, G 37.
 */
import data from '../../data/ayak-izi.json';
import { axialDistance, axialToOffset, distance, isInside, offsetToAxial, type Axial, type GridSize, type Offset } from './hex';
import { HEX_FEET_DEFAULT, linearHexesAt, type HexScaleSrc } from './hexScale';

export type FootprintSize = 'T' | 'S' | 'M' | 'L' | 'H' | 'G';

const ring = (radius: number): Axial[] => {
  const out: Axial[] = [];
  for (let q = -radius; q <= radius; q++) for (let r = Math.max(-radius, -q - radius); r <= Math.min(radius, -q + radius); r++) out.push({ q, r });
  return out;
};

const ORIGIN: Axial = { q: 0, r: 0 };
/** Altıgen sayısından şekil (ilki çapa). */
function shapeOfCount(n: number): readonly Axial[] {
  if (n === 1) return [ORIGIN];
  if (n === 3) return [ORIGIN, { q: 1, r: 0 }, { q: 0, r: 1 }];
  const radius = n === 7 ? 1 : n === 19 ? 2 : n === 37 ? 3 : -1;
  if (radius < 0) throw new Error(`Ayak izi: desteklenmeyen altıgen sayısı ${n}`);
  return [ORIGIN, ...ring(radius).filter((a) => a.q !== 0 || a.r !== 0)];
}

const SIZES: readonly FootprintSize[] = ['T', 'S', 'M', 'L', 'H', 'G'];
const TABLES = (data as { olcekler: Record<string, Record<FootprintSize, number>> }).olcekler;
const shapeCache = new Map<number, Record<FootprintSize, readonly Axial[]>>();

/** Altıgen genişliği `hexFeet` olan ızgarada boyuta göre şekiller (veride yoksa 5 ft tablosu). */
export function shapesFor(hexFeet: number = HEX_FEET_DEFAULT): Record<FootprintSize, readonly Axial[]> {
  let out = shapeCache.get(hexFeet);
  if (!out) {
    const t = TABLES[String(hexFeet)] ?? TABLES[String(HEX_FEET_DEFAULT)]!;
    out = Object.fromEntries(SIZES.map((k) => [k, shapeOfCount(t[k])])) as Record<FootprintSize, readonly Axial[]>;
    shapeCache.set(hexFeet, out);
  }
  return out;
}

/** Boyuta göre şekil (5 ft ızgara; çapaya göre eksenel ofsetler; ilki her zaman çapa). */
export const SHAPES: Record<FootprintSize, readonly Axial[]> = shapesFor(HEX_FEET_DEFAULT);

/** Kaç altıgen kaplar (5 ft ızgara; tek parametre: `.map(hexCount)` güvenli). */
export const hexCount = (size: FootprintSize): number => SHAPES[size].length;
/** Kaç altıgen kaplar, altıgen genişliği `hexFeet` olan ızgarada. */
export const hexCountAt = (size: FootprintSize, hexFeet: number): number => shapesFor(hexFeet)[size].length;
/** Bu boyut bu ızgarada birden çok altıgen kaplar mı (5 ft: L/H/G; 3 ft: S'den büyük ve S/M dahil). */
export const isMultiSize = (size: FootprintSize | undefined, hexFeet: number = HEX_FEET_DEFAULT): boolean => !!size && hexCountAt(size, hexFeet) > 1;

/** Çapası `anchor` olan yaratığın kapladığı altıgenler (ilki çapa). */
export function footprint(anchor: Offset, size: FootprintSize, hexFeet: number = HEX_FEET_DEFAULT): Offset[] {
  const a = offsetToAxial(anchor);
  return shapesFor(hexFeet)[size].map((d) => axialToOffset({ q: a.q + d.q, r: a.r + d.r }));
}

/** İki ayak izi arasındaki mesafe (altıgen): en yakın iki altıgen arası. Tek altıgenlilerde `distance` ile aynı. */
export function footprintDistance(a: readonly Offset[], b: readonly Offset[]): number {
  if (a.length === 1 && b.length === 1) return distance(a[0] as Offset, b[0] as Offset);
  let best = Infinity;
  for (const x of a) {
    const ax = offsetToAxial(x);
    for (const y of b) best = Math.min(best, axialDistance(ax, offsetToAxial(y)));
  }
  return best;
}

/** Görev YZ-HIZ: şekil sırası (1, 3, 7, 19, 37 altıgen); şekil altıgen sayısından tek (`shapeOfCount`). */
const shapeIndex = (hexFeet: number, size: FootprintSize | null): number => {
  if (!size) return 0;
  const n = shapesFor(hexFeet)[size].length;
  return n === 1 ? 0 : n === 3 ? 1 : n === 7 ? 2 : n === 19 ? 3 : 4;
};
const SHAPE_COUNTS = [1, 3, 7, 19, 37] as const;
/** Şekil çifti başına çapalar arası eksenel farkın (±128) sonucu; −1 = daha hesaplanmadı. */
const GAPS: Array<Int16Array | undefined> = [];
/**
 * Görev YZ-HIZ: `footprintDistance(footprint(a, sa), footprint(b, sb))` ile aynı sonuç (`null` boyut: tek altıgen), dizi kurmadan:
 * şekiller sabit olduğundan sonuç yalnız iki çapanın eksenel farkına bağlı ve fark başına bir kez hesaplanır (test `footprint.test.ts`).
 */
export function sizeGap(hexFeet: number, sa: FootprintSize | null, a: Offset, sb: FootprintSize | null, b: Offset): number {
  const i = shapeIndex(hexFeet, sa);
  const j = shapeIndex(hexFeet, sb);
  if (i === 0 && j === 0) return distance(a, b);
  const dq = b.col - a.col;
  const dr = b.row - (b.col - (b.col & 1)) / 2 - (a.row - (a.col - (a.col & 1)) / 2);
  const compute = (): number => {
    let best = Infinity;
    for (const x of shapeOfCount(SHAPE_COUNTS[i] as number)) for (const y of shapeOfCount(SHAPE_COUNTS[j] as number)) {
      const q = dq + y.q - x.q;
      const r = dr + y.r - x.r;
      best = Math.min(best, (Math.abs(q) + Math.abs(q + r) + Math.abs(r)) / 2);
    }
    return best;
  };
  if (dq < -128 || dq > 127 || dr < -128 || dr > 127) return compute();
  const t = (GAPS[i * 5 + j] ??= new Int16Array(65536).fill(-1));
  const k = (dq + 128) * 256 + dr + 128;
  let v = t[k] as number;
  if (v < 0) { v = compute(); t[k] = v; }
  return v;
}

/** Ayak izi bir noktaya ne kadar uzak (en yakın altıgeni). */
export const distanceToHex = (fp: readonly Offset[], h: Offset): number => footprintDistance(fp, [h]);

/** Ayak izi haritaya sığıyor mu ve her altıgeni `ok` mu. */
export function fits(anchor: Offset, size: FootprintSize, grid: GridSize, ok: (h: Offset) => boolean = () => true, hexFeet: number = HEX_FEET_DEFAULT): boolean {
  return footprint(anchor, size, hexFeet).every((h) => isInside(h, grid) && ok(h));
}

/**
 * Kuyruk K69 / Kuyruk 43: çok altıgen açıkken Gargantuan yalnız en az bu boyutta haritaya sığar (5 ft ızgarada 21×11; daha küçükte
 * Game Master seçicisi reddeder, motor Huge'a kırpar `multiHexMax`). Görev V2-HARITA B3 (kullanıcı kararı): aynı FİZİKSEL sınır
 * korunur: 3 ft ızgarada 35×18 (Gargantuan 37 altıgen).
 */
export const GARGANTUAN_MIN_5FT = { cols: 21, rows: 11 } as const;
export function gargantuanMinGrid(s: HexScaleSrc): GridSize {
  return { cols: Math.round(linearHexesAt(GARGANTUAN_MIN_5FT.cols, s)), rows: Math.round(linearHexesAt(GARGANTUAN_MIN_5FT.rows, s)) };
}
/** Harita (sütun × satır) Gargantuan'ın tam gövdesine yetecek kadar geniş mi. */
export function gargantuanFits(size: GridSize, s: HexScaleSrc): boolean {
  const m = gargantuanMinGrid(s);
  return size.cols >= m.cols && size.rows >= m.rows;
}
