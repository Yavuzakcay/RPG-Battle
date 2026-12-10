/**
 * Görev LAV-ANIM-1 (yalnız görünüm): lav kıvılcımlarının saf hesabı. Maske alfasından tohumlu nokta seçimi ve kıvılcım
 * durumu; çizim `LavaLayer.tsx` tuvalinde. DOM'suz (testlenebilir).
 */

/** Tohumlu sayı üreteci (mulberry32): aynı maske aynı noktalar. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Maske alfası `esik` üstündeki piksellerden `n` nokta (0–1 oranlı konum); maske boşsa boş. */
export function maskPoints(alpha: ArrayLike<number>, w: number, h: number, n: number, seed = 1, esik = 200): Array<{ x: number; y: number }> {
  const idx: number[] = [];
  for (let i = 0; i < w * h; i++) if (alpha[i]! >= esik) idx.push(i);
  if (!idx.length || n <= 0) return [];
  const rnd = seededRandom(seed);
  // Çok nokta istenirse de en çok `n`; aynı pikselden ikinci kez seçilebilir (büyük maskede seyrek).
  return Array.from({ length: n }, () => {
    const i = idx[Math.floor(rnd() * idx.length)]!;
    return { x: ((i % w) + rnd()) / w, y: (Math.floor(i / w) + rnd()) / h };
  });
}

/** Zayıf cihaz (çekirdek ≤ 4 ya da bellek ≤ 4 GB): kıvılcım yarıya. */
export function weakDevice(nav: { hardwareConcurrency?: number; deviceMemory?: number } | undefined): boolean {
  if (!nav) return false;
  return (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 4) || (nav.deviceMemory !== undefined && nav.deviceMemory <= 4);
}

/** Kıvılcım sayısı: veri (yoksa varsayılan, en çok `max`) × zayıf cihazda 0,5. */
export const emberCount = (ember: number | undefined, def: number, max: number, weak: boolean): number =>
  Math.round(Math.min(max, Math.max(0, ember ?? def)) * (weak ? 0.5 : 1));

export interface Ember { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number }

/** Bir noktadan yeni kıvılcım (konum tuval pikseli; yukarı süzülür). */
export function spawnEmber(p: { x: number; y: number }, cw: number, ch: number, rnd: () => number): Ember {
  return {
    x: p.x * cw, y: p.y * ch,
    vx: (rnd() - 0.5) * 6, vy: -(8 + rnd() * 14),
    age: 0, life: 1.4 + rnd() * 2.2, size: rnd() < 0.25 ? 2 : 1,
  };
}

/** Kıvılcımın parlaklığı (0–1): hızlı yanar, yavaş söner. */
export function emberAlpha(e: Ember): number {
  const f = e.age / e.life;
  if (f <= 0 || f >= 1) return 0;
  return f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85;
}
