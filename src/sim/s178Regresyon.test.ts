/**
 * Kural sürümü 178 (KONS-YENIDEN + ITME-DUVAR) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum. 177 altını `s178-altin.json` 178 öncesi ağaçtan
 * (`ba0afa1f`); yapay zekâ sürdürdüğü büyüyü yeniden yapmadığı için bu savaşlarda 178 = 177. 160–175 `s177Regresyon.test.ts` içinde.
 * 3 ft'in dört senaryosu: `$env:S178_TAM=1` (tek: `$env:S178_SENARYO="col"`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './s178-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { S178_VERSION } from '../battle/s178Surum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.S178_TAM === '1';
const TEK = process.env.S178_SENARYO;
const ALTIN = altin as Record<string, string>;
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('S178: 177 aynı', () => {
  it('altın eksiksiz, tek sabit güncel sürüm', () => {
    expect(Object.keys(ALTIN).length).toBe(2 * HEPSI.length);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(S178_VERSION);
  });
  for (const izgara of [1, 2] as const) for (const id of HEPSI.filter((x) => !TEK || x === TEK)) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 177 altınla, 178 = 177`, () => {
      setVarsayilanIzgara(izgara);
      for (const v of [177, S178_VERSION]) expect(signature(id, 1, v), `sürüm ${v}`).toBe(ALTIN[`${izgara}:${id}:177`]);
    }, 1_800_000);
  }
});
