/**
 * DENGE-SIFIR (D): ölçüm kuyruğu. İş dosyasındaki her satır ayrı vite-node sürecinde koşar; aynı anda en çok N süreç.
 *   node scripts/sim-kuyruk.mjs <iş dosyası> <çıktı klasörü> [--is 4] [--deneme 3]
 * İş dosyası: satır başına `etiket<TAB>betik<TAB>argümanlar` (argümanlar boşlukla; tek tırnaklı parça bölünmez), `#` yorum.
 *   ornek	src/sim/bossRun.ts	100 --boss young-blue-dragon --partiler k18-fighter,k18-wizard
 * Süreçler dosya izlemesiz yapılandırmayla (`vite.sim.config.ts`) başlar: dört süreç birlikte açılınca inotify sınırı
 * (ENOSPC) dolmasın. Sonu `toplam süre` satırıyla bitmeyen ya da sıfırdan farklı çıkan iş otomatik yeniden denenir
 * (varsayılan 3 deneme); tamamlanmış çıktısı olan iş atlanır (kuyruk yeniden başlatılabilir). Sonunda `ozet.txt`.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const argv = process.argv.slice(2);
const take = (flag, def) => { const i = argv.indexOf(flag); if (i < 0) return def; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const jobsN = Math.max(1, Number(take('--is', '4')) || 1);
const tries = Math.max(1, Number(take('--deneme', '3')) || 1);
const [file, outDir] = argv;
if (!file || !outDir) throw new Error('kullanım: node scripts/sim-kuyruk.mjs <iş dosyası> <çıktı klasörü> [--is N] [--deneme N]');
mkdirSync(outDir, { recursive: true });

const split = (s) => (s.match(/'[^']*'|\S+/g) ?? []).map((a) => (a.startsWith("'") ? a.slice(1, -1) : a));
const jobs = readFileSync(file, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => {
  const [label, script, rest = ''] = l.split('\t');
  return { label, script, args: split(rest) };
});
const bin = process.platform === 'win32' ? 'node_modules\\.bin\\vite-node.cmd' : 'node_modules/.bin/vite-node';
const done = (p) => existsSync(p) && readFileSync(p, 'utf8').includes('toplam süre');

const runOnce = (j, out) => new Promise((resolve) => {
  const p = spawn(bin, ['-c', 'vite.sim.config.ts', j.script, '--', ...j.args], { shell: process.platform === 'win32' });
  let buf = '';
  p.stdout.on('data', (d) => { buf += d; });
  p.stderr.on('data', (d) => { buf += d; });
  p.on('close', (code) => { writeFileSync(out, buf); resolve(code === 0 && buf.includes('toplam süre')); });
});

const log = [];
const runJob = async (j) => {
  const out = join(outDir, `${j.label}.txt`);
  if (done(out)) { log.push(`${j.label}: atlandı (tamam)`); return; }
  for (let k = 1; k <= tries; k++) {
    const t = Date.now();
    if (await runOnce(j, out)) { log.push(`${j.label}: tamam (${k}. deneme, ${((Date.now() - t) / 1000).toFixed(0)} sn)`); return; }
    process.stderr.write(`${j.label}: ${k}. deneme başarısız\n`);
  }
  log.push(`${j.label}: BAŞARISIZ (${tries} deneme)`);
};

let next = 0;
await Promise.all(Array.from({ length: Math.min(jobsN, jobs.length) }, async () => { while (next < jobs.length) await runJob(jobs[next++]); }));

// Özet: boss ölçümünde "ortalama N parti" satırı ya da tek parti satırları.
const ozet = jobs.map((j) => {
  const out = join(outDir, `${j.label}.txt`);
  if (!existsSync(out)) return `${j.label}: çıktı yok`;
  const lines = readFileSync(out, 'utf8').split('\n');
  const mean = lines.filter((l) => l.includes('ortalama')).map((l) => (l.match(/\*\*(\d+)%\*\*/) ?? [])[1]);
  const per = lines.filter((l) => /\| \d+% \(\d+\/\d+\)/.test(l)).map((l) => {
    const c = l.split('|').map((x) => x.trim());
    const pct = (l.match(/(\d+)% \(\d+\/\d+\)( z\d+)?/) ?? []);
    const tur = (l.match(/ort\. tur ([\d.]+)/) ?? [])[1];
    return `${c.find((x) => x.startsWith('k18-')) ?? c[3]}:${pct[1]}%${pct[2] ?? ''} t${tur}`;
  });
  return `${j.label}: ${mean.length ? mean.join('/') + '%' : '?'} | ${per.join(' ')}`;
});
writeFileSync(join(outDir, 'ozet.txt'), `${ozet.join('\n')}\n`);
console.log(log.join('\n'));
console.log(ozet.join('\n'));
