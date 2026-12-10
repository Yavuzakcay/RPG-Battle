/**
 * Görev GEM-TAM: 131 altın imzası (20 taş ejderha × tohum; `gemTam131-altin.json`, GEM-TAM öncesi ağaçta alındı). Satırın seviye
 * ve senaryosu GEM-TAM öncesi sim-boss'tan sabit (`gemTamSatir.ts`).
 *   npx vite-node src/sim/gemTamSig.ts            (131 imzalarını altınla karşılaştırır; fark varsa çıkış kodu 1)
 *   npx vite-node src/sim/gemTamSig.ts -- --yaz   (yalnız altın alırken; GEM-TAM öncesi ağaçta)
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
import altin from './gemTam131-altin.json';
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();
const { bossDengeSig } = await import('./bossDengeSig');
const { GEM_TAM_SATIRLARI, GEM_TAM_TOHUM } = await import('./gemTamSatir');
declare const process: { argv: string[]; exitCode?: number };
const yaz = process.argv.includes('--yaz');
const A = altin as Record<string, string>;
const out: Record<string, string> = {};
let fark = 0;
for (const [id, at] of Object.entries(GEM_TAM_SATIRLARI)) for (const seed of GEM_TAM_TOHUM) {
  const k = `${id}:${seed}`;
  out[k] = bossDengeSig(id, seed, 131, at);
  if (!yaz && out[k] !== A[k]) { fark++; console.log(`FARK ${k}: ${out[k]} ≠ altın ${A[k]}`); }
}
if (yaz) console.log(JSON.stringify(out, null, 1));
else { console.log(`131 imzası: ${Object.keys(out).length - fark}/${Object.keys(out).length} altınla aynı`); if (fark) process.exitCode = 1; }
