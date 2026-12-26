/**
 * Kural sürümü 207 (CANAVAR-ESYA PR 2) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Yalnız büyü
 * yuvası geri veren eşya değişti (savaşçıda `yuvaTam`): böyle eşyası olmayan savaşta **207 = 206**.
 * Hepsi: `$env:YUVA207_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { YUVA_IADE_VERSION } from '../battle/yuvaIadeSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.YUVA207_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('CANAVAR-ESYA PR 2: yuva geri veren eşya yokken savaş aynı', () => {
  it('güncel sürüm en az 207', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(YUVA_IADE_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 207 = 206`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, YUVA_IADE_VERSION)).toBe(signature(id, 1, YUVA_IADE_VERSION - 1));
    }, 1_800_000);
  }
});
