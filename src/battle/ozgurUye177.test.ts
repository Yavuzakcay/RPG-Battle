/**
 * Görev OZGUR-UYE (kural sürümü 177; ev kuralı, kullanıcı kararı): karşı tarafın yönettiği üye tarafını ayakta tutmaz; ayakta ve özgür
 * üyesi kalmayan taraf hemen yenilir. 175–176 ek kurtarma kuralıyla (`tarafKilidi.test.ts`), 174 ve altı eskisi gibi.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { setLang, t } from '../i18n';
import { demoCharacters } from '../screens/fixtures';
import { applyBattleResult } from '../app/partyStatus';
import { battleEnemyXp } from '../app/seruvenBattle';
import { battleSummary } from '../app/setup';
import { describeEvent } from '../ui/log';
import { ozgurUyesizBitti, winnerOf } from './common';
import { execute } from './commands';
import { GM, P1, mk } from './fixtures';
import { caster, field, run } from './k19spells.test';
import { applyEvents, replay } from './reduce';
import { TARAF_KILIDI_LABEL } from './tarafKilidiSurum';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';

const bad = { str: -30, dex: -30, con: -30, int: -30, wis: -30, cha: -30 };
const h = (col: number, row: number) => ({ col, row });
const foe = (id: string, p: Partial<Combatant> = {}) => mk(id, { side: 'enemies', hp: 90, maxHp: 90, saves: bad, creatureType: 'humanoid', ...p });
const dost = (id: string, p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p2', hp: 90, maxHp: 90, saves: bad, creatureType: 'humanoid', ...p });
const POS: Record<string, { col: number; row: number }> = { A: h(3, 3), B: h(9, 1), F0: h(8, 3), F1: h(9, 5), X: h(8, 3) };
const sahnele = (parts: Combatant[], v: number) => field(parts, Object.fromEntries(parts.map((c) => [c.id, POS[c.id] ?? h(1, 1)])), v);
/** Düşman büyücü X, A'yı Dominate Person ile yönetir (gerçek büyü). */
const dominate = (v: number, ek: Combatant[] = [], oyun: Partial<BattleState> = {}) => run({ ...sahnele([caster({ id: 'X', name: 'X', side: 'enemies', ownerId: '', spellNames: ['Dominate Person'], hp: 90, maxHp: 90 }), dost('A'), ...ek], v), ...oyun },
  { type: 'cast_spell', actorId: 'X', spellName: 'Dominate Person', targetId: 'A', slotLevel: 5 });
/** Parti büyücüsü A, F0'ı Charm Person ile yönetir (gerçek büyü). */
const charm = (v: number, ek: Combatant[] = [], f0: Partial<Combatant> = {}) => run(sahnele([caster({ spellNames: ['Charm Person'], hp: 90, maxHp: 90 }), foe('F0', f0), ...ek], v),
  { type: 'cast_spell', actorId: 'A', spellName: 'Charm Person', targetId: 'F0', slotLevel: 1 });
const bitis = (evs: BattleEvent[]) => evs.filter((e) => e.type === 'battle_finished');
const dusur = (s: BattleState, id: string): BattleState => ({ ...s, combatants: { ...s.combatants, [id]: { ...(s.combatants[id] as Combatant), hp: 0, life: 'dying' } } });
const turBitir = (s: BattleState, id: string) => {
  const c = s.combatants[id] as Combatant; const s1 = { ...s, turnIndex: s.order.indexOf(id) };
  const r = execute(s1, { type: 'end_turn', actorId: id }, c.side === 'enemies' ? GM : { ...P1, playerId: c.ownerId }, () => 0.5);
  if (!r.ok) throw new Error(r.error);
  expect(replay([{ type: 'battle_started', state: s1 }, ...r.events] as BattleEvent[])).toEqual(r.state);
  return r;
};

afterEach(() => { setLang('tr'); });

describe('OZGUR-UYE: ayakta özgür üyesi kalmayan taraf yenilir', () => {
  it('son parti üyesi Dominate: o anda yenilgi; 175–176 ve 174\'te savaş sürer', () => {
    const r = dominate(177);
    expect([r.state.status, r.state.winner, bitis(r.events).length]).toEqual(['finished', 'enemies', 1]);
    expect(r.state.combatants.A?.hp).toBe(90);
    for (const v of [174, 175, 176]) expect([dominate(v).state.status, bitis(dominate(v).events).length], `sürüm ${v}`).toEqual(['active', 0]);
  });
  it('son düşman Charm Person: o anda zafer', () => {
    const r = charm(177);
    expect([r.state.status, r.state.winner]).toEqual(['finished', 'party']);
    expect(charm(176).state.status).toBe('active');
  });
  it('özgür üye varken savaş sürer, ek kurtarma yok; o düşünce biter', () => {
    const s = dominate(177, [dost('B')]).state;
    expect([s.status, winnerOf(s)]).toEqual(['active', null]);
    expect(turBitir(s, 'A').events.some((e) => e.type === 'save_resolved' && e.label.startsWith(TARAF_KILIDI_LABEL))).toBe(false);
    expect(winnerOf(dusur(s, 'B'))).toBe('enemies');
    expect(charm(177, [foe('F1')]).state.status).toBe('active');
    expect(winnerOf(dusur(charm(177, [foe('F1')]).state, 'F1'))).toBe('party');
  });
  it('yöneten düşerse üye özgür: taraf yenilmez', () => {
    const s = dominate(177, [dost('B'), foe('F1')]).state;
    expect(winnerOf(dusur(dusur(s, 'B'), 'X'))).toBe(null);
  });
  it('yönetim etkisi 174 ile aynı (175\'in ek alanı yazılmaz)', () => {
    const etki = (v: number) => charm(v, [foe('F1')]).state.combatants.F0?.effects?.find((e) => e.dominate) as ActiveEffect;
    expect(etki(177)).toEqual(etki(174));
    expect(etki(177)).not.toHaveProperty('yonetimSave');
    expect(etki(176)).toHaveProperty('yonetimSave');
  });
  it('taraf değiştirme anahtarı kapalıyken etki yalnız Charmed: taraf ayakta', () => {
    const s0 = sahnele([caster({ spellNames: ['Charm Person'], hp: 90, maxHp: 90 }), foe('F0')], 177);
    const s = { ...s0, map: { ...s0.map, ruleToggles: { allegianceSwap: false } } } as BattleState;
    expect(run(s, { type: 'cast_spell', actorId: 'A', spellName: 'Charm Person', targetId: 'F0', slotLevel: 1 }).state.status).toBe('active');
  });
  it('hedefler önce: başarısızlık koşulu gerçekleşmişse son düşmanı büyülemek zafer getirmez', () => {
    const s = dusur(charm(177, [foe('F1'), dost('B')]).state, 'B');
    const son = dusur(s, 'F1');
    expect(winnerOf(son)).toBe('party');
    expect(winnerOf({ ...son, goals: { list: [], mode: 'all', fail: [{ kind: 'down', ids: ['B'] }] } } as unknown as BattleState)).toBe('enemies');
  });
});

describe('OZGUR-UYE: zihin atlama (Mora) 174\'teki gibi', () => {
  const sahne = (v: number, ek: Combatant[] = []) => sahnele([foe('X', { bossProfil: { zihinAtlama: { dc: 16, yetenek: 'wis' } } as Combatant['bossProfil'] }), dost('A'), ...ek], v);
  const atla = (v: number, ek: Combatant[] = []) => { const r = execute(sahne(v, ek), { type: 'mind_jump', actorId: 'X' }, GM, () => 0.5); if (!r.ok) throw new Error(r.error); return r; };
  it('son özgür üyeye atlayınca o anda kazanır (174 = 177); 175\'te sürer; özgür üye varken sürer', () => {
    for (const v of [174, 177]) expect([atla(v).state.status, atla(v).state.winner], `sürüm ${v}`).toEqual(['finished', 'enemies']);
    expect(atla(177).events).toEqual(atla(174).events);
    expect(atla(175).state.status).toBe('active');
    expect(atla(177, [dost('B')]).state.status).toBe('active');
  });
  it('neden günlükte: 177\'de yazılır, 174\'te yazılmaz', () => {
    const satir = (v: number) => { const r = atla(v); return describeEvent(bitis(r.events)[0] as BattleEvent, r.state); };
    expect(satir(177)).toBe('Savaş bitti: düşmanlar kazandı. Ayakta özgür üye kalmadı.');
    expect(satir(174)).toBe('Savaş bitti: düşmanlar kazandı.');
  });
});

describe('OZGUR-UYE: neden, TR ve EN', () => {
  it('günlük satırı ve sonuç ekranının metni', () => {
    const satir = (r: { events: BattleEvent[]; state: BattleState }) => describeEvent(bitis(r.events)[0] as BattleEvent, r.state);
    expect(satir(dominate(177))).toBe('Savaş bitti: düşmanlar kazandı. Ayakta özgür üye kalmadı.');
    expect(satir(charm(177))).toBe('Savaş bitti: parti kazandı. Ayakta özgür üye kalmadı.');
    setLang('en');
    expect(satir(dominate(177))).toBe('Battle over: the enemies won. No free member left standing.');
    expect(t().log.ozgurUyeYok).toBe('No free member left standing');
  });
  it('taraf düşerek yenildiyse neden yazılmaz', () => {
    const s = dusur(sahnele([caster(), foe('F0')], 177), 'F0');
    const r = applyEvents(s, [{ type: 'battle_finished', winner: 'party' }]);
    expect(ozgurUyesizBitti(r)).toBe(false);
  });
});

describe('OZGUR-UYE: savaş sonu yazımı asıl tarafla', () => {
  const kayit = (id: string) => ({ ...demoCharacters()[0]!, id });
  it('yönetilirken yenilen karakterin canı kâğıda yazılır', () => {
    const s = dominate(177).state;
    const yarali = { ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), hp: 7 } } };
    expect([yarali.combatants.A?.side, yarali.combatants.A?.ownerId]).toEqual(['enemies', '']);
    expect(applyBattleResult([kayit('p2')], yarali)[0]?.status?.hp).toBe(7);
  });
  it('büyülenmiş düşman karakterin yerine yazılmaz; XP\'si sayılır; özette düşman satırında', () => {
    const s0 = charm(177, [], { monsterId: 'goblin-warrior', hp: 5 }).state;
    // Büyülenen düşman sırada önce gelse de karakter kendi savaşçısından okunur.
    const s = { ...s0, combatants: { F0: s0.combatants.F0, A: s0.combatants.A } } as BattleState;
    expect(s.combatants.F0).toMatchObject({ side: 'party', ownerId: 'p1' });
    expect(applyBattleResult([kayit('p1')], s)[0]?.status?.hp).toBe(90);
    expect(battleEnemyXp(s)).toBeGreaterThan(0);
    expect(battleSummary([], s).rows.find((r) => r.id === 'F0')?.side).toBe('enemies');
  });
});
