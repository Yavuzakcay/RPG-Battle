/**
 * Görev BOSS-ATOLYESI (kural sürümü 124; BOSS-ATOLYESI-124 öncesi 123): büyüsüz silaha bağışıklık/direnç (A1), büyü seviyesi bağışıklığı (A2), çok fazlı boss ve
 * faz görseli (A3). Her maddede 124 davranışı ve 123'de (eski kayıt/replay) çalışmaması.
 */
import { describe, expect, it } from 'vitest';
import { getMonster, type FazBlock, type Monster } from '../data';
import { execute } from './commands';
import { combatantFromMonster, startBattle } from './create';
import { BOSS_ATOLYE_VERSION, bossAtolyeOn } from './bossAtolyeSurum';
import { guardExtras, magicalOption, spellImmuneTo, zoneSpellImmune } from './bossSavunma';
import { fazlarOf } from './bossFazlar';
import { CURRENT_RULES } from './ruleVersion';
import { arena, caster } from './b93fixtures';
import { GM, mk, scripted } from './fixtures';
import { replay } from './reduce';
import { chooseCommand, scoredCandidates } from './ai';
import { sufficientSlot } from './bossSavunma';
import { describeEvent } from '../ui/log';
import { fazlarErrors } from '../rules/faz2Schema';
import type { Offset } from '../rules/hex';
import type { AttackOption, BattleEvent, BattleState, Combatant, CombatantAttack, SpellZone } from './types';

const o = (col: number, row: number): Offset => ({ col, row });
type Resolved = Extract<BattleEvent, { type: 'attack_resolved' }>;
const hits = (evs: BattleEvent[], id = 'B') => evs.filter((e): e is Resolved => e.type === 'attack_resolved' && e.targetId === id);
const sword: AttackOption = { label: 'Longsword', attackBonus: 5, damage: '1d8+3', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword', weaponId: 'longsword' };
const fist: AttackOption = { label: 'Unarmed Strike', attackBonus: 5, damage: '1d4+3', damageType: 'bludgeoning', ranged: false, spell: false, tag: 'unarmed', weaponId: 'unarmed-strike' };
const swing = (opt: AttackOption, foe: Partial<Combatant>, me: Partial<Combatant> = {}, rules?: number) => {
  const r = arena(mk('A', { ownerId: 'p1', hp: 30, maxHp: 30, ...me }), [['B', { ac: 10, ...foe }, o(4, 3)]], { rules });
  return hits(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: opt }))[0] as Resolved;
};

describe('BOSS-ATOLYESI: sürüm', () => {
  it('tek sabit 124, güncel sürüm; 123 kapalı', () => {
    expect(BOSS_ATOLYE_VERSION).toBe(124);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(124);
    expect(bossAtolyeOn({ kuralSurumu: 124 })).toBe(true);
    expect(bossAtolyeOn({ kuralSurumu: 123 })).toBe(false);
    expect(bossAtolyeOn({})).toBe(false);
  });
});

describe('A1: büyüsüz silaha bağışıklık / direnç', () => {
  it('sıradan silah: bağışıkta 0, dirençte yarı; neden olayda; 123\'de tam hasar', () => {
    const full = swing(sword, {});
    expect(full.hit).toBe(true);
    expect(full.appliedDamage).toBeGreaterThan(0);
    const imm = swing(sword, { buyusuzSilah: 'bagisik' });
    expect(imm.hit).toBe(true);
    expect(imm.appliedDamage).toBe(0);
    expect(imm.guard).toBe('bagisik');
    const res = swing(sword, { buyusuzSilah: 'direnc' });
    expect(res.appliedDamage).toBe(Math.floor(full.appliedDamage / 2));
    expect(res.guard).toBe('direnc');
    const old = swing(sword, { buyusuzSilah: 'bagisik' }, {}, 123);
    expect(old.appliedDamage).toBe(full.appliedDamage);
    expect(old.guard).toBeUndefined();
  });

  it('+N silah (enchant), eşya bağı ve büyülü silah listesi büyülü sayılır', () => {
    expect(swing({ ...sword, enchant: 1 }, { buyusuzSilah: 'bagisik' }).appliedDamage).toBeGreaterThan(0);
    expect(swing(sword, { buyusuzSilah: 'bagisik' }, { buyuluSilahlar: ['longsword'] }).appliedDamage).toBeGreaterThan(0);
  });

  it('silahı güçlendiren süren etki (Magic Weapon, Shillelagh) büyülü; Unarmed Strike büyüsüz', () => {
    const mw = { id: 'mw', name: 'Magic Weapon', sourceId: 'A' };
    expect(swing(sword, { buyusuzSilah: 'bagisik' }, { effects: [mw] }).appliedDamage).toBeGreaterThan(0);
    const shil = { id: 'sh', name: 'Shillelagh', sourceId: 'A', weaponOverride: { weapons: ['longsword'], die: '1d8', attack: 5, mod: 3 } };
    expect(swing(sword, { buyusuzSilah: 'bagisik' }, { effects: [shil] }).appliedDamage).toBeGreaterThan(0);
    expect(swing(fist, { buyusuzSilah: 'bagisik' }).appliedDamage).toBe(0);
  });

  it('B/P/S dışındaki tür etkilenmez (ateşli silah seçeneği tam)', () => {
    const fire = swing({ ...sword, damageType: 'fire' }, { buyusuzSilah: 'bagisik' });
    expect(fire.appliedDamage).toBeGreaterThan(0);
    expect(fire.guard).toBeUndefined();
  });

  it('büyü saldırısı büyülüdür', () => {
    const a = mk('A');
    const r = arena(a, [['B', {}, o(4, 3)]]);
    expect(magicalOption(r.state, r.c('A'), { ...sword, spell: true })).toBe(true);
    expect(magicalOption(r.state, r.c('A'), sword)).toBe(false);
  });

  it('aynı türdeki ek zarlar (Sneak Attack gibi) 0\'lanır, başka tür ek kendi kuralıyla', () => {
    const prof = { resistances: [], immunities: [], vulnerabilities: [] };
    const out = guardExtras([
      { label: 'Sneak Attack', rolls: [7], type: 'piercing', raw: 7, applied: 7, note: null },
      { label: 'Flame Tongue', rolls: [5], type: 'fire', raw: 5, applied: 5, note: null },
    ], 'bagisik', prof);
    expect(out[0]).toMatchObject({ applied: 0, note: 'immune' });
    expect(out[1]).toMatchObject({ applied: 5 });
    const half = guardExtras([{ label: 'Rage', rolls: [3], type: 'slashing', raw: 3, applied: 3, note: null }], 'direnc', prof);
    expect(half[0]).toMatchObject({ applied: 1, note: 'resistant' });
  });

  it('canavarın doğal saldırısı büyüsüz; veride `buyulu` işaretli saldırı büyülü', () => {
    const claw = (buyulu?: boolean): CombatantAttack => ({ name: 'Claw', bonus: 30, damageDice: '2d6', damageType: 'slashing', repeat: 1, ranged: false, reachFt: 5, text: '', ...(buyulu ? { buyulu } : {}) });
    const run = (buyulu: boolean | undefined, rules?: number) => {
      const r = arena(mk('A', { ownerId: 'p1', hp: 60, maxHp: 60, ac: 10, buyusuzSilah: 'bagisik' }), [['B', { attacks: [claw(buyulu)] }, o(4, 3)]], { rules });
      r.state = { ...r.state, turnIndex: 1 };
      return hits(r.do({ type: 'monster_attack', actorId: 'B', targetId: 'A', attackIndex: 0 }, GM), 'A')[0] as Resolved;
    };
    expect(run(undefined).appliedDamage).toBe(0);
    expect(run(undefined).guard).toBe('bagisik');
    expect(run(true).appliedDamage).toBeGreaterThan(0);
    expect(run(undefined, 123).appliedDamage).toBeGreaterThan(0);
  });

  it('saldırı olmayan hasar etkilenmez (Game Master can ayarı / alan hasarı)', () => {
    const r = arena(mk('A', { ownerId: 'p1' }), [['B', { buyusuzSilah: 'bagisik', hp: 60, maxHp: 60 }, o(4, 3)]]);
    r.do({ type: 'adjust_hp', targetId: 'B', hp: 40 }, GM);
    expect(r.c('B').hp).toBe(40);
  });
});

describe('A2: büyü seviyesi bağışıklığı', () => {
  it('cantrip (0) bağışık hedefte etkisiz: ıskaya çevrilir, `spell_immune` olayı; 123\'de vurur', () => {
    const a = caster({ spellNames: ['Fire Bolt'] });
    const now = arena(a, [['B', { buyuSeviyeBagisik: 0 }, o(5, 3)]]);
    const evs = now.do({ type: 'cast_spell', actorId: 'A', spellName: 'Fire Bolt', targetId: 'B' });
    expect(now.c('B').hp).toBe(60);
    expect(evs.some((e) => e.type === 'spell_immune' && e.targetId === 'B' && e.level === 0)).toBe(true);
    const h = hits(evs)[0] as Resolved;
    expect(h.hit).toBe(false);
    expect(describeEvent(evs.find((e) => e.type === 'spell_immune') as BattleEvent, now.state)).toBeTruthy();
    now.replays();
    const old = arena(a, [['B', { buyuSeviyeBagisik: 0 }, o(5, 3)]], { rules: 123 });
    old.do({ type: 'cast_spell', actorId: 'A', spellName: 'Fire Bolt', targetId: 'B' });
    expect(old.c('B').hp).toBeLessThan(60);
  });

  it('slot sınırı: 1. seviye Magic Missile 1\'de etkisiz, 2. seviye slotla işler', () => {
    const a = caster({ spellNames: ['Magic Missile'] });
    const lo = arena(a, [['B', { buyuSeviyeBagisik: 1 }, o(5, 3)]]);
    lo.do({ type: 'cast_spell', actorId: 'A', spellName: 'Magic Missile', targetId: 'B', slotLevel: 1 });
    expect(lo.c('B').hp).toBe(60);
    // Slot yine harcanır (büyü yapıldı).
    expect(lo.c('A').spellSlots[0]).toBe(3);
    const hi = arena(a, [['B', { buyuSeviyeBagisik: 1 }, o(5, 3)]]);
    hi.do({ type: 'cast_spell', actorId: 'A', spellName: 'Magic Missile', targetId: 'B', slotLevel: 2 });
    expect(hi.c('B').hp).toBeLessThan(60);
  });

  it('alan büyüsünde yalnız bağışık yaratık etkilenmez; diğeri aynen', () => {
    const a = caster({ spellNames: ['Fireball'], spellSlots: [4, 3, 3, 0, 0, 0, 0, 0, 0] });
    const r = arena(a, [['B', { buyuSeviyeBagisik: 3 }, o(8, 3)], ['E', {}, o(8, 4)]]);
    const evs = r.do({ type: 'cast_spell', actorId: 'A', spellName: 'Fireball', targetHex: o(8, 3) });
    expect(r.c('B').hp).toBe(60);
    expect(r.c('E').hp).toBeLessThan(60);
    expect(evs.filter((e) => e.type === 'spell_immune').map((e) => (e as { targetId: string }).targetId)).toEqual(['B']);
  });

  it('kendi tarafından gelen büyü takılmaz; karşı taraftan takılır', () => {
    const r = arena(mk('A', { ownerId: 'p1' }), [['B', { buyuSeviyeBagisik: 5 }, o(4, 3)]]);
    expect(spellImmuneTo(r.state, r.c('B'), 'enemies', 1)).toBe(false);
    expect(spellImmuneTo(r.state, r.c('B'), 'party', 5)).toBe(true);
    expect(spellImmuneTo(r.state, r.c('B'), 'party', 6)).toBe(false);
    expect(spellImmuneTo({ ...r.state, kuralSurumu: 123 }, r.c('B'), 'party', 1)).toBe(false);
  });

  it('kalıcı alan yapım seviyesini taşır; yüzey etkilenmez', () => {
    const r = arena(mk('A', { ownerId: 'p1' }), [['B', { buyuSeviyeBagisik: 3 }, o(4, 3)]]);
    const zone = { id: 'z', spellId: 'spirit-guardians', ownerId: 'A', slotLevel: 3, hexes: [] } as unknown as SpellZone;
    expect(zoneSpellImmune(r.state, zone, r.c('B'))).toBe(true);
    expect(zoneSpellImmune(r.state, { ...zone, slotLevel: 4 }, r.c('B'))).toBe(false);
    expect(zoneSpellImmune(r.state, { ...zone, surface: 'fire' } as unknown as SpellZone, r.c('B'))).toBe(false);
  });
});

// ---- A3: çok fazlı boss ----
const FAZLAR: FazBlock[] = [
  { esik: 0.75, ac: 1, gorsel: 'avatars/faz2.webp', buyusuzSilah: 'direnc', not: { tr: 'Uyanış', en: 'Awakening' } },
  { esik: 0.5, hiz: 10, gorsel: 'avatars/faz3.webp', buyusuzSilah: 'bagisik', buyuSeviyeBagisik: 2, efsaneviEk: 1, not: { tr: 'Öfke', en: 'Wrath' } },
  { esik: 0.25, buyusuzSilah: 'yok', buyuSeviyeBagisik: null, not: { tr: 'Çöküş', en: 'Collapse' } },
];
const boss = (fazlar?: FazBlock[], extra: Partial<Monster> = {}): Monster => ({ ...getMonster('adult-red-dragon'), ...(fazlar ? { fazlar } : {}), ...extra });
function fight(m: Monster, v = CURRENT_RULES) {
  const d = { ...combatantFromMonster(m, { id: 'D', kuralSurumu: v }), initiativeBonus: 30 };
  const parts = [d, mk('A', { ownerId: 'p1', hp: 100, maxHp: 100 })];
  const started = startBattle('f', 'd-z-zemin', parts, scripted(...parts.map(() => [20, 10] as [number, number])), { map: { id: 'col' }, kuralSurumu: v });
  const state: BattleState = { ...started.state, status: 'active' };
  return { state, start: { type: 'battle_started', state } as BattleEvent };
}
const setHp = (s: BattleState, n: number) => {
  const r = execute(s, { type: 'adjust_hp', targetId: 'D', hp: n }, GM, () => 0.5);
  if (!r.ok) throw new Error(r.error);
  return r;
};
const phases = (ev: BattleEvent[]) => ev.filter((e): e is Extract<BattleEvent, { type: 'phase_changed' }> => e.type === 'phase_changed');
const Dc = (s: BattleState) => s.combatants.D as Combatant;

describe('A3: çok fazlı boss ve faz görseli', () => {
  it('şema: en çok 3 geçiş (4 faz), eşikler azalan', () => {
    expect(fazlarErrors(FAZLAR, 'x')).toEqual([]);
    expect(fazlarErrors([...FAZLAR, { esik: 0.1 }], 'x').length).toBeGreaterThan(0);
    expect(fazlarErrors([{ esik: 0.5 }, { esik: 0.6 }], 'x').length).toBeGreaterThan(0);
  });

  it('eşikler sırayla: görsel değişir, savunmalar açılır/kapanır, hız ve efsanevi ek', () => {
    const { state, start } = fight(boss(FAZLAR));
    const max = Dc(state).maxHp;
    const speed = Dc(state).speed;
    expect(Dc(state).fazlar).toHaveLength(3);
    expect(Dc(state).buyusuzSilah).toBeUndefined();
    const r2 = setHp(state, Math.floor(max * 0.75));
    expect(phases(r2.events).map((e) => e.phase)).toEqual([2]);
    expect(Dc(r2.state).faz).toBe(2);
    expect(Dc(r2.state).avatar.src).toBe('avatars/faz2.webp');
    expect(Dc(r2.state).buyusuzSilah).toBe('direnc');
    const r3 = setHp(r2.state, Math.floor(max * 0.5));
    const e3 = phases(r3.events)[0]!;
    expect(e3).toMatchObject({ phase: 3, image: true, speedDelta: 10, guard: { buyusuzSilah: 'bagisik', buyuSeviyeBagisik: 2 } });
    expect(Dc(r3.state).avatar.src).toBe('avatars/faz3.webp');
    expect(Dc(r3.state).speed).toBe(speed + 10);
    expect(Dc(r3.state).buyuSeviyeBagisik).toBe(2);
    expect(Dc(r3.state).legendaryExtra).toBe(1);
    const r4 = setHp(r3.state, Math.floor(max * 0.25));
    expect(Dc(r4.state).faz).toBe(4);
    expect(Dc(r4.state).buyusuzSilah).toBeUndefined();
    expect(Dc(r4.state).buyuSeviyeBagisik).toBeUndefined();
    // Görsel olmayan fazda jeton son görselde kalır.
    expect(Dc(r4.state).avatar.src).toBe('avatars/faz3.webp');
    expect(describeEvent(phases(r4.events)[0] as BattleEvent, r4.state)).toContain('Faz 4');
    expect(replay([start, ...r2.events, ...r3.events, ...r4.events])).toEqual(r4.state);
  });

  it('tek vuruşla birden çok eşik: geçişler sırayla aynı komutta', () => {
    const { state } = fight(boss(FAZLAR));
    const r = setHp(state, Math.floor(Dc(state).maxHp * 0.3));
    expect(phases(r.events).map((e) => e.phase)).toEqual([2, 3]);
    expect(Dc(r.state).faz).toBe(3);
  });

  it('eski `faz2` tek fazlı liste gibi okunur', () => {
    const m = boss(undefined, { faz2: { ac: 2, not: { tr: 'Taş', en: 'Stone' } } });
    const { state } = fight(m);
    expect(fazlarOf(Dc(state))).toHaveLength(1);
    const r = setHp(state, Math.floor(Dc(state).maxHp / 2));
    expect(phases(r.events)).toHaveLength(1);
    expect(Dc(r.state).faz).toBe(2);
    expect(Dc(r.state).effects?.some((e) => e.id === 'faz2:D')).toBe(true);
  });

  it('123\'de `fazlar` ve savunmalar savaşçıya geçmez', () => {
    const { state } = fight(boss(FAZLAR, { buyusuzSilah: 'bagisik', buyuSeviyeBagisik: 3 }), 123);
    expect(Dc(state).fazlar).toBeUndefined();
    expect(Dc(state).buyusuzSilah).toBeUndefined();
    expect(Dc(state).buyuSeviyeBagisik).toBeUndefined();
    const r = setHp(state, Math.floor(Dc(state).maxHp * 0.3));
    expect(phases(r.events)).toHaveLength(0);
    const now = fight(boss(FAZLAR, { buyusuzSilah: 'bagisik', buyuSeviyeBagisik: 3 })).state;
    expect(Dc(now).buyusuzSilah).toBe('bagisik');
    expect(Dc(now).buyuSeviyeBagisik).toBe(3);
  });
});

describe('A4: yapay zekâ (yalnız karar)', () => {
  const dagger: AttackOption = { label: 'Dagger +1', attackBonus: 6, damage: '1d4+4', damageType: 'piercing', ranged: false, spell: false, tag: 'dagger', weaponId: 'dagger', enchant: 1 };
  const pick = (rules?: number) => {
    const r = arena(mk('A', { ownerId: 'p1', hp: 30, maxHp: 30, weaponOptions: [sword, dagger] }), [['B', { buyusuzSilah: 'bagisik', hp: 80, maxHp: 80 }, o(4, 3)]], { rules });
    // Turun ilk saldırısı (önce yer değiştirebilir).
    for (let i = 0; i < 6; i++) {
      const cmd = chooseCommand(r.state);
      if (cmd.type === 'attack' || cmd.type === 'end_turn') return cmd;
      r.do(cmd);
    }
    return chooseCommand(r.state);
  };
  it('büyüsüz silaha bağışık hedefe büyülü silahı seçer; 123 sürümünde eski seçim (en yüksek ortalama)', () => {
    const now = pick();
    expect(now.type).toBe('attack');
    expect((now as { option: AttackOption }).option.label).toBe('Dagger +1');
    const old = pick(123);
    expect((old as { option: AttackOption }).option.label).toBe('Longsword');
  });
  it('büyü seviyesi bağışıklığına yetecek en ucuz slot adayı; düşük slotla etkisiz büyü seçilmez', () => {
    const a = caster({ spellNames: ['Magic Missile'] });
    const r = arena(a, [['B', { buyuSeviyeBagisik: 1, hp: 80, maxHp: 80 }, o(5, 3)]]);
    expect(sufficientSlot(r.state, r.c('A'), 1, [r.c('B')])).toBe(2);
    expect(sufficientSlot(r.state, r.c('A'), 2, [r.c('B')])).toBeNull();
    expect(sufficientSlot({ ...r.state, kuralSurumu: 123 }, r.c('A'), 1, [r.c('B')])).toBeNull();
    const cmd = chooseCommand(r.state);
    if (cmd.type === 'cast_spell') expect(cmd.slotLevel ?? 1).toBeGreaterThanOrEqual(2);
    const best = scoredCandidates(r.state, r.c('A')).scored[0];
    expect(!(best?.cmd.type === 'cast_spell' && (best.cmd.slotLevel ?? 1) <= 1)).toBe(true);
  });
});
