/**
 * Görev YZ-STRATEJI-1 (plan adımı 1): güç modelinin (`src/battle/ai/power.ts`) debug çıktısı ve kalibrasyonu.
 *
 *   npm run sim:yz-guc -- [tohum=20] [--senaryo kale,orman,col,magara] [--seviye 3] [--parti standart] [--ayrinti]
 *
 * Her savaşın 1. turundaki rapor (parti güç oranı, iki tarafın hasar gücü/etkin canı) ve sonuç; senaryo başına ortalama oran ve
 * parti kazanma oranı; oran kovalarına (≤ 0,5 / 0,5–1 / 1–2 / > 2) göre kazanma. `--ayrinti`: ilk tohumun her tur başı raporu.
 * Yalnız ölçüm: YZ kararı modeli okumaz, savaşlar bugünkü yapay zekâyla oynanır (aynı karar imzası).
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
import { SCENARIOS, roundLimit, seeded, setPartyKind, setupBattle } from './balance';
import { execute, type BattleState, type Command } from '../battle';
import { currentActorId } from '../battle/common';
import { chooseCommand } from '../battle/ai';
import { powerLine, powerReport } from '../battle/ai/power';
import { contextFor } from '../ui/session';

await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();
declare const process: { argv: string[] };
const args = process.argv.slice(2).filter((a) => a !== '--');
const opt = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const runs = Number(args.find((x, i) => /^\d+$/.test(x) && !(args[i - 1] ?? '').startsWith('--')) ?? 20);
const level = Number(opt('--seviye') ?? 3);
const scen = (opt('--senaryo') ?? 'kale,orman,col,magara').split(',');
const detail = args.includes('--ayrinti');
setPartyKind(opt('--parti') ?? 'standart');

const f = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : '∞');
const buckets = [{ ad: '≤ 0,5', max: 0.5 }, { ad: '0,5–1', max: 1 }, { ad: '1–2', max: 2 }, { ad: '> 2', max: Infinity }].map((b) => ({ ...b, n: 0, w: 0 }));
console.log(`> Güç modeli (YZ-STRATEJI-1): parti ${opt('--parti') ?? 'standart'}, seviye ${level}, ${runs} tohum`);
console.log('');
console.log('| Senaryo | Savaş | Ort. oran P (1. tur) | Ort. hasar P / D | Ort. etkin can P / D | Parti kazandı |');
console.log('|---|---:|---:|---:|---:|---:|');
const rounds: string[] = [];
for (const id of scen) {
  const sc = SCENARIOS.find((s) => s.id === id);
  if (!sc) throw new Error(`senaryo yok: ${id}`);
  let sumR = 0, dP = 0, dD = 0, hP = 0, hD = 0, wins = 0;
  for (let seed = 1; seed <= runs; seed++) {
    const rng = seeded(seed);
    let state: BattleState = setupBattle(sc, rng, level);
    const first = powerReport(state);
    sumR += Math.log(first.ratio.party); dP += first.party.dpr; dD += first.enemies.dpr; hP += first.party.ehp; hD += first.enemies.ehp;
    let lastRound = state.round;
    if (detail && seed === 1) rounds.push(`${sc.name}: ${powerLine(first)}`);
    for (let g = 0; g < 2000 && state.status === 'active' && state.round <= roundLimit(level); g++) {
      const id2 = currentActorId(state);
      for (let step = 0; step < 12; step++) {
        const cmd = chooseCommand(state);
        if (cmd.type === 'end_turn') break;
        const r = execute(state, cmd, contextFor(state, id2), rng);
        if (!r.ok) break;
        state = r.state;
        if (state.status !== 'active' || currentActorId(state) !== id2) break;
      }
      if (state.status === 'active' && currentActorId(state) === id2) {
        const r = execute(state, { type: 'end_turn', actorId: id2 } as Command, contextFor(state, id2), rng);
        if (r.ok) state = r.state;
      }
      if (detail && seed === 1 && state.status === 'active' && state.round !== lastRound) { lastRound = state.round; rounds.push(`${sc.name}: ${powerLine(powerReport(state))}`); }
    }
    const won = state.status === 'finished' && state.winner === 'party';
    if (won) wins++;
    const b = buckets.find((x) => first.ratio.party <= x.max) as (typeof buckets)[number];
    b.n++; if (won) b.w++;
  }
  console.log(`| ${sc.name} | ${runs} | ${f(Math.exp(sumR / runs))} | ${f(dP / runs)} / ${f(dD / runs)} | ${f(hP / runs)} / ${f(hD / runs)} | ${(100 * wins / runs).toFixed(0)}% |`);
}
console.log('');
console.log('| Oran kovası (P, 1. tur) | Savaş | Parti kazandı |');
console.log('|---|---:|---:|');
for (const b of buckets) console.log(`| ${b.ad} | ${b.n} | ${b.n ? `${(100 * b.w / b.n).toFixed(0)}%` : '—'} |`);
if (rounds.length) { console.log(''); for (const r of rounds) console.log(`- ${r}`); }
