/**
 * Kural sürümü 227 (BICIM-KALAN) regresyonu: biçim değiştirmeyen savaşta
 * **227 = 226** (Kale, Mağara; 1 tohum, 5 ft). 3 ft'te de: `$env:BICIM227_TAM=1`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { BICIM227_VERSION } from '../battle/bicim227Surum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.BICIM227_TAM === '1';
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('BICIM-KALAN: biçim değiştirmeyen savaş aynı', () => {
  it('güncel sürüm en az BICIM227_VERSION', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(BICIM227_VERSION));
  for (const izgara of TAM ? ([1, 2] as const) : ([1] as const)) for (const id of ['kale', 'magara']) {
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: yeni = eski`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, BICIM227_VERSION)).toBe(signature(id, 1, BICIM227_VERSION - 1));
    }, 1_800_000);
  }
});
