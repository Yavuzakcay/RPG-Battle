/**
 * KAYIT-41: kayıt sürümü fikstürü üretici. `node scripts/kayit-fikstur.mjs` bunu her kayıt sürümünün commit'indeki
 * worktree'ye kopyalayıp orada çalıştırır: o commit'in kendi kodu ve kendi `serializeSession`'ı (gerçek eski kayıt).
 * Bu yüzden yalnız uzun süredir var olan API'leri dinamik okur (eski commit'te olmayan yükleyici atlanır).
 * Çıktı: { surum, harita, kayit: <kayıt metni>, beklenen: <eski kodun oynattığı son durumun özeti> }.
 * Doğrudan: npx vite-node scripts/kayit-fikstur-uret.ts -- <çıktı.json> [harita-kimliği varyant ızgara]
 */
import { writeFileSync } from 'node:fs';
import * as data from '../src/data';
import * as balance from '../src/sim/balance';
import * as setup from '../src/app/setup';
import * as battle from '../src/battle';
import * as ai from '../src/battle/ai';
import * as demo from '../src/demo';
import * as session from '../src/ui/session';
import * as save from '../src/app/battleSave';

const args = process.argv.slice(2).filter((a) => a !== '--');
const out = args[0];
const haritaId = args[1];
const varyant = args[2];
const izgara = args[3] ? Number(args[3]) : undefined;

const d = data as unknown as Record<string, unknown>;
const yukle: Promise<unknown>[] = [];
for (const ad of ['loadMonsters', 'loadClassData']) if (typeof d[ad] === 'function') yukle.push((d[ad] as () => Promise<unknown>)());
try { const i18n = await import('../src/i18n') as Record<string, unknown>; for (const ad of ['loadTrExtra', 'ensureLang']) if (typeof i18n[ad] === 'function') yukle.push((i18n[ad] as () => Promise<unknown>)()); if (typeof i18n.loadLang === 'function') yukle.push((i18n.loadLang as (l: string) => Promise<unknown>)('en')); } catch { /* yok */ }
await Promise.all(yukle);
if (izgara !== undefined) {
  const maps = await import('../src/map/maps') as Record<string, unknown>;
  if (typeof maps.setVarsayilanIzgara === 'function') (maps.setVarsayilanIzgara as (n: number) => void)(izgara);
}

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const b = balance as Any;
const scen = (b.SCENARIOS as Any[]).find((x) => x.id === 'col') ?? b.SCENARIOS[0];
const rng = b.seeded(11);
const sheets = Object.values((demo as Any).DEMO_SHEETS).slice(0, 2);
const party = sheets.map((sheet, i) => (battle as Any).combatantFromSheet(sheet, { id: `pc${i}`, ownerId: `p${i}` }));
const enemyIds = Object.entries(scen.enemies as Record<string, unknown>)
  .map(([id, n]) => [id, typeof n === 'number' ? n : 1] as const);
const [eid] = enemyIds[0];
const foes = [0, 1].map((k) => (battle as Any).combatantFromMonster((data as Any).getMonster(eid), { id: `${eid}-${k}` }));
const mapSpec = haritaId ? { mapId: haritaId, variantId: varyant, mirrored: false } : { ...scen.map, mirrored: false };
let sess = (session as Any).dispatch((setup as Any).createMapBattle([...party, ...foes], mapSpec, rng), { type: 'start_battle' }, rng);
for (let i = 0; i < 40 && sess.state.status === 'active' && sess.state.round < 3; i++) {
  const cmd = (ai as Any).chooseCommand(sess.state);
  const next = (session as Any).dispatch(sess, cmd, rng);
  sess = next.error && 'actorId' in cmd ? (session as Any).dispatch(sess, { type: 'end_turn', actorId: cmd.actorId }, rng) : next;
}
const st = sess.state as Any;
const beklenen = {
  round: st.round,
  status: st.status,
  kuralSurumu: st.kuralSurumu ?? null,
  olay: sess.events.length,
  savascilar: Object.fromEntries(Object.entries(st.combatants as Record<string, Any>).sort(([a], [c]) => a.localeCompare(c))
    .map(([id, c]) => [id, { hp: c.hp, pos: c.pos ?? null, conditions: [...(c.conditions ?? [])].sort() }])),
};
writeFileSync(out, JSON.stringify({ surum: (save as Any).SAVE_VERSION, harita: mapSpec.mapId, kayit: (save as Any).serializeSession(sess, new Date('2026-12-15T12:00:00Z')), beklenen }));
console.log('tamam', (save as Any).SAVE_VERSION, st.round, sess.events.length);
