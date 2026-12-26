/**
 * Görev AKIN ölçümü, paralel: `npm run sim:akin -- [koşu=50] [--seviye 5,9] [--zorluk kolay,normal,zor] [--uzunluk 5] [--is N] [--ayrinti]`: Karışık koşu.
 * `--akin orman:2:zor,…` (AKIN-20): tablo akınları; `--akin ornek`: bant × zorluk başına iki örnek akın (`data/akinlar.json`).
 * Koşular tohum tohum süreçlere dağıtılır (`src/sim/akinRun.ts --satir`); tablo ve kaybedilen duraklar sonda yazılır.
 */
import { spawn } from 'node:child_process';
import { ornekAkinlar } from './lib/akin-ornek.mjs';
import { cpus } from 'node:os';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : d; };
const n = Number(argv.find((a, i) => /^\d+$/.test(a) && !argv[i - 1]?.startsWith('--')) ?? 50);
const is = Number(opt('is', String(Math.max(1, cpus().length))));
const list = (k, d) => opt(k, d).split(',');
const PARCA = 5;
const secimler = opt('akin', '')
  ? (opt('akin', '') === 'ornek' ? ornekAkinlar() : list('akin', '')).flatMap((a) => (opt('seviye', '') ? list('seviye', '') : ['']).map((sv) => ({ ad: a, sv, arg: ['--akin', a, ...(sv ? ['--seviye', sv] : [])] })))
  : list('seviye', '5,9').flatMap((sv) => list('uzunluk', '5').flatMap((uz) => list('zorluk', 'kolay,normal,zor').map((z) => ({ ad: `karisik:${uz}:${z}`, sv, arg: ['--seviye', sv, '--uzunluk', uz, '--zorluk', z] }))));
const isler = [];
for (let ilk = 1; ilk <= n; ilk += PARCA) for (const x of secimler) isler.push({ ...x, ilk, adet: Math.min(PARCA, n - ilk + 1) });
const satirlar = [];
const t0 = Date.now();
const kos = (x) => new Promise((ok, hata) => {
  const p = spawn(process.execPath, ['node_modules/vite-node/vite-node.mjs', '-c', 'vite.sim.config.ts', 'src/sim/akinRun.ts', '--', String(x.adet), '--satir', '--ilk', String(x.ilk), ...x.arg, '--parti', opt('parti', 'boss-hedef')], { stdio: ['ignore', 'pipe', 'inherit'] });
  let out = '';
  p.stdout.on('data', (d) => { out += d; });
  p.on('close', (c) => { for (const l of out.split('\n')) if (l.startsWith('{')) satirlar.push(JSON.parse(l)); if (c) hata(new Error(`süreç ${c}: ${JSON.stringify(x)}`)); else ok(); });
});
const ort = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
const tablo = () => {
  const out = ['| Akın | Seviye | Koşu | Bitirme | Ort. kazanılan | Ölüm/koşu | Dirilen/koşu | Boss’ta kayıp | Tur sınırı | Görev: tamam / yapılmadı / başarısız / yenildi |', '|---|---:|---:|---:|---:|---:|---:|---:|---:|---|'];
  for (const x of secimler) {
    const r = satirlar.filter((y) => y.akin === x.ad && (!x.sv || y.seviye === Number(x.sv)));
    if (!r.length) continue;
    const son = Math.max(...r.map((y) => y.kaybedilen?.durak ?? y.kazanilan));
    const g = (s) => r.flatMap((y) => y.gorevler).filter((y) => y.sonuc === s).length;
    out.push(`| ${x.ad} | ${r[0].seviye} | ${r.length} | %${Math.round((100 * r.filter((y) => y.bitti).length) / r.length)} | ${ort(r.map((y) => y.kazanilan)).toFixed(1)} | ${ort(r.map((y) => y.olum)).toFixed(2)} | ${ort(r.map((y) => y.dirilen)).toFixed(2)} | ${r.filter((y) => y.kaybedilen?.durak === son).length} | ${r.filter((y) => y.berabere).length} | ${g('tamam')} / ${g('yapilmadi')} / ${g('basarisiz')} / ${g('yenildi')} |`);
  }
  return out.join('\n');
};
await Promise.all(Array.from({ length: is }, async () => { for (let x = isler.shift(); x; x = isler.shift()) { await kos(x); console.error(`${satirlar.length} koşu, ${Math.round((Date.now() - t0) / 1000)} sn`); } }));
console.log(tablo());
if (argv.includes('--ayrinti')) for (const x of satirlar.filter((r) => r.kaybedilen).sort((a, b) => (a.akin < b.akin ? -1 : a.akin > b.akin ? 1 : a.seviye - b.seviye || a.tohum - b.tohum))) console.log(`${x.akin} sv${x.seviye} #${x.tohum}: ${x.kaybedilen.durak}. savaş ${x.kaybedilen.harita} ${x.kaybedilen.dusman}${x.berabere ? ' (tur sınırı)' : ''} turlar ${x.turlar.join(',')}`);
