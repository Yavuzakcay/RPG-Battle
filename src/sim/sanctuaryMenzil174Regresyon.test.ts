/**
 * Görev SANCTUARY-MENZIL (kural sürümü 174) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum. 172 ve 173 altını `sanctuaryMenzil174-altin.json`
 * 174 öncesi ağaçtan (`0e8167d3`), 160–171 önceki altınlardan (`<ızgara>:<senaryo>:<sürüm>`, ızgara 1 = 5 ft v1, 2 = 3 ft v2).
 * Bütün sürümler ve 3 ft senaryoları: `$env:SANCT174_TAM=1` (tek: `$env:SANCT174_SENARYO="col"`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin164 from './mesafe165-altin.json';
import altin165 from './mesafe166-altin.json';
import altin166 from './govde169-altin.json';
import altin170 from './nefesKip171-altin.json';
import altin171 from './donukHava173-altin.json';
import altin173 from './sanctuaryMenzil174-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { SANCTUARY_MENZIL_VERSION } from '../battle/sanctuaryMenzilSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.SANCT174_TAM === '1';
const TEK = process.env.SANCT174_SENARYO;
const ALTIN = { ...altin164, ...altin165, ...altin166, ...altin170, ...altin171, ...altin173 } as Record<string, string>;
const SURUMLER = TAM ? [160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173] : [173];
const HEPSI = ['col', 'kale', 'magara', 'orman'];
const SENARYOLAR = HEPSI.filter((x) => !TEK || x === TEK);
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('SANCTUARY-MENZIL: eski sürümler aynı', () => {
  it('altın eksiksiz, tek sabit güncel sürüm', () => {
    expect(Object.keys(ALTIN).length).toBe(2 * HEPSI.length * 14);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(SANCTUARY_MENZIL_VERSION);
  });
  for (const izgara of [1, 2] as const) for (const id of SENARYOLAR) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: ${SURUMLER.join(', ')} altınla`, () => {
      setVarsayilanIzgara(izgara);
      for (const v of SURUMLER) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`${izgara}:${id}:${v}`]);
    }, 1_800_000);
  }
});
