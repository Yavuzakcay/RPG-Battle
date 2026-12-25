/**
 * Kural sürümü 189 (BOYUT-GERCEK) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Bu senaryolarda kimse Large Form
 * ya da Enlarge/Reduce kullanmaz: **189 = 188** ve ikisi de 175 altınıyla aynı (`s177-altin.json`; `siperGizlen188Regresyon.test.ts` 188'i aynı
 * altına bağlar). Hepsi: `$env:BOYUT189_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './s177-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { BOYUT_VERSION } from '../battle/boyutSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.BOYUT189_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('BOYUT-GERCEK: kimsenin boyutu değişmeyen savaş aynı', () => {
  it('güncel sürüm en az 189', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(BOYUT_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 189 = 188 altını`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, BOYUT_VERSION)).toBe((altin as Record<string, string>)[`${izgara}:${id}:175`]);
    }, 1_800_000);
  }
});
