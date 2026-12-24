/**
 * Görev CUGGUL-KAYIT (kural sürümü 177) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Kural yalnız
 * `ozel.yeni.savunur` verili yaratığı değiştirir: bu senaryolarda **177 = 176 = 174** (altın `tarafKilidi175-altin.json`; 176 = 174
 * `yzDuvarZaman176Regresyon.test.ts`). Tek senaryo: `$env:CUGGUL_SENARYO="col"`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './tarafKilidi175-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { CUGGUL_VERSION } from '../battle/cuggulSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TEK = process.env.CUGGUL_SENARYO;
const ALTIN = altin as Record<string, string>;
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('CUGGUL-KAYIT: Cuggul bulunmayan savaş aynı', () => {
  it('altın eksiksiz', () => expect(Object.keys(ALTIN).length).toBe(2 * HEPSI.length));
  for (const izgara of [1, 2] as const) for (const id of HEPSI.filter((x) => !TEK || x === TEK)) {
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 174 altınla, 177 = 174`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, CUGGUL_VERSION)).toBe(ALTIN[`${izgara}:${id}:174`]);
    }, 1_800_000);
  }
});
