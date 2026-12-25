// IBLIS-CUGGUL-KES: 7 iblis, 7 sunak hayvanı, 8 Cuggul kabilesinin 32 görseli (yalnız kesim; stat yok, oyuna bağlı değil).
//   node scripts/iblis-cuggul.mjs [--grup iblis|sunak|cuggul] [--kuru]
// Kaynak (depo dışı): assets-ham/iblis/iblis-<ad>.jpg (tek figür), iblis-hayvan-1/2.jpg (2×2), assets-ham/cuggul/cuggul-<kabile>.jpg
// (2×2: sol üst -1, sağ üst -2, sol alt -3, sağ alt -boss). Zemin ayırma boss hattının çekirdeği (lib/zemin-kesim.mjs `zeminAyir`,
// köşe zemin modeli; bu sayfalarda zemin gri). Çok figürlü sayfa bağlı bileşenle (`figurler`); gövdeler birbirine bağlıysa (bileşen
// sayısı yetmez ya da 2×2'ye oturmaz) sayfa atlanır ve raporlanır. Aynı sayfadaki figürler aynı ölçekte: sayfanın en büyük figür
// kutusu kadar kare tuval, figür altta ortada, tuval OUT px'e küçülür (küçük evre küçük kalır). Tek figürlü iblis boss hattı gibi
// uzun kenar OUT. Boss halesi: kesimde gövdeye bağlı yarı saydam kısmı kalır, kenarı yumuşatılır (alfa ≤ HALE_ALFA dış piksel
// 1 px aşınma yerine yumuşak geçiş); kırpılmaz.
// Çıktı public/boss/<kimlik>.webp, data/iblis-cuggul-gorsel.json (bagli: false), kontrol harita/belgeler/iblis-cuggul-kontrol/.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { zeminAyir, bilesenler, figurler, figurTampon, kutu, kirp, hex } from './lib/zemin-kesim.mjs';
// MAHSER-YOL-A: oyuna bağlanan iblis/melek jetonları (`boss-gorsel.json` `mahser`).
const BAGLI = new Set(Object.keys(JSON.parse(fs.readFileSync('data/boss-gorsel.json', 'utf8')).mahser ?? {}));
// UNUTULANLAR-1: kadronun hayvanı olarak bağlanan sunak hayvanları (`data/mahser-kadro.json`).
for (const k of Object.values(JSON.parse(fs.readFileSync('data/mahser-kadro.json', 'utf8')).kadrolar)) if (k.hayvan) BAGLI.add(path.basename(k.hayvan.gorsel, '.webp'));

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const DRY = args.includes('--kuru');
const GRUP = opt('--grup');
const OUT = 'public/boss';
const OUT_PX = 512;
const KONTROL = 'harita/belgeler/iblis-cuggul-kontrol';
const JSON_YOL = 'data/iblis-cuggul-gorsel.json';

const IBLIS = ['hodbin', 'haris', 'fettan', 'hasid', 'semiz', 'gazab', 'atalet'];
const SUNAK = [
  ['iblis-hayvan-1', [['sunak-aslan', 'hodbin'], ['sunak-kuzgun', 'haris'], ['sunak-siren', 'fettan'], ['sunak-yilan', 'hasid']]],
  ['iblis-hayvan-2', [['sunak-domuz', 'semiz'], ['sunak-minotor', 'gazab'], ['sunak-panda', 'atalet']]],
];
const KABILE = ['forest', 'ice', 'lava', 'meadow', 'rock', 'root', 'sand', 'swamp'];
const EVRE = ['1', '2', '3', 'boss'];

const yaz = (id, buf) => { if (!DRY) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, `${id}.webp`), buf); } };
const webp = (img) => img.webp({ quality: 90, alphaQuality: 100 }).toBuffer();

/** Tek figür: en büyük bileşen + kutusunun içindeki kopuk parçalar; uzun kenar OUT_PX. */
async function tekFigur(dosya) {
  const z = await zeminAyir(dosya, { work: 2048 });
  const { comps } = bilesenler(z.px, z.w, z.h);
  const { figs, atilanPx } = figurler(comps, z.w, z.h, 1, { pay: 3, sirala: 'soldanSaga' });
  const buf = figurTampon(z.px, z.w, z.h, figs[0]);
  const k = kutu(buf, z.w, z.h, 3);
  const cw = k.x1 - k.x0 + 1, ch = k.y1 - k.y0 + 1, s = Math.min(1, OUT_PX / Math.max(cw, ch));
  const b = await webp(kirp(buf, z.w, z.h, k).resize(Math.round(cw * s), Math.round(ch * s), { kernel: 'lanczos3' }));
  return { b, boyut: [Math.round(cw * s), Math.round(ch * s)], zemin: hex(z.zemin), atilanPx };
}

/** Yarı saydam dış kenar (hale): alfası < esik olan ve tam opak olmayan komşusu bulunan pikselleri 1 kez yumuşat (3×3 ortalama alfa). */
function haleYumusat(buf, w, h, k, esik = 200) {
  const a0 = new Uint8ClampedArray((k.x1 - k.x0 + 1) * (k.y1 - k.y0 + 1));
  const W = k.x1 - k.x0 + 1;
  for (let y = k.y0; y <= k.y1; y++) for (let x = k.x0; x <= k.x1; x++) a0[(y - k.y0) * W + (x - k.x0)] = buf[(y * w + x) * 4 + 3];
  let n = 0;
  for (let y = k.y0 + 1; y < k.y1; y++) for (let x = k.x0 + 1; x < k.x1; x++) {
    const a = a0[(y - k.y0) * W + (x - k.x0)];
    if (!a || a >= esik) continue;
    let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += a0[(y + dy - k.y0) * W + (x + dx - k.x0)];
    const yeni = Math.min(a, Math.round(s / 9));
    if (yeni !== a) { buf[(y * w + x) * 4 + 3] = yeni; n++; }
  }
  return n;
}

/** 2×2 sayfa: figürler aynı ölçekte kare tuvallere. Döner: { figs: [{ b, kutu }], ... } ya da { atla: neden }. */
async function sayfa(dosya, adet, { hale = [] } = {}) {
  const z = await zeminAyir(dosya, { work: 2048 });
  const { px, w, h } = z;
  const { comps } = bilesenler(px, w, h);
  const buyuk = comps.filter((c) => c.n > w * h * 0.004).length;
  if (buyuk < adet) return { atla: `büyük bileşen ${buyuk} < ${adet} (gövdeler birbirine bağlı)`, zemin: hex(z.zemin) };
  let sonuc;
  try { sonuc = figurler(comps, w, h, adet, { pay: 3, tutAlan: Math.round(w * h * 0.002) }); } catch (e) { return { atla: String(e.message), zemin: hex(z.zemin) }; }
  const parcalar = sonuc.figs.map((f, i) => {
    const buf = figurTampon(px, w, h, f);
    const k = kutu(buf, w, h, 3);
    const yumusak = hale.includes(i) ? haleYumusat(buf, w, h, k) : 0;
    return { buf, k, cw: k.x1 - k.x0 + 1, ch: k.y1 - k.y0 + 1, atilan: f.atilan.reduce((n, c) => n + c.n, 0), yumusak };
  });
  const S = Math.max(...parcalar.map((p) => Math.max(p.cw, p.ch)));
  const olcek = OUT_PX / S;
  const out = [];
  for (const p of parcalar) {
    const ow = Math.max(1, Math.round(p.cw * olcek)), oh = Math.max(1, Math.round(p.ch * olcek));
    const im = await kirp(p.buf, w, h, p.k).resize(ow, oh, { kernel: 'lanczos3' }).png().toBuffer();
    const b = await webp(sharp({ create: { width: OUT_PX, height: OUT_PX, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: im, left: Math.round((OUT_PX - ow) / 2), top: OUT_PX - oh - Math.round(OUT_PX * 0.01) }]));
    out.push({ b, boyut: [OUT_PX, OUT_PX], figur: [ow, oh], hamKutu: [p.cw, p.ch], atilanPx: p.atilan, ...(p.yumusak ? { haleYumusak: p.yumusak } : {}) });
  }
  return { figs: out, zemin: hex(z.zemin), olcek: Number(olcek.toFixed(4)) };
}

const prev = fs.existsSync(JSON_YOL) ? JSON.parse(fs.readFileSync(JSON_YOL, 'utf8')) : {};
const veri = { iblis: { ...(prev.iblis ?? {}) }, sunak: { ...(prev.sunak ?? {}) }, cuggul: { ...(prev.cuggul ?? {}) } };
const atlanan = [];
const kontrol = { iblis: [], sunak: [], cuggul: [] };

if (!GRUP || GRUP === 'iblis') for (const ad of IBLIS) {
  const dosya = `assets-ham/iblis/iblis-${ad}.jpg`, id = `iblis-${ad}`;
  if (!fs.existsSync(dosya)) { atlanan.push(`${id}: kaynak yok`); continue; }
  const r = await tekFigur(dosya);
  yaz(id, r.b);
  veri.iblis[id] = { dosya: `boss/${id}.webp`, kaynak: path.basename(dosya), bagli: BAGLI.has(id), boyut: r.boyut, zemin: r.zemin };
  kontrol.iblis.push([id, r.b]);
  console.log(id, r.boyut.join('x'), `atılan ${r.atilanPx} px`);
}
if (!GRUP || GRUP === 'sunak') for (const [sf, liste] of SUNAK) {
  const dosya = `assets-ham/iblis/${sf}.jpg`;
  if (!fs.existsSync(dosya)) { atlanan.push(`${sf}: kaynak yok`); continue; }
  const r = await sayfa(dosya, liste.length);
  if (r.atla) { atlanan.push(`${sf}: ${r.atla}`); console.log(sf, 'ATLANDI', r.atla); continue; }
  liste.forEach(([id, iblis], i) => {
    const f = r.figs[i];
    yaz(id, f.b);
    veri.sunak[id] = { dosya: `boss/${id}.webp`, iblis: `iblis-${iblis}`, kaynak: `${sf}.jpg`, hucre: i + 1, bagli: BAGLI.has(id), boyut: f.boyut, figur: f.figur, sayfaOlcek: r.olcek, zemin: r.zemin };
    kontrol.sunak.push([id, f.b]);
    console.log(id, f.figur.join('x'), `atılan ${f.atilanPx} px`);
  });
}
if (!GRUP || GRUP === 'cuggul') for (const kab of KABILE) {
  const dosya = `assets-ham/cuggul/cuggul-${kab}.jpg`;
  if (!fs.existsSync(dosya)) { atlanan.push(`cuggul-${kab}: kaynak yok`); continue; }
  const r = await sayfa(dosya, 4, { hale: [3] });
  if (r.atla) { atlanan.push(`cuggul-${kab}: ${r.atla}`); console.log(kab, 'ATLANDI', r.atla); continue; }
  EVRE.forEach((ev, i) => {
    const id = `cuggul-${kab}-${ev}`, f = r.figs[i];
    yaz(id, f.b);
    veri.cuggul[id] = { dosya: `boss/${id}.webp`, kabile: kab, evre: ev, kaynak: `cuggul-${kab}.jpg`, bagli: true, boyut: f.boyut, figur: f.figur, sayfaOlcek: r.olcek, zemin: r.zemin, ...(f.haleYumusak ? { haleYumusak: f.haleYumusak } : {}) };
    kontrol.cuggul.push([id, f.b]);
    console.log(id, f.figur.join('x'), `atılan ${f.atilanPx} px`, f.haleYumusak ? `hale ${f.haleYumusak}` : '');
  });
}

if (!DRY) {
  fs.writeFileSync(JSON_YOL, JSON.stringify({
    _not: 'IBLIS-CUGGUL-KES: yedi iblis, sunak hayvanları ve Cuggul kabileleri; node scripts/iblis-cuggul.mjs üretir (kaynak depo dışı assets-ham/iblis/, assets-ham/cuggul/), elle düzenlenmez. Yalnız kesim: stat bloğu yok, oyuna bağlı değil (`bagli: false`); geliştirici galerisinde "Bağlanmamış" sekmesi (npm run dd-gorsel). `sunak[].iblis`: hayvanın ait olduğu iblis. Sayfalı görseller aynı sayfada aynı ölçekte kare (`sayfaOlcek` ham px → çıktı px); `figur` karedeki figürün boyu. Cuggul `evre` 1/2/3/boss; boss halesi kırpılmadı, yarı saydam kenarı yumuşatıldı (`haleYumusak` piksel sayısı).',
    ...veri,
  }, null, 1) + '\n');
  // Kontrol: koyu ve açık zeminde ızgara (grup başına satırlar).
  fs.mkdirSync(KONTROL, { recursive: true });
  const T = 200, G = 6, SUT = 8;
  const hepsi = [...kontrol.iblis, ...kontrol.sunak, ...kontrol.cuggul];
  if (hepsi.length) for (const [ad, bg, fg] of [['koyu', '#1c1f26', '#ddd'], ['acik', '#f2efe6', '#222']]) {
    const comps = [];
    hepsi.forEach(([id, b], i) => {
      const x = G + (i % SUT) * (T + G), y = G + Math.floor(i / SUT) * (T + 26 + G);
      comps.push({ input: b, left: x, top: y, _r: true });
      comps.push({ input: Buffer.from(`<svg width="${T}" height="22"><text x="2" y="16" font-size="14" font-family="sans-serif" fill="${fg}">${id}</text></svg>`), left: x, top: y + T + 2 });
    });
    for (const c of comps) if (c._r) { c.input = await sharp(c.input).resize(T, T, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer(); delete c._r; }
    const satir = Math.ceil(hepsi.length / SUT);
    await sharp({ create: { width: G + SUT * (T + G), height: G + satir * (T + 26 + G), channels: 3, background: bg } }).composite(comps).jpeg({ quality: 85 }).toFile(path.join(KONTROL, `kontrol-${ad}.jpg`));
  }
}
if (atlanan.length) console.log('ATLANAN:', atlanan.join(' | '));
