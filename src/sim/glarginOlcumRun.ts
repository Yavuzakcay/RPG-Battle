/**
 * Görev GLARGIN-MIDE ölçümü: Glargin (DEX ve CON puanlı, elleri boş) ve Dans Koleji (Bard'da Rapier, DEX CHA'dan sonraki en yüksek puan).
 * Puan ve donanım yalnız burada değişir (parti verisine yazılmaz). `k18-warlock` / `k18-bard` partileri.
 * Hücre bittikçe yazılır; uzun sürer, seviye ve alt sınıf başına ayrı süreçte koşulabilir.
 *   npx vite-node src/sim/glarginOlcumRun.ts -- 100 [--seviye 3,7] [--alt imza_glargin]
 */
import partiler from '../../data/sim-partiler.json';
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
import type { CharacterSheet } from '../rules/stats';
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();
const { SCENARIOS, measure, setPartyKind, setPartySubclass } = await import('./balance');

declare const process: { argv: string[] };
const args = process.argv.slice(2).filter((a) => a !== '--');
const runs = Number(args.find((a) => /^\d+$/.test(a)) ?? 100);
const i = args.indexOf('--seviye');
const levels = (i >= 0 ? args[i + 1]! : '3,7').split(',').map(Number);

const uyeler = partiler.members as unknown as Record<string, { sheet: CharacterSheet }>;
Object.assign(uyeler.mor!.sheet, {
  baseScores: { str: 8, dex: 15, con: 14, int: 10, wis: 12, cha: 13 }, backgroundBonuses: { dex: 2, con: 1 },
  advancements: [{ level: 4, featId: 'ability-score-improvement', abilities: { dex: 2 } }], weapons: [], shield: false,
});
Object.assign(uyeler.lira!.sheet, { weapons: [{ name: 'Rapier' }, { name: 'Shortbow' }] });

const ids = ['col', 'kale', 'magara', 'orman'];
const alt = args[args.indexOf('--alt') + 1];
console.log(`| Alt sınıf | Seviye | ${ids.join(' | ')} | Ort. |`);
console.log(`|---|---|${ids.map(() => '---').join('|')}|---|`);
for (const [ad, classId, subclassId] of [['Glargin', 'warlock', 'imza_glargin'], ['Dans Koleji', 'bard', 'imza_dans']] as const) {
  if (args.includes('--alt') && subclassId !== alt) continue;
  setPartyKind(`k18-${classId}`);
  setPartySubclass({ classId, subclassId });
  for (const lv of levels) {
    const oran = ids.map((id) => {
      const m = measure(SCENARIOS.find((x) => x.id === id)!, runs, 1, lv);
      console.log(`# ${ad} ${lv} ${id}: ${m.partyWins}/${m.runs}, tur sınırı ${m.timeouts ?? 0}`);
      return m.partyWins / m.runs;
    });
    console.log(`| ${ad} | ${lv} | ${oran.map((x) => `${Math.round(x * 100)}%`).join(' | ')} | ${Math.round((oran.reduce((a, b) => a + b, 0) / oran.length) * 100)}% |`);
  }
}
