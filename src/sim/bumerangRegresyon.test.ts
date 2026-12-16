/**
 * Görev BUMERANG PR 1 (kural sürümü 147) hızlı regresyonu: sim partilerinde bumerang yok; Çöl/Kale/Mağara/Orman (1 tohum)
 * 147 imzası 146'yla aynı (yalnız sürüm farkı, kapı ve eşya katmanı dokunmaz). Tohum `$env:BUMERANG_TOHUM=2` ile artar.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { BUMERANG_VERSION } from '../battle/bumerangSurum';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.BUMERANG_TOHUM ?? 1);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('BUMERANG: 147 = 146 (bumerangsız partiler)', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(BUMERANG_VERSION));
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`senaryo ${id}: ${SEEDS} tohum`, () => {
      const eski = signature(id, SEEDS, BUMERANG_VERSION - 1);
      const yeni = signature(id, SEEDS, BUMERANG_VERSION);
      console.log(`BUMERANG_IMZA ${id} ${SEEDS} ${eski} ${yeni}`);
      expect(yeni).toBe(eski);
    }, 600_000);
  }
});
