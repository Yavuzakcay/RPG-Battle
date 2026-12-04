// Görev JETON-3-ALT-SINIF: Dalgıç (ranger ID10), Cuggul Korucusu (ranger ID9) ve Yeniçeri (fighter ID8) jetonlarının temas sayfası (yalnız önizleme;
// public/ ve data/ değişmez). Üstte 60 jeton koyu ve açık zeminde (satır = alt sınıf × cinsiyet, sütun = ırk); altta oyunun boyama koduyla
// (src/ui/tint.ts `tintPixels`, src/ui/scaleTint.ts `scalePixels`) soy boyalı örnekler: Drow, Human Koyu, Tiefling (Infernal), Dragonborn pul (Kırmızı).
// `npx vite-node scripts/jeton-3-alt-sinif-temas.ts` → docs/sabah/jeton-3-alt-sinif/temas.webp
import fs from 'node:fs';
import sharp from 'sharp';
import { loadClassData } from '../src/data';
import { lineageTint } from '../src/battle/avatar';
import { skinTint } from '../src/ui/lineageLook';
import { tintPixels } from '../src/ui/tint';
import { scalePixels } from '../src/ui/scaleTint';

await loadClassData();
const C = 'public/characters', OUT = 'docs/sabah/jeton-3-alt-sinif';
const RACES = ['human', 'elf', 'dwarf', 'halfling', 'gnome', 'orc', 'goliath', 'tiefling', 'celestial', 'dragonborn'];
const ALT = [['Dalgıç', 'ranger-ID10'], ['Cuggul Korucusu', 'ranger-ID9'], ['Yeniçeri', 'fighter-ID8']] as const;
const P = 112, LBL = 16, HEAD = 38;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const text = (w: number, h: number, s: string, size = 12, color = '#e6e8ee') =>
  Buffer.from(`<svg width="${w}" height="${h}"><text x="3" y="${h - 4}" font-size="${size}" fill="${color}" font-family="DejaVu Sans, Arial, sans-serif">${esc(s)}</text></svg>`);

async function token(name: string, paint?: (px: Uint8ClampedArray, mask: Uint8Array | null) => void): Promise<Buffer> {
  const { data, info } = await sharp(`${C}/${name}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = new Uint8ClampedArray(data);
  if (paint) {
    const mp = fs.existsSync(`${C}/maske-pul/${name}.png`) && name.startsWith('dragonborn') ? `${C}/maske-pul/${name}.png` : `${C}/maske/${name}.png`;
    let mask: Uint8Array | null = null;
    if (fs.existsSync(mp)) {
      const m = await sharp(mp).greyscale().raw().toBuffer();
      mask = new Uint8Array(m.length); for (let i = 0; i < m.length; i++) mask[i] = m[i]! > 127 ? 1 : 0;
    }
    paint(px, mask);
  }
  return sharp(Buffer.from(px), { raw: { width: info.width, height: info.height, channels: 4 } }).resize(P, P).png().toBuffer();
}

const rows = ALT.flatMap(([ad, cell]) => (['erkek', 'kadin'] as const).map((g) => ({ ad: `${ad} ${g === 'erkek' ? '♂' : '♀'}`, cell, g })));
const W = 130 + RACES.length * P;
const comp: sharp.OverlayOptions[] = [];
let y = 0;
for (const [bg, lbl] of [[{ r: 40, g: 42, b: 50 }, 'koyu zemin'], [{ r: 228, g: 226, b: 218 }, 'açık zemin']] as const) {
  const col = lbl === 'koyu zemin' ? '#e6e8ee' : '#22242a';
  const h = HEAD + rows.length * P;
  comp.push({ input: { create: { width: W, height: h, channels: 4, background: { ...bg, alpha: 1 } } }, left: 0, top: y });
  comp.push({ input: text(W, 20, `JETON-3-ALT-SINIF — 60 jeton, ${lbl}`, 14, col), left: 0, top: y });
  RACES.forEach((r, i) => comp.push({ input: text(P, LBL, r, 11, col), left: 130 + i * P, top: y + HEAD - LBL }));
  for (const [j, row] of rows.entries()) {
    comp.push({ input: text(130, P / 2 + 8, row.ad, 12, col), left: 0, top: y + HEAD + j * P });
    for (const [i, r] of RACES.entries()) comp.push({ input: await token(`${r}-${row.g}-${row.cell}`), left: 130 + i * P, top: y + HEAD + j * P });
  }
  y += h;
}
// soy boyalı örnekler
const tieflingTint = lineageTint('tiefling', 'infernal');
const SOY: Array<{ ad: string; race: string; paint: (px: Uint8ClampedArray, m: Uint8Array | null) => void }> = [
  { ad: 'Drow', race: 'elf', paint: (px, m) => { const t = lineageTint('elf', 'drow'); if (t && m) tintPixels(px, t, m); } },
  { ad: 'Human Koyu', race: 'human', paint: (px, m) => { const t = skinTint('human', 'siyahi'); if (t && m) tintPixels(px, t, m); } },
  { ad: 'Tiefling (Infernal)', race: 'tiefling', paint: (px, m) => { if (tieflingTint && m) tintPixels(px, tieflingTint, m); } },
  { ad: 'Dragonborn pul (Kırmızı)', race: 'dragonborn', paint: (px, m) => { if (m) scalePixels(px, 'red', m, 256, 256); } },
];
const sh = HEAD + SOY.length * P;
comp.push({ input: { create: { width: W, height: sh, channels: 4, background: { r: 52, g: 56, b: 66, alpha: 1 } } }, left: 0, top: y });
comp.push({ input: text(W, 20, 'Soy boyalı örnekler (oyunun boyama kodu; ten/pul maskesi): her satırda 6 jeton', 14), left: 0, top: y });
for (const [j, s] of SOY.entries()) {
  comp.push({ input: text(130, P / 2 + 8, s.ad, 11), left: 0, top: y + HEAD + j * P });
  let i = 0;
  for (const [, cell] of ALT) for (const g of ['erkek', 'kadin']) {
    comp.push({ input: await token(`${s.race}-${g}-${cell}`, s.paint), left: 130 + i * P, top: y + HEAD + j * P }); i++;
  }
}
y += sh;
fs.mkdirSync(OUT, { recursive: true });
await sharp({ create: { width: W, height: y, channels: 4, background: { r: 30, g: 30, b: 30, alpha: 1 } } }).composite(comp).webp({ quality: 86 }).toFile(`${OUT}/temas.webp`);
console.log(`${OUT}/temas.webp ${W}×${y}`);
process.exit(0);
