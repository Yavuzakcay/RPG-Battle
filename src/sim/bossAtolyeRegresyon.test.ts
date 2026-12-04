/**
 * Görev BOSS-ATOLYESI (kural sürümü 122) hızlı regresyonu: 121'de hiçbir karar ve sonuç değişmedi. Kâğıt boss kısa savaşı (tohum 7) ve
 * Çöl/Kale/Mağara/Orman (1 tohum) 121 imzaları değişiklik öncesi ağaçla (`bossAtolye-altin.json`) aynı. Var olan veride yeni alan
 * olmadığından 122 imzaları da aynı (yeni savunmalar ve faz listesi yalnız alanı olan canavarda çalışır); kâğıt bossun savaşçı
 * kopyasındaki `buyuluSilahlar` (122'de eklenen, bağlı imza eşyasının silahı) ve savaş durumundaki sürüm sayısı süzülür (veri farkı,
 * davranış farkı değil).
 */
import { afterEach, describe, expect, it } from 'vitest';
import registry from '../../data/kagit-dusmanlar.json';
import altin from './bossAtolye-altin.json';
import { bossSignature } from './bossEsya113Regresyon.test';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { BOSS_ATOLYE_VERSION } from '../battle/bossAtolyeSurum';
import type { CharacterSheet } from '../rules/stats';

/** `bossEsya113Regresyon.test.ts` ile aynı özet. */
function fnv(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}
/** `bossSignature` ile aynı süzgeç + 122'de eklenen savaşçı alanı. */
const strip = (k: string, v: unknown) => {
  if (k === 'zihinAtlama' || k === 'buyuluSilahlar') return undefined;
  if (k === 'kuralSurumu') return 121;
  if (k !== 'yz' || !v || typeof v !== 'object') return v;
  const { rol: _r, kaynak: _k, esyaOnceligi: _e, ...rest } = v as Record<string, unknown>;
  return Object.keys(rest).length ? rest : undefined;
};
const sig122 = (sheet: CharacterSheet) => fnv(JSON.stringify(bossSignature(sheet, 7, BOSS_ATOLYE_VERSION).session.events, strip));

const K = Object.entries((registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar).filter(([, k]) => k.sheet.bossProfili);
const GOLD = altin as unknown as { bosslar: Record<string, string>; senaryolar: Record<string, string> };
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('121: imzalar BOSS-ATOLYESI öncesiyle aynı; 122 aynı', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(BOSS_ATOLYE_VERSION));
  for (const [id, k] of K) {
    it(`kâğıt boss ${id} tohum 7`, () => {
      expect(bossSignature(k.sheet, 7, 121).sig).toBe(GOLD.bosslar[id]);
      expect(sig122(k.sheet)).toBe(GOLD.bosslar[id]);
    }, 600_000);
  }
  for (const id of Object.keys(GOLD.senaryolar)) {
    it(`senaryo ${id}`, () => {
      expect(signature(id, 1, 121)).toBe(GOLD.senaryolar[id]);
      expect(signature(id, 1, BOSS_ATOLYE_VERSION)).toBe(GOLD.senaryolar[id]);
    }, 600_000);
  }
});
