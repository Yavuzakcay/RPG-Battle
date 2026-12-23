/**
 * Görev TARAF-KILIDI (kural sürümü 175): bir tarafın ayakta ve özgür üyesi kalmamışsa yönetilen üyesi kendi turunun sonunda yönetim
 * etkisinin kurtarmasını yeniden atar. Kurtarmanın sonucu ±30 değiştiriciden (DC 30 / 16), zar bağımsız.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { setLang } from '../i18n';
import { describeEvent } from '../ui/log';
import { chooseCommand } from './ai';
import { currentActorId, winnerOf } from './common';
import { execute } from './commands';
import { GM, P1, mk } from './fixtures';
import { caster, field, run } from './k19spells.test';
import { applyEvents, replay } from './reduce';
import { seededRng } from '../rules/dice';
import { contextFor } from '../ui/session';
import { yonetimKurtarmasi } from './tarafKilidi';
import { TARAF_KILIDI_LABEL } from './tarafKilidiSurum';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';

const bad = { str: -30, dex: -30, con: -30, int: -30, wis: -30, cha: -30 };
const good = { ...bad, wis: 30 };
const h = (col: number, row: number) => ({ col, row });
const foe = (id: string, p: Partial<Combatant> = {}) => mk(id, { side: 'enemies', hp: 90, maxHp: 90, saves: bad, creatureType: 'humanoid', ...p });
const dost = (id: string, p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p2', hp: 90, maxHp: 90, saves: bad, creatureType: 'humanoid', ...p });
const POS: Record<string, { col: number; row: number }> = { A: h(3, 3), B: h(9, 1), F0: h(8, 3), F1: h(9, 5), X: h(8, 3) };
const sahnele = (parts: Combatant[], v: number) => field(parts, Object.fromEntries(parts.map((c) => [c.id, POS[c.id] ?? h(1, 1)])), v);
const kur = (s: BattleState, id: string, saves: Combatant['saves']): BattleState => ({ ...s, combatants: { ...s.combatants, [id]: { ...(s.combatants[id] as Combatant), saves } } });
/** `id`'nin turunu bitirir (sıra ona alınır); olaylar baştan oynatılınca aynı durum. */
function bitir(s0: BattleState, id: string) {
  const s = { ...s0, turnIndex: s0.order.indexOf(id) };
  const c = s.combatants[id] as Combatant;
  const r = execute(s, { type: 'end_turn', actorId: id }, c.side === 'enemies' ? GM : { ...P1, playerId: c.ownerId }, () => 0.5);
  if (!r.ok) throw new Error(r.error);
  expect(replay([{ type: 'battle_started', state: s }, ...r.events] as BattleEvent[])).toEqual(r.state);
  return r;
}
const kilit = (evs: BattleEvent[]) => evs.filter((e): e is Extract<BattleEvent, { type: 'save_resolved' }> => e.type === 'save_resolved' && e.label.startsWith(TARAF_KILIDI_LABEL));

/** Düşman büyücü X, partinin tek üyesi A'yı Dominate Person ile yönetir (gerçek büyü). */
const dominate = (v: number, ek: Combatant[] = []) => run(sahnele([caster({ id: 'X', name: 'X', side: 'enemies', ownerId: '', spellNames: ['Dominate Person'], hp: 90, maxHp: 90 }), dost('A'), ...ek], v),
  { type: 'cast_spell', actorId: 'X', spellName: 'Dominate Person', targetId: 'A', slotLevel: 5 }).state;
/** Parti büyücüsü A, düşmanı F0'ı Charm Person ile yönetir (gerçek büyü). */
const charm = (v: number, ek: Combatant[] = []) => run(sahnele([caster({ spellNames: ['Charm Person'], hp: 90, maxHp: 90 }), foe('F0'), ...ek], v),
  { type: 'cast_spell', actorId: 'A', spellName: 'Charm Person', targetId: 'F0', slotLevel: 1 }).state;

afterEach(() => { setLang('tr'); });

describe('TARAF-KILIDI: son üye yönetiliyor', () => {
  it('son parti üyesi Dominate: her tur sonunda bir WIS kurtarması (aynı DC); tutmazsa savaş sürer, tutarsa asıl tarafına döner', () => {
    const s = dominate(175);
    expect([s.combatants.A?.side, winnerOf(s)]).toEqual(['enemies', null]);
    const r = bitir(s, 'A');
    expect(kilit(r.events)).toHaveLength(1);
    expect(kilit(r.events)[0]).toMatchObject({ actorId: 'X', targetId: 'A', ability: 'wis', dc: 30, success: false });
    expect([r.state.combatants.A?.side, r.state.status]).toEqual(['enemies', 'active']);
    // Kurtulana dek yinelenir.
    const r2 = bitir(kur(r.state, 'A', good), 'A');
    expect(kilit(r2.events)).toHaveLength(1);
    expect(r2.events.some((e) => e.type === 'effect_ended' && e.targetId === 'A' && e.reason === 'save')).toBe(true);
    expect([r2.state.combatants.A?.side, r2.state.combatants.A?.allegiance, r2.state.status]).toEqual(['party', undefined, 'active']);
  });
  it('son düşman Charm Person: DC etkiye yazılır; tutarsa düşman tarafına döner', () => {
    const s = charm(175);
    const e = s.combatants.F0?.effects?.find((x) => x.dominate) as ActiveEffect;
    expect(yonetimKurtarmasi(e)).toEqual({ ability: 'wis', dc: 30 });
    expect(kilit(bitir(s, 'F0').events)[0]).toMatchObject({ dc: 30, success: false });
    const r = bitir(kur(s, 'F0', good), 'F0');
    expect([r.state.combatants.F0?.side, r.state.status]).toEqual(['enemies', 'active']);
  });
  it('yönetilen birden çok üye: her biri kendi turunda', () => {
    const s = applyEvents(charm(175, [foe('F1')]), [{ type: 'effect_added', targetId: 'F1', effect: { ...(charm(175).combatants.F0?.effects?.find((x) => x.dominate) as ActiveEffect) } }]);
    expect(kilit(bitir(s, 'F0').events).map((e) => e.targetId)).toEqual(['F0']);
    expect(kilit(bitir(s, 'F1').events).map((e) => e.targetId)).toEqual(['F1']);
  });
  it('174: ek kurtarma yok, etkide yeni alan yok', () => {
    expect(kilit(bitir(kur(dominate(174), 'A', good), 'A').events)).toHaveLength(0);
    const s = charm(174);
    expect(s.combatants.F0?.effects?.find((x) => x.dominate)).not.toHaveProperty('yonetimSave');
    expect(kilit(bitir(kur(s, 'F0', good), 'F0').events)).toHaveLength(0);
  });
});

describe('TARAF-KILIDI: kilit yokken büyülerin kendi kuralı', () => {
  it('özgür üye ayaktayken ek kurtarma yok; o düşünce başlar', () => {
    const s = dominate(175, [dost('B')]);
    expect(kilit(bitir(kur(s, 'A', good), 'A').events)).toHaveLength(0);
    const dustu = { ...s, combatants: { ...s.combatants, B: { ...(s.combatants.B as Combatant), hp: 0, life: 'dying' as const } } };
    expect(kilit(bitir(dustu, 'A').events)).toHaveLength(1);
    const c = charm(175, [foe('F1')]);
    expect(kilit(bitir(kur(c, 'F0', good), 'F0').events)).toHaveLength(0);
  });
  it('yalnız çağrı ayaktaysa taraf özgür sayılmaz (`winnerOf` gibi)', () => {
    const s = dominate(175, [dost('B', { summon: { by: 'A', spellId: 'find-familiar', spell: 'Find Familiar', turn: 'own', level: 1 } })]);
    expect(kilit(bitir(s, 'A').events)).toHaveLength(1);
  });
  it('etkinin kendi tur sonu kurtarması varsa aynı turda ikinci kez atılmaz; DC\'si olmayan etki atmaz', () => {
    const s = dominate(175);
    const ile = (p: Partial<ActiveEffect>) => ({ ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), effects: s.combatants.A?.effects?.map((e) => (e.dominate ? { ...e, damageSave: undefined, ...p } : e)) } } }) as BattleState;
    const r = execute({ ...ile({ repeatSave: { ability: 'wis', dc: 30 } }), turnIndex: 1 }, { type: 'end_turn', actorId: 'A' }, GM, () => 0.5);
    if (!r.ok) throw new Error(r.error);
    expect([kilit(r.events).length, r.events.filter((e) => e.type === 'effect_tick' && e.targetId === 'A').length]).toEqual([0, 1]);
    const r2 = execute({ ...ile({}), turnIndex: 1 }, { type: 'end_turn', actorId: 'A' }, GM, () => 0.5);
    if (!r2.ok) throw new Error(r2.error);
    expect(kilit(r2.events)).toHaveLength(0);
  });
  it('Magic Resistance büyüden gelen yönetimde geçerli (olağan avantaj)', () => {
    const s = charm(175);
    const mr = { ...s, combatants: { ...s.combatants, F0: { ...(s.combatants.F0 as Combatant), effects: [...(s.combatants.F0?.effects ?? []), { id: 'mr', name: 'Magic Resistance', sourceId: 'F0', saveAdvAgainst: ['spell'] } as ActiveEffect] } } };
    const ek = (x: BattleState) => { const e = kilit(bitir(x, 'F0').events)[0]; return (e?.d20.length ?? 0) + (e?.bonusDice?.length ?? 0); };
    expect(ek(mr)).toBeGreaterThan(ek(s));
  });
});

describe('TARAF-KILIDI: zihin atlama (Zihin Bükücü)', () => {
  const sahne = (v: number, ek: Combatant[] = []) => {
    const s = sahnele([foe('X', { bossProfil: { zihinAtlama: { dc: 16, yetenek: 'wis' } } as Combatant['bossProfil'] }), dost('A'), ...ek], v);
    return applyEvents(s, [{ type: 'mind_jump', jumperId: 'X', fromId: null, targetId: 'A', success: true, round: 1, label: 'Zihin Atlama' }]);
  };
  it('175: son üye konak olunca savaş hemen bitmez; tur sonu kurtarması tutarsa zihin bedenine döner', () => {
    const s = sahne(175);
    expect([s.combatants.A?.side, winnerOf(s)]).toEqual(['enemies', null]);
    const r = bitir(s, 'A');
    expect(kilit(r.events)[0]).toMatchObject({ actorId: 'X', targetId: 'A', dc: 16, success: false });
    expect(r.state.status).toBe('active');
    const r2 = bitir(kur(s, 'A', good), 'A');
    expect(r2.events.some((e) => e.type === 'mind_returned')).toBe(true);
    expect([r2.state.combatants.A?.side, r2.state.combatants.X?.zihin?.konak, r2.state.status]).toEqual(['party', undefined, 'active']);
  });
  it('174: konak tarafını ayakta tutmaz (savaş biter); 175\'te özgür üye varken ek kurtarma yok', () => {
    expect(winnerOf(sahne(174))).toBe('enemies');
    expect(kilit(bitir(kur(sahne(175, [dost('B')]), 'A', good), 'A').events)).toHaveLength(0);
  });
});

describe('TARAF-KILIDI: yapay zekâ ile oynanan savaş artık kilitlenmiyor', () => {
  /** Charm Person altındaki son düşman; iki tarafı da yapay zekâ oynar, 20 tur sınırı. */
  const oyna = (v: number, tohum: number) => {
    const s0 = charm(v);
    let s = kur(s0, 'F0', { ...bad, wis: 0 });
    s = { ...s, combatants: { ...s.combatants, F0: { ...(s.combatants.F0 as Combatant), effects: s.combatants.F0?.effects?.map((e) => (e.yonetimSave ? { ...e, yonetimSave: { ability: 'wis' as const, dc: 13 } } : e)) } } };
    const rng = seededRng(tohum);
    let kurtuldu = false;
    for (let g = 0; g < 400 && s.status === 'active' && s.round <= 20 && !kurtuldu; g++) {
      const a = currentActorId(s) as string;
      let r = execute(s, chooseCommand(s), contextFor(s, a), rng);
      if (!r.ok) r = execute(s, { type: 'end_turn', actorId: a }, contextFor(s, a), rng);
      if (!r.ok) throw new Error(r.error);
      s = r.state;
      kurtuldu = s.combatants.F0?.side === 'enemies';
    }
    return kurtuldu || s.status !== 'active';
  };
  it('175: 20 tur içinde kurtulur; 174: 20 turda hâlâ kilitli', () => {
    expect([1, 2, 3].map((t) => oyna(175, t))).toEqual([true, true, true]);
    expect(oyna(174, 1)).toBe(false);
  });
});

describe('TARAF-KILIDI: günlük', () => {
  it('neden tek satırda, TR ve EN', () => {
    const satir = (s: BattleState, id: string) => { const r = bitir(s, id); return describeEvent(kilit(r.events)[0] as BattleEvent, r.state); };
    expect(satir(dominate(175), 'A')).toContain('Dominate Person (yeniden kurtarma: partinin ayakta ve özgür üyesi kalmadı)');
    expect(satir(charm(175), 'F0')).toContain('Charm Person (yeniden kurtarma: düşmanın ayakta ve özgür üyesi kalmadı)');
    setLang('en');
    expect(satir(dominate(175), 'A')).toContain('Dominate Person (repeated save: the party has no free member left standing)');
  });
});
