/**
 * Görev TEMIZLIK-DND Aşama B (kural sürümü 137): kısmi kalan yeni yaratık imzaları asıl tasarıma yaklaştı ve Ağın Sezgisi
 * tamamlandı. Living Inn/Throne kalbi (can yalnız kalpte), Mirror Copy kâğıt kopyası, Lure binek tuzağı (inemez, suya taşır, dalar),
 * Old Friend gerçek taraf değişimi (Sezgi, ihanet), Under the Ice basınca patlama, Web Sense gizlenmişi sezme. 136 aynen.
 */
import { describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { combatantFromMonster, combatantFromSheet, startBattle } from './create';
import { applyEvents, replay } from './reduce';
import { afterStepEvents, turnStartHookEvents, commandEndHookEvents } from './turnHooks';
import { canControl, damageProfile, winnerOf } from './common';
import { knowsWhere } from './sight';
import { execute } from './commands';
import { chooseCommand } from './ai';
import { TEMIZLIK_VERSION } from './temizlikSurum';
import { GM, mk, scripted } from './fixtures';
import { blankCharacter } from '../rules/builder';
import type { CharacterSheet } from '../rules/stats';
import type { BattleEvent, BattleState, Combatant, Command } from './types';
import type { Offset } from '../rules/hex';
import { playBattle } from '../sim/balance';
import { seededRng } from '../rules/dice';

const V = TEMIZLIK_VERSION;
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const sword = { label: 'Kılıç', attackBonus: 11, damage: '4d10+6', damageType: 'slashing', ranged: false, spell: false, tag: 'kılıç' };
const hero = (id: string, p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p1', hp: 60, maxHp: 60, level: 9, ac: 19, weaponOptions: [sword], ...p });
const OPEN: Offset[] = [...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((col) => ({ col, row: 7 })), ...[9, 10, 11, 12, 13, 14, 15, 16, 17].map((col) => ({ col, row: 8 }))];
const ok = <T extends { ok: boolean }>(r: T): Extract<T, { ok: true }> => { if (!r.ok) throw new Error((r as unknown as { error: string }).error); return r as Extract<T, { ok: true }>; };

/** Kale Önü (gündüz) savaşı: canavar `D` ilk sırada, Game Master yerleştirir, `start_battle` imza kurulumunu çalıştırır. */
function arena(monsterId: string, others: Combatant[], opts: { v?: number; pos?: Record<string, Offset> } = {}) {
  const v = opts.v ?? V;
  const d = { ...combatantFromMonster(getMonster(monsterId), { id: 'D', kuralSurumu: v }), initiativeBonus: 40 };
  const parts = [d, ...others];
  const r0 = startBattle('t', 'd', parts.map((c) => ({ ...c, pos: null })), scripted(...parts.map((_, i) => [20, 20 - i] as [number, number])),
    { kuralSurumu: v, map: { id: 'kale-onu', variantId: 'gunduz' } } as never);
  let s = r0.state;
  const events: BattleEvent[] = [...r0.events];
  const run = (cmd: Command) => { const r = ok(execute(s, cmd, GM, scripted())); s = r.state; events.push(...r.events); };
  for (const c of parts) {
    const want = opts.pos?.[c.id];
    for (const at of want ? [want] : OPEN) if (execute(s, { type: 'place', actorId: c.id, at }, GM, scripted()).ok) { run({ type: 'place', actorId: c.id, at }); break; }
  }
  run({ type: 'start_battle' });
  return { s, events };
}
const turnStart = (s: BattleState, id: string, rng = scripted()) => turnStartHookEvents(s, id, rng, applyEvents);
const cmdEnd = (before: BattleState, events: BattleEvent[], cmd: Command, rng = scripted()) =>
  commandEndHookEvents(before, applyEvents(before, events), events, cmd, rng, applyEvents);
const withC = (s: BattleState, id: string, p: Partial<Combatant>): BattleState => ({ ...s, combatants: { ...s.combatants, [id]: { ...C(s, id), ...p } } });

describe('TEMIZLIK-DND B: Living Inn / Throne — can yalnız kalpte', () => {
  it('137: kalp gövdesi, ortak can havuzu, mekânın gövdesi her hasara bağışık; kalp düşünce han yıkılır', () => {
    const { s } = arena('han-i-yagma', [hero('A')]);
    const heart = C(s, 'D-kalp');
    expect(heart.name).toMatch(/Hearth/);
    expect(heart.yeniBag).toEqual({ kind: 'kalp', owner: 'D' });
    expect(heart.attacks).toEqual([]);
    expect(C(s, 'D').poolId).toBe('yeni:kalp:D');
    expect(heart.poolId).toBe('yeni:kalp:D');
    expect(damageProfile(C(s, 'D')).immunities).toEqual(expect.arrayContaining(['slashing', 'fire', 'force']));
    expect(damageProfile(heart).immunities).not.toContain('slashing');
    // Kalbin tur başı imzası yok (mobilya saldırısı yalnız mekânın kendi turunda).
    expect(turnStart(s, 'D-kalp')).toEqual([]);
    const dead = applyEvents(s, [{ type: 'hp_adjusted', targetId: 'D-kalp', hpAfter: 0, life: 'alive' } as BattleEvent]);
    expect(C(dead, 'D').hp).toBe(0);
    expect(C(dead, 'D').life).toBe('dead');
  });

  it('Living Throne da kalpli (Throne); 136 savaşında kalp yok, gövde bağışık değil', () => {
    const { s } = arena('taht-i-yagma', [hero('A')]);
    expect(C(s, 'D-kalp').name).toMatch(/Throne/);
    const old = arena('han-i-yagma', [hero('A')], { v: V - 1 }).s;
    expect(old.combatants['D-kalp']).toBeUndefined();
    expect(damageProfile(C(old, 'D')).immunities).not.toContain('slashing');
  });
});

describe('TEMIZLIK-DND B: Mirror Copy — kâğıdın savaş alanları', () => {
  const src = () => hero('A', { level: 9, size: 'S', speed: 25, fly: 0, saves: { str: 1, dex: 9, con: 3, int: 2, wis: 4, cha: 7 }, attacksPerAction: 2,
    spellNames: ['Fire Bolt', 'Shield'], spellSlots: [4, 3, 3], spellSaveDc: 17, spellAttack: 9, skills: { stealth: 12 } });
  it('137: kurtarma, saldırı sayısı, silahlar, hız, boyut, büyü ve yuvaları kopyalanır; can stat bloğundan', () => {
    const { s } = arena('nazire', [src()]);
    const d = C(s, 'D');
    expect(d.saves).toEqual(C(s, 'A').saves);
    expect(d.size).toBe('S');
    expect(d.speed).toBe(25);
    expect(d.attacksPerAction).toBe(2);
    expect(d.weaponOptions.map((w) => w.label)).toContain('Kılıç');
    expect(d.spellNames).toEqual(['Fire Bolt', 'Shield']);
    expect(d.spellSlots).toEqual([4, 3, 3]);
    expect(d.spellSaveDc).toBe(17);
    expect(d.skills.stealth).toBe(12);
    expect(d.maxHp).toBe(getMonster('nazire').hp);
    expect(d.ac).toBe(Math.max(getMonster('nazire').ac, 19));
  });
  it('136: yalnız AC ve saldırılar (kurtarma ve hız kendi)', () => {
    const { s } = arena('nazire', [src()], { v: V - 1 });
    expect(C(s, 'D').saves).not.toEqual(C(s, 'A').saves);
    expect(C(s, 'D').spellNames).toEqual([]);
  });
});

describe('TEMIZLIK-DND B: Lure — binek tuzağı', () => {
  const lured = (v = V) => {
    const { s } = arena('lake-horse', [hero('A', { size: 'M' })], { v, pos: { D: { col: 5, row: 7 }, A: { col: 6, row: 7 } } });
    const charm: BattleEvent = { type: 'effect_added', targetId: 'A', effect: { id: 'leg:D:lure', name: 'Cezbetme', sourceId: 'D', grants: ['Charmed'], breakOnDamage: true, until: 600 } };
    const cmd: Command = { type: 'monster_ability', actorId: 'D', abilityId: 'lure' };
    return { s, ev: [charm], extra: cmdEnd(s, [charm], cmd), cmd };
  };
  it('137: Charmed olan bitişik yaratık sırtına çıkar ve yapışır; inemez', () => {
    const { s, ev, extra } = lured();
    expect(extra.map((e) => e.type)).toEqual(expect.arrayContaining(['mounted', 'grappled']));
    const after = applyEvents(s, [...ev, ...extra]);
    expect(C(after, 'A').riding).toBe('D');
    expect(C(after, 'A').grapple?.by).toBe('D');
    const turnA = { ...after, turnIndex: after.order.indexOf('A') };
    const r = execute(turnA, { type: 'dismount', actorId: 'A' }, GM, scripted());
    expect(r.ok).toBe(false);
  });
  it('137: Drag Under binicisini taşıyarak derin suya koşar; suda dalar', () => {
    const { s, ev, extra } = lured();
    let st = applyEvents(s, [...ev, ...extra]);
    // Atın 3 altıgen solunda derin su.
    const tiles = [...(st.map?.tiles ?? [])];
    const row = tiles[7] as string;
    tiles[7] = row.slice(0, 2) + 'w' + row.slice(3);
    st = { ...st, map: { ...(st.map as NonNullable<BattleState['map']>), tiles } };
    const t1 = turnStart(st, 'D', scripted([20, 1]));
    const moved = t1.find((e) => e.type === 'moved');
    expect(moved?.type === 'moved' && moved.path.length).toBe(2);
    st = applyEvents(st, t1);
    expect(C(st, 'A').pos).toEqual(C(st, 'D').pos);
    // Bir adım daha: suya varır; sonra dalar.
    st = applyEvents(st, turnStart(st, 'D', scripted([20, 1])));
    st = withC(st, 'D', { pos: { col: 2, row: 7 } });
    const dive = turnStart(st, 'D', scripted([20, 1]));
    expect(dive.some((e) => e.type === 'altitude_changed' && e.altitudeFt === -5)).toBe(true);
  });
  it('136: bindirme yok', () => {
    expect(lured(V - 1).extra.some((e) => e.type === 'mounted')).toBe(false);
  });
});

describe('TEMIZLIK-DND B: Old Friend — gerçek taraf değişimi', () => {
  it('137: en yüksek seviyeli rakibin tarafına geçer (sahibi yok), saldırmaz; ikinci turunda ihanet', () => {
    const { s } = arena('yar-i-kadim', [hero('A', { modifiers: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 } })]);
    const d = C(s, 'D');
    expect(d.side).toBe('party');
    expect(d.ownerId).toBeNull();
    expect(d.allegiance?.side).toBe('enemies');
    expect(['end_turn', 'move']).toContain(chooseCommand({ ...s, turnIndex: s.order.indexOf('D') }).type);
    // 1. tur: Sezgi yetmiyor, maske kalır.
    expect(turnStart(s, 'D').some((e) => e.type === 'effect_ended')).toBe(false);
    const r2 = { ...s, round: 2 };
    const ev = turnStart(r2, 'D');
    const after = applyEvents(r2, ev);
    expect(C(after, 'D').side).toBe('enemies');
    expect(C(after, 'D').effects?.some((e) => e.attackAdv)).toBe(true);
  });
  it('137: pasif Sezgisi DC\'yi geçen rakip maskeyi ilk turda görür (ihanet avantajı yok)', () => {
    const { s } = arena('yar-i-kadim', [hero('A', { skills: { insight: 12 } })]);
    const after = applyEvents(s, turnStart(s, 'D'));
    expect(C(after, 'D').side).toBe('enemies');
    expect(C(after, 'D').effects?.some((e) => e.attackAdv) ?? false).toBe(false);
  });
  it('137: kılıktaki düşman asıl tarafını ayakta tutar (savaş 1. turda bitmez)', () => {
    const { s } = arena('yar-i-kadim', [hero('A')]);
    const only = { ...s, combatants: Object.fromEntries(Object.entries(s.combatants).filter(([id]) => id === 'A' || id === 'D')) } as BattleState;
    expect(C(only, 'D').side).toBe('party');
    expect(winnerOf(only)).toBeNull();
    // "Düşmanları yen" hedefi kılıktaki düşmanla açık kalır; onu Game Master yönetir (oyuncu yönetemez).
    expect(winnerOf({ ...only, goals: { mode: 'all', list: [{ id: 'y', kind: 'defeat' }] } } as BattleState)).toBeNull();
    expect(canControl(C(only, 'D'), { playerId: 'gm', isGm: true })).toBe(true);
    expect(canControl(C(only, 'D'), { playerId: 'p1', isGm: false })).toBe(false);
  });
  it('137: hasar alınca maske düşer', () => {
    const { s } = arena('yar-i-kadim', [hero('A')]);
    const hit = applyEvents(s, [{ type: 'hp_adjusted', targetId: 'D', hpAfter: C(s, 'D').hp - 5, life: 'alive' } as BattleEvent]);
    expect(C(hit, 'D').effects?.some((e) => e.sahteDost) ?? false).toBe(false);
    expect(C(hit, 'D').side).toBe('enemies');
    expect(C(hit, 'D').allegiance).toBeUndefined();
  });
  it('136: karşı tarafa Charm benzeri etki (taraf aynı)', () => {
    const { s } = arena('yar-i-kadim', [hero('A')], { v: V - 1 });
    expect(C(s, 'D').side).toBe('enemies');
    expect(C(s, 'A').effects?.some((e) => e.id === 'yeni:eski-dost:D')).toBe(true);
  });
});

describe('TEMIZLIK-DND B: Under the Ice — basınca patlar', () => {
  it('137: gizliyken bitişiğine basan DEX kurtarma zarını kaybederse yakalanır ve Prone', () => {
    const { s } = arena('ice-lurker', [hero('A')], { pos: { D: { col: 5, row: 7 }, A: { col: 0, row: 7 } } });
    expect(C(s, 'D').hidden).toBeTruthy();
    const st = withC(s, 'A', { pos: { col: 4, row: 7 } });
    const ev = afterStepEvents(st, 'A', { col: 3, row: 7 }, scripted([20, 1]));
    expect(ev.map((e) => e.type)).toEqual(['revealed', 'map_effect', 'grappled']);
    const after = applyEvents(st, ev);
    expect(C(after, 'D').hidden).toBeNull();
    expect(C(after, 'A').conditions).toContain('Prone');
    expect(C(after, 'A').grapple?.by).toBe('D');
    // Uzaktaki adım tetiklemez; 136 tetiklemez.
    expect(afterStepEvents(withC(s, 'A', { pos: { col: 2, row: 7 } }), 'A', { col: 1, row: 7 }, scripted([20, 1]))).toEqual([]);
    const old = arena('ice-lurker', [hero('A')], { v: V - 1, pos: { D: { col: 5, row: 7 }, A: { col: 0, row: 7 } } }).s;
    expect(afterStepEvents(withC(old, 'A', { pos: { col: 4, row: 7 } }), 'A', { col: 3, row: 7 }, scripted([20, 1]))).toEqual([]);
  });
});

describe('TEMIZLIK-DND B: Ağın Sezgisi (Web Sense)', () => {
  const sheet = (): CharacterSheet => ({
    ...blankCharacter('cg').sheet, name: 'Korucu', raceId: 'human', classId: 'ranger', subclassId: 'imza_ciftci', level: 11, gender: 'kadin',
    baseScores: { str: 14, dex: 16, con: 14, int: 12, wis: 16, cha: 10 }, weapons: [{ name: 'Shortsword' }], skills: ['nature', 'survival', 'perception'],
  });
  const field = (v?: number) => {
    const s0 = startBattle('ws', 'd', [combatantFromSheet(sheet(), { id: 'A', ownerId: 'p1' }), mk('B', { side: 'enemies', hp: 30, maxHp: 30 })], () => 0.5,
      { map: { id: 'col' }, ...(v ? { kuralSurumu: v } : {}) } as never).state;
    const combatants = { ...s0.combatants, A: { ...C(s0, 'A'), pos: { col: 3, row: 3 } }, B: { ...C(s0, 'B'), pos: { col: 6, row: 3 }, hidden: { dc: 25 } } };
    return { ...s0, status: 'active' as const, combatants, map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } };
  };
  it('137: 30 ft içinde, ikisi de yerdeyken gizlenmişin yeri bilinir; havadaki ve 136 bilinmez', () => {
    const s = field();
    expect(C(s, 'A').senses?.tremorsense).toBe(30);
    expect(knowsWhere(s, C(s, 'A'), C(s, 'B'))).toBe(true);
    expect(knowsWhere(s, C(s, 'A'), { ...C(s, 'B'), altitudeFt: 10 })).toBe(false);
    expect(knowsWhere(s, C(s, 'A'), { ...C(s, 'B'), pos: { col: 12, row: 3 } })).toBe(false);
    const old = field(V - 1);
    expect(knowsWhere(old, C(old, 'A'), C(old, 'B'))).toBe(false);
  });
});

describe('TEMIZLIK-DND B: replay ve duman', () => {
  it('kurulum olayları baştan oynatılınca aynı durum (kalp, kopya, kılık)', () => {
    for (const id of ['han-i-yagma', 'nazire', 'yar-i-kadim']) {
      const { s, events } = arena(id, [hero('A')]);
      const back = replay(events);
      expect(back.combatants.D, id).toEqual(s.combatants.D);
      expect(Object.keys(back.combatants).sort(), id).toEqual(Object.keys(s.combatants).sort());
    }
  });
  for (const id of ['han-i-yagma', 'taht-i-yagma', 'nazire', 'yar-i-kadim', 'lake-horse', 'ice-lurker']) {
    it(`${id}: 137 savaşı yapay zekâyla çökmeden oynanır`, () => {
      const { s } = arena(id, [hero('A'), hero('B', { level: 5 })]);
      const end = playBattle(s, seededRng(7), 6);
      expect(end.round).toBeGreaterThan(0);
    });
  }
});
