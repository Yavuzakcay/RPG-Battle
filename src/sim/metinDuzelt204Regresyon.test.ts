/**
 * Kural sürümü 204 (METIN-DUZELT PR D) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Yalnız Ray of
 * Sickness ve katalog eşyalarının güçleri değişti (suda yürüten SRD eşyası da derin suda yürür): onları taşımayan savaşta **204 = 203**.
 * Hepsi: `$env:METIN204_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { METIN_DUZELT4_VERSION } from '../battle/metinDuzelt4Surum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.METIN204_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('METIN-DUZELT PR D: değişen güç yokken savaş aynı', () => {
  it('güncel sürüm en az 204', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(METIN_DUZELT4_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 204 = 203`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, METIN_DUZELT4_VERSION)).toBe(signature(id, 1, METIN_DUZELT4_VERSION - 1));
    }, 1_800_000);
  }
});
