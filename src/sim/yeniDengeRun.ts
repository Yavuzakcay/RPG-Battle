/**
 * Görev TEMIZLIK-DND Aşama C: yeni yaratıkların (`data/canavarlar-yeni.json`) denge ölçümü. Satırlar `data/sim-yeni.json`
 * (senaryo, parti, parti seviyesi, Normal/Kolay düşman listesi); ayar yalnız bu listelerle yapılır.
 *   npx vite-node src/sim/yeniDengeRun.ts -- 100 [--id a,b] [--zorluk normal|kolay] [--kural-surumu N]
 * Satır başına bir markdown satırı (kazanma, zaman aşımı, ortalama tur, süre) ve `--json <dosya>` ile JSON satırları.
 * `--liste '{"id":n}' [--seviye N] --zorluk normal|kolay`: satırın listesini bu ölçüm için değiştirir (eşlikçili ara değer denemesi).
 * `--tohum N`: ilk tohum (uzun satırı süreçlere bölmek için); `--senaryo <id>`: satırın haritası yerine bu senaryo.
 * `--ara` (yalnız öneri; veri yazmaz): satırın ana yaratık adedini (gerekirse parti seviyesini) hedef aralığa düşene dek adım adım
 * değiştirir (N tohum, öneri; kesin değer 100 tohumlu ölçümle). Normal hedef boss %45–65, diğer %60–80; Kolay (boss) %70–85.
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
import data from '../../data/sim-yeni.json';
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();
const { SCENARIOS, measure, setPartyKind } = await import('./balance');

declare const process: { argv: string[]; exit(code: number): never };
const args = process.argv.slice(2).filter((a) => a !== '--');
const opt = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const runs = Number(args.find((a, i) => /^\d+$/.test(a) && !(args[i - 1] ?? '').startsWith('--')) ?? 100);
if (opt('--kural-surumu')) (await import('../battle/create')).setDefaultRuleVersion(Number(opt('--kural-surumu')));
type Row = { id: string; rol: string; cr: number; senaryo: string; parti: string; seviye: number; normal: Record<string, number>; kolay?: Record<string, number>; kolaySeviye?: number };
const ids = opt('--id')?.split(',');
const rows = (data.satirlar as unknown as Row[]).filter((r) => !ids || ids.includes(r.id));
const diffs = opt('--zorluk') ? [opt('--zorluk') as 'normal' | 'kolay'] : (['normal', 'kolay'] as const);
const out: string[] = [];
const BOSS = new Set(['boss', 'buyukBoss']);
// `--ince` (yalnız öneri): liste sabit, parti seviyesi adım adım (Normal hedefin üstündeyse aşağı, altındaysa yukarı; boss Kolay
// Normal seviyesinden yukarı). Standart parti 1/3/5, boss-hedef 7–20.
if (args.includes('--ince')) {
  for (const r of rows) {
    const base = SCENARIOS.find((s) => s.id === r.senaryo);
    if (!base) throw new Error(`${r.id}: senaryo yok: ${r.senaryo}`);
    setPartyKind(r.parti);
    const boss = BOSS.has(r.rol);
    const LV = r.parti === 'standart' ? [1, 3, 5] : Array.from({ length: 14 }, (_, i) => i + 7);
    const olc = (list: Record<string, number>, lvl: number) => {
      const m = measure({ ...base, byLevel: { ...base.byLevel, [lvl]: list } }, runs, 1, lvl);
      const pct = Math.round((100 * m.partyWins) / m.runs);
      console.log(`  ${r.id} ${JSON.stringify(list)} @${lvl}: ${pct}% (zaman aşımı ${m.timeouts}, ${m.avgRounds.toFixed(1)} tur)`);
      return pct;
    };
    const seek = (list: Record<string, number>, lo: number, hi: number, l0: number, bilinen?: number) => {
      let cur = { lvl: l0, pct: bilinen ?? olc(list, l0) };
      for (let step = 0; step < 6 && (cur.pct > hi || cur.pct < lo); step++) {
        const i = LV.indexOf(cur.lvl) + (cur.pct > hi ? -1 : 1);
        if (i < 0 || i >= LV.length) break;
        const next = { lvl: LV[i]!, pct: olc(list, LV[i]!) };
        if ((cur.pct > hi && next.pct < lo) || (cur.pct < lo && next.pct > hi)) {
          const mid = (lo + hi) / 2;
          return Math.abs(next.pct - mid) <= Math.abs(cur.pct - mid) ? next : cur;
        }
        cur = next;
      }
      return cur;
    };
    const bilinen = opt('--bilinen') ? (JSON.parse(opt('--bilinen') as string) as Record<string, number>)[r.id] : undefined;
    const nor = seek(r.normal, boss ? 45 : 60, boss ? 65 : 80, r.seviye, bilinen);
    const res: Record<string, unknown> = { id: r.id, normal: r.normal, seviye: nor.lvl, normalPct: nor.pct };
    if (boss) {
      const kolay = r.kolay ?? r.normal;
      const start = LV[Math.min(LV.length - 1, LV.indexOf(nor.lvl) + 1)]!;
      const kol = nor.pct >= 70 ? { lvl: nor.lvl, pct: nor.pct } : seek(kolay, 70, 85, start);
      Object.assign(res, { kolay, kolaySeviye: kol.lvl, kolayPct: kol.pct });
    }
    console.log(`ONERI ${JSON.stringify(res)}`);
    if (opt('--json')) (await import('node:fs')).appendFileSync(opt('--json') as string, `${JSON.stringify(res)}\n`);
  }
  process.exit(0);
}
if (args.includes('--ara')) {
  for (const r of rows) {
    const base = SCENARIOS.find((s) => s.id === r.senaryo);
    if (!base) throw new Error(`${r.id}: senaryo yok: ${r.senaryo}`);
    setPartyKind(r.parti);
    const boss = BOSS.has(r.rol);
    const maxN = boss ? 4 : 8;
    const olc = (n: number, lvl: number) => {
      const list = { [r.id]: n };
      const m = measure({ ...base, byLevel: { ...base.byLevel, [lvl]: list } }, runs, 1, lvl);
      const pct = Math.round((100 * m.partyWins) / m.runs);
      console.log(`  ${r.id} ×${n} @${lvl}: ${pct}% (zaman aşımı ${m.timeouts}, ${m.avgRounds.toFixed(1)} tur)`);
      return pct;
    };
    // Seviye adımı: standart parti yalnız 1/3/5, boss-hedef 7–20.
    const ust = (lvl: number) => (r.parti === 'standart' ? (lvl < 3 ? 3 : lvl < 5 ? 5 : null) : lvl < 20 ? lvl + 1 : null);
    const seek = (lo: number, hi: number, n0: number, l0: number) => {
      // `--ust`: başlangıç listesi 100 tohumla zaten hedefin üstünde ölçüldü (ilk ölçüm atlanır; yalnız Normal).
      let cur = { n: n0, lvl: l0, pct: ustBasla && lo < 70 ? 101 : olc(n0, l0) };
      for (let step = 0; step < 8 && (cur.pct > hi || cur.pct < lo); step++) {
        let { n, lvl } = cur;
        if (cur.pct > hi) { if (n >= maxN) break; n++; }
        else if (n > 1) n--;
        else { const u = ust(lvl); if (u === null) break; lvl = u; }
        const next = { n, lvl, pct: olc(n, lvl) };
        // Aralığı atladıysa (ör. 90 → 30) hedefin ortasına yakın olan kalır.
        if ((cur.pct > hi && next.pct < lo) || (cur.pct < lo && next.pct > hi)) {
          const mid = (lo + hi) / 2;
          return Math.abs(next.pct - mid) <= Math.abs(cur.pct - mid) ? next : cur;
        }
        cur = next;
      }
      return cur;
    };
    const ustBasla = args.includes('--ust');
    const nor = seek(boss ? 45 : 60, boss ? 65 : 80, r.normal[r.id] ?? 1, r.seviye);
    const res: Record<string, unknown> = { id: r.id, normal: { [r.id]: nor.n }, seviye: nor.lvl, normalPct: nor.pct };
    if (boss) {
      const kol = seek(70, 85, Math.max(1, nor.n - 1), nor.n > 1 ? nor.lvl : (ust(nor.lvl) ?? nor.lvl));
      Object.assign(res, { kolay: { [r.id]: kol.n }, kolaySeviye: kol.lvl, kolayPct: kol.pct });
    }
    console.log(`ONERI ${JSON.stringify(res)}`);
    if (opt('--json')) (await import('node:fs')).appendFileSync(opt('--json') as string, `${JSON.stringify(res)}\n`);
  }
  process.exit(0);
}
// `--liste '{"id":n,…}' [--seviye N]` (yalnız deneme): satırın listesini/seviyesini bu ölçüm için değiştirir (eşlikçili ara değer).
const listeOpt = opt('--liste') ? (JSON.parse(opt('--liste') as string) as Record<string, number>) : undefined;
for (const r of rows) {
  const base = SCENARIOS.find((s) => s.id === (opt('--senaryo') ?? r.senaryo));
  if (!base) throw new Error(`${r.id}: senaryo yok: ${r.senaryo}`);
  for (const d of diffs) {
    const list = listeOpt ?? (d === 'kolay' ? r.kolay : r.normal);
    if (!list) continue;
    const lvl = opt('--seviye') ? Number(opt('--seviye')) : d === 'kolay' ? r.kolaySeviye ?? r.seviye : r.seviye;
    setPartyKind(r.parti);
    const t = Date.now();
    const m = measure({ ...base, byLevel: { ...base.byLevel, [lvl]: list } }, runs, Number(opt('--tohum') ?? 1), lvl);
    const pct = Math.round((100 * m.partyWins) / m.runs);
    const line = `| ${r.id} | ${r.rol} | ${base.id} | ${r.parti} ${lvl} | ${d === 'kolay' ? 'Kolay' : 'Normal'} | ${Object.entries(list).map(([k, n]) => `${k} ×${n}`).join(', ')} | ${pct}% | ${m.timeouts} | ${m.avgRounds.toFixed(1)} | ${((Date.now() - t) / 1000).toFixed(0)} sn |`;
    console.log(line);
    out.push(JSON.stringify({ id: r.id, zorluk: d, seviye: lvl, liste: list, kazanma: pct, zaman: m.timeouts, tur: Number(m.avgRounds.toFixed(1)) }));
  }
}
if (opt('--json')) (await import('node:fs')).appendFileSync(opt('--json') as string, out.map((l) => `${l}\n`).join(''));
