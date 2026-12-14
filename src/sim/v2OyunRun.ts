/**
 * Görev V2-HARITA-MEKANIK: aynı senaryo v1 (kural sürümü 144, 5 ft) ve v2 (145, 3 ft) haritada: `npm run sim:v2 -- [tohum] [senaryo…]
 * [--parti P] [--seviye N] [--yalniz-v2]`. Kazanma, tur, tur sınırına takılan savaş, dar kenar zarı, uçuruma düşen, reddedilen yapay
 * zekâ komutu. Denge kararı vermez; çökme ve kilitlenme arar.
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
import { SCENARIOS, roundLimit, seeded, setPartyKind, setupBattle } from './balance';
import { execute, type BattleState, type Command } from '../battle';
import { currentActorId } from '../battle/common';
import { winnerOf } from '../battle/common';
import { chooseCommand } from '../battle/ai';
import { contextFor } from '../ui/session';
import { setDefaultRuleVersion } from '../battle/create';
import { V2_HARITA_VERSION } from '../battle/v2HaritaSurum';
import { V2_FILES } from '../map/maps';

await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();
declare const process: { argv: string[] };
let args = process.argv.slice(2);
const opt = (k: string, d: string): string => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1] ?? d; args = args.filter((_, j) => j !== i && j !== i + 1); return v; };
setPartyKind(opt('--parti', 'standart'));
const level = Number(opt('--seviye', '5'));
const yalniz = args.includes('--yalniz-v2');
args = args.filter((x) => x !== '--yalniz-v2');
const runs = Number(args[0] ?? 5) || 5;
const v2 = new Set(Object.values(V2_FILES).map((m) => m.id));
const secili = SCENARIOS.filter((s) => (args.length > 1 ? args.slice(1).includes(s.id) : v2.has(s.map?.mapId ?? '')));
console.log('| Senaryo | Izgara | Kazanma | Tur (ort.) | Sınıra takılan | Kenar zarı | Kenardan düşen | Reddedilen YZ komutu | Uyanan ejderha | ms/karar |');
console.log('|---|---|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const sc of secili) for (const surum of yalniz ? [V2_HARITA_VERSION] : [V2_HARITA_VERSION - 1, V2_HARITA_VERSION]) {
  setDefaultRuleVersion(surum);
  let kazanma = 0, tur = 0, sinir = 0, zar = 0, dusen = 0, red = 0, karar = 0, ms = 0, uyanan = 0;
  const hatalar = new Map<string, number>();
  for (let seed = 1; seed <= runs; seed++) {
    const rng = seeded(seed);
    let s: BattleState = setupBattle(sc, rng, level);
    const uygula = (cmd: Command, id: string): boolean => {
      const r = execute(s, cmd, contextFor(s, id), rng);
      if (!r.ok) { red++; hatalar.set(`${cmd.type}: ${r.error}`, (hatalar.get(`${cmd.type}: ${r.error}`) ?? 0) + 1); return false; }
      for (const e of r.events) if (e.type === 'dragon_woke') uyanan++;
      for (const e of r.events) if (e.type === 'map_effect' && e.rule === 'darKenar') { zar++; if (!e.roll?.success) dusen++; }
      s = r.state;
      return true;
    };
    while (s.status === 'active' && s.round <= roundLimit(level)) {
      const id = currentActorId(s);
      for (let i = 0; i < 14 && s.status === 'active' && currentActorId(s) === id; i++) {
        const t0 = performance.now();
        const cmd = chooseCommand(s);
        ms += performance.now() - t0; karar++;
        if (!uygula(cmd, id) || cmd.type === 'end_turn') break;
      }
      if (s.status === 'active' && currentActorId(s) === id && !uygula({ type: 'end_turn', actorId: id } as Command, id)) break;
    }
    tur += s.round;
    if (s.status === 'active') sinir++; else if (winnerOf(s) === 'party') kazanma++;
  }
  console.log(`| ${sc.id} | ${surum >= V2_HARITA_VERSION && v2.has(sc.map?.mapId ?? '') ? 'v2' : 'v1'} | %${Math.round((100 * kazanma) / runs)} | ${(tur / runs).toFixed(1)} | ${sinir} | ${zar} | ${dusen} | ${red} | ${uyanan} | ${(ms / karar).toFixed(0)} |`);
  for (const [h, n] of hatalar) console.log(`    ${n}× ${h}`);
}
