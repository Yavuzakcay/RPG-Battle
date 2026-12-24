/**
 * Kural sürümü 178 (YOLDAS-SAVAS) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum: 177 altını 178 öncesi ağaçtan (`<ızgara>:<senaryo>:177`,
 * ızgara 1 = 5 ft v1, 2 = 3 ft v2); yoldaşsız savaşta 178 = 177. 3 ft'in tamamı: `$env:YOLDAS178_TAM=1`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './yoldas178-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { YOLDAS_VERSION } from '../battle/yoldasSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('YOLDAS178 regresyonu', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(YOLDAS_VERSION));
  for (const izgara of [1, 2] as const) for (const id of ['col', 'kale', 'magara', 'orman']) {
    if (process.env.YOLDAS178_TAM !== '1' && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 177 altınla, 178 aynı`, () => {
      setVarsayilanIzgara(izgara);
      for (const v of [177, YOLDAS_VERSION]) expect(signature(id, 1, v), `sürüm ${v}`).toBe((altin as Record<string, string>)[`${izgara}:${id}:177`]);
    }, 1_800_000);
  }
});
