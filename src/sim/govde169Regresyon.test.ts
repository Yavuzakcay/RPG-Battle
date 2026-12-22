/**
 * Görev MESAFE-GOVDE-3 (kural sürümü 169) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum. 166 altını `govde169-altin.json` 169 öncesi
 * ağaçtan (`1564d79d`), 160–164 `mesafe165-altin.json`'dan, 165 `mesafe166-altin.json`'dan (`<ızgara>:<senaryo>:<sürüm>`, ızgara
 * 1 = 5 ft v1, 2 = 3 ft v2). 5 ft'te 166 altınla ve 169 ile aynı; 3 ft'te 166 altınla aynı. Bütün sürümler (160–166) ve bütün 3 ft
 * senaryoları: `$env:GOVDE169_TAM=1` (tek senaryo: `$env:GOVDE169_SENARYO="col"`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin164 from './mesafe165-altin.json';
import altin165 from './mesafe166-altin.json';
import altin166 from './govde169-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { GOVDE169_VERSION } from '../battle/govde169Surum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.GOVDE169_TAM === '1';
const TEK = process.env.GOVDE169_SENARYO;
const ALTIN = { ...altin164, ...altin165, ...altin166 } as Record<string, string>;
const SURUMLER = TAM ? [160, 161, 162, 163, 164, 165, 166] : [166];
const HEPSI = ['col', 'kale', 'magara', 'orman'];
const SENARYOLAR = HEPSI.filter((x) => !TEK || x === TEK);
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('MESAFE-GOVDE-3: eski sürümler ve 5 ft aynı', () => {
  it('altın eksiksiz', () => expect(Object.keys(ALTIN).length).toBe(2 * HEPSI.length * 7));
  for (const id of SENARYOLAR) {
    it(`5 ft ${id}: ${SURUMLER.join(', ')} altınla, 169 = 166`, () => {
      for (const v of SURUMLER) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`1:${id}:${v}`]);
      expect(signature(id, 1, GOVDE169_VERSION)).toBe(ALTIN[`1:${id}:166`]);
    }, 900_000);
  }
  for (const id of TAM ? SENARYOLAR : ['orman']) {
    it(`3 ft ${id}: ${SURUMLER.join(', ')} altınla`, () => {
      setVarsayilanIzgara(2);
      for (const v of SURUMLER) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`2:${id}:${v}`]);
    }, 1_800_000);
  }
});
