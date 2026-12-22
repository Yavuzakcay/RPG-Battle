/**
 * Görev GUMUS-KILIT-160 (kural sürümü 160) hızlı regresyonu: Çöl/Kale/Mağara/Orman (1 tohum) 160 imzası 159 ile aynı (yalnız
 * Multiattack'ı yerine geçen büyü olmayan kullanıma inmiş canavarın yürüme kararı değişir; bu senaryolarda öyle canavar yok).
 * Tohum `$env:GUMUS160_TOHUM=2` ile artar.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { GUMUS_KILIT_VERSION } from '../battle/gumusKilitSurum';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.GUMUS160_TOHUM ?? 1);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('GUMUS-KILIT-160: 160 = 159 (yerine geçen kullanıma inen Multiattack\'sız senaryolar)', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(GUMUS_KILIT_VERSION));
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`senaryo ${id}: ${SEEDS} tohum`, () => {
      const eski = signature(id, SEEDS, GUMUS_KILIT_VERSION - 1);
      const yeni = signature(id, SEEDS, GUMUS_KILIT_VERSION);
      console.log(`GUMUS160_IMZA ${id} ${SEEDS} ${eski} ${yeni}`);
      expect(yeni).toBe(eski);
    }, 600_000);
  }
});
