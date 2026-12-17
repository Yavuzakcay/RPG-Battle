/**
 * Görev YENILENME-149 (kural sürümü 149) hızlı regresyonu: yenilenen canavarsız Çöl/Kale/Mağara/Orman (1 tohum) 149 imzası
 * 148'le aynı (yalnız Troll ve Troll Limb dışındaki yenilenen canavarın 0 HP'si değişir). Tohum `$env:YENILENME_TOHUM=2` ile artar.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { YENILENME_VERSION } from '../battle/yenilenmeSurum';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.YENILENME_TOHUM ?? 1);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('YENILENME-149: 149 = 148 (yenilenen canavarsız senaryolar)', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(YENILENME_VERSION));
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`senaryo ${id}: ${SEEDS} tohum`, () => {
      const eski = signature(id, SEEDS, YENILENME_VERSION - 1);
      const yeni = signature(id, SEEDS, YENILENME_VERSION);
      console.log(`YENILENME_IMZA ${id} ${SEEDS} ${eski} ${yeni}`);
      expect(yeni).toBe(eski);
    }, 600_000);
  }
});
