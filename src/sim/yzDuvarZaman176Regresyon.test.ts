/**
 * Görev YZ-DUVAR-ZAMAN (kural sürümü 176) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Kural yalnız boss
 * profilli kâğıt düşmanı değiştirir: bu senaryolarda **176 = 174**. 174 altını `tarafKilidi175-altin.json`; 176 öncesi ağaçta da ölçüldü
 * (`05e6126a`); 160–173 `tarafKilidi175Regresyon.test.ts` içinde. Tek senaryo: `$env:YZDUVAR_SENARYO="col"`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './tarafKilidi175-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { YZ_DUVAR_VERSION } from '../battle/yzDuvarZamanSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TEK = process.env.YZDUVAR_SENARYO;
const ALTIN = altin as Record<string, string>;
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('YZ-DUVAR-ZAMAN: parti ve sıradan düşman aynı', () => {
  it('altın eksiksiz', () => expect(Object.keys(ALTIN).length).toBe(2 * HEPSI.length));
  for (const izgara of [1, 2] as const) for (const id of HEPSI.filter((x) => !TEK || x === TEK)) {
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 174 altınla, 176 = 174`, () => {
      setVarsayilanIzgara(izgara);
      for (const v of [174, YZ_DUVAR_VERSION]) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`${izgara}:${id}:174`]);
    }, 1_800_000);
  }
});
