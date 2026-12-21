// Görev APK-SERUVEN-GIZLE: APK derlemesinden (npm run build:apk → dist-apk/) Serüven'e özgü public/ dosyalarını çıkarır.
// Liste data/apk-haric.json (`haric` uygulanır, `oneri` yalnız raporda). Dosyalar depodan silinmez, yalnız derleme klasöründen.
// Denetim: derlenmiş JS/CSS/HTML'de çıkarılan yollara başvuru kalırsa (`ara` düzenli ifadesi) başarısız; APK'da 404 olurdu.
// Sahipsiz varlık: Vite `?url` ile içe aktarılan dosyayı, içe aktaran modül pakete girmese de assets/'e yazar (ör. Dünya
// haritasının Hapishane katmanı); assets/ içindeki metin olmayan ve hiçbir JS/CSS/HTML'de adı geçmeyen dosya da silinir.
// Rapor: public/ önce/sonra, çıkarılanların tek tek boyutu, öneriler, derleme klasörü toplamı, Play temel paket sınırı.
// Çalıştırma: node scripts/apk-haric.mjs [klasör] (varsayılan dist-apk) [--kuru: silmez, yalnız rapor] [--md <dosya>: raporu yaz]
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const kuru = args.includes('--kuru');
const mdAt = args.includes('--md') ? args[args.indexOf('--md') + 1] : null;
const outDir = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--md') ?? 'dist-apk';
const { haric, oneri } = JSON.parse(fs.readFileSync('data/apk-haric.json', 'utf8'));
/** Play temel paket (base module) indirme sınırı, MB (bilinen değer; harita/belgeler/APK-ONCESI.md). */
const PLAY_MB = 200;

const boyut = (p) => {
  if (!fs.existsSync(p)) return 0;
  const st = fs.statSync(p);
  if (!st.isDirectory()) return st.size;
  return fs.readdirSync(p).reduce((t, f) => t + boyut(path.join(p, f)), 0);
};
const mb = (b) => (b / 1024 / 1024).toFixed(1);

if (!fs.existsSync(path.join(outDir, 'index.html'))) { console.error(`apk-haric: ${outDir}/index.html yok (önce vite build --mode apk --outDir ${outDir}).`); process.exit(1); }

// 1. Başvuru denetimi: derlenmiş metin dosyalarında çıkarılacak yolların izi kalmamalı.
const metinler = [];
const tara = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (d === outDir && haric.some((h) => h.yol.split('/')[0] === f)) continue; tara(p); } else if (/\.(js|css|html)$/.test(f)) metinler.push(p); } };
tara(outDir);
const izler = [];
for (const h of haric) {
  const re = new RegExp(h.ara);
  for (const p of metinler) { const s = fs.readFileSync(p, 'utf8'); const m = re.exec(s); if (m) izler.push(`${h.yol}: ${path.relative(outDir, p)} … ${s.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')}`); }
}

// 2. Boyutlar (public/ kaynağından; derleme klasörü önce/sonra ayrıca).
const publicOnce = boyut('public');
const satirlar = haric.map((h) => ({ ...h, bayt: boyut(path.join('public', h.yol)) }));
const oneriSatir = oneri.map((o) => ({ ...o, bayt: boyut(path.join('public', o.yol)) }));
const haricToplam = satirlar.reduce((t, s) => t + s.bayt, 0);
const oneriToplam = oneriSatir.reduce((t, s) => t + s.bayt, 0);
const distOnce = boyut(outDir);
if (!kuru) for (const h of haric) fs.rmSync(path.join(outDir, h.yol), { recursive: true, force: true });
const butunMetin = metinler.map((p) => fs.readFileSync(p, 'utf8')).join('\n');
const assetsDir = path.join(outDir, 'assets');
const sahipsiz = (fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir).filter((f) => !/\.(js|css|html|map)$/.test(f) && !butunMetin.includes(f)) : [])
  .map((f) => ({ f, bayt: boyut(path.join(assetsDir, f)) }));
const sahipsizBayt = sahipsiz.reduce((t, s) => t + s.bayt, 0);
if (!kuru) for (const s of sahipsiz) fs.rmSync(path.join(assetsDir, s.f), { force: true });
const distSonra = boyut(outDir);

const rapor = [
  `public/ önce: ${mb(publicOnce)} MB, APK'ya giren: ${mb(publicOnce - haricToplam)} MB (çıkarılan ${mb(haricToplam)} MB)`,
  ...satirlar.map((s) => `  - ${s.yol}: ${mb(s.bayt)} MB${s.bayt === 0 ? ' (depoda yok)' : ''}`),
  `öneri (uygulanmadı): ${mb(oneriToplam)} MB`,
  ...oneriSatir.map((s) => `  - ${s.yol}: ${mb(s.bayt)} MB`),
  `sahipsiz derleme varlığı (assets/, adı hiçbir JS/CSS/HTML'de yok): ${sahipsiz.length ? sahipsiz.map((s) => `${s.f} ${mb(s.bayt)} MB`).join(', ') : 'yok'}${sahipsiz.length ? ` (toplam ${mb(sahipsizBayt)} MB)` : ''}`,
  `${outDir}/ önce: ${mb(distOnce)} MB, sonra: ${mb(distSonra)} MB${kuru ? ' (--kuru: silinmedi)' : ''}`,
  `Play temel paket sınırı ${PLAY_MB} MB: ${distSonra / 1024 / 1024 <= PLAY_MB ? 'altında' : `AŞIYOR (${mb(distSonra - PLAY_MB * 1024 * 1024)} MB fazla)`} (sıkıştırmasız; AAB indirme boyutu sıkıştırılmış ölçülür, webp/mp3/mp4 neredeyse sıkışmaz)`,
];
console.log(rapor.join('\n'));
if (mdAt) fs.writeFileSync(mdAt, rapor.join('\n') + '\n');
if (izler.length) { console.error(`apk-haric: derlemede çıkarılan yollara ${izler.length} başvuru var:\n${izler.join('\n')}`); process.exit(1); }
