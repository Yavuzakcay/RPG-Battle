/**
 * Görev AURA-YERLESIM-162 (kural sürümü 162) hızlı regresyonu, 4 senaryo (1 tohum; `$env:AURA_TOHUM=2` ile artar):
 * - aurasız Çöl ve Kale (sabit listeler): 162 imzası 161 ile aynı;
 * - auralı Dungeon merdiven (Ghast) ve Lav Salonu (Azer Sentinel, Fire Elemental): 162'de canavarların auraları savaş başında durur, savaş
 *   çökmeden biter. İmza 161'den farklı olabilir (gerçek davranış değişimi; DECISIONS.md AURA-YERLESIM-162).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { SCENARIOS, seeded, setupBattle } from './balance';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { AURA_YERLESIM_VERSION as V } from '../battle/auraYerlesimSurum';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.AURA_TOHUM ?? 1);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('AURA-YERLESIM-162 regresyonu', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(V));
  it.each(['col', 'kale'])('aurasız %s: 162 = 161', (id) => {
    const eski = signature(id, SEEDS, V - 1), yeni = signature(id, SEEDS, V);
    console.log(`AURA162_IMZA ${id} ${SEEDS} ${eski} ${yeni}`);
    expect(yeni).toBe(eski);
  }, 600_000);
  it.each(['dungeon-merdiven', 'derin-lav'])('auralı %s: auralar durur, savaş çökmez', (id) => {
    const say = (v: number): number => {
      setDefaultRuleVersion(v);
      const s = setupBattle(SCENARIOS.find((x) => x.id === id)!, seeded(1), 5);
      return (s.map?.zones ?? []).filter((z) => z.anchorId && s.combatants[z.anchorId]?.side === 'enemies').length;
    };
    expect(say(V)).toBeGreaterThan(say(V - 1));
    console.log(`AURA162_IMZA ${id} ${SEEDS} ${signature(id, SEEDS, V - 1)} ${signature(id, SEEDS, V)} aura ${say(V - 1)}→${say(V)}`);
  }, 600_000);
});
