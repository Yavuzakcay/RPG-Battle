// Görev HAVA-H2 (yalnız görsel): hazır hava sprite'ları (siyah zeminli JPG, screen karışımı) → public/hava/<ad>.webp.
// Her dosya en uzun kenarı en çok `azamiPx` (data/hava.json) ve ≈150 kB altında (kalite 86'dan aşağı denenir); siyah zemin olduğu
// gibi kalır (alfa yok). hava-simsek 2×2 sayfa → hava-simsek-1..4 (okuma sırası). Boyutlar data/hava-sprite.json'a (katman planı
// karo oranını buradan okur).
// Dikişsizleştirme (HAVA-H2 kullanıcı kararı): kaynak görsellere dokunulmaz; çıktıda dikiş çizgileri (sarma kenarı x = 0 / y = 0 ve
// dokunun içindeki orta çizgi x = ½ / y = ½) yumuşak karışımla giderilir. Görsel kaydırılmış kopyasıyla karışır: çizginin çevresinde
// (bant) ağırlık 1'e çıkar, kopya ¼ boy kaydırıldığından kopyanın kendi dikişleri bandın dışında kalır (yarı boy kaydırma kenar ile orta
// çizgiyi yer değiştirir; ikisi birden dikişliyse ¼ kaydırma ikisini de temiz tutar). Önce yatay eksen, sonra dikey eksen.
// Hangi çizginin yumuşatılacağı `DIKIS` tablosunda; önce/sonra ölçümü raporda (dikiş oranı: çizgi üstündeki komşu piksel farkı /
// yakın çizgilerin ortalama farkı; ≈1 dikişsiz, > 2 belirgin).
// Çalıştırma: npm run hava-sprite [-- --kaynak <klasör>] [--olcum <json>] (varsayılan assets-ham/efekt-v2/hazir).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const HAVA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/hava.json'), 'utf8'));
const AZAMI = HAVA.azamiPx;
const SINIR_KB = 150;
const SIMSEK = 'hava-simsek';

/**
 * Yumuşatılacak dikiş çizgileri (görselin kesri; 0 = sarma kenarı, 0.5 = orta çizgi) ve bant yarı genişliği (eksen boyunun kesri).
 * Kullanıcı kararı: kenar kum, spor, toz, yaprak, kar, kül; orta çizgi yağmur, sis, zehir (+ ölçümde orta çizgisi görülen tipi, kar).
 */
const DIKIS = {
  'hava-sis': { x: [0.5], y: [], bant: 0.1 },
  'hava-zehir': { x: [0.5], y: [0.5], bant: 0.1 },
  'hava-kar': { x: [0], y: [0, 0.5], bant: 0.06 },
  'hava-tipi': { x: [], y: [0.5], bant: 0.06 },
  'hava-yagmur': { x: [], y: [0.5], bant: 0.08 },
  'hava-spor': { x: [0], y: [0], bant: 0.12 },
  'hava-kum': { x: [0], y: [0], bant: 0.14 },
  'hava-kul': { x: [0], y: [0], bant: 0.08 },
  'hava-toz': { x: [0], y: [0], bant: 0.1 },
  'hava-yaprak': { x: [0], y: [0], bant: 0.06 },
};
const DOSYALAR = Object.keys(DIKIS);

const argv = process.argv.slice(2);
const ki = argv.indexOf('--kaynak');
const SRC = path.resolve(ROOT, ki >= 0 ? argv[ki + 1] : 'assets-ham/efekt-v2/hazir');
const OUT = path.join(ROOT, 'public/hava');

/** RGB ham görüntü. */
const at = (im, x, y, c) => im.data[(y * im.w + x) * 3 + c];

/** Dikiş oranı: `axis` ekseninde `frac` konumundaki piksel sınırında (sarmalı) fark / yakın sınırların (2–22 px) ortalama farkı. */
export function seamRatio(im, axis, frac) {
  const n = axis === 'x' ? im.w : im.h, m = axis === 'x' ? im.h : im.w;
  const diff = (b) => { // b: sınır, (b−1) ile b arası
    const a = ((b - 1) % n + n) % n, c = ((b % n) + n) % n;
    let s = 0;
    for (let i = 0; i < m; i++) for (let ch = 0; ch < 3; ch++) {
      s += axis === 'x' ? Math.abs(at(im, a, i, ch) - at(im, c, i, ch)) : Math.abs(at(im, i, a, ch) - at(im, i, c, ch));
    }
    return s / (m * 3);
  };
  const pos = Math.round(frac * n);
  let near = 0;
  for (let d = 2; d < 22; d++) near += diff(pos - d) + diff(pos + d);
  return diff(pos) / Math.max(near / 40, 1e-3);
}

/** Bir eksende dikiş çizgilerini ¼ kaydırılmış kopyayla yumuşak karışım (smoothstep ağırlık). */
export function blendSeams(im, axis, fracs, bandFrac) {
  if (!fracs.length) return im;
  const n = axis === 'x' ? im.w : im.h;
  const half = Math.max(2, Math.round(n * bandFrac));
  const shift = Math.round(n / 4);
  const weight = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let w = 0;
    for (const f of fracs) {
      const b = Math.round(f * n) - 0.5; // (b−0.5) ile (b+0.5) piksellerinin arası
      let d = Math.abs(i - b) % n; d = Math.min(d, n - d);
      const t = Math.min(1, d / half);
      w = Math.max(w, 1 - t * t * (3 - 2 * t));
    }
    weight[i] = w;
  }
  const out = Buffer.from(im.data);
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) {
    const w = weight[axis === 'x' ? x : y];
    if (!w) continue;
    const sx = axis === 'x' ? (x - shift + im.w) % im.w : x, sy = axis === 'y' ? (y - shift + im.h) % im.h : y;
    const o = (y * im.w + x) * 3, s = (sy * im.w + sx) * 3;
    for (let ch = 0; ch < 3; ch++) out[o + ch] = Math.round(im.data[o + ch] * (1 - w) + im.data[s + ch] * w);
  }
  return { ...im, data: out };
}

const measure = (im) => ({ x0: seamRatio(im, 'x', 0), x5: seamRatio(im, 'x', 0.5), y0: seamRatio(im, 'y', 0), y5: seamRatio(im, 'y', 0.5) });
const fmt = (m) => `x0 ${m.x0.toFixed(2)} x½ ${m.x5.toFixed(2)} y0 ${m.y0.toFixed(2)} y½ ${m.y5.toFixed(2)}`;

async function writeWebp(im, file) {
  const img = sharp(im.data, { raw: { width: im.w, height: im.h, channels: 3 } });
  let q = 86, buf;
  for (;;) {
    buf = await img.clone().webp({ quality: q, effort: 6 }).toBuffer();
    if (buf.length <= SINIR_KB * 1024 || q <= 40) break;
    q -= 4;
  }
  fs.writeFileSync(file, buf);
  return { kb: Math.round(buf.length / 102.4) / 10, q };
}

const fit = (w, h) => { const k = Math.min(1, AZAMI / Math.max(w, h)); return [Math.round(w * k), Math.round(h * k)]; };

async function raw(pipeline) {
  const { data, info } = await pipeline.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

async function main() {
  if (!fs.existsSync(SRC)) { console.error(`${SRC} yok.`); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  const boyut = {};
  const rapor = [];
  const olcum = {};
  for (const ad of DOSYALAR) {
    const src = path.join(SRC, `${ad}.jpg`);
    if (!fs.existsSync(src)) throw new Error(`${src} yok`);
    const meta = await sharp(src).metadata();
    const [w, h] = fit(meta.width, meta.height);
    let im = await raw(sharp(src).resize(w, h, { kernel: 'lanczos3' }));
    const once = measure(im);
    const d = DIKIS[ad];
    im = blendSeams(im, 'x', d.x, d.bant);
    im = blendSeams(im, 'y', d.y, d.bant);
    const sonra = measure(im);
    const r = await writeWebp(im, path.join(OUT, `${ad}.webp`));
    boyut[ad] = [w, h];
    olcum[ad] = { once, sonra };
    rapor.push(`${ad}: ${w}×${h}, ${r.kb} kB (q${r.q})\n  önce  ${fmt(once)}\n  sonra ${fmt(sonra)}`);
  }
  // Şimşek: 2×2 sayfa → dört ayrı dosya (okuma sırası; döşenmez, dikişsizleştirme yok).
  const ssrc = path.join(SRC, `${SIMSEK}.jpg`);
  const sm = await sharp(ssrc).metadata();
  const cw = Math.floor(sm.width / 2), ch = Math.floor(sm.height / 2);
  for (let i = 0; i < 4; i++) {
    const ad = `${SIMSEK}-${i + 1}`;
    const [w, h] = fit(cw, ch);
    const im = await raw(sharp(ssrc).extract({ left: (i % 2) * cw, top: Math.floor(i / 2) * ch, width: cw, height: ch }).resize(w, h, { kernel: 'lanczos3' }));
    const r = await writeWebp(im, path.join(OUT, `${ad}.webp`));
    boyut[ad] = [w, h];
    rapor.push(`${ad}: ${w}×${h}, ${r.kb} kB (q${r.q})`);
  }
  const out = { _aciklama: 'HAVA-H2: public/hava/<ad>.webp boyutları [en, boy] (npm run hava-sprite üretir; elle düzenlenmez). Katman planı karo oranını buradan okur.', boyut };
  fs.writeFileSync(path.join(ROOT, 'data/hava-sprite.json'), `${JSON.stringify(out, null, 2)}\n`);
  if (argv.includes('--olcum')) fs.writeFileSync(argv[argv.indexOf('--olcum') + 1], JSON.stringify(olcum, null, 2));
  console.log(rapor.join('\n'));
}

main().catch((e) => { console.error(e); process.exit(1); });
