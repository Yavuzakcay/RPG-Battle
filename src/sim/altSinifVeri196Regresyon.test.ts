/**
 * Kural sürümü 196 (ALT-SINIF-VERI-1 PR 2) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Yalnız
 * dokunulan alt sınıfların paket verisi değişti: onları taşımayan partide **196 = 195**.
 * Hepsi: `$env:ALTSINIF196_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { ALT_SINIF_VERI2_VERSION } from '../battle/altSinifVeriSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.ALTSINIF196_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('ALT-SINIF-VERI-1: dokunulan alt sınıf yokken savaş aynı', () => {
  it('güncel sürüm en az 196', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(ALT_SINIF_VERI2_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 196 = 195`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, ALT_SINIF_VERI2_VERSION)).toBe(signature(id, 1, ALT_SINIF_VERI2_VERSION - 1));
    }, 1_800_000);
  }
});
