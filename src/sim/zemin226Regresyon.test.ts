/**
 * Kural sürümü 226 (ZEMIN-SRD-2) regresyonu: küçük eşyanın yanından Large geçmeyen, dik rampası, yağmuru ve kum fırtınası olmayan savaşta
 * **226 = 225** (Kale, Mağara; 1 tohum, 5 ft). 3 ft'te de: `$env:ZEMIN226_TAM=1`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { ZEMIN226_VERSION } from '../battle/zemin226Surum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.ZEMIN226_TAM === '1';
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('ZEMIN-SRD-2: değişen kuralı olmayan savaş aynı', () => {
  it('güncel sürüm en az ZEMIN226_VERSION', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(ZEMIN226_VERSION));
  for (const izgara of TAM ? ([1, 2] as const) : ([1] as const)) for (const id of ['kale', 'magara']) {
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: yeni = eski`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, ZEMIN226_VERSION)).toBe(signature(id, 1, ZEMIN226_VERSION - 1));
    }, 1_800_000);
  }
});
