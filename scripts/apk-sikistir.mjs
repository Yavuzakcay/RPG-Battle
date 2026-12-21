// Görev APK-BOYUT: APK derlemesindeki (npm run build:apk → dist-apk/) webp görselleri aynı piksel boyutunda yeniden sıkıştırır
// ve APK'da hiç istenmeyen yedek kopyaları (`sil`: webm'in mp4 yedeği) çıkarır. Kurallar data/apk-sikistirma.json; public/ ve
// web yapısı değişmez. Yalnız `durum: acik` kurallar uygulanır; `onay-bekliyor` kurallar kullanıcı onayına dek yalnız ölçülür.
// Yeni dosya eskinin `esikOran` katından küçük değilse eski dosya kalır; animasyonlu webp'ye dokunulmaz. Yalnız public/'teki
// kaynağıyla bayt bayt aynı dosya işlenir: aynı klasörde ikinci çalıştırma üst üste sıkıştırmaz.
//
// Çalıştırma:
//   node scripts/apk-sikistir.mjs [klasör=dist-apk]                 uygula (build:apk son adımı)
//   … --kuru                                                         yazmadan kazanç raporu
//   … --onay-bekleyenler                                             onay bekleyen kuralları da kat (--kuru ile ölçüm için)
//   … --olcum N                                                      kural başına N örnekte SSIM/PSNR (yazmaz)
//   … --ornek <klasör> [--adet K] [--en-kotu]                        kural başına K örneğin yan yana karşılaştırması (önce | sonra | fark ×8);
//                                                                    --en-kotu: 200 örnek içinden SSIM'i en düşük K dosya
//   … --envanter                                                     klasör tablosu (boyut, dosya sayısı, ortalama) + en büyük 30 dosya
//   … --yalniz a,b                                                   yalnız bu kural yolları
//   … --onbelleksiz                                                  önbelleği kullanma
// Önbellek: node_modules/.cache/apk-sikistir/ (anahtar = kaynak dosya + ayar + sharp sürümü özeti); sonraki çalıştırmalar
// yalnız değişen dosyaları kodlar. effort 5: effort 6 kırk kat yavaş (≈9 000 dosyada 22 dk), kazancı 1–2 puan fazla.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { goruntuFarki, yuzdelik } from './lib/goruntu-fark.mjs';

const args = process.argv.slice(2);
const deger = (ad) => (args.includes(ad) ? args[args.indexOf(ad) + 1] : null);
const DEGERLI = new Set(['--olcum', '--ornek', '--adet', '--yalniz']);
const outDir = args.find((a, i) => !a.startsWith('--') && !DEGERLI.has(args[i - 1])) ?? 'dist-apk';
const kuru = args.includes('--kuru');
const olcumN = deger('--olcum') ? Number(deger('--olcum')) : 0;
const ornekDir = deger('--ornek');
const adet = Number(deger('--adet') ?? 8);
const yalniz = deger('--yalniz')?.split(',');
const yazar = !kuru && !olcumN && !ornekDir && !args.includes('--envanter');
const ayar = JSON.parse(fs.readFileSync('data/apk-sikistirma.json', 'utf8'));
const PLAY_MB = 200;
const KAYNAK = 'public';
const mb = (b) => (b / 1024 / 1024).toFixed(1);

if (!fs.existsSync(path.join(outDir, 'index.html'))) { console.error(`apk-sikistir: ${outDir}/index.html yok (önce npm run build:apk).`); process.exit(1); }

const dosyalar = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { recursive: true }).map((f) => path.join(d, f)).filter((p) => fs.statSync(p).isFile()) : []);
const boyut = (d) => dosyalar(d).reduce((t, p) => t + fs.statSync(p).size, 0);

/** webp kabı: 'kayipli' (VP8), 'kayipsiz' (VP8L), 'animasyon', ya da null (webp değil). */
function webpTuru(buf) {
  if (buf.length < 16 || buf.toString('latin1', 0, 4) !== 'RIFF' || buf.toString('latin1', 8, 12) !== 'WEBP') return null;
  let kayipsiz = false;
  for (let o = 12; o + 8 <= buf.length;) {
    const ad = buf.toString('latin1', o, o + 4);
    const uz = buf.readUInt32LE(o + 4);
    if (ad === 'ANIM' || ad === 'ANMF') return 'animasyon';
    if (ad === 'VP8L') kayipsiz = true;
    if (ad === 'VP8 ') return 'kayipli';
    o += 8 + uz + (uz & 1);
  }
  return kayipsiz ? 'kayipsiz' : 'kayipli';
}

// --envanter: 1. maddenin raporu.
if (args.includes('--envanter')) {
  const ust = fs.readdirSync(outDir).filter((f) => fs.statSync(path.join(outDir, f)).isDirectory());
  const satir = ust.map((d) => { const fs_ = dosyalar(path.join(outDir, d)); const b = fs_.reduce((t, p) => t + fs.statSync(p).size, 0); return { d, b, n: fs_.length }; }).sort((a, b) => b.b - a.b);
  const kok = dosyalar(outDir).filter((p) => path.dirname(p) === outDir);
  console.log('| Klasör | MB | Dosya | Ortalama kB |\n|---|---:|---:|---:|');
  for (const s of satir) console.log(`| \`${s.d}/\` | ${mb(s.b)} | ${s.n} | ${(s.b / s.n / 1024).toFixed(1)} |`);
  console.log(`| (kök dosyalar) | ${mb(kok.reduce((t, p) => t + fs.statSync(p).size, 0))} | ${kok.length} | |`);
  console.log(`| **Toplam** | **${mb(boyut(outDir))}** | **${dosyalar(outDir).length}** | |\n`);
  const buyuk = dosyalar(outDir).map((p) => ({ p: path.relative(outDir, p), b: fs.statSync(p).size })).sort((a, b) => b.b - a.b).slice(0, 30);
  console.log('| # | Dosya | kB |\n|---:|---|---:|');
  buyuk.forEach((s, i) => console.log(`| ${i + 1} | \`${s.p}\` | ${(s.b / 1024).toFixed(0)} |`));
  process.exit(0);
}

const kurallar = ayar.kurallar.filter((k) => k.durum === 'acik' || (k.durum === 'onay-bekliyor' && (args.includes('--onay-bekleyenler') || olcumN || ornekDir)))
  .filter((k) => !yalniz || yalniz.includes(k.yol));
const kuralOf = (rel) => ayar.kurallar.find((k) => rel === k.yol || rel.startsWith(k.yol + '/'));

/** Derlemedeki dosya public/'teki kaynağıyla aynı mı (bayt bayt): yalnız işlenmemiş dosya kodlanır, ikinci çalıştırma üst üste kayıp yapmaz. */
function kaynakla(rel) {
  const k = path.join(KAYNAK, rel);
  if (!fs.existsSync(k)) return false;
  const p = path.join(outDir, rel);
  return fs.statSync(k).size === fs.statSync(p).size && fs.readFileSync(k).equals(fs.readFileSync(p));
}
/** Kuralın uygulanacağı dosyalar (göreli yol), türüyle. */
function adaylar(k) {
  return dosyalar(path.join(outDir, k.yol)).filter((p) => p.endsWith('.webp')).map((p) => path.relative(outDir, p).split(path.sep).join('/'))
    .filter((rel) => kuralOf(rel) === k && kaynakla(rel))
    .map((rel) => ({ rel, tur: webpTuru(fs.readFileSync(path.join(outDir, rel))) }))
    .filter((x) => x.tur === 'kayipli' || (x.tur === 'kayipsiz' && k.kayipsiz === 'donustur'));
}

const ONBELLEK = args.includes('--onbelleksiz') ? null : path.join('node_modules', '.cache', 'apk-sikistir');
if (ONBELLEK) fs.mkdirSync(ONBELLEK, { recursive: true });
const ozet = (...parca) => { const h = crypto.createHash('sha256'); for (const p of parca) h.update(p); return h.digest('hex').slice(0, 40); };
async function yenidenKodla(k, buf) {
  const anahtar = ONBELLEK && path.join(ONBELLEK, ozet(buf, JSON.stringify(k.webp), String(ayar.esikOran), sharp.versions.sharp, sharp.versions.webp ?? ''));
  if (anahtar && fs.existsSync(anahtar + '.webp')) return fs.readFileSync(anahtar + '.webp');
  if (anahtar && fs.existsSync(anahtar + '.ayni')) return null;
  const yeni = await sharp(buf).webp(k.webp).toBuffer();
  const sonuc = yeni.length < buf.length * ayar.esikOran ? yeni : null;
  if (anahtar) { if (sonuc) fs.writeFileSync(anahtar + '.webp', sonuc); else fs.writeFileSync(anahtar + '.ayni', ''); }
  return sonuc;
}

/** Sınırlı eşzamanlılıkla sırayla işler. */
async function havuz(liste, is) {
  const n = Math.max(1, Math.min(8, os.availableParallelism?.() ?? 4));
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < liste.length) { const j = i++; await is(liste[j], j); } }));
}
const ornekle = (liste, n) => { const adim = Math.max(1, Math.floor(liste.length / n)); return liste.filter((_, i) => i % adim === 0).slice(0, n); };
const ham = (buf) => sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

// --olcum N: kural başına örnekte kazanç ve fark (yazmaz).
if (olcumN) {
  console.log('| Kural | Durum | Örnek | Kazanç | SSIM ort. | SSIM en düşük | PSNR medyan | PSNR %5 | Alfa PSNR %5 |\n|---|---|---:|---:|---:|---:|---:|---:|---:|');
  for (const k of kurallar) {
    const ornek = ornekle(adaylar(k), olcumN);
    let once = 0, sonra = 0; const ssim = [], psnr = [], alfa = [];
    await havuz(ornek, async ({ rel }) => {
      const buf = fs.readFileSync(path.join(outDir, rel));
      const yeni = (await yenidenKodla(k, buf)) ?? buf;
      once += buf.length; sonra += yeni.length;
      const f = goruntuFarki(await ham(buf), await ham(yeni));
      ssim.push(f.ssim); psnr.push(f.psnr); if (f.alfaVar) alfa.push(f.psnrAlfa);
    });
    const ort = ssim.reduce((a, b) => a + b, 0) / (ssim.length || 1);
    console.log(`| \`${k.yol}\` | ${k.durum} | ${ornek.length} | %${((1 - sonra / (once || 1)) * 100).toFixed(1)} | ${ort.toFixed(4)} | ${yuzdelik(ssim, 0).toFixed(4)} | ${yuzdelik(psnr, 0.5).toFixed(1)} | ${yuzdelik(psnr, 0.05).toFixed(1)} | ${alfa.length ? yuzdelik(alfa, 0.05).toFixed(1) : '–'} |`);
  }
  process.exit(0);
}

// --ornek: kural başına K örneğin karşılaştırma sayfası (satır: önce | sonra | fark ×8, gri zeminde; küçükler büyütülür).
if (ornekDir) {
  fs.mkdirSync(ornekDir, { recursive: true });
  const HUC = 256, ETIKET = 22;
  for (const k of kurallar) {
    let ornek = ornekle(adaylar(k), adet);
    if (args.includes('--en-kotu')) {
      const puan = [];
      await havuz(ornekle(adaylar(k), 200), async (x) => { const buf = fs.readFileSync(path.join(outDir, x.rel)); puan.push({ x, s: goruntuFarki(await ham(buf), await ham((await yenidenKodla(k, buf)) ?? buf)).ssim }); });
      ornek = puan.sort((a, b) => a.s - b.s).slice(0, adet).map((p) => p.x);
    }
    const satirlar = [];
    for (const { rel } of ornek) {
      const buf = fs.readFileSync(path.join(outDir, rel));
      const yeni = (await yenidenKodla(k, buf)) ?? buf;
      const a = await ham(buf), b = await ham(yeni);
      const f = goruntuFarki(a, b);
      const { width: w, height: h } = a.info;
      const fark = Buffer.alloc(w * h * 4);
      for (let i = 0; i < fark.length; i += 4) {
        for (let c = 0; c < 3; c++) fark[i + c] = Math.min(255, Math.abs(a.data[i + c] * a.data[i + 3] / 255 - b.data[i + c] * b.data[i + 3] / 255) * 8);
        fark[i + 3] = 255;
      }
      const olcek = Math.min(HUC / w, HUC / h);
      const kip = olcek >= 2 ? 'nearest' : 'lanczos3';
      const hucre = async (raw) => sharp(raw, { raw: { width: w, height: h, channels: 4 } })
        .resize(Math.round(w * olcek), Math.round(h * olcek), { kernel: kip })
        .flatten({ background: '#808080' }).png().toBuffer();
      const parcalar = [await hucre(a.data), await hucre(b.data), await hucre(fark)];
      const yazi = `${rel}  ${(buf.length / 1024).toFixed(1)} → ${(yeni.length / 1024).toFixed(1)} kB  SSIM ${f.ssim.toFixed(4)}  PSNR ${f.psnr.toFixed(1)}`;
      const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${HUC * 3 + 8}" height="${ETIKET}"><rect width="100%" height="100%" fill="#202020"/><text x="4" y="16" font-family="sans-serif" font-size="13" fill="#f0f0f0">${yazi.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text></svg>`);
      satirlar.push({ svg, parcalar });
    }
    const satirH = HUC + ETIKET + 4;
    const tuval = sharp({ create: { width: HUC * 3 + 8, height: satirH * satirlar.length + 24, channels: 3, background: '#303030' } });
    const baslik = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${HUC * 3 + 8}" height="24"><text x="4" y="17" font-family="sans-serif" font-size="14" fill="#ffffff">${k.yol}: önce | sonra (${JSON.stringify(k.webp).replace(/"/g, '')}) | fark ×8</text></svg>`);
    const katlar = [{ input: baslik, top: 0, left: 0 }];
    satirlar.forEach((s, i) => {
      const y = 24 + i * satirH;
      katlar.push({ input: s.svg, top: y, left: 0 });
      s.parcalar.forEach((p, j) => katlar.push({ input: p, top: y + ETIKET, left: j * (HUC + 4) }));
    });
    const dosya = path.join(ornekDir, `apk-boyut-${k.yol.replace(/\//g, '-')}${args.includes('--en-kotu') ? '-en-kotu' : ''}.png`);
    await tuval.composite(katlar).png().toFile(dosya);
    console.log(`örnek: ${dosya} (${satirlar.length} satır)`);
  }
  process.exit(0);
}

// Uygula ya da --kuru: kural başına önce/sonra.
const distOnce = boyut(outDir);
const rapor = [];
let kazancToplam = 0;
for (const k of kurallar) {
  const liste = adaylar(k);
  let once = 0, sonra = 0, yazilan = 0;
  await havuz(liste, async ({ rel }) => {
    const p = path.join(outDir, rel);
    const buf = fs.readFileSync(p);
    const yeni = await yenidenKodla(k, buf);
    once += buf.length; sonra += (yeni ?? buf).length;
    if (yeni) { yazilan++; if (yazar) fs.writeFileSync(p, yeni); }
  });
  kazancToplam += once - sonra;
  rapor.push(`  - ${k.yol} (${k.durum}): ${liste.length} aday, ${yazilan} yeniden yazıldı; ${mb(once)} → ${mb(sonra)} MB (−${mb(once - sonra)} MB)`);
}
for (const s of yalniz ? [] : ayar.sil ?? []) {
  const liste = dosyalar(path.join(outDir, s.yol)).filter((p) => p.endsWith(s.uzanti));
  const b = liste.reduce((t, p) => t + fs.statSync(p).size, 0);
  kazancToplam += b;
  if (yazar) for (const p of liste) fs.rmSync(p);
  rapor.push(`  - sil ${s.yol}/*${s.uzanti}: ${liste.length} dosya, −${mb(b)} MB`);
}
const distSonra = yazar ? boyut(outDir) : distOnce - kazancToplam;
console.log([
  `apk-sikistir${yazar ? '' : ' (yazmadan)'}: ${outDir}/ ${mb(distOnce)} → ${mb(distSonra)} MB (−${mb(kazancToplam)} MB)`,
  ...rapor,
  `Play temel paket sınırı ${PLAY_MB} MB: ${distSonra / 1024 / 1024 <= PLAY_MB ? 'altında' : `AŞIYOR (${mb(distSonra - PLAY_MB * 1024 * 1024)} MB fazla)`} (sıkıştırmasız klasör; AAB indirme boyutu sıkıştırılmış ölçülür)`,
].join('\n'));
