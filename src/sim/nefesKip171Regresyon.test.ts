/**
 * Görev NEFES-IKI-KIP (kural sürümü 171) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum. 167–170 altını `nefesKip171-altin.json` 171 öncesi
 * ağaçtan (167–169 `4cc95656`, 170 `5b5739f0`; 167 ve 168 ayrılmış sürümler), 160–166 `mesafe165-altin.json`, `mesafe166-altin.json` ve
 * `govde169-altin.json`'dan (`<ızgara>:<senaryo>:<sürüm>`, ızgara 1 = 5 ft v1, 2 = 3 ft v2). Kip alanı olmayan yaratıklarda 171 = 170.
 * Bütün sürümler (160–170) ve bütün 3 ft senaryoları: `$env:NEFES171_TAM=1` (tek senaryo: `$env:NEFES171_SENARYO="col"`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin164 from './mesafe165-altin.json';
import altin165 from './mesafe166-altin.json';
import altin166 from './govde169-altin.json';
import altin170 from './nefesKip171-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { NEFES_KIP_VERSION } from '../battle/nefesKipSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.NEFES171_TAM === '1';
const TEK = process.env.NEFES171_SENARYO;
const ALTIN = { ...altin164, ...altin165, ...altin166, ...altin170 } as Record<string, string>;
const SURUMLER = TAM ? [160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170] : [169];
const HEPSI = ['col', 'kale', 'magara', 'orman'];
const SENARYOLAR = HEPSI.filter((x) => !TEK || x === TEK);
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('NEFES-IKI-KIP: eski sürümler aynı', () => {
  it('altın eksiksiz', () => expect(Object.keys(ALTIN).length).toBe(2 * HEPSI.length * 11));
  for (const id of SENARYOLAR) {
    it(`5 ft ${id}: ${SURUMLER.join(', ')} altınla, 171 = 170`, () => {
      for (const v of SURUMLER) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`1:${id}:${v}`]);
      expect(signature(id, 1, NEFES_KIP_VERSION)).toBe(ALTIN[`1:${id}:170`]);
    }, 1_800_000);
  }
  for (const id of TAM ? SENARYOLAR : ['orman']) {
    it(`3 ft ${id}: ${SURUMLER.join(', ')} altınla`, () => {
      setVarsayilanIzgara(2);
      for (const v of SURUMLER) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`2:${id}:${v}`]);
    }, 1_800_000);
  }
});
