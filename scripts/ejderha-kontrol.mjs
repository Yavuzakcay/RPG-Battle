// EJDERHA-ICE-AKTAR B3: kontrol sayfaları (yalnız belge; oyuna girmez) → harita/belgeler/ejderha-kontrol/.
//   node scripts/ejderha-kontrol.mjs
// (b) mucevher-koyu/acik.jpg: 5 hat × evre (yavru/genç/yetişkin/kadim + Alfa -b sürümleri), koyu ve açık zeminde.
// (c) olcek-yetiskin.jpg: her SRD renginin yetişkini ve her hattın yetişkini, haritanın gerçek ölçeğinde (altıgen eni × token-sizes
//     ölçeği; altıgen 1 yakınlaştırmada ≈160 px varsayıldı), yanında Medium karakter jetonu, Çöl haritası zemininde.
//     Uygulamadan alınmış ekran görüntüsü DEĞİL: aynı ölçek kuralıyla elle bileşim.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT = 'harita/belgeler/ejderha-kontrol';
fs.mkdirSync(OUT, { recursive: true });
const svgYazi = (w, h, s, renk, boy = 18) => Buffer.from(`<svg width="${w}" height="${h}"><text x="4" y="${h / 2}" font-size="${boy}" font-family="sans-serif" fill="${renk}">${s}</text></svg>`);
const HATLAR = [['alpha', 'Alfa/Safir', 'alphlet', 'alphyr', 'alphadrake', 'alphawyrm'], ['omega', 'Omega/Yakut', 'omeglet', 'omegyr', 'omegadrake', 'omegawyrm'], ['delta', 'Delta/Zümrüt', 'deltlet', 'deltyr', 'deltadrake', 'deltawyrm'], ['sigma', 'Sigma/Kristal', 'sigmlet', 'sigmyr', 'sigmadrake', 'sigmawyrm'], ['gamma', 'Gamma/Ametist', 'gamlet', 'gammyr', 'gammadrake', 'gammawyrm'], ['alpha-b', 'Alfa -b', null, null, 'alphadrake-b', 'alphawyrm-b']];
const T = 220, G = 6, ETK = 150;
for (const [ad, bg, fg] of [['koyu', '#1c1f26', '#ddd'], ['acik', '#f2efe6', '#222']]) {
  const comps = [];
  for (let ri = 0; ri < HATLAR.length; ri++) {
    comps.push({ input: svgYazi(ETK, T, HATLAR[ri][1], fg), left: 0, top: G + ri * (T + G) });
    for (let k = 0; k < 4; k++) {
      const id = HATLAR[ri][2 + k];
      if (!id) continue;
      const im = await sharp(`public/boss/${id}.webp`).resize(T, T, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
      comps.push({ input: im, left: ETK + G + k * (T + G), top: G + ri * (T + G) });
    }
  }
  await sharp({ create: { width: ETK + G + 4 * (T + G), height: G + HATLAR.length * (T + G), channels: 3, background: bg } }).composite(comps).jpeg({ quality: 85 }).toFile(path.join(OUT, `mucevher-${ad}.jpg`));
}

// (c) gerçek ölçek
const HEX = 160;
const olcek = JSON.parse(fs.readFileSync('data/token-sizes.json', 'utf8')).scale;
const srd = JSON.parse(fs.readFileSync('data/monsters.json', 'utf8'));
const liste = Array.isArray(srd) ? srd : srd.monsters ?? Object.values(srd);
const boyut = Object.fromEntries(liste.map((m) => [m.id, m.size]));
const kad = JSON.parse(fs.readFileSync('data/canavarlar-kadim.json', 'utf8')).canavarlar;
for (const m of kad) boyut[m.id] = m.size;
const RENK = ['red', 'blue', 'green', 'black', 'white', 'gold', 'silver', 'bronze', 'brass', 'copper'];
const kalem = [...RENK.map((r) => [`adult-${r}-dragon`, `monsters/adult-${r}-dragon.webp`]), ...HATLAR.slice(0, 5).map((h) => [h[4], `boss/${h[4]}.webp`])];
const HUC = olcek.H * HEX + HEX + 40, SUT = 5, SATIR = Math.ceil(kalem.length / SUT), YUK = olcek.H * HEX + 60;
const W = SUT * HUC, H = SATIR * YUK;
const zemin = await sharp('public/maps/col/col-gemi-enkazi.webp').resize(W, H, { fit: 'cover' }).modulate({ brightness: 0.85 }).png().toBuffer();
const comps = [];
const insan = await sharp('public/characters/human-male-fighter.webp').resize(HEX * olcek.M, HEX * olcek.M).png().toBuffer();
for (let i = 0; i < kalem.length; i++) {
  const [id, dosya] = kalem[i];
  const s = Math.round(HEX * olcek[boyut[id]]);
  const x = (i % SUT) * HUC, y = Math.floor(i / SUT) * YUK;
  const im = await sharp(`public/${dosya}`).resize(s, s, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  comps.push({ input: im, left: x + 10, top: y + YUK - 30 - s });
  comps.push({ input: insan, left: x + 10 + s, top: y + YUK - 30 - HEX });
  comps.push({ input: svgYazi(HUC, 26, `${id} (${boyut[id]} ×${olcek[boyut[id]]})`, '#fff', 16), left: x, top: y + YUK - 28 });
}
await sharp(zemin).composite(comps).jpeg({ quality: 82 }).toFile(path.join(OUT, 'olcek-yetiskin.jpg'));
console.log('tamam', OUT);
