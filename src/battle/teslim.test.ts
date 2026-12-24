/** Görev TESLIM (kural sürümü 182; ev kuralı, kullanıcı kararı): Game Master düşmanı teslim olmuş sayar; savaş sonunda akıbet. */
import { afterEach, describe, expect, it } from 'vitest';
import { setLang } from '../i18n';
import { demoCharacters } from '../screens/fixtures';
import { battleEnemyXp } from '../app/seruvenBattle';
import { battleSummary } from '../app/setup';
import { TESLIM_OLAYLARI, teslimHizalanma } from '../app/teslimSonuc';
import { alignmentOf, axesOf, newAlignment } from '../rules/alignment';
import type { SavedCharacter } from '../rules/builder';
import { describeEvent } from '../ui/log';
import { getMonster } from '../data';
import { combatantFromMonster } from './index';
import { isTargetable } from './common';
import { execute } from './commands';
import { chooseCommand } from './ai';
import { GM, P1, mk } from './fixtures';
import { caster, field, run } from './k19spells.test';
import { replay } from './reduce';
import { TESLIM_VERSION, type TeslimKarari } from './teslimSurum';
import { teslimOlabilenler } from './teslim';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const bad = { str: -30, dex: -30, con: -30, int: -30, wis: -30, cha: -30 };
const h = (col: number, row: number) => ({ col, row });
const foe = (id: string, p: Partial<Combatant> = {}) => mk(id, { side: 'enemies', hp: 90, maxHp: 90, saves: bad, creatureType: 'humanoid', ...p });
const POS: Record<string, { col: number; row: number }> = { A: h(3, 3), B: h(3, 5), F0: h(8, 3), F1: h(9, 5), F2: h(11, 2) };
const sahne = (parts: Combatant[], v = TESLIM_VERSION) => field(parts, Object.fromEntries(parts.map((c) => [c.id, POS[c.id] ?? h(1, 1)])), v);
const komut = (s: BattleState, cmd: Command, ctx = GM) => {
  const r = execute(s, cmd, ctx, () => 0.5);
  if (r.ok) expect(replay([{ type: 'battle_started', state: s }, ...r.events] as BattleEvent[])).toEqual(r.state);
  return r;
};
const teslim = (s: BattleState, ...ids: string[]) => { const r = komut(s, { type: 'surrender', ids }); if (!r.ok) throw new Error(r.error); return r; };
const T = '2026-12-24T10:00:00.000Z';

afterEach(() => { setLang('tr'); });

describe('TESLIM: teslim olan savaştan çıkar', () => {
  it('yalnız Game Master, yalnız 182+, yalnız ayaktaki düşman', () => {
    const s = sahne([caster(), foe('F0'), foe('F1', { hp: 0, life: 'dead' }), foe('M', { civilian: true })]);
    const cmd: Command = { type: 'surrender', ids: ['F0'] };
    expect(komut(s, cmd, P1)).toMatchObject({ ok: false });
    expect(komut(sahne([caster(), foe('F0')], 181), cmd)).toMatchObject({ ok: false });
    for (const ids of [[], ['A'], ['F1'], ['M'], ['yok'], ['F0', 'A']]) expect(komut(s, { type: 'surrender', ids }).ok, ids.join()).toBe(false);
  });

  it('haritadan çıkar, hedef alınmaz, sırası atlanır; savaş kalanlarla sürer, bir daha teslim olmaz', () => {
    const r = teslim(sahne([caster(), foe('F0'), foe('F1')]), 'F0');
    const f = r.state.combatants.F0 as Combatant;
    expect([f.pos, f.offFloor, f.hp, isTargetable(f), r.state.status]).toEqual([null, 'teslim', 90, false, 'active']);
    const s2 = run(r.state, { type: 'end_turn', actorId: 'A' }).state;
    expect(s2.order[s2.turnIndex]).toBe('F1');
    expect(komut(s2, { type: 'surrender', ids: ['F0'] }).ok).toBe(false);
    expect(teslimOlabilenler(s2).map((c) => c.id)).toEqual(['F1']);
  });

  it('sırası gelen düşman teslim olunca tur hemen sonrakine geçer', () => {
    const s = { ...sahne([caster(), foe('F0'), foe('F1')]), turnIndex: 1 };
    const r = teslim(s, 'F0');
    expect(r.state.order[r.state.turnIndex]).toBe('F1');
    expect(r.events.some((e) => e.type === 'turn_ended')).toBe(true);
  });

  it('kalan düşmanların hepsi: savaş zaferle biter, teslim olan XP\'ye ve sonuç tablosuna girer', () => {
    const goblin = (id: string): Combatant => combatantFromMonster(getMonster('goblin-warrior'), { id });
    const s = sahne([caster(), goblin('F0'), goblin('F1')]);
    const r = teslim(s, ...teslimOlabilenler(s).map((c) => c.id));
    expect([r.state.status, r.state.winner]).toEqual(['finished', 'party']);
    const olduren = { ...s, combatants: { ...s.combatants, F0: { ...s.combatants.F0!, hp: 0, life: 'dead' as const }, F1: { ...s.combatants.F1!, hp: 0, life: 'dead' as const } } };
    expect(battleEnemyXp(r.state)).toBe(battleEnemyXp(olduren));
    expect(battleEnemyXp(r.state)).toBeGreaterThan(0);
    expect(battleSummary(r.events, r.state).rows.filter((x) => x.status === 'teslim').map((x) => x.id)).toEqual(['F0', 'F1']);
  });

  it('konsantrasyonu, yaratıktaki etkisi ve alanı biter; süren yüzey kalır', () => {
    const buyucu = foe('F0', { spellNames: ['Hold Person', 'Web'], spellSlots: [4, 3, 3, 0, 0, 0, 0, 0, 0], spellSaveDc: 30, spellMod: 5 });
    const s0 = { ...sahne([caster({ creatureType: 'humanoid', saves: bad }), buyucu, foe('F1')]), turnIndex: 1 };
    const tut = run(s0, { type: 'cast_spell', actorId: 'F0', spellName: 'Hold Person', targetId: 'A', slotLevel: 2 }).state;
    expect(tut.combatants.A?.conditions).toContain('Paralyzed');
    const r = teslim(tut, 'F0');
    expect(r.state.combatants.A?.conditions).not.toContain('Paralyzed');
    expect([r.state.combatants.F0?.concentration, r.state.combatants.A?.effects?.length ?? 0]).toEqual([null, 0]);
    expect(r.events.some((e) => e.type === 'concentration_ended')).toBe(true);
    const ag = run(s0, { type: 'cast_spell', actorId: 'F0', spellName: 'Web', targetHex: h(5, 3), slotLevel: 2 }).state;
    expect(ag.map?.zones?.length).toBe(1);
    const alev = { ...ag, map: { ...ag.map!, zones: [...ag.map!.zones!, { ...ag.map!.zones![0]!, id: 'yag', surface: 'oil' as never, concentration: undefined }] } };
    expect(teslim(alev, 'F0').state.map?.zones?.map((z) => z.id)).toEqual(['yag']);
  });

  it('yakaladığı serbest kalır, çağırdığı kaybolur', () => {
    const s0 = sahne([caster(), foe('F0'), foe('F1'), foe('C', { summon: { by: 'F0', spellId: 'x', spell: 'x', level: 1, turn: 'own' } })]);
    const s = { ...s0, combatants: { ...s0.combatants, A: { ...s0.combatants.A!, pos: h(7, 3), conditions: ['Grappled'], grapple: { by: 'F0', dc: 12 } as never } } };
    const r = teslim(s, 'F0');
    expect(r.state.combatants.A?.grapple).toBeUndefined();
    expect(r.state.combatants.A?.conditions).not.toContain('Grappled');
    expect(r.state.combatants.C?.summon?.gone).toBe(true);
    expect(komut(s, { type: 'surrender', ids: ['C'] }).ok).toBe(false);
  });

  it('yönettiği üye serbest kalır; parti tarafına geçirilmiş düşman da teslim olabilir', () => {
    const s0 = { ...sahne([caster({ creatureType: 'humanoid', saves: bad }), mk('B', { ownerId: 'p2', hp: 50, maxHp: 50 }), foe('F0', { spellNames: ['Dominate Person'], spellSlots: [4, 3, 3, 3, 3, 0, 0, 0, 0], spellSaveDc: 30, spellMod: 5 }), foe('F1')]), turnIndex: 2 };
    const s = run(s0, { type: 'cast_spell', actorId: 'F0', spellName: 'Dominate Person', targetId: 'A', slotLevel: 5 }).state;
    expect(s.combatants.A?.side).toBe('enemies');
    expect(teslim(s, 'F0').state.combatants.A?.side).toBe('party');
    const c0 = sahne([caster({ spellNames: ['Charm Person'] }), foe('F0'), foe('F1')]);
    const c = run(c0, { type: 'cast_spell', actorId: 'A', spellName: 'Charm Person', targetId: 'F0', slotLevel: 1 }).state;
    expect(c.combatants.F0?.side).toBe('party');
    expect(teslim(c, 'F0').state.combatants.F0?.side).toBe('enemies');
  });

  it('harita hedefi: düşmanları yenme hedefinde teslim olan yenilmiş sayılır, başka hedef varsa o sürer', () => {
    const s = { ...sahne([caster(), foe('F0'), foe('F1')]), goals: { list: [{ id: 'd', kind: 'defeat', ids: ['F0'] }], mode: 'all' } as never };
    expect(teslim(s, 'F0').state).toMatchObject({ status: 'finished', winner: 'party' });
    const r = { ...sahne([caster(), foe('F0'), foe('F1')]), goals: { list: [{ id: 's', kind: 'survive', rounds: 5 }], mode: 'all' } as never };
    expect(teslim(r, 'F0').state.status).toBe('active');
  });

  it('efsanevi eylemli boss teslim olunca tur akışı bozulmaz', () => {
    const boss: Combatant = combatantFromMonster(getMonster('adult-red-dragon'), { id: 'F0' });
    let s = teslim(sahne([caster({ hp: 300, maxHp: 300 }), boss, foe('F1')]), 'F0').state;
    for (let i = 0; i < 4; i++) { const id = s.order[s.turnIndex]!; const r = komut(s, { type: 'end_turn', actorId: id }, id === 'A' ? P1 : GM); if (!r.ok) throw new Error(r.error); s = r.state; }
    expect(s.combatants.F0?.pos).toBeNull();
    expect(chooseCommand({ ...s, turnIndex: s.order.indexOf('F1') }).type).not.toBe('surrender');
  });
});

describe('TESLIM: savaş sonu kararı', () => {
  const [k0, k1] = demoCharacters() as [SavedCharacter, SavedCharacter];
  const bitti = () => teslim(sahne([caster({ ownerId: k0.id }), foe('F0')]), 'F0').state;
  const karar = (s: BattleState, choice: TeslimKarari) => { const r = komut(s, { type: 'surrender_fate', choice, zaman: T }); if (!r.ok) throw new Error(r.error); return r.state; };

  it('yalnız Game Master, yalnız biten savaşta, bir kez', () => {
    const cmd: Command = { type: 'surrender_fate', choice: 'bagisla', zaman: T };
    expect(komut(sahne([caster(), foe('F0')]), cmd).ok).toBe(false);
    const s = bitti();
    expect(komut(s, cmd, P1).ok).toBe(false);
    expect(komut(karar(s, 'esir'), cmd).ok).toBe(false);
  });

  it('Bağışla Mercy artırır, Esir al az artırır, Öldür düşürür; ikinci çıkışta yeniden yazılmaz, girmeyen etkilenmez', () => {
    const a = { ...k0, hizalanma: newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik') }, b = { ...k1, hizalanma: newAlignment({ duzen: 0, iyilik: 0 }, 'otomatik') };
    const mercy = (k: TeslimKarari) => { const [x, y] = teslimHizalanma([a, b], karar(bitti(), k)); expect(y).toBe(b); return axesOf(alignmentOf(x!.hizalanma)).merhamet; };
    expect(mercy('bagisla')).toBeGreaterThan(mercy('esir'));
    expect(mercy('esir')).toBeGreaterThan(0);
    expect(mercy('oldur')).toBeLessThan(0);
    const s = karar(bitti(), 'oldur');
    const bir = teslimHizalanma([a], s);
    expect(bir[0]!.hizalanma!.gunluk.map((e) => e.olay)).toEqual([TESLIM_OLAYLARI.oldur]);
    expect(teslimHizalanma(bir, s)[0]).toBe(bir[0]);
    expect(teslimHizalanma([a], bitti())[0]).toBe(a);
  });

  it('günlük TR ve EN', () => {
    const r = teslim(sahne([caster(), foe('F0'), foe('F1')]), 'F0', 'F1');
    const e = r.events.find((x) => x.type === 'surrendered') as BattleEvent;
    expect(describeEvent(e, r.state)).toContain('teslim oldu');
    setLang('en');
    expect(describeEvent(e, r.state)).toContain('surrendered');
    expect(describeEvent({ type: 'surrender_fate', choice: 'esir', zaman: T }, r.state)).toContain('prisoner');
  });
});

describe('TESLIM: başka bedendeki, binekteki ve yük taşıyan düşman', () => {
  it('ele geçiren teslim olur: beden serbest, kendisi haritadan çıkar', () => {
    const g = combatantFromMonster(getMonster('ghost'), { id: 'F0' });
    const s0 = field([{ ...g, side: 'enemies', ownerId: null }, mk('A', { ownerId: 'p1', hp: 40, maxHp: 40, saves: bad }), mk('B', { ownerId: 'p2', hp: 40, maxHp: 40 }), foe('F1')], { F0: h(5, 3), A: h(6, 3), B: h(3, 5), F1: h(9, 5) }, TESLIM_VERSION);
    const i = s0.combatants.F0!.attacks.findIndex((a) => a.name === 'Possession');
    const e = komut(s0, { type: 'monster_attack', actorId: 'F0', targetId: 'A', attackIndex: i });
    if (!e.ok) throw new Error(e.error);
    expect(e.state.combatants.A?.side).toBe('enemies');
    const r = teslim(e.state, 'F0');
    expect([r.state.combatants.A?.side, r.state.combatants.F0?.offFloor, r.state.combatants.F0?.possessing, r.state.status]).toEqual(['party', 'teslim', undefined, 'active']);
    expect(teslim(e.state, 'F0', 'F1').state).toMatchObject({ status: 'finished', winner: 'party' });
  });

  it('binici teslim olunca iner, binek kalır; taşıdığı nesne yere bırakılır', () => {
    const s0 = { ...field([caster(), foe('F0', { speed: 30 }), foe('F1', { size: 'L', speed: 60 })], { A: h(1, 1), F0: h(8, 3), F1: h(9, 3) }, TESLIM_VERSION), turnIndex: 1 };
    const b = komut(s0, { type: 'mount', actorId: 'F0', mountId: 'F1' });
    if (!b.ok) throw new Error(b.error);
    expect(b.state.combatants.F0?.riding).toBe('F1');
    const yuklu = { ...b.state, map: { ...b.state.map!, objects: [{ id: 'san', kind: 'chest', at: h(8, 3), hp: 10, carriedBy: 'F0' } as never] } };
    const r = teslim(yuklu, 'F0');
    expect([r.state.combatants.F0?.pos, r.state.combatants.F0?.riding, r.state.combatants.F1?.rider]).toEqual([null, undefined, undefined]);
    expect(r.state.combatants.F1?.pos).not.toBeNull();
    expect(r.state.map?.objects?.[0]?.carriedBy ?? null).toBeNull();
  });

  it('zihni konakta olan teslim olunca konak serbest', () => {
    const s0 = sahne([caster(), foe('F0', { zihin: { konak: 'A' } }), foe('F1')]);
    const r = teslim(s0, 'F0');
    expect(r.state.combatants.F0?.zihin?.konak).toBeUndefined();
    expect(r.events.map((e) => e.type)).toContain('mind_returned');
  });
});
