/**
 * Kural sürümü 203 (METIN-DUZELT PR C) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Yalnız iki ejderha
 * nefesinin sütun kipi, Magic Resistance ile Legendary Resistance'ı birlikte taşıyanların sırası ve Yankı Adımı Çizmeleri değişti:
 * onları taşımayan savaşta **203 = 202**.
 * Hepsi: `$env:METIN203_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { METIN_DUZELT3_VERSION } from '../battle/metinDuzelt3Surum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.METIN203_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('METIN-DUZELT PR C: değişen güç yokken savaş aynı', () => {
  it('güncel sürüm en az 203', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(METIN_DUZELT3_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 203 = 202`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, METIN_DUZELT3_VERSION)).toBe(signature(id, 1, METIN_DUZELT3_VERSION - 1));
    }, 1_800_000);
  }
});
