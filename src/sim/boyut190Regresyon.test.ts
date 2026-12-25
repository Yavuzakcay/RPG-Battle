/**
 * Kural sürümü 190 (BOYUT-GERCEK-2) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Bu senaryolarda kimse iksirle,
 * paket gücüyle ya da kılıkla büyümez: **190 = 189** ve ikisi de 175 altınıyla aynı (`s177-altin.json`; `boyut189Regresyon.test.ts` 189'u aynı
 * altına bağlar). Hepsi: `$env:BOYUT190_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './s177-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { BOYUT2_VERSION } from '../battle/boyutSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.BOYUT190_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('BOYUT-GERCEK-2: kimsenin boyutu değişmeyen savaş aynı', () => {
  it('güncel sürüm en az 190', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(BOYUT2_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 190 = 189 altını`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, BOYUT2_VERSION)).toBe((altin as Record<string, string>)[`${izgara}:${id}:175`]);
    }, 1_800_000);
  }
});
