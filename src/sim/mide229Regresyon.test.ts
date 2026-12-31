/**
 * Kural sürümü 229 (GLARGIN-MIDE) regresyonu: partide Glargin yoksa **229 = 228** (Kale, Mağara, Çöl; 1 tohum, 5 ft).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { MIDE_VERSION } from '../battle/mideSurum';
import { setVarsayilanIzgara } from '../map/maps';

afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('GLARGIN-MIDE: Glargin olmayan savaş aynı', () => {
  it('güncel sürüm en az MIDE_VERSION', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(MIDE_VERSION));
  for (const id of ['kale', 'magara', 'col']) {
    it(`${id}: yeni = eski`, () => {
      setVarsayilanIzgara(1);
      expect(signature(id, 1, MIDE_VERSION)).toBe(signature(id, 1, MIDE_VERSION - 1));
    }, 1_800_000);
  }
});
