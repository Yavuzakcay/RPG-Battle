/**
 * Görev MESAFE-GOVDE-2 (kural sürümü 166) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum. 165 altını `mesafe166-altin.json` 166 öncesi
 * ağaçtan (`61d4cc5b`), 160–164 altını `mesafe165-altin.json`'dan (`<ızgara>:<senaryo>:<sürüm>`, ızgara 1 = 5 ft v1, 2 = 3 ft v2).
 * 5 ft'te 165 altınla ve 166 ile aynı; 3 ft'te 165 altınla aynı. Bütün sürümler (160–165) ve bütün 3 ft senaryoları: `$env:MESAFE166_TAM=1`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin164 from './mesafe165-altin.json';
import altin165 from './mesafe166-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { MESAFE166_VERSION } from '../battle/mesafe166';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.MESAFE166_TAM === '1';
const ALTIN = { ...altin164, ...altin165 } as Record<string, string>;
const SURUMLER = TAM ? [160, 161, 162, 163, 164, 165] : [165];
const SENARYOLAR = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('MESAFE-GOVDE-2: eski sürümler ve 5 ft aynı', () => {
  it('altın eksiksiz', () => expect(Object.keys(ALTIN).length).toBe(2 * SENARYOLAR.length * 6));
  for (const id of SENARYOLAR) {
    it(`5 ft ${id}: ${SURUMLER.join(', ')} altınla, 166 = 165`, () => {
      for (const v of SURUMLER) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`1:${id}:${v}`]);
      expect(signature(id, 1, MESAFE166_VERSION)).toBe(ALTIN[`1:${id}:165`]);
    }, 600_000);
  }
  for (const id of TAM ? SENARYOLAR : ['orman']) {
    it(`3 ft ${id}: ${SURUMLER.join(', ')} altınla`, () => {
      setVarsayilanIzgara(2);
      for (const v of SURUMLER) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`2:${id}:${v}`]);
    }, 900_000);
  }
});
