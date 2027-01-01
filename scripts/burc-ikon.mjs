// Görev ASTROLOG-BURC (yalnız görünüm): Astrolog'un 12 burç ruhu ikonu. Kesim hattı eşya ikonlarıyla aynı
// (scripts/esya-ikon.mjs `sayfaIsle`); düzen data/burc-ikon-sayfalar.json, ham sayfalar depo dışı.
// Çıktı: public/burc/<burç>.webp (256 px) + public/burc/kucuk/<burç>.webp (96 px).
// Kullanım: node scripts/burc-ikon.mjs [--kaynak <klasör>] [--kontrol <klasör>]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { kontrolGorseli, sayfaAdi, sayfaIsle } from './esya-ikon.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (ad) => { const i = process.argv.indexOf(ad); return i >= 0 ? process.argv[i + 1] : undefined; };
const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/burc-ikon-sayfalar.json'), 'utf8'));
const kaynak = path.resolve(ROOT, arg('--kaynak') ?? 'assets-ham/esya');
const kontrol = arg('--kontrol') && path.resolve(arg('--kontrol'));
const hedef = path.join(ROOT, 'public/burc');
fs.mkdirSync(path.join(hedef, 'kucuk'), { recursive: true });
await Promise.all(m.sayfalar.map(async (s) => {
  const { out } = await sayfaIsle(path.join(kaynak, s.dosya), s, new Set(m.hepsiniTut));
  for (const c of out) {
    if (!c.buyuk) { console.log(`uyarı: ${c.id} boş`); continue; }
    if (c.kenar) console.log(`uyarı: ${c.id} komşu hücreye değiyor`);
    fs.writeFileSync(path.join(hedef, `${c.id}.webp`), c.buyuk);
    fs.writeFileSync(path.join(hedef, 'kucuk', `${c.id}.webp`), c.kucuk);
  }
  if (kontrol) { fs.mkdirSync(kontrol, { recursive: true }); await kontrolGorseli(sayfaAdi(s.dosya), s, out, new Map(), new Set(), new Set(), path.join(kontrol, `${sayfaAdi(s.dosya)}.png`)); }
}));
