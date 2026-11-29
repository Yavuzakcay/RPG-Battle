/**
 * Entegrasyon 2026-11-28 (SAKATLIK-S1 111 + HEROIC-INSPIRATION-TAM 112) hızlı regresyon: ev kuralları kapalıyken (varsayılan)
 * 110 = 111 = 112 imzaları MC3 altınıyla aynı (`mc3-altin.json`); kurulum hash'leri 112'de de altınla aynı.
 * Tohum varsayılan 3 (PowerShell: `$env:ENTEGRASYON_TOHUM=10; npx vitest run src/sim/entegrasyon112Regresyon.test.ts`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './mc3-altin.json';
import { combatantHashes, signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { SAKATLIK_VERSION } from '../battle/sakatlikSurum';
import { HEROIC112_VERSION } from '../battle/heroic112Surum';
import { KATALOG110_VERSION } from '../battle/katalog110Surum';
import { latestVersionConstant } from '../battle/surumEnSon';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.ENTEGRASYON_TOHUM ?? 3);
const A = altin as unknown as { savaslar: Record<string, string>; imza: Record<string, Record<string, string>> };

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('Entegrasyon: 110 = 111 = 112 (ev kuralları kapalı)', () => {
  it('sürüm sırası: 110 < SAKATLIK 111 < HEROIC 112 ≤ güncel', () => {
    expect(SAKATLIK_VERSION).toBe(KATALOG110_VERSION + 1);
    expect(HEROIC112_VERSION).toBe(SAKATLIK_VERSION + 1);
    // SURUM-SABIT-TEST: güncel sürüm 112'ye sabit değil; 112 güncel sürümde ya da altında kalır.
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(HEROIC112_VERSION);
    expect(CURRENT_RULES).toBe(latestVersionConstant());
  });
  it('sürüm 112: tek sınıflı savaşçılar altınla aynı kurulur', () => {
    setDefaultRuleVersion(HEROIC112_VERSION);
    const now = combatantHashes();
    expect(Object.keys(now).filter((k) => now[k] !== A.savaslar[k])).toEqual([]);
  });
  it(`Çöl/Kale/Mağara/Orman imzası (${SEEDS} tohum): 110 = 111 = 112 = altın`, () => {
    const gold = A.imza[String(SEEDS)];
    expect(gold).toBeDefined();
    for (const id of ['col', 'kale', 'magara', 'orman']) {
      for (const v of [SAKATLIK_VERSION - 1, SAKATLIK_VERSION, HEROIC112_VERSION]) expect(signature(id, SEEDS, v), `${id} ${v}`).toBe(gold![id]);
    }
  }, 3_600_000);
});
