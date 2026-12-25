// KESIM-MELEK-NUR(-2): sekiz melek, Cuggul "light" kabilesi (4 evre), Dragonborn ara formu (erkek, kadın), iblis Cebin ve armadillosu. Yalnız kesim: stat yok, oyuna
// bağlı değil (`bagli: false`; geliştirici galerisinde "Bağlanmamış").
//   node scripts/melek-nur-kesim.mjs [--kaynak <assets-ham yolu>] [--kimlik a,b] [--kuru]
// Kaynak (depo dışı): assets-ham/melek/, assets-ham/boss/ (cuggul-light.jpg 2×2, iblis-cebin.jpg, iblis-hayvan-armadillo.jpg), assets-ham/dragonborn-ara-form/. Zemin ayırma
// lib/zemin-kesim.mjs `konturAyir`. Çıktı public/boss/<kimlik>.webp: 512 kare, figür altta ortada (Cuggul düzeni; Cuggul evreleri aynı
// ölçekte). data/melek-nur-gorsel.json, kontrol harita/belgeler/melek-nur-kontrol/.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { konturAyir, bilesenler, figurler, figurTampon, kopukSil, kutu, kirp, hex } from './lib/zemin-kesim.mjs';
// MAHSER-YOL-A: oyuna bağlanan iblis/melek jetonları (`boss-gorsel.json` `mahser`).
const BAGLI = new Set(Object.keys(JSON.parse(fs.readFileSync('data/boss-gorsel.json', 'utf8')).mahser ?? {}));
// UNUTULANLAR-1: kadronun hayvanı olarak bağlanan sunak hayvanları (`data/mahser-kadro.json`).
for (const k of Object.values(JSON.parse(fs.readFileSync('data/mahser-kadro.json', 'utf8')).kadrolar)) if (k.hayvan) BAGLI.add(path.basename(k.hayvan.gorsel, '.webp'));

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const HAM = opt('--kaynak') ?? 'assets-ham', DRY = args.includes('--kuru'), SEC = opt('--kimlik')?.split(',');
const OUT = 'public/boss', PX = 512, JSON_YOL = 'data/melek-nur-gorsel.json', KONTROL = 'harita/belgeler/melek-nur-kontrol';

// `hale`: ışıltılı halkanın dairesi [cx, cy, r]; `tohum`: kapalı boşluklar (halka içi, kol-kanat arası; elle); `golge`: yer gölgesi kutusu (0–1).
const HALE = [[0.5, 0.19, 0.17]], YER = [0.05, 0.85, 0.95, 1];
// Sıra: erdem ekseni kimliği (src/rules/alignmentMigrate.ts ERDEM_EKSENLERI; çıktı melek-<erdem>), ham dosyanın adı (eski erdem adıyla), hayvan.
const MELEK = [
  ['gayret', 'adalet-sahin', 'sahin', { hale: HALE, tohum: [[0.4751, 0.1123], [0.4883, 0.1416], [0.563, 0.2183], [0.437, 0.2202], [0.4502, 0.2378], [0.5508, 0.2368], [0.5811, 0.4536], [0.4175, 0.4536]] }],
  ['merhamet', 'merhamet-gazel', 'gazel', { hale: HALE, tohum: [[0.501, 0.1455], [0.562, 0.144], [0.437, 0.144], [0.5444, 0.1655], [0.4561, 0.166], [0.5581, 0.2251], [0.4429, 0.2266], [0.7817, 0.3042], [0.2153, 0.3096], [0.5928, 0.4683], [0.4067, 0.4692]] }],
  ['sevgi', 'umut-yunus', 'yunus', { hale: HALE, tohum: [[0.4595, 0.1196], [0.5522, 0.1294], [0.4775, 0.1499], [0.5562, 0.23], [0.4321, 0.2124], [0.4546, 0.2417], [0.6553, 0.624]] }],
  ['iffet', 'sevgi-kugu', 'kugu', { hale: HALE, golge: YER, tohum: [[0.4634, 0.1299], [0.3921, 0.1836], [0.6069, 0.1885], [0.4316, 0.1855], [0.5679, 0.1704], [0.25, 0.3169], [0.752, 0.3184], [0.5645, 0.4385], [0.7192, 0.4902], [0.2798, 0.4917], [0.3735, 0.6294], [0.627, 0.6318], [0.3818, 0.6938], [0.6162, 0.6953]] }],
  ['itidal', 'sabir-fil', 'fil', { hale: HALE, golge: YER, tohum: [[0.4482, 0.1299], [0.5298, 0.1426], [0.4985, 0.1499], [0.5757, 0.4497], [0.415, 0.4585], [0.6812, 0.4883], [0.3193, 0.4878]] }],
  ['tevazu', 'tevazu-tavus', 'tavus', { hale: HALE, golge: YER, tohum: [[0.4448, 0.1567], [0.4038, 0.4727], [0.6284, 0.6074]] }],
  ['cesaret', 'cesaret-aslan', 'aslan', { hale: HALE, golge: YER, tohum: [[0.4448, 0.1328], [0.5088, 0.1436], [0.582, 0.4536]] }],
  ['comertlik', 'comertlik-yarasa', 'yarasa', { esik: 18, egim: 14, hale: [[0.5, 0.18, 0.17], [0.2926, 0.472, 0.05]], tohum: [[0.5054, 0.1548], [0.5752, 0.4478], [0.4189, 0.4526], [0.5, 0.109], [0.449, 0.13], [0.551, 0.13], [0.4274, 0.1815], [0.5726, 0.1815], [0.437, 0.218], [0.563, 0.218], [0.316, 0.485]] }], // koyu zemin
];
const EVRE = [['1', 'filiz'], ['2', 'yetişkin'], ['3', 'yaşlı'], ['boss', 'ulu']];

const webp = (img) => img.webp({ quality: 90, alphaQuality: 100 }).toBuffer();
async function kes(dosya, adet, secenek) {
  const z = await konturAyir(dosya, secenek);
  const kopuk = kopukSil(z.px, z.w, z.h, 0.0003); // kopuk gölge/kenar kırıntısı
  const { comps } = bilesenler(z.px, z.w, z.h);
  const { figs, atilanPx } = figurler(comps, z.w, z.h, adet, { pay: 3, sirala: adet > 1 ? 'izgara2x2' : 'soldanSaga', tutAlan: Math.round(z.w * z.h * 0.0005) });
  const p = figs.map((f) => { const buf = figurTampon(z.px, z.w, z.h, f), k = kutu(buf, z.w, z.h, 3); return { buf, k, cw: k.x1 - k.x0 + 1, ch: k.y1 - k.y0 + 1 }; });
  const alt = Math.round(PX * 0.01), olcek = (PX - alt) / Math.max(...p.flatMap((q) => [q.cw, q.ch]));
  const out = [];
  for (const q of p) {
    const ow = Math.round(q.cw * olcek), oh = Math.round(q.ch * olcek);
    const im = await kirp(q.buf, z.w, z.h, q.k).resize(ow, oh, { kernel: 'lanczos3' }).png().toBuffer();
    out.push({ b: await webp(sharp({ create: { width: PX, height: PX, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: im, left: Math.round((PX - ow) / 2), top: PX - oh - alt }])), figur: [ow, oh] });
  }
  return { out, zemin: hex(z.zemin), olcek: Number(olcek.toFixed(4)), atilanPx, kopuk, bosTohum: z.bosTohum, haleYari: z.haleYari };
}

const prev = fs.existsSync(JSON_YOL) ? JSON.parse(fs.readFileSync(JSON_YOL, 'utf8')) : {};
const veri = { melek: { ...prev.melek }, cuggul: { ...prev.cuggul }, araForm: { ...prev.araForm }, iblis: { ...prev.iblis }, sunak: { ...prev.sunak } };
const isler = [
  ...MELEK.map(([erdem, ham, hayvan, s]) => ({ grup: 'melek', dosya: `melek/melek-${ham}.jpg`, s, cikti: [[`melek-${erdem}`, { erdem, hayvan }]] })),
  { grup: 'cuggul', dosya: 'boss/cuggul-light.jpg', s: { hale: 'hepsi', egim: 12, tohum: [[0.7671, 0.2603], [0.675, 0.2637], [0.2095, 0.6196], [0.3442, 0.6611], [0.1528, 0.7974], [0.335, 0.8003], [0.167, 0.8086], [0.2793, 0.9014], [0.3481, 0.8994], [0.2407, 0.9063], [0.7749, 0.5986], [0.8228, 0.6294], [0.8579, 0.7168], [0.6255, 0.9014], [0.8286, 0.9072], [0.687, 0.9111], [0.6968, 0.9282]] }, cikti: EVRE.map(([evre, ad]) => [`cuggul-light-${evre}`, { kabile: 'light', evre, evreAd: ad }]) },
  ...['erkek', 'kadin'].map((c) => ({ grup: 'araForm', dosya: `dragonborn-ara-form/dragonborn-ara-form-${c}.jpg`, s: { golge: [0, 0.8, 1, 1], tohum: [[0.5, 0.732]] }, cikti: [[`dragonborn-ara-form-${c}`, { cinsiyet: c }]] })),
  // Koyu metal zeminle yakın renkte, koyu kontur sınır: tohum yok. Cebin'in vizör dumanı `hale`; armadillonun toprağı çizimin parçası, kalır.
  { grup: 'iblis', dosya: 'boss/iblis-cebin.jpg', s: { hale: [[0.69, 0.165, 0.085]] }, cikti: [['iblis-cebin', {}]] },
  { grup: 'sunak', dosya: 'boss/iblis-hayvan-armadillo.jpg', s: {}, cikti: [['sunak-armadillo', { iblis: 'iblis-cebin' }]] },
];
for (const is of isler) {
  if (SEC && !is.cikti.some(([id]) => SEC.includes(id))) continue;
  const yol = path.join(HAM, is.dosya);
  if (!fs.existsSync(yol)) { console.log('ATLANDI, kaynak yok:', is.dosya); continue; }
  const r = await kes(yol, is.cikti.length, is.s);
  is.cikti.forEach(([id, ek], i) => {
    const f = r.out[i];
    if (!DRY) fs.writeFileSync(path.join(OUT, `${id}.webp`), f.b);
    veri[is.grup][id] = { dosya: `boss/${id}.webp`, ...ek, kaynak: path.basename(is.dosya), bagli: BAGLI.has(id) || is.grup === 'cuggul', boyut: [PX, PX], figur: f.figur, sayfaOlcek: r.olcek, zemin: r.zemin };
    console.log(id, f.figur.join('x'), `${(f.b.length / 1024).toFixed(0)} kB`, `zemin ${r.zemin} boş tohum ${r.bosTohum} hale ${r.haleYari} kopuk ${r.kopuk} atılan ${r.atilanPx} px`);
  });
}
if (!DRY) {
  fs.writeFileSync(JSON_YOL, JSON.stringify({
    _not: 'KESIM-MELEK-NUR(-2): sekiz melek (`erdem` = hizalanma ekseni kimliği; ad ve unvan data/melek-adlari.json), Cuggul light kabilesi, Dragonborn ara formu, iblis Cebin ve armadillosu; node scripts/melek-nur-kesim.mjs üretir (kaynak depo dışı assets-ham/), elle düzenlenmez. Yalnız kesim: stat yok, oyuna bağlı değil (`bagli: false`); geliştirici galerisinde "Bağlanmamış" (npm run dd-gorsel). Cuggul evreleri aynı ölçekte; `figur` 512 karedeki figürün boyu.',
    ...veri }, null, 1) + '\n');
  fs.mkdirSync(KONTROL, { recursive: true });
  // Kontak sayfası: üstte koyu, altta açık zemin.
  const ids = Object.values(veri).flatMap((g) => Object.keys(g)), T = 300, SUT = 8, sat = Math.ceil(ids.length / SUT), H = T + 24;
  const comps = [{ input: { create: { width: SUT * T, height: sat * H, channels: 3, background: '#f2efe6' } }, left: 0, top: sat * H }];
  for (const [i, id] of ids.entries()) {
    const im = await sharp(path.join(OUT, `${id}.webp`)).resize(T - 8).png().toBuffer();
    for (const [k, fg] of [[0, '#ddd'], [1, '#222']]) { const left = (i % SUT) * T + 4, top = (Math.floor(i / SUT) + k * sat) * H + 4;
      comps.push({ input: im, left, top }, { input: Buffer.from(`<svg width="${T}" height="20"><text x="2" y="15" font-size="14" font-family="sans-serif" fill="${fg}">${id}</text></svg>`), left: left - 4, top: top + T - 8 }); }
  }
  await sharp({ create: { width: SUT * T, height: 2 * sat * H, channels: 3, background: '#1c1f26' } }).composite(comps).jpeg({ quality: 88 }).toFile(path.join(KONTROL, 'kontrol.jpg'));
}
