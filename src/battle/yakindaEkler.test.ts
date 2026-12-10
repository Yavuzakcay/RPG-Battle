// Görev YAKINDA-SIFIR (kural sürümü 136): bağlanmamış canavar saldırı ekleri (SRD 5.2.1): Rakshasa/Incubus dinlenme laneti,
// Otyugh hastalığı, Vampire Bite dönüşümü, Sprite Heart Sight, Aboleth Dominate Mind, Hurl Flame tutuşturması.
import { describe, expect, it } from 'vitest';
import { combatantFromMonster } from './index';
import { getMonster } from '../data';
import { applyBattleResult, withStatus } from '../app/partyStatus';
import { blankCharacter } from '../rules/builder';
import { fullStatus, longRestStatus, shortRestStatus, type CharacterStatus } from '../rules/characterRest';
import { mk } from './fixtures';
import { YAKINDA_VERSION } from './yakindaSurum';
import { execute } from './commands';
import { startBattle } from './create';
import { replay } from './index';
import { GM, P1 } from './fixtures';
import { describeEvent } from '../ui/log';
import { riderHandled } from './ridersA2';
import { applyEvents } from './reduce';
import { vampFormId, vampireRiseEvents } from './lycanthrope';
import type { DiceRequest, Rng } from '../rules/dice';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const NEW = YAKINDA_VERSION;
const OLD = YAKINDA_VERSION - 1;
const at = (col: number, row: number) => ({ col, row });
/** d20 hep `d20` (saldırı ve save); diğer zarlar ⌊yüz/2⌋ + 1. */
function hooked(d20: number): Rng {
  const f = (() => 0.5) as Rng & { dice?: (r: DiceRequest) => number[] };
  f.dice = (req) => (req.sides === 20 ? Array.from({ length: req.count }, () => d20) : Array.from({ length: req.count }, () => Math.floor(req.sides / 2) + 1));
  return f;
}
const monster = (id: string, key = 'M'): Combatant => ({ ...combatantFromMonster(getMonster(id), { id: key }), side: 'enemies', pos: at(3, 5) });
const hero = (p: Partial<Combatant> = {}) => mk('H', { ownerId: 'p1', hp: 300, maxHp: 300, ac: 5, pos: at(4, 5), ...p });
function strike(v: number, id: string, name: string, d20: number, h: Partial<Combatant> = {}, extra: Combatant[] = []) {
  const s = scene104(v, [monster(id), hero(h), ...extra]);
  const idx = (s.combatants.M as Combatant).attacks.findIndex((a) => a.name === name);
  expect(idx).toBeGreaterThanOrEqual(0);
  return play(s, [{ type: 'monster_attack', actorId: 'M', targetId: 'H', attackIndex: idx } as Command], hooked(d20));
}
const flat = (): string[] => Array.from({ length: 11 }, () => '.'.repeat(21));
function scene104(v: number, parts: Combatant[]): BattleState {
  const s0 = startBattle('k136', 'd', parts.map((p) => ({ ...p, pos: null })), () => 0.5, { kuralSurumu: v, map: { id: 'kale-onu', variantId: 'gunduz' } } as never).state;
  const cs: Record<string, Combatant> = {};
  for (const p of parts) cs[p.id] = { ...(s0.combatants[p.id] as Combatant), pos: p.pos, initiative: 0 };
  return { ...s0, kuralSurumu: v, status: 'active', round: 1, order: parts.map((p) => p.id), turnIndex: 0, combatants: cs,
    map: { ...s0.map!, tiles: flat(), objects: [], zones: [] } };
}
function play(s0: BattleState, cmds: Command[], rng: Rng): { state: BattleState; events: BattleEvent[] } {
  let s = s0;
  const events: BattleEvent[] = [];
  for (const cmd of cmds) {
    const r = execute(s, cmd, s.combatants[(cmd as { actorId?: string }).actorId ?? '']?.side === 'enemies' ? GM : P1, rng);
    if (!r.ok) throw new Error(`${cmd.type}: ${r.error}`);
    s = r.state;
    events.push(...r.events);
  }
  expect(replay([{ type: 'battle_started', state: s0 }, ...events] as BattleEvent[])).toEqual(s);
  return { state: s, events };
}
const sheetOf = () => ({ ...blankCharacter('p1').sheet, name: 'Kahraman' });
const charOf = (status?: CharacterStatus) => { const sh = sheetOf(); return { ...blankCharacter('p1'), id: 'p1', sheet: sh, status: status ?? fullStatus(sh) }; };

describe('YAKINDA-SIFIR: dinlenme laneti (Rakshasa, Incubus)', () => {
  it('136: Cursed Touch isabeti lanet etkisi; 135: yok', () => {
    const fx = strike(NEW, 'rakshasa', 'Cursed Touch', 20).state.combatants.H?.effects?.find((e) => e.restCurse);
    expect(fx?.restCurse).toEqual({ kisa: true, uzun: true });
    expect(fx?.curse).toBe(true);
    expect(strike(OLD, 'rakshasa', 'Cursed Touch', 20).state.combatants.H?.effects?.some((e) => e.restCurse) ?? false).toBe(false);
  });
  it('savaş sonunda karaktere yazılır; kısa ve uzun dinlenme işlemez; sonraki savaşa etki olarak taşınır', () => {
    const r = strike(NEW, 'rakshasa', 'Cursed Touch', 20);
    const ch = charOf();
    const st = applyBattleResult([ch], { ...r.state, status: 'finished' })[0]?.status as CharacterStatus;
    expect(st.dinlenmeLaneti).toMatchObject({ kisa: true, uzun: true });
    const hurt = { ...st, hp: 1 };
    expect(shortRestStatus(ch.sheet, hurt, 1, hooked(10)).healed).toBe(0);
    expect(longRestStatus(ch.sheet, hurt).hp).toBe(1);
    expect(withStatus(mk('H'), { sheet: ch.sheet, status: st }).effects?.some((e) => e.restCurse && e.curse)).toBe(true);
    // Remove Curse ile etki kalkmış savaş: kayıttan da kalkar.
    const fin: BattleState = { ...r.state, status: 'finished', combatants: { ...r.state.combatants, H: { ...(r.state.combatants.H as Combatant), effects: [] } } };
    expect(applyBattleResult([{ ...ch, status: st }], fin)[0]?.status?.dinlenmeLaneti).toBeUndefined();
  });
  it('Incubus: yalnız kısa dinlenme; uzun dinlenmede biter', () => {
    const r = strike(NEW, 'incubus', 'Restless Touch', 20);
    const ch = charOf();
    const st = applyBattleResult([ch], { ...r.state, status: 'finished' })[0]?.status as CharacterStatus;
    expect(st.dinlenmeLaneti).toMatchObject({ kisa: true });
    expect(st.dinlenmeLaneti?.uzun).toBeUndefined();
    const after = longRestStatus(ch.sheet, { ...st, hp: 1 });
    expect(after.hp).toBeGreaterThan(1);
    expect(after.dinlenmeLaneti).toBeUndefined();
  });
});

describe('YAKINDA-SIFIR: Otyugh hastalığı', () => {
  it('136: isabet hastalık işareti; Poisoned sürüyorsa karaktere yazılır; uzun dinlenmede CON save', () => {
    const r = strike(NEW, 'otyugh', 'Bite', 20);
    expect(r.state.combatants.H?.effects?.find((e) => e.hastalik)?.hastalik).toEqual({ ad: 'Otyugh', dc: 15, zar: '1d10' });
    expect(r.state.combatants.H?.conditions).toContain('Poisoned');
    const ch = charOf();
    const st = applyBattleResult([ch], { ...r.state, status: 'finished' })[0]?.status as CharacterStatus;
    expect(st.hastalik).toMatchObject({ ad: 'Otyugh', dc: 15, hpAzalma: 0 });
    // Başarısız save (d20 = 1): azami HP 1d10 (6) düşer, hastalık sürer; başarılı (d20 = 20): biter.
    const fail = longRestStatus(ch.sheet, st, hooked(1));
    expect(fail.hastalik?.hpAzalma).toBe(6);
    expect(fail.hp).toBe(Math.max(1, fullStatus(ch.sheet).hp - 6));
    const ok = longRestStatus(ch.sheet, fail, hooked(20));
    expect(ok.hastalik).toBeUndefined();
    expect(ok.hp).toBe(fullStatus(ch.sheet).hp);
    // Sonraki savaş: Poisoned ve azalan azami HP.
    const c = withStatus(mk('H', { hp: 30, maxHp: 30 }), { sheet: ch.sheet, status: fail });
    expect(c.conditions).toContain('Poisoned');
    expect(c.maxHp).toBe(24);
    expect(strike(OLD, 'otyugh', 'Bite', 20).state.combatants.H?.effects?.some((e) => e.hastalik) ?? false).toBe(false);
  });
});

describe('YAKINDA-SIFIR: Vampire Bite dönüşümü', () => {
  it('136: 0 HP’ye düşen Humanoid ölürse sonraki turun başında vampirin tarafında Vampire Spawn olur', () => {
    const r = strike(NEW, 'vampire', 'Bite', 1, { hp: 3, maxHp: 30, conditions: ['Grappled'] }, [mk('P', { ownerId: 'p1', hp: 30, maxHp: 30, pos: at(10, 2) })]);
    expect(r.state.combatants.H?.effects?.find((e) => e.vampir)?.vampir).toMatchObject({ canavar: 'vampire-spawn', tur: 1 });
    // Ölüm (ölüm save'leri biter) ve tur ilerler.
    const dead = applyEvents(r.state, [{ type: 'hp_adjusted', targetId: 'H', hpAfter: 0, life: 'dead' } as BattleEvent]);
    const h = dead.combatants.H as Combatant;
    expect({ hp: h.hp, life: h.life, pos: h.pos }).toEqual({ hp: 0, life: 'dead', pos: at(4, 5) });
    expect(vampireRiseEvents(dead)).toEqual([]);
    const later = { ...dead, round: 2 };
    const evs = vampireRiseEvents(later);
    const s2 = applyEvents(later, evs);
    expect(s2.combatants[vampFormId('H')]).toMatchObject({ side: 'enemies', monsterId: 'vampire-spawn', pos: at(4, 5) });
    expect(vampireRiseEvents({ ...dead, round: 2, kuralSurumu: OLD })).toEqual([]);
  });
});

describe('YAKINDA-SIFIR: Heart Sight, Dominate Mind, Hurl Flame, günlük', () => {
  it('Heart Sight save başarısızsa duygular günlüğe', () => {
    const r = strike(NEW, 'sprite', 'Heart Sight', 1);
    expect(r.events.some((e) => e.type === 'map_note' && e.text.includes('duygularını'))).toBe(true);
  });
  it('Dominate Mind: Charmed + taraf değiştirme, hasar alınca tekrar save', () => {
    const r = strike(NEW, 'aboleth', 'Dominate Mind', 1);
    const fx = r.state.combatants.H?.effects?.find((e) => e.dominate);
    expect(fx).toMatchObject({ grants: ['Charmed'], damageSave: { ability: 'wis', dc: 16 }, endsIfSourceDown: true });
  });
  it('Hurl Flame yanıcı nesneye isabet edince nesnenin altıgeni alev olur; 135 olmaz', () => {
    const run = (v: number) => {
      const s0 = scene104(v, [monster('barbed-devil'), hero({ pos: at(15, 1) })]);
      const s = { ...s0, map: { ...s0.map!, objects: [{ id: 'table:1', kind: 'table', at: at(6, 5), hp: 18 }] } } as BattleState;
      const opt = (s.combatants.M as Combatant).weaponOptions?.find((o) => o.label === 'Hurl Flame') ?? (s.combatants.M as Combatant).attacks.find((a) => a.name === 'Hurl Flame');
      return play(s, [{ type: 'attack_object', actorId: 'M', objectId: 'table:1', option: { label: 'Hurl Flame', attackBonus: 5, damage: '1d2', damageType: 'fire', ranged: true, range: [150, 150], spell: false, tag: 'x', ...(opt && 'label' in opt ? opt : {}) } } as Command], hooked(20));
    };
    const fire = (st: BattleState) => (st.map?.zones ?? []).some((z) => z.surface === 'fire' && z.hexes?.some((h) => h.col === 6 && h.row === 5));
    expect(fire(run(NEW).state)).toBe(true);
    expect(fire(run(OLD).state)).toBe(false);
  });
  it('bağlı ekte günlük "uygulanmadı" demez', () => {
    const r = strike(NEW, 'rakshasa', 'Cursed Touch', 20);
    expect(riderHandled(r.state, 'rakshasa', 'Cursed Touch')).toBe(true);
    const ev = r.events.find((e) => e.type === 'attack_resolved') as BattleEvent;
    expect(describeEvent(ev, r.state)).not.toMatch(/uygulanmadı/);
  });
});
