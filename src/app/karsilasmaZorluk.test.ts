/** TEMIZLIK-DND C kararı: SRD 5.2.1 karşılaşma bütçesi gösterimi ve tek boss ipucu (saf). */
import { describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { encounterTier } from '../rules/budget';
import { planDifficulty } from './karsilasmaZorluk';
import type { CharacterSheet } from '../rules/stats';

const party = (lv: number, n = 4) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, sheet: { level: lv } as CharacterSheet }));

describe('karşılaşma zorluğu (SRD 5.2.1 XP Budget per Character)', () => {
  it('kademeler bütçe üst sınırıyla: Low ≤, Moderate ≤, High ≤, üstü over', () => {
    // 7. seviye karakter başına Low 750, Moderate 1300, High 1700 (4 kişi: 3000 / 5200 / 6800).
    expect(encounterTier([7, 7, 7, 7], 3000)).toBe('low');
    expect(encounterTier([7, 7, 7, 7], 3001)).toBe('moderate');
    expect(encounterTier([7, 7, 7, 7], 6800)).toBe('high');
    expect(encounterTier([7, 7, 7, 7], 6801)).toBe('over');
    expect(encounterTier([], 5000)).toBeNull();
    expect(encounterTier([7], 0)).toBeNull();
  });

  it('tek efsanevi boss High bütçesini aşmazsa ipucu; ikinci tehditle, bütçe üstünde ya da sıradan düşmanda yok', () => {
    const han = getMonster('han-i-yagma');
    const solo = planDifficulty({ party: party(7), enemies: [{ monster: han, count: 1 }] });
    expect(solo).toMatchObject({ tier: 'moderate', xp: 5000, high: 6800, soloBoss: han.name });
    // 3. seviye parti: CR 9 tek başına High bütçesinin üstünde (4 × 400 = 1600), ipucu yok.
    expect(planDifficulty({ party: party(3), enemies: [{ monster: han, count: 1 }] })).toMatchObject({ tier: 'over' });
    expect(planDifficulty({ party: party(3), enemies: [{ monster: han, count: 1 }] })?.soloBoss).toBeUndefined();
    expect(planDifficulty({ party: party(7), enemies: [{ monster: han, count: 2 }] })?.soloBoss).toBeUndefined();
    expect(planDifficulty({ party: party(7), enemies: [{ monster: getMonster('goblin-warrior'), count: 1 }] })?.soloBoss).toBeUndefined();
    expect(planDifficulty({ party: [], enemies: [{ monster: han, count: 1 }] })).toBeNull();
  });
});
