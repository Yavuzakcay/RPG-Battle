/**
 * Görev BECERI-SRD (kural sürümü 144; DECISIONS.md BECERI-SRD, denetim `harita/belgeler/BECERI-DENETIM.md`): D2–D10 sürümlü
 * beceri düzeltmeleri ve kontrole yardım (SRD 5.2.1 s. 182–183 Help "Assist an Ability Check"). Tırmanma (D1) `k71b.test.ts`.
 * 143 ve altı aynı zarla eski sonuç.
 */
import { describe, expect, it } from 'vitest';
import { execute, startBattle } from './index';
import { envId, GM, mk, P1, scripted } from './fixtures';
import { BECERI_SRD_VERSION } from './beceriSrdSurum';
import { HELP_CHECK_KEYS, passiveSkill, proficientIn, skillKeyOf } from './helpCheck';
import { checkNatural } from './effectDice';
import { rollJump, type JumpRisk } from './jumprisk';
import { helpNotes } from '../ui/preview/movePreview';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, Command, CommandContext } from './types';

const V = BECERI_SRD_VERSION;
const zero = { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 };
/** Haritasız savaş; sıra listedeki sırayla (inisiyatif 20, 19…). */
function arena(parts: Combatant[], ver = V): BattleState {
  return startBattle('b', envId('Düz'), parts, scripted(...parts.map((_, i) => [20, 20 - i] as [number, number])), { kuralSurumu: ver } as never).state;
}
const H = (p: Partial<Combatant> = {}) => mk('H', { ownerId: 'p1', skills: { athletics: 4, medicine: 3 }, ...p });
const A = (p: Partial<Combatant> = {}) => mk('A', { ownerId: 'p1', ...p });
const E = (id = 'E', p: Partial<Combatant> = {}) => mk(id, { side: 'enemies', ...p });
const web = (p: Partial<NonNullable<ActiveEffect['escapeCheck']>> = {}): ActiveEffect => ({ id: 'web', name: 'Web', sourceId: 'E', escapeCheck: { dc: 12, ...p } } as ActiveEffect);
const run = (s: BattleState, cmd: Command, ctx: CommandContext = P1, rng = scripted()) => { const r = execute(s, cmd, ctx, rng); if (!r.ok) throw new Error(r.error); return r; };
const end = (s: BattleState, id: string, ctx: CommandContext = P1) => run(s, { type: 'end_turn', actorId: id } as Command, ctx).state;
const helpEff = (s: BattleState, id = 'A') => s.combatants[id]?.effects?.find((e) => e.helpCheck);
const ofType = <T extends BattleEvent['type']>(ev: BattleEvent[], t: T) => ev.filter((e): e is Extract<BattleEvent, { type: T }> => e.type === t);

describe('BECERI-SRD D10: Help "Assist an Ability Check" (144+)', () => {
  const start = (h: Partial<Combatant> = {}, ver = V) => arena([H(h), A({ effects: [web()] }), E()], ver);
  const help = (s: BattleState, skill = 'athletics', target = 'A') => run(s, { type: 'help', actorId: 'H', targetId: target, skill } as Command);

  it('yardım dosta etki ekler (eylem); dostun sonraki Athletics kontrolü avantajlı, kontrolle tükenir', () => {
    const r = help(start());
    expect(helpEff(r.state)).toMatchObject({ helpCheck: 'athletics', sourceId: 'H', untilSourceTurn: true });
    expect(r.state.combatants.H?.economy.action).toBe(true);
    const s = end(r.state, 'H');
    const esc = run(s, { type: 'escape', actorId: 'A' } as Command, P1, scripted([20, 3], [20, 15]));
    expect(ofType(esc.events, 'grapple_escape')[0]).toMatchObject({ skill: 'athletics', total: 15, success: true });
    expect(ofType(esc.events, 'effect_ended').some((e) => e.effectId.startsWith('yardim-kontrol:') && e.reason === 'used')).toBe(true);
    expect(helpEff(esc.state)).toBeUndefined();
    // Zar önizleme kartı: "Yardım: avantaj".
    expect(helpNotes(esc.events, 'A')).toEqual([{ kind: 'adv' }]);
  });

  it('yardımsız aynı zar normal (ilk zar); yardım başka beceride işlemez', () => {
    const s = end(start(), 'H');
    expect(ofType(run(s, { type: 'escape', actorId: 'A' } as Command, P1, scripted([20, 3], [20, 15])).events, 'grapple_escape')[0]).toMatchObject({ total: 3, success: false });
    const med = end(help(start(), 'medicine').state, 'H');
    const r = run(med, { type: 'escape', actorId: 'A' } as Command, P1, scripted([20, 3], [20, 15]));
    expect(ofType(r.events, 'grapple_escape')[0]).toMatchObject({ total: 3 });
    expect(helpEff(r.state)).toMatchObject({ helpCheck: 'medicine' });
  });

  it('süre: kullanılmazsa yardım edenin sonraki turunun başında düşer', () => {
    let s = end(help(start()).state, 'H');
    s = end(s, 'A');
    expect(helpEff(s)).toBeDefined();
    s = end(s, 'E', GM);
    expect(s.combatants[s.order[s.turnIndex] as string]?.id).toBe('H');
    expect(helpEff(s)).toBeUndefined();
  });

  it('yetkin olmayan seçemez; kapsam dışı beceri ve kendine yardım reddedilir; 143 kural sürümünde yok', () => {
    const bad = (s: BattleState, skill: string, target = 'A') => execute(s, { type: 'help', actorId: 'H', targetId: target, skill } as Command, P1, scripted());
    expect(bad(start({ skills: {} }), 'athletics').ok).toBe(false);
    expect(bad(start({ skills: { perception: 4 } }), 'perception').ok).toBe(false);
    expect(bad(start({ skills: { athletics: 4 }, nonProfSkills: ['athletics'] }), 'athletics').ok).toBe(false);
    expect(bad(start(), 'athletics', 'H').ok).toBe(false);
    expect(bad(start(), 'athletics', 'E').ok).toBe(false);
    expect(bad(start({}, V - 1), 'athletics').ok).toBe(false);
    // Eski Yardım (beceri yok) aynen: düşman hedef.
    expect(execute(start(), { type: 'help', actorId: 'H', targetId: 'E' } as Command, P1, scripted()).ok).toBe(true);
    expect(HELP_CHECK_KEYS).toEqual(['athletics', 'acrobatics', 'medicine', 'investigation', 'thieves-tools']);
  });

  it('düşman tarafı da kullanır (Game Master): yakalanan düşmana dostu yardım eder', () => {
    const s0 = arena([E('E1', { skills: { athletics: 5 } }), E('E2', { effects: [web()] }), A()]);
    const r = run(s0, { type: 'help', actorId: 'E1', targetId: 'E2', skill: 'athletics' } as Command, GM);
    expect(helpEff(r.state, 'E2')).toMatchObject({ helpCheck: 'athletics', sourceId: 'E1' });
  });

  it('stabilize (Medicine) ve haritasız yükselme (Athletics) da yardımla avantajlı; alet yardımı Thieves\' Tools', () => {
    const dying = mk('D', { ownerId: 'p1', hp: 0, life: 'dying' });
    let s = arena([H({ skills: { medicine: 3 } }), A(), dying, E()]);
    s = end(run(s, { type: 'help', actorId: 'H', targetId: 'A', skill: 'medicine' } as Command).state, 'H');
    const st = run(s, { type: 'stabilize', actorId: 'A', targetId: 'D' } as Command, P1, scripted([20, 2], [20, 12]));
    expect(ofType(st.events, 'stabilized')[0]).toMatchObject({ natural: 12, success: true });
    expect(helpEff(st.state)).toBeUndefined();
    expect(proficientIn(mk('X', { toolProfs: ['thieves-tools'] }), 'thieves-tools')).toBe(true);
    expect(proficientIn(mk('X'), 'thieves-tools')).toBe(false);
  });
});

describe('BECERI-SRD D2–D9 (144; 143 eski)', () => {
  it('D2 haritasız yükselme: Athletics (en iyi Athletics/Acrobatics değil)', () => {
    const a = A({ skills: { acrobatics: 6 }, climbMod: 6 });
    const cmd = { type: 'change_height', actorId: 'A', toHeight: 1 } as Command;
    const hc = (ver: number) => ofType(run(arena([a, E()], ver), cmd, P1, scripted([20, 8])).events, 'height_changed')[0]?.check;
    expect(hc(V)).toMatchObject({ natural: 8, total: 8, dc: 12 });
    expect(hc(V - 1)).toMatchObject({ natural: 8, total: 14 });
  });

  it('D3 stabilize: Medicine bonusu ortak yoldan (Jack of All Trades)', () => {
    const dying = mk('D', { ownerId: 'p1', hp: 0, life: 'dying' });
    const st = (ver: number) => ofType(run(arena([A({ jack: 1 }), dying, E()], ver), { type: 'stabilize', actorId: 'A', targetId: 'D' } as Command, P1, scripted([20, 9])).events, 'stabilized')[0];
    expect(st(V)).toMatchObject({ natural: 9, success: true });
    expect(st(V - 1)).toMatchObject({ natural: 9, success: false });
  });

  it('D4 canavar yakalaması + Restrained: Athletics ya da Acrobatics, iyisi', () => {
    const a = A({ skills: { acrobatics: 5 }, effects: [web({ skills: ['athletics', 'acrobatics'] })] });
    const esc = (ver: number) => ofType(run(arena([a, E()], ver), { type: 'escape', actorId: 'A' } as Command, P1, scripted([20, 8])).events, 'grapple_escape')[0];
    expect(esc(V)).toMatchObject({ skill: 'acrobatics', total: 13, success: true });
    expect(esc(V - 1)).toMatchObject({ skill: 'athletics', total: 8, success: false });
  });

  it('D5 lav atlayışı ortak yoldan: Poisoned dezavantajlı (143 ham zar)', () => {
    const risk = { over: [], skill: 'athletics', dc: 10, bonus: 2, pSafe: 0, pBurn: 0, pFall: 0, onFail: { damage: '1d6', damageType: 'fire' }, fall: 'deadly' } as JumpRisk;
    const s = (ver: number) => arena([A({ conditions: ['Poisoned'] }), E()], ver);
    expect(rollJump(risk, s(V), scripted([20, 15], [20, 3]), s(V).combatants.A)).toMatchObject({ natural: 3, outcome: 'burned' });
    expect(rollJump(risk, s(V - 1), scripted([20, 15], [20, 3]), s(V - 1).combatants.A)).toMatchObject({ natural: 15, outcome: 'safe' });
  });

  it('D6/D7 pasif beceri: 10 + bonus, avantaj +5 / dezavantaj −5 (Poisoned)', () => {
    const s = arena([A({ skills: { insight: 4 } }), A({ id: 'B', skills: { insight: 4 }, conditions: ['Poisoned'] } as never), E()]);
    expect(passiveSkill(s, s.combatants.A as Combatant, 'insight')).toBe(14);
    expect(passiveSkill(s, s.combatants.B as Combatant, 'insight')).toBe(9);
  });

  it('D8 beceri anahtarı normalleşir (SRD adı, kimlik); yetenek adı beceri değil', () => {
    expect(skillKeyOf('Insight')).toBe('insight');
    expect(skillKeyOf('Sleight of Hand')).toBe('sleightOfHand');
    expect(skillKeyOf('animalHandling')).toBe('animalHandling');
    expect(skillKeyOf('wis')).toBeNull();
  });

  it('D9 Reliable Talent yalnız yetkin beceride (alt soy eki değil) ve alet yetkinliğinde', () => {
    const rogue = mk('R', { traits: ['reliable-talent'], skills: { stealth: 5, perception: 1 }, nonProfSkills: ['perception'], toolProfs: ['thieves-tools'] });
    expect(checkNatural(rogue, 'stealth', 3)).toBe(10);
    expect(checkNatural(rogue, 'perception', 3)).toBe(3);
    expect(checkNatural(rogue, 'thieves-tools', 3)).toBe(10);
    // 143 ve altı savaşta liste taşınmaz (eski kural: `skills` tablosundaki her beceri).
    const p = mk('R', { ownerId: 'p1', nonProfSkills: ['perception'] });
    expect(arena([p, E()], V).combatants.R?.nonProfSkills).toEqual(['perception']);
    expect(arena([p, E()], V - 1).combatants.R?.nonProfSkills).toBeUndefined();
  });
});
