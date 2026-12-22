// EFEKT-KESIM-1b: alan patlaması sprite'larının içerik yarıçapı (kare yarısına oran): en geniş karede alfa > 50 piksellerin %90'ının
// içinde kaldığı uzaklık. `data/efekt-baglama.json` `alanIcerik` tablosunun kaynağı (alan efekti alanın bütün altıgenlerini kaplasın).
// Çalıştırma: node scripts/efekt-icerik.mjs [ad ...] (ad yoksa `alanIcerik`'teki bütün adlar; yalnız yazdırır)
import fs from 'node:fs';
import sharp from 'sharp';

const kayit = { ...JSON.parse(fs.readFileSync('data/sprite-esleme.json', 'utf8')).efektler, ...JSON.parse(fs.readFileSync('data/efekt-e2.json', 'utf8')).efektler };
const tablo = JSON.parse(fs.readFileSync('data/efekt-baglama.json', 'utf8')).alanIcerik ?? {};
const adlar = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(tablo).filter((k) => !k.startsWith('_'));
for (const ad of adlar) {
  const r = kayit[`efekt-${ad}`];
  const { data, info } = await sharp(`public/${r.yol ?? `sprites/efekt-${ad}`}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let enGenis = 0;
  for (let f = 0; f < r.kare; f++) {
    const d = [];
    for (let y = 0; y < r.boy; y += 2) for (let x = 0; x < r.en; x += 2) if (data[(y * info.width + f * r.en + x) * 4 + 3] > 50) d.push(Math.hypot(x / (r.en / 2) - 1, y / (r.boy / 2) - 1));
    if (d.length < 50) continue;
    enGenis = Math.max(enGenis, d.sort((a, b) => a - b)[Math.floor(d.length * 0.9)]);
  }
  console.log(`"${ad}": ${enGenis.toFixed(2)}${tablo[ad] !== undefined && Math.abs(tablo[ad] - enGenis) > 0.011 ? `  (tabloda ${tablo[ad]})` : ''}`);
}
