/**
 * Kural sürümü 187 (HEDEF-SOR) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Kural yalnız Power Word
 * Stun, Kill, Heal, Prismatic Spray ve Reverse Gravity'yi değiştirir; bu senaryolarda geçmezler: **187 = 186** ve ikisi de 175
 * altınıyla aynı (`s177-altin.json`; `hazirla186Regresyon.test.ts` 186'yı aynı altına bağlar).
 * Hepsi: `$env:HEDEFSOR187_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './s177-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { HEDEF_SOR_VERSION } from '../battle/hedefSorSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.HEDEFSOR187_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('HEDEF-SOR: beş büyünün geçmediği savaş aynı', () => {
  it('güncel sürüm en az 187', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(HEDEF_SOR_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 187 = 186 altını`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, HEDEF_SOR_VERSION)).toBe((altin as Record<string, string>)[`${izgara}:${id}:175`]);
    }, 1_800_000);
  }
});
