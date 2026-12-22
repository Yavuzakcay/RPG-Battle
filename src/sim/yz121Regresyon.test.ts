/**
 * Görev DENGE-DUZELT 1 (kural sürümü 121) regresyonu: 120'de hiçbir yapay zekâ kararı değişmedi. Kâğıt boss kısa savaşı (tohum 7) ve
 * Çöl/Kale/Mağara/Orman (1 tohum) 120 imzaları değişiklik öncesi ağaçla (`yz121-altin.json`) aynı; 121 çökmesiz.
 */
import { afterEach, describe, expect, it } from 'vitest';
import registry from '../../data/kagit-dusmanlar.json';
import altin from './yz121-altin.json';
import { bossSignature } from './bossEsya113Regresyon.test';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { YZ121_VERSION } from '../battle/yz121Surum';
import type { CharacterSheet } from '../rules/stats';

// Görev KARA-MALEK-KAGIT: altın yalnız dondurulduğu ağaçtaki kâğıtları tutar; sonradan eklenen kâğıdın eski imzası yoktur. Altındaki kâğıt kayıttan silinirse test düşer.
const K = Object.keys(altin.bosslar).filter((id) => !id.startsWith('_')).map((id): [string, { sheet: CharacterSheet }] => [id, (registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar[id]!]);
const GOLD = altin as unknown as { bosslar: Record<string, string>; senaryolar: Record<string, string> };
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('120: imzalar DENGE-DUZELT 1 öncesiyle aynı; 121 çökmesiz', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(YZ121_VERSION));
  for (const [id, k] of K) {
    it(`kâğıt boss ${id} tohum 7`, () => {
      expect(bossSignature(k.sheet, 7, 120).sig).toBe(GOLD.bosslar[id]);
      expect(bossSignature(k.sheet, 7, YZ121_VERSION).sig).toMatch(/^[0-9a-f]+$/);
    }, 600_000);
  }
  for (const id of Object.keys(GOLD.senaryolar)) {
    it(`senaryo ${id}`, () => {
      expect(signature(id, 1, 120)).toBe(GOLD.senaryolar[id]);
    }, 600_000);
  }
});
