/**
 * Görev YAKLASMA-163 (kural sürümü 163) hızlı regresyonu: Çöl/Kale/Mağara/Orman (1 tohum) 163 çökmesiz; bu senaryolarda çok
 * altıgenli düşman yok (v1 ızgara, çok altıgen kapalı): 163 = 162 beklenir. Tohum `$env:YAKLASMA163_TOHUM=2` ile artar.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { YAKLASMA163_VERSION } from '../battle/yaklasma163Surum';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.YAKLASMA163_TOHUM ?? 1);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('YAKLASMA-163: 163 çökmesiz, tek altıgenli senaryolarda 163 = 162', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(YAKLASMA163_VERSION));
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`senaryo ${id}: ${SEEDS} tohum`, () => {
      const eski = signature(id, SEEDS, YAKLASMA163_VERSION - 1);
      const yeni = signature(id, SEEDS, YAKLASMA163_VERSION);
      console.log(`YAKLASMA163_IMZA ${id} ${SEEDS} ${eski} ${yeni}`);
      expect(yeni).toBe(eski);
    }, 600_000);
  }
});
