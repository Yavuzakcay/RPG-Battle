/**
 * Kural sürümü 224 (BIYOM-BINEK) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Lav canlısı ve biyoma
 * alışık yaratık olmayan savaşta **224 = 223**. Hepsi: `$env:BIYOM224_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { BIYOM224_VERSION } from '../battle/biyom224Surum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.BIYOM224_TAM === '1';
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('BIYOM-BINEK: lav canlısı ve alışık yaratık olmayan savaş aynı', () => {
  it('güncel sürüm en az BIYOM224_VERSION', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(BIYOM224_VERSION));
  for (const izgara of [1, 2] as const) for (const id of ['col', 'kale', 'magara', 'orman']) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: yeni = eski`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, BIYOM224_VERSION)).toBe(signature(id, 1, BIYOM224_VERSION - 1));
    }, 1_800_000);
  }
});
