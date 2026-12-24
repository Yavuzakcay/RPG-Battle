/**
 * Kural sürümü 184 (BAGISIK-TEPKI-2) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Kural yalnız büyü
 * seviyesine bağışık yaratığı değiştirir: bu senaryolarda **184 = 183** ve ikisi de 175 altınıyla aynı (`s177-altin.json`, 177 öncesi
 * ağaçtan; `cuggul181Regresyon.test.ts` 180 ve 181'i, `tepki183Regresyon.test.ts` 183'ü aynı altına bağlar). Hepsi: `$env:TEPKI184_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './s177-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { TEPKI184_VERSION } from '../battle/tepki184Surum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.TEPKI184_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('BAGISIK-TEPKI-2: bağışık yaratık bulunmayan savaş aynı', () => {
  it('güncel sürüm en az 184', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(TEPKI184_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 184 = 183 altını`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, TEPKI184_VERSION)).toBe((altin as Record<string, string>)[`${izgara}:${id}:175`]);
    }, 1_800_000);
  }
});
