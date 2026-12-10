/**
 * Y2 G2: yapay zekâ karar süresi ölçümü. `npm run sim:yz-sure -- [savaş] [senaryo] [--parti kimlik] [--seviye N] [--yavas K]`
 * Görev YZ-STRATEJI-1: `--zorluk Z` (iki taraf), `--zorluk-parti Z`, `--zorluk-dusman Z` (kolay|normal|usta), `--eski`
 * (Y1 öncesi zincir); bayraksız koşu eskisiyle aynı (aynı karar imzası). Ayrıca dağılım tablosu (p90/p99, en uç, telefon
 * bütçesi `data/yapay-zeka.json` `butce`) ve en yavaş 5 karar (tohum, tur, yaratık, komut).
 * Her `chooseCommand` çağrısının süresi (ms): ortalama, p50, p95, en çok; karar başına aday, önizleme (önbellek dışı),
 * kuru çalıştırma (`execute`) ve `tryCmd` sayısı. `--yavas K`: telefon tahmini için süreleri K ile çarpar (varsayılan 4).
 * Görev V2-HARITA B (PR-B3): `--ince` aynı senaryoyu 3 ft fikstür haritasında oynatır (ince ızgara YZ süresi).
 * Ayrıca aynı tohumla seçilen komut dizisinin özeti (karar imzası) yazılır: önbellek/budama değişikliğinde karşılaştırma.
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
import { PARTY_KINDS, SCENARIOS, roundLimit, seeded, setPartyKind, setupBattle } from './balance';
import { execute, type BattleState, type Command } from '../battle';
import { currentActorId } from '../battle/common';
import { chooseCommand } from '../battle/ai';
import { aiStats, resetAiStats } from '../battle/ai/preview';
import { contextFor } from '../ui/session';
import { setDefaultRuleVersion } from '../battle/create';
import { mountedStart } from './binekStart';
import aiData from '../../data/yapay-zeka.json';

await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
// Görev AS2: alt sınıf paketi (icerik/ ya da 12 kaydın fikstürü).
await (await import('./simIcerik')).loadSimContent();
declare const process: { argv: string[] };
let args = process.argv.slice(2);
const opt = (k: string, d: string): string => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1] ?? d; args = args.filter((_, j) => j !== i && j !== i + 1); return v; };
const kind = opt('--parti', 'buyucu');
const level = Number(opt('--seviye', '5'));
const BUTCE = (aiData as unknown as { butce: { telefonCarpan: number; ortMs: number; tekMs: number } }).butce;
const slow = Number(opt('--yavas', String(BUTCE.telefonCarpan)));
// Görev YZ-STRATEJI-1: zorluk bayrakları (verilmezse durumun `yz` alanına dokunulmaz).
type Zor = 'kolay' | 'normal' | 'usta';
const zorOf = (k: string): Zor | undefined => { const v = opt(k, ''); if (!v) return undefined; if (v !== 'kolay' && v !== 'normal' && v !== 'usta') throw new Error(`${k} kolay|normal|usta`); return v; };
const zorBoth = zorOf('--zorluk');
const zorParty = zorOf('--zorluk-parti') ?? zorBoth;
const zorEnemies = zorOf('--zorluk-dusman') ?? zorBoth;
// Kuyruk MB4: `--binek` (partinin ilk üyesi Warhorse'un üstünde başlar), `--coklu` (çok altıgen açık), `--kural-surumu N`.
const flag = (k: string): boolean => { const i = args.indexOf(k); if (i < 0) return false; args = args.filter((_, j) => j !== i); return true; };
const binek = flag('--binek');
const eski = flag('--eski');
const coklu = flag('--coklu');
// Kuyruk MB2: `--kontrollu` (binek kontrollü başlar; 74+'da kendi turu yok, binicinin turunda yürür).
const kontrollu = flag('--kontrollu');
const surum = opt('--kural-surumu', '');
// Görev V2-HARITA B (PR-B3): `--ince`: senaryonun düşmanları 3 ft fikstür haritasında (`src/map/fixtures/ucFt.ts`; kural 133+).
const ince = flag('--ince');
if (surum) setDefaultRuleVersion(Number(surum));
if (!PARTY_KINDS[kind]) throw new Error(`--parti ${Object.keys(PARTY_KINDS).join('|')}`);
setPartyKind(kind);
const runs = Number(args[0] ?? 5) || 5;
const sc0 = SCENARIOS.find((s) => s.id === (args[1] ?? 'kale'));
if (!sc0) throw new Error(`senaryo yok: ${args[1]}`);
let sc = sc0;
if (ince) {
  const { UC_FT, registerFixtureMap } = await import('../map/fixtures/ucFt');
  registerFixtureMap();
  sc = { ...sc0, id: `${sc0.id}-3ft`, name: `${sc0.name} (3 ft fikstür)`, map: { mapId: UC_FT.id, variantId: 'varsayilan' } };
}

const times: number[] = [];
/** En yavaş kararlar (tohum, tur, yaratık, komut). */
const slowest: Array<{ ms: number; seed: number; round: number; who: string; cmd: string }> = [];
let sig = 2166136261;
const mix = (str: string) => { for (let i = 0; i < str.length; i++) { sig ^= str.charCodeAt(i); sig = Math.imul(sig, 16777619); } };
resetAiStats();
for (let seed = 1; seed <= runs; seed++) {
  const rng = seeded(seed);
  let state: BattleState = setupBattle(sc, rng, level);
  if (coklu) state = { ...state, multiHex: true };
  if (binek) state = mountedStart(state, { control: kontrollu });
  if (zorParty || zorEnemies || eski) {
    state = { ...state, yz: { ...(state.yz ?? {}), ...(eski ? { eski: true } : {}),
      ...(zorParty || zorEnemies ? { zorluk: { ...(state.yz?.zorluk ?? {}), ...(zorParty ? { party: zorParty } : {}), ...(zorEnemies ? { enemies: zorEnemies } : {}) } } : {}) } };
  }
  for (let g = 0; g < 2000 && state.status === 'active' && state.round <= roundLimit(level); g++) {
    const id = currentActorId(state);
    for (let step = 0; step < 12; step++) {
      const t0 = performance.now();
      const cmd = chooseCommand(state);
      const ms = performance.now() - t0;
      times.push(ms);
      if (slowest.length < 5 || ms > (slowest[slowest.length - 1]?.ms ?? 0)) {
        const a = state.combatants[id];
        slowest.push({ ms, seed, round: state.round, who: a ? `${a.name}${a.monsterId ? ` (${a.monsterId})` : ''}` : id, cmd: cmd.type });
        slowest.sort((x, y) => y.ms - x.ms);
        slowest.length = Math.min(slowest.length, 5);
      }
      mix(JSON.stringify(cmd));
      if (cmd.type === 'end_turn') break;
      const r = execute(state, cmd, contextFor(state, id), rng);
      if (!r.ok) break;
      state = r.state;
      if (state.status !== 'active' || currentActorId(state) !== id) break;
    }
    if (state.status === 'active' && currentActorId(state) === id) {
      const r = execute(state, { type: 'end_turn', actorId: id } as Command, contextFor(state, id), rng);
      if (r.ok) state = r.state;
    }
  }
}
const n = times.length;
const sorted = [...times].sort((a, b) => a - b);
const q = (p: number) => sorted[Math.min(n - 1, Math.floor(p * n))] ?? 0;
const avg = times.reduce((s, x) => s + x, 0) / n;
const f = (x: number) => x.toFixed(1);
console.log(`| Senaryo | Parti | Savaş | Karar | Ort. ms | p50 | p95 | En çok | ×${slow} ort. | ×${slow} p95 | Aday/karar | Önizleme/karar (önbellek dışı) | Kuru çalıştırma/karar | tryCmd/karar (önbellek dışı) | İmza |`);
console.log(`|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|`);
const label = zorParty || zorEnemies || eski ? ` [${eski ? 'eski' : `P ${zorParty ?? 'normal'} / D ${zorEnemies ?? 'normal'}`}]` : '';
console.log(`| ${sc.name}${label} | ${kind} | ${runs} | ${n} | ${f(avg)} | ${f(q(0.5))} | ${f(q(0.95))} | ${f(sorted[n - 1] ?? 0)} | ${f(avg * slow)} | ${f(q(0.95) * slow)} | ${f(aiStats.candidates / n)} | ${f(aiStats.previews / n)} (${f(aiStats.previewMisses / n)}) | ${f(aiStats.previewRuns / n)} | ${f(aiStats.tries / n)} (${f(aiStats.tryMisses / n)}) | ${(sig >>> 0).toString(16)} |`);
// Görev YZ-STRATEJI-1: dağılım ve telefon bütçesi (bu makine × `--yavas`).
const over = times.filter((x) => x * slow > BUTCE.tekMs).length;
const ok = (b: boolean) => (b ? '✓' : '✗');
console.log('');
console.log(`| Dağılım (ms) | Ort. | p50 | p90 | p95 | p99 | En uç | ×${slow} ort. (≤ ${BUTCE.ortMs}) | ×${slow} en uç (≤ ${BUTCE.tekMs}) | ×${slow} > ${BUTCE.tekMs} ms karar |`);
console.log('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
console.log(`| ${sc.name}${label} | ${f(avg)} | ${f(q(0.5))} | ${f(q(0.9))} | ${f(q(0.95))} | ${f(q(0.99))} | ${f(sorted[n - 1] ?? 0)} | ${f(avg * slow)} ${ok(avg * slow <= BUTCE.ortMs)} | ${f((sorted[n - 1] ?? 0) * slow)} ${ok((sorted[n - 1] ?? 0) * slow <= BUTCE.tekMs)} | ${over} (%${(100 * over / Math.max(1, n)).toFixed(1)}) |`);
console.log('');
console.log('| En yavaş kararlar | ms | Tohum | Tur | Yaratık | Komut |');
console.log('|---|---:|---:|---:|---|---|');
slowest.forEach((x, i) => console.log(`| ${i + 1} | ${f(x.ms)} | ${x.seed} | ${x.round} | ${x.who.replace(/\|/g, '/')} | ${x.cmd} |`));
