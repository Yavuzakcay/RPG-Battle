/**
 * Görev V2-KILIT PR A (kural sürümü 148) hızlı regresyonu: Çöl/Kale/Mağara/Orman (1 tohum, test ızgarası v1, çok altıgen kapalı)
 * 148 imzası 147'yle aynı (kapı yolu kesmiyor; yaklaşma alanı tek altıgenlilerde değişmedi). Tohum `$env:KAPI_TOHUM=2` ile artar.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { KAPI_YOL_VERSION } from '../battle/kapiYolSurum';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.KAPI_TOHUM ?? 1);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('V2-KILIT A: 148 = 147 (kapısız yol)', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(KAPI_YOL_VERSION));
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`senaryo ${id}: ${SEEDS} tohum`, () => {
      const eski = signature(id, SEEDS, KAPI_YOL_VERSION - 1);
      const yeni = signature(id, SEEDS, KAPI_YOL_VERSION);
      console.log(`KAPI_IMZA ${id} ${SEEDS} ${eski} ${yeni}`);
      expect(yeni).toBe(eski);
    }, 600_000);
  }
});
