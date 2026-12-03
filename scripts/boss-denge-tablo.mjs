// Görev MONSTER-BOSS-DENGE: değişen katalog bosslarının eski (119; data/boss-denge-eski.json) → yeni (120) tablosu, Markdown.
// Tur hasarı = çoklu saldırının bütün vuruşları isabet ederse ortalama (saldırı eki `extra` dahil); nefes = Recharge'lı saldırının
// başarısız kurtarma ortalaması (ikinci hasar dahil). Çalıştırma: node scripts/boss-denge-tablo.mjs [--kimlik a,b] [--json]
import fs from 'node:fs';
import { ort } from './lib/boss-egri.mjs';

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const ESKI = read('data/boss-denge-eski.json'), eski = ESKI.canavarlar, efsEski = ESKI.efsanevi ?? {};
const yeni = Object.fromEntries([...read('data/bosslar-muhur.json').canavarlar, ...read('data/canavarlar-kadim.json').canavarlar].map((m) => [m.id, m]));
const efs = read('data/efsanevi.json').monsters;
const args = process.argv.slice(2);
const only = args.includes('--kimlik') ? new Set(args[args.indexOf('--kimlik') + 1].split(',')) : null;

const extraOf = (m, a) => (m.riders?.[a.name]?.extra ?? []).reduce((n, x) => n + ort(x.dice), 0);
export function ozet(m, E = efs) {
  if (!m) return null;
  const hits = m.attacks.filter((a) => (a.repeat ?? 0) > 0 && !a.save);
  const tur = hits.reduce((n, a) => n + a.repeat * (ort(a.damageDice) + extraOf(m, a)), 0);
  const br = m.attacks.find((a) => a.recharge && a.save && a.damageDice);
  const nefes = br ? ort(br.damageDice) + extraOf(m, br) : null;
  const lr = Number(/Legendary Resistance \((\d+)\/Day/.exec(m.traits ?? '')?.[1] ?? 0);
  return { cr: m.cr, ac: m.ac, hp: m.hp, atk: Math.max(...hits.map((a) => a.bonus)), dc: br?.save?.dc ?? null, tur, nefes, lr, uses: E[m.id]?.uses ?? 0, size: m.size, fly: m.fly ?? 0 };
}
const f = (x) => (x === null || x === undefined ? '—' : String(Math.round(x * 10) / 10).replace('.', ','));
const ok = (a, b) => (a === b ? f(b) : `${f(a)} → **${f(b)}**`);
const ids = [...new Set([...Object.keys(eski), ...Object.keys(yeni).filter((id) => !eski[id] && /wyrm$/.test(id))])].filter((id) => !only || only.has(id));
const rows = ids.map((id) => ({ id, ad: (yeni[id] ?? eski[id]).name, e: ozet(eski[id], efsEski), y: ozet(yeni[id]) }));
if (args.includes('--json')) { console.log(JSON.stringify(rows)); process.exit(0); }
console.log('| Kimlik | Ad | CR | AC | HP | Saldırı | DC | Tur hasarı | Nefes | LR | Efsanevi |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|');
for (const { id, ad, e, y } of rows) {
  const E = e ?? {};
  const c = (k) => (e ? ok(E[k], y[k]) : `**${f(y[k])}** (yeni)`);
  console.log(`| \`${id}\` | ${ad} | ${c('cr')} | ${c('ac')} | ${c('hp')} | ${e ? ok(`+${E.atk}`, `+${y.atk}`).replace(/\*\*\+/g, '**+') : `**+${y.atk}**`} | ${c('dc')} | ${c('tur')} | ${c('nefes')} | ${c('lr')} | ${c('uses')} |`);
}
