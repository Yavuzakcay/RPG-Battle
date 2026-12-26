// Görev E1: siyah zeminli efekt sayfalarını kareye böler ve yatay şerit olarak yazar (sprite-ice `--efekt` kipi).
// Kesim tablosu data/efekt-kesim.json; çıktı public/sprites/efekt-<ad>.webp + data/sprite-esleme.json `efektler`.
// Saf yardımcılar (`cuts`, `gutterRuns`, `lumAlpha`) testten çağrılır.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { animate, pulse } from './efekt-canlandir.mjs';

const BLACK = 12;
/** Parlaklıktan alfa (0..1): (max(R,G,B) − siyah) / (255 − siyah); `siyah` varsayılan 12 (Kuyruk E2: sayfa başına `siyah`, gri yamalı zemin). */
export const lumAlpha = (r, g, b, black = BLACK) => Math.min(1, Math.max(0, (Math.max(r, g, b) - black) / (255 - black)));

/** 'karanlik' kesim: n parçaya, beklenen sınırın ±%22 penceresinde profilin (3 px kayan toplam) en düşük yeri. */
export function cuts(profile, n, from = 0, to = profile.length) {
  const len = to - from;
  const step = len / n;
  const out = [from];
  for (let k = 1; k < n; k++) {
    const nominal = from + k * step;
    const win = Math.round(step * 0.22);
    let best = Math.round(nominal); let bestV = Infinity;
    for (let x = Math.round(nominal) - win; x <= Math.round(nominal) + win; x++) {
      if (x < from + 1 || x > to - 2) continue;
      const v = profile[x - 1] + profile[x] + profile[x + 1] + Math.abs(x - nominal) * 0.01;
      if (v < bestV) { bestV = v; best = x; }
    }
    out.push(best);
  }
  out.push(to);
  return out.slice(0, -1).map((a, i) => [a, out[i + 1]]);
}

/** 'oluk' kesim: boydan boya en düşük parlaklığı `thr`'nin üstünde olan çizgiler oluk; aralardaki (≥ 20 px) koşular hücre. */
export function gutterRuns(minProfile, thr = 15, flat = null) {
  const out = [];
  let start = -1;
  // Oluk gri çizgidir: en düşük parlaklık eşiğin üstünde ve çizginin çoğu tek ton (`flat`: ortancaya ±15 içindeki pay ≥ %60;
  // içerik bandı değil; duvar bandını kesen ızgara çizgisi de oluk sayılır).
  // Oluk incedir (≤ 16 px; dış çerçeve kenarda olduğundan sınırsız): daha kalın tek tonlu koşu içerik bandıdır (duvar).
  const n = minProfile.length;
  const g = Array.from({ length: n }, (_, i) => minProfile[i] > thr && (!flat || flat[i] >= 0.6));
  for (let i = 0; i < n;) {
    if (!g[i]) { i++; continue; }
    let j = i; while (j < n && g[j]) j++;
    if (j - i > 16 && i > 0 && j < n) for (let k = i; k < j; k++) g[k] = false;
    i = j;
  }
  for (let i = 0; i <= n; i++) {
    const cell = i < n && !g[i];
    if (cell && start < 0) start = i;
    if (!cell && start >= 0) { if (i - start >= 20) out.push([start, i]); start = -1; }
  }
  return out;
}

/** Çizgi histogramlarından (256 kutu) ortancaya ±15 içindeki pay. */
function flatness(hists, n) {
  return hists.map((hist) => {
    let acc = 0; let med = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc * 2 >= n) { med = v; break; } }
    let near = 0;
    for (let v = Math.max(0, med - 15); v <= Math.min(255, med + 15); v++) near += hist[v];
    // Parlak tek tonlu içerik (duvar bandı) oluk değil: oluk koyu gridir (ortanca ≤ 110).
    return med <= 110 ? near / n : 0;
  });
}

async function rawOf(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const lum = new Float32Array(w * h);
  for (let k = 0; k < w * h; k++) lum[k] = Math.max(data[k * 3], data[k * 3 + 1], data[k * 3 + 2]);
  return { data, w, h, lum };
}

/** Hücre ızgarası: satır bantları ve her bantta sütun aralıkları. */
function grid(img, spec) {
  const { w, h, lum } = img;
  // Kuyruk E2: satır başına sütun sayısı (`sutunlar`; donusum-kanat: kanat satırlarında bir kare iki hücre).
  const colsOf = (i) => spec.sutunlar?.[i] ?? spec.sutun;
  if (spec.kesim === 'aralik') {
    // EFEKT-KESIM-1: ölçülen panel sınırları (`araliklar.x`/`.y`: [baş, son) px; paneller arası siyah oluk hücreye girmez, dikişli şeritte kenar tam panel kenarı).
    return spec.araliklar.y.map((y) => ({ y, cols: spec.araliklar.x }));
  }
  if (spec.kesim === 'esit') {
    // Düzenli ızgara: eşit bölme, her hücre çizgi kalınlığı kadar (`kenar`) içeriden.
    const k = spec.kenar ?? 0;
    const part = (len, n) => Array.from({ length: n }, (_, i) => [Math.round(i * len / n) + k, Math.round((i + 1) * len / n) - k]);
    return part(h, spec.satir).map((y, i) => ({ y, cols: part(w, colsOf(i)) }));
  }
  if (spec.kesim === 'oluk') {
    const colMin = new Float32Array(w).fill(255); const rowMin = new Float32Array(h).fill(255);
    const colH = Array.from({ length: w }, () => new Uint32Array(256)); const rowH = Array.from({ length: h }, () => new Uint32Array(256));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = lum[y * w + x];
      if (v < colMin[x]) colMin[x] = v; if (v < rowMin[y]) rowMin[y] = v; colH[x][v]++; rowH[y][v]++;
    }
    // Oluk kenarındaki yumuşatılmış gri pikseller kalmasın: hücreler `kenar` px içeriden.
    const k = spec.kenar ?? 0;
    const inset = (runs) => runs.map(([a, b]) => [a + k, b - k]);
    const rows = inset(gutterRuns(rowMin, 15, flatness(rowH, w))); const cols = inset(gutterRuns(colMin, 15, flatness(colH, h)));
    return rows.map((r) => ({ y: r, cols }));
  }
  const rowMax = new Float32Array(h);
  for (let y = 0; y < h; y++) { let m = 0; for (let x = 0; x < w; x++) m = Math.max(m, lum[y * w + x]); rowMax[y] = m; }
  return cuts(rowMax, spec.satir, 0, h).map(([y0, y1], i) => {
    const colMax = new Float32Array(w);
    for (let x = 0; x < w; x++) { let m = 0; for (let y = y0; y < y1; y++) m = Math.max(m, lum[y * w + x]); colMax[x] = m; }
    return { y: [y0, y1], cols: cuts(colMax, colsOf(i), 0, w) };
  });
}

/** Hücreyi RGBA'ya (parlaklık alfası, renk alfaya bölünmüş) çevirir. */
/**
 * Kuyruk SU2: şeffaf çatlak (opak zemin dokusundan yalnız çatlak çizgilerini çıkarır; kum tabanı alfa 0).
 * Koyu çatlak içi (`dBase − max(R,G,B)` smoothstep dLo..dHi) ve turuncu kenar (doygunluk sLo..sHi × R−B gLo..gHi, `glowA` ile) alfa üretir;
 * toplam alfa `tepe` ile sınırlanır; renk koyu kahverengi-kızıl (`darkC`) ile yumuşak pas (`glowC`) arasında. Veri `data/efekt-kesim.json` `catlak`.
 */
const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
export function crackPixel(r, g, b, p) {
  const mx = Math.max(r, g, b); const mn = Math.min(r, g, b); const sat = mx > 0 ? (mx - mn) / mx : 0;
  const dark = smooth(p.dLo, p.dHi, p.dBase - mx);
  const glow = smooth(p.sLo, p.sHi, sat) * smooth(p.gLo, p.gHi, r - b) * p.glowA;
  const a = Math.max(dark, glow) * p.tepe;
  const w = dark + glow > 1e-6 ? glow / (dark + glow) : 0;
  return { a, c: [0, 1, 2].map((i) => Math.round(p.darkC[i] * (1 - w) + p.glowC[i] * w)) };
}

/**
 * `keep` (Control Water girdabı, `renkKoru` listesi): renk ham kalır (alfaya bölünmez), alfa parlaklıktan × kazanç. Normal karışımlı
 * zemin dokusunda koyu gölgeler açık zeminde de okunur (alfaya bölünen renk yalnız siyah üstündeki `screen` görünümünü korur).
 */
/** Hücre kenarı yumuşatma çarpanı: `edge` sayı (dört kenar, px) ya da GORSEL-KUCUK-ISLER `yumusatKenar` (yalnız verilen kenarlar: ust/alt/sol/sag). */
function edgeFade(x, y, cw, ch, edge) {
  const s = (d, e) => { if (!(e > 0) || d >= e) return 1; const u = d / e; return u * u * (3 - 2 * u); };
  if (typeof edge === 'number') return s(Math.min(x + 1, y + 1, cw - x, ch - y), edge);
  return edge ? s(y + 1, edge.ust) * s(ch - y, edge.alt) * s(x + 1, edge.sol) * s(cw - x, edge.sag) : 1;
}

/** EFEKT-KESIM-2: renkli zemin (pembe sayfa) köşelerden örneklenir: dört köşenin 8×8 karesinde kanal ortancası. */
export function cornerColor({ data, w, h }) {
  const v = [[], [], []];
  for (const [X, Y] of [[0, 0], [w - 8, 0], [0, h - 8], [w - 8, h - 8]]) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) for (let q = 0; q < 3; q++) v[q].push(data[((Y + y) * w + X + x) * 3 + q]);
  return v.map((c) => c.sort((a, b) => a - b)[c.length >> 1]);
}
/**
 * EFEKT-KESIM-2: renkli zeminden ayırma (`anahtar` { alt, kazanc }). Alfa, pikselin zeminden türeyebileceği en küçük örtme payı (siyah damar ve
 * parlak camgöbeği 1; zemin 0); `alt` altı sıfır (jpeg benzeri gürültü), `kazanc` gövdeyi opaklaştırır. Renkten zeminin payı çıkarılır (pembe hale kalmaz);
 * `kirmizi: false`: çizimde kırmızı yok, yarı saydam damarda kalan bordo ton da silinir (kırmızı en çok yeşil kadar).
 */
export function keyPixel(rgb, bg, { alt = 0.08, kazanc = 1, kirmizi = true } = {}) {
  const a0 = Math.max(...rgb.map((c, q) => (c < bg[q] ? (bg[q] - c) / bg[q] : (c - bg[q]) / Math.max(1, 255 - bg[q]) * (255 - bg[q] < 24 ? 0 : 1))));
  const a = Math.min(1, Math.max(0, (a0 - alt) / (1 - alt)) * kazanc);
  if (a <= 0) return [0, 0, 0, 0];
  const k = Math.max(a, a0);
  const [r, g, b] = rgb.map((c, q) => Math.round(Math.min(255, Math.max(0, (c - (1 - k) * bg[q]) / k))));
  return [kirmizi ? r : Math.min(r, g), g, b, a];
}
function keyCell(img, x0, y0, x1, y1, bg, p, edge) {
  const cw = x1 - x0; const ch = y1 - y0; const buf = Buffer.alloc(cw * ch * 4); let peak = 0;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const s = ((y0 + y) * img.w + x0 + x) * 3; const [r, g, b, a0] = keyPixel([img.data[s], img.data[s + 1], img.data[s + 2]], bg, p);
    const a = a0 * edgeFade(x, y, cw, ch, edge); if (a > peak) peak = a;
    buf.set([r, g, b, Math.round(a * 255)], (y * cw + x) * 4);
  }
  return { buf, w: cw, h: ch, peak };
}
/**
 * EFEKT-KESIM-2: `kapat[ad]` [px, k]: ardışık şeridin son parçasının son `px` sütunu k. (1 tabanlı) parçanın kuyruğuna yumuşak geçer. k. parça ham
 * sayfada 1. parçaya uyuyorsa döngü (6 → 1) dikişsiz olur.
 */
function closeLoop(cells, [px, k]) {
  const c = cells[cells.length - 1]; const d = cells[k - 1];
  for (let y = 0; y < c.h; y++) for (let i = 1; i <= px; i++) {
    const p = (y * c.w + c.w - i) * 4; const q = (y * d.w + d.w - i) * 4; const u = 1 - (i - 1) / px; const t = u * u * (3 - 2 * u);
    const a = c.buf[p + 3] * (1 - t); const b = d.buf[q + 3] * t; if (a + b <= 0) continue;
    for (let j = 0; j < 3; j++) c.buf[p + j] = Math.round((c.buf[p + j] * a + d.buf[q + j] * b) / (a + b));
    c.buf[p + 3] = Math.round(a + b);
  }
}

function cellRgba(img, x0, y0, x1, y1, black = BLACK, opaque = false, gain = 1, edge = 0, crack = null, keep = false) {
  const cw = x1 - x0; const ch = y1 - y0;
  const out = Buffer.alloc(cw * ch * 4);
  let peak = 0;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const s = ((y0 + y) * img.w + (x0 + x)) * 3; const d = (y * cw + x) * 4;
    const [r, g, b] = [img.data[s], img.data[s + 1], img.data[s + 2]];
    // Kuyruk E4b: opak hücre (su dokusu: siyah zeminli değil, dolu resim): alfa 1, renk olduğu gibi (normal karışım).
    if (crack) { const { a, c } = crackPixel(r, g, b, crack); out[d] = c[0]; out[d + 1] = c[1]; out[d + 2] = c[2]; out[d + 3] = Math.round(a * 255); if (a > peak) peak = a; continue; }
    if (opaque) { out[d] = r; out[d + 1] = g; out[d + 2] = b; out[d + 3] = 255; peak = 1; continue; }
    const a0 = lumAlpha(r, g, b, black);
    // Kuyruk E4c: `kazanc` (loş kareye parlaklık: alfa kazançla çarpılır, renk özgün alfaya bölünür → toplamalı karışımda r·kazanç) ve
    // `yumusat` (hücre kenarından `edge` px içeride alfa 0'dan 1'e smoothstep: kenara değen ışın/sütun dikişsiz biter).
    const a = Math.min(1, a0 * gain) * edgeFade(x, y, cw, ch, edge);
    if (a > peak) peak = a;
    out[d] = keep ? r : a0 > 0 ? Math.min(255, Math.round(r / a0)) : 0;
    out[d + 1] = keep ? g : a0 > 0 ? Math.min(255, Math.round(g / a0)) : 0;
    out[d + 2] = keep ? b : a0 > 0 ? Math.min(255, Math.round(b / a0)) : 0;
    out[d + 3] = Math.round(a * 255);
  }
  return { buf: out, w: cw, h: ch, peak };
}

/**
 * EFEKT-KESIM-1: `kama` [pay, geçiş] (nefes konisi): alfa, tepesi sol kenarın ortasında olan SRD konisine (uzaklık u'da yarı genişlik u/2)
 * `pay` kadar taşarak sınırlanır ve `geçiş` boyunca söner; çizimde ayrıca kırpma gerekmez, kenar yumuşak kalır.
 */
function wedge(c, [pay, gecis]) {
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const over = Math.abs((y + 0.5) / c.h - 0.5) - ((x + 0.5) / c.w) / 2 - pay;
    if (over <= 0) continue;
    const u = Math.max(0, 1 - over / gecis);
    const i = (y * c.w + x) * 4 + 3;
    c.buf[i] = Math.round(c.buf[i] * u * u * (3 - 2 * u));
  }
  return c;
}

/**
 * EFEKT-KESIM-2: opak nesne maskesi (siyah zeminli karede kaya, diş, parşömen, metal; parlaklık alfası koyu yüzünü saydamlaştırır). `rgb(i)`:
 * hücrenin i. pikseli [r,g,b]. Seçim: parlaklık > `esik` ve doygunluk ≤ `doy` (renkli parıltı ve toz dışarıda); `kapa`/`ac` px kapama/açma,
 * `enAz` px'ten küçük parça atılır, `kabuk` dışbükey zarf (ağız, kaya) ya da `doldur` çevrili delikler; `genislet`, `yumusat` px kenar, `guc` 0–1.
 */
export function objectMask(rgb, w, h, p) {
  let m = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const [r, g, b] = rgb(i); const mx = Math.max(r, g, b);
    if (mx > p.esik && (p.doy === undefined || (mx - Math.min(r, g, b)) / mx <= p.doy)) m[i] = 1;
  }
  // v = 1 genişletir, v = 0 aşındırır (kare pencere, iki geçiş; hücre dışı boş).
  const morph = (src, r, v) => [[1, 0], [0, 1]].reduce((a, [dx, dy]) => {
    const o = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let hit = 1 - v;
      for (let k = -r; k <= r; k++) { const X = x + dx * k; const Y = y + dy * k; if ((X < 0 || Y < 0 || X >= w || Y >= h ? 0 : a[Y * w + X]) === v) { hit = v; break; } }
      o[y * w + x] = hit;
    }
    return o;
  }, src);
  if (p.kapa) m = morph(morph(m, p.kapa, 1), p.kapa, 0);
  if (p.ac) m = morph(morph(m, p.ac, 0), p.ac, 1);
  const flood = (seeds, open) => {
    const seen = new Uint8Array(w * h); const all = []; const st = seeds.filter(open);
    while (st.length) {
      const j = st.pop(); if (seen[j] || !open(j)) continue;
      seen[j] = 1; all.push(j); const x = j % w;
      if (j >= w) st.push(j - w); if (j < w * (h - 1)) st.push(j + w); if (x) st.push(j - 1); if (x < w - 1) st.push(j + 1);
    }
    return { seen, all };
  };
  if (p.enAz) {
    const left = Uint8Array.from(m);
    for (let i = 0; i < w * h; i++) if (left[i]) { const { all } = flood([i], (j) => left[j] === 1); for (const j of all) { left[j] = 0; if (all.length < p.enAz) m[j] = 0; } }
  }
  if (p.kabuk) {
    const pts = [];
    for (let y = 0; y < h; y++) { let a = -1; let b = -1; for (let x = 0; x < w; x++) if (m[y * w + x]) { if (a < 0) a = x; b = x; } if (a >= 0) pts.push([a, y], [b, y]); }
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const side = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = (q) => { const o = []; for (const t of q) { while (o.length > 1 && side(o[o.length - 2], o[o.length - 1], t) <= 0) o.pop(); o.push(t); } o.pop(); return o; };
    const hull = [...half(pts), ...half([...pts].reverse())];
    if (hull.length > 2) for (let i = 0; i < w * h; i++) m[i] = hull.every((a, k) => side(a, hull[(k + 1) % hull.length], [i % w, Math.floor(i / w)]) >= 0) ? 1 : 0;
  } else if (p.doldur) {
    const rim = []; for (let x = 0; x < w; x++) rim.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) rim.push(y * w, y * w + w - 1);
    const { seen } = flood(rim, (j) => !m[j]); for (let i = 0; i < w * h; i++) m[i] = seen[i] ? 0 : 1;
  }
  if (p.genislet) m = morph(m, p.genislet, 1);
  let f = Float32Array.from(m, (v) => v * (p.guc ?? 1)); const R = p.yumusat ?? 1;
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 0], [0, 1]]) {
    const o = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0; for (let k = -R; k <= R; k++) a += f[Math.min(h - 1, Math.max(0, y + dy * k)) * w + Math.min(w - 1, Math.max(0, x + dx * k))]; o[y * w + x] = a / (2 * R + 1); }
    f = o;
  }
  return f;
}
/** Maskenin içi opak ve ham renkte; dışındaki parıltı parlaklık alfasında kalır (siyah üstünde görünüm aynı). */
function solid(img, x0, y0, c, p) {
  const at = (i) => { const s = ((y0 + Math.floor(i / c.w)) * img.w + x0 + (i % c.w)) * 3; return [img.data[s], img.data[s + 1], img.data[s + 2]]; };
  const m = objectMask(at, c.w, c.h, p);
  for (let i = 0; i < c.w * c.h; i++) {
    if (!m[i]) continue;
    const a0 = c.buf[i * 4 + 3] / 255; const a = m[i] + (1 - m[i]) * a0; const raw = at(i);
    for (let q = 0; q < 3; q++) c.buf[i * 4 + q] = Math.round((m[i] * raw[q] + (1 - m[i]) * a0 * c.buf[i * 4 + q]) / a);
    c.buf[i * 4 + 3] = Math.round(a * 255);
  }
  return c;
}

/**
 * EFEKT-KESIM-1b: `renk` { hedef: [r,g,b], guc }: soluk (doygunluğu düşük) pikselleri hedef renge çeker; parlaklık ve alfa aynı kalır,
 * zaten renkli pikseller değişmez (siyah ejderha asidinin gri-beyaz gövdesi).
 */
function recolor(c, { hedef, guc }) {
  for (let i = 0; i < c.buf.length; i += 4) {
    const mx = Math.max(c.buf[i], c.buf[i + 1], c.buf[i + 2]);
    if (!mx || !c.buf[i + 3]) continue;
    const sat = (mx - Math.min(c.buf[i], c.buf[i + 1], c.buf[i + 2])) / mx;
    const k = guc * (1 - sat);
    for (let q = 0; q < 3; q++) c.buf[i + q] = Math.round(c.buf[i + q] * (1 - k) + (hedef[q] * mx / 255) * k);
  }
  return c;
}

/** EFEKT-KESIM-1b: `gama` [renk, alfa]: (v/255)^g; solgun renk koyulaşır ve doyar, yarı parlak alfa düşer, ayrıntı kalır (altın ejderhanın alevi). */
function gamma(c, [renk, alfa]) {
  const lut = (g) => Uint8Array.from({ length: 256 }, (_, v) => Math.round(255 * (v / 255) ** g));
  const R = lut(renk); const A = lut(alfa);
  for (let i = 0; i < c.buf.length; i += 4) { for (let q = 0; q < 3; q++) c.buf[i + q] = R[c.buf[i + q]]; c.buf[i + 3] = A[c.buf[i + 3]]; }
  return c;
}

/**
 * EFEKT-KESIM-1b: `yelpaze` { aci: [derece], bas, son, us }: ışın şeridinden koni karesi. Aynı çıkıştan (sol kenarın ortası) ayrılan ışınlar;
 * yarı kalınlık u uzaklığında bas + (son − bas)·u^us (koni boyu 1), yani çıkışta ince, uca doğru açılır ve ışınlar birbirine binmez. Şerit
 * boyuna dönüşümlü aynalanır; çıkış yumuşak belirir, uç söner. Üst üste binen yerde ekran karışımı.
 */
export function fanFrame(strip, fw, fh, S, { aci, bas, son, us }) {
  const out = Buffer.alloc(S * S * 4);
  const ease = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
  const piece = (2 * son * fw) / fh;
  const beams = aci.map((d) => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]);
  const px = [0, 0, 0, 0];
  const sample = (sx, sy) => {
    const x0 = Math.min(fw - 1, Math.max(0, Math.floor(sx))); const y0 = Math.min(fh - 1, Math.max(0, Math.floor(sy)));
    const x1 = Math.min(fw - 1, x0 + 1); const y1 = Math.min(fh - 1, y0 + 1); const tx = Math.min(1, Math.max(0, sx - x0)); const ty = Math.min(1, Math.max(0, sy - y0));
    px.fill(0);
    for (const [x, y, w] of [[x0, y0, (1 - tx) * (1 - ty)], [x1, y0, tx * (1 - ty)], [x0, y1, (1 - tx) * ty], [x1, y1, tx * ty]]) {
      const i = (y * fw + x) * 4; const a = (strip[i + 3] / 255) * w;
      px[0] += strip[i] * a; px[1] += strip[i + 1] * a; px[2] += strip[i + 2] * a; px[3] += a;
    }
    return px;
  };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X = (x + 0.5) / S; const Y = (y + 0.5) / S - 0.5;
    const keep = [1, 1, 1];
    for (const [cs, sn] of beams) {
      const u = X * cs + Y * sn; const v = Y * cs - X * sn;
      if (u <= 0) continue;
      const hw = bas + (son - bas) * u ** us;
      if (Math.abs(v) >= hw) continue;
      const m = (u / piece) % 2;
      const p = sample((m > 1 ? 2 - m : m) * fw - 0.5, (v / hw * 0.5 + 0.5) * fh - 0.5);
      const k = (0.15 + 0.85 * ease(u / 0.3)) * ease(u / 0.04) * ease((1 - X) / 0.2);
      for (let q = 0; q < 3; q++) keep[q] *= 1 - Math.min(1, (p[q] / 255) * k);
    }
    const c = keep.map((t) => 1 - t); const a = Math.max(...c);
    if (a <= 0) continue;
    const i = (y * S + x) * 4;
    for (let q = 0; q < 3; q++) out[i + q] = Math.round((c[q] / a) * 255);
    out[i + 3] = Math.round(a * 255);
  }
  return out;
}

/** Bir sayfayı keser: { ad → { frames: Buffer[], fw, fh } } + ızgara raporu. */
export async function sliceSheet(file, spec, emptyThr = 0.04) {
  const img = await rawOf(file);
  const g = grid(img, spec);
  const bg = spec.anahtar ? cornerColor(img) : null;
  const report = { file: path.basename(file), size: `${img.w}×${img.h}`, rows: g.length, cols: g.map((r) => r.cols.length) };
  if (g.length !== spec.satir || g.some((r, i) => r.cols.length !== (spec.sutunlar?.[i] ?? spec.sutun))) {
    throw new Error(`${report.file}: ızgara ${g.length} satır × [${report.cols.join(',')}] sütun; beklenen ${spec.satir}×${spec.sutunlar ? `[${spec.sutunlar.join(',')}]` : spec.sutun}`);
  }
  // Kuyruk E5: `hucre: 'efekt'` (her hücre ayrı bir efektin tek karesi, satır sırasıyla `adlar`; boş hücreler atılır): kare sınır kutusu
  // ortalanır, kenar `yumusat` px yumuşar, `canlandirma[ad]` ile 4–6 karelik prosedürel şeride çevrilir (`scripts/efekt-canlandir.mjs`).
  if (spec.hucre === 'efekt') {
    const flat = g.flatMap((r) => r.cols.map((c) => ({ x: c, y: r.y })));
    if (spec.adlar.length > flat.length) throw new Error(`${report.file}: ${spec.adlar.length} ad > ${flat.length} hücre`);
    const result = {};
    for (let n = 0; n < spec.adlar.length; n++) {
      const ad = spec.adlar[n]; const f = flat[n];
      const c = cellRgba(img, f.x[0], f.y[0], f.x[1], f.y[1], spec.siyahlar?.[ad] ?? spec.siyah ?? BLACK, false, spec.kazanc?.[ad]?.['1'] ?? 1, spec.yumusat?.[ad] ?? spec.yumusat?.['*'] ?? 0, null, !!spec.renkKoru?.includes(ad));
      if (c.peak < emptyThr) throw new Error(`${report.file}: ${n + 1}. hücre (${ad}) boş`);
      const S = spec.boyutlar?.[ad] ?? spec.boyut;
      // EFEKT-BAGLA: ad başına `kenarPaylari` (zemin dokusu alanı doldursun; rozetlerde sayfanın `kenarPayi`) ve `siyahlar` (ad başına siyah eşiği, pus).
      const frames = await animate(c, spec.canlandirma[ad], S, spec.kenarPaylari?.[ad] ?? spec.kenarPayi ?? 1.45);
      result[ad] = { frames, fw: S, fh: S, dropped: 0, grid: frames.length };
    }
    return { result, report };
  }
  const per = spec.blokSatir ?? 1;
  if (spec.adlar.length * per !== spec.satir) throw new Error(`${report.file}: ${spec.adlar.length} ad × ${per} satır ≠ ${spec.satir}`);
  const result = {};
  for (let n = 0; n < spec.adlar.length; n++) {
    const ad = spec.adlar[n];
    // EFEKT-KESIM-1: `atla` (satır sayfada var ama kesilmez: yanlış çıkan çizim, yeniden üretilecek).
    if (spec.atla?.includes(ad)) continue;
    let ci = 0;
    const cells = g.slice(n * per, n * per + per).flatMap((r) => r.cols.map((c) => {
      ci++;
      let [x0, x1] = c; let [y0, y1] = r.y;
      // Kuyruk E4c: `ortaKare` (opak zemin dokusu: hücrenin ortasından kısa kenar boyunda kare).
      if (spec.ortaKare?.includes(ad)) {
        const side = Math.min(x1 - x0, y1 - y0);
        x0 += Math.floor((x1 - x0 - side) / 2); y0 += Math.floor((y1 - y0 - side) / 2); x1 = x0 + side; y1 = y0 + side;
      }
      // GORSEL-KUCUK-ISLER: `siyahHucre` (ad → 1 tabanlı hücre → siyah eşiği; zemini tam siyah olmayan, kutu izi kalan kare).
      const black = spec.siyahHucre?.[ad]?.[String(ci)] ?? spec.siyahlar?.[ad] ?? spec.siyah ?? BLACK;
      const edge = spec.yumusatKenar?.[ad] ?? spec.yumusat?.[ad] ?? spec.yumusatKenar?.['*'] ?? spec.yumusat?.['*'] ?? 0;
      const cell = spec.anahtar?.[ad] ? keyCell(img, x0, y0, x1, y1, bg, spec.anahtar[ad], edge) : cellRgba(img, x0, y0, x1, y1, black, !!spec.opak?.includes(ad) && !spec.catlak?.[ad], spec.kazanc?.[ad]?.[String(ci)] ?? spec.kazanc?.[ad]?.['*'] ?? 1, edge, spec.catlak?.[ad] ?? null, !!spec.renkKoru?.includes(ad));
      if (spec.gama?.[ad]) gamma(cell, spec.gama[ad]);
      if (spec.renk?.[ad]) recolor(cell, spec.renk[ad]);
      // EFEKT-KESIM-2: `nesne[ad]` { '*': ortak ayar, '<1 tabanlı hücre>': fark ya da null (o karede nesne yok) }.
      const N = spec.nesne?.[ad];
      if (N && N[String(ci)] !== null) solid(img, x0, y0, cell, { ...N['*'], ...N[String(ci)] });
      return spec.kama ? wedge(cell, spec.kama) : cell;
    }));
    if (spec.kapat?.[ad]) closeLoop(cells, spec.kapat[ad]);
    // Sondaki boş kareler (ızgarada var, içerik yok) atılır.
    let count = cells.length;
    while (count > 1 && cells[count - 1].peak < emptyThr) count--;
    // Kuyruk A2: tabloda kare sınırı (ham sayfa değişmeden; alan-yildirim'in son iki karesi ateş közü).
    const cap = spec.kareSiniri?.[spec.adlar[n]];
    if (cap && cap < count) count = cap;
    // Kuyruk E4: tabloda başlangıç karesi (`kareBasla`: satırın ilk N karesi atılır; ör. ışının yalnız çıkış kıvılcımı olan ilk karesi döngüde titreme yapar).
    const skip = Math.min(spec.kareBasla?.[spec.adlar[n]] ?? 0, count - 1);
    // Kuyruk E4c: `sira` (1 tabanlı hücre sırası: kare atma ve ileri-geri döngü; ör. [1,2,3,2] → 4 kare ping-pong).
    const sira = spec.sira?.[ad];
    const used = sira ? sira.map((i) => cells[i - 1]) : cells.slice(skip, count);
    if (sira) count = cells.length;
    let fw; let fh; let frames;
    // EFEKT-KESIM-2: `kareler[ad]`: sayfada farklı düzenli satır (zincir şeridi).
    if ((spec.kareler?.[ad] ?? spec.kare) === 'serit') {
      // En-boy korunur; bütün karelerin içerik bandına (dikey) kırpılır, aynı pencere (titreme yok).
      let top = Infinity; let bot = -1;
      for (const c of used) for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.buf[(y * c.w + x) * 4 + 3] > 8) { top = Math.min(top, y); bot = Math.max(bot, y); }
      top = Math.max(0, top - 4); bot = Math.min(Math.min(...used.map((c) => c.h)) - 1, bot + 4);
      const cw = Math.min(...used.map((c) => c.w));
      const bs = spec.boyutlar?.[ad] ?? spec.boyut;
      fw = bs; fh = Math.max(8, Math.round(bs * (bot - top + 1) / cw));
      frames = await Promise.all(used.map((c) => sharp(c.buf, { raw: { width: c.w, height: c.h, channels: 4 } })
        .extract({ left: Math.floor((c.w - cw) / 2), top, width: cw, height: bot - top + 1 }).resize(fw, fh, { fit: 'fill' }).raw().toBuffer()));
      const fan = spec.yelpaze?.[ad];
      if (fan) { frames = frames.map((f) => fanFrame(f, fw, fh, bs, fan)); fh = bs; }
    } else {
      // Kare: hücreler en büyük kenarlı kare tuvale, hücre ortası tuval ortasına; sonra hedef boya.
      const S = Math.max(...used.map((c) => Math.max(c.w, c.h)));
      fw = fh = spec.boyutlar?.[ad] ?? spec.boyut;
      frames = await Promise.all(used.map(async (c) => {
        const canvas = Buffer.alloc(S * S * 4);
        let ox = Math.floor((S - c.w) / 2); let oy = Math.floor((S - c.h) / 2);
        // Kuyruk E4c: `ortala` (kare kendi içerik sınır kutusunun merkezine göre tuval ortasına; hücrede kaymış kareler hizalanır).
        if (spec.ortala?.includes(ad)) {
          let x0 = c.w; let x1 = -1; let y0 = c.h; let y1 = -1;
          for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.buf[(y * c.w + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
          if (x1 >= 0) { ox = Math.round(S / 2 - (x0 + x1 + 1) / 2); oy = Math.round(S / 2 - (y0 + y1 + 1) / 2); }
        }
        for (let y = 0; y < c.h; y++) {
          const ty = oy + y; if (ty < 0 || ty >= S) continue;
          const sx0 = Math.max(0, -ox); const sx1 = Math.min(c.w, S - ox);
          if (sx1 > sx0) c.buf.copy(canvas, (ty * S + ox + sx0) * 4, (y * c.w + sx0) * 4, (y * c.w + sx1) * 4);
        }
        return sharp(canvas, { raw: { width: S, height: S, channels: 4 } }).resize(fw, fh, { kernel: 'lanczos3' }).raw().toBuffer();
      }));
    }
    // EFEKT-KESIM-2: `nabiz[ad]` { olcek, sonuk }: neredeyse aynı karelere hafif büyüme-küçülme ve parlaklık nabzı (döngüde dikişsiz).
    if (spec.nabiz?.[ad]) frames = pulse(frames, fw, fh, spec.nabiz[ad]);
    result[spec.adlar[n]] = { frames, fw, fh, dropped: cells.length - count, grid: cells.length };
  }
  return { result, report };
}

/**
 * `koru` (kesim kaydında ad listesi): şerit ham sayfadan bayt bayt üretilemiyor (kesimden sonra işlenmiş); dosya varsa üzerine yazılmaz,
 * kaydı yine üretilir. Bilerek yenilemek için ad listeden çıkarılır.
 */
export const keepsFile = (spec, ad, file) => !!spec.koru?.includes(ad) && fs.existsSync(file);

/** Kareleri yatay şeride birleştirip webp yazar. */
export async function writeStrip(outFile, { frames, fw, fh }) {
  const strip = Buffer.alloc(fw * frames.length * fh * 4);
  frames.forEach((f, i) => { for (let y = 0; y < fh; y++) f.copy(strip, (y * fw * frames.length + i * fw) * 4, y * fw * 4, (y + 1) * fw * 4); });
  await sharp(strip, { raw: { width: fw * frames.length, height: fh, channels: 4 } }).webp({ quality: 86, alphaQuality: 90, effort: 5 }).toFile(outFile);
}

/** Macenta zeminli ikon sayfası: eşit ızgara, her hücre sprite-ice anahtarıyla temizlenip 128 px kareye ortalanır. */
export async function sliceIcons(file, spec, outDir, processSprite) {
  const meta = await sharp(file).metadata();
  const cw = meta.width / spec.sutun; const ch = meta.height / spec.satir;
  const out = [];
  for (let i = 0; i < spec.adlar.length; i++) {
    if (spec.atla?.includes(spec.adlar[i])) continue;
    const r = Math.floor(i / spec.sutun); const c = i % spec.sutun;
    const left = Math.round(c * cw); const top = Math.round(r * ch);
    const cell = await sharp(file).extract({ left, top, width: Math.round((c + 1) * cw) - left, height: Math.round((r + 1) * ch) - top }).png().toBuffer();
    const p = await processSprite(cell, { size: spec.boyut - 8, tol: spec.tolerans ?? 70 });
    const name = `efekt-${spec.onek ?? 'ikon'}-${spec.adlar[i]}`;
    await sharp({ create: { width: spec.boyut, height: spec.boyut, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: p.buffer, gravity: 'centre' }]).webp({ lossless: true }).toFile(path.join(outDir, `${name}.webp`));
    out.push({ id: spec.adlar[i], name, w: p.width, h: p.height, warnings: p.warnings });
  }
  return out;
}

/** Kuyruk E2: kesim sonrası kontrol görseli (iletişim kâğıdı): her şerit bir satır, koyu gri zeminde, karelerin arası çizgili. */
export async function contactSheet(file, strips, { bg = { r: 40, g: 40, b: 46 }, h = 96 } = {}) {
  const rows = [];
  for (const s of strips) {
    const fw = Math.round(h * s.fw / s.fh);
    const frames = await Promise.all(s.frames.map((f) => sharp(f, { raw: { width: s.fw, height: s.fh, channels: 4 } }).resize(fw, h).png().toBuffer()));
    rows.push({ fw, frames });
  }
  const W = Math.max(...rows.map((r) => (r.fw + 4) * r.frames.length)) + 4; const H = rows.length * (h + 4) + 4;
  const comp = [];
  rows.forEach((r, i) => r.frames.forEach((f, k) => comp.push({ input: f, left: 4 + k * (r.fw + 4), top: 4 + i * (h + 4) })));
  await sharp({ create: { width: W, height: H, channels: 4, background: { ...bg, alpha: 1 } } }).composite(comp).png().toFile(file);
}

/**
 * Kesim sonucundan efekt kaydı (saf; `importEffects` ve gidiş-dönüş testi aynı işlevi kullanır). `r`: { frames (uzunluğu), fw, fh }.
 * Alan sırası dosyadaki sıradır (tek satır kayıt; fark çıkmasın). Kesim tablosundan gelen ad → değer alanları: kullanilmiyor, sabit,
 * alfa ve ton (deprem yarığı: bilgi alanları, uygulama okumaz). `klasor` alanlı sayfada sonda `yol`.
 */
export function effectRecord(sheet, spec, ad, r) {
  const name = `efekt-${ad}`;
  return {
    kare: r.frames.length, sure: r.frames.length * (spec.kareMsler?.[ad] ?? spec.kareMs), tur: spec.turler?.[ad] ?? spec.tur, karisim: spec.opak?.includes(ad) || spec.normal?.includes(ad) ? 'normal' : 'screen', yon: spec.yonler?.[ad] ?? null,
    en: r.fw, boy: r.fh, dongu: spec.donguler?.[ad] ?? !!spec.dongu, kaynak: `${sheet}`, ...(spec.ortusme ? { ortusme: spec.ortusme } : {}),
    // Kuyruk E4: içe aktarılan ama hiçbir büyüye bağlanmayan şerit (kullanıcı kararı; kayıtta işaretli).
    ...(spec.kullanilmiyor?.includes(ad) ? { kullanilmiyor: true } : {}),
    // Kuyruk E4c: hareket azaltmada gösterilecek kare (0 tabanlı; yoksa ortadaki).
    ...(spec.sabit?.[ad] !== undefined ? { sabit: spec.sabit[ad] } : {}),
    // Kesim tablosundaki bilgi alanları (eskiden kayda elle eklenmişti; tam kesimde kayboluyordu).
    ...(spec.alfa?.[ad] !== undefined ? { alfa: spec.alfa[ad] } : {}),
    ...(spec.ton?.[ad] !== undefined ? { ton: spec.ton[ad] } : {}),
    // EFEKT-KESIM-1: ışın parçaları dönüşümlü aynalanır (parçanın iki ucu uyuşmayan şerit dikişsiz döşenir).
    ...(spec.ayna?.includes(ad) ? { ayna: true } : {}),
    // EFEKT-KESIM-2: kareler tek uzun şeridin ardışık parçaları; ışın boyunca i. parça i. kareyi gösterir.
    ...(spec.ardisik?.includes(ad) ? { ardisik: true } : {}),
    ...(spec.klasor ? { yol: `${spec.klasor}/${name}` } : {}),
  };
}

/** Tek satır kayıt biçimi (`{ "a": 1, "b": 2 }`). */
const oneLine = (v) => JSON.stringify(v).replace(/^\{/, '{ ').replace(/\}$/, ' }').replace(/":/g, '": ').replace(/,"/g, ', "');

/** `data/efekt-e2.json` metni (saf): kayıtlar ada göre sıralı, tek satır. */
export function e2Text(efektler, simgeler) {
  const sorted = Object.entries(efektler).sort(([a], [b]) => a.localeCompare(b));
  const block = `{\n${sorted.map(([k, v]) => `    ${JSON.stringify(k)}: ${oneLine(v)}`).join(',\n')}\n  }`;
  const simg = Object.entries(simgeler).map(([k, v]) => `    ${JSON.stringify(k)}: ${oneLine(v)}`).join(',\n');
  return `{\n  "not": "Kuyruk E2 (npm run sprite-ice -- --efekt üretir; elle düzenlenmez): data/efekt-kesim.json'da klasor alanlı sayfaların kayıtları. efektler: sprite-esleme efektler ile aynı biçim + yol (public/ altındaki yol, uzantısız). simgeler: ikon sayfası öneki → ad → yol (128 px, macenta anahtarla). Yalnızca tembel efekt parçası (src/ui/fx/) okur.",\n  "efektler": ${block},\n  "simgeler": {\n${simg}\n  }\n}\n`;
}

/** `--efekt` kipi: kesim tablosundaki her sayfa (ad eşleşmesi uzantıdan bağımsız). */
/** `processSprite`: sprite-ice'ın macenta anahtarlı temizleyicisi (döngüsel içe aktarma olmasın diye parametre). */
/**
 * Kuyruk E2: `klasor` alanlı sayfa (E2 sayfaları) `public/<klasor>/`'e yazılır ve kaydı `data/efekt-e2.json`'a gider
 * (`efektler` + ikon sayfalarında `simgeler[onek]`; yalnızca tembel efekt parçası okur, ana paket büyümez). `kontrol`: verilirse
 * her sayfanın kontrol görseli `<kontrol>/<sayfa>.png`. `yalniz` (EFEKT-KESIM-2): yalnız bu `klasor` sayfaları kesilir; öteki kayıtlar ve
 * sprite-esleme olduğu gibi kalır.
 */
export async function importEffects({ src = 'assets-ham/efekt', out = 'public/sprites', table = 'data/efekt-kesim.json', esleme = 'data/sprite-esleme.json',
  e2File = 'data/efekt-e2.json', publicDir = 'public', kontrol = null, yalniz = null, processSprite } = {}) {
  const T = JSON.parse(fs.readFileSync(table, 'utf8'));
  if (!fs.existsSync(src)) { console.log(`${src} yok; işlenecek efekt sayfası yok.`); return null; }
  const files = fs.readdirSync(src).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
  const byName = new Map(files.map((f) => [f.replace(/\.(png|jpe?g|webp)$/i, '').toLowerCase(), f]));
  fs.mkdirSync(out, { recursive: true });
  if (kontrol) fs.mkdirSync(kontrol, { recursive: true });
  const records = {}; const icons = {}; const missing = []; const notes = [];
  const e2 = { efektler: {}, simgeler: {} };
  for (const s of yalniz ?? []) if (!T.sayfalar[s]?.klasor) throw new Error(`--yalniz ${s}: kesim tablosunda klasor alanlı sayfa değil`);
  for (const [sheet, spec] of Object.entries(T.sayfalar)) {
    if (yalniz && !yalniz.includes(sheet)) { byName.delete(sheet); continue; }
    const f = byName.get(sheet);
    if (!f) { missing.push(sheet); continue; }
    byName.delete(sheet);
    const file = path.join(src, f);
    const dir = spec.klasor ? path.join(publicDir, spec.klasor) : out;
    fs.mkdirSync(dir, { recursive: true });
    if (spec.ikon) {
      const list = await sliceIcons(file, spec, dir, processSprite);
      for (const ic of list) {
        if (spec.klasor) (e2.simgeler[spec.onek] ??= {})[ic.id] = `${spec.klasor}/${ic.name}`;
        else icons[ic.id] = ic.name;
        console.log(`${f} → ${ic.name}.webp (${ic.w}×${ic.h} içerik)${ic.warnings.length ? ` ⚠ ${ic.warnings.join('; ')}` : ''}`);
      }
      if (kontrol) {
        const imgs = await Promise.all(list.map((ic) => sharp(path.join(dir, `${ic.name}.webp`)).raw().toBuffer()));
        await contactSheet(path.join(kontrol, `${sheet}.png`), Array.from({ length: Math.ceil(imgs.length / spec.sutun) }, (_, r) =>
          ({ frames: imgs.slice(r * spec.sutun, (r + 1) * spec.sutun), fw: spec.boyut, fh: spec.boyut })), { bg: { r: 70, g: 70, b: 78 } });
      }
      continue;
    }
    const { result, report } = await sliceSheet(file, spec, T.bosEsik);
    console.log(`${f} ${report.size}: ${report.rows} satır × ${spec.sutunlar ? `[${report.cols.join(',')}]` : report.cols[0]} sütun`);
    if (kontrol) await contactSheet(path.join(kontrol, `${sheet}.png`), Object.values(result));
    for (const [ad, r] of Object.entries(result)) {
      const name = `efekt-${ad}`;
      const outFile = path.join(dir, `${name}.webp`);
      const kept = keepsFile(spec, ad, outFile);
      if (!kept) await writeStrip(outFile, r);
      if (r.dropped) notes.push(`${name}: ızgarada ${r.grid} kare, sondaki ${r.dropped} kare atıldı (boş ya da kare sınırı) → ${r.frames.length}`);
      const rec = effectRecord(sheet, spec, ad, r);
      if (spec.klasor) e2.efektler[name] = rec;
      else records[name] = rec;
      console.log(`  ${name}.webp ${r.frames.length} kare ${r.fw}×${r.fh}${r.dropped ? ` (sondaki ${r.dropped} kare atıldı: boş ya da kare sınırı)` : ''}${kept ? ' (koru: var olan dosya yazılmadı)' : ''}`);
    }
  }
  if (yalniz) {
    const old = JSON.parse(fs.readFileSync(e2File, 'utf8'));
    e2.efektler = { ...Object.fromEntries(Object.entries(old.efektler).filter(([, r]) => !yalniz.includes(r.kaynak))), ...e2.efektler };
    e2.simgeler = { ...old.simgeler, ...e2.simgeler };
    fs.writeFileSync(e2File, e2Text(e2.efektler, e2.simgeler));
    return { records, icons, missing, unmatched: [], notes, e2 };
  }
  // Elle biçimlenmiş dosya korunur: üretilen bölümler en sonda (varsa önce kesilir), kayıtlar tek satır.
  const text = fs.readFileSync(esleme, 'utf8');
  const cut = text.indexOf(',\n  "efektNotu"');
  const head = (cut >= 0 ? text.slice(0, cut) : text.slice(0, text.lastIndexOf('}'))).replace(/\s+$/, '');
  const one = (v) => JSON.stringify(v).replace(/^\{/, '{ ').replace(/\}$/, ' }').replace(/":/g, '": ').replace(/,"/g, ', "');
  const block = (o, ind = '  ') => `{\n${Object.entries(o).map(([k, v]) => `${ind}  ${JSON.stringify(k)}: ${typeof v === 'object' ? one(v) : JSON.stringify(v)}`).join(',\n')}\n${ind}}`;
  // Üretilen bölümlerden sonraki elle/başka betikle yazılmış anahtarlar (ör. `seyirci`) aynen korunur.
  const at = text.indexOf('\n  "efektIkonlari"');
  const tail = at >= 0 ? text.slice(text.indexOf('\n  }', at) + 4) : '\n}\n';
  const E = {};
  E.efektNotu = 'Görev E1 (npm run sprite-ice -- --efekt üretir; elle düzenlenmez): efekt-<ad> → kare sayısı, toplam süre (ms), tür, karışım (screen: siyah zeminli sayfa, parlaklıktan alfa), yön (şeridin baktığı yön; null yönsüz), kare boyu (en×boy px), döngü, kaynak sayfa; ışında ortusme parçaların üst üste binme oranı. efektIkonlari: durum (SRD adı küçük harf) → ikon sprite adı (128 px, macenta anahtarla).';
  E.efektler = Object.fromEntries(Object.entries(records).sort(([a], [b]) => a.localeCompare(b)));
  E.efektIkonlari = icons;
  fs.writeFileSync(esleme, `${head},\n  "efektNotu": ${JSON.stringify(E.efektNotu)},\n  "efektler": ${block(E.efektler)},\n  "efektIkonlari": ${block(E.efektIkonlari)}${tail}`);
  JSON.parse(fs.readFileSync(esleme, 'utf8'));
  // Kuyruk E2 kayıtları: ayrı dosya (tembel efekt parçası).
  fs.writeFileSync(e2File, e2Text(e2.efektler, e2.simgeler));
  JSON.parse(fs.readFileSync(e2File, 'utf8'));
  for (const m of T.mevcut ?? []) byName.delete(m);
  const unmatched = [...byName.values()];
  return { records, icons, missing, unmatched, notes, e2 };
}
