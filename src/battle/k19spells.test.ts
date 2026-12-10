/** Kuyruk 19 (0a): 4–5. seviye büyülerin tam SRD yan etkileri (anahtar `spellsK19`, kural sürümü 16). */
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { startBattle } from './create';
import { replay } from './reduce';
import { GM, P1, mk, sword } from './fixtures';
import { seededRng } from '../rules/dice';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const SPELLS = ['Ice Storm', 'Flame Strike', 'Vitriolic Sphere', 'Blight'];
export function caster(extra: Partial<Combatant> = {}): Combatant {
  return mk('A', { ownerId: 'p1', spellNames: SPELLS, spellSlots: [4, 3, 3, 3, 3, 0, 0, 0, 0], spellSaveDc: 30, spellAttack: 10, spellMod: 5, casterTag: 'wizard', ...extra });
}
export function field(parts: Combatant[], pos: Record<string, { col: number; row: number }>, kuralSurumu = 16, toggles?: Record<string, boolean>): BattleState {
  const s = startBattle('k19', 'd-z-zemin', parts, () => 0.5, { kuralSurumu, map: { id: 'col', ...(toggles ? { ruleToggles: toggles } : {}) } }).state;
  const combatants = { ...s.combatants };
  for (const [id, p] of Object.entries(pos)) combatants[id] = { ...(combatants[id] as Combatant), pos: p };
  return { ...s, status: 'active', order: parts.map((c) => c.id), turnIndex: 0, combatants,
    map: { ...(s.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } };
}
export function run(s: BattleState, cmd: Command, seed = 3) {
  const r = execute(s, cmd, cmd.type === 'cast_spell' && s.combatants[cmd.actorId]?.side === 'enemies' ? GM : P1, seededRng(seed));
  if (!r.ok) throw new Error(r.error);
  expect(replay([{ type: 'battle_started', state: s }, ...r.events] as BattleEvent[])).toEqual(r.state);
  return r;
}
const foes = (n: number, p: Partial<Combatant> = {}) => Array.from({ length: n }, (_, i) => mk(`F${i}`, { side: 'enemies', hp: 200, maxHp: 200, ...p }));

describe('Kuyruk 19: Ice Storm ve Flame Strike (iki hasar türü)', () => {
  const pos = { A: { col: 1, row: 3 }, F0: { col: 8, row: 3 }, F1: { col: 8, row: 4 } };
  it('Ice Storm: Bludgeoning + Cold ayrı, alanda zorlu arazi; anahtar kapalı/eski sürüm: tek Cold zarı, zemin yok', () => {
    const cmd: Command = { type: 'cast_spell', actorId: 'A', spellName: 'Ice Storm', targetHex: { col: 8, row: 3 } };
    const r = run(field([caster(), ...foes(2)], pos), cmd);
    const sv = r.events.find((e) => e.type === 'save_resolved') as Extract<BattleEvent, { type: 'save_resolved' }>;
    expect(sv.damageType).toBe('bludgeoning');
    expect(sv.secondary?.type).toBe('cold');
    expect(sv.appliedDamage).toBe(sv.rawDamage + (sv.secondary?.raw ?? 0));
    expect(r.events.some((e) => e.type === 'zone_created' && e.zone.spellId === 'ice-storm')).toBe(true);
    for (const s of [field([caster(), ...foes(2)], pos, 16, { spellsK19: false }), field([caster(), ...foes(2)], pos, 15)]) {
      const q = run(s, cmd);
      const sv2 = q.events.find((e) => e.type === 'save_resolved') as Extract<BattleEvent, { type: 'save_resolved' }>;
      expect([sv2.damageType, sv2.secondary]).toEqual(['cold', undefined]);
      expect(q.events.some((e) => e.type === 'zone_created')).toBe(false);
    }
  });
  it('Flame Strike: Fire + Radiant; Fire\'a bağışık hedef yalnızca Radiant alır', () => {
    const r = run(field([caster(), ...foes(1, { immunities: ['fire'] })], pos), { type: 'cast_spell', actorId: 'A', spellName: 'Flame Strike', targetHex: { col: 8, row: 3 } });
    const sv = r.events.find((e) => e.type === 'save_resolved') as Extract<BattleEvent, { type: 'save_resolved' }>;
    expect([sv.damageType, sv.secondary?.type]).toEqual(['fire', 'radiant']);
    expect(sv.appliedDamage).toBe(sv.secondary?.applied);
  });
});

describe('Kuyruk 19: Vitriolic Sphere ve Blight', () => {
  const pos = { A: { col: 1, row: 3 }, F0: { col: 8, row: 3 } };
  it('Vitriolic Sphere: başarısız hedefe gecikmeli 5d4 Acid etkisi; anahtar kapalıyken yok', () => {
    const cmd: Command = { type: 'cast_spell', actorId: 'A', spellName: 'Vitriolic Sphere', targetHex: { col: 8, row: 3 } };
    const r = run(field([caster(), ...foes(1)], pos), cmd);
    expect(r.state.combatants.F0?.effects?.some((e) => e.delayed?.dice === '5d4' && e.delayed.type === 'acid')).toBe(true);
    const off = run(field([caster(), ...foes(1)], pos, 16, { spellsK19: false }), cmd);
    expect(off.state.combatants.F0?.effects?.some((e) => e.delayed) ?? false).toBe(false);
  });
  it('Blight: Plant save\'i otomatik kaçırır; eski sürümde zar atar', () => {
    const plant = mk('F0', { side: 'enemies', hp: 200, maxHp: 200, creatureType: 'plant', saves: { str: 0, dex: 0, con: 40, int: 0, wis: 0, cha: 0 } });
    const cmd: Command = { type: 'cast_spell', actorId: 'A', spellName: 'Blight', targetId: 'F0' };
    const sv = (q: ReturnType<typeof run>) => q.events.find((e) => e.type === 'save_resolved') as Extract<BattleEvent, { type: 'save_resolved' }>;
    const on = sv(run(field([caster(), plant], { A: { col: 1, row: 3 }, F0: { col: 4, row: 3 } }), cmd));
    expect([on.success, on.natural]).toEqual([false, null]);
    const old = sv(run(field([caster(), plant], { A: { col: 1, row: 3 }, F0: { col: 4, row: 3 } }, 15), cmd));
    expect(old.success).toBe(true);
  });
});

import { effectTurnEndEvents } from './effects';

describe('Kuyruk 19: Phantasmal Killer', () => {
  const pos = { A: { col: 1, row: 3 }, F0: { col: 4, row: 3 } };
  const low = { str: -9, dex: -9, con: -9, int: -9, wis: -9, cha: -9 };
  it('başarısızlıkta saldırı/kontrol dezavantajı ve tur sonu save: başarısızsa hasar yinelenir; eski sürümde etki yok', () => {
    const cmd: Command = { type: 'cast_spell', actorId: 'A', spellName: 'Phantasmal Killer', targetId: 'F0' };
    const c = caster({ spellNames: [...SPELLS, 'Phantasmal Killer'] });
    const r = run(field([c, ...foes(1, { saves: low })], pos), cmd);
    const eff = r.state.combatants.F0?.effects?.find((e) => e.id === 'spells:phantasmal-killer');
    expect(eff?.attackDis).toBeDefined();
    expect(eff?.checkDis).toContain('wis');
    expect(eff?.repeatSave?.failDamage?.type).toBe('psychic');
    const hp0 = r.state.combatants.F0?.hp ?? 0;
    const tick = effectTurnEndEvents(r.state, 'F0', seededRng(5));
    const t = tick.find((e) => e.type === 'effect_tick') as Extract<BattleEvent, { type: 'effect_tick' }>;
    expect(t.save?.success).toBe(false);
    expect(t.appliedDamage).toBeGreaterThan(0);
    expect(t.targetHpAfter).toBe(hp0 - t.appliedDamage);
    const old = run(field([c, ...foes(1, { saves: low })], pos, 15), cmd);
    expect(old.state.combatants.F0?.effects?.some((e) => e.id === 'spells:phantasmal-killer') ?? false).toBe(false);
  });
});

import { effectTurnStartEvents } from './effects';

describe('Kuyruk 19: Aura of Life ve Black Tentacles', () => {
  it('Aura of Life: 30 ft içindeki dostlar Necrotic dirençli; 0 HP\'deki dost tur başında 1 HP; eski sürümde 6 hedefli etki', () => {
    const c = caster({ spellNames: ['Aura of Life'] });
    const ally = mk('B', { ownerId: 'p1', hp: 0, maxHp: 20, life: 'dying' });
    const far = mk('C', { ownerId: 'p1', hp: 10, maxHp: 20 });
    const s = field([c, ally, far, ...foes(1)], { A: { col: 2, row: 3 }, B: { col: 3, row: 3 }, C: { col: 14, row: 0 }, F0: { col: 10, row: 3 } });
    const r = run(s, { type: 'cast_spell', actorId: 'A', spellName: 'Aura of Life', targetIds: ['A'] });
    expect(r.state.combatants.A?.auraResist).toEqual(['necrotic']);
    expect(r.state.combatants.B?.auraResist).toEqual(['necrotic']);
    expect(r.state.combatants.C?.auraResist).toBeUndefined();
    const st = effectTurnStartEvents(r.state, 'B', seededRng(1));
    expect(st.events.some((e) => e.type === 'healed' && e.targetId === 'B' && e.targetHpAfter === 1)).toBe(true);
    const old = run(field([c, ally, far, ...foes(1)], { A: { col: 2, row: 3 }, B: { col: 3, row: 3 }, C: { col: 14, row: 0 }, F0: { col: 10, row: 3 } }, 15),
      { type: 'cast_spell', actorId: 'A', spellName: 'Aura of Life', targetIds: ['A'] });
    expect(old.state.combatants.A?.effects?.some((e) => e.auraLife) ?? false).toBe(false);
  });
});

import { scripted } from './fixtures';

describe('Kuyruk 19: Fire Shield', () => {
  it('soğuk direnç seçilince yakın dövüşte vurana 2d8 Fire; uzaktan vurana ya da anahtar kapalıyken yok', () => {
    const c = caster({ spellNames: ['Fire Shield'], hp: 60, maxHp: 60 });
    const s0 = field([c, mk('F0', { side: 'enemies', hp: 50, maxHp: 50 })], { A: { col: 3, row: 3 }, F0: { col: 4, row: 3 } });
    const cast = run(s0, { type: 'cast_spell', actorId: 'A', spellName: 'Fire Shield', targetIds: ['A'], choice: 'cold' } as Command);
    expect(cast.state.combatants.A?.effects?.find((e) => e.retort)?.retort).toEqual({ dice: '2d8', type: 'fire' });
    const hit = (s: BattleState) => execute({ ...s, turnIndex: 1 }, { type: 'attack', actorId: 'F0', targetId: 'A', option: sword }, GM, scripted([20, 18], [8, 5], [8, 4], [8, 3]));
    const r = hit(cast.state);
    expect(r.ok && r.events.some((e) => e.type === 'effect_tick' && e.targetId === 'F0' && e.damageType === 'fire')).toBe(true);
    const off = hit({ ...cast.state, map: { ...(cast.state.map as NonNullable<BattleState['map']>), ruleToggles: { spellsK19: false } } });
    expect(off.ok && off.events.some((e) => e.type === 'effect_tick' && e.targetId === 'F0')).toBe(false);
  });
});

import { moveCostFn } from './movement';
import { speedHexes } from './reduce';

describe('Kuyruk 19: Freedom of Movement', () => {
  it('zorlu arazi 1 maliyet, Slow hızı düşürmez, yakalamadan 5 ft ile eylemsiz kurtulur; eski sürümde etki yalnızca bağışıklık', () => {
    const c = caster({ spellNames: ['Freedom of Movement'] });
    const s0 = field([c, ...foes(1)], { A: { col: 2, row: 3 }, F0: { col: 12, row: 3 } });
    const s = { ...s0, map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, (_, r) => (r === 3 ? '...nnnn........' : '...............')) } };
    const r = run(s, { type: 'cast_spell', actorId: 'A', spellName: 'Freedom of Movement', targetIds: ['A'] });
    const a = r.state.combatants.A as Combatant;
    expect(a.effects?.some((e) => e.freeMove)).toBe(true);
    expect(moveCostFn(r.state, a)({ col: 3, row: 3 }, { col: 2, row: 3 })).toBe(1);
    const slowed = { ...a, effects: [...(a.effects ?? []), { id: 'slow', name: 'Slow', sourceId: 'F0', speedMult: 0.5 }] };
    expect(speedHexes(slowed, null)).toBe(speedHexes(a, null));
    const grabbed = { ...r.state, combatants: { ...r.state.combatants, A: { ...a, grapple: { by: 'F0', escapeDc: 30, restrained: false } } } };
    const esc = execute(grabbed, { type: 'escape_grapple', actorId: 'A' }, P1, () => 0.5);
    expect(esc.ok && esc.state.combatants.A?.grapple).toBeUndefined();
    expect(esc.ok && esc.events.some((e) => e.type === 'action_used')).toBe(false);
    const old = run({ ...s, kuralSurumu: 15 }, { type: 'cast_spell', actorId: 'A', spellName: 'Freedom of Movement', targetIds: ['A'] });
    expect(old.state.combatants.A?.effects?.some((e) => e.freeMove) ?? false).toBe(false);
  });
});

describe('Kuyruk 19: Conjure Minor Elementals', () => {
  it('15 ft içindeki hedefe +2d8 (hedefe en çok işleyen tür), düşmana zorlu arazi; uzak hedefe ek zar yok', () => {
    const c = caster({ spellNames: ['Conjure Minor Elementals'] });
    const near = mk('F0', { side: 'enemies', hp: 99, maxHp: 99, resistances: ['acid', 'cold', 'fire'] });
    const far = mk('F1', { side: 'enemies', hp: 99, maxHp: 99 });
    const s = field([c, near, far], { A: { col: 3, row: 3 }, F0: { col: 4, row: 3 }, F1: { col: 9, row: 3 } });
    const r = run(s, { type: 'cast_spell', actorId: 'A', spellName: 'Conjure Minor Elementals', targetId: 'A' });
    expect(r.state.map?.zones?.some((z) => z.spellId === 'conjure-minor-elementals' && z.anchorId === 'A')).toBe(true);
    expect(moveCostFn(r.state, r.state.combatants.F0 as Combatant)({ col: 3, row: 2 }, { col: 4, row: 2 })).toBe(2);
    const st = { ...r.state, combatants: { ...r.state.combatants, A: { ...(r.state.combatants.A as Combatant), economy: { ...(r.state.combatants.A as Combatant).economy, action: false } } } };
    const hit = execute(st, { type: 'attack', actorId: 'A', targetId: 'F0', option: sword }, P1, scripted([20, 18], [8, 5], [8, 4], [8, 3], [8, 2]));
    const atk = hit.ok ? hit.events.find((e) => e.type === 'attack_resolved') as { extra?: Array<{ label: string; type: string }> } : undefined;
    expect(atk?.extra?.find((x) => x.label === 'Conjure Minor Elementals')?.type).toBe('lightning');
  });
});

import { zoneDriftEvents } from './zones';

describe('Kuyruk 19: Cloudkill', () => {
  it('bulut büyücünün tur başında ondan 10 ft (2 altıgen) uzaklaşır; anahtar kapalıyken durur', () => {
    const c = caster({ spellNames: ['Cloudkill'] });
    const s = field([c, ...foes(1)], { A: { col: 1, row: 3 }, F0: { col: 13, row: 0 } });
    const r = run(s, { type: 'cast_spell', actorId: 'A', spellName: 'Cloudkill', targetHex: { col: 6, row: 3 } });
    const z = r.state.map?.zones?.find((x) => x.spellId === 'cloudkill');
    expect(z).toBeDefined();
    const ev = zoneDriftEvents(r.state, 'A');
    const moved = ev.find((e) => e.type === 'zone_moved') as Extract<BattleEvent, { type: 'zone_moved' }>;
    const avg = (hs: Array<{ col: number }>) => hs.reduce((n, h) => n + h.col, 0) / hs.length;
    expect(avg(moved.hexes)).toBeGreaterThan(avg(z?.hexes ?? []));
    const off = { ...r.state, map: { ...(r.state.map as NonNullable<BattleState['map']>), ruleToggles: { spellsK19: false } } };
    expect(zoneDriftEvents(off, 'A')).toEqual([]);
  });
});

describe('Kuyruk 19: Compulsion', () => {
  const pos = { A: { col: 2, row: 3 }, B: { col: 8, row: 3 }, F0: { col: 4, row: 3 } };
  it('bonus eylemle yön: büyülenen hedef sonraki turunda o yöne ilerler, yön silinir; yön yokken hareket yok; eski sürümde kaçış', () => {
    const cast: Command = { type: 'cast_spell', actorId: 'A', spellName: 'Compulsion', targetHex: { col: 4, row: 3 } };
    const party = () => [caster({ spellNames: ['Compulsion'], casterTag: 'bard' }), mk('B', { ownerId: 'p1' }), ...foes(1, { speed: 30 })];
    const r = run(field(party(), pos), cast);
    expect(r.state.combatants.F0?.effects?.find((e) => e.id === 'spells:compulsion')?.compel).toEqual({});
    const dir = run(r.state, { type: 'spell_followup', actorId: 'A', targetId: 'B' });
    expect(dir.state.combatants.F0?.effects?.find((e) => e.id === 'spells:compulsion')?.compel?.dir).toBeDefined();
    const s2 = { ...dir.state, order: ['A', 'F0', 'B'] };
    const moved = run(s2, { type: 'end_turn', actorId: 'A' });
    const f0 = moved.state.combatants.F0 as Combatant;
    expect(f0.pos?.col).toBeGreaterThan(4);
    expect(f0.effects?.find((e) => e.id === 'spells:compulsion')?.compel).toEqual({});
    // Yön seçilmeden tur: hareket yok.
    const idle = run({ ...r.state, order: ['A', 'F0', 'B'] }, { type: 'end_turn', actorId: 'A' });
    expect(idle.state.combatants.F0?.pos).toEqual({ col: 4, row: 3 });
    // Eski sürüm: yön seçimi yok.
    const old = run(field(party(), pos, 15), cast);
    expect(execute(old.state, { type: 'spell_followup', actorId: 'A', targetId: 'B' }, P1, seededRng(1)).ok).toBe(false);
  });
});

describe('Kuyruk 19: Contagion', () => {
  const pos = { A: { col: 2, row: 3 }, F0: { col: 3, row: 3 } };
  it('Poisoned + seçilen yetenekte save dezavantajı; üç başarıda biter, üç başarısızlıkta kalıcı; eski sürümde durum zamanlayıcısı', () => {
    const cmd: Command = { type: 'cast_spell', actorId: 'A', spellName: 'Contagion', targetId: 'F0', choice: 'wis' };
    const party = () => [caster({ spellNames: ['Contagion'], casterTag: 'cleric' }), ...foes(1)];
    const r = run(field(party(), pos), cmd);
    const e = r.state.combatants.F0?.effects?.find((x) => x.id === 'spells:contagion');
    expect(e?.saveDis).toEqual(['wis']);
    expect(e?.repeatSave?.tally).toEqual({ need: 3, s: 0, f: 0 });
    expect(r.state.combatants.F0?.conditions).toContain('Poisoned');
    // Üç tur sonu save'i (DC 30: hep başarısız) → kalıcı, save'ler durur.
    let s = { ...r.state, order: ['F0', 'A'], turnIndex: 0 };
    for (let i = 0; i < 3; i++) { const q = execute({ ...s, turnIndex: 0 }, { type: 'end_turn', actorId: 'F0' }, GM, seededRng(10 + i)); if (!q.ok) throw new Error(q.error); s = q.state; }
    const after = s.combatants.F0?.effects?.find((x) => x.id === 'spells:contagion');
    expect(after?.repeatSave).toBeUndefined();
    expect(s.combatants.F0?.conditions).toContain('Poisoned');
    const old = run(field(party(), pos, 15), cmd);
    expect(old.state.combatants.F0?.effects?.some((x) => x.id === 'spells:contagion')).toBeFalsy();
    expect(old.state.combatants.F0?.conditions).toContain('Poisoned');
  });
});

describe('Kuyruk 19: Confusion', () => {
  const pos = { A: { col: 2, row: 3 }, F0: { col: 8, row: 3 }, F1: { col: 9, row: 3 } };
  it('tur başında d10: kaybedilen tur, rastgele saldırı ya da serbest; bonus eylem/tepki yok; eski sürümde her tur kayıp', () => {
    const cmd: Command = { type: 'cast_spell', actorId: 'A', spellName: 'Confusion', targetHex: { col: 8, row: 3 } };
    const party = () => [caster({ spellNames: ['Confusion'] }), ...foes(2, { weaponOptions: [sword] })];
    const r = run(field(party(), pos), cmd);
    const e = r.state.combatants.F0?.effects?.find((x) => x.id === 'spells:confusion');
    expect([e?.confused, e?.noBonus, e?.noReactions]).toEqual([true, true, true]);
    const seen = new Set<string>();
    for (let seed = 1; seed < 80 && seen.size < 3; seed++) {
      const q = execute({ ...r.state, order: ['A', 'F0', 'F1'], turnIndex: 0 }, { type: 'end_turn', actorId: 'A' }, P1, seededRng(seed));
      if (!q.ok) throw new Error(q.error);
      const n = q.events.find((x) => x.type === 'map_note' && x.text.includes('Confusion d10')) as Extract<BattleEvent, { type: 'map_note' }> | undefined;
      if (!n) continue;
      if (/seçer/.test(n.text)) seen.add('free');
      else if (/saldırır/.test(n.text)) { seen.add('strike'); expect(q.events.some((x) => x.type === 'attack_resolved' || x.type === 'save_resolved')).toBe(true); }
      else if (/hareket etmez/.test(n.text)) seen.add('lost');
    }
    expect([...seen].sort()).toEqual(['free', 'lost', 'strike']);
    const old = run(field(party(), pos, 15), cmd);
    expect(old.state.combatants.F0?.effects?.find((x) => x.id === 'spells:confusion')?.confused).toBeUndefined();
  });
});

describe('Kuyruk 19: Guardian of Faith ve Faithful Hound', () => {
  it('Guardian: merkez geçilmez, dolu altıgende belirmez, 60 hasarda kaybolur; eski sürümde merkez/bütçe yok', async () => {
    const { terrainAt } = await import('./movement');
    const pos = { A: { col: 2, row: 3 }, F0: { col: 5, row: 3 } };
    const party = () => [caster({ spellNames: ['Guardian of Faith'], casterTag: 'cleric' }), ...foes(1, { hp: 500, maxHp: 500 })];
    expect(execute(field(party(), pos), { type: 'cast_spell', actorId: 'A', spellName: 'Guardian of Faith', targetHex: { col: 5, row: 3 } }, P1, seededRng(1)).ok).toBe(false);
    const r = run(field(party(), pos), { type: 'cast_spell', actorId: 'A', spellName: 'Guardian of Faith', targetHex: { col: 4, row: 3 } });
    expect(terrainAt(r.state, { col: 4, row: 3 }).movement).toBe('blocked');
    let s = r.state;
    for (let i = 0; i < 6 && s.map?.zones?.some((z) => z.spellId === 'guardian-of-faith'); i++) {
      const q = execute({ ...s, order: ['A', 'F0'], turnIndex: 0 }, { type: 'end_turn', actorId: 'A' }, P1, seededRng(20 + i));
      if (!q.ok) throw new Error(q.error);
      const q2 = execute(q.state, { type: 'end_turn', actorId: 'F0' }, GM, seededRng(40 + i));
      if (!q2.ok) throw new Error(q2.error);
      s = q2.state;
    }
    expect(s.map?.zones?.some((z) => z.spellId === 'guardian-of-faith')).toBe(false);
    expect(500 - (s.combatants.F0?.hp ?? 0)).toBeGreaterThanOrEqual(60);
    const old = run(field(party(), pos, 15), { type: 'cast_spell', actorId: 'A', spellName: 'Guardian of Faith', targetHex: { col: 4, row: 3 } });
    expect(terrainAt(old.state, { col: 4, row: 3 }).movement).not.toBe('blocked');
  });
  it('Hound: büyücünün tur başında tek düşmana ısırık, düşmanın turunda değil; Magic eylemiyle 30 ft taşınır', () => {
    const pos = { A: { col: 1, row: 3 }, F0: { col: 6, row: 3 }, F1: { col: 6, row: 4 } };
    const party = () => [caster({ spellNames: ['Faithful Hound'] }), ...foes(2)];
    const r = run(field(party(), pos), { type: 'cast_spell', actorId: 'A', spellName: 'Faithful Hound', targetHex: { col: 5, row: 3 } });
    // Düşmanın tur başı: ısırık yok.
    const foeTurn = execute({ ...r.state, order: ['A', 'F0', 'F1'], turnIndex: 0 }, { type: 'end_turn', actorId: 'A' }, P1, seededRng(2));
    if (!foeTurn.ok) throw new Error(foeTurn.error);
    expect(foeTurn.events.some((e) => e.type === 'save_resolved' && e.label === 'Faithful Hound')).toBe(false);
    // Büyücünün tur başı: tek ısırık.
    const mine = execute({ ...r.state, order: ['F0', 'A', 'F1'], turnIndex: 0 }, { type: 'end_turn', actorId: 'F0' }, GM, seededRng(3));
    if (!mine.ok) throw new Error(mine.error);
    expect(mine.events.filter((e) => e.type === 'save_resolved' && e.label === 'Faithful Hound')).toHaveLength(1);
    const mv = run({ ...r.state, combatants: { ...r.state.combatants, A: { ...(r.state.combatants.A as Combatant), economy: { ...(r.state.combatants.A as Combatant).economy, action: false } } } },
      { type: 'spell_followup', actorId: 'A', targetId: 'A', targetHex: { col: 8, row: 3 } });
    expect(mv.state.map?.zones?.find((z) => z.spellId === 'faithful-hound')?.center).toEqual({ col: 8, row: 3 });
    expect(execute(r.state, { type: 'spell_followup', actorId: 'A', targetId: 'A', targetHex: { col: 13, row: 3 } }, P1, seededRng(1)).ok).toBe(false);
  });
});

describe('Kuyruk 19: Dimension Door ve Tree Stride', () => {
  it('Dimension Door bitişik dostu varışın yanına götürür; eski sürümde yalnızca büyücü', () => {
    const pos = { A: { col: 2, row: 3 }, B: { col: 3, row: 3 } };
    const party = () => [caster({ spellNames: ['Dimension Door'] }), mk('B', { ownerId: 'p1' })];
    const cmd: Command = { type: 'cast_spell', actorId: 'A', spellName: 'Dimension Door', targetHex: { col: 10, row: 3 }, targetId: 'B' };
    const r = run(field(party(), pos), cmd);
    expect(r.state.combatants.A?.pos).toEqual({ col: 10, row: 3 });
    const b = r.state.combatants.B?.pos as { col: number; row: number };
    expect(Math.abs(b.col - 10) + Math.abs(b.row - 3)).toBeLessThanOrEqual(2);
    const old = run(field(party(), pos, 15), cmd);
    expect(old.state.combatants.B?.pos).toEqual({ col: 3, row: 3 });
  });
  it('Tree Stride her tur bir kez 5 ft hareketle ağaçtan ağaca; eski sürümde yeniden kullanım yok', () => {
    const pos = { A: { col: 2, row: 3 }, F0: { col: 13, row: 6 } };
    const mkField = (k: number) => {
      const s = field([caster({ spellNames: ['Tree Stride'] }), ...foes(1)], pos, k);
      const tiles = (s.map as NonNullable<BattleState['map']>).tiles.map((row, ri) => [...row].map((ch, ci) => ((ci === 3 || ci === 8 || ci === 12) && ri === 3 ? 'a' : ch)).join(''));
      return { ...s, map: { ...(s.map as NonNullable<BattleState['map']>), tiles } };
    };
    const r = run(mkField(16), { type: 'cast_spell', actorId: 'A', spellName: 'Tree Stride', targetHex: { col: 7, row: 3 } });
    const a1 = run(r.state, { type: 'spell_followup', actorId: 'A', targetId: 'A', targetHex: { col: 11, row: 3 } });
    expect(a1.state.combatants.A?.pos).toEqual({ col: 11, row: 3 });
    expect(a1.state.combatants.A?.movementUsed).toBe((r.state.combatants.A?.movementUsed ?? 0) + 1);
    expect(execute(a1.state, { type: 'spell_followup', actorId: 'A', targetId: 'A', targetHex: { col: 7, row: 3 } }, P1, seededRng(1)).ok).toBe(false);
    const old = run(mkField(15), { type: 'cast_spell', actorId: 'A', spellName: 'Tree Stride', targetHex: { col: 7, row: 3 } });
    expect(execute(old.state, { type: 'spell_followup', actorId: 'A', targetId: 'A', targetHex: { col: 11, row: 3 } }, P1, seededRng(1)).ok).toBe(false);
  });
});

describe('Kuyruk 19: Banishment ve Dispel Evil and Good', () => {
  const pos = { A: { col: 2, row: 3 }, F0: { col: 3, row: 3 }, F1: { col: 9, row: 3 } };
  const cycle = (s0: BattleState, rounds: number) => {
    let s = s0;
    for (let i = 0; i < rounds * 3 && s.status === 'active'; i++) {
      const id = s.order[s.turnIndex] as string;
      const q = execute(s, { type: 'end_turn', actorId: id }, s.combatants[id]?.side === 'enemies' ? GM : P1, seededRng(100 + i));
      if (!q.ok) throw new Error(q.error);
      s = q.state;
    }
    return s;
  };
  it('Banishment tam sürerse Fiend geri dönmez; Humanoid aynı yerine (dolu ise en yakın boş) döner', () => {
    const party = (type: string) => [caster({ spellNames: ['Banishment'], hp: 999, maxHp: 999 }), ...foes(2, { creatureType: type })];
    const r = run(field(party('fiend'), pos), { type: 'cast_spell', actorId: 'A', spellName: 'Banishment', targetId: 'F0' });
    expect(r.state.combatants.F0?.effects?.find((e) => e.banished)?.banishForever).toBe(true);
    const after = cycle(r.state, 12);
    expect(after.combatants.F0?.exiled).toBe(true);
    const h = run(field(party('humanoid'), pos), { type: 'cast_spell', actorId: 'A', spellName: 'Banishment', targetId: 'F0' });
    expect(h.state.combatants.F0?.effects?.find((e) => e.banished)?.banishForever).toBeUndefined();
    // F1 sürgündekinin altıgenine geçer; dönüşte F0 komşu boş altıgene.
    const crowd = { ...h.state, combatants: { ...h.state.combatants, F1: { ...(h.state.combatants.F1 as Combatant), pos: { col: 3, row: 3 } } } };
    const back = cycle(crowd, 12);
    expect(back.combatants.F0?.exiled).toBeUndefined();
    expect(back.combatants.F0?.pos).not.toEqual(back.combatants.F1?.pos);
  });
  it('Dispel Evil and Good: Dismissal bitişik Fiend\'i savaştan çıkarır ve büyü biter; eski sürümde özel işlev yok', () => {
    const party = () => [caster({ spellNames: ['Dispel Evil and Good'], casterTag: 'cleric' }), ...foes(2, { creatureType: 'fiend' })];
    const r = run(field(party(), pos), { type: 'cast_spell', actorId: 'A', spellName: 'Dispel Evil and Good' });
    const s = { ...r.state, combatants: { ...r.state.combatants, A: { ...(r.state.combatants.A as Combatant), economy: { ...(r.state.combatants.A as Combatant).economy, action: false } } } };
    const d = run(s, { type: 'spell_followup', actorId: 'A', targetId: 'F0' });
    expect(d.state.combatants.F0?.exiled).toBe(true);
    expect(d.state.combatants.A?.concentration).toBeNull();
    const o = run(field(party(), pos, 15), { type: 'cast_spell', actorId: 'A', spellName: 'Dispel Evil and Good' });
    const os = { ...o.state, combatants: { ...o.state.combatants, A: { ...(o.state.combatants.A as Combatant), economy: { ...(o.state.combatants.A as Combatant).economy, action: false } } } };
    expect(execute(os, { type: 'spell_followup', actorId: 'A', targetId: 'F0' }, P1, seededRng(1)).ok).toBe(false);
  });
});

describe('Kuyruk 19: Dominate tepkisi', () => {
  it('yönetilenin tepkisi büyücünün tepkisini harcar; büyücünün tepkisi yoksa yönetilen tepki veremez', async () => {
    const { applyEvents } = await import('./reduce');
    const { canReact } = await import('./reactions');
    const s = field([caster(), ...foes(1)], { A: { col: 2, row: 3 }, F0: { col: 3, row: 3 } });
    const dom = applyEvents(s, [{ type: 'effect_added', targetId: 'F0', effect: { id: 'spells:dominate-person', name: 'Dominate Person', sourceId: 'A', dominate: true } }]);
    const used = applyEvents(dom, [{ type: 'reaction_used', actorId: 'F0', reaction: OPP, name: 'Fırsat', trigger: 'leave' }]);
    expect(used.combatants.A?.economy.reaction).toBe(true);
    const casterUsed = applyEvents(dom, [{ type: 'reaction_used', actorId: 'A', reaction: OPP, name: 'Fırsat', trigger: 'leave' }]);
    expect(canReact(casterUsed.combatants.F0)).toBe(false);
    const old = { ...dom, kuralSurumu: 15 };
    expect(canReact(applyEvents(old, [{ type: 'reaction_used', actorId: 'A', reaction: OPP, name: 'Fırsat', trigger: 'leave' }]).combatants.F0)).toBe(true);
  });
});
const OPP = 'opportunity-attack';

describe('Kuyruk 19: Telekinesis', () => {
  const pos = { A: { col: 2, row: 3 }, F0: { col: 5, row: 3 } };
  const party = () => [caster({ spellNames: ['Telekinesis'] }), ...foes(1)];
  it('seçilen altıgene taşır ve Restrained; havaya kaldırılan büyücünün sonraki tur sonunda düşer; eski sürümde uzağa itme', () => {
    const r = run(field(party(), pos), { type: 'cast_spell', actorId: 'A', spellName: 'Telekinesis', targetId: 'F0', targetHex: { col: 5, row: 6 } });
    expect(r.state.combatants.F0?.pos).toEqual({ col: 5, row: 6 });
    expect(r.state.combatants.F0?.conditions).toContain('Restrained');
    const lift = run(field(party(), pos), { type: 'cast_spell', actorId: 'A', spellName: 'Telekinesis', targetId: 'F0', choice: 'lift' });
    let s = { ...lift.state, order: ['A', 'F0'] };
    for (let i = 0; i < 4; i++) {
      const id = s.order[s.turnIndex] as string;
      const q = execute(s, { type: 'end_turn', actorId: id }, id === 'A' ? P1 : GM, seededRng(5 + i));
      if (!q.ok) throw new Error(q.error);
      if (i === 2) expect(q.events.some((e) => e.type === 'map_effect' && e.rule === 'fall' && e.targetId === 'F0')).toBe(true);
      s = q.state;
    }
    expect(s.combatants.F0?.effects?.some((e) => e.id === 'spells:telekinesis')).toBeFalsy();
    const old = run(field(party(), pos, 15), { type: 'cast_spell', actorId: 'A', spellName: 'Telekinesis', targetHex: { col: 5, row: 3 } });
    expect(old.state.combatants.F0?.pos?.col).toBeGreaterThan(5);
  });
  it('taşınmayan nesne kendiliğinden taşınır', () => {
    const s0 = field(party(), pos);
    const s = { ...s0, map: { ...(s0.map as NonNullable<BattleState['map']>), objects: [{ id: 'o1', kind: 'crate', at: { col: 4, row: 2 } } as never] } };
    const r = run(s, { type: 'cast_spell', actorId: 'A', spellName: 'Telekinesis', targetId: 'o1', targetHex: { col: 4, row: 5 } });
    expect(r.state.map?.objects?.[0]?.at).toEqual({ col: 4, row: 5 });
  });
});

describe('Kuyruk 19: Resilient Sphere', () => {
  const pos = { A: { col: 2, row: 3 }, B: { col: 3, row: 3 }, F0: { col: 6, row: 3 } };
  it('içerideki eylemle yarım hız yuvarlar; bitişikteki kaldırıp taşır; eski sürümde ikisi de yok', () => {
    const party = (k = 16) => field([caster({ spellNames: ['Resilient Sphere'] }), mk('B', { ownerId: 'p1', speed: 30 }), ...foes(1, { speed: 30 })], pos, k);
    const r = run(party(), { type: 'cast_spell', actorId: 'A', spellName: 'Resilient Sphere', targetId: 'F0' });
    expect(r.state.combatants.F0?.effects?.some((e) => e.sealed)).toBe(true);
    const foeTurn = { ...r.state, order: ['F0', 'A', 'B'], turnIndex: 0 };
    const roll = execute(foeTurn, { type: 'sphere_roll', actorId: 'F0', to: { col: 9, row: 3 } }, GM, seededRng(1));
    expect(roll.ok && roll.state.combatants.F0?.pos).toEqual({ col: 9, row: 3 });
    expect(execute(foeTurn, { type: 'sphere_roll', actorId: 'F0', to: { col: 11, row: 3 } }, GM, seededRng(1)).ok).toBe(false);
    // B yanına gelip küreyi alır ve yürür: küre arkasında.
    const near = { ...r.state, order: ['B', 'A', 'F0'], turnIndex: 0, combatants: { ...r.state.combatants, B: { ...(r.state.combatants.B as Combatant), pos: { col: 5, row: 3 } } } };
    const pick = run(near, { type: 'sphere_carry', actorId: 'B', targetId: 'F0' });
    const walk = run(pick.state, { type: 'move', actorId: 'B', to: { col: 5, row: 6 } });
    const f0 = walk.state.combatants.F0?.pos as { col: number; row: number };
    expect(Math.abs(f0.row - 6) + Math.abs(f0.col - 5)).toBeLessThanOrEqual(2);
    const old = run(party(15), { type: 'cast_spell', actorId: 'A', spellName: 'Resilient Sphere', targetId: 'F0' });
    expect(execute({ ...old.state, order: ['F0', 'A', 'B'], turnIndex: 0 }, { type: 'sphere_roll', actorId: 'F0', to: { col: 8, row: 3 } }, GM, seededRng(1)).ok).toBe(false);
  });
});

describe('Kuyruk 19: duvarlar', () => {
  const pos = { A: { col: 2, row: 3 }, F0: { col: 6, row: 3 } };
  const party = (spell: string) => [caster({ spellNames: [spell], hp: 300, maxHp: 300 }), ...foes(1)];
  it('Wall of Force: içindeki yaratık uzak yana itilir, görüşü kesmez; halka biçimi; eski sürümde itme yok', async () => {
    const { terrainAt } = await import('./movement');
    const r = run(field(party('Wall of Force'), pos), { type: 'cast_spell', actorId: 'A', spellName: 'Wall of Force', targetHex: { col: 6, row: 3 }, wallShape: 'ring' });
    const z = r.state.map?.zones?.find((x) => x.spellId === 'wall-of-force');
    expect(z?.hexes.length).toBe(12);
    const ring = run(field(party('Wall of Force'), pos), { type: 'cast_spell', actorId: 'A', spellName: 'Wall of Force', targetHex: { col: 6, row: 3 } });
    const wz = ring.state.map?.zones?.find((x) => x.spellId === 'wall-of-force');
    expect(wz?.hexes.some((h) => h.col === ring.state.combatants.F0?.pos?.col && h.row === ring.state.combatants.F0?.pos?.row)).toBe(false);
    expect(terrainAt(ring.state, (wz?.hexes[0]) as { col: number; row: number }).blocksSight).toBe(false);
    const old = run(field(party('Wall of Force'), pos, 15), { type: 'cast_spell', actorId: 'A', spellName: 'Wall of Force', targetHex: { col: 6, row: 3 } });
    expect(old.state.combatants.F0?.pos).toEqual({ col: 6, row: 3 });
  });
  it('Wall of Stone: panel 90 HP, saldırıyla yıkılır; Wall of Fire: hasar yüzü büyücüden uzak yanda', async () => {
    const r = run(field(party('Wall of Stone'), { A: { col: 2, row: 3 }, F0: { col: 12, row: 6 } }), { type: 'cast_spell', actorId: 'A', spellName: 'Wall of Stone', targetHex: { col: 6, row: 3 } });
    const z = r.state.map?.zones?.find((x) => x.spellId === 'wall-of-stone') as NonNullable<BattleState['map']>['zones'] extends (infer U)[] | undefined ? U : never;
    const h = z.hexes[0] as { col: number; row: number };
    const big = { label: 'Balyoz', attackBonus: 99, damage: '100', damageType: 'bludgeoning', reachFt: 500, ranged: false } as never;
    const fresh = { ...r.state, combatants: { ...r.state.combatants, A: { ...(r.state.combatants.A as Combatant), economy: { ...(r.state.combatants.A as Combatant).economy, action: false, attacksLeft: 1 } } } };
    const hit = run(fresh, { type: 'attack_object', actorId: 'A', objectId: `wall:${z.id}:${h.col},${h.row}`, option: big });
    expect(hit.state.map?.zones?.find((x) => x.id === z.id)?.hexes.some((x) => x.col === h.col && x.row === h.row)).toBe(false);
    const f = run(field(party('Wall of Fire'), { A: { col: 2, row: 3 }, F0: { col: 12, row: 6 } }), { type: 'cast_spell', actorId: 'A', spellName: 'Wall of Fire', targetHex: { col: 6, row: 3 } });
    const fz = f.state.map?.zones?.find((x) => x.spellId === 'wall-of-fire');
    expect((fz?.endHexes ?? []).length).toBeGreaterThan(0);
    const { distance } = await import('../rules/hex');
    const A = { col: 2, row: 3 };
    const nearestWall = (e: { col: number; row: number }) => (fz?.hexes ?? []).reduce((a, b) => (distance(e, b) < distance(e, a) ? b : a));
    expect(fz?.endHexes?.every((e) => distance(A, e) >= distance(A, nearestWall(e)))).toBe(true);
  });
});

describe('Kuyruk 19: Mislead ve Antilife Shell', () => {
  it('Mislead: Invisible + ikiz; ikiz Magic eylemiyle 2 × hız taşınır; eski sürümde ikiz yok', () => {
    const pos = { A: { col: 2, row: 3 }, F0: { col: 12, row: 3 } };
    const party = (k = 16) => field([caster({ spellNames: ['Mislead'], speed: 20 }), ...foes(1)], pos, k);
    const r = run(party(), { type: 'cast_spell', actorId: 'A', spellName: 'Mislead' });
    expect(r.state.combatants.A?.conditions).toContain('Invisible');
    const z = r.state.map?.zones?.find((x) => x.spellId === 'mislead');
    expect(z?.center).toEqual({ col: 2, row: 3 });
    const fresh = { ...r.state, combatants: { ...r.state.combatants, A: { ...(r.state.combatants.A as Combatant), economy: { ...(r.state.combatants.A as Combatant).economy, action: false } } } };
    const mv = run(fresh, { type: 'spell_followup', actorId: 'A', targetId: 'A', targetHex: { col: 9, row: 3 } }, 1);
    expect(mv.state.map?.zones?.find((x) => x.spellId === 'mislead')?.center).toEqual({ col: 9, row: 3 });
    expect(execute(fresh, { type: 'spell_followup', actorId: 'A', targetId: 'A', targetHex: { col: 12, row: 2 } }, P1, seededRng(1)).ok).toBe(false);
    expect(run(party(15), { type: 'cast_spell', actorId: 'A', spellName: 'Mislead' }).state.map?.zones?.length ?? 0).toBe(0);
  });
  it('Antilife Shell: büyücü auranın içine bir yaratık sokarsa büyü biter', () => {
    const pos = { A: { col: 2, row: 3 }, F0: { col: 7, row: 3 } };
    const s = field([caster({ spellNames: ['Antilife Shell'], speed: 30 }), ...foes(1)], pos);
    const r = run(s, { type: 'cast_spell', actorId: 'A', spellName: 'Antilife Shell' });
    const fresh = { ...r.state, combatants: { ...r.state.combatants, A: { ...(r.state.combatants.A as Combatant), movementUsed: 0 } } };
    const mv = run(fresh, { type: 'move', actorId: 'A', to: { col: 5, row: 3 } });
    expect(mv.state.combatants.A?.concentration).toBeNull();
  });
});

describe('Kuyruk 19: Giant Insect biçimleri', () => {
  const pos = { A: { col: 2, row: 3 }, F0: { col: 6, row: 3 } };
  it('örümcek Web Bolt, kırkayak bonus eylemli Venomous Spew, eşek arısı uçar; Poison Jab +1d4 Poison; eski sürümde yalnızca Poison Jab', () => {
    const party = (k = 16) => field([caster({ spellNames: ['Giant Insect'], casterTag: 'druid' }), ...foes(1)], pos, k);
    const att = (choice: string, k = 16) => {
      const r = run(party(k), { type: 'cast_spell', actorId: 'A', spellName: 'Giant Insect', targetHex: { col: 4, row: 3 }, choice });
      return Object.values(r.state.combatants).find((c) => c.summon?.spellId === 'giant-insect') as Combatant;
    };
    expect(att('spider').attacks.map((a) => a.name)).toEqual(['Poison Jab', 'Web Bolt']);
    const c = att('centipede');
    expect(c.attacks.find((a) => a.name === 'Venomous Spew')?.bonusAction).toBe(true);
    expect(att('wasp').fly).toBeGreaterThan(0);
    expect(att('spider').traits).toContain('climber');
    expect(att('spider', 15).attacks.map((a) => a.name)).toEqual(['Poison Jab']);
  });
});

describe('Kuyruk 19: Animate Objects', () => {
  const pos = { A: { col: 2, row: 3 }, F0: { col: 12, row: 3 } };
  it('Huge seçimi: değiştirici 4 → 1 Huge + 1 Medium; emir yoksa nesne Kaçın yapar, emirle oynar; eski sürümde 4 Medium', () => {
    const party = (k = 16) => field([caster({ spellNames: ['Animate Objects'], spellMod: 4 }), ...foes(1)], pos, k);
    const r = run(party(), { type: 'cast_spell', actorId: 'A', spellName: 'Animate Objects', targetHex: { col: 3, row: 3 }, choice: 'huge' });
    const objs = Object.values(r.state.combatants).filter((c) => c.summon?.spellId === 'animate-objects');
    expect(objs.map((c) => c.size).sort()).toEqual(['H', 'M']);
    expect(objs.find((c) => c.size === 'H')?.maxHp).toBe(40);
    // Emirsiz: sıradaki nesnenin turu geçer (Kaçın).
    const end = run(r.state, { type: 'end_turn', actorId: 'A' });
    expect(end.events.some((e) => e.type === 'condition_timer' || (e.type === 'condition_changed' && e.condition === 'Dodge'))).toBe(true);
    const old = run(party(15), { type: 'cast_spell', actorId: 'A', spellName: 'Animate Objects', targetHex: { col: 3, row: 3 }, choice: 'huge' });
    expect(Object.values(old.state.combatants).filter((c) => c.summon?.spellId === 'animate-objects').map((c) => c.size)).toEqual(['M', 'M', 'M', 'M']);
  });
});

describe('Kuyruk 19: Arcane Hand', () => {
  const pos = { A: { col: 2, row: 3 }, F0: { col: 8, row: 3 } };
  it('kendi turu yok, bonus eylemle taşınıp yakalar ve ezer; yer kaplamaz; eski sürümde kendi turunda', () => {
    const party = (k = 16) => field([caster({ spellNames: ['Arcane Hand'], spellMod: 5 }), ...foes(1)], pos, k);
    const r = run(party(), { type: 'cast_spell', actorId: 'A', spellName: 'Arcane Hand', targetHex: { col: 4, row: 3 } });
    const hand = Object.values(r.state.combatants).find((c) => c.summon?.spellId === 'arcane-hand') as Combatant;
    expect(hand.summon?.hand).toBe(true);
    expect(hand.summon?.ownerBonus?.moveFt).toBe(60);
    const g = run(r.state, { type: 'summon_move', actorId: 'A', to: { col: 7, row: 3 }, ramId: 'F0', hand: 'grasp' });
    expect(g.state.combatants.F0?.grapple?.by).toBe(hand.id);
    const next = { ...g.state, combatants: { ...g.state.combatants, A: { ...(g.state.combatants.A as Combatant), economy: { ...(g.state.combatants.A as Combatant).economy, bonus: false } } } };
    const c = run(next, { type: 'summon_move', actorId: 'A', to: { col: 7, row: 3 }, ramId: 'F0', hand: 'crush' });
    expect((c.state.combatants.F0?.hp ?? 200)).toBeLessThan(200);
    const old = run(party(15), { type: 'cast_spell', actorId: 'A', spellName: 'Arcane Hand', targetHex: { col: 4, row: 3 } });
    expect(Object.values(old.state.combatants).find((x) => x.summon?.spellId === 'arcane-hand')?.summon?.hand).toBeUndefined();
  });
});

describe('Kuyruk 19: Conjure Elemental', () => {
  it('tek tutsak; tutsak tur başında DEX save atar (başarısızsa 4d8); eski sürümde herkes tutulur', () => {
    const pos = { A: { col: 2, row: 3 }, F0: { col: 7, row: 3 }, F1: { col: 7, row: 4 } };
    const go = (k: number) => {
      const s = field([caster({ spellNames: ['Conjure Elemental'] }), ...foes(2)], pos, k);
      const r = run(s, { type: 'cast_spell', actorId: 'A', spellName: 'Conjure Elemental', targetHex: { col: 6, row: 4 }, choice: 'fire' });
      let st = { ...r.state, order: ['A', 'F0', 'F1'], turnIndex: 0 };
      const q1 = execute(st, { type: 'end_turn', actorId: 'A' }, P1, seededRng(3)); if (!q1.ok) throw new Error(q1.error); st = q1.state;
      const q2 = execute(st, { type: 'end_turn', actorId: 'F0' }, GM, seededRng(4)); if (!q2.ok) throw new Error(q2.error); st = q2.state;
      return st;
    };
    const held = (st: BattleState) => ['F0', 'F1'].filter((id) => st.combatants[id]?.effects?.some((e) => e.id.startsWith('conjure-elemental'))).length;
    expect(held(go(16))).toBe(1);
    expect(held(go(15))).toBe(2);
  });
});
