/**
 * Kural sürümü 227 (UC-ALT-SINIF) regresyonu: partide Dans Koleji, Binbir Suret ya da Glargin yoksa **227 = 226**
 * (Kale, Mağara; 1 tohum, 5 ft). 3 ft'te de: `$env:UC227_TAM=1`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { UC_VERSION } from '../battle/ucAltSinifSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.UC227_TAM === '1';
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('UC-ALT-SINIF: üç yeni alt sınıf olmayan savaş aynı', () => {
  it('güncel sürüm en az UC_VERSION', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(UC_VERSION));
  for (const izgara of TAM ? ([1, 2] as const) : ([1] as const)) for (const id of ['kale', 'magara']) {
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: yeni = eski`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, UC_VERSION)).toBe(signature(id, 1, UC_VERSION - 1));
    }, 1_800_000);
  }
});
