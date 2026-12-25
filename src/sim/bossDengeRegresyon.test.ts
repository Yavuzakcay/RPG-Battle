/**
 * Görev MONSTER-BOSS-DENGE (kural sürümü 120) hızlı regresyon: 119 altını (`boss-denge-altin.json`, üreticiler değişmeden önceki
 * ağaçtan, `scripts/boss-denge-altin.ts`) 119'da aynen tutar (eski kayıt, saldırı eki ve efsanevi eylem `data/boss-denge-eski.json`);
 * 120 çökmesiz ve değişen bosslarda farklı. Tohum 1.
 */
import { afterEach, describe, expect, it } from 'vitest';
import altin from './boss-denge-altin.json';
import { BOSS_DENGE_MUCEVHER, BOSS_DENGE_SATIRLARI, bossDengeSig } from './bossDengeSig';
import { combatantFromMonster, setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { BOSS_DENGE_VERSION } from '../battle/bossDengeSurum';
import { getMonster } from '../data';

const A = (altin as unknown as { imzalar: Record<string, string> }).imzalar;
const AT: Record<string, { seviye: number; senaryo: string }> = { ...BOSS_DENGE_SATIRLARI, ...BOSS_DENGE_MUCEVHER };

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('Kural sürümü 120 (MONSTER-BOSS-DENGE) eski = yeni', () => {
  it('tek sabit güncel sürüm', () => expect(CURRENT_RULES).toBeGreaterThanOrEqual(BOSS_DENGE_VERSION));
  it('119: eski kayıt, LR ve saldırı değerleri; 120: yeni', () => {
    const eski = combatantFromMonster(getMonster('wolfgang'), { id: 'W', kuralSurumu: 119 });
    const yeni = combatantFromMonster(getMonster('wolfgang'), { id: 'W', kuralSurumu: 120 });
    expect(eski.resources.legendaryResistance).toBe(3);
    expect(yeni.resources.legendaryResistance).toBe(4);
    expect([eski.maxHp, eski.ac]).toEqual([319, 19]);
    // DENGE-DEVAM 4: Frossgarm CR 20 → 24 (data/boss-cr-ayar.json).
    expect([yeni.maxHp, yeni.ac]).toEqual([525, 22]);
    expect(combatantFromMonster(getMonster('alphadrake'), { id: 'A', kuralSurumu: 119 }).maxHp).toBe(585);
  });
  for (const id of Object.keys(AT)) {
    it(`${id}: 119 imzası altınla aynı, 120 çökmesiz`, () => {
      expect(bossDengeSig(id, 1, 119, AT[id]), id).toBe(A[id]);
      expect(bossDengeSig(id, 1, BOSS_DENGE_VERSION, AT[id])).toMatch(/^[0-9a-f]{12}$/);
    }, 600_000);
  }
});
