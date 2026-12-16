/**
 * Görev V2-KILIT A (kural sürümü 148) hızlı regresyonu: kapısız ya da kapısı yolu kesmeyen Çöl/Kale/Mağara/Orman (1 tohum)
 * 148 imzası 147'yle aynı (yalnız yolu kesen kapıda yapay zekâ kararı değişir). Tohum `$env:KAPI_KOL_TOHUM=2` ile artar.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { KAPI_KOL_VERSION } from '../battle/kapiKolSurum';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.KAPI_KOL_TOHUM ?? 1);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('V2-KILIT A: 148 = 147 (yolu kesen kapısız senaryolar)', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(KAPI_KOL_VERSION));
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`senaryo ${id}: ${SEEDS} tohum`, () => {
      const eski = signature(id, SEEDS, KAPI_KOL_VERSION - 1);
      const yeni = signature(id, SEEDS, KAPI_KOL_VERSION);
      console.log(`KAPI_KOL_IMZA ${id} ${SEEDS} ${eski} ${yeni}`);
      expect(yeni).toBe(eski);
    }, 600_000);
  }
});
