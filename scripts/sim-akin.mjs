/**
 * Görev AKIN ölçümü, paralel: `npm run sim:akin -- [koşu=50] [--seviye 5,9] [--zorluk kolay,normal,zor] [--uzunluk 5] [--biyom karisik,orman,…|hepsi] [--is N] [--ayrinti]`.
 * Koşular tohum tohum süreçlere dağıtılır (`src/sim/akinRun.ts --satir`); tablo ve kaybedilen duraklar sonda yazılır.
 */
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { cpus } from 'node:os';

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : d; };
const n = Number(argv.find((a, i) => /^\d+$/.test(a) && !argv[i - 1]?.startsWith('--')) ?? 50);
const is = Number(opt('is', String(Math.max(1, cpus().length))));
const list = (k, d) => opt(k, d).split(',');
const isler = [];
const biyomlar = opt('biyom', 'karisik') === 'hepsi' ? ['karisik', ...JSON.parse(readFileSync('data/akin.json', 'utf8')).biyomlar.map((b) => b.id)] : list('biyom', 'karisik');
const PARCA = 5;
for (let ilk = 1; ilk <= n; ilk += PARCA) for (const b of biyomlar) for (const sv of list('seviye', '5,9')) for (const uz of list('uzunluk', '5')) for (const z of list('zorluk', 'kolay,normal,zor')) isler.push({ b, sv, uz, z, ilk, adet: Math.min(PARCA, n - ilk + 1) });
const satirlar = [];
const t0 = Date.now();
const kos = (x) => new Promise((ok, hata) => {
  const p = spawn(process.execPath, ['node_modules/vite-node/vite-node.mjs', '-c', 'vite.sim.config.ts', 'src/sim/akinRun.ts', '--', String(x.adet), '--satir', '--ilk', String(x.ilk), '--biyom', x.b, '--seviye', x.sv, '--uzunluk', x.uz, '--zorluk', x.z, '--parti', opt('parti', 'boss-hedef')], { stdio: ['ignore', 'pipe', 'inherit'] });
  let out = '';
  p.stdout.on('data', (d) => { out += d; });
  p.on('close', (c) => { for (const l of out.split('\n')) if (l.startsWith('{')) satirlar.push(JSON.parse(l)); if (c) hata(new Error(`süreç ${c}: ${JSON.stringify(x)}`)); else ok(); });
});
const ort = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
const tablo = () => {
  const out = ['| Biyom | Seviye | Uzunluk | Zorluk | Koşu | Bitirme | Ort. kazanılan | Ölüm/koşu | Dirilen/koşu | Boss’ta kayıp | Tur sınırı |', '|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|'];
  for (const b of biyomlar) for (const sv of list('seviye', '5,9')) for (const uz of list('uzunluk', '5')) for (const z of list('zorluk', 'kolay,normal,zor')) {
    const r = satirlar.filter((x) => x.biyom === b && x.seviye === Number(sv) && x.uz === Number(uz) && x.zorluk === z);
    if (r.length) out.push(`| ${b} | ${sv} | ${uz} | ${z} | ${r.length} | %${Math.round((100 * r.filter((x) => x.bitti).length) / r.length)} | ${ort(r.map((x) => x.kazanilan)).toFixed(1)} | ${ort(r.map((x) => x.olum)).toFixed(2)} | ${ort(r.map((x) => x.dirilen)).toFixed(2)} | ${r.filter((x) => x.kaybedilen?.durak === Number(uz)).length} | ${r.filter((x) => x.berabere).length} |`);
  }
  return out.join('\n');
};
await Promise.all(Array.from({ length: is }, async () => { for (let x = isler.shift(); x; x = isler.shift()) { await kos(x); console.error(`${satirlar.length} koşu, ${Math.round((Date.now() - t0) / 1000)} sn`); } }));
console.log(tablo());
if (argv.includes('--ayrinti')) for (const x of satirlar.filter((r) => r.kaybedilen).sort((a, b) => biyomlar.indexOf(a.biyom) - biyomlar.indexOf(b.biyom) || a.seviye - b.seviye || a.zorluk.localeCompare(b.zorluk) || a.tohum - b.tohum)) console.log(`${x.biyom} ${x.seviye} ${x.zorluk} #${x.tohum}: ${x.kaybedilen.durak}. savaş ${x.kaybedilen.harita} ${x.kaybedilen.dusman}${x.berabere ? ' (tur sınırı)' : ''} turlar ${x.turlar.join(',')}`);
