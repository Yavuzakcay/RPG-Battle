// EFEKT-BAGLA: yeşil zeminli yüzey yamasının alt kenarındaki "kalınlık" bandını (aşağı uzatılmış yan yüz) kırpar.
// Kullanım: node scripts/yuzey-kalinlik-kirp.mjs <giriş> <çıkış.png> [--kontur 6]
// İçeriğin (yeşil olmayan) sol/sağ ucu, tepesi ve ölçülen üst yüz tabanından flat-top altıgen kurulur; altıgenin dışı zemin
// rengine boyanır, alttaki üç kenarın içine `kontur` px siyah çizilir (üst kenarlardaki kontur zaten görselde). Ham dosya
// değişmez; çıktı `npm run sprite-ice -- <klasör>` ile işlenir (yalnız o klasördeki yamalar).
import sharp from 'sharp';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const [inp, out] = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--kontur');
if (!inp || !out) { console.error('kullanım: node scripts/yuzey-kalinlik-kirp.mjs <giriş> <çıkış.png>'); process.exit(1); }
const K = Number(opt('--kontur', 6));

const { data, info } = await sharp(inp).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const at = (x, y) => (y * W + x) * 3;
const green = (i) => data[i + 1] > 110 && data[i + 1] - Math.max(data[i], data[i + 2]) > 45;
let xl = W, xr = -1, top = H, bot = -1;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!green(at(x, y))) { xl = Math.min(xl, x); xr = Math.max(xr, x); top = Math.min(top, y); bot = Math.max(bot, y); }
const w = xr - xl + 1; const q = w / 4;
// Üst yüzün tabanı: taban kenarının orta yarısındaki sütunlarda alttan yukarı zemin, kontur (koyu ya da koyu yeşil JPEG geçişi) ve
// bant rengi (koyu arduvaz) atlanır; ilk üst yüz pikseli. Ortanca alınır (çatlak sütunları sapmasın).
const dark = (i) => Math.max(data[i], data[i + 1], data[i + 2]) < 60 || data[i + 1] - Math.max(data[i], data[i + 2]) > 30;
const bandC = (i) => data[i] >= 50 && data[i] <= 90 && data[i + 1] >= 75 && data[i + 1] <= 110 && data[i + 2] >= 90 && data[i + 2] <= 130;
const ends = [];
for (let x = Math.round(xl + q * 1.5); x <= Math.round(xr - q * 1.5); x += 4) {
  let y = H - 1;
  while (y > top && green(at(x, y))) y--;
  while (y > top && dark(at(x, y))) y--;
  const e = y; while (y > top && bandC(at(x, y))) y--;
  if (e - y >= 12) ends.push(y + 1);
}
ends.sort((m, n) => m - n);
const base = ends.length ? ends[Math.floor(ends.length / 2)] + K : top + w * Math.sqrt(3) / 2;
const h = base - top; const cy = top + h / 2;
// Altıgenin içinde mi, alt kenarlara (taban + iki alt eğik) uzaklık (px).
const slope = (h / 2) / q;
function inside(x, y) {
  if (y < top || y > base) return null;
  const dy = Math.abs(y - cy); const half = w / 2 - dy / slope; const dx = Math.abs(x - (xl + w / 2));
  if (dx > half) return null;
  // Alt kenarlara dik uzaklık: taban (base − y), eğik kenar ((half − dx) · sin açı).
  const sinA = slope / Math.hypot(1, slope);
  const dBase = base - y; const dSide = y > cy ? (half - dx) * sinA : Infinity;
  return Math.min(dBase, dSide);
}
const G = [data[0], data[1], data[2]];
let cleared = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = at(x, y); const d = inside(x + 0.5, y + 0.5);
  // Dışarısı (eski kontur ve JPEG yeşil saçağı dahil) düz zemin; silinen içerik sayılır.
  if (d === null) { if (!green(i)) cleared++; data[i] = G[0]; data[i + 1] = G[1]; data[i + 2] = G[2]; } else if (d < K) { data[i] = 0; data[i + 1] = 0; data[i + 2] = 0; }
}
await sharp(data, { raw: { width: W, height: H, channels: 3 } }).png().toFile(out);
console.log(`${out}: içerik ${w}×${bot - top + 1} px → altıgen ${w}×${Math.round(h)} (oran ${((bot - top + 1) / w).toFixed(3)} → ${(h / w).toFixed(3)}), ${cleared} px kalınlık silindi`);
