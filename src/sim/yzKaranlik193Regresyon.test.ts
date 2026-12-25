/**
 * Kural sürümü 193 (YZ-KARANLIK) regresyonu, 1 tohum, 12 tur, 5 ft (v1) ve 3 ft (v2) ızgara. Aynı zarlarla 192 ve 193: karanlığı
 * olmayan haritada (Çöl, Kale, Orman) olay günlüğü birebir aynı; Mağara'da ilk farkı yapan yaratık o an hiç düşman görmüyordur
 * (ya da göremeyeceği sipere geçmeyen okçudur). Hepsi: `$env:YZKARANLIK193_TAM=1` (yoksa 3 ft'te yalnız Mağara).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { recordBattle } from './mc3EskiYeni';
import { currentActorId } from '../battle/common';
import { setDefaultRuleVersion } from '../battle/create';
import { canSee, darkRule } from '../battle/maprules';
import { replay } from '../battle/reduce';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { YZ_KARANLIK_VERSION } from '../battle/yzKaranlikSurum';
import { setVarsayilanIzgara } from '../map/maps';
import type { BattleEvent } from '../battle/types';

declare const process: { env: Record<string, string | undefined> };
const TAM = process.env.YZKARANLIK193_TAM === '1';
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); setVarsayilanIzgara(1); });

const gunluk = (id: string, surum: number): BattleEvent[] => { setDefaultRuleVersion(surum); return recordBattle(id, 1, 12).events; };
const duz = (l: BattleEvent[]): string[] => l.map((e) => (e.type === 'battle_started' ? e.type : JSON.stringify(e)));

describe('YZ-KARANLIK: düşman gören yaratığın kararı aynı', () => {
  it('güncel sürüm en az 193', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(YZ_KARANLIK_VERSION));
  for (const izgara of [1, 2] as const) for (const id of ['col', 'kale', 'orman', 'magara']) {
    if (!TAM && izgara === 2 && id !== 'magara') continue;
    it(`${izgara === 1 ? '5 ft' : '3 ft'} ${id}`, () => {
      setVarsayilanIzgara(izgara);
      const eski = duz(gunluk(id, YZ_KARANLIK_VERSION - 1)), olaylar = gunluk(id, YZ_KARANLIK_VERSION), yeni = duz(olaylar);
      const i = yeni.findIndex((e, k) => e !== eski[k]);
      const once = replay(olaylar.slice(0, i < 0 ? olaylar.length : i));
      if (id !== 'magara') { expect([!!darkRule(once), i, yeni.length]).toEqual([false, -1, eski.length]); return; }
      expect(darkRule(once)).toBeTruthy();
      if (i < 0) return;
      const a = once.combatants[currentActorId(once)]!;
      expect(olaylar[i]).toMatchObject({ type: 'moved', actorId: a.id });
      expect(Object.values(once.combatants).filter((c) => c.side !== a.side && c.hp > 0 && c.pos && canSee(once, a, c)).map((c) => c.id)).toEqual([]);
    }, 1_800_000);
  }
});
