/**
 * Kural sürümü 179 (YOLDAS-SAVAS) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum: 178 altını 179 öncesi ağaçtan (`95d2b52e`) (`<ızgara>:<senaryo>:178`,
 * ızgara 1 = 5 ft v1, 2 = 3 ft v2); yoldaşsız savaşta 179 = 178. 3 ft'in tamamı: `$env:YOLDAS179_TAM=1`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './yoldas179-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { YOLDAS_VERSION } from '../battle/yoldasSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('YOLDAS179 regresyonu', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(YOLDAS_VERSION));
  for (const izgara of [1, 2] as const) for (const id of ['col', 'kale', 'magara', 'orman']) {
    if (process.env.YOLDAS179_TAM !== '1' && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 178 altınla, 179 aynı`, () => {
      setVarsayilanIzgara(izgara);
      for (const v of [178, YOLDAS_VERSION]) expect(signature(id, 1, v), `sürüm ${v}`).toBe((altin as Record<string, string>)[`${izgara}:${id}:178`]);
    }, 1_800_000);
  }
});
