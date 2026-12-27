/**
 * Kural sürümü 222 (BINEK-DENIZ-HAVA) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Bineksiz, düdüksüz
 * savaşta **222 = 221**. Hepsi: `$env:BINEK222_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { BINEK222_VERSION } from '../battle/binek222Surum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.BINEK222_TAM === '1';
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('BINEK-DENIZ-HAVA: bineksiz savaş aynı', () => {
  it('güncel sürüm en az BINEK222_VERSION', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(BINEK222_VERSION));
  for (const izgara of [1, 2] as const) for (const id of ['col', 'kale', 'magara', 'orman']) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: yeni = eski`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, BINEK222_VERSION)).toBe(signature(id, 1, BINEK222_VERSION - 1));
    }, 1_800_000);
  }
});
