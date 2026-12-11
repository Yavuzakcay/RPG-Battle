/**
 * Görev ARIF-BUILD: sim-sonuc/arif/*.json (src/sim/arifRun.ts) → Markdown tabloları (stdout).
 *   node scripts/arif-tablo.mjs [klasör]
 * Manipülasyon skoru (savaş başına) = Arif kaynaklı düşman tur kaybı + 3 × Arif kaynaklı taraf değiştirme.
 * Birleşik puan = ½ × (kazanma / en iyi kazanma) + ½ × (manipülasyon / en iyi manipülasyon); iki seviyenin ortalaması.
 */
import { readdirSync, readFileSync } from 'node:fs';

const dir = process.argv[2] ?? 'sim-sonuc/arif';
const rows = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')));
const AD = { A: 'Bard 20 (Hatip)', B: 'Bard 14 / Rogue 6', C: 'Bard 11 / Rogue 9', D: 'Rogue 14 / Bard 6', E: 'Rogue 17 / Bard 3', F: 'Rogue 20' };
const AD11 = { A: 'Bard 11', B: 'Bard 8 / Rogue 3', C: 'Bard 6 / Rogue 5', D: 'Rogue 8 / Bard 3', E: 'Rogue 9 / Bard 2', F: 'Rogue 11' };
const SC = ['col', 'kale', 'magara', 'orman'];
const SCAD = { col: 'Çöl', kale: 'Kale', magara: 'Mağara', orman: 'Orman' };
const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : '–');
const f1 = (x) => x.toFixed(1);
const f2 = (x) => x.toFixed(2);
const sum = (rs, k) => rs.reduce((n, r) => n + r[k], 0);
const merge = (rs, k) => rs.reduce((m, r) => { for (const [a, n] of Object.entries(r[k])) m[a] = (m[a] ?? 0) + n; return m; }, {});
const top = (m, n = 6) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n).map(([a, v]) => `${a.replace(/^pk:/, '').replace(/:bonus$/, '')} ${v}`).join(', ');

const agg = {};
for (const lv of [11, 20]) {
  console.log(`\n### ${lv}. seviye\n`);
  console.log('| Bölünme | Savaş | Kazanma | ' + SC.map((s) => SCAD[s]).join(' | ') + ' | Tur kaybı (Arif) | Tur kaybı (toplam) | Taraf değiştirme (Arif) | Manipülasyon skoru | Parti hasarı | Arif hasarı | Arif düştü/öldü |');
  console.log('|---|---:|---:|' + SC.map(() => '---:').join('|') + '|---:|---:|---:|---:|---:|---:|---:|');
  for (const b of Object.keys(AD)) {
    const rs = rows.filter((r) => r.bolunme === b && r.level === lv);
    if (!rs.length) continue;
    const n = sum(rs, 'savas');
    const win = sum(rs, 'kazanma') / n;
    const kt = sum(rs, 'arifKayipTur') / n;
    const tr = sum(rs, 'arifTaraf') / n;
    const manip = kt + 3 * tr;
    (agg[b] ??= {})[lv] = { win, manip, n };
    const per = SC.map((s) => { const r = rs.find((x) => x.senaryo === s); return r ? pct(r.kazanma, r.savas) : '–'; });
    console.log(`| ${b}: ${lv === 20 ? AD[b] : AD11[b]} | ${n} | ${pct(sum(rs, 'kazanma'), n)} | ${per.join(' | ')} | ${f2(kt)} | ${f2(sum(rs, 'kayipTur') / n)} | ${f2(tr)} (toplam ${f2(sum(rs, 'taraf') / n)}) | **${f2(manip)}** | ${Math.round(sum(rs, 'partiHasar') / n)} | ${Math.round(sum(rs, 'arifHasar') / n)} | ${pct(sum(rs, 'arifDustu') + sum(rs, 'arifOldu'), n)} / ${pct(sum(rs, 'arifOldu'), n)} |`);
  }
}

console.log('\n### Birleşik puan\n');
console.log('| Bölünme | Kazanma 11 | Kazanma 20 | Manipülasyon 11 | Manipülasyon 20 | Birleşik |');
console.log('|---|---:|---:|---:|---:|---:|');
const best = (lv, k) => Math.max(...Object.values(agg).map((a) => a[lv]?.[k] ?? 0)) || 1;
const puan = Object.entries(agg).map(([b, a]) => {
  const p = [11, 20].map((lv) => (a[lv] ? 0.5 * (a[lv].win / best(lv, 'win')) + 0.5 * (a[lv].manip / best(lv, 'manip')) : 0));
  return { b, a, p: (p[0] + p[1]) / 2 };
}).sort((x, y) => y.p - x.p);
for (const { b, a, p } of puan) console.log(`| ${b}: ${AD[b]} | ${pct(a[11]?.win ?? 0, 1)} | ${pct(a[20]?.win ?? 0, 1)} | ${f2(a[11]?.manip ?? 0)} | ${f2(a[20]?.manip ?? 0)} | **${f2(p)}** |`);

console.log('\n### Yapay zekânın Arif ile kullandıkları (iki seviye, dört senaryo toplamı)\n');
console.log('| Bölünme | Seviye | Büyüler (en çok) | Özellikler | Tepkiler |');
console.log('|---|---:|---|---|---|');
for (const b of Object.keys(AD)) for (const lv of [11, 20]) {
  const rs = rows.filter((r) => r.bolunme === b && r.level === lv);
  if (!rs.length) continue;
  console.log(`| ${b} | ${lv} | ${top(merge(rs, 'buyu'), 8)} | ${top(merge(rs, 'ozellik'))} | ${top(merge(rs, 'tepki'))} |`);
}
console.log(`\nToplam süre: ${Math.round(rows.reduce((n, r) => n + r.sure, 0) / 60)} dk (tek çekirdek toplamı), ${rows.length} iş.`);
