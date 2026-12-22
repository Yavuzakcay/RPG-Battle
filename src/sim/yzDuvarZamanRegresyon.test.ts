/**
 * Görev YZ-DUVAR-ZAMAN (kural sürümü 172) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Kural yalnız boss
 * profilli kâğıt düşmanı değiştirir: bu senaryolarda **172 = 170**. 170 altını `yzDuvarZaman-altin.json` 172 öncesi ağaçtan
 * (`kara-malek-2`); 160–169 önceki altınlardan. Varsayılan 170 ve 172; bütün sürümler `$env:YZDUVAR_TAM=1`
 * (tek senaryo: `$env:YZDUVAR_SENARYO="col"`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin164 from './mesafe165-altin.json';
import altin165 from './mesafe166-altin.json';
import altin166 from './govde169-altin.json';
import altin169 from './yzBagisik-altin.json';
import altin170 from './yzDuvarZaman-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.YZDUVAR_TAM === '1';
const TEK = process.env.YZDUVAR_SENARYO;
const ALTIN = { ...altin164, ...altin165, ...altin166, ...altin169, ...altin170 } as Record<string, string>;
const SURUMLER = TAM ? [160, 161, 162, 163, 164, 165, 166, 169, 170] : [170];
const HEPSI = ['col', 'kale', 'magara', 'orman'];
const SENARYOLAR = HEPSI.filter((x) => !TEK || x === TEK);
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('YZ-DUVAR-ZAMAN: parti ve sıradan düşman aynı', () => {
  it('altın eksiksiz', () => expect(Object.keys(ALTIN).length).toBe(2 * HEPSI.length * 9));
  for (const izgara of [1, 2] as const) for (const id of SENARYOLAR) {
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 172 = 170${TAM ? ', eski sürümler altınla' : ''}`, () => {
      setVarsayilanIzgara(izgara);
      for (const v of SURUMLER) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`${izgara}:${id}:${v}`]);
      expect(signature(id, 1, 172), 'sürüm 172').toBe(ALTIN[`${izgara}:${id}:170`]);
    }, 1_800_000);
  }
});
