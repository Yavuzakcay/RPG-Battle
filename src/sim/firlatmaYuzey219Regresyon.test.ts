/** Kural sürümü 219 (FIRLATMA-YUZEY) regresyonu: bu iki silah yokken **219 = 218** (1 tohum; 5 ft Çöl, 3 ft Orman). */
import { afterEach, expect, it } from 'vitest';
import { setDefaultRuleVersion } from '../battle/create';
import { FIRLATMA_YUZEY_VERSION } from '../battle/firlatmaYuzeySurum';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { setVarsayilanIzgara } from '../map/maps';
import { signature } from './mc3EskiYeni';

afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });
for (const [izgara, id] of [[1, 'col'], [2, 'orman']] as const) {
  it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 219 = 218`, () => {
    setVarsayilanIzgara(izgara);
    expect(signature(id, 1, FIRLATMA_YUZEY_VERSION)).toBe(signature(id, 1, FIRLATMA_YUZEY_VERSION - 1));
  }, 600_000);
}
