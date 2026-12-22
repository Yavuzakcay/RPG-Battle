/**
 * Görev MESAFE-GOVDE-3FT (kural sürümü 165) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum. Altın `mesafe165-altin.json` 165 öncesi
 * ağaçtan (`98ec4246`; `<ızgara>:<senaryo>:<sürüm>`, ızgara 1 = 5 ft v1, 2 = 3 ft v2). 5 ft'te 164 altınla ve 165 ile aynı; 3 ft'te
 * 164 altınla aynı. Bütün sürümler (160–164) ve bütün 3 ft senaryoları: `$env:MESAFE165_TAM=1`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './mesafe165-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { MESAFE165_VERSION } from '../battle/mesafe165';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.MESAFE165_TAM === '1';
const ALTIN = altin as Record<string, string>;
const SURUMLER = TAM ? [160, 161, 162, 163, 164] : [164];
const SENARYOLAR = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('MESAFE-GOVDE-3FT: eski sürümler ve 5 ft aynı', () => {
  it('altın eksiksiz', () => expect(Object.keys(ALTIN).length).toBe(2 * SENARYOLAR.length * 5));
  for (const id of SENARYOLAR) {
    it(`5 ft ${id}: ${SURUMLER.join(', ')} altınla, 165 = 164`, () => {
      for (const v of SURUMLER) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`1:${id}:${v}`]);
      expect(signature(id, 1, MESAFE165_VERSION)).toBe(ALTIN[`1:${id}:164`]);
    }, 600_000);
  }
  for (const id of TAM ? SENARYOLAR : ['orman']) {
    it(`3 ft ${id}: ${SURUMLER.join(', ')} altınla`, () => {
      setVarsayilanIzgara(2);
      for (const v of SURUMLER) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`2:${id}:${v}`]);
    }, 900_000);
  }
});
