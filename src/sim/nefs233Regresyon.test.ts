/**
 * Kural sürümü 233 (EMMARE-KAMILE) regresyonu: iki varlık olmayan savaşta **233 = 232** (Kale, Mağara; 1 tohum, 5 ft).
 * 3 ft'te de: `$env:NEFS233_TAM=1`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { NEFS_VERSION } from '../battle/nefsSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.NEFS233_TAM === '1';
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('EMMARE-KAMILE: varlıksız savaş aynı', () => {
  it('güncel sürüm en az NEFS_VERSION', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(NEFS_VERSION));
  for (const izgara of TAM ? ([1, 2] as const) : ([1] as const)) for (const id of ['kale', 'magara']) {
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: yeni = eski`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, NEFS_VERSION)).toBe(signature(id, 1, NEFS_VERSION - 1));
    }, 1_800_000);
  }
});
