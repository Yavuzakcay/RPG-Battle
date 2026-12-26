/**
 * Görev SAGLAMLIK: savaş motorunun ve kural verisinin özeti (`__MOTOR_OZETI__`; vite.config.ts yalnız derlemede hesaplar, ≈0,3 sn).
 * Çevrimiçi odada iki sayfanın aynı komuttan aynı durumu üreteceği buna bakılarak bilinir (src/room/surum.ts): yalnız arayüzü
 * değişen yayın odayı ayırmaz.
 *
 * Girdi: `src/battle` + `src/rules`'tan içe aktarılan her şey (veri dosyaları dahil), motorun `import.meta.glob` ile okuduğu
 * haritalar ve gömülü alt sınıf paketleri. Yalnız görünüme ve metne ait olanlar hariç. Yorum, boşluk ve satır sonu özeti değiştirmez.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformSync } from 'esbuild';

const KOK = fileURLToPath(new URL('../..', import.meta.url));
/** Yalnız görünüm ve metin: farklı olsalar da savaş aynı işler. */
const GORUNUM = [
  /^src\/(ui|i18n)\//, /^data\/aciklamalar/, /^data\/katalog-en\.json$/, /^data\/buyu-betimleme(-en)?\.json$/, /^data\/neden-metinleri\.json$/,
  /^data\/[a-z]+-jeton\.json$/, /^data\/(jeton-genel|kanat-esleme|dragonborn-kanat-kok)\.json$/, /^data\/soy-/,
];
const TEST = /\.test\.tsx?$|\/fixtures\//;
/** Motorun `import.meta.glob` ile okuduğu dosyalar; kaynakta yeni bir kalıp çıkarsa buraya da yazılır (test denetler). */
const GLOBLAR = {
  "'../../harita/*/*.json', '!../../harita/_ortak/*.json', '!../../harita/belgeler/*.json'": () => bolgeler().flatMap((b) => json(`harita/${b}`)),
  "'../../harita/*/izgara/*.harita.json'": () => bolgeler().flatMap((b) => json(`harita/${b}/izgara`, '.harita.json')),
  "'./*Surum.ts', './paket/*urum.ts'": () => [], // src/battle içinde: zaten sayılıyor
};

const oku = (d) => { try { return fs.readdirSync(path.join(KOK, d), { withFileTypes: true }); } catch { return []; } };
const json = (d, son = '.json') => oku(d).filter((e) => e.isFile() && e.name.endsWith(son)).map((e) => `${d}/${e.name}`);
const bolgeler = () => oku('harita').filter((e) => e.isDirectory() && e.name !== '_ortak' && e.name !== 'belgeler').map((e) => e.name);
const agac = (d) => oku(d).flatMap((e) => (e.isDirectory() ? agac(`${d}/${e.name}`) : [`${d}/${e.name}`]));
const dosyaMi = (f) => { try { return fs.statSync(path.join(KOK, f)).isFile(); } catch { return false; } };

const ICE_AKTARMA = /(?:^|\n)\s*(?:import|export)\s+(type\s+)?(?:[^'";]*?\sfrom\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;
const GLOB = /import\.meta\.glob(?:<[^(]*>)?\(\s*\[?([^\])]*?)\]?\s*(?:,\s*\{[^}]*\})?\s*\)/g;

/** @returns {{ dosyalar: string[], bilinmeyenGloblar: string[] }} */
export function motorDosyalari() {
  const gorulen = new Set([...agac('src/battle'), ...agac('src/rules')].filter((f) => /\.tsx?$/.test(f) && !TEST.test(f)));
  const kuyruk = [...gorulen];
  const bilinmeyenGloblar = [];
  const ekle = (f) => { if (!gorulen.has(f) && !GORUNUM.some((g) => g.test(f))) { gorulen.add(f); kuyruk.push(f); } };
  for (let f = kuyruk.pop(); f; f = kuyruk.pop()) {
    if (!/\.tsx?$/.test(f)) continue;
    const metin = fs.readFileSync(path.join(KOK, f), 'utf8');
    for (const m of metin.matchAll(ICE_AKTARMA)) {
      const s = m[2] ?? m[3];
      if (m[1] || !s.startsWith('.')) continue;
      const t = path.posix.join(path.posix.dirname(f), s.replace(/\?.*$/, ''));
      const h = [t, `${t}.ts`, `${t}.tsx`, `${t}/index.ts`].find(dosyaMi);
      if (!h) throw new Error(`motor özeti: ${f} içindeki "${s}" bulunamadı`);
      ekle(h);
    }
    for (const m of metin.matchAll(GLOB)) {
      const kalip = m[1].trim().replace(/\s+/g, ' ').replace(/,$/, '');
      if (GLOBLAR[kalip]) GLOBLAR[kalip]().forEach(ekle); else bilinmeyenGloblar.push(`${f}: ${kalip}`);
    }
  }
  json('icerik').filter((f) => /\/ek-[^/]*$/.test(f)).forEach(ekle);
  return { dosyalar: [...gorulen].sort(), bilinmeyenGloblar };
}

/** Dosyanın özete giren hâli. */
export function sade(ad, metin) {
  if (ad.endsWith('.json')) return JSON.stringify(JSON.parse(metin));
  return transformSync(metin.replace(/\r\n/g, '\n'), { loader: ad.endsWith('.tsx') ? 'tsx' : 'ts', jsx: 'automatic', minifyWhitespace: true, legalComments: 'none', target: 'es2022' }).code;
}

export function motorOzeti() {
  const h = createHash('sha256');
  for (const f of motorDosyalari().dosyalar) h.update(`${f}\0${sade(f, fs.readFileSync(path.join(KOK, f), 'utf8'))}\0`);
  return h.digest('hex').slice(0, 16);
}
