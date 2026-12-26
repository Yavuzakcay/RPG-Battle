/**
 * Kural sürümü 213 (METIN-SON) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Yalnız büyü saldırısında
 * ikinci tepki ve yuva geri veren sınıf özellikleri değişti: bunlar yokken **213 = 212**.
 * Hepsi: `$env:METINSON_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { METIN_SON_VERSION } from '../battle/metinSonSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.METINSON_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('METIN-SON: bu ikisi yokken savaş aynı', () => {
  it('güncel sürüm en az METIN_SON_VERSION', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(METIN_SON_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: yeni = eski`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, METIN_SON_VERSION)).toBe(signature(id, 1, METIN_SON_VERSION - 1));
    }, 1_800_000);
  }
});
