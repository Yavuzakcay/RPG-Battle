/**
 * Görev YUZEY-ASIT (yalnız görünüm): bitişik altıgenleri TEK göl olan yüzey. Birleşimin yalnız dış sınırı alınır, boydan
 * boya yumuşatılır (köşeler yuvarlanır, girintiler dolar, iki altıgenin beli incelmez) ve dünya koordinatından deterministik
 * gürültüyle dalgalanır. Göl büyüyünce, küçülünce ya da bölününce aynı işlev yeni altıgenlerden yeniden hesaplar.
 */
import type { Offset } from '../rules/hex';
import { hexEdges, type Pt } from './surfaceMask';

type Geo = Parameters<typeof hexEdges>[1] & { hexW: number };
interface Seg { a: Pt; b: Pt }

/** Boyutlar altıgen eninin katı. */
export interface LakeShapeOpts { yumusat: number; dalga: number; cizgi: readonly number[] }

/** Dış sınır kenarları (komşusu kümede olmayanlar). */
export function lakeEdges(hexes: readonly Offset[], geo: Geo): Seg[] {
  const keys = new Set(hexes.map((h) => `${h.col},${h.row}`));
  return hexes.flatMap((h) => hexEdges(h, geo).filter((e) => !e.n || !keys.has(`${e.n.col},${e.n.row}`)).map((e) => ({ a: e.a, b: e.b })));
}

/** Kenarları uç uca dizer: her halka (dış sınır ya da iç boşluk) ayrı liste. */
export function lakeLoops(edges: readonly Seg[], hexW: number): Seg[][] {
  const left = [...edges];
  const loops: Seg[][] = [];
  while (left.length) {
    const loop = [left.shift()!];
    for (;;) {
      const end = loop[loop.length - 1]!.b;
      const i = left.findIndex((s) => Math.hypot(s.a[0] - end[0], s.a[1] - end[1]) < hexW * 0.05);
      if (i < 0) break;
      loop.push(...left.splice(i, 1));
    }
    loops.push(loop);
  }
  return loops;
}

const hash = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Yumuşak değer gürültüsü (−1..1), dünya koordinatlı: aynı nokta her çizimde aynı. */
function noise(x: number, y: number, cell: number): number {
  const gx = x / cell, gy = y / cell, x0 = Math.floor(gx), y0 = Math.floor(gy);
  const s = (t: number) => t * t * (3 - 2 * t);
  const tx = s(gx - x0), ty = s(gy - y0);
  const top = hash(x0, y0) * (1 - tx) + hash(x0 + 1, y0) * tx;
  const bottom = hash(x0, y0 + 1) * (1 - tx) + hash(x0 + 1, y0 + 1) * tx;
  return (top * (1 - ty) + bottom * ty) * 2 - 1;
}

/** Halkayı eşit aralıklarla örnekler. */
function resample(loop: readonly Seg[], step: number): Pt[] {
  return loop.flatMap((s) => {
    const n = Math.max(1, Math.round(Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) / step));
    return Array.from({ length: n }, (_, k): Pt => [s.a[0] + ((s.b[0] - s.a[0]) * k) / n, s.a[1] + ((s.b[1] - s.a[1]) * k) / n]);
  });
}
/** Dairesel Gauss yumuşatma. */
function smooth(p: readonly Pt[], sigma: number): Pt[] {
  const r = Math.ceil(sigma * 2.5), n = p.length;
  const w = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigma * sigma)));
  const sum = w.reduce((a, b) => a + b, 0);
  return p.map((_, i) => {
    let x = 0, y = 0;
    for (let k = -r; k <= r; k++) { const q = p[(((i + k) % n) + n) % n]!; x += q[0] * w[k + r]!; y += q[1] * w[k + r]!; }
    return [x / sum, y / sum];
  });
}
const d = (p: readonly Pt[]) => `M${p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')}Z`;

/**
 * Gölün şekli: `rings` kıyı noktaları; `d` sıvının kapalı yolu (iç boşluk ters yönlü, `nonzero` dolguda boş kalır); `line`
 * kıyının içindeki değişken kalınlıklı parlak çizgi (kıyı + içeri kaydırılmış kopyası; `evenodd` dolgu).
 */
export function lakeShape(hexes: readonly Offset[], geo: Geo, o: LakeShapeOpts): { rings: Pt[][]; d: string; line: string } {
  const W = geo.hexW, step = W * 0.04;
  const out = lakeLoops(lakeEdges(hexes, geo), W).map((loop) => {
    const base = smooth(resample(loop, step), (o.yumusat * W) / step);
    const n = base.length;
    // İçe bakan normal: kenarlar saat yönünde (ekran koordinatı), teğetin +90° dönüşü sıvıya bakar.
    const normal = base.map((_, i): Pt => {
      const a = base[(i + n - 1) % n]!, b = base[(i + 1) % n]!;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    });
    const shift = (p: Pt, m: Pt, k: number): Pt => [p[0] + m[0] * k, p[1] + m[1] * k];
    const ring = base.map((p, i) => shift(p, normal[i]!, o.dalga * W * (noise(p[0], p[1], W * 0.3) * 0.75 + noise(p[0], p[1], W * 0.13) * 0.25)));
    const inner = ring.map((p, i) => shift(p, normal[i]!, W * (o.cizgi[0]! + ((o.cizgi[1]! - o.cizgi[0]!) * (noise(p[0] + 97, p[1] + 41, W * 0.22) + 1)) / 2)));
    return { ring, inner };
  });
  return { rings: out.map((x) => x.ring), d: out.map((x) => d(x.ring)).join(''), line: out.map((x) => d(x.ring) + d(x.inner)).join('') };
}

export interface LakeBubble { x: number; y: number; r: number }
/** Seyrek kabarcıklar: altıgen başına en çok iki; yer ve boy altıgen koordinatından sabit (her çizimde aynı). */
export function lakeBubbles(hexes: readonly Offset[], geo: Geo): LakeBubble[] {
  const W = geo.hexW;
  return hexes.flatMap((h) => {
    const r = (k: number) => hash(h.col * 3.7 + k, h.row * 5.3 + k * 2.1);
    const c = geo.hexCenter(h);
    const n = r(0) < 0.35 ? 0 : r(0) < 0.8 ? 1 : 2;
    return Array.from({ length: n }, (_, i) => ({ x: c.x + (r(3 * i + 1) - 0.5) * W * 0.5, y: c.y + (r(3 * i + 2) - 0.5) * W * 0.45, r: W * (0.03 + r(3 * i + 3) * 0.045) }));
  });
}
