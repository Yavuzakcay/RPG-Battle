// Görev CEKIRDEK-3: dil testi. `src/sim/cekirdek3Dil.ts`'i Node'u Türkçe ve İngilizce dille ayrı çalıştırır, imzaları
// karşılaştırır; çekirdekteki `localeCompare` çağrılarında dile ya da kod birimine göre farklı sıralanan ikilileri listeler.
//   node scripts/cekirdek3-dil.mjs [--json <dosya>]
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const run = (lang) => {
  const r = spawnSync(npx, ['vite-node', 'src/sim/cekirdek3Dil.ts'], {
    env: { ...process.env, LANG: lang, LC_ALL: lang }, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, shell: process.platform === 'win32',
  });
  const line = (r.stdout ?? '').split('\n').reverse().find((l) => l.startsWith('{'));
  if (r.status !== 0 || !line) { process.stderr.write(r.stdout + r.stderr); throw new Error(`${lang}: çalışmadı`); }
  return JSON.parse(line);
};
const tr = run('tr_TR.UTF-8');
const en = run('en_US.UTF-8');
const keys = Object.keys(tr.imzalar);
const fark = keys.filter((k) => tr.imzalar[k] !== en.imzalar[k]);
console.log(`dil: ${tr.dil} / ${en.dil}, kural sürümü ${tr.kuralSurumu}`);
for (const k of keys) console.log(`${k.padEnd(18)} ${tr.imzalar[k]} ${en.imzalar[k]} ${tr.imzalar[k] === en.imzalar[k] ? '=' : '≠'}`);
console.log(`localeCompare çağrısı: ${tr.localeCompareCagrisi} (tr), ${en.localeCompareCagrisi} (en)`);
const ikili = [...new Set([...tr.farkliIkili, ...en.farkliIkili])];
console.log(`tr/en/kod birimi farklı sıralanan ikili: ${ikili.length}`);
for (const x of ikili.slice(0, 20)) console.log(`  ${x}`);
if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ tr, en }, null, 1));
if (fark.length) { console.log(`FARK: ${fark.join(', ')}`); process.exitCode = 1; } else console.log('İmzalar aynı.');
