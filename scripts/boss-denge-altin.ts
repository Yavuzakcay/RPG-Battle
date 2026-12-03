// Görev MONSTER-BOSS-DENGE: 119 altın imzaları (üreticiler değişmeden önce bir kez). Çalıştırma: npx vite-node scripts/boss-denge-altin.ts
import { writeFileSync } from 'node:fs';
import { loadClassData, loadMonsters } from '../src/data';
import { loadTrExtra } from '../src/i18n';
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('../src/sim/simIcerik')).loadSimContent();
const { bossDengeSig, BOSS_DENGE_SATIRLARI, BOSS_DENGE_MUCEVHER } = await import('../src/sim/bossDengeSig');
const out: Record<string, string> = {};
for (const [id, at] of Object.entries(BOSS_DENGE_SATIRLARI)) { out[id] = bossDengeSig(id, 1, 119, at); console.log(id, out[id]); }
for (const [id, at] of Object.entries(BOSS_DENGE_MUCEVHER)) { out[id] = bossDengeSig(id, 1, 119, at); console.log(id, out[id]); }
writeFileSync('src/sim/boss-denge-altin.json', `${JSON.stringify({ _not: 'MONSTER-BOSS-DENGE: 119 imzaları, üretici değişikliği öncesi ağaçtan (scripts/boss-denge-altin.ts).', imzalar: out }, null, 1)}\n`);
