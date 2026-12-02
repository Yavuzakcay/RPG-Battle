// Efekt şeritlerinin kontrol sayfası (yalnız belge): verilen kaynak sayfaların (data/efekt-e2.json `kaynak`) şeritleri kare kare,
// koyu ve açık zeminde, kaydın karışımıyla (screen ya da normal). KUCUK-ARTIKLAR-2 B3.
//   node scripts/efekt-kontak.mjs <çıktı.jpg> <kaynak1,kaynak2>
import fs from 'node:fs';
import sharp from 'sharp';

const [cikti, kaynaklar] = process.argv.slice(2);
const E = JSON.parse(fs.readFileSync('data/efekt-e2.json', 'utf8')).efektler;
const ids = Object.keys(E).filter((id) => kaynaklar.split(',').includes(E[id].kaynak));
const T = 128, G = 6, ETK = 190, ZEMIN = [['#1c1f26', [28, 31, 38]], ['#8a8170', [138, 129, 112]]];
const maxKare = Math.max(...ids.map((id) => E[id].kare));
const W = ETK + ZEMIN.length * (maxKare * (T + 2) + G) + G, H = G + ids.length * (T + G);
const comps = [];
for (const [ri, id] of ids.entries()) {
  const r = E[id];
  const top = G + ri * (T + G);
  comps.push({ input: Buffer.from(`<svg width="${ETK}" height="${T}"><text x="4" y="${T / 2 - 6}" font-size="14" font-family="sans-serif" fill="#ddd">${id.replace('efekt-', '')}</text><text x="4" y="${T / 2 + 14}" font-size="12" font-family="sans-serif" fill="#999">${r.kare} kare · ${r.sure} ms · ${r.karisim}${r.dongu ? ' · döngü' : ''}</text></svg>`), left: 0, top });
  const sheet = sharp(`public/${r.yol}.webp`);
  for (const [zi, [, rgb]] of ZEMIN.entries()) for (let k = 0; k < r.kare; k++) {
    const kare = await sheet.clone().extract({ left: k * r.en, top: 0, width: r.en, height: r.boy }).resize(T, T).png().toBuffer();
    const zemin = sharp({ create: { width: T, height: T, channels: 3, background: { r: rgb[0], g: rgb[1], b: rgb[2] } } });
    const hucre = await zemin.composite([{ input: kare, blend: r.karisim === 'screen' ? 'screen' : 'over' }]).png().toBuffer();
    comps.push({ input: hucre, left: ETK + zi * (maxKare * (T + 2) + G) + k * (T + 2), top });
  }
}
await sharp({ create: { width: W, height: H, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 86 }).toFile(cikti);
console.log(ids.length, 'şerit →', cikti);
