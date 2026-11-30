// Görev YUZEY-GAZ-DOKU: gaz dokularının saf hesabı (sharp yok; scripts/doku-kesim.mjs çağırır, src/ui/gazDoku.test.ts sınar).
// Ayarlar data/gaz-doku.json. Girdi kare RGB (3 kanal), çıktı RGBA (4 kanal). Bütün dönüşümler sarmalı: dikişsiz kaynak
// dikişsiz kalır.

/** Parlaklık (0–255). */
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / Math.max(1e-6, e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

/** Parlaklık yüzdelikleri [alt, üst] (histogramla). */
export function lumPercentiles(rgb, [lo, hi]) {
  const hist = new Uint32Array(256);
  const n = rgb.length / 3;
  for (let i = 0; i < n; i++) hist[Math.round(lum(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]))]++;
  const at = (q) => { let acc = 0; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= q * n) return v; } return 255; };
  return [at(lo), at(hi)];
}

/**
 * Parlaklık → alfa (yumuşak eşik), renk korunur (türe göre hafif ton). `o`: { esik: [e0, e1], alfaTavan, kontrast, aydinlat,
 * karart, doygunluk }, `range`: [alt, üst] parlaklık (yüzdeliklerden). Dönen RGBA.
 */
export function gasAlpha(rgb, w, h, o, range) {
  const n = w * h;
  const out = Buffer.alloc(n * 4);
  const mean = [0, 0, 0];
  for (let i = 0; i < n; i++) { mean[0] += rgb[i * 3]; mean[1] += rgb[i * 3 + 1]; mean[2] += rgb[i * 3 + 2]; }
  for (let k = 0; k < 3; k++) mean[k] /= n;
  const [lo, hi] = range;
  const span = Math.max(1, hi - lo);
  const k = o.kontrast ?? 1, up = o.aydinlat ?? 0, down = o.karart ?? 0, sat = o.doygunluk ?? 1, cap = o.alfaTavan ?? 1;
  for (let i = 0; i < n; i++) {
    const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    const t = clamp((lum(r, g, b) - lo) / span, 0, 1);
    const a = smooth(o.esik[0], o.esik[1], t) * cap;
    let c = [r, g, b].map((v, j) => mean[j] + (v - mean[j]) * k);
    const L = lum(c[0], c[1], c[2]);
    c = c.map((v) => L + (v - L) * sat).map((v) => v + (255 - v) * up).map((v) => v * (1 - down));
    out[i * 4] = Math.round(clamp(c[0], 0, 255)); out[i * 4 + 1] = Math.round(clamp(c[1], 0, 255)); out[i * 4 + 2] = Math.round(clamp(c[2], 0, 255));
    out[i * 4 + 3] = Math.round(a * 255);
  }
  return out;
}

/** Sarmalı kaydırma: (x, y) pikseli (x + dx, y + dy)'ye (mod). */
export function rollPx(px, w, h, ch, dx, dy) {
  const out = Buffer.alloc(px.length);
  dx = ((Math.round(dx) % w) + w) % w; dy = ((Math.round(dy) % h) + h) % h;
  for (let y = 0; y < h; y++) {
    const ty = (y + dy) % h;
    for (let x = 0; x < w; x++) px.copy(out, (ty * w + (x + dx) % w) * ch, (y * w + x) * ch, (y * w + x + 1) * ch);
  }
  return out;
}

/** Kare görseli saat yönünde 90° × `turns` döndürür. */
export function rotatePx(px, s, ch, turns) {
  let cur = px;
  for (let t = 0; t < (((turns % 4) + 4) % 4); t++) {
    const out = Buffer.alloc(cur.length);
    // (x, y) → (s − 1 − y, x)
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) cur.copy(out, (x * s + (s - 1 - y)) * ch, (y * s + x) * ch, (y * s + x + 1) * ch);
    cur = out;
  }
  return cur;
}

/** Yatay ayna. */
export function flopPx(px, w, h, ch) {
  const out = Buffer.alloc(px.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px.copy(out, (y * w + (w - 1 - x)) * ch, (y * w + x) * ch, (y * w + x + 1) * ch);
  return out;
}

/** Kesim: ayna → döndürme → sarmalı kaydırma (`kay` en/boy payı). Kare görsel. */
export function applyCut(px, s, ch, cut) {
  let cur = px;
  if (cut.ayna) cur = flopPx(cur, s, s, ch);
  if (cut.dondur) cur = rotatePx(cur, s, ch, Math.round(cut.dondur / 90));
  const [kx, ky] = cut.kay ?? [0, 0];
  if (kx || ky) cur = rollPx(cur, s, s, ch, kx * s, ky * s);
  return cur;
}

/**
 * Dikiş ölçüsü: sol↔sağ (x) ve üst↔alt (y) sarma kenarının ortalama farkının, bütün iç komşu sütun/satır çiftlerinin ortalama
 * farkına oranı (≈1 kesintisiz döşeme; 2 ve üstü görünür dikiş). `ch` 3 (RGB) ya da 4 (RGBA: ön çarpımlı renk + alfa; saydam
 * pikselin rengi sayılmaz).
 */
function seamRatio(px, w, h, ch) {
  const v = ch === 4 ? (i, k) => (px[i + k] * px[i + 3]) / 255 : (i, k) => px[i + k];
  const d = ch === 4
    ? (i, j) => Math.abs(v(i, 0) - v(j, 0)) + Math.abs(v(i, 1) - v(j, 1)) + Math.abs(v(i, 2) - v(j, 2)) + Math.abs(px[i + 3] - px[j + 3])
    : (i, j) => Math.abs(v(i, 0) - v(j, 0)) + Math.abs(v(i, 1) - v(j, 1)) + Math.abs(v(i, 2) - v(j, 2));
  let ex = 0, ix = 0, ey = 0, iy = 0;
  for (let y = 0; y < h; y++) {
    ex += d((y * w) * ch, (y * w + w - 1) * ch);
    for (let x = 0; x < w - 1; x++) ix += d((y * w + x) * ch, (y * w + x + 1) * ch);
  }
  for (let x = 0; x < w; x++) {
    ey += d(x * ch, ((h - 1) * w + x) * ch);
    for (let y = 0; y < h - 1; y++) iy += d((y * w + x) * ch, ((y + 1) * w + x) * ch);
  }
  return { x: ex / Math.max(1e-9, ix / (w - 1)), y: ey / Math.max(1e-9, iy / (h - 1)) };
}
export const seamRatioRgba = (px, w, h) => seamRatio(px, w, h, 4);

/** Kenar dikişi oranı, RGB (bkz. `seamRatio`). */
export const seamRatioRgb = (px, w, h) => seamRatio(px, w, h, 3);

/**
 * Kaynağın tam kesintisiz olmayan kenarı (Gemini dokularında üst↔alt): o eksende yarım kaydırılmış kopyayla kenar bandında
 * çapraz karışım (kenarda ağırlık 1, bant sonunda 0; smoothstep). Kenarda görsel kendi ortasının iki komşu satırı/sütunu olur:
 * sarma kesintisiz. Kare RGB; `axes`: 'x' | 'y' listesi, `band`: kenar başına bant (en/boy payı).
 */
export function healSeams(px, s, axes, band) {
  let cur = px;
  const b = Math.max(2, Math.round(band * s));
  for (const ax of axes) {
    const rolled = ax === 'y' ? rollPx(cur, s, s, 3, 0, s / 2) : rollPx(cur, s, s, 3, s / 2, 0);
    const out = Buffer.from(cur);
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const p = ax === 'y' ? y : x;
      const dist = Math.min(p, s - 1 - p);
      if (dist >= b) continue;
      const w = 1 - smooth(0, 1, dist / b);
      const i = (y * s + x) * 3;
      for (let k = 0; k < 3; k++) out[i + k] = Math.round(cur[i + k] * (1 - w) + rolled[i + k] * w);
    }
    cur = out;
  }
  return cur;
}

/** Ortalama alfa (0–1) ve ortalama görünür renk (alfa ağırlıklı RGB). */
export function alphaStats(px) {
  let a = 0; const c = [0, 0, 0];
  for (let i = 0; i < px.length; i += 4) { const al = px[i + 3] / 255; a += al; c[0] += px[i] * al; c[1] += px[i + 1] * al; c[2] += px[i + 2] * al; }
  return { alfa: a / (px.length / 4), renk: c.map((v) => Math.round(v / Math.max(1e-6, a))) };
}
