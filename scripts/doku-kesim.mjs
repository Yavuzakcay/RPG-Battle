// Görev YUZEY-HEX-2: yüzey dokuları (`npm run sprite-ice -- --doku [--boyut N] [--kaynak klasör]`).
// assets-ham/sprite/doku/*.jpg → public/sprites/doku/<ad>.webp. Dokular dikişsiz döşenir: kenar kırpma, soldurma,
// bulanıklaştırma yok; yalnız küçültme (kare dokular `--boyut`, varsayılan 512; geçiş şeridi 512×1024, dikey döşenir).
// Ağ (yuzey-ag-*): siyah zemin parlaklıktan alfaya, iplik rengi ön çarpımdan geri, alfa 1–2 px genişletilip kenarda hafif
// koyu gölge (döşeme kesintisiz kalsın diye genişletme sarmalı). Rapor: boyut, bayt, dikiş farkı (kenar sütun/satır farkı
// ÷ iç komşu farkı; ≈1 kesintisiz).
// Görev YUZEY-GECIS-SERITLERI: geçiş şeritleri `gecis-<sol>-<sag>[-<n>]` (sol/sağ görseldeki gerçek yön). (1) Aynı çiftin
// birden çok adayı (`gecis-buz-alev`, `gecis-buz-alev-2`) varsa her yüzün ortalama rengi (yan şerit, CIELAB) o türün kare
// dokularıyla (`yuzey-<tür>-*` çıktısı) karşılaştırılır, ΔE toplamı en küçük aday `gecis-<sol>-<sag>.webp` olarak yazılır,
// diğeri yazılmaz (rapor). (2) Kesimden önce yatay dikiş çizgisi aranır (Gemini'nin üst-alt yansıtma izi): satır farkı yerel
// ortancanın `DIKIS.esik` katından büyük ve sütunların `DIKIS.genis` payından fazlasında komşu satırlardan keskin olan tek
// satır, yükseklikte `DIKIS.aralik` içinde; bulunursa görsel o satırın üstünde kırpılır (alttaki ince parça atılır; şerit
// dikey aynalı döşendiğinden yeni alt kenar aynasıyla kesintisiz buluşur) ve 512×1024'e eşit ölçeklenir (dikey esneme raporda).
// (3) Dikiş yoksa ~1:2 oran ortadan kırpılarak (cover) 512×1024.
// Görev YUZEY-GAZ-DOKU: gaz kaynakları (`data/gaz-doku.json` `gazlar.<gaz>.kaynak`: buhar.jpg, sis.jpg, zehir.jpg, duman.jpg)
// ayrı yoldan: sarmalı küçültme (+ isteğe bağlı sarmalı bulanıklık), parlaklık → alfa (seyrek/yoğun eşik), 4 dikişsizliği koruyan
// kesim → public/sprites/doku/gaz-<gaz>-<seyrek|yogun>-<n>.webp; rapor kesim başına dikiş oranı, ortalama alfa, bayt.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { alphaStats, applyCut, gasAlpha, healSeams, lumPercentiles, seamRatioRgb, seamRatioRgba } from './lib/gaz-doku.mjs';

const NAME_RE = /^(yuzey|gecis)-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ATLA = /^yuzey-warning-/;
/** Geçiş şeritleri: en × boy (dikey döşenir). */
const SERIT = { w: 512, h: 1024 };
/** Yatay dikiş çizgisi araması (geçiş şeritleri): yükseklik aralığı (pay), yerel ortanca penceresi (satır), eşik (kat), çizginin
 * kapsaması gereken sütun payı, sütun başına keskinlik katı. */
const DIKIS = { aralik: [0.55, 0.98], pencere: 32, esik: 3, genis: 0.5, sutunKat: 1.6, adim: 2 };
/** Aday seçimi: yüzün ortalama rengi için kenardan alınan sütun payı. */
const YUZ_PAY = 0.2;
/** Ağ: parlaklık eşiği (altı tam saydam) ve doyma (üstü tam opak), genişletme yarıçapı (px), gölge opaklığı ve rengi. */
const AG = { esik: 14, doyma: 150, genis: 1.6, golge: 0.42, golgeRenk: [18, 16, 14] };

/** Dikiş ölçüsü: sol↔sağ ve üst↔alt kenar farkının, iç komşu sütun/satır farkına oranı (RGB ortalama mutlak fark). */
function seamRatio(data, w, h, ch) {
  const d = (i, j) => Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) + Math.abs(data[i + 2] - data[j + 2]);
  let edgeX = 0, inX = 0, edgeY = 0, inY = 0;
  for (let y = 0; y < h; y++) {
    edgeX += d((y * w) * ch, (y * w + w - 1) * ch);
    inX += d((y * w + w / 2 - 1) * ch, (y * w + w / 2) * ch);
  }
  for (let x = 0; x < w; x++) {
    edgeY += d(x * ch, ((h - 1) * w + x) * ch);
    inY += d(((h / 2 - 1) * w + x) * ch, ((h / 2) * w + x) * ch);
  }
  return { x: edgeX / Math.max(1, inX), y: edgeY / Math.max(1, inY) };
}

/** sRGB (0–255) → CIELAB (D65). */
function lab([r, g, b]) {
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (t * 24389 / 27 + 16) / 116);
  const x = f((R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047), y = f(R * 0.2126 + G * 0.7152 + B * 0.0722), z = f((R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Görselin [x0, x1) sütunlarının ortalama rengi (RGB, 3 kanal). */
function meanRgb(data, w, h, x0, x1) {
  const s = [0, 0, 0]; let n = 0;
  for (let y = 0; y < h; y++) for (let x = x0; x < x1; x++) { const i = (y * w + x) * 3; s[0] += data[i]; s[1] += data[i + 1]; s[2] += data[i + 2]; n++; }
  return s.map((v) => v / Math.max(1, n));
}
/** Türün kare dokularının (çıktı klasöründe `yuzey-<tür>-*.webp`) ortalama rengi (CIELAB); yoksa null. */
async function kindLab(out, kind) {
  const files = fs.existsSync(out) ? fs.readdirSync(out).filter((f) => f.startsWith(`yuzey-${kind}-`) && f.endsWith('.webp')) : [];
  if (!files.length) return null;
  const labs = [];
  for (const f of files) {
    const { data, info } = await sharp(path.join(out, f)).flatten({ background: '#000' }).removeAlpha().resize(64, 64, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
    labs.push(lab(meanRgb(data, info.width, info.height, 0, info.width)));
  }
  return [0, 1, 2].map((k) => labs.reduce((n, l) => n + l[k], 0) / labs.length);
}
/** Şerit adayının iki yüzünün kare dokulara uzaklığı (ΔE toplamı; yüz başına ayrıntı). */
async function stripScore(file, a, b, out) {
  const { data, info } = await sharp(file).removeAlpha().resize(128, 256, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  const px = Math.round(info.width * YUZ_PAY);
  const sides = [[a, meanRgb(data, info.width, info.height, 0, px)], [b, meanRgb(data, info.width, info.height, info.width - px, info.width)]];
  const parts = [];
  for (const [kind, rgb] of sides) {
    const ref = await kindLab(out, kind);
    if (ref) parts.push({ kind, dE: dE(lab(rgb), ref) });
  }
  return { total: parts.reduce((n, p) => n + p.dE, 0), parts };
}

/**
 * Yatay dikiş çizgisi (geçiş şeritleri): `adim` satır aralıklı fark (JPEG/ölçekleme çizgiyi 1–2 satıra yayar) yerel ortancanın
 * `esik` katından büyük ve sütunların `genis` payında, `adim + 1` satır ötedeki farklardan `sutunKat` kat keskin (düz, bütün
 * eni kesen çizgi; doğal desen değil). En güçlü adayın çizgi satırı ya da null. Girdi RGB.
 */
export function findSeamRow(data, w, h, o = DIKIS) {
  const g = o.adim;
  const px = (x, y) => (y * w + x) * 3;
  const diff = (x, y) => Math.abs(data[px(x, y)] - data[px(x, y + g)]) + Math.abs(data[px(x, y) + 1] - data[px(x, y + g) + 1]) + Math.abs(data[px(x, y) + 2] - data[px(x, y + g) + 2]);
  const n = h - g;
  const rows = Array.from({ length: n }, (_, y) => { let s = 0; for (let x = 0; x < w; x++) s += diff(x, y); return s / w; });
  const off = g + 1;
  let best = null;
  for (let y = Math.max(off, Math.floor(h * o.aralik[0])); y < Math.min(n - off, Math.ceil(h * o.aralik[1])); y++) {
    const win = [];
    for (let k = -o.pencere; k <= o.pencere; k++) if (Math.abs(k) > g + 1 && y + k >= 0 && y + k < n) win.push(rows[y + k]);
    win.sort((p, q) => p - q);
    const med = win[win.length >> 1] || 1e-6;
    const ratio = rows[y] / med;
    if (ratio < o.esik) continue;
    // Yerel tepe: komşu satırların tepesi tek sayılır.
    if (rows[y] < rows[y - 1] || rows[y] < rows[y + 1]) continue;
    let sharp = 0;
    for (let x = 0; x < w; x++) {
      const near = Math.max(diff(x, y - off), diff(x, y + off));
      if (diff(x, y) > o.sutunKat * Math.max(near, 6)) sharp++;
    }
    if (sharp / w < o.genis) continue;
    if (!best || ratio > best.ratio) best = { y: y + Math.ceil(g / 2), ratio, cover: sharp / w };
  }
  return best;
}

/** Ağ: parlaklık → alfa, ön çarpımdan renk, sarmalı genişletme + gölge. Girdi RGB (3 kanal), çıktı RGBA. */
function webAlpha(rgb, w, h) {
  const n = w * h;
  const a = new Float32Array(n);
  const out = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    const L = Math.max(r, g, b);
    a[i] = Math.min(1, Math.max(0, (L - AG.esik) / (AG.doyma - AG.esik)));
  }
  // Disk genişletme (sarmalı: doku kesintisiz kalır).
  const R = Math.ceil(AG.genis);
  const offs = [];
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (Math.hypot(dx, dy) <= AG.genis) offs.push([dx, dy]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    let m = 0;
    for (const [dx, dy] of offs) { const v = a[((y + dy + h) % h) * w + ((x + dx + w) % w)]; if (v > m) m = v; }
    const sa = a[i], s = m * AG.golge;
    const oa = sa + s * (1 - sa);
    const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2];
    // Siyah zemin üstündeki renk ön çarpımlıdır: renk = rgb / alfa (en çok 255).
    const un = (v) => Math.min(255, sa > 0.02 ? v / sa : v);
    const mix = (v, k) => (oa > 0 ? (un(v) * sa + AG.golgeRenk[k] * s * (1 - sa)) / oa : 0);
    out[i * 4] = Math.round(mix(r, 0)); out[i * 4 + 1] = Math.round(mix(g, 1)); out[i * 4 + 2] = Math.round(mix(b, 2));
    out[i * 4 + 3] = Math.round(oa * 255);
  }
  return out;
}

/**
 * Geçiş şeridi adayları: `gecis-<a>-<b>[-<n>]` aynı çiftte gruplanır; birden çok aday varsa yüz renkleri kare dokulara en
 * yakın olan seçilir. Dönen: ad → { file, a, b, score?, others } (diğer adaylar yazılmaz).
 */
async function pickStrips(src, files, out) {
  const groups = new Map();
  for (const f of files) {
    const name = f.replace(/\.(png|jpe?g)$/i, '').toLowerCase();
    const m = /^gecis-([a-z]+)-([a-z]+)(?:-(\d+))?$/.exec(name);
    if (!m) continue;
    const key = `gecis-${m[1]}-${m[2]}`;
    (groups.get(key) ?? groups.set(key, { a: m[1], b: m[2], list: [] }).get(key)).list.push(f);
  }
  const chosen = new Map();
  for (const [key, g] of groups) {
    if (g.list.length === 1) { chosen.set(key, { file: g.list[0], a: g.a, b: g.b, others: [] }); continue; }
    const scored = [];
    for (const f of g.list) scored.push({ f, ...(await stripScore(path.join(src, f), g.a, g.b, out)) });
    scored.sort((p, q) => p.total - q.total);
    for (const sc of scored) console.log(`  ${key} adayı ${sc.f}: ${sc.parts.map((p) => `${p.kind} ΔE ${p.dE.toFixed(1)}`).join(', ') || 'karşılaştıracak doku yok'} (toplam ${sc.total.toFixed(1)})`);
    chosen.set(key, { file: scored[0].f, a: g.a, b: g.b, score: scored[0], others: scored.slice(1).map((x) => x.f) });
    console.log(`  ${key}: ${scored[0].f} seçildi; kullanılmayan ${scored.slice(1).map((x) => x.f).join(', ')}`);
  }
  return chosen;
}

/** Geçiş şeridi kesimi: dikiş araması → kırpma, yoksa ortadan 1:2; çıktı RGB 512×1024. */
async function cutStrip(file) {
  const meta = await sharp(file).metadata();
  // Arama kaynak çözünürlüğünde (ölçekleme çizgiyi yaymasın).
  const ww = meta.width, wh = meta.height;
  const { data: work } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const seam = findSeamRow(work, ww, wh);
  let img = sharp(file).removeAlpha();
  let note = '';
  if (seam) {
    const cutH = Math.floor((seam.y / wh) * meta.height) - 1;
    img = sharp(await img.extract({ left: 0, top: 0, width: meta.width, height: cutH }).toBuffer());
    const stretch = (SERIT.h / SERIT.w) / (cutH / meta.width);
    img = img.resize(SERIT.w, SERIT.h, { fit: 'fill', kernel: 'lanczos3' });
    note = `dikiş %${((seam.y / wh) * 100).toFixed(1)} (oran ${seam.ratio.toFixed(1)}, sütun %${(seam.cover * 100).toFixed(0)}): üstünde kırpıldı, dikey esneme %${((stretch - 1) * 100).toFixed(1)}`;
  } else {
    img = img.resize(SERIT.w, SERIT.h, { fit: 'cover', position: 'centre', kernel: 'lanczos3' });
    const oran = (meta.width / meta.height) / (SERIT.w / SERIT.h);
    note = `dikiş yok; ortadan 1:2 kırpma${Math.abs(oran - 1) > 0.005 ? ` (oran sapması %${((oran - 1) * 100).toFixed(1)})` : ''}`;
  }
  const { data } = await img.raw().toBuffer({ resolveWithObject: true });
  return { data, meta, seam, note };
}

/** Sarmalı küçültme (kenar payı dikişsiz kaynağın karşı kenarından; döşeme kesintisiz kalır), isteğe bağlı sarmalı Gauss. RGB. */
async function wrapResize(file, size, blur) {
  const meta = await sharp(file).metadata();
  const pad = Math.ceil(meta.width / size) * 8;
  const big = size + 2 * Math.round((pad * size) / meta.width);
  const m = (big - size) / 2;
  // sharp'ta resize extend'den önce işler: iki ayrı adım.
  const ext = await sharp(file).removeAlpha().extend({ top: pad, bottom: pad, left: pad, right: pad, extendWith: 'repeat' }).png().toBuffer();
  let buf = await sharp(ext).resize(big, big, { fit: 'fill', kernel: 'lanczos3' }).raw().toBuffer();
  // Bulanıklık da sarmalı: çerçeve payı ölçeklenmiş görselde de karşı kenardan (m ≥ 3σ).
  if (blur > 0) buf = await sharp(buf, { raw: { width: big, height: big, channels: 3 } }).blur(blur).raw().toBuffer();
  if (buf.length !== big * big * 3) throw new Error(`wrapResize: beklenmeyen boyut (${buf.length})`);
  return sharp(buf, { raw: { width: big, height: big, channels: 3 } }).extract({ left: m, top: m, width: size, height: size }).raw().toBuffer();
}

/** Görev YUZEY-GAZ-DOKU: gaz dokuları (ayarlar data/gaz-doku.json). Dönen: üretilen dosyaların raporu. */
export async function importGasTextures({ src, out, cfg }) {
  const made = [];
  const S = cfg.boyut;
  for (const [gaz, o] of Object.entries(cfg.gazlar)) {
    const file = path.join(src, o.kaynak);
    if (!fs.existsSync(file)) { console.warn(`${file} yok; ${gaz} gaz dokusu atlandı`); continue; }
    const meta = await sharp(file).metadata();
    if (meta.width !== meta.height) console.warn(`${o.kaynak}: kare değil (${meta.width}×${meta.height}); kare ölçeklenir`);
    const raw = await wrapResize(file, S, o.bulanik ?? 0);
    // Kaynak kenarı kesintisiz değilse (oran eşiğin üstünde) o eksende kenar bandı onarımı.
    const sr = seamRatioRgb(raw, S, S);
    const axes = ['x', 'y'].filter((a) => sr[a] > cfg.dikisOnarim.esik);
    const rgb = axes.length ? healSeams(raw, S, axes, cfg.dikisOnarim.bant) : raw;
    if (axes.length) console.log(`  ${o.kaynak}: kaynak dikişi x ${sr.x.toFixed(2)} y ${sr.y.toFixed(2)} → ${axes.join(', ')} ekseninde kenar bandı onarıldı (%${(cfg.dikisOnarim.bant * 100).toFixed(0)})`);
    const range = lumPercentiles(rgb, cfg.yuzdelik);
    for (const yog of ['seyrek', 'yogun']) {
      const rgba = gasAlpha(rgb, S, S, { ...o, ...o[yog] }, range);
      for (const cut of cfg.kesimler) {
        const px = applyCut(rgba, S, 4, cut);
        const name = `gaz-${gaz}-${yog}-${cut.n}`;
        const buf = await sharp(px, { raw: { width: S, height: S, channels: 4 } }).webp({ quality: cfg.kalite, alphaQuality: cfg.alfaKalite, effort: 5 }).toBuffer();
        fs.writeFileSync(path.join(out, `${name}.webp`), buf);
        const seam = seamRatioRgba(px, S, S);
        const st = alphaStats(px);
        made.push({ name, w: S, h: S, bytes: buf.length, seam, alfa: st.alfa, renk: st.renk, src: `${meta.width}×${meta.height}` });
        console.log(`${o.kaynak} → ${out}/${name}.webp ${S}×${S} ${(buf.length / 1024).toFixed(0)} kB; dikiş x ${seam.x.toFixed(2)} y ${seam.y.toFixed(2)}; ort. alfa ${st.alfa.toFixed(2)}, görünür renk rgb(${st.renk.join(',')})`);
      }
    }
  }
  return made;
}

export async function importTextures({ src = 'assets-ham/sprite/doku', out = 'public/sprites/doku', size = 512, quality = 82 } = {}) {
  if (!fs.existsSync(src)) { console.log(`${src} yok; işlenecek doku yok.`); return []; }
  fs.mkdirSync(out, { recursive: true });
  const made = [];
  // Görev YUZEY-GAZ-DOKU: gaz kaynakları kendi yolundan (ad kuralı dışında: buhar.jpg, sis.jpg…).
  const gasCfg = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../data/gaz-doku.json', import.meta.url)), 'utf8'));
  const gasSrc = new Set(Object.values(gasCfg.gazlar).map((o) => o.kaynak.toLowerCase()));
  made.push(...await importGasTextures({ src, out, cfg: gasCfg }));
  const all = fs.readdirSync(src).filter((x) => /\.(png|jpe?g)$/i.test(x) && !gasSrc.has(x.toLowerCase())).sort();
  // Kare dokular önce (şerit adayı seçimi bu çalıştırmada yazılan doku renklerine bakar), şeritler sonra.
  const isStrip = (f) => /^gecis-/i.test(f);
  const skip = new Set();
  const one = async (f) => {
    if (skip.has(f)) { console.log(`${f}: aynı çiftin seçilmeyen adayı; yazılmadı`); return; }
    let name = f.replace(/\.(png|jpe?g)$/i, '').toLowerCase();
    if (!NAME_RE.test(name)) { console.warn(`${f}: ad kuralına uymuyor (yuzey-<tür>-<n> ya da gecis-<a>-<b>); atlandı`); return; }
    // Uyarı (warning) altıgeni doku değil, çerçeveli karo (işaret katmanı): bu kipte kesilmez.
    if (ATLA.test(name)) { console.warn(`${f}: işaret karosu, doku kipinde kesilmez; atlandı`); return; }
    const serit = name.startsWith('gecis-');
    // Şerit adayı (`-<n>` ekli) çiftin adıyla yazılır.
    if (serit) name = name.replace(/^(gecis-[a-z]+-[a-z]+)-\d+$/, '$1');
    const [W, H] = serit ? [SERIT.w, SERIT.h] : [size, size];
    // Kare dokular kırpmasız kareye; şerit `cutStrip` (dikiş → kırpma, yoksa ortadan 1:2).
    const meta = await sharp(path.join(src, f)).metadata();
    const cut = serit ? await cutStrip(path.join(src, f)) : null;
    const data = cut ? cut.data : (await sharp(path.join(src, f)).removeAlpha().resize(W, H, { fit: 'fill', kernel: 'lanczos3' }).raw().toBuffer({ resolveWithObject: true })).data;
    const web = name.startsWith('yuzey-ag-');
    const pixels = web ? webAlpha(data, W, H) : data;
    const ch = web ? 4 : 3;
    const buf = await sharp(pixels, { raw: { width: W, height: H, channels: ch } }).webp(web ? { quality: 86, alphaQuality: 90, effort: 5 } : { quality, effort: 5 }).toBuffer();
    fs.writeFileSync(path.join(out, `${name}.webp`), buf);
    const seam = seamRatio(data, W, H, 3);
    const oran = (meta.width / meta.height) / (W / H);
    made.push({ name, w: W, h: H, bytes: buf.length, seam, src: `${meta.width}×${meta.height}`, oranSapma: oran, ...(cut ? { kesim: cut.note, kaynak: f } : {}) });
    console.log(`${f} (${meta.width}×${meta.height}) → ${out}/${name}.webp ${W}×${H} ${(buf.length / 1024).toFixed(0)} kB; dikiş x ${seam.x.toFixed(2)} y ${seam.y.toFixed(2)}${cut ? `; ${cut.note}` : Math.abs(oran - 1) > 0.02 ? `; oran sapması ${((oran - 1) * 100).toFixed(1)}%` : ''}`);
  };
  for (const f of all.filter((x) => !isStrip(x))) await one(f);
  const strips = await pickStrips(src, all.filter(isStrip).filter((f) => NAME_RE.test(f.replace(/\.(png|jpe?g)$/i, '').toLowerCase())), out);
  for (const c of strips.values()) for (const o of c.others) skip.add(o);
  for (const f of all.filter(isStrip)) await one(f);
  return made;
}
