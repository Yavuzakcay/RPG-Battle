// Görev KUL-KESIM: Çekirdek Kulu'nun (Core Thrall) altı görünümü. Yalnız kesim: stat bloğu ve çağırma kodu yok (`bagli: false`; geliştirici
// galerisinde "Bağlanmamış").
//   node scripts/malek-kul-kesim.mjs [--kuru]
// Kaynak (depo dışı): assets-ham/canavar/malek-kul/ (düz macenta zemin): sayfa-1 3×2 (sol üst azurit, orta üst kizil, sağ üst yesim, orta alt ak;
// sol alt ve sağ alt kullanılmaz), sayfa-2 (sol altin, sağ mor). Zemin ayırma canavar jetonlarının çekirdeği (lib/zemin-kesim.mjs `zeminAyir`).
// Ölçek: figürler iki farklı sayfada farklı boyda; altısı da GÖVDE boyuna (başın tepesinden ayak tabanına; anten, baca ve ibre tepeliği hariç)
// göre eşitlenir, kare tuvalde ayak tabanı aynı çizgide, yatayda gövde kutusunun ortası. Altın daha geniş kalır.
// `koru`: macenta bastırmasının dokunmadığı elipsler (kaynak px; Mor'un gözleri ve kum saati: çizimin kendi moru). `sil`: çokgen (kaynak px).
// Çıktı public/boss/cekirdek-kulu-<hâl>.webp (512 kare), data/malek-kul-gorsel.json, kontak sayfaları harita/belgeler/malek-kul-kontrol/.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { zeminAyir, bilesenler, figurTampon, kutu, kirp, hex } from './lib/zemin-kesim.mjs';

const DRY = process.argv.includes('--kuru');
const HAM = 'assets-ham/canavar/malek-kul', OUT = 'public/boss', PX = 512;
const JSON_YOL = 'data/malek-kul-gorsel.json', KONTROL = 'harita/belgeler/malek-kul-kontrol';
/** Ayak tabanı tuvalin altından bu kadar yukarıda (Cuggul düzeniyle aynı). */
const ALT = Math.round(PX * 0.01);

/** `hucre`: kaynak sayfadaki kutu (px; figürün gövdesi burada aranır), `bas`: başın tepesi (kaynak px, antensiz). */
const KUL = [
  { id: 'azurit', sayfa: 1, hucre: [100, 0, 600, 670], bas: 47 },
  { id: 'kizil', sayfa: 1, hucre: [750, 0, 1250, 670], bas: 43 },
  { id: 'yesim', sayfa: 1, hucre: [1440, 0, 1900, 670], bas: 56 },
  { id: 'altin', sayfa: 2, hucre: [80, 0, 1000, 1125], bas: 97 },
  { id: 'ak', sayfa: 1, hucre: [770, 672, 1240, 1333], bas: 715, notr: true,
    // Sağ ayağın topuğundan sola uzanan ince gri çizgi (yer çizgisi artığı).
    sil: [[1020, 1268], [1059.5, 1268], [1060.5, 1284], [1062, 1300], [1020, 1300]] },
  { id: 'mor', sayfa: 2, hucre: [1130, 0, 1830, 1125], bas: 99,
    koru: [[1525, 187, 22, 22], [1594, 192, 14, 18], [1464, 462, 28, 27], [1461, 494, 12, 16], [1456, 520, 27, 27]] },
];

const webp = (img) => img.webp({ quality: 90, alphaQuality: 100 }).toBuffer();
const icinde = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };

/** Korunan elipste bile zemine bundan yakın piksel zemindir (kum saatinin belindeki boşluk). */
const KORU_UZAK = 125;

/**
 * Çekirdeğin "iç boşluk" saymadığı dar yarıklar (pelerindeki delik, hortumun arkası, tepeliğin dibi): macentası belirgin piksel (min(R,B) − G > 60)
 * ve ona bitişik hafif macentalı pikseller zeminle karışmış sayılır; macenta payı saydamlığa çevrilir, renk zeminden ayrılır.
 */
function yarikTemizle(px, w, h, korunan) {
  const pay = (i) => (Math.abs(px[i] - px[i + 2]) < 70 ? Math.min(px[i], px[i + 2]) - px[i + 1] : 0);
  const isle = new Set();
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = (y * w + x) * 4; if (px[i + 3] < 24 || korunan(x, y) || pay(i) <= 60) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = (y + dy) * w + x + dx; if (!korunan(x + dx, y + dy) && px[j * 4 + 3] >= 24 && pay(j * 4) > 25) isle.add(j); }
  }
  for (const j of isle) {
    const i = j * 4, a = Math.max(0, 1 - (pay(i) * 1.6) / 255);
    if (a < 0.1) { px[i + 3] = 0; continue; }
    for (const c of [0, 2]) px[i + c] = Math.max(0, Math.min(255, (px[i + c] - (1 - a) * 255) / a));
    px[i + 1] = Math.min(255, px[i + 1] / a);
    const ust = Math.max(px[i + 1], 0); for (const c of [0, 2]) px[i + c] = Math.min(px[i + c], ust + 20);
    px[i + 3] = Math.round(px[i + 3] * a);
  }
}

/** Gri figürün (Ak) kenarında zemin ayırmanın bıraktığı yeşil ton: saydama 2 px yakın pikselde G, max(R,B)'yi geçmez. */
function kenarNotr(px, w, h) {
  const a = (x, y) => px[(y * w + x) * 4 + 3];
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = (y * w + x) * 4; if (!px[i + 3] || px[i + 1] <= Math.max(px[i], px[i + 2])) continue;
    let kenar = false; for (let dy = -2; dy <= 2 && !kenar; dy++) for (let dx = -2; dx <= 2; dx++) if (a(x + dx, y + dy) < 200) { kenar = true; break; }
    if (kenar) px[i + 1] = Math.max(px[i], px[i + 2]);
  }
}

/** Macenta kalıntısı: opak ya da yarı saydam pikselde min(R,B) − G (kontrol sayısı). */
const kalinti = (b, w, h, koru = () => false) => { let n = 0; for (let j = 0; j < w * h; j++) { const i = j * 4; if (b[i + 3] < 24 || koru(j % w, (j / w) | 0)) continue; if (Math.min(b[i], b[i + 2]) - b[i + 1] > 60 && Math.abs(b[i] - b[i + 2]) < 70) n++; } return n; };

/**
 * Zemin eşiği (macentaya uzaklık): figürlerin çevresinde JPEG'in koyulttuğu 2–3 px'lik halka var; çekirdeğin varsayılanı (28, 83) onu kesikli
 * koyu çizgi olarak bırakıyordu. Siyah dış çizgi zemine ≈ 360 uzakta, halka ≤ 110.
 */
const ESIK = [95, 190];
const sayfalar = {};
for (const n of [1, 2]) {
  const dosya = path.join(HAM, `cekirdek-kulu-sayfa-${n}.jpg`);
  const z = await zeminAyir(dosya, { work: 2048, esik: ESIK });
  if (z.w !== z.meta.width) throw new Error('sayfa küçültüldü: koordinatlar kaynak pikselinde');
  const { data: ham } = await sharp(dosya).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  sayfalar[n] = { z, ham };
}

const cikti = [];
for (const k of KUL) {
  const { z, ham } = sayfalar[k.sayfa];
  const { w, h } = z;
  const px = Uint8ClampedArray.from(z.px);
  const korunan = (x, y) => (k.koru ?? []).some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
  if (k.koru) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = y * w + x; if (korunan(x, y) && z.dist[j] > KORU_UZAK) px.set([ham[j * 3], ham[j * 3 + 1], ham[j * 3 + 2], 255], j * 4); }
  yarikTemizle(px, w, h, korunan);
  if (k.notr) kenarNotr(px, w, h);
  let silinen = 0;
  if (k.sil) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (px[i + 3] && icinde(x + 0.5, y + 0.5, k.sil)) { px[i + 3] = 0; silinen++; } }
  const [hx0, hy0, hx1, hy1] = k.hucre;
  const { comps } = bilesenler(px, w, h);
  const bizim = comps.filter((c) => c.x0 >= hx0 && c.x1 <= hx1 && c.y0 >= hy0 && c.y1 <= hy1).sort((a, b) => b.n - a.n);
  const govde = bizim[0];
  // Kopuk kırıntılar atılır (gövde kutusunun içindekiler dahil: hepsi ≤ 300 px'lik zemin lekesi); figür tek bileşen.
  const buf = figurTampon(px, w, h, { parcalar: [govde] });
  const kt = kutu(buf, w, h, 1);
  const taban = govde.y1 + 1, boy = taban - k.bas;
  cikti.push({ k, buf, w, h, kt, govde, taban, boy, silinen, atilan: bizim.slice(1).reduce((s, c) => s + c.n, 0), kalinti: kalinti(buf, w, h, korunan) });
}
// Ortak gövde boyu: en yüksek tepelikli figür tuvale (altta ALT, üstte 1 px) sığacak kadar.
const enYuksek = Math.max(...cikti.map((c) => (c.taban - c.kt.y0) / c.boy)), enGenis = Math.max(...cikti.map((c) => (c.kt.x1 - c.kt.x0 + 1) / c.boy));
const GOVDE = Math.floor(Math.min((PX - ALT - 1) / enYuksek, (PX - 2) / enGenis));

const kayit = {}, kontak = [];
for (const c of cikti) {
  const s = GOVDE / c.boy, kt = c.kt, cw = kt.x1 - kt.x0 + 1, ch = kt.y1 - kt.y0 + 1;
  const ow = Math.round(cw * s), oh = Math.round(ch * s);
  const im = await kirp(c.buf, c.w, c.h, kt).resize(ow, oh, { kernel: 'lanczos3' }).png().toBuffer();
  const top = Math.round(PX - ALT - (c.taban - kt.y0) * s);
  const b = await webp(sharp({ create: { width: PX, height: PX, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: im, left: Math.round((PX - ow) / 2), top }]));
  const id = `cekirdek-kulu-${c.k.id}`;
  if (!DRY) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, `${id}.webp`), b); }
  kayit[id] = { dosya: `boss/${id}.webp`, hal: c.k.id, kaynak: `cekirdek-kulu-sayfa-${c.k.sayfa}.jpg`, bagli: false, boyut: [PX, PX], figur: [ow, oh], govdeBoyu: GOVDE, olcek: Number(s.toFixed(4)), zemin: hex(sayfalar[c.k.sayfa].z.zemin) };
  kontak.push([id, b]);
  console.log(id, `figür ${ow}x${oh}`, `ölçek ${s.toFixed(3)}`, `atılan ${c.atilan} px`, `silinen ${c.silinen} px`, `macenta kalıntı ${c.kalinti} px`);
}
if (!DRY) {
  fs.writeFileSync(JSON_YOL, JSON.stringify({
    _not: 'KUL-KESIM: Çekirdek Kulu (Core Thrall) jetonları, Malek\'in altı renkli hâline göre (`hal`); node scripts/malek-kul-kesim.mjs üretir (kaynak depo dışı assets-ham/canavar/malek-kul/), elle düzenlenmez. Yalnız kesim: `bagli: false` (geliştirici galerisinde "Bağlanmamış"); stat bloğu ve çağırma MALEK-CAGIRMA görevinde bağlar. Altısı aynı gövde boyunda (`govdeBoyu` px: başın tepesi–ayak tabanı; anten, baca, tepelik hariç), ayak tabanı aynı çizgide, 512 kare, hepsi sağa bakar.',
    kul: kayit,
  }, null, 1) + '\n');
  // Kontak: üst satır açık, alt satır koyu zemin (büyük), altında oyundaki jeton boyuna yakın küçük hâlleri.
  fs.mkdirSync(KONTROL, { recursive: true });
  const T = 320, G = 8, K = 72;
  for (const [ad, bg, fg] of [['acik', '#f2efe6', '#222'], ['koyu', '#1c1f26', '#ddd']]) {
    const comps = [];
    for (const [i, [id, b]] of kontak.entries()) {
      const x = G + (i % 3) * (T + G), y = G + Math.floor(i / 3) * (T + 26 + G);
      comps.push({ input: await sharp(b).resize(T, T).png().toBuffer(), left: x, top: y });
      comps.push({ input: Buffer.from(`<svg width="${T}" height="22"><text x="4" y="16" font-size="15" font-family="sans-serif" fill="${fg}">${id}</text></svg>`), left: x, top: y + T + 2 });
      comps.push({ input: await sharp(b).resize(K, K).png().toBuffer(), left: G + i * (K + 24), top: G + 2 * (T + 26 + G) });
    }
    await sharp({ create: { width: G + 3 * (T + G), height: 2 * G + 2 * (T + 26 + G) + K, channels: 3, background: bg } }).composite(comps).jpeg({ quality: 90, chromaSubsampling: '4:4:4' }).toFile(path.join(KONTROL, `kontak-${ad}.jpg`));
  }
}
