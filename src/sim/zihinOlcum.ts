/**
 * Görev ZIHIN-ATLAMA-2: zihin atlayan boss ölçümü (yalnız ölçüm). `data/sim-boss.json`'daki boss satırı (varsayılan `mora`, Normal
 * liste, satırın senaryosu), verilen parti seviyelerinde, iki taraf yapay zekâ. Raporlar: kazanma oranı, ortalama tur, ortalama ve en
 * uzun zincir (bossun bir turundaki başarılı atlama sayısı; atlama denenen turlar), tur başına konaktan dostlarına hasar, boş bedene
 * isabet oranı, cübbe kaçınma oranı.
 * Görev MORA-CUBBE-VE-DENGE: `--parti standart,boss-hedef` (virgüllü; varsayılan standart), `--senaryo col,magara` (varsayılan bossun
 * satırı), `--tablo` (yalnız denge tablosu sütunları: parti, senaryo, seviye, kazanım, ort. tur, ort. zincir, ölen karakter / savaş,
 * açılış hamlesi tutma oranı, efsanevi eylem / savaş, Shield + Counterspell / savaş, ilk kontrol büyüsünün turu); `--json <dosya>` satırları
 * JSON olarak da yazar.
 *   npx vite-node src/sim/zihinOlcum.ts -- 100 --seviye 15,16,17 [--boss mora] [--ilk 1] [--kural-surumu 115]
 *   npx vite-node src/sim/zihinOlcum.ts -- 100 --seviye 16 --parti boss-hedef,standart --senaryo col,magara --tablo [--zincir-don false]
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
import data from '../../data/sim-boss.json';
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();
// `--kural-surumu N`: karşılaştırma (115: zihin atlama yok, aynı kâğıt).
if (process.argv.includes('--kural-surumu')) (await import('../battle/create')).setDefaultRuleVersion(Number(process.argv[process.argv.indexOf('--kural-surumu') + 1]));
// Görev MORA-CUBBE-VE-DENGE: `--zincir-don true|false` YZ'nin `zihin.zincirBitinceDon` ayarını yalnız bu ölçümde ezer (veri aynı).
if (process.argv.includes('--zincir-don')) {
  const ai = (await import('../../data/yapay-zeka.json')).default as unknown as { zihin: { zincirBitinceDon: boolean } };
  ai.zihin.zincirBitinceDon = process.argv[process.argv.indexOf('--zincir-don') + 1] === 'true';
}
const { SCENARIOS, roundLimit, seeded, setupBattle, setPartyKind, lastSetupEvents } = await import('./balance');
const { execute } = await import('../battle');
const { currentActorId } = await import('../battle/common');
const { chooseCommand } = await import('../battle/ai');
const { contextFor } = await import('../ui/session');
const { mindJumperOf } = await import('../battle/zihinCore');
const { homeSide } = await import('../battle/allegiance');
const { DODGE_SAVE_SUFFIX } = await import('../battle/zihinCore');
type BattleState = import('../battle').BattleState;
type Command = import('../battle').Command;
type BattleEvent = import('../battle').BattleEvent;

declare const process: { argv: string[] };
const args = process.argv.slice(2).filter((a) => a !== '--');
const opt = (n: string) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const runs = Number(args.find((a) => /^\d+$/.test(a)) ?? 100);
const first = Number(opt('--ilk') ?? 1);
const levels = (opt('--seviye') ?? '15,16,17').split(',').map(Number);
const parties = (opt('--parti') ?? 'standart').split(',');
const table = args.includes('--tablo');
const jsonOut = opt('--json');
type Boss = { id: string; senaryo: string; normal: Record<string, number> };
const boss = (data.bosslar as unknown as Boss[]).find((b) => b.id === (opt('--boss') ?? 'mora'));
if (!boss) throw new Error('boss yok');
const scenarios = (opt('--senaryo') ?? boss.senaryo).split(',');
/** Güçlü kontrol büyüleri (ilk kullanım turu raporlanır; yalnız ölçüm). */
const CONTROL = ['Forcecage', 'Dominate Person', 'Hypnotic Pattern', 'Mass Suggestion'];
const rowsOut: Array<Record<string, unknown>> = [];

for (const party of parties) for (const sid of scenarios) for (const level of levels) {
  setPartyKind(party as never);
  const base = SCENARIOS.find((s) => s.id === sid);
  if (!base) throw new Error(`senaryo yok: ${sid}`);
  const s = { ...base, byLevel: { ...base.byLevel, [level]: boss.normal } };
  let wins = 0, rounds = 0, tries = 0, chainTurns = 0, chainSum = 0, chainMax = 0, hostDmg = 0, emptyAtt = 0, emptyHit = 0, dodgeAll = 0, dodgeOk = 0, returns = 0;
  let dead = 0, openTries = 0, openHeld = 0, legendary = 0, shields = 0, counters = 0, ctrlFirst = 0, ctrlBattles = 0;
  const ctrlCount: Record<string, number> = {};
  const t0 = Date.now();
  for (let i = 0; i < runs; i++) {
    const rng = seeded(first + i);
    let state: BattleState = setupBattle(s, rng, level);
    const maxRounds = roundLimit(level);
    const jumperIds = Object.values(state.combatants).filter((c) => c.bossProfil?.zihinAtlama).map((c) => c.id);
    const bossIds = Object.values(state.combatants).filter((c) => c.bossProfil).map((c) => c.id);
    let ctrlRound = 0;
    const seen = (events: BattleEvent[]) => {
      for (const e of events) {
        if (e.type === 'mind_jump' && e.acilis) { openTries++; if (!e.success) openHeld++; }
        if (e.type === 'legendary_used' && bossIds.includes(e.actorId)) legendary++;
        if (e.type === 'reaction_used' && bossIds.includes(e.actorId)) { if (e.name === 'Shield') shields++; if (e.name === 'Counterspell') counters++; }
        if (e.type === 'spell_cast' && bossIds.includes(e.actorId) && CONTROL.includes(e.label)) {
          ctrlCount[e.label] = (ctrlCount[e.label] ?? 0) + 1;
          if (!ctrlRound) ctrlRound = state.round;
        }
      }
    };
    seen(lastSetupEvents());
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
      seen(r.events);
      for (const e of r.events) {
        if (e.type === 'mind_jump' && !e.acilis) {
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
    dead += Object.values(state.combatants).filter((c) => homeSide(c) === 'party' && !c.summon && !c.civilian && c.life === 'dead').length;
    if (ctrlRound) { ctrlBattles++; ctrlFirst += ctrlRound; }
  }
  const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : '—');
  const chain = chainTurns ? (chainSum / chainTurns).toFixed(2) : '—';
  if (table) {
    console.log(`| ${party} | ${sid} | ${level} | ${pct(wins, runs)} (${wins}/${runs}) | ${(rounds / runs).toFixed(1)} | ${chain} (en çok ${chainMax}) | ${(dead / runs).toFixed(2)} | ${pct(openHeld, openTries)} (${openHeld}/${openTries}) | ${(legendary / runs).toFixed(1)} | ${(shields / runs).toFixed(2)} / ${(counters / runs).toFixed(2)} | ${ctrlBattles ? (ctrlFirst / ctrlBattles).toFixed(1) : '—'} (${ctrlBattles}/${runs}) | ${((Date.now() - t0) / 60000).toFixed(1)} dk |`);
  } else {
    console.log(`| ${party} | ${sid} | ${level} | ${pct(wins, runs)} (${wins}/${runs}) | ${(rounds / runs).toFixed(1)} | ${chain} (en çok ${chainMax}) | ${(tries / runs).toFixed(1)} | ${(hostDmg / Math.max(1, rounds)).toFixed(1)} | ${pct(emptyHit, emptyAtt)} (${emptyHit}/${emptyAtt}) | ${pct(dodgeOk, dodgeAll)} (${dodgeOk}/${dodgeAll}) | ${(returns / runs).toFixed(2)} | ${((Date.now() - t0) / 60000).toFixed(1)} dk |`);
  }
  rowsOut.push({ party, senaryo: sid, level, runs, wins, rounds: rounds / runs, chain: chainTurns ? chainSum / chainTurns : null, chainMax, dead: dead / runs,
    openTries, openHeld, legendary: legendary / runs, shields: shields / runs, counters: counters / runs, ctrlFirst: ctrlBattles ? ctrlFirst / ctrlBattles : null, ctrlBattles, ctrlCount,
    tries: tries / runs, returns: returns / runs, emptyAtt, emptyHit, dodgeAll, dodgeOk });
}
if (jsonOut) {
  const { writeFileSync } = await import('node:fs');
  writeFileSync(jsonOut, JSON.stringify(rowsOut, null, 1));
}
