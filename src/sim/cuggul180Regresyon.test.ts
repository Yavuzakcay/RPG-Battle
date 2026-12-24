/**
 * Görev CUGGUL-KAYIT (kural sürümü 180) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Kural yalnız
 * `ozel.yeni.savunur` verili yaratığı değiştirir: bu senaryolarda **180 = 179** ve ikisi de 175 altınıyla aynı (`s177-altin.json`,
 * 177 öncesi ağaçtan). Tek senaryo: `$env:CUGGUL_SENARYO="col"`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './s177-altin.json';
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
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 180 = 179 = 175 altını`, () => {
      setVarsayilanIzgara(izgara);
      for (const v of [CUGGUL_VERSION - 1, CUGGUL_VERSION]) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`${izgara}:${id}:175`]);
    }, 1_800_000);
  }
});
