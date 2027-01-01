/**
 * Kural sürümü 232 (KOZMIK-BESLI) regresyonu: beş boss olmayan savaşta **232 = 231** (Kale, Mağara; 1 tohum, 5 ft).
 * 3 ft'te de: `$env:KOZMIK232_TAM=1`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { KOZMIK5_VERSION } from '../battle/kozmik5Surum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.KOZMIK232_TAM === '1';
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('KOZMIK-BESLI: bosssuz savaş aynı', () => {
  it('güncel sürüm en az KOZMIK5_VERSION', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(KOZMIK5_VERSION));
  for (const izgara of TAM ? ([1, 2] as const) : ([1] as const)) for (const id of ['kale', 'magara']) {
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: yeni = eski`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, KOZMIK5_VERSION)).toBe(signature(id, 1, KOZMIK5_VERSION - 1));
    }, 1_800_000);
  }
});
