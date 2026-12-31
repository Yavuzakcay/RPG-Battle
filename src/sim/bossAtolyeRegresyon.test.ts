/**
 * Görev BOSS-ATOLYESI (kural sürümü 124; ATOLYE-BIRLESTIR'den önce KANCA-122 ile ortak 122, BOSS-ATOLYESI-124'ten önce 123) hızlı regresyonu.
 * - 121: kâğıt boss kısa savaşı (tohum 7) ve Çöl/Kale/Mağara/Orman (1 tohum) imzaları BOSS-ATOLYESI öncesi ağaçla
 *   (`bossAtolye-altin.json` `bosslar`/`senaryolar`) aynı (BIRLESTIR-122 süzgeci: KANCA-122'nin eşya özelliğine yazdığı bağlı silah,
 *   `paket.ozellikler[].silah`, yalnız ilk olayın savaşçı kopyasında; veri farkı).
 * - 122: imzalar birlesik'in ortak 122 ağacındaki 122 imzalarıyla (`surum122`) aynı.
 * - 123 (atölyeden önceki sürüm, ANLATI-BIRLESTIR): imzalar birlesik 4c43a13f ağacındaki 123 imzalarıyla (`surum123`) aynı.
 * - 124 (atölye): var olan veride yeni alan olmadığından imzalar 123 ile aynı (yeni savunmalar ve faz listesi yalnız alanı olan
 *   canavarda çalışır). Kâğıt bossun savaşçı kopyasındaki `buyuluSilahlar` (atölye sürümünde eklenen, bağlı imza eşyasının silahı)
 *   ve savaş durumundaki sürüm sayısı süzülür (veri farkı, davranış farkı değil).
 */
import { afterEach, describe, expect, it } from 'vitest';
import registry from '../../data/kagit-dusmanlar.json';
import altin from './bossAtolye-altin.json';
import { bossSignature, yukBilgisi } from './bossEsya113Regresyon.test';
import { esyasizJeton, signature } from './mc3EskiYeni';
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
/** Paket özelliği (eşya kancası) mı: `esya:` anahtarlı ve ilkel listeli nesne. */
const paketOzelligi = (o: unknown): boolean => {
  const r = o as { key?: unknown; ilkeller?: unknown } | null;
  return !!r && typeof r.key === 'string' && r.key.startsWith('esya:') && Array.isArray(r.ilkeller);
};
/** `bossSignature` ile aynı süzgeç + atölye sürümünde eklenen savaşçı alanları; `kanca`: KANCA-122 bağlı silahı da süz (121 altını). */
const stripTo = (surum: number, kanca: boolean) => function (this: unknown, k: string, v: unknown) {
  if (k === 'zihinAtlama' || k === 'buyuluSilahlar' || yukBilgisi(this, k)) return undefined;
  if (k === 'avatar') return esyasizJeton(v);
  if (kanca && k === 'silah' && paketOzelligi(this)) return undefined;
  if (k === 'kuralSurumu') return surum;
  if (k !== 'yz' || !v || typeof v !== 'object') return v;
  const { rol: _r, kaynak: _k, esyaOnceligi: _e, ...rest } = v as Record<string, unknown>;
  return Object.keys(rest).length ? rest : undefined;
};
const sigAt = (sheet: CharacterSheet, v: number, surum: number, kanca: boolean) =>
  fnv(JSON.stringify(bossSignature(sheet, 7, v).session.events, stripTo(surum, kanca)));

const ONCEKI = BOSS_ATOLYE_VERSION - 1;
// Görev KARA-MALEK-KAGIT: altın yalnız dondurulduğu ağaçtaki kâğıtları tutar; sonradan eklenen kâğıdın eski imzası yoktur. Altındaki kâğıt kayıttan silinirse test düşer.
const K = Object.keys(altin.bosslar).filter((id) => !id.startsWith('_')).map((id): [string, { sheet: CharacterSheet }] => [id, (registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar[id]!]);
const GOLD = altin as unknown as {
  bosslar: Record<string, string>; senaryolar: Record<string, string>;
  surum122: { bosslar: Record<string, string>; senaryolar: Record<string, string> };
  surum123: { bosslar: Record<string, string>; senaryolar: Record<string, string> };
};
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('BOSS-ATOLYESI: 121 öncesiyle, 122/123 birlesik altınıyla aynı; 124 = 123', () => {
  it('tek sabit: 124, güncel sürüm', () => {
    expect(BOSS_ATOLYE_VERSION).toBe(124);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(BOSS_ATOLYE_VERSION);
  });
  for (const [id, k] of K) {
    it(`kâğıt boss ${id} tohum 7`, () => {
      expect(bossSignature(k.sheet, 7, 121).sig).toBe(GOLD.bosslar[id]);
      expect(sigAt(k.sheet, 122, 122, false)).toBe(GOLD.surum122.bosslar[id]);
      expect(sigAt(k.sheet, ONCEKI, ONCEKI, false)).toBe(GOLD.surum123.bosslar[id]);
      expect(sigAt(k.sheet, BOSS_ATOLYE_VERSION, ONCEKI, false)).toBe(GOLD.surum123.bosslar[id]);
    }, 600_000);
  }
  for (const id of Object.keys(GOLD.senaryolar)) {
    it(`senaryo ${id}`, () => {
      expect(signature(id, 1, 121)).toBe(GOLD.senaryolar[id]);
      expect(signature(id, 1, 122)).toBe(GOLD.surum122.senaryolar[id]);
      expect(signature(id, 1, ONCEKI)).toBe(GOLD.surum123.senaryolar[id]);
      expect(signature(id, 1, BOSS_ATOLYE_VERSION)).toBe(GOLD.surum123.senaryolar[id]);
    }, 600_000);
  }
});
