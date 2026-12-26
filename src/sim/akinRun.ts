/**
 * Görev AKIN ölçümü: `npm run sim:akin -- [koşu] [--seviye 5,9] [--zorluk kolay,normal,zor] [--uzunluk 5] [--parti boss-hedef]
 * [--ilk 1] [--satir] [--ayrinti]`: Karışık koşu. `--akin orman:2:zor,…` (AKIN-20): tablo akınları, seviye verilmezse bandın
 * referans seviyesi. Bitirme oranı; `--satir`: her koşu bir JSON satırı (paralel düzenleyici).
 * Parti `boss-hedef`: 9. seviyeye dek `a2-klasik` ile aynı dört kişi, 10–20. seviye verisi de tam.
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
import type { KosuSecimi } from '../app/akinBattle';
import type { AkinUzunluk, AkinZorluk } from '../journey/akin';
import { referansSeviyesi, type TabloZorluk } from '../journey/akinTablo';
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
interface Is { ad: string; seviye: number; secim: KosuSecimi }
const isler: Is[] = opt('akin', '') ? opt('akin', '').split(',').flatMap((ad) => {
  const [biyom, bant, zorluk] = ad.split(':') as [string, string, TabloZorluk];
  return opt('seviye', String(referansSeviyesi(Number(bant), zorluk))).split(',').map((lv): Is => ({ ad, seviye: Number(lv), secim: { tur: 'tablo', biyom, bant: Number(bant), zorluk } }));
}) : opt('seviye', '5,9').split(',').flatMap((lv) => (opt('uzunluk', '5').split(',').map(Number) as AkinUzunluk[]).flatMap((uzunluk) => (opt('zorluk', 'kolay,normal,zor').split(',') as AkinZorluk[]).map((zorluk): Is =>
  ({ ad: `karisik:${uzunluk}:${zorluk}`, seviye: Number(lv), secim: { tur: 'karisik', zorluk, uzunluk } }))));
if (!satir) console.log('| Akın | Seviye | Koşu | Bitirme | Ort. kazanılan | Ölüm/koşu | Dirilen/koşu | Tur sınırı | Görev tamam/yapılmadı/başarısız/yenildi | Süre |\n|---|---:|---:|---:|---:|---:|---:|---:|---|---:|');
for (const x of isler) {
  const t0 = Date.now();
  const r: AkinOlcum[] = [];
  for (let i = 0; i < n; i++) {
    const o = akinKosusu(partyAt(x.seviye, opt('parti', 'boss-hedef') as PartyKind), x.secim, ilk + i);
    r.push(o);
    if (satir) console.log(JSON.stringify({ akin: x.ad, seviye: x.seviye, tohum: ilk + i, ...o }));
  }
  const g = (s: string) => r.flatMap((o) => o.gorevler).filter((y) => y.sonuc === s).length;
  if (!satir) console.log(`| ${x.ad} | ${x.seviye} | ${n} | %${Math.round((100 * r.filter((o) => o.bitti).length) / n)} | ${ort(r.map((o) => o.kazanilan)).toFixed(1)} | ${ort(r.map((o) => o.olum)).toFixed(2)} | ${ort(r.map((o) => o.dirilen)).toFixed(2)} | ${r.filter((o) => o.berabere).length} | ${g('tamam')}/${g('yapilmadi')}/${g('basarisiz')}/${g('yenildi')} | ${Math.round((Date.now() - t0) / 1000)} sn |`);
  if (argv.includes('--ayrinti')) for (const o of r) console.log(JSON.stringify(o));
}
