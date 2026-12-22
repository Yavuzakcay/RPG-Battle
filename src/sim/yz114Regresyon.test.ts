/**
 * Görev YZ-DUZELT (kural sürümü 114) regresyonu: 113'te hiçbir yapay zekâ kararı değişmedi. Kâğıt boss kısa savaşları (tohum 7
 * ve 8) 113 imzası YZ-DUZELT öncesi ağaçla (`yz114-altin.json`) aynı; Çöl/Kale/Mağara/Orman 113 = MC3 altını
 * (`bossEsya113Regresyon.test.ts`). Kâğıtlar veriden.
 */
import { afterEach, describe, expect, it } from 'vitest';
import registry from '../../data/kagit-dusmanlar.json';
import altin from './yz114-altin.json';
import { bossSignature } from './bossEsya113Regresyon.test';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import type { CharacterSheet } from '../rules/stats';

// Görev KARA-MALEK-KAGIT: altın yalnız dondurulduğu ağaçtaki kâğıtları tutar; sonradan eklenen kâğıdın eski imzası yoktur. Altındaki kâğıt kayıttan silinirse test düşer.
const K = Object.keys(altin).filter((id) => !id.startsWith('_')).map((id): [string, { sheet: CharacterSheet }] => [id, (registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar[id]!]);
const GOLD = altin as unknown as Record<string, Record<string, string>>;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('113: kâğıt boss kısa savaş imzası YZ-DUZELT öncesiyle aynı', () => {
  for (const [id, k] of K) for (const seed of [7, 8]) {
    it(`${id} tohum ${seed}`, () => {
      expect(bossSignature(k.sheet, seed, 113).sig).toBe(GOLD[id]?.[String(seed)]);
    }, 600_000);
  }
});
