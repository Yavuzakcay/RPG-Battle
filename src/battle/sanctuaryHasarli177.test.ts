/**
 * Görev SANCTUARY-HASARLI (kural sürümü 177): SRD 5.2.1 Sanctuary yalnız saldırı zarını ve hasarlı büyüyü sorar; hasarsız hedefli büyü
 * korumaya takılmaz. Bayraksız koruma (paket `saldirmadanSave`: Taçlı Dokunulmazlık) 174'ün kapsamıyla aynen. 176 ve altı aynen.
 */
import { describe, expect, it } from 'vitest';
import bard from '../../icerik/ek-bard.json';
import { spells } from '../data';
import { execute } from './commands';
import { castWithoutAction } from './eylemsizBuyu';
import { GM, P1, mk, sword } from './fixtures';
import { caster, field, run } from './k19spells.test';
import { hasarliBuyu } from './korumaVurus';
import { passiveBody } from './paket/core';
import { replay } from './reduce';
import { S177_VERSION } from './s177Surum';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from './types';

const bad = { str: -30, dex: -30, con: -30, int: -30, wis: -30, cha: -30 };
const h = (col: number, row: number) => ({ col, row });
const rapier: AttackOption = { ...sword, label: 'Rapier', weaponId: 'rapier', attackBonus: 30, damage: '1d8+5', damageType: 'piercing' };
const claw = { name: 'Pençe', bonus: 30, damageDice: '1d6', damageType: 'slashing', repeat: 1, ranged: false, reachFt: 5, text: '' };
const BUYULER = ['Sanctuary', 'Fire Bolt', 'Magic Missile', 'Hold Person', 'Command', 'Bane', 'Bestow Curse', 'Charm Person', 'Phantasmal Force', 'Power Word Kill', 'Chromatic Orb'];
const SLOT = [4, 3, 3, 3, 3, 1, 1, 1, 1];

/** Düşman büyücü F0'ın turu; A gerçek Sanctuary büyüsüyle (ya da `bayraksiz` korumayla) korunuyor, C korunmuyor. */
function sahne(v: number, bayraksiz = false): BattleState {
  const s0 = field([caster({ spellNames: ['Sanctuary'], spellSlots: SLOT, hp: 300, maxHp: 300, ac: 5, saves: bad, creatureType: 'humanoid', weaponOptions: [rapier] }),
    mk('C', { ownerId: 'p2', hp: 300, maxHp: 300, ac: 5, saves: bad, creatureType: 'humanoid' }),
    caster({ id: 'F0', name: 'F0', side: 'enemies', ownerId: '', spellNames: BUYULER, spellSlots: SLOT, hp: 300, maxHp: 300, saves: bad, attacks: [claw], creatureType: 'humanoid' })],
  { A: h(4, 3), C: h(4, 5), F0: h(5, 3) }, v);
  const s = run(s0, { type: 'cast_spell', actorId: 'A', spellName: 'Sanctuary', targetIds: ['A'], slotLevel: 1 }).state;
  const A = s.combatants.A as Combatant;
  const effects = bayraksiz ? A.effects?.map((e) => (e.sanctuary ? { ...e, name: 'Taçlı Dokunulmazlık', sanctuary: { dc: e.sanctuary.dc } } : e)) : A.effects;
  return { ...s, turnIndex: s.order.indexOf('F0'), combatants: { ...s.combatants, A: { ...A, effects } } };
}
function yap(s: BattleState, cmd: Command): BattleEvent[] {
  const r = execute(s, cmd, (cmd as { actorId: string }).actorId === 'F0' ? GM : P1, () => 0.6);
  if (!r.ok) throw new Error(r.error);
  expect(replay([{ type: 'battle_started', state: s }, ...r.events] as BattleEvent[])).toEqual(r.state);
  return r.events;
}
const koruma = (evs: BattleEvent[]) => evs.filter((e) => e.type === 'sanctuary_save').length;
const buyu = (spellName: string, slotLevel?: number, ek: object = {}): Command => ({ type: 'cast_spell', actorId: 'F0', spellName, targetId: 'A', ...(spellName === 'Fire Bolt' ? {} : { targetIds: ['A'] }), ...(slotLevel ? { slotLevel } : {}), ...ek }) as Command;
const HASARSIZ: Array<[string, Command]> = [['Hold Person', buyu('Hold Person', 2)], ['Command', buyu('Command', 1, { choice: 'grovel' })], ['Bane', buyu('Bane', 1)], ['Charm Person', buyu('Charm Person', 1)]];
const HASARLI: Array<[string, Command]> = [['Fire Bolt', buyu('Fire Bolt')], ['Magic Missile', buyu('Magic Missile', 1)], ['Phantasmal Force', buyu('Phantasmal Force', 2)],
  ['pençe (monster_attack)', { type: 'monster_attack', actorId: 'F0', targetId: 'A', attackIndex: 0 }]];

describe('SANCTUARY-HASARLI: SRD Sanctuary', () => {
  it('sürüm sabiti; etkide bayrak yalnız 177+', () => {
    expect(S177_VERSION).toBe(177);
    const etki = (v: number) => sahne(v).combatants.A?.effects?.find((e) => e.sanctuary)?.sanctuary;
    expect(etki(177)).toEqual({ dc: 30, yalnizHasarli: true });
    expect(etki(176)).toEqual({ dc: 30 });
  });
  for (const [ad, cmd] of HASARSIZ) it(`hasarsız ${ad}: 177'de korumaya takılmaz, hedefine işler; 176'da sorulur`, () => {
    const evs = yap(sahne(177), cmd);
    expect(koruma(evs)).toBe(0);
    expect(evs.some((e) => (e.type === 'save_resolved' || e.type === 'effect_added' || e.type === 'condition_changed') && e.targetId === 'A')).toBe(true);
    expect(koruma(yap(sahne(176), cmd))).toBe(1);
  });
  for (const [ad, cmd] of HASARLI) it(`${ad}: 176'da da 177'de de sorulur`, () => {
    for (const v of [176, 177]) expect(koruma(yap(sahne(v), cmd)), `sürüm ${v}`).toBe(1);
  });
  it('Power Word Kill hasarlı (12d12): 177 sorar, 176 sormuyordu', () => {
    expect(koruma(yap(sahne(177), buyu('Power Word Kill', 9)))).toBe(1);
    expect(koruma(yap(sahne(176), buyu('Power Word Kill', 9)))).toBe(0);
  });
  it('kurtarmayı bu tur kaçırmış saldıran hasarsız büyüyü aynı korunana yine yapabilir', () => {
    const s = sahne(177);
    const r = execute(s, buyu('Fire Bolt'), GM, () => 0.6);
    if (!r.ok) throw new Error(r.error);
    const F0 = r.state.combatants.F0 as Combatant;
    const s2: BattleState = { ...r.state, combatants: { ...r.state.combatants, F0: { ...F0, economy: { ...F0.economy, action: false } } } };
    expect(F0.sanctuaryLost?.ids).toEqual(['A']);
    expect(koruma(yap(s2, buyu('Command', 1, { choice: 'grovel' })))).toBe(0);
  });
  it('eylemsiz yol (efsanevi eylem, canavar yeteneği): Power Word Kill yalnız SRD Sanctuary\'de sorulur, Hold Person hiç', () => {
    const at = (bayraksiz: boolean, ad: string, level: number) => { const s = sahne(177, bayraksiz); return koruma(castWithoutAction(s, s.combatants.F0 as Combatant, ad, { targetId: 'A' }, () => 0.6, { level }) ?? []); };
    expect([at(false, 'Power Word Kill', 9), at(true, 'Power Word Kill', 9), at(false, 'Guiding Bolt', 1), at(true, 'Guiding Bolt', 1)]).toEqual([1, 0, 1, 1]);
    expect([at(false, 'Hold Person', 2), at(true, 'Hold Person', 2)]).toEqual([0, 0]);
  });
});

describe('SANCTUARY-HASARLI: Taçlı Dokunulmazlık (Fettan) aynen', () => {
  for (const [ad, cmd] of [...HASARSIZ, ...HASARLI]) it(`bayraksız koruma ${ad}: 174 = 177, olaylar birebir aynı`, () => {
    const olay = (v: number) => yap(sahne(v, true), cmd);
    expect(koruma(olay(177))).toBe(1);
    expect(olay(177)).toEqual(olay(174));
  });
  it('Power Word Kill: bugünkü gibi sorulmaz', () => expect(koruma(yap(sahne(177, true), buyu('Power Word Kill', 9)))).toBe(0));
  it('paketteki iki özellik de bayraksız ilkelden gelir; bayrak yalnız SRD büyüsünde', () => {
    const oz = (bard as unknown as { subclasses: Array<{ id: string; features: Array<{ id: string; ilkeller?: Array<Record<string, unknown>> }> }> }).subclasses.find((s) => s.id === 'arzu-koleji')!.features;
    for (const id of ['buyulu-cazibe-aurasi', 'kirilmaz-hasmet']) {
      const p = oz.find((f) => f.id === id)?.ilkeller?.[0] as Record<string, unknown>;
      expect(p.tur).toBe('saldirmadanSave');
      expect(passiveBody(p as never, mk('X', { spellMod: 5 }), sahne(177))?.sanctuary).not.toHaveProperty('yalnizHasarli');
    }
    expect(spells.filter((s) => s.mechanics.effect?.sanctuaryHasarli).map((s) => s.id)).toEqual(['sanctuary']);
  });
});

describe('SANCTUARY-HASARLI: hasarlı büyü ölçütü', () => {
  it('kendisi hasar vermeyen hedefli büyüler hasarlı sayılmaz', () => {
    const s = sahne(177);
    for (const ad of ['Hold Person', 'Hold Monster', 'Blindness/Deafness', 'Banishment', 'Bestow Curse', 'Ray of Enfeeblement', 'Dominate Person', 'Flesh to Stone', 'Slow', 'Maze', 'Power Word Stun']) expect(hasarliBuyu(s, ad), ad).toBe(false);
    for (const ad of ['Fire Bolt', 'Magic Missile', 'Harm', 'Finger of Death', 'Befuddlement', 'Phantasmal Force', 'Phantasmal Killer', 'Power Word Kill', 'Disintegrate']) expect(hasarliBuyu(s, ad), ad).toBe(true);
  });
});
