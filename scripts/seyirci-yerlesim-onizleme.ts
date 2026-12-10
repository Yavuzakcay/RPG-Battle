// ARENA-SEYIRCI-DUZELT: seyirci yerleşiminin önizleme görüntüsü (yalnız görünüm; elle bakmak için).
//   npx vite-node scripts/seyirci-yerlesim-onizleme.ts [tribün=dag-arena]
// Kaynak görsel (data/seyirci.json `tribunler.<anahtar>.gorsel`, depo dışı) üstüne `seyirciPlani` ile aynı seyirciler (sabit kare,
// ayna, yan kayma; çıpa sprite alt ortası) ve ince poligon çizgileri basılır → harita/<bölge>/onizleme/<önizleme adı>-yerlesim.png
// (yarı boy). Denetim sayaçları ve poligon başına ön/arka dağılımı konsola yazılır.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import veri from '../data/seyirci.json';
import esleme from '../data/sprite-esleme.json';
import { seyirciDenetimi, seyirciPlani, type SeyirciAlani, type SeyirciAtlas, type SeyirciAyar } from '../src/ui/arena/seyirciPlan';

const anahtar = process.argv[2] ?? 'dag-arena';
const alan = (veri.tribunler as unknown as Record<string, SeyirciAlani>)[anahtar];
if (!alan?.gorsel || !fs.existsSync(alan.gorsel)) throw new Error(`${anahtar}: kaynak görsel yok (${alan?.gorsel})`);
const ayar = veri.ayar as unknown as SeyirciAyar;
const atlaslar = (esleme as unknown as { seyirci: { atlaslar: Record<string, SeyirciAtlas> } }).seyirci.atlaslar;
const plan = seyirciPlani(alan, ayar, atlaslar, anahtar);
const d = seyirciDenetimi(alan, ayar, plan);

const OLCEK = 0.5;
const [W, H] = alan.boyut;
const atlasBuf = new Map<string, Buffer>();
for (const [id, a] of Object.entries(atlaslar)) atlasBuf.set(id, fs.readFileSync(path.join('public', a.dosya)));

const parcalar: sharp.OverlayOptions[] = [];
for (const s of plan) {
  const a = atlaslar[s.atlas]!;
  const [kw, kh] = a.kare;
  const gen = s.boy * (kw / kh);
  const w = Math.max(1, Math.round(gen * OLCEK)), h = Math.max(1, Math.round(s.boy * OLCEK));
  let kare = sharp(atlasBuf.get(s.atlas)!).extract({ left: s.kare * kw, top: s.satir * kh, width: kw, height: kh }).resize(w, h, { kernel: 'lanczos3' });
  if (s.ayna) kare = kare.flop();
  const left = Math.round((s.x - gen / 2 + s.kaydirPx) * OLCEK), top = Math.round((s.y - s.boy) * OLCEK);
  if (left < 0 || top < 0) continue;
  parcalar.push({ input: await kare.png().toBuffer(), left, top });
}
const nk = (ps: Array<[number, number]>) => ps.map(([x, y]) => `${x * OLCEK},${y * OLCEK}`).join(' ');
const cizgi = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * OLCEK}" height="${H * OLCEK}">${alan.poligonlar
  .map((p) => `<polygon points="${nk(p.noktalar)}" fill="none" stroke="${p.bakis === 'arka' || p.noktalar.reduce((t, n) => t + n[1], 0) / p.noktalar.length > (alan.merkez?.[1] ?? H / 2) ? '#39f' : '#3c3'}" stroke-width="1.5" stroke-opacity="0.7"/>`).join('')}</svg>`);
const hedef = (alan.onizleme ?? `harita/onizleme/${anahtar}.png`).replace(/\.png$/, '-yerlesim.png');
await sharp(alan.gorsel).resize(Math.round(W * OLCEK), Math.round(H * OLCEK)).composite([{ input: cizgi, left: 0, top: 0 }, ...parcalar]).png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 }).toFile(hedef);
console.log(`${anahtar}: ${plan.length} seyirci → ${hedef}`);
console.log(`ayak çokgen dışında ${d.disarida}, dış kenar payında ${d.disKenar}, başı dış kenarı aşan ${d.bas}`);
for (const [id, g] of Object.entries(d.dagilim)) console.log(`  ${id.padEnd(15)} ön ${String(g.on).padStart(3)}  arka ${String(g.arka).padStart(3)}`);
