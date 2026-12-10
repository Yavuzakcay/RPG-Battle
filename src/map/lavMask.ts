/**
 * Görev LAV-ANIM-1 (yalnız görünüm): harita görselinden lav maskesi çıkaran saf çekirdek. Girdi RGBA piksel dizisi,
 * çıktı 0–255 maske (255 = lav). Betik `scripts/lav-maske.ts` görseli okur/yazar; bu modül DOM'suz, testlenebilir.
 * Adımlar: HSV çekirdek bandı → açma (ince çizgiler gider) → alan eşiği (tohum bileşenleri) → gevşek bantta tohuma bağlı
 * pikseller (sıcak sarı çekirdek, koyu kabuk) tohumdan sınırlı mesafede → kapama → kutu bulanıklığı. Parametreler `data/lav-maske.json`.
 */

export interface HsvBand { tonMin: number; tonMax: number; doygunluk: number; parlaklik: number }
export interface LavMaskOpts {
  cekirdek: HsvBand;
  gevsek: HsvBand;
  acmaPx: number;
  enAzAlan: number;
  buyumePx: number;
  kapamaPx: number;
  yumusatmaPx: number;
}

/** RGB (0–255) → ton (0–360), doygunluk ve parlaklık (0–1). */
export function hsv(r: number, g: number, b: number): [number, number, number] {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d > 0) {
    if (mx === r) h = ((g - b) / d) % 6;
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, mx === 0 ? 0 : d / mx, mx / 255];
}

/** Ton bandın içinde mi (tonMin > tonMax ise 0'dan sarar). */
export function inHue(h: number, band: HsvBand): boolean {
  return band.tonMin <= band.tonMax ? h >= band.tonMin && h <= band.tonMax : h >= band.tonMin || h <= band.tonMax;
}

function bandMask(px: ArrayLike<number>, n: number, band: HsvBand): Uint8Array {
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const [h, s, v] = hsv(px[i * 4]!, px[i * 4 + 1]!, px[i * 4 + 2]!);
    if (s >= band.doygunluk && v >= band.parlaklik && inHue(h, band)) out[i] = 1;
  }
  return out;
}

/** İkili maskede kare yapı öğesiyle genişletme (max) ya da aşındırma (min); ayrılabilir, O(n·r). */
function morph(m: Uint8Array, w: number, h: number, r: number, grow: boolean): Uint8Array {
  if (r <= 0) return m;
  const tmp = new Uint8Array(m.length);
  const out = new Uint8Array(m.length);
  const hit = grow ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = grow ? 0 : 1;
    for (let k = -r; k <= r; k++) {
      const xx = x + k;
      // Kenar dışı: genişletmede yok, aşındırmada kenar pikseli (görsel kenarındaki lav aşınmasın).
      const s = xx < 0 || xx >= w ? (grow ? 0 : m[y * w + Math.min(w - 1, Math.max(0, xx))]!) : m[y * w + xx]!;
      if (s === hit) { v = hit; break; }
    }
    tmp[y * w + x] = v;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = grow ? 0 : 1;
    for (let k = -r; k <= r; k++) {
      const yy = y + k;
      const s = yy < 0 || yy >= h ? (grow ? 0 : tmp[Math.min(h - 1, Math.max(0, yy)) * w + x]!) : tmp[yy * w + x]!;
      if (s === hit) { v = hit; break; }
    }
    out[y * w + x] = v;
  }
  return out;
}

export const open = (m: Uint8Array, w: number, h: number, r: number) => morph(morph(m, w, h, r, false), w, h, r, true);
export const close = (m: Uint8Array, w: number, h: number, r: number) => morph(morph(m, w, h, r, true), w, h, r, false);

/** 8-bağlı bileşenler: her pikselin bileşen numarası (0 = yok, 1…) ve bileşen alanları. */
export function components(m: Uint8Array, w: number, h: number): { label: Int32Array; areas: number[] } {
  const label = new Int32Array(m.length);
  const areas: number[] = [0];
  const stack: number[] = [];
  for (let i = 0; i < m.length; i++) {
    if (!m[i] || label[i]) continue;
    const id = areas.length;
    let area = 0;
    label[i] = id;
    stack.push(i);
    while (stack.length) {
      const p = stack.pop()!;
      area++;
      const x = p % w, y = (p - x) / w;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const q = yy * w + xx;
        if (m[q] && !label[q]) { label[q] = id; stack.push(q); }
      }
    }
    areas.push(area);
  }
  return { label, areas };
}

/** Ayrılabilir kutu bulanıklığı (0/1 → 0–255). */
function blur(m: Uint8Array, w: number, h: number, r: number): Uint8Array {
  const src = Float32Array.from(m, (v) => v * 255);
  if (r <= 0) return Uint8Array.from(src);
  const tmp = new Float32Array(src.length);
  const out = new Uint8Array(src.length);
  const n = 2 * r + 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += src[y * w + Math.min(w - 1, Math.max(0, x + k))]!;
    tmp[y * w + x] = s / n;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += tmp[Math.min(h - 1, Math.max(0, y + k)) * w + x]!;
    out[y * w + x] = Math.round(s / n);
  }
  return out;
}

/** Ölçüleri 768 px ene göre verilen parametreleri gerçek ene orantılar. */
const scaled = (px: number, w: number) => (px > 0 ? Math.max(1, Math.round((px * w) / 768)) : 0);

/** RGBA → lav maskesi (0–255) ve kapsama (maske ≥ 128 piksel oranı). */
export function lavaMask(rgba: ArrayLike<number>, w: number, h: number, o: LavMaskOpts): { mask: Uint8Array; coverage: number } {
  const n = w * h;
  const core = open(bandMask(rgba, n, o.cekirdek), w, h, scaled(o.acmaPx, w));
  const { label, areas } = components(core, w, h);
  const minArea = o.enAzAlan * n;
  const seed = new Uint8Array(n);
  for (let i = 0; i < n; i++) if (label[i] && areas[label[i]!]! >= minArea) seed[i] = 1;
  // Gevşek bant: tohumdan en çok `buyumePx` adım uzaklıktaki bağlı pikseller (jeodezik büyüme; lava değen meşale alevi
  // ve altın gibi uzak sıcak renkler eklenmez).
  const loose = bandMask(rgba, n, o.gevsek);
  let grown: Uint8Array = seed;
  for (let k = 0; k < scaled(o.buyumePx, w); k++) {
    const next = morph(grown, w, h, 1, true);
    for (let i = 0; i < n; i++) next[i] = grown[i] || (next[i] && loose[i]) ? 1 : 0;
    grown = next;
  }
  const closed = close(grown, w, h, scaled(o.kapamaPx, w));
  const mask = blur(closed, w, h, scaled(o.yumusatmaPx, w));
  let on = 0;
  for (let i = 0; i < n; i++) if (mask[i]! >= 128) on++;
  return { mask, coverage: on / n };
}

/** Elle düzeltme görseli (beyaz = lav): RGBA parlaklığından maske. */
export function maskFromManual(rgba: ArrayLike<number>, w: number, h: number): { mask: Uint8Array; coverage: number } {
  const n = w * h;
  const mask = new Uint8Array(n);
  let on = 0;
  for (let i = 0; i < n; i++) {
    const l = Math.round(0.299 * rgba[i * 4]! + 0.587 * rgba[i * 4 + 1]! + 0.114 * rgba[i * 4 + 2]!);
    mask[i] = l;
    if (l >= 128) on++;
  }
  return { mask, coverage: on / n };
}
