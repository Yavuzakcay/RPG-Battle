// KUL-KESIM: Çekirdek Kulu'nun altı jetonu (Malek'in altı rengi; yalnız kesim: stat bloğu ve çağırma bağı MALEK-CAGIRMA'da).
//   node scripts/malek-kul-kesim.mjs [--kaynak <klasör>] [--kuru]
// Kaynak (depo dışı): assets-ham/canavar/malek-kul/cekirdek-kulu-sayfa-1.jpg (3×2; sol alt ve sağ alt KULLANILMAZ), -sayfa-2.jpg.
// Düz macenta zemin, ayırma boss hattının çekirdeği (lib/zemin-kesim.mjs `zeminAyir`). Her figür kendi kutusundan (`kutu`, kaynak px) kesilir.
// Ortak ölçek: gövde boyu (baş tepesi → ayak tabanı; anten, baca, ibre tepeliği sayılmaz) iki sayfada eşitlenir; aynı sayfanın
// figürleri aynı ölçekte. Çıktı OUT_PX kare, ayak tabanı hepsinde aynı satırda (Cuggul düzeni: alt pay %1), yatayda ortada.
// `sil`: çizimdeki fazlalık (kaynak px çokgen). `koru`: gövdenin kendi moru (göz, kum saati; kaynak px elips): kenar temizliği
// dokunmaz, özgün rengiyle opak kalır (elipse giren zemin yine saydam). Diğer beşinde macentaya kaçan iç piksel (piston arkası,
// pelerin ucu) nötrlenir (`MACENTA`); Mor'un gövdesindeki mor yansıma çizimin kendisi, dokunulmaz.
// Çıktı: public/boss/<kimlik>.webp, data/malek-kul-gorsel.json (`bagli: false`; bağlanınca MALEK-CAGIRMA true yapar, yeniden kesim
// korur), kontak sayfaları harita/belgeler/malek-kul-kontrol/.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { zeminAyir, bilesenler, figurTampon, kutu, kirp, hex, morluk } from './lib/zemin-kesim.mjs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const DRY = args.includes('--kuru');
const SRC = opt('--kaynak') ?? 'assets-ham/canavar/malek-kul';
const OUT = 'public/boss', OUT_PX = 512, ALT_PAY = 5;
const KONTROL = 'harita/belgeler/malek-kul-kontrol';
const JSON_YOL = 'data/malek-kul-gorsel.json';

/** Sayfa başına gövde boyu (baş tepesi → ayak tabanı, kaynak px; figürlerin ortalaması). */
const SAYFA = { 1: { dosya: 'cekirdek-kulu-sayfa-1.jpg', govde: 753 }, 2: { dosya: 'cekirdek-kulu-sayfa-2.jpg', govde: 1296 } };
/** Çıktıda gövde boyu (px): en uzun figür (Ak'ın anteni, Mor'un ibreleri) kareye sığar. */
const GOVDE_PX = 472;
/** `morluk` eşikleri: `notr` üstü iç piksel nötrlenir (Mor hariç), `zemin` üstü ham piksel korunan bölgede de zemindir. */
const MACENTA = { notr: 10, zemin: 110 };
const KUL = [
  { id: 'cekirdek-kulu-azurit', malek: 'malek-azurit', sayfa: 1, kutu: [140, 10, 760, 835] },
  { id: 'cekirdek-kulu-kizil', malek: 'malek-kizil', sayfa: 1, kutu: [930, 10, 1560, 835] },
  { id: 'cekirdek-kulu-yesim', malek: 'malek-yesim', sayfa: 1, kutu: [1800, 10, 2390, 835] },
  { id: 'cekirdek-kulu-altin', malek: 'malek-altin', sayfa: 2, kutu: [100, 20, 1260, 1445] },
  // Sağ ayağın arkasındaki ince gri çizgi (topuğun dış çizgisine dek) silinir.
  { id: 'cekirdek-kulu-ak', malek: 'malek-ak', sayfa: 1, kutu: [960, 838, 1560, 1660], sil: [[1270, 1580], [1324, 1580], [1324.5, 1600], [1270, 1618]] },
  { id: 'cekirdek-kulu-mor', malek: 'malek-mor', sayfa: 2, kutu: [1440, 20, 2370, 1445],
    koru: [[1965, 243, 30, 30], [2051, 247, 22, 28], [1887, 592, 34, 36], [1875, 670, 33, 34]] },
];

const icinde = (P, x, y) => {
  let ic = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ic = !ic;
  }
  return ic;
};

/** Figürü keser: kaynak ölçeğinde RGBA tampon + sıkı kutu. */
async function kes(k) {
  const [x0, y0, x1, y1] = k.kutu;
  const ham = await sharp(path.join(SRC, SAYFA[k.sayfa].dosya)).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).removeAlpha().png().toBuffer();
  const z = await zeminAyir(ham, { work: 4096 });
  const { px, w, h } = z;
  const { data: src } = await sharp(ham).raw().toBuffer({ resolveWithObject: true });
  const koru = (x, y) => (k.koru ?? []).some(([cx, cy, rx, ry]) => ((x + x0 - cx) / rx) ** 2 + ((y + y0 - cy) / ry) ** 2 <= 1);
  let korunan = 0, notrlenen = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const j = y * w + x, o = j * 4;
    if (k.sil && icinde(k.sil, x + x0 + 0.5, y + y0 + 0.5)) { px[o + 3] = 0; continue; }
    if (!koru(x, y)) {
      const m = morluk(px[o], px[o + 1], px[o + 2]);
      if (!k.koru && px[o + 3] && m > MACENTA.notr) { const f = Math.min(px[o], px[o + 2]) - px[o + 1]; px[o] -= f; px[o + 2] -= f; notrlenen++; }
      continue;
    }
    if (morluk(src[j * 3], src[j * 3 + 1], src[j * 3 + 2]) > MACENTA.zemin) continue;
    if (px[o + 3] !== 255 || px[o] !== src[j * 3] || px[o + 1] !== src[j * 3 + 1] || px[o + 2] !== src[j * 3 + 2]) korunan++;
    for (let c = 0; c < 3; c++) px[o + c] = src[j * 3 + c];
    px[o + 3] = 255;
  }
  const { comps } = bilesenler(px, w, h);
  comps.sort((a, b) => b.n - a.n);
  const tut = comps.filter((c) => c.n >= comps[0].n * 0.002);
  const buf = figurTampon(px, w, h, { parcalar: tut });
  // Kalan macenta ölçüsü (rapor): görünür, korunmayan ve belirgin macenta piksel.
  let macenta = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (buf[o + 3] >= 24 && !koru(x, y) && morluk(buf[o], buf[o + 1], buf[o + 2]) > 60) macenta++; }
  return { buf, w, h, k: kutu(buf, w, h, 2), zemin: hex(z.zemin), atilan: comps.slice(tut.length).reduce((n, c) => n + c.n, 0), korunan, notrlenen, macenta };
}

const eski = fs.existsSync(JSON_YOL) ? JSON.parse(fs.readFileSync(JSON_YOL, 'utf8')).kul ?? {} : {};
const kul = {}, cikti = [];
for (const k of KUL) {
  const r = await kes(k);
  const olcek = GOVDE_PX / SAYFA[k.sayfa].govde;
  const cw = r.k.x1 - r.k.x0 + 1, ch = r.k.y1 - r.k.y0 + 1, ow = Math.round(cw * olcek), oh = Math.round(ch * olcek);
  if (ow > OUT_PX || oh > OUT_PX - ALT_PAY) throw new Error(`${k.id}: ${ow}×${oh} kareye sığmıyor`);
  const im = await kirp(r.buf, r.w, r.h, r.k).resize(ow, oh, { kernel: 'lanczos3' }).png().toBuffer();
  const b = await sharp({ create: { width: OUT_PX, height: OUT_PX, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: im, left: Math.round((OUT_PX - ow) / 2), top: OUT_PX - oh - ALT_PAY }]).webp({ quality: 90, alphaQuality: 100 }).toBuffer();
  if (!DRY) fs.writeFileSync(path.join(OUT, `${k.id}.webp`), b);
  kul[k.id] = { dosya: `boss/${k.id}.webp`, malek: k.malek, kaynak: SAYFA[k.sayfa].dosya, bagli: eski[k.id]?.bagli ?? false, boyut: [OUT_PX, OUT_PX], figur: [ow, oh], zemin: r.zemin };
  cikti.push([k.id, b]);
  console.log(k.id.padEnd(22), `${ow}x${oh}`.padEnd(9), 'zemin', r.zemin, 'atılan', r.atilan, 'korunan', r.korunan, 'nötrlenen', r.notrlenen, 'macenta', r.macenta, `${(b.length / 1024).toFixed(0)} kB`);
}

if (!DRY) {
  fs.writeFileSync(JSON_YOL, `${JSON.stringify({
    _not: 'KUL-KESIM: Çekirdek Kulu\'nun altı jetonu (Malek\'in rengi başına bir); node scripts/malek-kul-kesim.mjs üretir (kaynak depo dışı assets-ham/canavar/malek-kul/). Kare tuval, ortak ölçek ve ortak ayak çizgisi; `figur` karedeki figürün boyu. `bagli`: oyunda kullanılıyor mu (elle; yeniden kesim korur), false iken geliştirici galerisinin "Bağlanmamış" sekmesinde.',
    kul,
  }, null, 1)}\n`);
  // Kontak: üstte büyük, altta savaş jetonu boyunda (96 ve 48 px); koyu ve açık zemin. Kesik çizgi ortak ayak tabanı.
  fs.mkdirSync(KONTROL, { recursive: true });
  const T = 380, G = 10, EN = G + cikti.length * (T + G), BOY = G + T + 30 + 110 + G;
  for (const [ad, bg, fg] of [['koyu', '#1c1f26', '#ddd'], ['acik', '#f2efe6', '#222']]) {
    const comps = [];
    for (const [i, [id, b]] of cikti.entries()) {
      const x = G + i * (T + G);
      comps.push({ input: await sharp(b).resize(T, T).png().toBuffer(), left: x, top: G });
      comps.push({ input: await sharp(b).resize(96, 96).png().toBuffer(), left: x + 90, top: G + T + 30 });
      comps.push({ input: await sharp(b).resize(48, 48).png().toBuffer(), left: x + 220, top: G + T + 78 });
      comps.push({ input: Buffer.from(`<svg width="${T}" height="26"><text x="2" y="18" font-size="17" font-family="sans-serif" fill="${fg}">${id}</text></svg>`), left: x, top: G + T + 2 });
    }
    const taban = G + Math.round(T * (OUT_PX - ALT_PAY) / OUT_PX);
    comps.unshift({ input: Buffer.from(`<svg width="${EN}" height="2"><line x1="0" y1="1" x2="${EN}" y2="1" stroke="${fg}" stroke-opacity="0.35" stroke-dasharray="6 6"/></svg>`), left: 0, top: taban });
    await sharp({ create: { width: EN, height: BOY, channels: 3, background: bg } }).composite(comps).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(path.join(KONTROL, `kontak-${ad}.png`));
  }
}
