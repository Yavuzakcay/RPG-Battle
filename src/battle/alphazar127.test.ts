/**
 * Görev ALPHAZAR-HAREKET-SETI (kural sürümü 127): Alphatain'in buz nefesi ve nefes önceliği, yakın dövüşten sonra zorunlu dalış,
 * su altı kuralları (batık hedefe yalnız batık saldırgan yakın dövüş yapar; batık yaratık her hasarın yarısını alır). 126'da eski
 * davranış.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mk, P1 } from './fixtures';
import { execute, startBattle } from './index';
import { chooseCommand } from './ai';
import { combatantFromMonster, setDefaultRuleVersion } from './create';
import { CURRENT_RULES } from './ruleVersion';
import { SUALTI127_VERSION } from './suAlti127Surum';
import { syncAuras } from './auras';
import { getMonster } from '../data';
import type { Offset } from '../rules/hex';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const V = SUALTI127_VERSION;
const H = (col: number, row = 3): Offset => ({ col, row });
// 7–14. sütun derin su.
const lake = () => Array.from({ length: 7 }, () => Array.from({ length: 15 }, (_, c) => (c >= 7 ? 'w' : '.')).join(''));
const BITE = [{ name: 'Bite', bonus: 30, damageDice: '2d10+10', damageType: 'piercing', repeat: 1, ranged: false, reachFt: 15, text: 'Bite' }] as never;
const sword = { label: 'Longsword', attackBonus: 30, damage: '1d8+4', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword' } as never;
const GM = { playerId: 'gm', isGm: true };

const WYRM = (p: Partial<Combatant> = {}) => mk('W', {
  side: 'enemies', monsterId: 'alphawyrm', swimFt: 60, attacks: BITE, hp: 300, maxHp: 300, size: 'G', ...p,
} as Partial<Combatant>);
// GEM-TAM Faz 1 (132): Ice Breath yalnız 131 ve altı kayıtta (data/gem-tam-eski.json); 127 savaşçısı o kayıtla kurulur.
const REAL = () => ({ ...combatantFromMonster(getMonster('alphawyrm'), { id: 'W', name: 'Alphatain', kuralSurumu: V }), side: 'enemies' as const });
const PC = (id: string, p: Partial<Combatant> = {}) => mk(id, {
  ownerId: 'p1', weaponOptions: [sword], hp: 200, maxHp: 200, swimFt: 30, ...p,
});
const CASTER = (p: Partial<Combatant> = {}) => mk('C', { ownerId: 'p1', hp: 50, maxHp: 50, spellSlots: [4, 3, 2, 0, 0, 0, 0, 0, 0], spellSaveDc: 15,
  spellAttack: 30, spellMod: 4, level: 5, modifiers: { str: 0, dex: 2, con: 1, int: 4, wis: 0, cha: 0 }, spellNames: ['Magic Missile'], ...p });

function field(parts: Combatant[], pos: Record<string, [Offset, number?]>, ver = V, turn = 'W'): BattleState {
  const s = startBattle('a127', 'l-kavurucu-s-cak', parts, () => 0.5, {
    kuralSurumu: ver, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } },
  } as never).state;
  const combatants = { ...s.combatants };
  for (const [id, [p, alt]] of Object.entries(pos)) combatants[id] = { ...(combatants[id] as Combatant), pos: p, ...(alt ? { altitudeFt: alt } : {}) };
  const order = parts.map((c) => c.id);
  // Konum ve irtifa elle verildi: auralar (su altı direnci) gerçek akıştaki gibi eşitlenir.
  return syncAuras({ ...s, status: 'active', order, turnIndex: order.indexOf(turn), combatants,
    map: { ...(s.map as NonNullable<BattleState['map']>), tiles: lake(), objects: [] } });
}
const of = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const ok = (r: ReturnType<typeof execute>): { state: BattleState; events: BattleEvent[] } => { if (!r.ok) throw new Error(r.error); return r; };
const dealtTo = (ev: BattleEvent[], id: string) => (s0: BattleState, s1: BattleState) => of(s0, id).hp - of(s1, id).hp;
const bite: Command = { type: 'monster_attack', actorId: 'W', targetId: 'F', attackIndex: 0 };

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('ALPHAZAR-HAREKET-SETI: veri', () => {
  it('127–131: Alphatain nefesi Ice Breath (soğuk, DC 26 CON, 18d10, 90 ft koni, Recharge 5); 132+ (GEM-TAM) yeniden Thunder Breath', () => {
    const c = combatantFromMonster(getMonster('alphawyrm'), { id: 'W', kuralSurumu: 131 });
    const b = c.attacks.find((a) => a.save)!;
    expect([b.name, b.damageType, b.save?.ability, b.save?.dc, b.damageDice, b.area?.shape, b.area?.sizeFt, b.recharge]).toEqual(['Ice Breath', 'cold', 'con', 26, '18d10', 'cone', 90, 5]);
    expect(c.attacks.some((a) => a.name === 'Thunder Breath')).toBe(false);
    // GEM-TAM Faz 2 (133): kayıtta imza adı Blue Lightning; 132 savaşçısı eski adla (Thunder Breath).
    const m = getMonster('alphawyrm');
    expect(m.attacks.find((a) => a.save)!.name).toBe('Blue Lightning');
    expect(combatantFromMonster(m, { id: 'W2', kuralSurumu: 132 }).attacks.find((a) => a.save)!.name).toBe('Thunder Breath');
    expect(m.attacks.some((a) => a.name === 'Ice Breath')).toBe(false);
    expect(m.immunities).toEqual(['thunder']);
    // Yetişkin (Alphalith) değişmedi.
    expect(getMonster('alphadrake').attacks.find((a) => a.save)!.damageType).toBe('thunder');
  });
});

describe('ALPHAZAR-HAREKET-SETI: nefes ve zorunlu dalış', () => {
  it('YZ: konide ≥ 2 düşman varken yüzeyde nefesi önceliklidir; tek düşmanda nefes kullanmaz', () => {
    const two = field([REAL(), PC('F'), PC('G')], { W: [H(9)], F: [H(5)], G: [H(5, 4)] });
    const c2 = chooseCommand(two);
    expect(c2.type).toBe('monster_attack');
    expect(c2.type === 'monster_attack' && of(two, 'W').attacks[c2.attackIndex]?.name).toBe('Ice Breath');
    const one = field([REAL(), PC('F')], { W: [H(9)], F: [H(5)] });
    const c1 = chooseCommand(one);
    expect(c1.type === 'monster_attack' && of(one, 'W').attacks[c1.attackIndex]?.name === 'Ice Breath').toBe(false);
  });
  it('nefes başarısızlıkta soğuk hasar ve hız yarı (Buz Nefesi); nefes turunda dalış isteğe bağlı', () => {
    const s = field([REAL(), PC('F'), PC('G')], { W: [H(9)], F: [H(5)], G: [H(5, 4)] });
    const i = of(s, 'W').attacks.findIndex((a) => a.name === 'Ice Breath');
    const r = ok(execute(s, { type: 'monster_attack', actorId: 'W', targetId: '', attackIndex: i, targetHex: H(5) } as Command, GM, () => 0.01));
    const area = r.events.find((e) => e.type === 'area_used') as Extract<BattleEvent, { type: 'area_used' }> | undefined;
    expect(area).toBeTruthy();
    expect(of(r.state, 'F').hp).toBeLessThan(200);
    expect((of(r.state, 'F').effects ?? []).some((e) => e.speedMult === 0.5)).toBe(true);
    expect(execute(r.state, { type: 'end_turn', actorId: 'W' }, GM, () => 0.5).ok).toBe(true);
  });
  it('yakın dövüş saldırısından sonra dalmadan tur bitmez; dalınca biter; 126\'da zorunlu değil', () => {
    const s = field([WYRM(), PC('F')], { W: [H(9)], F: [H(8)] });
    const a = ok(execute(s, bite, GM, () => 0.5));
    expect(of(a.state, 'W').economy.dalisZorunlu).toBe(true);
    expect(execute(a.state, { type: 'end_turn', actorId: 'W' }, GM, () => 0.5).ok).toBe(false);
    // YZ dalar.
    expect(chooseCommand(a.state)).toEqual({ type: 'dive', actorId: 'W' });
    const d = ok(execute(a.state, { type: 'dive', actorId: 'W' }, GM, () => 0.01));
    expect(execute(d.state, { type: 'end_turn', actorId: 'W' }, GM, () => 0.5).ok).toBe(true);
    const old = ok(execute(field([WYRM(), PC('F')], { W: [H(9)], F: [H(8)] }, V - 1), bite, GM, () => 0.5));
    expect(of(old.state, 'W').economy.dalisZorunlu).toBeUndefined();
    expect(execute(old.state, { type: 'end_turn', actorId: 'W' }, GM, () => 0.5).ok).toBe(true);
  });
  it('yakalama dalışı iptal ederse (bonus eylem harcandı) tur biter', () => {
    const s = field([WYRM(), PC('F', { skills: { athletics: 30 } })], { W: [H(9)], F: [H(8)] });
    const a = ok(execute(s, bite, GM, () => 0.5));
    const d = ok(execute(a.state, { type: 'dive', actorId: 'W' }, GM, () => 0.99));
    expect(d.events.some((e) => e.type === 'dive_grab' && e.success)).toBe(true);
    expect(execute(d.state, { type: 'end_turn', actorId: 'W' }, GM, () => 0.5).ok).toBe(true);
  });
});

describe('ALPHAZAR-HAREKET-SETI: su altı kuralları (herkes)', () => {
  const swing: Command = { type: 'attack', actorId: 'F', targetId: 'W', option: sword } as Command;
  it('yüzeydeki saldırgan batık hedefe yakın dövüş yapamaz (127); 126\'da yapar', () => {
    const s = (ver: number) => field([WYRM(), PC('F')], { W: [H(9), -5], F: [H(8)] }, ver, 'F');
    const r = execute(s(V), swing, P1, () => 0.5);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/su altında/);
    expect(execute(s(V - 1), swing, P1, () => 0.5).ok).toBe(true);
  });
  it('batık saldırgan batık hedefe yakın dövüş yapar', () => {
    const s = field([WYRM(), PC('F')], { W: [H(9), -5], F: [H(8), -5] }, V, 'F');
    expect(execute(s, swing, P1, () => 0.5).ok).toBe(true);
  });
  it('batık yaratığa gelen hasar yarıya iner: silah (batık–batık)', () => {
    const run = (ver: number) => {
      const s = field([WYRM(), PC('F')], { W: [H(9), -5], F: [H(8), -5] }, ver);
      const r = ok(execute(s, bite, GM, () => 0.5));
      return dealtTo(r.events, 'F')(s, r.state);
    };
    const full = run(V - 1), half = run(V);
    expect(full).toBeGreaterThan(1);
    expect(half).toBe(Math.floor(full / 2));
  });
  it('batık yaratığa gelen hasar yarıya iner: büyü (Magic Missile)', () => {
    const run = (ver: number) => {
      const s = field([WYRM(), CASTER()], { W: [H(9), -5], C: [H(3)] }, ver, 'C');
      const r = ok(execute(s, { type: 'cast_spell', actorId: 'C', spellName: 'Magic Missile', targetId: 'W' } as Command, P1, () => 0.5));
      return of(s, 'W').hp - of(r.state, 'W').hp;
    };
    const full = run(V - 1), half = run(V);
    expect(full).toBeGreaterThan(1);
    expect(half).toBe(Math.floor(full / 2));
  });
  it('batık yaratığa gelen hasar yarıya iner: nefes (yüzeydeki Alphatain\'ın buz nefesi batık parti üyesine)', () => {
    const run = (ver: number) => {
      const s = field([REAL(), PC('F'), PC('G')], { W: [H(12)], F: [H(10), -5], G: [H(10, 4)] }, ver);
      const i = of(s, 'W').attacks.findIndex((a) => a.save);
      const r = ok(execute(s, { type: 'monster_attack', actorId: 'W', targetId: '', attackIndex: i, targetHex: H(10) } as Command, GM, () => 0.01));
      return [of(s, 'F').hp - of(r.state, 'F').hp, of(s, 'G').hp - of(r.state, 'G').hp] as const;
    };
    const [subOld, surfOld] = run(V - 1), [subNew, surfNew] = run(V);
    expect(subOld).toBeGreaterThan(1);
    expect(surfNew).toBe(surfOld);
    expect(subNew).toBe(Math.floor(subOld / 2));
  });
  it('dirençler birikmez: batık yaratığa ateş hasarı da yarı (dörtte bir değil)', () => {
    const s = field([WYRM({ attacks: [{ name: 'Flame', bonus: 30, damageDice: '4d10', damageType: 'fire', repeat: 1, ranged: false, reachFt: 15, text: 'Flame' }] as never }), PC('F')],
      { W: [H(9), -5], F: [H(8), -5] });
    const r = ok(execute(s, bite, GM, () => 0.5));
    const atk = r.events.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>;
    expect(atk.appliedDamage).toBe(Math.floor(atk.rawDamage / 2));
  });
});
