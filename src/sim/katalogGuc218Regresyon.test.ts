/**
 * Kural sürümü 218 (KATALOG-GUC) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Yalnız katalog
 * eşyalarının güçleri değişti: bu eşyalar yokken **218 = 217**.
 * Hepsi: `$env:KATALOG218_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { KATALOG_GUC_VERSION } from '../battle/katalogGucSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.KATALOG218_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('KATALOG-GUC: değişen güç yokken savaş aynı', () => {
  it('güncel sürüm en az 218', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(KATALOG_GUC_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 218 = 217`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, KATALOG_GUC_VERSION)).toBe(signature(id, 1, KATALOG_GUC_VERSION - 1));
    }, 1_800_000);
  }
});
