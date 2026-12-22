/**
 * Görev YZ-KILIT-161 (kural sürümü 161) hızlı regresyonu: Çöl/Kale/Mağara/Orman (1 tohum) 161 çökmesiz; 160 imzası eski kodla
 * aynı (DECISIONS.md YZ-KILIT-161'de iki kodun imzaları). Bu senaryolarda batık yüzücü ve çok altıgenli düşman yok: 161 = 160 beklenir.
 * Tohum `$env:YZ161_TOHUM=2` ile artar.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { YZ_KILIT161_VERSION } from '../battle/yzKilit161Surum';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.YZ161_TOHUM ?? 1);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('YZ-KILIT-161: 161 çökmesiz, batık yüzücüsüz ve tek altıgenli senaryolarda 161 = 160', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(YZ_KILIT161_VERSION));
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`senaryo ${id}: ${SEEDS} tohum`, () => {
      const eski = signature(id, SEEDS, YZ_KILIT161_VERSION - 1);
      const yeni = signature(id, SEEDS, YZ_KILIT161_VERSION);
      console.log(`YZ161_IMZA ${id} ${SEEDS} ${eski} ${yeni}`);
      expect(yeni).toBe(eski);
    }, 600_000);
  }
});
