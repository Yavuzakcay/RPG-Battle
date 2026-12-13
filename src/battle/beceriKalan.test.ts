/**
 * Görev BECERI-KALAN (kural sürümü 146; DECISIONS.md BECERI-KALAN): BECERI-SRD'nin iki kalanı.
 * 1) Yapay zekânın tırmanma olasılığı (`climbOdds`) kontrole yardımın avantajını sayar.
 * 2) Wild Shape / Polymorph biçiminde yetkinsiz beceri listesi (`nonProfSkills`, alt soy eki) biçimle birlikte kurulur ve çıkınca
 *    geri gelir. 145 ve altı aynen (testte 144).
 */
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { combatantFromSheet, startBattle } from './create';
import { applyEvents } from './reduce';
import { P1, mk } from './fixtures';
import { polymorphEvents } from './polymorph';
import { shapeOptsAt, shapeStats } from './druid';
import { climbOdds } from './climbing';
import { proficientIn } from './helpCheck';
import { BECERI_KALAN_VERSION } from './beceriKalanSurum';
import { blankCharacter, suggestedScores } from '../rules/builder';
import { getMonster } from '../data';
import type { CharacterSheet } from '../rules/stats';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, Command } from './types';

const NEW = BECERI_KALAN_VERSION;
const OLD = 144;
const ok = (r: ReturnType<typeof execute>) => { if (!r.ok) throw new Error(r.error); return r; };
const A = (s: BattleState) => s.combatants.A as Combatant;
const help: ActiveEffect = { id: 'yardim-kontrol:H:athletics', name: 'Yardım', sourceId: 'H', helpCheck: 'athletics', untilSourceTurn: true } as ActiveEffect;

describe('BECERI-KALAN 1: climbOdds yardım avantajını sayar', () => {
  const arena = (v: number, helped: boolean, extra: Partial<Combatant> = {}) =>
    startBattle('k', 'd', [mk('A', { ownerId: 'p1', skills: { athletics: 2 }, ...(helped ? { effects: [help] } : {}), ...extra }), mk('E', { side: 'enemies' })], () => 0.5,
      { kuralSurumu: v } as never).state;
  it('146: yardım alan dostun olasılığı avantajlı (1 − (1 − p)²); 144: yardım sayılmaz', () => {
    const p = (21 - 12 + 2) / 20;
    expect(climbOdds(A(arena(NEW, false)), 12, arena(NEW, false))).toBeCloseTo(p);
    expect(climbOdds(A(arena(NEW, true)), 12, arena(NEW, true))).toBeCloseTo(1 - (1 - p) ** 2);
    expect(climbOdds(A(arena(OLD, true)), 12, arena(OLD, true))).toBeCloseTo(p);
  });
  it('146: yardım dezavantajı götürür (Poisoned + yardım = normal)', () => {
    const p = (21 - 12 + 2) / 20;
    const s = arena(NEW, true, { conditions: ['Poisoned'] });
    expect(climbOdds(A(s), 12, s)).toBeCloseTo(p);
    const s0 = arena(NEW, false, { conditions: ['Poisoned'] });
    expect(climbOdds(A(s0), 12, s0)).toBeCloseTo(p * p);
  });
});

describe('BECERI-KALAN 2: biçimde yetkinsiz beceri listesi (alt soy eki)', () => {
  const sheet = (): CharacterSheet => ({
    ...blankCharacter('d').sheet, name: 'Ayla', classId: 'druid', subclassId: 'circle-of-the-land', level: 4, baseScores: suggestedScores('druid'),
    wildShapeForms: ['wolf'],
  });
  /** Alt soy eki: Athletics +1 ve Perception +1 yetkinsiz (`nonProfSkills`); Stealth yetkin. */
  function arena(v: number): BattleState {
    const d = combatantFromSheet(sheet(), { id: 'A', ownerId: 'p1' });
    const pb = d.proficiency ?? 2;
    const dz: Combatant = { ...d, skills: { athletics: d.modifiers.str + 1, perception: d.modifiers.wis + 1, stealth: d.modifiers.dex + pb },
      nonProfSkills: ['athletics', 'perception'] };
    const s0 = startBattle('bk', 'd', [dz, mk('T', { side: 'enemies', hp: 40, maxHp: 40 })], () => 0.5, { kuralSurumu: v, map: { id: 'col' } } as never).state;
    return { ...s0, kuralSurumu: v, status: 'active', turnIndex: s0.order.indexOf('A'),
      combatants: { ...s0.combatants, A: { ...A(s0), pos: { col: 3, row: 3 } }, T: { ...(s0.combatants.T as Combatant), pos: { col: 12, row: 0 } } } };
  }
  const leave = (s: BattleState) => ok(execute({ ...s, combatants: { ...s.combatants, A: { ...A(s), economy: { ...A(s).economy, bonus: false } } } },
    { type: 'wild_shape', actorId: 'A' } as Command, P1, () => 0.5));

  it('146 Wild Shape: alt soy eki kalır (biçimin değiştiricisiyle), biçimin stat bloğundaki beceri yetkin; çıkınca liste geri gelir', () => {
    const wolf = getMonster('wolf')!;
    expect(Object.keys(wolf.skills ?? {})).toContain('perception');
    expect(Object.keys(wolf.skills ?? {})).not.toContain('athletics');
    const s0 = arena(NEW);
    const before = { skills: A(s0).skills, nonProf: A(s0).nonProfSkills };
    const r = ok(execute(s0, { type: 'wild_shape', actorId: 'A', form: 'wolf' } as Command, P1, () => 0.5));
    const f = A(r.state);
    expect(f.nonProfSkills).toEqual(['athletics']);
    // Alt soyun +1'i biçimin STR değiştiricisinin üstünde kalır.
    expect(f.skills.athletics).toBe(Math.floor((wolf.abilities.str - 10) / 2) + 1);
    expect(proficientIn(f, 'perception')).toBe(true);
    expect(proficientIn(f, 'athletics')).toBe(false);
    expect(applyEvents(s0, r.events)).toEqual(r.state);
    const back = leave(r.state);
    expect(A(back.state).skills).toEqual(before.skills);
    expect(A(back.state).nonProfSkills).toEqual(before.nonProf);
  });

  it('146 biçimdeyken yeni biçim: liste asıl listeden kurulur (önceki biçimin yetkinliği taşınmaz)', () => {
    const s0 = arena(NEW);
    const s1 = ok(execute(s0, { type: 'wild_shape', actorId: 'A', form: 'wolf' } as Command, P1, () => 0.5)).state;
    const a = A(s1);
    const croc = getMonster('crocodile')!;
    const stats = shapeStats(croc, { ...a, ...a.shape!.prev }, shapeOptsAt(s1, croc, 'wild'));
    const s2 = applyEvents(s1, [{ type: 'shape_changed', actorId: 'A', stats } as BattleEvent]);
    expect(A(s2).nonProfSkills).toEqual((['athletics', 'perception'] as const).filter((k) => !(k in (croc.skills ?? {}))));
    const back = applyEvents(s2, [{ type: 'shape_changed', actorId: 'A', stats: null } as BattleEvent]);
    expect(A(back).nonProfSkills).toEqual(['athletics', 'perception']);
  });

  it('146 Polymorph: liste boş (stat bloğu yerini alır); bitince geri gelir', () => {
    const s0 = arena(NEW);
    const s1 = applyEvents(s0, polymorphEvents(s0, s0.combatants.T as Combatant, A(s0), 'crocodile'));
    expect(A(s1).nonProfSkills).toBeUndefined();
    const back = applyEvents(s1, [{ type: 'shape_changed', actorId: 'A', stats: null } as BattleEvent]);
    expect(A(back).nonProfSkills).toEqual(['athletics', 'perception']);
  });

  it('144: liste biçimde değişmez (eski davranış), olayda alan yok', () => {
    const s0 = arena(OLD);
    const r = ok(execute(s0, { type: 'wild_shape', actorId: 'A', form: 'wolf' } as Command, P1, () => 0.5));
    const ev = r.events.find((e) => e.type === 'shape_changed') as Extract<BattleEvent, { type: 'shape_changed' }>;
    expect(ev.stats && 'nonProfSkills' in ev.stats).toBe(false);
    expect(A(r.state).nonProfSkills).toEqual(['athletics', 'perception']);
    const s1 = applyEvents(s0, polymorphEvents(s0, s0.combatants.T as Combatant, A(s0), 'crocodile'));
    expect(A(s1).nonProfSkills).toEqual(['athletics', 'perception']);
  });
});
