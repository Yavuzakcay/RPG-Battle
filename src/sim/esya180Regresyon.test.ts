/**
 * Kural sürümü 180 (HARIS-ESYA) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum. 179 altını `esya180-altin.json` 180 öncesi ağaçtan
 * (`<ızgara>:<senaryo>:<sürüm>`, ızgara 1 = 5 ft v1, 2 = 3 ft v2). Bu partilerde Hırsız 13+ yok: 180 = 179. Eski sürümler:
 * `yoldas179Regresyon.test.ts`. Hepsi: `$env:ESYA180_TAM=1`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './esya180-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { ESYA180_VERSION } from '../battle/esya180Surum';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.ESYA180_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('HARIS-ESYA: 179 aynı, 180 = 179', () => {
  it('altın eksiksiz, güncel sürüm en az 180', () => {
    expect(Object.keys(altin)).toHaveLength(2 * HEPSI.length);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(ESYA180_VERSION);
  });
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}`, () => {
      setVarsayilanIzgara(izgara);
      const beklenen = (altin as Record<string, string>)[`${izgara}:${id}:179`];
      for (const v of [179, ESYA180_VERSION]) expect(signature(id, 1, v), `sürüm ${v}`).toBe(beklenen);
    }, 1_800_000);
  }
});
