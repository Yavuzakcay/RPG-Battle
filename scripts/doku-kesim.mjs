// Görev YUZEY-HEX-2: yüzey dokuları (`npm run sprite-ice -- --doku [--boyut N] [--kaynak klasör]`).
// assets-ham/sprite/doku/*.jpg → public/sprites/doku/<ad>.webp. Dokular dikişsiz döşenir: kenar kırpma, soldurma,
// bulanıklaştırma yok; yalnız küçültme (kare dokular `--boyut`, varsayılan 512; geçiş şeridi 512×1024, dikey döşenir).
// Ağ (yuzey-ag-*): siyah zemin parlaklıktan alfaya, iplik rengi ön çarpımdan geri, alfa 1–2 px genişletilip kenarda hafif
// koyu gölge (döşeme kesintisiz kalsın diye genişletme sarmalı). Rapor: boyut, bayt, dikiş farkı (kenar sütun/satır farkı
// ÷ iç komşu farkı; ≈1 kesintisiz).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const NAME_RE = /^(yuzey|gecis)-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ATLA = /^yuzey-warning-/;
/** Geçiş şeritleri: en × boy (dikey döşenir). */
const SERIT = { w: 512, h: 1024 };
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

export async function importTextures({ src = 'assets-ham/sprite/doku', out = 'public/sprites/doku', size = 512, quality = 82 } = {}) {
  if (!fs.existsSync(src)) { console.log(`${src} yok; işlenecek doku yok.`); return []; }
  fs.mkdirSync(out, { recursive: true });
  const made = [];
  for (const f of fs.readdirSync(src).filter((x) => /\.(png|jpe?g)$/i.test(x)).sort()) {
    const name = f.replace(/\.(png|jpe?g)$/i, '').toLowerCase();
    if (!NAME_RE.test(name)) { console.warn(`${f}: ad kuralına uymuyor (yuzey-<tür>-<n> ya da gecis-<a>-<b>); atlandı`); continue; }
    // Uyarı (warning) altıgeni doku değil, çerçeveli karo (işaret katmanı): bu kipte kesilmez.
    if (ATLA.test(name)) { console.warn(`${f}: işaret karosu, doku kipinde kesilmez; atlandı`); continue; }
    const serit = name.startsWith('gecis-');
    const [W, H] = serit ? [SERIT.w, SERIT.h] : [size, size];
    // Kırpma yok: kare dokular kareye, şerit oranıyla (≈1:2) tam küçültme (fit: fill; oran sapması raporda).
    const meta = await sharp(path.join(src, f)).metadata();
    const { data } = await sharp(path.join(src, f)).removeAlpha().resize(W, H, { fit: 'fill', kernel: 'lanczos3' }).raw().toBuffer({ resolveWithObject: true });
    const web = name.startsWith('yuzey-ag-');
    const pixels = web ? webAlpha(data, W, H) : data;
    const ch = web ? 4 : 3;
    const buf = await sharp(pixels, { raw: { width: W, height: H, channels: ch } }).webp(web ? { quality: 86, alphaQuality: 90, effort: 5 } : { quality, effort: 5 }).toBuffer();
    fs.writeFileSync(path.join(out, `${name}.webp`), buf);
    const seam = seamRatio(data, W, H, 3);
    const oran = (meta.width / meta.height) / (W / H);
    made.push({ name, w: W, h: H, bytes: buf.length, seam, src: `${meta.width}×${meta.height}`, oranSapma: oran });
    console.log(`${f} (${meta.width}×${meta.height}) → ${out}/${name}.webp ${W}×${H} ${(buf.length / 1024).toFixed(0)} kB; dikiş x ${seam.x.toFixed(2)} y ${seam.y.toFixed(2)}${Math.abs(oran - 1) > 0.02 ? `; oran sapması ${((oran - 1) * 100).toFixed(1)}%` : ''}`);
  }
  return made;
}
