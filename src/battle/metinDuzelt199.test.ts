/**
 * Görev METIN-DUZELT PR A (kural sürümü 199): bizim 13 alt sınıfımızda kartta yazıp savaşta olmayan etkiler
 * (`harita/belgeler/METIN-DENETIM-2.md` 1. bölüm). Her gücün 198'deki hâli de sınanır: eski savaş aynen.
 */
import { describe, it, expect } from 'vitest';
import { kitArena, o, mid, low, high } from './k54bKit';
import { METIN_DUZELT_VERSION } from './metinDuzeltSurum';
import { applyEvents, replay } from './reduce';
import { combatantFromMonster, combatantFromSheet } from './create';
import { getMonster } from '../data';
import { mk } from './fixtures';
import { deriveStats, beceriSecimKey, proficientSkills } from '../rules/stats';
import { findSubclass } from '../rules/subclasses';
import { knowsWhere } from './sight';
import { commandEndHookEvents } from './turnHooks';
import imzaData from '../../data/imza.json';
import './imza';
import { blankCharacter } from '../rules/builder';
import type { CharacterSheet } from '../rules/stats';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const V = METIN_DUZELT_VERSION;
const ONCE = V - 1;
type Kit = ReturnType<typeof kitArena>;
/** Sırayı bu savaşçıya verir (ekonomisi taze). */
const sira = (r: Kit, id: string): void => { r.state = { ...r.state, turnIndex: r.state.order.indexOf(id) }; r.fresh(id); };
const yaz = (r: Kit, id: string, p: Partial<Combatant>): void => { r.state = { ...r.state, combatants: { ...r.state.combatants, [id]: { ...r.c(id), ...p } } }; };
/** Ogre'nin sopası (yakın dövüş; düşman kuklasına gerçek saldırı). */
const sopa = (): Combatant['attacks'] => combatantFromMonster(getMonster('ogre'), { id: 'X' }).attacks.filter((a) => !a.ranged);
const dost = (id: string, pos: { col: number; row: number }, p: Partial<Combatant> = {}): Combatant => ({ ...mk(id, { ownerId: 'p1', hp: 20, maxHp: 30 }), pos, ...p }) as Combatant;

describe('Yaşlı Bilge: Sabır', () => {
  const bilge = (v: number) => kitArena({ cls: 'monk', sub: 'imza_bilge', level: 3, scores: { dex: 16, wis: 16 }, kuralSurumu: v, enemy: { attacks: sopa() } });
  /** B keşişe vurur; `low` zar: 1 (ıska), karşı vuruşun zarları da aynı kaynaktan. */
  const iska = (r: Kit) => { sira(r, 'B'); return r.gm({ type: 'monster_attack', actorId: 'B', targetId: 'A', attackIndex: 0 }, low); };

  it('ıskalayan düşmana silahsız karşı vuruş gelir; hak ve tepki harcanır', () => {
    const r = bilge(V);
    const hak = r.c('A').resources.imzaSabir ?? 0;
    const ev = iska(r);
    const vurus = ev.filter((e) => e.type === 'attack_resolved');
    expect(vurus.map((e) => e.type === 'attack_resolved' && [e.actorId, e.targetId, e.label])).toEqual([['B', 'A', expect.any(String)], ['A', 'B', 'Unarmed Strike']]);
    expect(r.c('A').resources.imzaSabir).toBe(hak - 1);
    expect(r.c('A').economy.reaction).toBe(true);
    expect(replay(r.events).combatants.A?.resources).toEqual(r.c('A').resources);
  });
  it('isabet eden karşı vuruş hasar verir', () => {
    const r = bilge(V);
    sira(r, 'B');
    // İlk zar B'nin ıskası, sonrakiler yüksek (karşı vuruş isabet).
    let n = 0;
    r.gm({ type: 'monster_attack', actorId: 'B', targetId: 'A', attackIndex: 0 }, () => (n++ === 0 ? 0.01 : 0.9));
    expect(r.c('B').hp).toBeLessThan(60);
  });
  it('vuruş yapılamıyorsa (saldıran erişim dışında) hak ve tepki harcanmaz', () => {
    const r = bilge(V);
    yaz(r, 'B', { attacks: [{ ...r.c('B').attacks[0]!, reachFt: 30 }], pos: o(6, 3) });
    const hak = r.c('A').resources.imzaSabir;
    const ev = iska(r);
    expect(ev.filter((e) => e.type === 'attack_resolved')).toHaveLength(1);
    expect(r.c('A').resources.imzaSabir).toBe(hak);
    expect(r.c('A').economy.reaction).toBe(false);
  });
  it('198: eskisi gibi hak ve tepki harcanır, vuruş yok', () => {
    const r = bilge(ONCE);
    const hak = r.c('A').resources.imzaSabir ?? 0;
    const ev = iska(r);
    expect(ev.filter((e) => e.type === 'attack_resolved')).toHaveLength(1);
    expect(r.c('A').resources.imzaSabir).toBe(hak - 1);
    expect(r.c('A').economy.reaction).toBe(true);
  });
});

describe('Birlik Manastırı: Barış Azizi', () => {
  const kur = (v: number) => {
    const r = kitArena({ cls: 'cleric', sub: 'imza_birlik', level: 17, scores: { wis: 16 }, house: false, kuralSurumu: v, enemy: { attacks: sopa() }, place: { C: o(4, 4), B: o(12, 7) }, extra: [dost('D', o(2, 3))] });
    r.do(r.use('forge-bond'));
    r.fresh();
    r.do(r.use('shared-vitality'));
    return r;
  };
  const havuz = (s: BattleState) => Object.values(s.hpPools ?? {})[0]!;
  const son = (hedef: string): BattleEvent => ({ type: 'map_effect', rule: 'test', targetId: hedef, text: 'ölümcül', hpAfter: 0, damage: { type: 'force', applied: 999 }, effects: [{ kind: 'dying' }] } as unknown as BattleEvent);

  it('son vuruş sahibine de gelse havuz tutar; kimse düşmez', () => {
    const r = kur(V);
    const s = applyEvents(r.state, [son('A')]);
    expect(havuz(s)).toMatchObject({ hp: 34, held: true });
    for (const id of ['A', 'C', 'D']) {
      expect(s.combatants[id]!.life).toBe('alive');
      expect(s.combatants[id]!.conditions).not.toContain('Unconscious');
      expect(s.combatants[id]!.conditions).not.toContain('Prone');
      expect(s.combatants[id]!.hp).toBeGreaterThan(0);
    }
    expect(s.combatants.A!.economy.reaction).toBe(true);
    expect(s.combatants.A!.resources.imzaBirlik).toBe(0);
  });
  it('kurtarılan dost ayakta kalır, konsantrasyonu sürer; ikinci bitiş herkesi düşürür', () => {
    const r = kur(V);
    yaz(r, 'C', { concentration: { spell: 'Bless' } as Combatant['concentration'] });
    const s = applyEvents(r.state, [son('C')]);
    expect(s.combatants.C).toMatchObject({ life: 'alive', concentration: { spell: 'Bless' } });
    expect(s.combatants.C!.conditions).toEqual(r.c('C').conditions);
    const s2 = applyEvents(s, [son('D')]);
    expect(havuz(s2).hp).toBe(0);
    for (const id of ['A', 'C', 'D']) expect(s2.combatants[id]!.life).toBe('dead');
  });
  it('gerçek saldırıda: komut sonunda herkes 34 canla ayakta, günlükte görünür', () => {
    const r = kur(V);
    r.state = { ...r.state, hpPools: { [havuz(r.state).id]: { ...havuz(r.state), hp: 1 } } };
    for (const id of ['A', 'C', 'D']) yaz(r, id, { hp: 1 });
    yaz(r, 'B', { pos: o(4, 3) });
    sira(r, 'B');
    const ev = r.gm({ type: 'monster_attack', actorId: 'B', targetId: 'A', attackIndex: 0 }, high);
    for (const id of ['A', 'C', 'D']) expect(r.c(id)).toMatchObject({ hp: 34, life: 'alive' });
    expect(ev.some((e) => e.type === 'map_note' && e.text.startsWith('Barış Azizi'))).toBe(true);
    expect(replay(r.events).hpPools).toEqual(r.state.hpPools);
  });
  it('aynı komutta iki üyeye alan hasarı: biri havuzu bitirir, güç tutar; öbürünün hasarı da havuzdan düşer', () => {
    const r = kur(V);
    r.state = { ...r.state, hpPools: { [havuz(r.state).id]: { ...havuz(r.state), hp: 10 } } };
    for (const id of ['A', 'C', 'D']) yaz(r, id, { hp: 10 });
    const s = applyEvents(r.state, [son('C'), son('D')]);
    expect(havuz(s)).toMatchObject({ hp: 24, held: true });
    for (const id of ['A', 'C', 'D']) expect(s.combatants[id]!.life).toBe('alive');
  });
  it('198: sahibe gelen son vuruşta herkes ölür; dosta gelirse dost yerde kalır (eski kayıt aynen)', () => {
    const r = kur(ONCE);
    const s = applyEvents(r.state, [son('A')]);
    expect(havuz(s).hp).toBe(0);
    expect(s.combatants.D!.life).toBe('dead');
    const s2 = applyEvents(r.state, [son('C')]);
    expect(havuz(s2)).toMatchObject({ hp: 34, held: true });
    expect(s2.combatants.C!.life).toBe('dying');
  });
});

describe('İmparator: Yüce Taht ve Buyruk', () => {
  const taht = (v: number) => {
    const r = kitArena({ cls: 'fighter', sub: 'imza_imparator', level: 15, scores: { str: 16, cha: 16 }, kuralSurumu: v, place: { B: o(12, 7) } });
    r.do(r.use('exalted-throne'));
    return r;
  };
  const turAtla = (r: Kit) => { for (const id of r.state.order) if (r.state.order[r.state.turnIndex] === id) r[r.c(id).side === 'party' ? 'do' : 'gm']({ type: 'end_turn', actorId: id }); };
  it('direnç 10 tur sürer, geçici can her turunun başında yenilenir', () => {
    const r = taht(V);
    const e = r.c('A').effects?.find((x) => x.name === 'Yüce Taht' && x.resist?.length);
    expect(e?.until).toBe(r.state.round + 10);
    yaz(r, 'A', { tempHp: 0 });
    turAtla(r);
    expect(r.state.round).toBe(2);
    expect(r.c('A').tempHp).toBe(30);
    yaz(r, 'A', { tempHp: 0 });
    turAtla(r);
    expect(r.c('A').tempHp).toBe(30);
    expect(r.c('A').effects?.some((x) => x.name === 'Yüce Taht' && x.resist?.includes('fire'))).toBe(true);
  });
  it('198: direnç bir tur', () => {
    const r = taht(ONCE);
    expect(r.c('A').effects?.find((x) => x.name === 'Yüce Taht' && x.resist?.length)?.until).toBe(r.state.round + 1);
  });
  const buyruk = (v: number, dostYer: { col: number; row: number }) => kitArena({ cls: 'fighter', sub: 'imza_imparator', level: 3, kuralSurumu: v,
    place: { C: dostYer, B: o(6, 3) }, ally: { attacks: sopa() } });
  it('Buyruk: dostun erişiminde düşman yoksa reddedilir, hak ve tepki durur; varsa vurur', () => {
    const r = buyruk(V, o(2, 3));
    const hak = { ...r.c('A').resources };
    const red = r.try(r.use('decree', 'C'));
    expect(red.ok).toBe(false);
    expect(!red.ok && red.error).toContain('erişiminde düşman yok');
    expect(r.c('A').resources).toEqual(hak);
    const y = buyruk(V, o(5, 3));
    expect(y.do(y.use('decree', 'C')).some((e) => e.type === 'attack_resolved' && e.actorId === 'C')).toBe(true);
  });
  it('198: erişimde düşman yokken hak harcanır, vuruş gelmez', () => {
    const r = buyruk(ONCE, o(2, 3));
    const ev = r.do(r.use('decree', 'C'));
    expect(ev.some((e) => e.type === 'attack_resolved')).toBe(false);
    expect(ev.some((e) => e.type === 'feature_used' || e.type === 'reaction_used')).toBe(true);
  });
});

describe('Hızır Yemini: Yetişen Yol ve Yetişen Mucize', () => {
  const H = (v: number, level = 20) => kitArena({ cls: 'paladin', sub: 'imza_hizir', level, scores: { str: 16, cha: 16 }, kuralSurumu: v, place: { A: o(3, 3), C: o(5, 3), B: o(9, 3) }, enemy: { attacks: sopa() } });
  it('Yetişen Yol: sana ve dostlarına direnç 10 tur', () => {
    const r = H(V);
    r.do(r.use('hastening-road'));
    for (const id of ['A', 'C']) expect(r.c(id).effects?.find((e) => e.name === 'Yetişen Yol')?.until).toBe(r.state.round + 10);
    const e = H(ONCE);
    e.do(e.use('hastening-road'));
    expect(e.c('C').effects?.find((x) => x.name === 'Yetişen Yol')?.until).toBe(e.state.round + 1);
  });
  /** Dostu 0 cana düşüren büyü hasarı (saldırı değil): komut sonu kancası. */
  const buyuyleDus = (r: Kit, life: 'dying' | 'dead', hasar = 24) => {
    const ev: BattleEvent = { type: 'save_resolved', actorId: 'B', targetId: 'C', label: 'Fireball', ability: 'dex', dc: 15, total: 5, success: false, damage: { type: 'fire', applied: hasar }, targetHpAfter: 0 } as unknown as BattleEvent;
    const next: BattleState = { ...r.state, combatants: { ...r.state.combatants, C: { ...r.c('C'), hp: 0, life, conditions: ['Unconscious', 'Prone'] } } };
    const evs = commandEndHookEvents(r.state, next, [ev], { type: 'end_turn', actorId: 'B' } as Command, mid, applyEvents);
    return { evs, s: applyEvents(next, evs) };
  };
  it('Yetişen Mucize: büyüyle düşen dosta da yetişir; hasarın yarısı paladine', () => {
    const r = H(V, 15);
    const { evs, s } = buyuyleDus(r, 'dying');
    expect(evs.some((e) => e.type === 'reaction_used' && e.reaction === 'imza-mucize')).toBe(true);
    expect(s.combatants.C).toMatchObject({ hp: 1, life: 'alive' });
    expect(s.combatants.A!.resources.imzaMucize).toBe(0);
    expect(r.c('A').hp - s.combatants.A!.hp).toBe(12);
  });
  it('Yetişen Mucize: doğrudan ölen dost da 1 canla ayağa kalkar', () => {
    const { s } = buyuyleDus(H(V, 15), 'dead');
    expect(s.combatants.C).toMatchObject({ hp: 1, life: 'alive' });
    expect(s.combatants.C!.conditions).not.toContain('Unconscious');
  });
  it('198: yalnız saldırıda; büyüyle düşene yetişmez', () => {
    expect(buyuyleDus(H(ONCE, 15), 'dying').evs).toEqual([]);
  });
  it('gerçek saldırıda bir kez sorulur: istenmezse komut sonunda yeniden sorulmaz; Game Master HP ayarında sorulmaz', () => {
    const r = H(V, 15);
    yaz(r, 'C', { hp: 1 });
    yaz(r, 'B', { pos: o(6, 3) });
    let soru = 0;
    const rng = Object.assign(() => 0.99, { react: (q: { info?: { label?: string } }) => { if (q.info?.label === 'Yetişen Mucize') soru++; return null; } });
    sira(r, 'B');
    r.gm({ type: 'monster_attack', actorId: 'B', targetId: 'C', attackIndex: 0 }, rng as never);
    expect(r.c('C').hp).toBe(0);
    expect(soru).toBe(1);
    const g = H(V, 15);
    g.gm({ type: 'adjust_hp', targetId: 'C', hp: 0 } as Command);
    expect(g.c('C').hp).toBe(0);
  });
});

describe('Birlik Manastırı: Omuz Ver ve Ortak Şifa', () => {
  // Barbarian: kontrole kendi ikinci şansı yok (Fighter'da Tactical Mind araya girer).
  const vurucu = combatantFromSheet({ ...blankCharacter('f').sheet, name: 'F', raceId: 'dwarf', classId: 'barbarian', level: 5, weapons: [{ name: 'Longsword' }], baseScores: { str: 16, dex: 10, con: 14, int: 10, wis: 10, cha: 10 } } as CharacterSheet, { id: 'C', ownerId: 'p1' });
  const kur = (v: number, level = 3) => {
    const r = kitArena({ cls: 'cleric', sub: 'imza_birlik', level, scores: { wis: 16 }, house: false, kuralSurumu: v, place: { A: o(3, 3), C: o(5, 3), B: o(6, 3) }, extra: [dost('D', o(4, 3))] });
    r.state = { ...r.state, combatants: { ...r.state.combatants, C: { ...vurucu, pos: o(5, 3) } } };
    r.do(r.use('forge-bond'));
    return r;
  };
  /** C kılıçla vurur; `mid` zarda d20 = 11: AC'ye `eksik` kadar yetmez. */
  const vur = (r: Kit, eksik: number, rng = mid) => {
    const opt = r.c('C').weaponOptions.find((x) => x.weaponId === 'longsword')!;
    yaz(r, 'B', { ac: 11 + opt.attackBonus + eksik });
    sira(r, 'C');
    return r.do({ type: 'attack', actorId: 'C', targetId: 'B', option: opt } as Command, rng).find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>;
  };
  const destek = (r: Kit) => r.c(r.c('C').shoulderBy?.id ?? 'A');

  it('ıskalayan saldırıya destek: eki yetiyorsa isabet olur, destek verenin tepkisi gider; yetmiyorsa sorulmaz', () => {
    const r = kur(V);
    const veren = destek(r).id, ek = r.c('C').shoulderBy!.bonus;
    const a = vur(r, ek);
    expect(a.hit).toBe(true);
    expect(a.bonusDice?.some((x) => x.label === 'Omuz Ver')).toBe(true);
    expect(r.c(veren).economy.reaction).toBe(true);
    const z = kur(V);
    expect(vur(z, z.c('C').shoulderBy!.bonus + 1).hit).toBe(false);
    expect(Object.values(z.state.combatants).some((c) => c.economy.reaction)).toBe(false);
  });
  it('destek veren istemezse ve doğal 1\'de tepki harcanmaz', () => {
    const r = kur(V);
    const hayir = Object.assign(() => 0.5, { react: () => null });
    expect(vur(r, 1, hayir as never).hit).toBe(false);
    const n = kur(V);
    expect(vur(n, -12, low).hit).toBe(false);
    for (const x of [r, n]) expect(Object.values(x.state.combatants).some((c) => c.economy.reaction)).toBe(false);
  });
  it('kontrole destek: stabilize DC 10, tepki harcanır (olayında zar eki yok)', () => {
    const r = kur(V);
    yaz(r, 'D', { hp: 0, life: 'dying', conditions: ['Unconscious'] });
    sira(r, 'C');
    // d20 = 8 (0.35): Medicine +0 → 8; +3 destekle 11.
    const ev = r.do({ type: 'stabilize', actorId: 'C', targetId: 'D' }, () => 0.35);
    expect(ev.find((e) => e.type === 'stabilized')).toMatchObject({ success: true });
    expect(r.c('A').economy.reaction).toBe(true);
    expect(replay(r.events).combatants.A?.economy.reaction).toBe(true);
  });
  it('198: yalnız kurtulmada; saldırı ıskası ve kontrol desteksiz', () => {
    const r = kur(ONCE);
    expect(r.c('C').shoulderBy).toBeDefined();
    expect(vur(r, 1).hit).toBe(false);
    yaz(r, 'D', { hp: 0, life: 'dying', conditions: ['Unconscious'] });
    sira(r, 'C');
    expect(r.do({ type: 'stabilize', actorId: 'C', targetId: 'D' }, () => 0.35).find((e) => e.type === 'stabilized')).toMatchObject({ success: false });
  });

  const sifa = (v: number, cmd: Command['type'], hedef = 'C') => {
    const r = kitArena({ cls: 'cleric', sub: 'imza_birlik', level: 8, scores: { wis: 16 }, house: false, kuralSurumu: v, place: { C: o(4, 4), B: o(12, 7) }, extra: [dost('D', o(2, 3))] });
    r.do(r.use('forge-bond'));
    yaz(r, 'A', { hp: 20 });
    const heal: BattleEvent = { type: 'healed', actorId: 'A', targetId: hedef, label: 'şifa', amount: 5, targetHpAfter: 25 };
    const next = applyEvents(r.state, [heal]);
    return applyEvents(next, commandEndHookEvents(r.state, next, [heal], { type: cmd, actorId: 'A' } as Command, mid, applyEvents)).combatants.D!.hp;
  };
  it('Ortak Şifa: Divine Spark ve iksirle iyileştirince de öbür bağlılar can kazanır', () => {
    expect(sifa(V, 'cast_spell')).toBe(23);
    expect(sifa(V, 'use_feature')).toBe(23);
    expect(sifa(V, 'use_item')).toBe(23);
    expect(sifa(V, 'use_item', 'A')).toBe(23);
    // Vuruşla kendine gelen can (can emme) başkasını iyileştirmek değil.
    expect(sifa(V, 'attack', 'A')).toBe(20);
    expect(sifa(ONCE, 'cast_spell')).toBe(23);
    expect(sifa(ONCE, 'use_feature')).toBe(20);
    expect(sifa(ONCE, 'use_item')).toBe(20);
  });
});

describe('Dost doğrudan ölünce: Dostunun Yası ve Ölümsüz Dize', () => {
  const dus = (r: Kit, ids: string[]) => {
    const combatants = { ...r.state.combatants };
    for (const id of ids) combatants[id] = { ...r.c(id), hp: 0, life: 'dead' };
    const next = { ...r.state, combatants };
    return applyEvents(next, commandEndHookEvents(r.state, next, [], { type: 'end_turn', actorId: 'B' }, mid, applyEvents));
  };
  const G = (v: number) => kitArena({ cls: 'barbarian', sub: 'imza_geride_kalan', level: 6, scores: { str: 16, wis: 12 }, kuralSurumu: v, place: { C: o(4, 4), B: o(9, 3) } });
  const S = (v: number) => kitArena({ cls: 'bard', sub: 'imza_sair', level: 14, scores: { cha: 16 }, kuralSurumu: v, place: { C: o(5, 3), B: o(10, 7) }, extra: [dost('D', o(4, 4))] });
  it('Dostunun Yası: aşırı hasarla ölen dostta da öfke ve geçici can', () => {
    const s = dus(G(V), ['C']);
    expect(s.combatants.A!.rage).toBeTruthy();
    expect(s.combatants.A!.tempHp).toBe(12);
    expect(dus(G(ONCE), ['C']).combatants.A!.rage).toBeFalsy();
  });
  it('Ölümsüz Dize: ölecek dost 1 canla ayakta; iki dost düşerse tek hak tek dosta', () => {
    const s = dus(S(V), ['C']);
    expect(s.combatants.C).toMatchObject({ hp: 1, life: 'alive', tempHp: 14 });
    const iki = dus(S(V), ['C', 'D']);
    expect([iki.combatants.C!.life, iki.combatants.D!.life].sort()).toEqual(['alive', 'dead']);
    expect(iki.combatants.A!.resources.imzaOlumsuzDize).toBe(0);
    expect(dus(S(ONCE), ['C']).combatants.C!.life).toBe('dead');
  });
});

describe('Dunganga: Sepet; Astrolog: Yıldız Falı', () => {
  it('Sepet: hedef uyur (yakından vuruş kritik), hasar uyandırır', () => {
    for (const [v, uyur] of [[V, true], [ONCE, false]] as const) {
      const r = kitArena({ cls: 'sorcerer', sub: 'imza_dunganga', level: 6, scores: { cha: 16 }, kuralSurumu: v, place: { C: o(5, 3) }, ally: { attacks: sopa() } });
      r.do(r.use('basket', 'B'), low);
      expect(r.c('B').conditions).toContain('Incapacitated');
      expect(r.c('B').conditions.includes('Unconscious')).toBe(uyur);
      const s = applyEvents(r.state, [{ type: 'map_effect', rule: 'test', targetId: 'B', text: 'vuruş', hpAfter: 50, damage: { type: 'slashing', applied: 10 } } as BattleEvent]);
      expect(s.combatants.B!.conditions).not.toContain('Incapacitated');
      expect(s.combatants.B!.conditions).not.toContain('Unconscious');
    }
  });
  const fal = (v: number, guc: string, hedef: string) => {
    const r = kitArena({ cls: 'warlock', sub: 'imza_astrolog', level: 3, scores: { cha: 16 }, kuralSurumu: v, place: { C: o(4, 4), B: o(6, 3) } });
    r.do(r.use(guc, hedef), low);
    return r;
  };
  /** Zarlar sırayla: 0.1 (3), 0.9 (19), sonra orta. */
  const iki = () => { const z = [0.1, 0.9]; return () => z.shift() ?? 0.5; };
  it('Uğurlu dostun ilk yetenek kontrolü avantajlı; sonra etki biter', () => {
    const r = fal(V, 'luck-2', 'C');
    sira(r, 'C');
    const ev = r.do({ type: 'search', actorId: 'C' }, iki());
    expect(ev.find((e) => e.type === 'searched')).toMatchObject({ natural: 19 });
    expect(r.c('C').effects?.some((e) => e.name === 'Uğurlu')).toBe(false);
    expect(replay(r.events).combatants.C?.effects ?? []).toEqual(r.c('C').effects ?? []);
  });
  it('Uğursuz düşmanın ilk kontrolü dezavantajlı', () => {
    const r = fal(V, 'ill-luck-2', 'B');
    sira(r, 'B');
    expect(r.gm({ type: 'search', actorId: 'B' }, iki()).find((e) => e.type === 'searched')).toMatchObject({ natural: 3 });
    expect(r.c('B').effects?.some((e) => e.name === 'Uğursuz')).toBe(false);
  });
  it('198: kontrolü etkilemez ve etki durur', () => {
    const r = fal(ONCE, 'luck-2', 'C');
    sira(r, 'C');
    expect(r.do({ type: 'search', actorId: 'C' }, iki()).find((e) => e.type === 'searched')).toMatchObject({ natural: 3 });
    expect(r.c('C').effects?.some((e) => e.name === 'Uğurlu')).toBe(true);
  });
});

describe('Karadul: Ağ Duyusu', () => {
  const kur = (v: number, level = 10, p: Partial<Combatant> = {}) => {
    const r = kitArena({ cls: 'druid', sub: 'karadul-cemberi', level, scores: { cha: 16 }, kuralSurumu: v, place: { B: o(8, 3) }, enemy: { hidden: { dc: 25 } as unknown as Combatant['hidden'], ...p } });
    return r;
  };
  const bilir = (r: Kit) => knowsWhere(r.state, r.c('A'), r.c('B'));
  it('30 ft Tremorsense: yere değen gizlenmiş düşmanın yerini bilir; havadakini, uzaktakini ve 10. seviyeden önce bilmez', () => {
    const r = kur(V);
    expect(r.c('A').senses?.tremorsense).toBe(30);
    expect(bilir(r)).toBe(true);
    yaz(r, 'B', { altitudeFt: 10 });
    expect(bilir(r)).toBe(false);
    yaz(r, 'B', { altitudeFt: 0, pos: o(11, 3) });
    expect(bilir(r)).toBe(false);
    expect(kur(V, 9).c('A').senses?.tremorsense ?? 0).toBe(0);
  });
  it('198: titreşim algısı yok', () => {
    const r = kur(ONCE);
    expect(r.c('A').senses?.tremorsense ?? 0).toBe(0);
    expect(bilir(r)).toBe(false);
  });
});

describe('Şair: Kalemin Gücü (sürümsüz: karakter kâğıdı)', () => {
  const sair = (p: Partial<CharacterSheet> = {}): CharacterSheet => ({ ...blankCharacter('s').sheet, classId: 'bard', subclassId: 'imza_sair', level: 3, skills: ['deception'], ...p } as CharacterSheet);
  const sub = findSubclass('bard', 'imza_sair')!;
  const pb = (s: CharacterSheet, k: 'history' | 'performance' | 'stealth' | 'arcana' | 'deception') => { const d = deriveStats(s); return d.skills[k] !== undefined ? d.skills[k]! - d.modifiers[k === 'stealth' ? 'dex' : k === 'arcana' || k === 'history' ? 'int' : 'cha'] : 0; };
  it('seçilmezse eskisi gibi Performance ve History; seçilen iki beceri onların yerine', () => {
    expect(proficientSkills(sair())).toEqual(['deception', 'performance', 'history']);
    const s = sair({ featureChoices: { [beceriSecimKey(sub, 1)]: 'stealth', [beceriSecimKey(sub, 2)]: 'arcana' } });
    expect(proficientSkills(s)).toEqual(['deception', 'stealth', 'arcana']);
    expect(pb(s, 'stealth')).toBe(2);
    expect(proficientSkills(sair({ level: 2, subclassId: undefined }))).toEqual(['deception']);
  });
  it('zaten yetkin olunan beceride uzmanlık (hak boşa gitmez)', () => {
    expect(pb(sair({ skills: ['deception', 'history'] }), 'history')).toBe(4);
    expect(pb(sair({ skills: ['deception', 'history'] }), 'performance')).toBe(2);
    expect(pb(sair({ featureChoices: { [beceriSecimKey(sub, 1)]: 'deception' } }), 'deception')).toBe(4);
  });
});

it('veri ve motor aynı sürümde (`data/imza.json` `surumMetin`)', () => {
  expect((imzaData as unknown as { surumMetin: number }).surumMetin).toBe(METIN_DUZELT_VERSION);
});
