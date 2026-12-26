/**
 * Kural sürümü 216 (ALT-SINIF-ESYA) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Kılıç Şarkısı ve Keskinlik
 * yetkinliği, yeni silah aileleri ve Katlanır Kalkan yoksa **216 = 215**. Hepsi: `$env:SILAH216_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { SILAH_EGITIMI_VERSION } from '../battle/silahEgitimiSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.SILAH216_TAM === '1';
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('ALT-SINIF-ESYA: dokunulmayan savaş aynı', () => {
  it('güncel sürüm en az SILAH_EGITIMI_VERSION', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(SILAH_EGITIMI_VERSION));
  for (const izgara of [1, 2] as const) for (const id of ['col', 'kale', 'magara', 'orman']) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: yeni = eski`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, SILAH_EGITIMI_VERSION)).toBe(signature(id, 1, SILAH_EGITIMI_VERSION - 1));
    }, 1_800_000);
  }
});
