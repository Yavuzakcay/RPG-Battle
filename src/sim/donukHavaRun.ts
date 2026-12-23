/**
 * Görev YZ-DONUK-HAVA ölçümü: parti + Ice Devil'lı savaşların kaçı tur sınırında bitmiyor ve kaç yaratık turu boş geçiyor.
 *   npx vite-node src/sim/donukHavaRun.ts -- 20 [col,kale,magara,orman] [--seviye 15] [--parti buyucu] [--adet 2] [--sinir 40]
 *     [--kural-surumu N] [--ilk <tohum>] [--iz]
 * Boş tur: yaratığın turunda hareket, saldırı, büyü ya da başka eylem yok.
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();
const { SCENARIOS, setupBattle, playBattle, setGozlemci, setPartyKind, seeded } = await import('./balance');
const { currentActorId } = await import('../battle/common');

declare const process: { argv: string[] };
const args = process.argv.slice(2).filter((a) => a !== '--');
const opt = (n: string, d: string): string => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] ?? d : d; };
const v = opt('--kural-surumu', '');
if (v) (await import('../battle/create')).setDefaultRuleVersion(Number(v));
const seviye = Number(opt('--seviye', '15'));
const adet = Number(opt('--adet', '2'));
const sinir = Number(opt('--sinir', '40'));
const ilk = Number(opt('--ilk', '1'));
const iz = args.includes('--iz');
setPartyKind(opt('--parti', 'standart'));
const yer = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] ?? '').startsWith('--'));
const n = Number(yer[0] ?? 20);
for (const id of (yer[1] ?? 'col,kale,magara,orman').split(',')) {
  const s0 = SCENARIOS.find((s) => s.id === id);
  if (!s0) throw new Error(`senaryo yok: ${id}`);
  const s = { ...s0, byLevel: { ...s0.byLevel, [seviye]: { 'ice-devil': adet } } };
  let kazanma = 0, bitmeyen = 0, tur = 0, bos = 0, sira = 0;
  const kilit: number[] = [];
  for (let t = ilk; t < ilk + n; t++) {
    let hamle = 0;
    setGozlemci((once, olaylar) => {
      const me = once.combatants[currentActorId(once)];
      const bitis = olaylar.some((e) => e.type === 'turn_ended');
      if (!bitis) hamle++;
      else { sira++; if (!hamle && me && me.hp > 0) bos++; hamle = 0; }
      if (iz) console.log(`T${once.round} ${me?.name}(${me?.hp}) ${me?.pos?.col},${me?.pos?.row}: ${olaylar.map((e) => (e.type === 'moved' ? `moved→${JSON.stringify(e.path.at(-1))}` : e.type === 'spell_cast' ? `cast ${(e as { spell?: string }).spell ?? ''}` : e.type)).join(' ')}`);
    });
    const rng = seeded(t);
    const son = playBattle(setupBattle(s, rng, seviye), rng, sinir);
    if (son.status !== 'finished') { bitmeyen++; kilit.push(t); } else if (son.winner === 'party') kazanma++;
    tur += son.round;
    if (iz) console.log(JSON.stringify((son.map?.zones ?? []).map((z) => [z.name, z.side, z.hexes])));
  }
  setGozlemci(null);
  console.log(`| ${id} | ${n} | parti %${Math.round((100 * kazanma) / n)} | bitmeyen ${bitmeyen}/${n}${kilit.length ? ` (${kilit.join(',')})` : ''} | ort. tur ${(tur / n).toFixed(1)} | boş tur ${bos}/${sira} |`);
}
