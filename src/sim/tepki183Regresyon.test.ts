/**
 * Kural sürümü 183 (BAGISIK-TEPKI) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Kural yalnız büyü
 * seviyesine bağışık yaratığı değiştirir: bu senaryolarda **183 = 182** ve ikisi de 175 altınıyla aynı (`s177-altin.json`, 177 öncesi
 * ağaçtan; `cuggul181Regresyon.test.ts` 180 ve 181'i aynı altına bağlar). Hepsi: `$env:TEPKI183_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './s177-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { TEPKI183_VERSION } from '../battle/tepki183Surum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.TEPKI183_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('BAGISIK-TEPKI: bağışık yaratık bulunmayan savaş aynı', () => {
  it('güncel sürüm en az 183', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(TEPKI183_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 183 = 182 altını`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, TEPKI183_VERSION)).toBe((altin as Record<string, string>)[`${izgara}:${id}:175`]);
    }, 1_800_000);
  }
});
