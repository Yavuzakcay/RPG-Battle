/**
 * TEMIZLIK-DND C (kural sürümü 139, `basariBagisikSurum.ts`): Korkuluk'un Korkutan Bakış'ında başarılı kurtarma hedefi bu
 * kaynağın bu yeteneğine bağışık yapar (SRD 5.2.1 Mummy Dreadful Glare: "immune … for 24 hours"); 138 ve altı eski davranış.
 */
import { describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { combatantFromMonster, startBattle } from './create';
import { applyEvents } from './reduce';
import { abilitiesOf, abilityEvents } from './monsterAbilities';
import { execute } from './commands';
import { BASARI_BAGISIK_VERSION, basariBagisikId, basariBagisikOn } from './basariBagisikSurum';
import { GM, mk, scripted } from './fixtures';
import type { BattleState, Combatant } from './types';
import type { Offset } from '../rules/hex';

const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const ok = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error((r as unknown as { error: string }).error); return r as Extract<T, { ok: true }>; };

/** Kale Önü (gündüz) açık alanında Korkuluk `D` ve iki kahraman, aralarında 2–3 altıgen. */
function arena(v: number): BattleState {
  const d = { ...combatantFromMonster(getMonster('scarecrow'), { id: 'D', kuralSurumu: v }), initiativeBonus: 40 };
  const parts = [d, mk('A', { ownerId: 'p1', hp: 60, maxHp: 60 }), mk('B', { ownerId: 'p1', hp: 60, maxHp: 60 })];
  const at: Record<string, Offset> = { D: { col: 5, row: 7 }, A: { col: 7, row: 7 }, B: { col: 8, row: 7 } };
  let s = startBattle('bb', 'd', parts.map((c) => ({ ...c, pos: null })), scripted(...parts.map((_, i) => [20, 20 - i] as [number, number])),
    { kuralSurumu: v, map: { id: 'kale-onu', variantId: 'gunduz' } } as never).state;
  for (const c of parts) s = ok(execute(s, { type: 'place', actorId: c.id, at: at[c.id] as Offset }, GM, scripted())).state;
  return ok(execute(s, { type: 'start_battle' }, GM, scripted())).state;
}
const glare = (s: BattleState) => abilitiesOf(s, C(s, 'D')).find((a) => a.id === 'terrifying-glare')!;

describe('TEMIZLIK-DND C: başarıda bağışıklık (139)', () => {
  it('sürüm kapısı ve veri', () => {
    expect(basariBagisikOn({ kuralSurumu: BASARI_BAGISIK_VERSION })).toBe(true);
    expect(basariBagisikOn({ kuralSurumu: BASARI_BAGISIK_VERSION - 1 })).toBe(false);
    expect(glare(arena(BASARI_BAGISIK_VERSION)).basariBagisik).toBe(true);
  });

  it('139: başarılı kurtaran bağışık olur, bir daha seçilmez; başarısız olan seçilebilir', () => {
    const s = arena(BASARI_BAGISIK_VERSION);
    const a = glare(s);
    const ev = abilityEvents(s, C(s, 'D'), a, 'A', undefined, scripted([20, 20]));
    const id = basariBagisikId('D', 'terrifying-glare');
    expect(ev.some((e) => e.type === 'effect_added' && e.targetId === 'A' && e.effect.id === id)).toBe(true);
    const s2 = applyEvents(s, ev);
    expect(abilityEvents(s2, C(s2, 'D'), a, 'A', undefined, scripted([20, 20]))).toEqual([]);
    // Başarısız kurtarma bağışıklık vermez.
    const evB = abilityEvents(s2, C(s2, 'D'), a, 'B', undefined, scripted([20, 1]));
    expect(evB.some((e) => e.type === 'effect_added' && e.effect.id === id)).toBe(false);
    expect(C(applyEvents(s2, evB), 'B').effects?.some((e) => e.id === id) ?? false).toBe(false);
  });

  it('138: bağışıklık yok (eski davranış)', () => {
    const s = arena(BASARI_BAGISIK_VERSION - 1);
    const a = glare(s);
    const ev = abilityEvents(s, C(s, 'D'), a, 'A', undefined, scripted([20, 20]));
    expect(ev.some((e) => e.type === 'effect_added' && e.effect.id.startsWith('mab-bagisik:'))).toBe(false);
    const s2 = applyEvents(s, ev);
    expect(abilityEvents(s2, C(s2, 'D'), a, 'A', undefined, scripted([20, 20])).length).toBeGreaterThan(0);
  });
});
