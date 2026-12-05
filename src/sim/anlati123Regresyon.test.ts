/**
 * Görev ANLATI-BIRLESTIR (kural sürümü 123) hızlı regresyonu: kum pususu ve füzyon biçim havuzu Çöl/Kale/Mağara/Orman'ın
 * 5. seviye standart partisini etkilemez, 123 imzası 122 imzasıyla aynı (1 tohum). 122'nin 121 ile aynılığını
 * `kanca122Regresyon.test.ts` denetler. Değişen yalnız Vaha (pusu yaratığı) ve açıkça seçilen füzyon biçimleri.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { ANLATI123_VERSION } from '../battle/anlati123Surum';

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('ANLATI-BIRLESTIR: etkilenmeyen parti 123 = 122', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(ANLATI123_VERSION));
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`senaryo ${id}`, () => {
      expect(signature(id, 1, ANLATI123_VERSION)).toBe(signature(id, 1, ANLATI123_VERSION - 1));
    }, 600_000);
  }
});
