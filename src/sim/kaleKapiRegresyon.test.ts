/**
 * Görev KALE-GECE-KAPISI (kural sürümü 128) regresyonu: kapı kuralı olmayan dört klasik senaryoda 127 = 128 (kapı mekaniği
 * yalnız `kapiGecidi` kurallı haritada; nesne hasarı ve alarm yolu değişmedi). 1 tohum, 5. seviye.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { KALE_KAPI_VERSION } from '../battle/kaleKapiSurum';

const KLASIK = ['col', 'kale', 'magara', 'orman'];
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('KALE-GECE-KAPISI: kapısız haritada 127 = 128', () => {
  for (const id of KLASIK) {
    it(`${id}: 127 = 128`, () => {
      expect(signature(id, 1, KALE_KAPI_VERSION)).toBe(signature(id, 1, KALE_KAPI_VERSION - 1));
    }, 600_000);
  }
});
