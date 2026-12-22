/**
 * Görev YZ-BAGISIKLIK (kural sürümü 170) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. 169 altını
 * `yzBagisik-altin.json` 170 öncesi ağaçtan (`16a8d460`), 160–166 önceki altınlardan (`<ızgara>:<senaryo>:<sürüm>`). Varsayılan
 * yalnız 169; bütün sürümler `$env:YZBAGISIK_TAM=1` (tek senaryo: `$env:YZBAGISIK_SENARYO="col"`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin164 from './mesafe165-altin.json';
import altin165 from './mesafe166-altin.json';
import altin166 from './govde169-altin.json';
import altin169 from './yzBagisik-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.YZBAGISIK_TAM === '1';
const TEK = process.env.YZBAGISIK_SENARYO;
const ALTIN = { ...altin164, ...altin165, ...altin166, ...altin169 } as Record<string, string>;
const SURUMLER = TAM ? [160, 161, 162, 163, 164, 165, 166, 169] : [169];
const HEPSI = ['col', 'kale', 'magara', 'orman'];
const SENARYOLAR = HEPSI.filter((x) => !TEK || x === TEK);
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('YZ-BAGISIKLIK: 169 ve altı aynı', () => {
  it('altın eksiksiz', () => expect(Object.keys(ALTIN).length).toBe(2 * HEPSI.length * 8));
  for (const izgara of [1, 2] as const) for (const id of SENARYOLAR) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: ${SURUMLER.join(', ')} altınla`, () => {
      setVarsayilanIzgara(izgara);
      for (const v of SURUMLER) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`${izgara}:${id}:${v}`]);
    }, 1_800_000);
  }
});
