/**
 * AKIN-BIYOM: Akın kurulumundaki biyom kartlarının küçük görselleri. `node scripts/akin-kapak.mjs [ad…]` (ad verilmezse hepsi): her
 * biyomun `kapak` haritasının (data/akinlar.json) v2 gündüz görselinden ortadan kırpılmış 480×216 webp → public/akin/<biyom>.webp; Karışık, sekiz
 * bölgeden birer dikey dilim (`KARISIK`). Malek Koşusu kartı: Çekirdek Taht'ın önünde Kara Malek (iki kat en). Harita görselleri yalnız okunur. Kapak haritası değişirse yeniden çalıştırılır.
 */
import { mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import sharp from 'sharp';

const EN = 480, BOY = 216, WEBP = { quality: 74, effort: 6 };
const { biyomlar } = JSON.parse(readFileSync('data/akinlar.json', 'utf8'));
const KARISIK = ['orman-heykel-golu', 'buzul-kamp', 'dag-kopru', 'batak-adalar', 'col-ejder-mezari', 'derinlikler-mantar-magarasi', 'volkan', 'kasaba-han'];
const istenen = process.argv.slice(2);
const yazilir = (ad) => !istenen.length || istenen.includes(ad);
const haritalar = readdirSync('harita', { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => {
  try { return readdirSync(`harita/${d.name}/izgara`).filter((f) => f.endsWith('.harita.json')).map((f) => JSON.parse(readFileSync(`harita/${d.name}/izgara/${f}`, 'utf8'))); } catch { return []; }
}).filter((m) => !m.donmus);
const gorsel = (id) => {
  const m = haritalar.find((x) => x.id === id);
  if (!m) throw new Error(`v2 haritası yok: ${id}`);
  return `public/${m.variants[0].image}`;
};
const yaz = async (img, ad) => { await img.webp(WEBP).toFile(`public/akin/${ad}.webp`); console.log(`public/akin/${ad}.webp ${(statSync(`public/akin/${ad}.webp`).size / 1024).toFixed(1)} kB`); };

mkdirSync('public/akin', { recursive: true });
for (const b of biyomlar) if (yazilir(b.id)) await yaz(sharp(gorsel(b.kapak)).resize(EN, BOY, { fit: 'cover' }), b.id);
// Karışık kartı telefonda iki sütun kaplar: iki kat en.
const dilim = (EN * 2) / KARISIK.length;
const parcalar = await Promise.all(KARISIK.map(async (kapak, i) => ({ input: await sharp(gorsel(kapak)).resize(Math.round(BOY * 1.78), BOY, { fit: 'cover' }).extract({ left: Math.round((BOY * 1.78 - dilim) / 2), top: 0, width: dilim, height: BOY }).toBuffer(), left: i * dilim, top: 0 })));
const taht = await sharp(gorsel('malek-kara')).resize(EN * 2, BOY, { fit: 'cover', position: 'centre' }).toBuffer();
const kara = await sharp('public/boss/malek-kara.webp').resize({ height: BOY - 8 }).toBuffer();
if (yazilir('malek')) await yaz(sharp(taht).composite([{ input: kara, left: 560, top: 8 }]), 'malek');
if (yazilir('karisik')) await yaz(sharp({ create: { width: EN * 2, height: BOY, channels: 3, background: '#000' } }).composite(parcalar), 'karisik');
