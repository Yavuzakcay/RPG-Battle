/**
 * Görev OMEGA-YZ-150 (kural sürümü 150) hızlı regresyonu: kazıcısız Çöl/Kale/Mağara/Orman (1 tohum) 150 imzası
 * 149 ile aynı (yalnız kazan yaratığın yapay zekâ kararı değişir). Tohum `$env:OMEGA_YZ_TOHUM=2` ile artar.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { OMEGA_YZ_VERSION } from '../battle/omegaYzSurum';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.OMEGA_YZ_TOHUM ?? 1);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('OMEGA-YZ-150: 150 = 149 (kazıcısız senaryolar)', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(OMEGA_YZ_VERSION));
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`senaryo ${id}: ${SEEDS} tohum`, () => {
      const eski = signature(id, SEEDS, OMEGA_YZ_VERSION - 1);
      const yeni = signature(id, SEEDS, OMEGA_YZ_VERSION);
      console.log(`OMEGA_YZ_IMZA ${id} ${SEEDS} ${eski} ${yeni}`);
      expect(yeni).toBe(eski);
    }, 600_000);
  }
});
