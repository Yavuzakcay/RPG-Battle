/** Kural sürümü 222 (YAKIN-KARSILIK) regresyonu: bu eşyalar ve alt sınıflar yokken **222 = 221** (1 tohum; 5 ft Çöl, 3 ft Orman). */
import { afterEach, expect, it } from 'vitest';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { YAKIN_KARSILIK_VERSION } from '../battle/yakinKarsilikSurum';
import { setVarsayilanIzgara } from '../map/maps';
import { signature } from './mc3EskiYeni';

afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });
for (const [izgara, id] of [[1, 'col'], [2, 'orman']] as const) {
  it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 222 = 221`, () => {
    setVarsayilanIzgara(izgara);
    expect(signature(id, 1, YAKIN_KARSILIK_VERSION)).toBe(signature(id, 1, YAKIN_KARSILIK_VERSION - 1));
  }, 600_000);
}
