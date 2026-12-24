/**
 * Kural sürümü 188 (SIPER-GIZLEN) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 5 ft (v1) ve 3 ft (v2) ızgara. Yapay zekâ grupsuz
 * haritada Gizlen kullanmaz, bu senaryolarda gizlenen yok: **188 = 187** ve ikisi de 175 altınıyla aynı (`s177-altin.json`;
 * `hedefSor187Regresyon.test.ts` 187'yi aynı altına bağlar).
 * Hepsi: `$env:SIPERGIZLEN188_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './s177-altin.json';
import { signature } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { SIPER_GIZLEN_VERSION } from '../battle/siperGizlenSurum';
import { setVarsayilanIzgara } from '../map/maps';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.SIPERGIZLEN188_TAM === '1';
const HEPSI = ['col', 'kale', 'magara', 'orman'];
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

describe('SIPER-GIZLEN: kimsenin gizlenmediği savaş aynı', () => {
  it('güncel sürüm en az 188', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(SIPER_GIZLEN_VERSION));
  for (const izgara of [1, 2] as const) for (const id of HEPSI) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: 188 = 187 altını`, () => {
      setVarsayilanIzgara(izgara);
      expect(signature(id, 1, SIPER_GIZLEN_VERSION)).toBe((altin as Record<string, string>)[`${izgara}:${id}:175`]);
    }, 1_800_000);
  }
});
