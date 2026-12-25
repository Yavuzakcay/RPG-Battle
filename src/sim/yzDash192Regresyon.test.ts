/**
 * Kural sürümü 192 (YZ-DASH) regresyonu: Çöl/Kale/Mağara/Orman, 1 tohum, 12 tur, 5 ft (v1) ve 3 ft (v2) ızgara. Aynı zarlarla 191
 * ve 192'nin olay günlüğü, bir yaratık eylemiyle koşana (Dash) dek birebir aynı; ilk fark hep koşanın aynı turdaki ek hareketi.
 * Hepsi: `$env:YZDASH192_TAM=1` (yoksa 3 ft'te yalnız Orman).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { recordBattle } from './mc3EskiYeni';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { YZ_DASH_VERSION } from '../battle/yzDashSurum';
import { setVarsayilanIzgara } from '../map/maps';
import type { BattleEvent } from '../battle/types';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.YZDASH192_TAM === '1';
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

const gunluk = (id: string, surum: number): BattleEvent[] => {
  setDefaultRuleVersion(surum);
  return recordBattle(id, 1, 12).events.filter((e) => e.type !== 'battle_started');
};

describe('YZ-DASH: Dash yapılana dek savaş aynı', () => {
  it('güncel sürüm en az 192', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(YZ_DASH_VERSION));
  for (const izgara of [1, 2] as const) for (const id of ['col', 'kale', 'magara', 'orman']) {
    if (!TAM && izgara === 2 && id !== 'orman') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}: ilk fark koşanın ek hareketi`, () => {
      setVarsayilanIzgara(izgara);
      const eski = gunluk(id, YZ_DASH_VERSION - 1), yeni = gunluk(id, YZ_DASH_VERSION);
      const i = yeni.findIndex((e, k) => JSON.stringify(e) !== JSON.stringify(eski[k]));
      if (i < 0) { expect(yeni.length).toBe(eski.length); return; }
      const kosan = yeni.slice(0, i).reverse().find((e) => e.type === 'dashed' || e.type === 'turn_ended');
      expect(kosan?.type).toBe('dashed');
      expect(yeni[i]).toMatchObject({ actorId: (kosan as { actorId: string }).actorId });
    }, 1_800_000);
  }
});
