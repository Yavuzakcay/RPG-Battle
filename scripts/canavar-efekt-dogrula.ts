/**
 * Görev EFEKT-BAGLA-1: canavar efekt bağlamalarının (data/canavar-efekt.json) gerçek motordan doğrulanması →
 * data/canavar-efekt-dogrulama.json. Çalıştırma: `npx vite-node scripts/canavar-efekt-dogrula.ts [--kuru]`.
 */
import fs from 'node:fs';
import { loadClassData, loadMonsters } from '../src/data';
import { loadLang } from '../src/i18n';

await Promise.all([loadMonsters(), loadClassData(), loadLang('tr')]);
const { verifyMonsterFx } = await import('../src/ui/fx/canavarDogrula');
const all = verifyMonsterFx();
const out = {
  not: 'Görev EFEKT-BAGLA-1 (npx vite-node scripts/canavar-efekt-dogrula.ts üretir; elle düzenlenmez): bağlama anahtarı → motorda çizildiği yaratık / eylem: efekt.',
  dogrulanan: Object.fromEntries(all.filter((p) => p.ok && !p.bekliyor).map((p) => [p.key, p.how]).sort((a, b) => (a[0]! < b[0]! ? -1 : 1))),
  bekleyen: Object.fromEntries(all.filter((p) => p.ok && p.bekliyor).map((p) => [p.key, p.how])),
  basarisiz: all.filter((p) => !p.ok).map((p) => `${p.key} — ${p.how}`),
};
if (!process.argv.includes('--kuru')) fs.writeFileSync('data/canavar-efekt-dogrulama.json', `${JSON.stringify(out, null, 2)}\n`);
console.log(`doğrulanan ${Object.keys(out.dogrulanan).length}/${all.length}, eylem bekleyen ${Object.keys(out.bekleyen).length}`); for (const b of out.basarisiz) console.log('✗', b);
