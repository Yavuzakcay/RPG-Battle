// MUHUR-YUVA-DOLU: Koruyucu Ejderha Mührü (guardian-dragon-sigil) ikonu, 10 yuvalı.
//   node scripts/muhur-yuva.mjs [--kaynak assets-ham/esya/muhur-dolu.jpg] [--kuru]
// Kaynak (depo dışı): bütün yuvaları dolu çizim, macenta zemin. Yuva sırası tepeden saat yönünde Ateş, Soğuk, Yıldırım, Gürültü,
// Asit, Zehir, Işıltı, Nekrotik, Psişik, Kuvvet; taş kimlikleri katalog-imza-03 sayfasının sırasıyla (data/katalog-ikon-sayfalar.json).
// Ölçüm: madalyon dairesi alfa kutusundan; her yuva için beklenen açıdan başlayıp altın çerçeve halkasının en iyi oturduğu merkez ve
// yarıçap aranır (halka üstündeki "altınlık" ortalaması en yüksek), taş yarıçapı halkanın iç kenarı.
// Çıktılar (256 ve kucuk/ 96 px, aynı kırpma):
//   public/esya/guardian-dragon-sigil.webp          boş ana ikon (taş diskleri üretilen boş yuva yamasıyla: koyu çukur, üstte gölge)
//   public/esya/muhur/guardian-dragon-sigil-dolu.webp  dolu ikon
//   public/esya/muhur/guardian-dragon-sigil-<taş>.webp yuva başına saydam katman (yalnız taş diski)
//   data/muhur-yuva.json                            yuva merkezleri/yarıçapları (0–1), tür ↔ taş eşlemesi
//   harita/belgeler/muhur-kontrol/kontrol.jpg       256/96/48 px, koyu ve açık zemin; boş, 3 taşlı, dolu
// Eski ikon ilk çalıştırmada git dışı assets-ham/_yedek/muhur-eski/ altına kopyalanır.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { zeminAyir } from './lib/zemin-kesim.mjs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const SRC = opt('--kaynak') ?? 'assets-ham/esya/muhur-dolu.jpg';
const DRY = args.includes('--kuru');
const ID = 'guardian-dragon-sigil';
const OUT = 'public/esya', OUTK = 'public/esya/kucuk', KAT = 'public/esya/muhur', KATK = 'public/esya/muhur/kucuk';
const YEDEK = 'assets-ham/_yedek/muhur-eski';
const KONTROL = 'harita/belgeler/muhur-kontrol';
const BUYUK = 256, KUCUK = 96;
const TURLER = ['fire', 'cold', 'lightning', 'thunder', 'acid', 'poison', 'radiant', 'necrotic', 'psychic', 'force'];

const sayfalar = JSON.parse(fs.readFileSync('data/katalog-ikon-sayfalar.json', 'utf8'));
const sayfa = (sayfalar.sayfalar ?? sayfalar).find((s) => s.dosya === 'katalog-imza-03.jpg');
const TASLAR = sayfa.ogeler.slice(0, 10).map((o) => o.id);
const kurallar = JSON.parse(fs.readFileSync('data/yuva-kurallari.json', 'utf8'));
TASLAR.forEach((id, i) => { if (kurallar.taslar[id]?.tur !== TURLER[i]) throw new Error(`${id}: tür ${kurallar.taslar[id]?.tur} ≠ ${TURLER[i]}`); });

const z = await zeminAyir(SRC, { work: 2048 });
const { px, w, h } = z;
const A = (x, y) => px[(y * w + x) * 4 + 3];
let x0 = w, y0 = h, x1 = 0, y1 = 0;
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (A(x, y) > 128) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.max(x1 - x0, y1 - y0) / 2;

/** Altın çerçeve ölçütü: parlak sarı-turuncu (R, G yüksek, B düşük). */
const altin = (x, y) => {
  const xi = Math.round(x), yi = Math.round(y);
  if (xi < 0 || yi < 0 || xi >= w || yi >= h) return 0;
  const i = (yi * w + xi) * 4, r = px[i], g = px[i + 1], b = px[i + 2];
  return r > 140 && g > 90 && r - b > 70 && g - b > 35 ? 1 : 0;
};
const halka = (x, y, r, n = 72) => { let s = 0; for (let k = 0; k < n; k++) { const a = (k / n) * 2 * Math.PI; s += altin(x + r * Math.cos(a), y + r * Math.sin(a)); } return s / n; };

const r0 = 0.787 * R;
const yuvalar = [];
for (let i = 0; i < 10; i++) {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 10;
  const gx = cx + r0 * Math.cos(a), gy = cy + r0 * Math.sin(a);
  let en = { s: -1 };
  const ad = Math.round(0.05 * R), adim = Math.max(1, Math.round(R / 300));
  for (let dy = -ad; dy <= ad; dy += adim) for (let dx = -ad; dx <= ad; dx += adim) for (let rf = 0.1 * R; rf <= 0.15 * R; rf += 0.004 * R) {
    const s = halka(gx + dx, gy + dy, rf, 48);
    if (s > en.s) en = { s, x: gx + dx, y: gy + dy, rf };
  }
  // İnce ayar: tek piksel adım.
  for (let dy = -adim; dy <= adim; dy++) for (let dx = -adim; dx <= adim; dx++) for (let rf = en.rf - 0.004 * R; rf <= en.rf + 0.004 * R; rf += 1) {
    const s = halka(en.x + dx, en.y + dy, rf);
    if (s > en.s) en = { s, x: en.x + dx, y: en.y + dy, rf };
  }
  // Taş yarıçapı: halkadan içeri, altın oranı 0,3'ün altına düşen ilk yarıçap.
  let rg = en.rf;
  while (rg > 0.04 * R && halka(en.x, en.y, rg) > 0.3) rg -= 1;
  yuvalar.push({ i, tur: TURLER[i], tas: TASLAR[i], x: en.x, y: en.y, rf: en.rf, rg, skor: en.s });
}

const maske = (y, r) => { // taş diski, 1,5 px yumuşak kenar
  const m = new Float32Array(w * h);
  const R2 = r + 1.5;
  for (let yy = Math.floor(y.y - R2); yy <= Math.ceil(y.y + R2); yy++) for (let xx = Math.floor(y.x - R2); xx <= Math.ceil(y.x + R2); xx++) {
    if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
    const d = Math.hypot(xx - y.x, yy - y.y);
    m[yy * w + xx] = d <= r ? 1 : d >= R2 ? 0 : (R2 - d) / 1.5;
  }
  return m;
};

const bos = Buffer.from(px);
const katman = [];
for (const y of yuvalar) {
  const r = y.rg + 2; // halkanın iç kenarının altına biraz girer: taşın kenar ışığı kalmaz
  const m = maske(y, r);
  const k = Buffer.alloc(w * h * 4);
  for (let p = 0; p < w * h; p++) {
    const a = m[p];
    if (!a) continue;
    const i = p * 4;
    k[i] = px[i]; k[i + 1] = px[i + 1]; k[i + 2] = px[i + 2]; k[i + 3] = Math.round(px[i + 3] * a);
    // Boş yuva yaması: koyu çukur; merkez biraz açık, üst yarıda çerçevenin gölgesi, altta ince sıcak yansıma.
    const xx = p % w, yy = (p - xx) / w;
    const dx = (xx - y.x) / r, dy = (yy - y.y) / r, d = Math.min(1, Math.hypot(dx, dy));
    let L = 0.16 + 0.1 * (1 - d * d); // 0–1
    L *= 1 - 0.45 * Math.max(0, -dy) * (0.6 + 0.4 * d); // üst gölge
    const yans = Math.max(0, dy - 0.55) * Math.max(0, d - 0.7) * 2.2; // alt kenar yansıması
    const c = [70 * L / 0.26 + 60 * yans, 48 * L / 0.26 + 40 * yans, 28 * L / 0.26 + 16 * yans];
    for (let ch = 0; ch < 3; ch++) bos[i + ch] = Math.round(bos[i + ch] * (1 - a) + Math.min(255, c[ch]) * a);
  }
  katman.push({ y, k });
}

// Ortak kırpma: madalyon dairesi + %1 pay, kare.
const pay = Math.round(R * 0.02);
const kx = Math.max(0, Math.round(cx - R - pay)), ky = Math.max(0, Math.round(cy - R - pay));
const ks = Math.min(w - kx, h - ky, Math.round(2 * (R + pay)));
const cikar = async (buf, kenar) => sharp(buf, { raw: { width: w, height: h, channels: 4 } }).extract({ left: kx, top: ky, width: ks, height: ks }).resize(kenar, kenar, { kernel: 'lanczos3' }).webp({ quality: 90, alphaQuality: 100 }).toBuffer();

const yaz = (d, f, b) => { if (DRY) return; fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, f), b); };
if (!DRY && !fs.existsSync(YEDEK) && fs.existsSync(path.join(OUT, `${ID}.webp`))) {
  fs.mkdirSync(YEDEK, { recursive: true });
  fs.copyFileSync(path.join(OUT, `${ID}.webp`), path.join(YEDEK, `${ID}.webp`));
  if (fs.existsSync(path.join(OUTK, `${ID}.webp`))) fs.copyFileSync(path.join(OUTK, `${ID}.webp`), path.join(YEDEK, `${ID}-kucuk.webp`));
  console.log('yedek →', YEDEK);
}
const cikti = {};
for (const [kenar, dB, dK] of [[BUYUK, OUT, KAT], [KUCUK, OUTK, KATK]]) {
  cikti[kenar] = { bos: await cikar(bos, kenar), dolu: await cikar(px, kenar), katman: {} };
  yaz(dB, `${ID}.webp`, cikti[kenar].bos);
  yaz(dK, `${ID}-dolu.webp`, cikti[kenar].dolu);
  for (const { y, k } of katman) { const b = await cikar(k, kenar); cikti[kenar].katman[y.tas] = b; yaz(dK, `${ID}-${y.tas}.webp`, b); }
}

const r4 = (v) => Math.round(v * 1e4) / 1e4;
const veri = {
  _not: 'MUHUR-YUVA-DOLU: Koruyucu Ejderha Mührü yuva katmanları (← node scripts/muhur-yuva.mjs; elle düzenlenmez). Konum ve yarıçap ikon karesine göre 0–1. Bileşen src/ui/SigilIcon.tsx: boş ana ikonun üstüne, karakterin yuvalarındaki (yuvalar[guardian-dragon-sigil]) taşın türündeki yuva katmanı.',
  konak: ID,
  bos: `esya/${ID}.webp`,
  dolu: `esya/muhur/${ID}-dolu.webp`,
  katmanKlasor: 'esya/muhur',
  yuvalar: yuvalar.map((y) => ({ sira: y.i + 1, tur: y.tur, tas: y.tas, dosya: `esya/muhur/${ID}-${y.tas}.webp`, x: r4((y.x - kx) / ks), y: r4((y.y - ky) / ks), r: r4((y.rg + 2) / ks), cerceve: r4(y.rf / ks) })),
};
if (!DRY) fs.writeFileSync('data/muhur-yuva.json', JSON.stringify(veri, null, 1) + '\n');
for (const y of yuvalar) console.log(`${y.i + 1} ${y.tur} ${y.tas} (${Math.round(y.x)},${Math.round(y.y)}) çerçeve ${y.rf.toFixed(1)} taş ${y.rg.toFixed(1)} skor ${y.skor.toFixed(2)}`);

// Kontrol: satırlar 256/96/48, sütunlar boş | 3 taş (ateş, asit, kuvvet) | dolu; koyu ve açık zemin yan yana.
if (!DRY) {
  fs.mkdirSync(KONTROL, { recursive: true });
  const boyutlar = [256, 96, 48], G = 12;
  const ornek = ['ember-core', 'dissolution-drop', 'void-fracture'];
  const resim = async (kenar, tur) => {
    const kay = kenar > 96 ? cikti[BUYUK] : cikti[KUCUK];
    let img = sharp(tur === 'dolu' ? kay.dolu : kay.bos);
    if (tur === 'kismi') img = sharp(kay.bos).composite(ornek.map((t) => ({ input: kay.katman[t] })));
    const b = await img.png().toBuffer();
    return sharp(b).resize(kenar, kenar, { kernel: 'lanczos3' }).png().toBuffer();
  };
  const sut = ['bos', 'kismi', 'dolu'];
  const blokW = sut.length * (256 + G) + G, blokH = boyutlar.reduce((n, b) => n + b + G, G);
  const comps = [];
  for (const [bi, bg] of [['#1c1f26'], ['#f2efe6']].entries()) {
    comps.push({ input: { create: { width: blokW, height: blokH, channels: 4, background: bg[0] } }, left: bi * blokW, top: 0 });
    let top = G;
    for (const k of boyutlar) {
      for (let si = 0; si < sut.length; si++) comps.push({ input: await resim(k, sut[si]), left: bi * blokW + G + si * (256 + G), top });
      top += k + G;
    }
  }
  await sharp({ create: { width: 2 * blokW, height: blokH, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 88 }).toFile(path.join(KONTROL, 'kontrol.jpg'));
  // Ölçüm görseli: kaynak üstünde bulunan çerçeve ve taş daireleri.
  const svg = `<svg width="${w}" height="${h}">${yuvalar.map((y) => `<circle cx="${y.x}" cy="${y.y}" r="${y.rf}" fill="none" stroke="#0f0" stroke-width="3"/><circle cx="${y.x}" cy="${y.y}" r="${y.rg + 2}" fill="none" stroke="#f0f" stroke-width="3"/><text x="${y.x}" y="${y.y}" font-size="40" fill="#fff">${y.i + 1}</text>`).join('')}</svg>`;
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).composite([{ input: await sharp(Buffer.from(svg)).resize(w, h).png().toBuffer() }])
    .flatten({ background: '#444' }).png().toBuffer().then((b) => sharp(b).resize(1024).jpeg({ quality: 85 }).toFile(path.join(KONTROL, 'olcum.jpg')));
}
console.log('tamam');
