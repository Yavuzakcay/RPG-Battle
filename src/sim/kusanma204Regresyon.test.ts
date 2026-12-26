/**
 * Görev KUSANMA (kural sürümü 204) regresyonu: büyülü silahı, zırhı ve kalkanı olmayan savaşta **204 = 203**; büyülü silahlı partide
 * (`boss-hedef-buyulu`) 203'ün savaşı eski kuralla aynen kurulur. Hepsi: `$env:KUSANMA204_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { combatantFromSheet, setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { KUSANMA_VERSION } from '../battle/kusanmaSurum';
import { setVarsayilanIzgara } from '../map/maps';
import { partyAt } from './balance';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.KUSANMA204_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('KUSANMA: büyülü silah, zırh ve kalkan yokken savaş aynı', () => {
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 204 = 203`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, KUSANMA_VERSION)).toBe(signature(id, 1, KUSANMA_VERSION - 1));
    }, 1_800_000);
  }
  it('büyülü eşyalı parti 203\'te eski kuralla: bonus taban silahın satırında, büyülü silahın ayrı satırı yok', () => {
    for (const s of partyAt(9, 'boss-hedef-buyulu')) {
      setDefaultRuleVersion(KUSANMA_VERSION - 1);
      expect(combatantFromSheet(s, { id: 'a', ownerId: 'a' }).weaponOptions.some((o) => o.weaponId?.includes('#')), s.name).toBe(false);
    }
  });
});
