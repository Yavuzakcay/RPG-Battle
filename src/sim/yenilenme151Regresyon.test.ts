/**
 * Görev YENILENME-151 (kural sürümü 151) hızlı regresyonu: Troll ailesi dışında yenilenen canavarsız Çöl/Kale/Mağara/Orman (1 tohum) 151 imzası
 * 150 ile aynı (yalnız Troll ailesi dışındaki yenilenen canavarın ateş/asit tepkisi değişir). Tohum `$env:YENILENME_TOHUM=2` ile artar.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { YENILENME151_VERSION } from '../battle/yenilenmeSurum';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.YENILENME_TOHUM ?? 1);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('YENILENME-151: 151 = 150 (yenilenen canavarsız senaryolar)', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(YENILENME151_VERSION));
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`senaryo ${id}: ${SEEDS} tohum`, () => {
      const eski = signature(id, SEEDS, YENILENME151_VERSION - 1);
      const yeni = signature(id, SEEDS, YENILENME151_VERSION);
      console.log(`YENILENME151_IMZA ${id} ${SEEDS} ${eski} ${yeni}`);
      expect(yeni).toBe(eski);
    }, 600_000);
  }
});
