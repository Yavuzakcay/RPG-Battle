/**
 * Görev KANCA-122 B3: Dalgıç (`imza_dalgic`, Ranger). Derin Nefes (yüzme, su soluma, batıkken su altı dezavantajı yok, derin su
 * sınırı), Zıpkın Tabancası (tırmanma), Zıpkın (ek hasar + tasma, turda bir; 11+ iki ayrı hedef, 1d8), Halatı Çek (iki yön),
 * Basınca Alışkın (soğuk direnci, kurtulma avantajı, sığ su/batak, karanlık görüş), Ağ At, Vurgun; 121'de hiçbiri yok; replay aynı.
 */
import { describe, it, expect } from 'vitest';
import { execute } from './commands';
import { combatantFromSheet, startBattle } from './create';
import { replay } from './reduce';
import { GM, P1, mk, sword } from './fixtures';
import { blankCharacter } from '../rules/builder';
import { findSubclass } from '../rules/subclasses';
import { KANCA122_VERSION } from './kanca122Surum';
import { breathesWater } from './underwaterCore';
import { canEnterVeryDeep, hasSwimSpeed } from './deepWater';
import { climbs } from './flight';
import { leashOf } from './leash';
import { darkvisionOf } from './maprules';
import { moveCostFn } from './movement';
import { harpoonedBy } from './imza122';
import { distance } from '../rules/hex';
import type { CharacterSheet } from '../rules/stats';
import type { Rng } from '../rules/dice';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from './types';

const low: Rng = () => 0.01;
const high: Rng = () => 0.85; // d20 18: isabet, kritik değil
const mid: Rng = () => 0.5;
const OLD = KANCA122_VERSION - 1;
const K = (f: string) => `imza:imza_dalgic/${f}`;
const sheet = (level: number, raceId = 'human'): CharacterSheet => ({
  ...blankCharacter('dg').sheet, name: 'Dalgıç', raceId, classId: 'ranger', subclassId: 'imza_dalgic', level, gender: 'erkek',
  baseScores: { str: 14, dex: 16, con: 14, int: 10, wis: 16, cha: 10 }, weapons: [{ name: 'Shortsword' }], skills: ['athletics', 'survival', 'perception'],
});

type Place = Record<string, { col: number; row: number }>;
function arena(level: number, opts: { kuralSurumu?: number; foes?: Array<Partial<Combatant> & { id: string }>; place?: Place; tiles?: string[]; raceId?: string } = {}) {
  const hero = combatantFromSheet(sheet(level, opts.raceId), { id: 'A', ownerId: 'p1' });
  const foes = (opts.foes ?? [{ id: 'B' }]).map(({ id, ...p }) => mk(id, { side: 'enemies', hp: 80, maxHp: 80, monsterId: 'bandit',
    saves: { str: -5, dex: -5, con: -5, int: -5, wis: -5, cha: -5 }, weaponOptions: [sword], ...p }));
  const s0 = startBattle('dg', 'd-z-zemin', [hero, mk('C', { ownerId: 'p1' }), ...foes], () => 0.5, {
    map: { id: 'col' }, ...(opts.kuralSurumu ? { kuralSurumu: opts.kuralSurumu } : {}) }).state;
  const combatants = { ...s0.combatants };
  const place: Place = { A: { col: 3, row: 3 }, C: { col: 1, row: 1 }, B: { col: 4, row: 3 }, B1: { col: 4, row: 4 }, B2: { col: 2, row: 3 }, ...opts.place };
  for (const [id, p] of Object.entries(place)) if (combatants[id]) combatants[id] = { ...(combatants[id] as Combatant), pos: p };
  const state: BattleState = { ...s0, status: 'active', order: Object.keys(combatants), turnIndex: 0, combatants,
    map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: opts.tiles ?? Array.from({ length: 7 }, () => '.'.repeat(15)) } };
  const run = {
    state, events: [{ type: 'battle_started', state } as BattleEvent],
    do(cmd: Command, rng: Rng = mid, gm = false) {
      const r = execute(run.state, cmd, gm ? GM : P1, rng);
      if (!r.ok) throw new Error(r.error);
      run.state = r.state; run.events.push(...r.events);
      return r.events;
    },
    try: (cmd: Command, rng: Rng = mid) => execute(run.state, cmd, P1, rng),
    c: (id: string) => run.state.combatants[id] as Combatant,
    fresh: (id = 'A') => { run.state = { ...run.state, combatants: { ...run.state.combatants, [id]: { ...run.c(id), economy: { ...run.c(id).economy, action: false, bonus: false, attacksLeft: 0 } } } }; },
  };
  return run;
}
const keys = (c: Combatant) => (c.features ?? []).map((f) => f.key).filter((k) => k.startsWith('imza:imza_dalgic/'));
const fx = (c: Combatant, name: string) => c.effects?.find((e) => e.name === name);
const opt = (c: Combatant): AttackOption => c.weaponOptions[0] as AttackOption;
const hit = (r: ReturnType<typeof arena>, t = 'B', rng: Rng = high) => r.do({ type: 'attack', actorId: 'A', targetId: t, option: opt(r.c('A')) }, rng);
const harpoonExtra = (ev: BattleEvent[]) => (ev.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>).extra?.find((x) => x.label === 'Zıpkın');

describe('KANCA-122 B3: Dalgıç', () => {
  it('alt sınıf: ad, özellikler; 121 savaşta özellik yok', () => {
    const sub = findSubclass('ranger', 'imza_dalgic');
    expect(sub?.name).toEqual({ tr: 'Dalgıç', en: 'Diver' });
    expect(sub?.cinsiyet).toBeUndefined();
    expect(sub?.features.map((f) => f.name.tr)).toEqual(['Derin Nefes', 'Zıpkın Tabancası', 'Zıpkın', 'Halatı Çek', 'Dalgıç Büyüleri', 'Basınca Alışkın', 'Ağ At', 'Çift Halat', 'Vurgun']);
    expect(keys(arena(7).c('A'))).toEqual([K('reel-in'), K('net-cast')]);
    const old = arena(7, { kuralSurumu: OLD }).c('A');
    expect(keys(old)).toEqual([]);
    expect(old.effects?.some((e) => e.id.startsWith('imza:imza_dalgic/')) ?? false).toBe(false);
  });

  it('Derin Nefes: yüzme hızı, su soluma, çok derin su; 121 yok', () => {
    const r = arena(3);
    const a = r.c('A');
    expect(hasSwimSpeed(a, r.state)).toBe(true);
    expect(breathesWater(a)).toBe(true);
    expect(canEnterVeryDeep(a, r.state)).toBe(true);
    const old = arena(3, { kuralSurumu: OLD });
    expect(breathesWater(old.c('A'))).toBe(false);
  });

  it('Derin Nefes: derin suda menzilli silah saldırısında su altı dezavantajı yok (121: var)', () => {
    const tiles = Array.from({ length: 7 }, () => 'w'.repeat(15));
    const bolt: AttackOption = { label: 'Light Crossbow', attackBonus: 6, damage: '1d8+3', damageType: 'piercing', ranged: true, spell: false, range: [80, 320], tag: 'ranged weapon' };
    const mode = (v?: number) => {
      const r = arena(3, { tiles, place: { B: { col: 8, row: 3 } }, ...(v ? { kuralSurumu: v } : {}) });
      const ev = r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: bolt }, high);
      return (ev.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>).mode;
    };
    expect(mode()).toBe('normal');
    expect(mode(OLD)).toBe('disadvantage');
  });

  it('Zıpkın Tabancası: tırmanma hızı', () => {
    expect(climbs(arena(3).c('A'))).toBe(true);
    expect(climbs(arena(3, { kuralSurumu: OLD }).c('A'))).toBe(false);
  });

  it('Zıpkın: isabette 1d6 delici + 30 ft tasma; turda bir; replay aynı', () => {
    const r = arena(3);
    const ev = hit(r);
    const x = harpoonExtra(ev);
    expect(x?.type).toBe('piercing');
    expect(x?.rolls).toHaveLength(1);
    const lease = leashOf(r.state, r.c('B'));
    expect(lease?.radius).toBe(6);
    expect(lease?.center).toEqual(r.c('A').pos);
    expect(fx(r.c('B'), 'Zıpkın')?.endAfterSourceTurn).toBe(r.state.round);
    // İkinci isabet aynı tur: ek hasar yok.
    r.state = { ...r.state, combatants: { ...r.state.combatants, A: { ...r.c('A'), economy: { ...r.c('A').economy, action: false, attacksLeft: 0 } } } };
    expect(harpoonExtra(hit(r))).toBeUndefined();
    expect(replay(r.events)).toEqual(r.state);
  });

  it('Zıpkın: aynı anda tek zıpkınlı hedef (3); 11+ iki ayrı hedef, 1d8', () => {
    const r = arena(3, { foes: [{ id: 'B' }, { id: 'B1' }] });
    hit(r, 'B');
    r.state = { ...r.state, round: r.state.round + 1 };
    r.fresh();
    hit(r, 'B1');
    expect(harpoonedBy(r.state, 'A').map((c) => c.id)).toEqual(['B1']);
    const r11 = arena(11, { foes: [{ id: 'B' }, { id: 'B1' }] });
    const e1 = hit(r11, 'B');
    expect(harpoonExtra(e1)?.rolls).toHaveLength(1);
    expect(harpoonExtra(e1)?.raw).toBeGreaterThan(6);
    const e2 = hit(r11, 'B');
    expect(harpoonExtra(e2)).toBeUndefined();
    r11.fresh(); // Extra Attack bitti; aynı tur (zıpkın hakkı turda iki)
    const e3 = hit(r11, 'B1');
    expect(harpoonExtra(e3)).toBeDefined();
    expect(harpoonedBy(r11.state, 'A').map((c) => c.id).sort()).toEqual(['B', 'B1']);
  });

  it('Halatı Çek: L ve küçüğü STR kurtulamazsa 15 ft çekilir; zıpkınsız olmaz', () => {
    const r = arena(3, { place: { B: { col: 4, row: 3 } } });
    expect(r.try({ type: 'use_feature', actorId: 'A', feature: K('reel-in') }).ok).toBe(false);
    hit(r);
    r.state = { ...r.state, combatants: { ...r.state.combatants, B: { ...r.c('B'), pos: { col: 9, row: 3 } } } };
    const d0 = distance(r.c('A').pos!, r.c('B').pos!);
    const ev = r.do({ type: 'use_feature', actorId: 'A', feature: K('reel-in') }, low);
    expect(ev.some((e) => e.type === 'save_resolved' && e.ability === 'str' && !e.success)).toBe(true);
    expect(distance(r.c('A').pos!, r.c('B').pos!)).toBe(d0 - 3);
    expect(r.c('A').pos).toEqual({ col: 3, row: 3 });
    expect(replay(r.events)).toEqual(r.state);
  });

  it('Halatı Çek: Huge hedefe kurtulma yok, Dalgıç 15 ft ona doğru çekilir', () => {
    const r = arena(3, { foes: [{ id: 'B', size: 'H' }] });
    hit(r);
    r.state = { ...r.state, combatants: { ...r.state.combatants, B: { ...r.c('B'), pos: { col: 9, row: 3 } } } };
    const ev = r.do({ type: 'use_feature', actorId: 'A', feature: K('reel-in') }, low);
    expect(ev.some((e) => e.type === 'save_resolved')).toBe(false);
    expect(r.c('B').pos).toEqual({ col: 9, row: 3 });
    expect(distance(r.c('A').pos!, { col: 9, row: 3 })).toBe(3);
  });

  it('Ağ At (7): DEX kurtulamayan Restrained, eylemle Athletics kurtulma aynı DC; Huge hedefe olmaz; kaynak WIS', () => {
    const r = arena(7);
    expect(r.c('A').resources.imzaAg).toBe(3);
    r.do({ type: 'use_feature', actorId: 'A', feature: K('net-cast'), targetId: 'B' }, low);
    const net = fx(r.c('B'), 'Ağ');
    expect(net?.grants).toEqual(['Restrained']);
    expect(net?.escapeCheck).toEqual({ dc: 8 + 3 + 3, skill: 'athletics' });
    expect(r.c('B').conditions).toContain('Restrained');
    expect(r.c('A').resources.imzaAg).toBe(2);
    expect(replay(r.events)).toEqual(r.state);
    r.state = { ...r.state, turnIndex: r.state.order.indexOf('B') };
    const esc = r.do({ type: 'escape', actorId: 'B' }, low, true);
    expect(esc.some((e) => e.type === 'grapple_escape' && e.dc === 14 && !e.success)).toBe(true);
    const big = arena(7, { foes: [{ id: 'B', size: 'H' }] });
    expect(big.try({ type: 'use_feature', actorId: 'A', feature: K('net-cast'), targetId: 'B' }).ok).toBe(false);
  });

  it('Basınca Alışkın (7): soğuk direnci, kurtulma avantajı, sığ su/batak maliyeti yok, karanlık görüş 60 / +30', () => {
    const r = arena(7);
    expect(r.c('A').effects?.some((e) => e.resist?.includes('cold'))).toBe(true);
    expect(darkvisionOf(r.c('A'))).toBe(60);
    expect(darkvisionOf(arena(3).c('A'))).toBe(0);
    const elf = arena(7, { raceId: 'elf' }).c('A');
    expect(elf.darkvision).toBeGreaterThan(0);
    expect(darkvisionOf(elf)).toBe(elf.darkvision + 30);
    // Kurtulma avantajı: Restrained (escapeCheck) iki zar.
    r.state = { ...r.state, combatants: { ...r.state.combatants, A: { ...r.c('A'), effects: [...(r.c('A').effects ?? []), { id: 'test-net', name: 'Ağ', sourceId: 'B', grants: ['Restrained'], escapeCheck: { dc: 30, skill: 'athletics' } }], conditions: ['Restrained'] } } };
    const esc = r.do({ type: 'escape', actorId: 'A' }, mid);
    expect((esc.find((e) => e.type === 'grapple_escape') as Extract<BattleEvent, { type: 'grapple_escape' }>).d20).toHaveLength(2);
    // Sığ su/çamur: zorlu arazi değil (3. seviyede zorlu).
    const tiles = Array.from({ length: 7 }, (_, row) => (row === 3 ? '...n' + '.'.repeat(11) : '.'.repeat(15)));
    const into = (lv: number) => { const s = arena(lv, { tiles, place: { A: { col: 2, row: 3 } } }); return moveCostFn(s.state, s.c('A'))({ col: 3, row: 3 }, { col: 2, row: 3 }); };
    expect(into(7)).toBe(1);
    expect(into(3)).toBe(2);
  });

  it('Vurgun (15): çekilen hedefe CON kurtulması, 4d8 kuvvet + Stunned; kaynak WIS', () => {
    const r = arena(15);
    hit(r);
    r.state = { ...r.state, combatants: { ...r.state.combatants, B: { ...r.c('B'), pos: { col: 8, row: 3 } } } };
    const n0 = r.c('A').resources.imzaVurgun ?? 0;
    expect(n0).toBe(3);
    const ev = r.do({ type: 'use_feature', actorId: 'A', feature: K('reel-in') }, low);
    const v = ev.find((e) => e.type === 'save_resolved' && e.label === 'Vurgun') as Extract<BattleEvent, { type: 'save_resolved' }>;
    expect(v.ability).toBe('con');
    expect(v.damageType).toBe('force');
    expect(v.damageRolls).toHaveLength(4);
    expect(fx(r.c('B'), 'Vurgun')?.grants).toEqual(['Stunned']);
    expect(r.c('B').conditions).toContain('Stunned');
    expect(r.c('A').resources.imzaVurgun).toBe(n0 - 1);
    expect(replay(r.events)).toEqual(r.state);
  });
});
