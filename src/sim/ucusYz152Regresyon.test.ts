/**
 * Görev UCUS-YZ-152 (kural sürümü 152) hızlı regresyonu: uçan hat nefesli ve uçan efsanevi canavarsız Çöl/Kale/Mağara/Orman (1 tohum) 152 imzası
 * 151 ile aynı (yalnız uçan canavarın yükselme ve uçan boss kararı değişir). Tohum `$env:UCUS152_TOHUM=2` ile artar.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { UCUS_YZ_VERSION } from '../battle/ucusYz152Surum';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.UCUS152_TOHUM ?? 1);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('UCUS-YZ-152: 152 = 151 (uçan hat nefesli canavarsız senaryolar)', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(UCUS_YZ_VERSION));
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`senaryo ${id}: ${SEEDS} tohum`, () => {
      const eski = signature(id, SEEDS, UCUS_YZ_VERSION - 1);
      const yeni = signature(id, SEEDS, UCUS_YZ_VERSION);
      console.log(`UCUS152_IMZA ${id} ${SEEDS} ${eski} ${yeni}`);
      expect(yeni).toBe(eski);
    }, 600_000);
  }
});
