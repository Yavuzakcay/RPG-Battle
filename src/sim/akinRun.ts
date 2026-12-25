/**
 * Görev AKIN ölçümü: `npm run sim:akin -- [koşu] [--seviye 5,9] [--zorluk kolay,normal,zor] [--uzunluk 5] [--parti boss-hedef]
 * [--biyom karisik,orman] [--ilk 1] [--satir] [--ayrinti]`. Bitirme oranı; `--satir`: her koşu bir JSON satırı (paralel düzenleyici).
 * Parti `boss-hedef`: 9. seviyeye dek `a2-klasik` ile aynı dört kişi, 10–20. seviye verisi de tam.
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
import type { AkinUzunluk, AkinZorluk } from '../journey/akin';
import { akinKosusu, type AkinOlcum } from './akin';
import { partyAt, type PartyKind } from './balance';

await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();
declare const process: { argv: string[] };
const argv = process.argv.slice(2);
const opt = (k: string, d: string) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] ?? d : d; };
const n = Number(argv.find((a, i) => /^\d+$/.test(a) && !argv[i - 1]?.startsWith('--')) ?? 50);
const ilk = Number(opt('ilk', '1'));
const satir = argv.includes('--satir');
const ort = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
if (!satir) console.log('| Biyom | Seviye | Uzunluk | Zorluk | Koşu | Bitirme | Ort. kazanılan | Ölüm/koşu | Dirilen/koşu | Boss’ta kayıp | Tur sınırı | Süre |\n|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const biyom of opt('biyom', 'karisik').split(',')) for (const seviye of opt('seviye', '5,9').split(',').map(Number)) for (const uz of opt('uzunluk', '5').split(',').map(Number) as AkinUzunluk[]) for (const zorluk of opt('zorluk', 'kolay,normal,zor').split(',') as AkinZorluk[]) {
  const t0 = Date.now();
  const r: AkinOlcum[] = [];
  for (let i = 0; i < n; i++) {
    const x = akinKosusu(partyAt(seviye, opt('parti', 'boss-hedef') as PartyKind), zorluk, uz, ilk + i, biyom);
    r.push(x);
    if (satir) console.log(JSON.stringify({ biyom, seviye, uz, zorluk, tohum: ilk + i, ...x }));
  }
  if (!satir) console.log(`| ${biyom} | ${seviye} | ${uz} | ${zorluk} | ${n} | %${Math.round((100 * r.filter((x) => x.bitti).length) / n)} | ${ort(r.map((x) => x.kazanilan)).toFixed(1)} | ${ort(r.map((x) => x.olum)).toFixed(2)} | ${ort(r.map((x) => x.dirilen)).toFixed(2)} | ${r.filter((x) => x.kaybedilen?.durak === uz).length} | ${r.filter((x) => x.berabere).length} | ${Math.round((Date.now() - t0) / 1000)} sn |`);
  if (argv.includes('--ayrinti')) for (const x of r) if (x.kaybedilen) console.log(JSON.stringify(x));
}
