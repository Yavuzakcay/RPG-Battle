/**
 * Görev CEKIRDEK-3: dil testi çekirdeği. Aynı küçük simülasyonu (Çöl/Kale/Mağara/Orman, 5. seviye, standart ve büyücü
 * partisi, 3 tohum, güncel kural sürümü) oynar, imzaları JSON olarak yazar. `scripts/cekirdek3-dil.mjs` bunu Node'u
 * `LANG=tr_TR.UTF-8` ve `LANG=en_US.UTF-8` ile ayrı çalıştırıp karşılaştırır.
 *
 * Ayrıca oyun süresince `String.prototype.localeCompare` sarılır: her çağrının ikilisinde Türkçe, İngilizce ve kod birimi
 * (`cmpCode`) sırası karşılaştırılır; fark çıkan ikililer ve çağıran satır yazılır.
 *   npx vite-node src/sim/cekirdek3Dil.ts
 */
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters } from '../data';
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();
const { SCENARIOS, playBattle, seeded, setupBattle, setPartyKind } = await import('./balance');
const { CURRENT_RULES } = await import('../battle/ruleVersion');
const { setDefaultRuleVersion } = await import('../battle/create');
const { chooseCommand } = await import('../battle/ai');
const { currentActorId } = await import('../battle');
const { createMapBattle, planParticipants } = await import('../app/setup');
const { dispatch, GM_CONTEXT } = await import('../ui/session');
const { partyAt } = await import('./balance');
const registry = (await import('../../data/kagit-dusmanlar.json')).default as unknown as { kagitlar: Record<string, { sheet: import('../rules/stats').CharacterSheet }> };

const TR = new Intl.Collator('tr');
const EN = new Intl.Collator('en');
const cmpCode = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const orig = String.prototype.localeCompare;
let calls = 0;
const mismatch = new Map<string, number>();
// eslint-disable-next-line no-extend-native
String.prototype.localeCompare = function (this: string, that: string, ...rest: unknown[]) {
  calls++;
  const a = String(this), b = String(that);
  const c = Math.sign(cmpCode(a, b));
  if (Math.sign(TR.compare(a, b)) !== c || Math.sign(EN.compare(a, b)) !== c) {
    const at = (new Error().stack ?? '').split('\n').slice(2, 3).join('').trim();
    const k = `${a} | ${b} @ ${at}`;
    mismatch.set(k, (mismatch.get(k) ?? 0) + 1);
  }
  return orig.call(this, that, ...(rest as []));
} as typeof String.prototype.localeCompare;

/** FNV-1a (iki 32 bit) → 12 onaltılık hane (`matrisRegresyon.test.ts` ile aynı). */
function hash(text: string): string {
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    a = Math.imul(a ^ ch, 0x01000193) >>> 0;
    b = Math.imul(b ^ ch, 0x01000193) >>> 0;
  }
  return (a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0')).slice(0, 12);
}

setDefaultRuleVersion(CURRENT_RULES);
const imzalar: Record<string, string> = {};
for (const parti of ['standart', 'buyucu']) {
  setPartyKind(parti);
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    const s0 = SCENARIOS.find((x) => x.id === id);
    if (!s0) throw new Error(`senaryo yok: ${id}`);
    let text = '';
    for (let seed = 1; seed <= 3; seed++) {
      const rng = seeded(seed);
      const end = playBattle(setupBattle(s0, rng, 5), rng, 20);
      const cs = Object.values(end.combatants).map((c) => `${c.id}:${c.hp}:${c.life}:${c.pos ? `${c.pos.col},${c.pos.row}` : '-'}:${c.altitudeFt ?? 0}`);
      cs.sort(cmpCode);
      text += `${end.status}|${end.winner ?? ''}|${end.round}|${cs.join(';')}\n`;
    }
    imzalar[`${parti}/${id}`] = hash(text);
  }
}
// Kâğıt bosslar (bossEsya113Regresyon kısa savaşı: 20. seviye standart parti, Çöl, 3 tur), güncel sürüm.
for (const [id, k] of Object.entries(registry.kagitlar).filter(([, x]) => x.sheet.bossProfili)) {
  const rng = seeded(7);
  const heroes = partyAt(20, 'standart');
  const session = createMapBattle(planParticipants({ party: heroes.map((sh, i) => ({ id: `k${i + 1}`, sheet: sh })), enemies: [],
    sheetEnemies: [{ id: 'b', sheet: k.sheet }], mapId: 'col', variantId: 'gunduz' }), { mapId: 'col', variantId: 'gunduz' }, seeded(7));
  let s = dispatch(session, { type: 'start_battle' }, rng, GM_CONTEXT);
  for (let g = 0; g < 1500 && s.state.status === 'active' && s.state.round <= 3; g++) {
    const a = currentActorId(s.state);
    for (let st = 0; st < 12; st++) { const nx = dispatch(s, chooseCommand(s.state), rng); if (nx.error) break; s = nx; if (currentActorId(s.state) !== a || s.state.status !== 'active') break; }
    if (s.state.status === 'active' && currentActorId(s.state) === a) { const nx = dispatch(s, { type: 'end_turn', actorId: a }, rng); if (nx.error) break; s = nx; }
  }
  imzalar[`kagit/${id}`] = hash(JSON.stringify(s.events));
}
// Üst seviye listeler (efsanevi eylem, in olayı, çağrı): 11. ve 15. seviye, 1 tohum.
setPartyKind('standart');
for (const lvl of [11, 15]) for (const id of ['col', 'kale', 'magara', 'orman']) {
  const s0 = SCENARIOS.find((x) => x.id === id);
  if (!s0?.byLevel?.[lvl]) continue;
  const rng = seeded(1);
  const end = playBattle(setupBattle(s0, rng, lvl), rng, 20);
  const cs = Object.values(end.combatants).map((c) => `${c.id}:${c.hp}:${c.life}:${c.pos ? `${c.pos.col},${c.pos.row}` : '-'}`);
  cs.sort(cmpCode);
  imzalar[`${lvl}/${id}`] = hash(`${end.status}|${end.winner ?? ''}|${end.round}|${cs.join(';')}`);
}
String.prototype.localeCompare = orig;
console.log(JSON.stringify({
  dil: Intl.Collator().resolvedOptions().locale, kuralSurumu: CURRENT_RULES, imzalar, localeCompareCagrisi: calls,
  farkliIkili: [...mismatch.entries()].map(([k, n]) => `${n}× ${k}`),
}));
