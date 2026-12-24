/**
 * Kural sürümü 177 (SANCTUARY-HASARLI + OZGUR-UYE) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum. 175 altını `s177-altin.json` 177 öncesi
 * ağaçtan, 160–174 önceki altınlardan (`<ızgara>:<senaryo>:<sürüm>`, ızgara 1 = 5 ft v1, 2 = 3 ft v2).
 * Bütün sürümler ve 3 ft senaryoları: `$env:S177_TAM=1` (tek: `$env:S177_SENARYO="col"`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin164 from './mesafe165-altin.json';
import altin165 from './mesafe166-altin.json';
import altin166 from './govde169-altin.json';
import altin170 from './nefesKip171-altin.json';
import altin171 from './donukHava173-altin.json';
import altin173 from './sanctuaryMenzil174-altin.json';
import altin174 from './tarafKilidi175-altin.json';
import altin175 from './s177-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { S177_VERSION } from '../battle/s177Surum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.S177_TAM === '1';
const TEK = process.env.S177_SENARYO;
const ALTIN = { ...altin164, ...altin165, ...altin166, ...altin170, ...altin171, ...altin173, ...altin174, ...altin175 } as Record<string, string>;
const SURUMLER = TAM ? [160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175] : [175];
const HEPSI = ['col', 'kale', 'magara', 'orman'];
const SENARYOLAR = HEPSI.filter((x) => !TEK || x === TEK);
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('S177: eski sürümler aynı', () => {
  it('altın eksiksiz, tek sabit güncel sürüm', () => {
    expect(Object.keys(ALTIN).length).toBe(2 * HEPSI.length * 16);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(S177_VERSION);
  });
  for (const izgara of [1, 2] as const) for (const id of SENARYOLAR) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: ${SURUMLER.join(', ')} altınla`, () => {
      setVarsayilanIzgara(izgara);
      for (const v of SURUMLER) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`${izgara}:${id}:${v}`]);
    }, 1_800_000);
  }
});
