/**
 * Kural sürümü 214 (YOLDAS-DUDUK) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Yoldaş yalnız düdükle
 * çağrılır: düdüksüz savaşta **214 = 213**. Hepsi: `$env:DUDUK_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { DUDUK_VERSION } from '../battle/dudukSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.DUDUK_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('YOLDAS-DUDUK: yoldaşsız savaş aynı', () => {
  it('güncel sürüm en az DUDUK_VERSION', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(DUDUK_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: yeni = eski`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, DUDUK_VERSION)).toBe(signature(id, 1, DUDUK_VERSION - 1));
    }, 1_800_000);
  }
});
