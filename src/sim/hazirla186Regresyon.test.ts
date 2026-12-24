/**
 * Kural sürümü 186 (HAZIRLA-HEDEF) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Kural yalnız
 * Hazırla ile tutulan büyüyü (yapay zekâ kullanmaz) ve büyü seviyesine bağışık yaratığı değiştirir: bu senaryolarda **186 = 185**
 * ve ikisi de 175 altınıyla aynı (`s177-altin.json`; `tepki184Regresyon.test.ts` 184'ü aynı altına bağlar).
 * Hepsi: `$env:HAZIRLA186_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './s177-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { HAZIRLA186_VERSION } from '../battle/hazirla186Surum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.HAZIRLA186_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('HAZIRLA-HEDEF: büyü tutulmayan savaş aynı', () => {
  it('güncel sürüm en az 186', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(HAZIRLA186_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 186 = 185 altını`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, HAZIRLA186_VERSION)).toBe((altin as Record<string, string>)[`${izgara}:${id}:175`]);
    }, 1_800_000);
  }
});
