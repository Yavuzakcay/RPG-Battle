/**
 * Kural sürümü 202 (KUCUK-MOTOR 3) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Yeni
 * motor yolları yalnız dokunulan alt sınıfların 202 verisiyle çalışır: onları taşımayan partide **202 = 201**.
 * Hepsi: `$env:KUCUKMOTOR202_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { KUCUK_MOTOR3_VERSION } from '../battle/altSinifVeriSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.KUCUKMOTOR202_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('KUCUK-MOTOR 3: dokunulan alt sınıf yokken savaş aynı', () => {
  it('güncel sürüm en az 202', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(KUCUK_MOTOR3_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 202 = 201`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, KUCUK_MOTOR3_VERSION)).toBe(signature(id, 1, KUCUK_MOTOR3_VERSION - 1));
    }, 1_800_000);
  }
});
