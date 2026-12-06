/**
 * Görev HAVA-H3 (kural sürümü 125) regresyonu. Altın `hava-altin.json`: HAVA-H3 öncesi `birlesik` ağacının (9e7838da, kural sürümü 124)
 * imzaları (1 tohum, 5. seviye). Hava kuralı olmayan dört klasik senaryoda 124 = 125 = altın; eski hava kuralı olan haritalarda 124 =
 * altın (eski kural `data/hava-eski.json`'dan aynen), 125 çökmesiz (hava seçilmediği için kural yok).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './hava-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { HAVA_VERSION } from '../battle/havaSurum';

const GOLD = altin as Record<string, string>;
const KLASIK = ['col', 'kale', 'magara', 'orman'];
const HAVALI = ['k29-buzul-acik', 'k29-batak-cukur', 'k29-col-sutun-harabesi'];
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('HAVA-H3: 124 imzaları değişmedi; hava kuralsız haritada 125 = 124', () => {
  for (const id of KLASIK) {
    it(`${id}: 124 = 125 = altın`, () => {
      expect(signature(id, 1, HAVA_VERSION - 1)).toBe(GOLD[id]);
      expect(signature(id, 1, HAVA_VERSION)).toBe(GOLD[id]);
    }, 600_000);
  }
  for (const id of HAVALI) {
    it(`${id}: 124 = altın (eski hava kuralı), 125 çökmesiz`, () => {
      expect(signature(id, 1, HAVA_VERSION - 1)).toBe(GOLD[id]);
      expect(signature(id, 1, HAVA_VERSION)).toMatch(/^[0-9a-f]+$/);
    }, 600_000);
  }
});
