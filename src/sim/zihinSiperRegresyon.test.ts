/**
 * UNUTULANLAR-1 PR 3 (`ZIHIN_SIPER_VERSION`, Anka Ateşi Meşalesi) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ızgara. Yalnız
 * `mindWardFt` taşıyan eşya, Zihin Bükücü ve ele geçirme varken fark eder: taşımayan savaşta **yeni sürüm = önceki sürüm**.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { ZIHIN_SIPER_VERSION } from '../battle/zihinSiperSurum';
import { setVarsayilanIzgara } from '../map/maps';

afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('Anka Ateşi Meşalesi: meşale yokken savaş aynı', () => {
  for (const id of ['col', 'kale', 'magara', 'orman']) it(`5 ft ${id}: yeni = önceki`, () => {
    setVarsayilanIzgara(1);
    expect(signature(id, 1, ZIHIN_SIPER_VERSION)).toBe(signature(id, 1, ZIHIN_SIPER_VERSION - 1));
  }, 1_800_000);
});
