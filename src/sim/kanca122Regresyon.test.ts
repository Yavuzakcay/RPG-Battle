/**
 * Görev KANCA-122 (kural sürümü 122) hızlı regresyonu: etkilenen eşya ve alt sınıfı olmayan sim partisi (5. seviye standart parti)
 * Çöl/Kale/Mağara/Orman'da (1 tohum) 122 imzası 121 imzasıyla aynı. 120 altını `yz121Regresyon.test.ts` denetler.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { KANCA122_VERSION } from '../battle/kanca122Surum';

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('KANCA-122: etkilenmeyen parti 122 = 121', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(KANCA122_VERSION));
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`senaryo ${id}`, () => {
      expect(signature(id, 1, KANCA122_VERSION)).toBe(signature(id, 1, KANCA122_VERSION - 1));
    }, 600_000);
  }
});
