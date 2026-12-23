/**
 * Görev SANCTUARY-MENZIL (kural sürümü 174), ikinci yarı: Sanctuary türü koruma saldırı zarı atan ya da hedefli hasarlı büyü yapan her
 * yolda sorulur (SRD 5.2.1); önce geçerlilik, sonra WIS kurtarması; başarısızsa yeni hedef ya da kayıp (tepki/hak harcanır). İtme,
 * yakalama, yalnız kurtarma attıran yetenek/saldırı ve alan sorulmaz. 173 ve altı: bu yollar korumayı hiç sormaz.
 */
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { combatantFromMonster } from './create';
import { legendaryEvents } from './boss';
import { replay } from './reduce';
import { strikeApi } from './reactionHooks';
import { castWithoutAction } from './eylemsizBuyu';
import { GM, P1, mk, sword } from './fixtures';
import { caster, field } from './k19spells.test';
import { getMonster } from '../data';
import type { Rng } from '../rules/dice';

/** Sabit zar: d20 = 13 (isabet; kurtarmanın sonucu ±30 değiştiriciden). */
const zar = (): Rng => () => 0.6;
import { FRESH_ECONOMY } from './types';
import type { ActiveEffect, AttackOption, BattleEvent, BattleState, Combatant, Command, Economy } from './types';

const bad = { str: -30, dex: -30, con: -30, int: -30, wis: -30, cha: -30 };
const good = { str: 30, dex: 30, con: 30, int: 30, wis: 30, cha: 30 };
const rapier: AttackOption = { ...sword, label: 'Rapier', weaponId: 'rapier', attackBonus: 30, damage: '1d8+5', damageType: 'piercing' };
const claw = { name: 'Pençe', bonus: 30, damageDice: '1d6', damageType: 'slashing', repeat: 1, ranged: false, reachFt: 5, text: '' };
const ward = (on: string): ActiveEffect => ({ id: 'spells:sanctuary', name: 'Sanctuary', sourceId: on, sanctuary: { dc: 15 } }) as unknown as ActiveEffect;
const h = (col: number, row: number) => ({ col, row });
type Pos = Record<string, { col: number; row: number }>;

/** Kurulu sahne: `korunan` Sanctuary altında, `aktor`un turu, `atan`ın kurtarmaları `kur`. */
function sahne(v: number, parts: Combatant[], pos: Pos, o: { korunan: string; aktor: string; atan: string; kur: typeof bad }): BattleState {
  const s = field(parts, pos, v);
  const combatants = { ...s.combatants };
  combatants[o.korunan] = { ...(combatants[o.korunan] as Combatant), effects: [...(combatants[o.korunan]?.effects ?? []), ward(o.korunan)] };
  combatants[o.atan] = { ...(combatants[o.atan] as Combatant), saves: o.kur };
  return { ...s, turnIndex: s.order.indexOf(o.aktor), combatants };
}
const foe = (id: string, p: Partial<Combatant> = {}) => mk(id, { side: 'enemies', hp: 200, maxHp: 200, saves: bad, attacks: [claw], creatureType: 'humanoid', ...p });
const hero = (p: Partial<Combatant> = {}) => caster({ hp: 200, maxHp: 200, ac: 5, saves: bad, weaponOptions: [rapier], ...p });
const eco = (p: Partial<Economy>): Economy => ({ ...FRESH_ECONOMY, ...p });
function yap(s: BattleState, cmd: Command, rng: Rng = zar()) {
  const r = execute(s, cmd, s.combatants[(cmd as { actorId: string }).actorId]?.side === 'enemies' ? GM : P1, rng);
  if (!r.ok) throw new Error(r.error);
  expect(replay([{ type: 'battle_started', state: s }, ...r.events] as BattleEvent[])).toEqual(r.state);
  return r;
}
const koruma = (evs: BattleEvent[]) => evs.filter((e) => e.type === 'sanctuary_save');
/** `atan`dan `korunan`a isabet/ıska ya da hasar olayı. */
const vuruldu = (evs: BattleEvent[], atan: string, hedef: string) => evs.some((e) => ((e.type === 'attack_resolved' || e.type === 'save_resolved') && e.actorId === atan && e.targetId === hedef)
  || (e.type === 'map_effect' && e.targetId === hedef && !!e.damage));

interface Yol { ad: string; atan: string; korunan: string; calis: (v: number, kur: typeof bad) => BattleEvent[]; harcandi?: (evs: BattleEvent[]) => boolean }
const tepki = (id: string) => (evs: BattleEvent[]) => evs.some((e) => e.type === 'reaction_used' && e.actorId === id);
const hazirla = (v: number, kur: typeof bad, response: Extract<Command, { type: 'ready' }>['response']) => {
  const s = sahne(v, [hero({ spellNames: ['Fire Bolt'] }), foe('F0')], { A: h(3, 3), F0: h(8, 3) }, { korunan: 'F0', aktor: 'A', atan: 'A', kur });
  let c = yap(s, { type: 'ready', actorId: 'A', trigger: 'erisime-girer', response }).state;
  c = yap(c, { type: 'end_turn', actorId: 'A' }).state;
  return yap(c, { type: 'move', actorId: 'F0', to: h(4, 3) }).events;
};
const efsane = (v: number, kur: typeof bad, id: string, action: string, pos = h(8, 3)) => {
  const boss = { ...combatantFromMonster(getMonster(id), { id: 'X', kuralSurumu: v }), side: 'enemies' as const };
  const s0 = sahne(v, [hero(), boss], { A: pos, X: h(7, 3) }, { korunan: 'A', aktor: 'A', atan: 'X', kur });
  // Legendary Resistance başarısız korumayı da başarıya çevirebilir (SRD); burada tükenmiş.
  const X = s0.combatants.X as Combatant;
  const s = { ...s0, combatants: { ...s0.combatants, X: { ...X, resources: { ...X.resources, legendaryResistance: 0 } } } };
  const evs = legendaryEvents(s, 'A', zar());
  expect(evs.find((e) => e.type === 'legendary_used')).toMatchObject({ actionId: action });
  return evs;
};

const YOLLAR: Yol[] = [
  { ad: 'Horde Breaker', atan: 'A', korunan: 'F0', harcandi: (evs) => evs.some((e) => e.type === 'trait_turn' && e.trait === 'horde-breaker'),
    calis: (v, kur) => yap(sahne(v, [hero({ traits: ['horde-breaker'], economy: eco({ action: true, lastTargetId: 'F1', attackedIds: ['F1'], lastWeapon: 'Rapier' } as Partial<Economy>) }), foe('F0'), foe('F1')],
      { A: h(3, 3), F0: h(4, 3), F1: h(4, 2) }, { korunan: 'F0', aktor: 'A', atan: 'A', kur }), { type: 'horde_breaker', actorId: 'A', targetId: 'F0', option: rapier }).events },
  { ad: 'fırsat saldırısı (silah)', atan: 'A', korunan: 'F0', harcandi: tepki('A'),
    calis: (v, kur) => yap(sahne(v, [hero(), foe('F0')], { A: h(3, 3), F0: h(4, 3) }, { korunan: 'F0', aktor: 'F0', atan: 'A', kur }), { type: 'move', actorId: 'F0', to: h(8, 3) }).events },
  { ad: 'fırsat saldırısı (canavar)', atan: 'F0', korunan: 'A', harcandi: tepki('F0'),
    calis: (v, kur) => yap(sahne(v, [hero(), foe('F0', { weaponOptions: [] })], { A: h(3, 3), F0: h(4, 3) }, { korunan: 'A', aktor: 'A', atan: 'F0', kur }), { type: 'move', actorId: 'A', to: h(1, 3) }).events },
  { ad: 'Hazırla: saldırı', atan: 'A', korunan: 'F0', harcandi: tepki('A'), calis: (v, kur) => hazirla(v, kur, { kind: 'attack', option: rapier }) },
  { ad: 'Hazırla: hedefli hasarlı büyü', atan: 'A', korunan: 'F0', harcandi: tepki('A'), calis: (v, kur) => hazirla(v, kur, { kind: 'spell', spellName: 'Fire Bolt' }) },
  { ad: 'canavar yeteneği (Storm Bolt)', atan: 'J', korunan: 'A', harcandi: (evs) => evs.some((e) => e.type === 'action_used' && e.actorId === 'J'),
    calis: (v, kur) => yap(sahne(v, [hero(), { ...combatantFromMonster(getMonster('djinni'), { id: 'J', kuralSurumu: v }), side: 'enemies' }], { A: h(3, 3), J: h(8, 3) }, { korunan: 'A', aktor: 'J', atan: 'J', kur }),
      { type: 'monster_ability', actorId: 'J', abilityId: 'storm-bolt', targetId: 'A' }).events },
  { ad: 'efsanevi ışın (Fiery Rays)', atan: 'X', korunan: 'A', calis: (v, kur) => efsane(v, kur, 'adult-red-dragon', 'fiery-rays', h(12, 3)) },
  { ad: 'efsanevi vuruş (Tarrasque)', atan: 'X', korunan: 'A', calis: (v, kur) => efsane(v, kur, 'tarrasque', 'onslaught') },
  { ad: 'kayıtlı tepki saldırısı (Retaliation, Riposte…)', atan: 'F0', korunan: 'A',
    calis: (v, kur) => { const s = sahne(v, [hero(), foe('F0')], { A: h(3, 3), F0: h(4, 3) }, { korunan: 'A', aktor: 'A', atan: 'F0', kur }); return strikeApi()!.strike(s, 'F0', 'A', zar()); } },
  { ad: 'Cleave (ikinci hedef)', atan: 'A', korunan: 'F0',
    calis: (v, kur) => yap(sahne(v, [hero(), foe('F1'), foe('F0', { hp: 50 })], { A: h(3, 3), F1: h(4, 3), F0: h(4, 4) }, { korunan: 'F0', aktor: 'A', atan: 'A', kur }),
      { type: 'attack', actorId: 'A', targetId: 'F1', option: { ...rapier, label: 'Greataxe', mastery: 'cleave' } }).events },
  { ad: 'Hellish Rebuke', atan: 'A', korunan: 'F0', harcandi: tepki('A'),
    calis: (v, kur) => yap(sahne(v, [hero({ reactions: [{ id: 'spells:hellish-rebuke', name: 'Hellish Rebuke', kind: 'rebuke', slot: true, save: 'dex' }] as unknown as Combatant['reactions'] }), foe('F0')], { A: h(3, 3), F0: h(4, 3) },
      { korunan: 'F0', aktor: 'F0', atan: 'A', kur }), { type: 'monster_attack', actorId: 'F0', targetId: 'A', attackIndex: 0 }).events },
  { ad: 'Spiritual Weapon sürdürme', atan: 'A', korunan: 'F0', harcandi: (evs) => evs.some((e) => e.type === 'action_used' && e.kind === 'bonus'),
    calis: (v, kur) => yap(sahne(v, [hero({ spellNames: ['Spiritual Weapon'], concentration: { spell: 'Spiritual Weapon', slotLevel: 2, turn: 'eski', pos: h(7, 3) } as Combatant['concentration'] }), foe('F0')], { A: h(3, 3), F0: h(8, 3) },
      { korunan: 'F0', aktor: 'A', atan: 'A', kur }), { type: 'spell_followup', actorId: 'A', targetId: 'F0' }).events },
  { ad: 'saklı büyünün ateşlenmesi', atan: 'A', korunan: 'F0', harcandi: (evs) => evs.some((e) => e.type === 'effect_ended' && e.effectId === 'pk-sakli:A'),
    calis: (v, kur) => yap(sahne(v, [hero({ spellNames: ['Fire Bolt'], effects: [{ id: 'pk-sakli:A', name: 'Saklı', sourceId: 'A', storedSpell: { spellName: 'Fire Bolt', slotLevel: null, cost: 'bonus' } }] as unknown as ActiveEffect[] }), foe('F0')],
      { A: h(3, 3), F0: h(8, 3) }, { korunan: 'F0', aktor: 'A', atan: 'A', kur }), { type: 'spell_followup', actorId: 'A', targetId: 'F0', choice: 'sakli' }).events },
  { ad: 'canavarın eylemsiz büyüsü (efsanevi Guiding Bolt)', atan: 'X', korunan: 'A',
    calis: (v, kur) => castWithoutAction(sahne(v, [hero(), foe('X')], { A: h(3, 3), X: h(8, 3) }, { korunan: 'A', aktor: 'A', atan: 'X', kur }), foe('X', { pos: h(8, 3), saves: kur }), 'Guiding Bolt', { targetId: 'A' }, zar(), { level: 2 })! },
  { ad: 'Chain Lightning (ek hedef)', atan: 'A', korunan: 'F0',
    calis: (v, kur) => yap(sahne(v, [hero({ spellNames: ['Chain Lightning'], spellSlots: [0, 0, 0, 0, 0, 1, 0, 0, 0] }), foe('F1'), foe('F0')], { A: h(1, 3), F1: h(8, 3), F0: h(9, 3) }, { korunan: 'F0', aktor: 'A', atan: 'A', kur }),
      { type: 'cast_spell', actorId: 'A', spellName: 'Chain Lightning', targetId: 'F1', slotLevel: 6 }).events },
  { ad: 'Chromatic Orb sıçraması', atan: 'A', korunan: 'F0',
    calis: (v, kur) => yap(sahne(v, [hero({ spellNames: ['Chromatic Orb'], spellSlots: [2, 0, 0, 0, 0, 0, 0, 0, 0] }), foe('F1'), foe('F0')], { A: h(1, 3), F1: h(8, 3), F0: h(9, 3) }, { korunan: 'F0', aktor: 'A', atan: 'A', kur }),
      { type: 'cast_spell', actorId: 'A', spellName: 'Chromatic Orb', targetId: 'F1', slotLevel: 1, choice: 'fire' }).events },
  { ad: 'balista', atan: 'A', korunan: 'F0', harcandi: (evs) => evs.some((e) => e.type === 'action_used' && e.kind === 'action'),
    calis: (v, kur) => {
      const s = sahne(v, [hero(), foe('F0', { ac: 1 })], { A: h(1, 3), F0: h(9, 3) }, { korunan: 'F0', aktor: 'A', atan: 'A', kur });
      const map = s.map as NonNullable<BattleState['map']>;
      const evs = yap({ ...s, map: { ...map, id: 'dag-karakol', objects: [{ id: 'b1', kind: 'ballista', at: h(2, 3), hp: 50, state: 'loaded' }] } } as unknown as BattleState, { type: 'object_use', actorId: 'A', objectId: 'b1', action: 'fire', to: h(9, 3) }).events;
      return evs;
    } },
];

describe('SANCTUARY-MENZIL: korumayı 174\'e dek sormayan yollar', () => {
  for (const y of YOLLAR) {
    it(`${y.ad}: 174 sorar (başarısızsa vuruş yok, hak harcanır; başarılıysa vurur), 173 sormaz`, () => {
      const eski = y.calis(173, bad);
      expect(koruma(eski)).toHaveLength(0);
      expect(vuruldu(eski, y.atan, y.korunan)).toBe(true);
      const kayip = y.calis(174, bad);
      expect(koruma(kayip)).toMatchObject([{ actorId: y.atan, targetId: y.korunan, success: false }]);
      expect(vuruldu(kayip, y.atan, y.korunan)).toBe(false);
      if (y.harcandi) expect(y.harcandi(kayip)).toBe(true);
      const iyi = y.calis(174, good);
      expect(koruma(iyi).length).toBeGreaterThan(0);
      expect(koruma(iyi).every((e) => e.type === 'sanctuary_save' && e.success)).toBe(true);
      expect(vuruldu(iyi, y.atan, y.korunan)).toBe(true);
    });
  }
  it('başarısızlıkta yeni hedef: Horde Breaker, Hazırla, Storm Bolt, Cleave erişimdeki korunmasıza geçer', () => {
    const hb = yap(sahne(174, [hero({ traits: ['horde-breaker'], economy: eco({ action: true, lastTargetId: 'F1', attackedIds: ['F1'], lastWeapon: 'Rapier' } as Partial<Economy>) }), foe('F0'), foe('F1'), foe('F2')],
      { A: h(3, 3), F0: h(4, 3), F1: h(4, 4), F2: h(3, 4) }, { korunan: 'F0', aktor: 'A', atan: 'A', kur: bad }), { type: 'horde_breaker', actorId: 'A', targetId: 'F0', option: rapier }).events;
    expect(vuruldu(hb, 'A', 'F2')).toBe(true);
    const j = yap(sahne(174, [hero(), mk('C', { ownerId: 'p2', hp: 50, maxHp: 50 }), { ...combatantFromMonster(getMonster('djinni'), { id: 'J', kuralSurumu: 174 }), side: 'enemies' }], { A: h(3, 3), C: h(3, 5), J: h(8, 3) },
      { korunan: 'A', aktor: 'J', atan: 'J', kur: bad }), { type: 'monster_ability', actorId: 'J', abilityId: 'storm-bolt', targetId: 'A' }).events;
    expect(koruma(j)).toHaveLength(1);
    expect(j.some((e) => e.type === 'map_note' && /→ C: Fırtına/.test(e.text)) || vuruldu(j, 'J', 'C')).toBe(true);
    let s = sahne(174, [hero(), foe('F0'), foe('F1')], { A: h(3, 3), F0: h(8, 3), F1: h(3, 2) }, { korunan: 'F0', aktor: 'A', atan: 'A', kur: bad });
    s = yap(yap(s, { type: 'ready', actorId: 'A', trigger: 'erisime-girer', response: { kind: 'attack', option: rapier } }).state, { type: 'end_turn', actorId: 'A' }).state;
    expect(yap(s, { type: 'move', actorId: 'F0', to: h(4, 3) }).events.find((e) => e.type === 'attack_resolved')).toMatchObject({ actorId: 'A', targetId: 'F1', ready: true });
    const cl = yap(sahne(174, [hero(), foe('F1'), foe('F0', { hp: 50 }), foe('F2')], { A: h(3, 3), F1: h(4, 3), F0: h(4, 4), F2: h(3, 2) }, { korunan: 'F0', aktor: 'A', atan: 'A', kur: bad }),
      { type: 'attack', actorId: 'A', targetId: 'F1', option: { ...rapier, label: 'Greataxe', mastery: 'cleave' } }).events;
    expect([koruma(cl).length, vuruldu(cl, 'A', 'F0'), vuruldu(cl, 'A', 'F2')]).toEqual([1, false, true]);
  });
  it('Multiattack planı: başka korunana giden adım ayrı sorulur, öbür adımlar yapılır', () => {
    const v = (surum: number, kur: typeof bad) => yap(sahne(surum, [hero(), mk('C', { ownerId: 'p2', hp: 200, maxHp: 200, ac: 5 }), { ...combatantFromMonster(getMonster('adult-red-dragon'), { id: 'T', kuralSurumu: surum }), resources: { legendaryResistance: 0 }, side: 'enemies' }],
      { A: h(3, 3), C: h(3, 2), T: h(4, 3) }, { korunan: 'A', aktor: 'T', atan: 'T', kur }), { type: 'multiattack', actorId: 'T', targetId: 'C', plan: [{ attack: 'Rend' }, { attack: 'Rend', targetId: 'A' }, { attack: 'Rend', targetId: 'A' }] }).events;
    const buyu = (kur: typeof bad) => yap(sahne(174, [hero(), mk('C', { ownerId: 'p2', hp: 200, maxHp: 200, ac: 5 }), { ...combatantFromMonster(getMonster('adult-red-dragon'), { id: 'T', kuralSurumu: 174 }), resources: { legendaryResistance: 0 }, side: 'enemies' }],
      { A: h(3, 3), C: h(3, 2), T: h(4, 3) }, { korunan: 'A', aktor: 'T', atan: 'T', kur }), { type: 'multiattack', actorId: 'T', targetId: 'C', plan: [{ attack: 'Rend' }, { spell: 'Scorching Ray', targetId: 'A' }] }).events;
    expect([koruma(buyu(bad)).length, vuruldu(buyu(bad), 'T', 'A'), vuruldu(buyu(good), 'T', 'A')]).toEqual([1, false, true]);
    // Komutun hedefine giden büyü adımı bir kez sorulur (komutta), adımda yinelenmez.
    const ana = yap(sahne(174, [hero(), { ...combatantFromMonster(getMonster('adult-red-dragon'), { id: 'T', kuralSurumu: 174 }), side: 'enemies' }], { A: h(3, 3), T: h(4, 3) }, { korunan: 'A', aktor: 'T', atan: 'T', kur: good }),
      { type: 'multiattack', actorId: 'T', targetId: 'A', plan: [{ attack: 'Rend' }, { spell: 'Scorching Ray' }] }).events;
    expect(koruma(ana)).toHaveLength(1);
    expect([koruma(v(173, bad)).length, vuruldu(v(173, bad), 'T', 'A')]).toEqual([0, true]);
    expect([koruma(v(174, bad)).length, vuruldu(v(174, bad), 'T', 'A'), vuruldu(v(174, bad), 'T', 'C')]).toEqual([1, false, true]);
    expect([koruma(v(174, good)).length, vuruldu(v(174, good), 'T', 'A')]).toEqual([1, true]);
  });
  it('geçerlilik önce: erişim dışındaki kayıtlı saldırı zar atmadan boş döner', () => {
    const s = sahne(174, [hero(), foe('F0')], { A: h(3, 3), F0: h(9, 3) }, { korunan: 'A', aktor: 'A', atan: 'F0', kur: bad });
    let n = 0;
    expect(strikeApi()!.strike(s, 'F0', 'A', () => { n++; return 0.5; })).toEqual([]);
    expect(n).toBe(0);
  });
});

describe('SANCTUARY-MENZIL: sorulmayanlar (SRD: saldırı zarı ya da hedefli hasarlı büyü değil)', () => {
  const kur = { korunan: 'F0', aktor: 'A', atan: 'A', kur: bad };
  it('itme ve yakalama', () => {
    for (const type of ['shove', 'grapple'] as const) {
      const cmd = (type === 'shove' ? { type, actorId: 'A', targetId: 'F0', effect: 'push' } : { type, actorId: 'A', targetId: 'F0' }) as unknown as Command;
      expect(koruma(yap(sahne(174, [hero(), foe('F0')], { A: h(3, 3), F0: h(4, 3) }, kur), cmd).events)).toHaveLength(0);
    }
  });
  it('yalnız kurtarma attıran canavar saldırısı ve alan saldırısı (173\'te soruluyordu)', () => {
    const save = { ...claw, name: 'Bakış', bonus: 0, ranged: true, range: [60, 60] as [number, number], save: { ability: 'con' as const, dc: 15, halfOnSave: true } };
    const nefes = { ...save, name: 'Nefes', area: { shape: 'cone' as const, sizeFt: 15, origin: 'self' as const, targets: 'all' as const } };
    for (const [ad, atk] of [['save', save], ['alan', nefes]] as const) {
      const c = (v: number) => koruma(yap(sahne(v, [hero(), foe('F0', { attacks: [atk] as unknown as Combatant['attacks'] })], { A: h(3, 3), F0: h(4, 3) }, { korunan: 'A', aktor: 'F0', atan: 'F0', kur: bad }),
        { type: 'monster_attack', actorId: 'F0', targetId: 'A', attackIndex: 0 }).events).length;
      expect([ad, c(173), c(174)]).toEqual([ad, 1, 0]);
    }
  });
  it('alan büyüsü', () => {
    const s = sahne(174, [hero({ spellNames: ['Fireball'] }), foe('F0')], { A: h(1, 3), F0: h(9, 3) }, kur);
    expect(koruma(yap(s, { type: 'cast_spell', actorId: 'A', spellName: 'Fireball', targetHex: h(9, 3) }).events)).toHaveLength(0);
  });
  it('dost hedef: kendi tarafındaki korunana sorulmaz', () => {
    const s = sahne(174, [hero(), foe('F0'), foe('F1')], { A: h(1, 3), F0: h(4, 3), F1: h(5, 3) }, { korunan: 'F0', aktor: 'A', atan: 'F1', kur: bad });
    expect(koruma(strikeApi()!.strike(s, 'F1', 'F0', zar()))).toHaveLength(0);
  });
});
