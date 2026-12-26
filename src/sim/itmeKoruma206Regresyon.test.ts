/**
 * Kural sürümü 206 (METIN-DUZELT PR E) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Yalnız itilme
 * koruması olan yaratığa yapılan Shove, sürükleme ve Telekinesis değişti: koruması olmayan savaşta **206 = 205**.
 * Hepsi: `$env:ITME206_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { ITME_KORUMA_VERSION } from '../battle/itmeKorumaSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.ITME206_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('METIN-DUZELT PR E: değişen güç yokken savaş aynı', () => {
  it('güncel sürüm en az 206', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(ITME_KORUMA_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 206 = 205`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, ITME_KORUMA_VERSION)).toBe(signature(id, 1, ITME_KORUMA_VERSION - 1));
    }, 1_800_000);
  }
});
