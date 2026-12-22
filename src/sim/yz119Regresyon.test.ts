/**
 * Görev MORA-GUC-BAGLA B2–B3 (kural sürümü 119) regresyonu: 118'de hiçbir karar değişmedi. Kâğıt boss kısa savaşı (tohum 7) ve
 * Çöl/Kale/Mağara/Orman (1 tohum) 118 imzaları B2–B3 öncesi ağaçla (`yz119-altin.json`) aynı.
 */
import { afterEach, describe, expect, it } from 'vitest';
import registry from '../../data/kagit-dusmanlar.json';
import altin from './yz119-altin.json';
import { bossSignature } from './bossEsya113Regresyon.test';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import type { CharacterSheet } from '../rules/stats';

// Görev KARA-MALEK-KAGIT: altın yalnız dondurulduğu ağaçtaki kâğıtları tutar; sonradan eklenen kâğıdın eski imzası yoktur. Altındaki kâğıt kayıttan silinirse test düşer.
const K = Object.keys(altin.bosslar).filter((id) => !id.startsWith('_')).map((id): [string, { sheet: CharacterSheet }] => [id, (registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar[id]!]);
const GOLD = altin as unknown as { bosslar: Record<string, string>; senaryolar: Record<string, string> };
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('118: imzalar B2–B3 öncesiyle aynı', () => {
  for (const [id, k] of K) {
    it(`kâğıt boss ${id} tohum 7`, () => {
      expect(bossSignature(k.sheet, 7, 118).sig).toBe(GOLD.bosslar[id]);
    }, 600_000);
  }
  for (const id of Object.keys(GOLD.senaryolar)) {
    it(`senaryo ${id}`, () => {
      expect(signature(id, 1, 118)).toBe(GOLD.senaryolar[id]);
    }, 600_000);
  }
});
