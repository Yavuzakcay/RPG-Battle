/**
 * EFEKT-KESIM-1c (yalnız görünüm): serbest şekilli alan alevi (Fire Storm). Altıgen başına alev yok: şeklin altında yumuşak kenarlı kor
 * parıltısı, üstünde altıgenlerin yaklaşık üçte birinden çıkan, 2–3 altıgen genişliğinde örtüşen alevler. Yer, boy, ayna ve gecikme
 * altıgenden hash ile gelir (aynı seçim hep aynı görünür). Alevin görünen gövdesi şeklin dışına en çok `tasma` altıgen eni taşar.
 * Saf modül; ayar `data/efekt-baglama.json` `buyu.<ad>.dose.alev`.
 */
import type { Offset } from '../../rules/hex';

export interface FlameSpec {
  /** Alev sayısı / altıgen sayısı ve üst sınır (her alev ayrı animasyon). */
  oran: number; enCok: number;
  /** Alev gövdesinin eni (altıgen eni katı): en az, en çok. */
  en: [number, number];
  /** Taşma sınırına sığmayan ince şekilde inilebilecek en küçük en. */
  enAz: number;
  /** Konum kayması ve şekil dışına taşma sınırı (altıgen eni katı), en büyük başlangıç gecikmesi (ms). */
  kayma: number; tasma: number; gecikmeMs: number;
  /** Sprite'ın görünen gövdesi: karenin on yatay bandında [sol, sağ] (kare oranı); boş bant `null`. */
  siluet: Array<[number, number] | null>;
  /** Hareketi azaltta kullanılacak kareler (0 tabanlı; hash seçer). */
  sabit: number[];
}
/** `x`, `y`: gövde merkezinin `at` merkezinden kayması; `size`: sprite karesinin eni (hepsi altıgen eni katı). Sıra önceliktir (bütçe sondan keser). */
export interface Flame { at: Offset; x: number; y: number; size: number; flip: boolean; delay: number; still: number }

const H = Math.sqrt(3) / 2;
type P = { x: number; y: number };
const center = (h: Offset): P => ({ x: h.col * 0.75, y: (h.row + (h.col & 1 ? 0.5 : 0)) * H });
/** 0..1, altıgen ve tuzdan. */
export function hash01(h: Offset, salt: number): number {
  let n = Math.imul(h.col + 101, 73856093) ^ Math.imul(h.row + 57, 19349663) ^ Math.imul(salt + 1, 83492791);
  n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
/** Noktanın altıgene uzaklığı (altıgen eni katı; içeride ≤ 0). Düz tepeli altıgen, iç yarıçap √3/4. */
function hexGap(p: P, c: P): number {
  const r = H / 2; let x = Math.abs(p.x - c.x); let y = Math.abs(p.y - c.y);
  const k = 2 * Math.min(-H * x + 0.5 * y, 0);
  x += k * H; y -= k * 0.5;
  const q = r / Math.sqrt(3);
  x -= Math.min(q, Math.max(-q, x)); y -= r;
  return Math.hypot(x, y) * Math.sign(y);
}

/** Gövdenin kare içindeki merkezi ve eni (silüetten). */
function bodyOf(sil: FlameSpec['siluet']) {
  const rows = sil.flatMap((b, i) => (b ? [{ l: b[0], r: b[1], t: i / sil.length, b: (i + 1) / sil.length }] : []));
  const l = Math.min(...rows.map((q) => q.l)); const r = Math.max(...rows.map((q) => q.r));
  const t = rows[0]!.t; const b = rows.at(-1)!.b;
  return { rows, cx: (l + r) / 2, cy: (t + b) / 2, w: r - l };
}
/** Alev gövdesinin (aynalıysa ters) şeklin dışına en büyük taşması. */
export function flameOverflow(f: Pick<Flame, 'at' | 'x' | 'y' | 'size' | 'flip'>, hexes: Offset[], sil: FlameSpec['siluet']): number {
  const B = bodyOf(sil); const c = center(f.at); const cs = hexes.map(center);
  let worst = -1;
  for (const q of B.rows) for (const u of [q.l, q.r]) {
    const p = { x: c.x + f.x + (u - B.cx) * f.size * (f.flip ? -1 : 1), y: c.y + f.y + ((q.t + q.b) / 2 - B.cy) * f.size };
    worst = Math.max(worst, Math.min(...cs.map((k) => hexGap(p, k))));
  }
  return worst;
}

/** Şeklin alevleri, öncelik sırasıyla. Ölçüler haritanın kendi altıgeniyledir (3 ft ızgarada da altıgenlerin üçte biri; sayı sınırına takılan
 *  geniş alanda alevler aralığın büyük yarısından seçilir). */
export function planFlames(hexes: Offset[], spec: FlameSpec): Flame[] {
  if (!hexes.length) return [];
  const B = bodyOf(spec.siluet);
  const ask = Math.max(1, Math.round(hexes.length * spec.oran));
  const n = Math.min(spec.enCok, ask);
  const low = ask > n ? (spec.en[0] + spec.en[1]) / 2 : spec.en[0];
  const mid = { x: hexes.reduce((s, h) => s + center(h).x, 0) / hexes.length, y: hexes.reduce((s, h) => s + center(h).y, 0) / hexes.length };
  const gap = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
  // Yer seçimi: ilk altıgen hash'ten; sonrakiler seçilenlerden uzak olanlar, küçük hash payıyla (dağılım dengeli ama düzenli değil).
  const picks: Offset[] = [];
  if (n === 1) picks.push(hexes.reduce((a, b) => (gap(center(b), mid) < gap(center(a), mid) - 1e-9 ? b : a)));
  else {
    const near = new Map(hexes.map((h) => [h, Infinity]));
    while (picks.length < n) {
      let best: Offset | null = null; let score = -Infinity;
      for (const h of hexes) {
        if (picks.includes(h)) continue;
        const v = picks.length ? near.get(h)! + hash01(h, 7) * 0.8 : hash01(h, 7);
        if (v > score) { score = v; best = h; }
      }
      if (!best) break;
      picks.push(best);
      for (const h of hexes) near.set(h, Math.min(near.get(h)!, gap(center(h), center(best))));
    }
  }
  return picks.map((at) => {
    const c = center(at);
    const flip = hash01(at, 1) < 0.5;
    const want = n === 1 ? spec.en[1] : low + (spec.en[1] - low) * hash01(at, 2);
    const jit = { x: (hash01(at, 3) * 2 - 1) * spec.kayma, y: (hash01(at, 4) * 2 - 1) * spec.kayma };
    // Kenardaki alev içeri çekilir: yakın çevrenin ağırlık merkezine doğru.
    const around = hexes.map(center).filter((q) => gap(q, c) <= 2.2);
    const pull = { x: around.reduce((s, q) => s + q.x, 0) / around.length - c.x, y: around.reduce((s, q) => s + q.y, 0) / around.length - c.y };
    const spots: P[] = [...(n === 1 ? [{ x: mid.x - c.x, y: mid.y - c.y }] : []), jit, { x: 0, y: 0 },
      ...[0.35, 0.7, 1, 1.4].map((k) => ({ x: pull.x * k, y: pull.y * k }))];
    const rest = { at, flip, delay: n === 1 ? 0 : Math.round(hash01(at, 5) * spec.gecikmeMs), still: spec.sabit[Math.floor(hash01(at, 6) * spec.sabit.length)]! };
    let last: Flame | null = null; let least = Infinity;
    for (let w = want; ; w = Math.max(spec.enAz, w - 0.1)) {
      for (const p of spots) {
        const f: Flame = { ...rest, x: p.x, y: p.y, size: w / B.w };
        const over = flameOverflow(f, hexes, spec.siluet);
        if (over <= spec.tasma) return f;
        if (over < least) { least = over; last = f; }
      }
      if (w <= spec.enAz) return last!;
    }
  });
}
/** Gövde merkezinin sprite karesindeki yeri (oran) ve gövde altının merkezden uzaklığı (kare boyu oranı): çizim için. */
export const flameBody = (spec: FlameSpec): { cx: number; cy: number; bottom: number } => { const b = bodyOf(spec.siluet); return { cx: b.cx, cy: b.cy, bottom: b.rows.at(-1)!.b - b.cy }; };
