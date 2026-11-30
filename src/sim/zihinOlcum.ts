/**
 * Görev ZIHIN-ATLAMA-2: zihin atlayan boss ölçümü (yalnız ölçüm). `data/sim-boss.json`'daki boss satırı (varsayılan `mora`, Normal
 * liste, satırın senaryosu), verilen parti seviyelerinde (standart parti), iki taraf yapay zekâ. Raporlar: kazanma oranı, ortalama
 * tur, ortalama ve en uzun zincir (bossun bir turundaki başarılı atlama sayısı; atlama denenen turlar), tur başına konaktan dostlarına
 * hasar, boş bedene isabet oranı, cübbe kaçınma oranı.
 *   npx vite-node src/sim/zihinOlcum.ts -- 100 --seviye 15,16,17 [--boss mora] [--ilk 1] [--kural-surumu 115]
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
import data from '../../data/sim-boss.json';
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();
// `--kural-surumu N`: karşılaştırma (115: zihin atlama yok, aynı kâğıt).
if (process.argv.includes('--kural-surumu')) (await import('../battle/create')).setDefaultRuleVersion(Number(process.argv[process.argv.indexOf('--kural-surumu') + 1]));
const { SCENARIOS, roundLimit, seeded, setupBattle } = await import('./balance');
const { execute } = await import('../battle');
const { currentActorId } = await import('../battle/common');
const { chooseCommand } = await import('../battle/ai');
const { contextFor } = await import('../ui/session');
const { mindJumperOf } = await import('../battle/zihinCore');
const { homeSide } = await import('../battle/allegiance');
const { DODGE_SAVE_SUFFIX } = await import('../battle/zihinCore');
type BattleState = import('../battle').BattleState;
type Command = import('../battle').Command;

declare const process: { argv: string[] };
const args = process.argv.slice(2).filter((a) => a !== '--');
const opt = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const runs = Number(args.find((a) => /^\d+$/.test(a)) ?? 100);
const first = Number(opt('--ilk') ?? 1);
const levels = (opt('--seviye') ?? '15,16,17').split(',').map(Number);
type Boss = { id: string; senaryo: string; normal: Record<string, number> };
const boss = (data.bosslar as unknown as Boss[]).find((b) => b.id === (opt('--boss') ?? 'mora'));
if (!boss) throw new Error('boss yok');
const base = SCENARIOS.find((s) => s.id === boss.senaryo);
if (!base) throw new Error(`senaryo yok: ${boss.senaryo}`);

for (const level of levels) {
  const s = { ...base, byLevel: { ...base.byLevel, [level]: boss.normal } };
  let wins = 0, rounds = 0, tries = 0, chainTurns = 0, chainSum = 0, chainMax = 0, hostDmg = 0, emptyAtt = 0, emptyHit = 0, dodgeAll = 0, dodgeOk = 0, returns = 0;
  const t0 = Date.now();
  for (let i = 0; i < runs; i++) {
    const rng = seeded(first + i);
    let state: BattleState = setupBattle(s, rng, level);
    const maxRounds = roundLimit(level);
    const jumperIds = Object.values(state.combatants).filter((c) => c.bossProfil?.zihinAtlama).map((c) => c.id);
    let chainKey = '';
    let chainLen = 0;
    const closeChain = () => { if (chainKey) { chainTurns++; chainSum += chainLen; chainMax = Math.max(chainMax, chainLen); } chainKey = ''; chainLen = 0; };
    const apply = (cmd: Command): boolean => {
      const actorId = 'actorId' in cmd ? cmd.actorId : '';
      const before = state;
      const r = execute(state, cmd, contextFor(state, actorId), rng);
      if (!r.ok) return false;
      const actor = before.combatants[actorId];
      const hosted = actor ? mindJumperOf(before, actor) : undefined;
      for (const e of r.events) {
        if (e.type === 'mind_jump') {
          tries++;
          const key = `${e.round}:${e.jumperId}`;
          if (key !== chainKey) { closeChain(); chainKey = key; }
          if (e.success) chainLen++;
        }
        if (e.type === 'mind_returned') returns++;
        if (e.type === 'attack_resolved') {
          const t = before.combatants[e.targetId];
          if (hosted && actor && t && homeSide(t) === homeSide(actor)) hostDmg += e.appliedDamage;
          if (t && jumperIds.includes(t.id) && t.zihin?.konak) { emptyAtt++; if (e.hit || e.reacted?.name) emptyHit++; }
        }
        if (e.type === 'save_resolved' && e.label.endsWith(DODGE_SAVE_SUFFIX)) { dodgeAll++; if (e.success) dodgeOk++; }
      }
      state = r.state;
      return true;
    };
    for (let guard = 0; guard < 4000 && state.status === 'active' && state.round <= maxRounds; guard++) {
      const actorId = currentActorId(state);
      for (let step = 0; step < 40; step++) {
        const cmd = chooseCommand(state);
        if (cmd.type === 'end_turn' || !apply(cmd)) break;
        if (state.status !== 'active' || currentActorId(state) !== actorId) break;
      }
      if (state.status === 'active' && currentActorId(state) === actorId) apply({ type: 'end_turn', actorId });
    }
    closeChain();
    if (state.status === 'finished' && state.winner === 'party') wins++;
    rounds += state.round;
  }
  const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : '—');
  console.log(`| ${level} | ${pct(wins, runs)} (${wins}/${runs}) | ${(rounds / runs).toFixed(1)} | ${chainTurns ? (chainSum / chainTurns).toFixed(2) : '—'} (en çok ${chainMax}) | ${(tries / runs).toFixed(1)} | ${(hostDmg / Math.max(1, rounds)).toFixed(1)} | ${pct(emptyHit, emptyAtt)} (${emptyHit}/${emptyAtt}) | ${pct(dodgeOk, dodgeAll)} (${dodgeOk}/${dodgeAll}) | ${(returns / runs).toFixed(2)} | ${((Date.now() - t0) / 60000).toFixed(1)} dk |`);
}
