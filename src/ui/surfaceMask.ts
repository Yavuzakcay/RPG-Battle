/**
 * Görev YUZEY-HEX-1: yüzey katmanının saf geometri ve maske hesapları (DOM yok; tuvale yazma `SpriteZone.tsx`'te).
 *
 * - `hexEdges`: altıgenin 6 kenarı ve her kenarın karşısındaki komşu (köşe sırasıyla eşli).
 * - `groundEdges`: zemin türleri için kenar sınıfları: `outer` (boş zemine bakan dış sınır: çizgi), `over` (komşu tür altta
 *   çizilir: bu tür onun üstüne yarım altıgen genişliğinde söner), `under` (komşu tür üstte: bu tür onun altına geçiş payı
 *   kadar düz uzanır, üstteki söndüğünde boşluk kalmaz).
 * - `blendRaster` / `featherRaster`: maske pikselleri (0–255). Geçiş, kenarın normali boyunca gürültülü doğrusal gradyan
 *   (her kenar kendi yönünde: 6 yöne döndürülmüş aynı profil); gürültü dünya koordinatından deterministik değer gürültüsü,
 *   iki komşu tür aynı noktada aynı gürültüyü görür. Gaz için dış sınırda içe/dışa yumuşak sönüm.
 * Maske yalnız alanlar değişince hesaplanır (bileşen imzayla önbellekler); kare başına hesap yok.
 */
import { neighbors, type Offset } from '../rules/hex';

export type Pt = [number, number];
export interface HexGeo {
  hexPoints: (h: Offset, scale?: number) => string;
  hexCenter: (h: Offset) => { x: number; y: number };
  hexW: number;
}
export interface HexEdge { a: Pt; b: Pt; n: Offset | null }
const keyOf = (h: Offset) => `${h.col},${h.row}`;

export const cornersOf = (pts: string): Pt[] => pts.trim().split(/\s+/).map((p) => p.split(',').map(Number) as Pt);

/** Altıgenin kenarları (köşe i → i+1) ve karşısındaki komşu (geometriyle eşlenir: kenarın orta noktasına göre yansıyan merkez). */
export function hexEdges(h: Offset, geo: HexGeo): HexEdge[] {
  const c = geo.hexCenter(h);
  const cs = cornersOf(geo.hexPoints(h, 1));
  const ns = neighbors(h).map((n) => ({ n, p: geo.hexCenter(n) }));
  return cs.map((a, i) => {
    const b = cs[(i + 1) % cs.length]!;
    const across = { x: a[0] + b[0] - c.x, y: a[1] + b[1] - c.y };
    let best: { n: Offset; d: number } | null = null;
    for (const q of ns) {
      const d = Math.hypot(q.p.x - across.x, q.p.y - across.y);
      if (!best || d < best.d) best = { n: q.n, d };
    }
    return { a, b, n: best && best.d <= geo.hexW * 0.3 ? best.n : null };
  });
}

export interface BlendEdge { a: Pt; b: Pt; own: Offset; nb: Offset; nbKind: string }
export interface KindEdges { outer: Array<[Pt, Pt]>; over: BlendEdge[]; under: BlendEdge[] }

/**
 * Zemin türlerinin kenar sınıfları. `owned`: tür → o türe ait altıgenler (sahiplik çözülmüş, bir altıgen tek türde);
 * `order`: çizim sırası (alttan üste). Aynı türün komşusu iç kenardır (aynı yüzey, çizgi ve geçiş yok).
 */
export function groundEdges(owned: ReadonlyMap<string, readonly Offset[]>, order: readonly string[], geo: HexGeo): Map<string, KindEdges> {
  const kindAt = new Map<string, string>();
  for (const [k, hs] of owned) for (const h of hs) kindAt.set(keyOf(h), k);
  const rank = new Map(order.map((k, i) => [k, i]));
  const out = new Map<string, KindEdges>();
  for (const [k, hs] of owned) {
    const e: KindEdges = { outer: [], over: [], under: [] };
    for (const h of hs) {
      for (const { a, b, n } of hexEdges(h, geo)) {
        const nk = n ? kindAt.get(keyOf(n)) : undefined;
        if (nk === k) continue;
        if (!n || nk === undefined) { e.outer.push([a, b]); continue; }
        ((rank.get(nk) ?? 0) < (rank.get(k) ?? 0) ? e.over : e.under).push({ a, b, own: h, nb: n, nbKind: nk });
      }
    }
    out.set(k, e);
  }
  return out;
}

/** Maske rasterı: dünya dikdörtgeni (x, y, w, h) ve tuval pikselleri (cw × ch), piksel başına opaklık 0–255. */
export interface MaskRaster { x: number; y: number; w: number; h: number; cw: number; ch: number; data: Uint8ClampedArray }

/** Deterministik değer gürültüsü [-1, 1] (ızgara adımı `step`, yumuşak ara değerleme). */
export function valueNoise(x: number, y: number, step: number): number {
  const gx = x / step, gy = y / step;
  const x0 = Math.floor(gx), y0 = Math.floor(gy);
  const fx = gx - x0, fy = gy - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const h = (i: number, j: number) => {
    let v = Math.imul(i, 374761393) ^ Math.imul(j, 668265263);
    v = Math.imul(v ^ (v >>> 13), 1274126177);
    return (((v ^ (v >>> 16)) >>> 0) / 4294967295) * 2 - 1;
  };
  const a = h(x0, y0) + (h(x0 + 1, y0) - h(x0, y0)) * sx;
  const b = h(x0, y0 + 1) + (h(x0 + 1, y0 + 1) - h(x0, y0 + 1)) * sx;
  return a + (b - a) * sy;
}

/** Kenar doğrusu için hızlı uzaklık işlevi (`toward` tarafı artı); sıcak döngüde dizi/nesne oluşturmaz. */
function lineOf(a: Pt, b: Pt, toward: { x: number; y: number }): (x: number, y: number) => number {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const s = ((toward.x - a[0]) * dy - (toward.y - a[1]) * dx) >= 0 ? 1 : -1;
  const kx = (dy / len) * s, ky = (-dx / len) * s, k0 = (-a[0] * dy + a[1] * dx) / len * s;
  return (x, y) => x * kx + y * ky + k0;
}

/**
 * Bölge altıgenlerini tuvale tarar. `perHex(h)` altıgen başına bir kez çağrılır ve piksel işlevi döner (0–1); piksel
 * merkezleri tarama satırında altıgenin x aralığından (dışbükey çokgen: kenar kesişimleri), içerme testi ve piksel başına
 * nesne yok. Altıgenler örtüşmez; ortak sınırdaki piksel ilk altıgende hesaplanır.
 */
function rasterize(region: readonly Offset[], geo: HexGeo, scale: number, perHex: (h: Offset) => (x: number, y: number) => number): MaskRaster | null {
  if (!region.length) return null;
  const polys = region.map((h) => ({ h, cs: cornersOf(geo.hexPoints(h, 1)) }));
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const { cs } of polys) for (const [x, y] of cs) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const cw = Math.max(1, Math.ceil((x1 - x0) * scale)), ch = Math.max(1, Math.ceil((y1 - y0) * scale));
  const data = new Uint8ClampedArray(cw * ch);
  const seen = new Uint8Array(cw * ch);
  for (const { h, cs } of polys) {
    const f = perHex(h);
    let by0 = Infinity, by1 = -Infinity;
    for (const [, y] of cs) { by0 = Math.min(by0, y); by1 = Math.max(by1, y); }
    const j0 = Math.max(0, Math.floor((by0 - y0) * scale)), j1 = Math.min(ch - 1, Math.ceil((by1 - y0) * scale));
    for (let j = j0; j <= j1; j++) {
      const y = y0 + (j + 0.5) / scale;
      // Tarama satırının çokgenle kesiştiği x aralığı.
      let xa = Infinity, xb = -Infinity;
      for (let e = 0; e < cs.length; e++) {
        const a = cs[e]!, b = cs[(e + 1) % cs.length]!;
        if ((a[1] <= y && b[1] >= y) || (b[1] <= y && a[1] >= y)) {
          if (a[1] === b[1]) { xa = Math.min(xa, a[0], b[0]); xb = Math.max(xb, a[0], b[0]); continue; }
          const x = a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]);
          xa = Math.min(xa, x); xb = Math.max(xb, x);
        }
      }
      if (xa > xb) continue;
      const i0 = Math.max(0, Math.ceil((xa - x0) * scale - 0.5)), i1 = Math.min(cw - 1, Math.floor((xb - x0) * scale - 0.5));
      for (let i = i0; i <= i1; i++) {
        const idx = j * cw + i;
        if (seen[idx]) continue;
        seen[idx] = 1;
        const v = f(x0 + (i + 0.5) / scale, y);
        data[idx] = v <= 0 ? 0 : v >= 1 ? 255 : Math.round(v * 255);
      }
    }
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, cw, ch, data };
}

export interface BlendOpts { band: number; noise: number; noiseStep: number; scale: number }
/** Ayarlardan (altıgen eninin katları) dünya pikseline. */
export const blendOpts = (geo: HexGeo, g: { genislik: number; gurultu: number; gurultuAdim: number; maskeOlcek: number }): BlendOpts =>
  ({ band: g.genislik * geo.hexW, noise: g.gurultu * geo.hexW, noiseStep: g.gurultuAdim * geo.hexW, scale: g.maskeOlcek });

/**
 * Tür sınırı geçiş maskesi (null: türün başka zemin türüne komşusu yok, maske gerekmez). Kendi altıgeninde 1; üstüne
 * söndüğü (`over`) kenarda t = kenardan bu türe doğru işaretli uzaklık + gürültü, opaklık 0,5 + t / bant (sınırda 0,5,
 * bandın iki ucunda 0 ve 1). Altına geçtiği (`under`) komşuda, üstteki türün sönme payı (bant/2 + gürültü) kadar düz uzanır.
 */
export function blendRaster(own: readonly Offset[], edges: KindEdges, geo: HexGeo, o: BlendOpts): MaskRaster | null {
  if (!edges.over.length && !edges.under.length) return null;
  const ownSet = new Set(own.map(keyOf));
  const region = [...own];
  const seen = new Set(ownSet);
  for (const e of [...edges.over, ...edges.under]) if (!seen.has(keyOf(e.nb))) { seen.add(keyOf(e.nb)); region.push(e.nb); }
  const ln = (e: BlendEdge, toward: Offset) => lineOf(e.a, e.b, geo.hexCenter(toward));
  const overByOwn = new Map<string, Array<(x: number, y: number) => number>>(), overByNb = new Map<string, Array<(x: number, y: number) => number>>(), underByNb = new Map<string, Array<(x: number, y: number) => number>>();
  const push = (m: Map<string, Array<(x: number, y: number) => number>>, k: string, f: (x: number, y: number) => number) => (m.get(k) ?? m.set(k, []).get(k)!).push(f);
  // Uzaklık işlevleri: kendi altıgeninde bu türe doğru artı; komşuda komşunun içine doğru artı.
  for (const e of edges.over) { push(overByOwn, keyOf(e.own), ln(e, e.own)); push(overByNb, keyOf(e.nb), ln(e, e.nb)); }
  for (const e of edges.under) push(underByNb, keyOf(e.nb), ln(e, e.nb));
  const reach = o.band / 2 + o.noise + 2;
  // Gürültü yalnız bandın içindeki piksellerde hesaplanır (uzaklık bant + gürültü payının dışındaysa sonuç gürültüsüz belli).
  const half = o.band / 2 + o.noise;
  const nz = (x: number, y: number) => valueNoise(x, y, o.noiseStep) * o.noise;
  return rasterize(region, geo, o.scale, (h) => {
    const k = keyOf(h);
    if (ownSet.has(k)) {
      const fs = overByOwn.get(k);
      if (!fs) return () => 1;
      return (x, y) => {
        let a = 1;
        for (const f of fs) { const d = f(x, y); if (d < half) a = Math.min(a, 0.5 + (d + nz(x, y)) / o.band); }
        return a;
      };
    }
    const us = underByNb.get(k) ?? [], os = overByNb.get(k) ?? [];
    return (x, y) => {
      for (const f of us) if (f(x, y) <= reach) return 1;
      let a = 0;
      for (const f of os) { const d = f(x, y); if (d < half) a = Math.max(a, 0.5 + (-d + nz(x, y)) / o.band); }
      return a;
    };
  });
}

/**
 * Gaz tabanı: dış sınırda yumuşak (organik) kenar. Kendi altıgeninde t = sınırdan içe uzaklık; opaklık
 * (t + gürültü + dış) / (iç + dış): sınırın `outer` dışında 0, `inner` içinde 1. Dış sınırın karşısındaki altıgenlere taşar.
 */
export function featherRaster(own: readonly Offset[], outer: ReadonlyArray<{ a: Pt; b: Pt; own: Offset; nb: Offset | null }>, geo: HexGeo, o: { inner: number; outer: number; noise: number; noiseStep: number; scale: number }): MaskRaster | null {
  const ownSet = new Set(own.map(keyOf));
  const region = [...own];
  const seen = new Set(ownSet);
  const byOwn = new Map<string, Array<(x: number, y: number) => number>>(), byNb = new Map<string, Array<(x: number, y: number) => number>>();
  for (const e of outer) {
    (byOwn.get(keyOf(e.own)) ?? byOwn.set(keyOf(e.own), []).get(keyOf(e.own))!).push(lineOf(e.a, e.b, geo.hexCenter(e.own)));
    if (e.nb) {
      const nk = keyOf(e.nb);
      (byNb.get(nk) ?? byNb.set(nk, []).get(nk)!).push(lineOf(e.a, e.b, geo.hexCenter(e.nb)));
      if (!seen.has(nk)) { seen.add(nk); region.push(e.nb); }
    }
  }
  const span = o.inner + o.outer;
  const far = o.inner + o.noise;
  const nz = (x: number, y: number) => valueNoise(x, y, o.noiseStep) * o.noise;
  return rasterize(region, geo, o.scale, (h) => {
    const k = keyOf(h);
    if (ownSet.has(k)) {
      const fs = byOwn.get(k);
      if (!fs) return () => 1;
      return (x, y) => {
        let a = 1;
        for (const f of fs) { const d = f(x, y); if (d < far) a = Math.min(a, (d + nz(x, y) + o.outer) / span); }
        return a;
      };
    }
    const fs = byNb.get(k) ?? [];
    return (x, y) => {
      let a = 0;
      for (const f of fs) { const d = f(x, y); if (d < o.outer + o.noise) a = Math.max(a, (-d + nz(x, y) + o.outer) / span); }
      return a;
    };
  });
}
