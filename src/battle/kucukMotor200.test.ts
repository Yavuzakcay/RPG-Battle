/**
 * Görev KUCUK-MOTOR 3 (kural sürümü 200; DECISIONS.md KUCUK-MOTOR 3): her satır gerçek motorla: etki oluyor, hakkı düşüyor, süresi bitiyor;
 * 199 eski davranış; replay aynı. Paketler depodaki `icerik/` dosyalarından.
 */
import { afterEach, describe, expect, it } from 'vitest';
import barbarian from '../../icerik/ek-barbarian.json';
import druid from '../../icerik/ek-druid.json';
import monk from '../../icerik/ek-monk.json';
import rogue from '../../icerik/ek-rogue.json';
import warlock from '../../icerik/ek-warlock.json';
import { validatePack } from '../content/schema';
import { applyPackSubclasses } from '../content/paket';
import { classData } from '../data';
import { KUCUK_MOTOR3_VERSION } from './altSinifVeriSurum';
import { GM, mk } from './fixtures';
import { high, kitArena, kitHero, low, mid } from './k54bKit';
import { chooseCommand } from './ai';
import { effectiveAc } from './divine';
import { breathesWater } from './underwaterCore';
import { execute } from './commands';
import { replay, speedHexes } from './reduce';
import { skillBonus } from '../rules/skills';
import { deriveStats, type CharacterSheet } from '../rules/stats';
import { blankCharacter } from '../rules/builder';
import type { Rng } from '../rules/dice';
import type { AttackOption, BattleEvent, Combatant } from './types';

const PACKS = [barbarian, druid, monk, rogue, warlock];
afterEach(() => applyPackSubclasses([]));
const load = (id: string) => {
  for (const pack of PACKS) {
    const only = { ...pack, subclasses: (pack.subclasses as { id: string }[]).filter((s) => s.id === id) };
    if (!only.subclasses.length) continue;
    const r = validatePack(only, { taken: classData.subclasses.map((s) => s.id).filter((x) => x !== id), packs: [] });
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    applyPackSubclasses(r.pack.subclasses);
  }
};
type Run = ReturnType<typeof kitArena>;
const YENI = KUCUK_MOTOR3_VERSION;
const ESKI = YENI - 1;
const arena = (cls: string, sub: string, level: number, kuralSurumu: number, extra: Partial<Parameters<typeof kitArena>[0]> = {}): Run => {
  load(sub);
  return kitArena({ cls, sub, level, kuralSurumu, enemy: { hp: 300, maxHp: 300, weaponOptions: [club, bow] }, ...extra });
};
const club: AttackOption = { label: 'Club', attackBonus: 40, damage: '10', damageType: 'bludgeoning', ranged: false, spell: false, tag: 'club' };
const bow: AttackOption = { label: 'Bow', attackBonus: 40, damage: '10', damageType: 'piercing', ranged: true, rangeFt: 80, spell: false, tag: 'bow' } as AttackOption;
const patch = (r: Run, id: string, p: Partial<Combatant>) => {
  r.state = { ...r.state, combatants: { ...r.state.combatants, [id]: { ...(r.state.combatants[id] as Combatant), ...p } } };
  r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
};
const same = (r: Run) => expect(JSON.stringify(replay(r.events).combatants)).toBe(JSON.stringify(r.state.combatants));
const btn = (r: Run, feat: string, tetik = '') => (r.c('A').features ?? []).map((f) => f.key).find((k) => k.includes(`/${feat}`) && k.endsWith(tetik)) as string;
const use = (r: Run, feat: string, tetik: string, rest: Record<string, unknown> = {}) =>
  ({ type: 'use_feature', actorId: 'A', feature: btn(r, feat, tetik), ...rest }) as Parameters<Run['do']>[0];
/** Sırayı `id`'ye dek ilerlet (her tur `end_turn`). */
const until = (r: Run, id: string, rng: Rng = mid) => { for (let i = 0; i < 12; i++) { const now = r.state.order[r.state.turnIndex] as string; const cmd = { type: 'end_turn', actorId: now } as const; if (r.c(now).ownerId === 'p1') r.do(cmd, rng); else r.gm(cmd, rng); if (r.state.order[r.state.turnIndex] === id) return; } };

const res = (r: Run, id: string, who = 'A') => { const k = Object.keys(r.c(who).resources).find((x) => x === id || x.endsWith(`-${id}`)) as string; return r.c(who).resources[k] as number; };
const kilic = (p: Partial<AttackOption> = {}): AttackOption => ({ label: 'Kılıç', attackBonus: 40, damage: '10', damageType: 'slashing', ranged: false, spell: false, tag: 'kilic', ...p }) as AttackOption;
const saldir = (r: Run, option: AttackOption, targetId = 'B', rng: Rng = mid) => {
  r.fresh();
  r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
  const evs = r.do({ type: 'attack', actorId: 'A', targetId, option }, rng);
  same(r);
  return evs;
};
const tepkili = (evet: string | null, zar = 0.5, sorulan: string[] = []): Rng => Object.assign(() => zar, { react: (q: { options: { id: string; name: string }[] }) => {
  sorulan.push(...q.options.map((x) => x.name));
  const o = q.options.find((x) => evet !== null && x.name.includes(evet));
  return o ? { option: o.id } : null;
} }) as unknown as Rng;
const sira = (r: Run, id: string) => { r.state = { ...r.state, turnIndex: r.state.order.indexOf(id) }; r.events = [{ type: 'battle_started', state: r.state } as BattleEvent]; };
const kayip = (r: Run, id = 'B') => 300 - r.c(id).hp;


const vurulur = (r: Run, option: AttackOption = club, rng: Rng = tepkili(null)) => { sira(r, 'B'); r.fresh('B'); r.events = [{ type: 'battle_started', state: r.state } as BattleEvent]; const e = r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option }, rng); same(r); return e; };

const spellHero = (names: string[], extra: Record<string, unknown> = {}) => ({ sheet: { spellNames: names, ...extra } as never });
const cast = (r: Run, spellName: string, rest: Record<string, unknown> = {}, rng: Rng = mid) =>
  r.do({ type: 'cast_spell', actorId: 'A', spellName, ...rest } as unknown as Parameters<Run['do']>[0], rng);
const hiz = (r: Run, id = 'A') => speedHexes(r.c(id), r.state);

/** Pasif aura ve ölümden dönüş komut sonunda kurulur: bir tur dön. */
const isit = (r: Run): Run => { until(r, 'A'); return r; };

/** Sıralı d20'ler: verilen doğal zarlar, bitince `son`. Tepki: yalnız adı `evet` içeren seçenek (null: hiçbiri). */
const zarla = (d20: number[], evet: string | null, son = 0.5, sorulan: string[] = []): Rng => {
  let n = 0;
  return Object.assign(() => (n < d20.length ? ((d20[n++] as number) - 0.5) / 20 : son), { react: (tepkili(evet, 0.5, sorulan) as unknown as { react: unknown }).react }) as unknown as Rng;
};
const normalClub: AttackOption = { ...club, attackBonus: 5 };
const vurB = (r: Run, targetId: string, rng: Rng, option: AttackOption = normalClub) => {
  sira(r, 'B'); r.fresh('B'); r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
  const evs = r.gm({ type: 'attack', actorId: 'B', targetId, option }, rng); same(r);
  return evs.find((e) => e.type === 'attack_resolved' && e.actorId === 'B') as Extract<BattleEvent, { type: 'attack_resolved' }>;
};

const basla = (r: Run) => { r.events = [{ type: 'battle_started', state: r.state } as BattleEvent]; };
/** Seçimli istekte (`choices`) verilen seçim; öbür tepkilere hayır. Sorulanlar listeye. */
const secen = (secim: string | null, zar = 0.5, istekler: Array<{ trigger: string; suggested: unknown; options: Array<{ id: string; name: string; choices?: Array<{ id: string }> }> }> = []): Rng =>
  Object.assign(() => zar, { react: (q: (typeof istekler)[number]) => { istekler.push(q); const o = q.options.find((x) => x.choices?.some((c) => c.id === secim)); return o ? { option: o.id, choice: secim } : null; } }) as unknown as Rng;
const yumruk: AttackOption = { label: 'Unarmed Strike', weaponId: 'unarmed-strike', attackBonus: 40, damage: '10', damageType: 'bludgeoning', ranged: false, spell: false, martialArts: true, tag: 'unarmed' } as AttackOption;

const LANET = 'pk-isaret:kargis:A';
const lanetli = (r: Run, id = 'B') => !!r.c(id).effects?.some((e) => e.id === LANET);
const vurus = (evs: BattleEvent[]) => evs.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>;
const on9 = () => zarla([19, 19, 19, 19], null);
const lanetle = (r: Run, id = 'B', rng: Rng = mid) => r.do(use(r, 'kargis-bagi', ':bonus', { targetId: id }), rng);
const D = (id: string, p: Partial<Combatant> = {}) => mk(id, { side: 'enemies', hp: 60, maxHp: 60, monsterId: 'bandit', saves: { str: -5, dex: -5, con: -5, int: -5, wis: -5, cha: -5 }, ...p });

describe('Kargış Bağı (warlock 1): Lanetle', () => {
  it('bonus eylem, kurtarma ve konsantrasyon yok, 1 dakika, uzun dinlenmede yeterlilik bonusu kadar', () => {
    const r = isit(arena('warlock', 'kargisci', 5, YENI)); const hak = res(r, 'lanet'); expect(hak).toBe(r.c('A').proficiency);
    const e = lanetle(r);
    expect([lanetli(r), hak - res(r, 'lanet'), r.c('A').economy.bonus, r.c('A').economy.action, !!r.c('A').concentration, e.some((x) => x.type === 'save_resolved')]).toEqual([true, 1, true, false, false, false]); same(r);
    expect(r.c('B').effects?.find((x) => x.id === LANET)?.until).toBe(r.state.round + 9);
    patch(r, 'A', { resources: Object.fromEntries(Object.entries(r.c('A').resources).map(([k, v]) => [k, k.endsWith('-lanet') ? 0 : v])) }); r.fresh();
    expect(r.try(use(r, 'kargis-bagi', ':bonus', { targetId: 'B' }), mid).ok).toBe(false);
    for (let i = 0; i < 9; i++) { until(r, 'B'); until(r, 'A'); } expect(lanetli(r)).toBe(true);
    until(r, 'B'); until(r, 'A'); expect(lanetli(r)).toBe(false); same(r);
  });
  it('30 ft ve görüş ister; aynı anda tek hedef, yenisi eskisini kaldırır; 199: düğme yok', () => {
    const uzak = (col: number) => isit(arena('warlock', 'kargisci', 5, YENI, { place: { B: { col, row: 3 } } }));
    const ok = (r: Run) => r.try(use(r, 'kargis-bagi', ':bonus', { targetId: 'B' }), mid);
    expect([ok(uzak(9)).ok, ok(uzak(10)).ok]).toEqual([true, false]);
    const gor = uzak(5); patch(gor, 'B', { conditions: ['Invisible'] }); const g = ok(gor); expect(g.ok ? '' : g.error).toContain('görmen gerekir');
    const giz = uzak(5); patch(giz, 'B', { hidden: true } as never); expect(ok(giz).ok).toBe(false);
    const duvar = uzak(6); duvar.state = { ...duvar.state, map: { ...duvar.state.map!, tiles: duvar.state.map!.tiles!.map((t) => t.slice(0, 5) + '#' + t.slice(6)) } }; if (execute(duvar.state, { type: 'attack', actorId: 'A', targetId: 'B', option: bow }, GM, mid).ok === false) expect(ok(duvar).ok).toBe(false);
    const r = isit(arena('warlock', 'kargisci', 5, YENI, { extra: [D('D')], place: { D: { col: 3, row: 4 } } }));
    lanetle(r); r.fresh(); lanetle(r, 'D'); expect([lanetli(r), lanetli(r, 'D')]).toEqual([false, true]); same(r);
    expect(btn(isit(arena('warlock', 'kargisci', 5, ESKI)), 'kargis-bagi', ':bonus')).toBeUndefined();
  });
  it('19–20 kritik yalnız senin lanetlediğin hedefte: Lanetle, Hex, Bestow Curse, Sonsuz Lanet; 199: her hedefte', () => {
    const krit = (r: Run, id = 'B') => vurus(saldir(r, kilic({ attackBonus: 5 }), id, on9())).critical;
    const yeni = () => isit(arena('warlock', 'kargisci', 14, YENI, { extra: [D('D')], place: { D: { col: 3, row: 4 } }, sheet: { spellNames: ['Hex', 'Bestow Curse'] } as never }));
    expect(krit(yeni())).toBe(false); expect(krit(isit(arena('warlock', 'kargisci', 5, ESKI)))).toBe(true);
    const a = yeni(); lanetle(a); expect([krit(a), krit(a, 'D')]).toEqual([true, false]);
    const h = yeni(); cast(h, 'Hex', { targetId: 'B' }); expect([krit(h), krit(h, 'D')]).toEqual([true, false]);
    const s = yeni(); s.do(use(s, 'sonsuz-lanet', ':bonus', { targetId: 'B' }), mid); expect(krit(s)).toBe(true);
    const b = yeni(); patch(b, 'B', { effects: [{ id: 'spells:bestow-curse', name: 'Bestow Curse', sourceId: 'A' }] as never }); expect(krit(b)).toBe(true);
    const c = yeni(); patch(c, 'B', { effects: [{ id: 'spells:bestow-curse', name: 'Bestow Curse', sourceId: 'C' }] as never }); expect(krit(c)).toBe(false);
  });
  it('Zırh Kıran Lanet: Lanetle ile lanetlenen saldırgana işler, lanetsize sorulmaz', () => {
    const dene = (lanet: boolean) => { const r = isit(arena('warlock', 'kargisci', 10, YENI)); if (lanet) lanetle(r); const sor: string[] = []; const e = vurus(vurulur(r, club, tepkili('Zırh Kıran', 0.99, sor)) as unknown as BattleEvent[] ?? []); return [sor.some((x) => x.includes('Zırh Kıran')), e?.hit]; };
    expect(dene(true)[0]).toBe(true); expect(dene(false)[0]).toBe(false);
  });
  it('yapay zekâ laneti kullanır, lanetli düşmanı varken yenilemez', () => {
    const r = isit(arena('warlock', 'kargisci', 5, YENI)); const cmds: string[] = [];
    for (let i = 0; i < 8; i++) { const c = chooseCommand(r.state); if (c.type === 'end_turn') break; cmds.push(`${c.type}:${(c as { feature?: string }).feature ?? ''}`); r.do(c, mid); }
    expect(cmds.some((x) => x.includes('kargis-bagi'))).toBe(true); expect(lanetli(r)).toBe(true); const hak = res(r, 'lanet');
    until(r, 'B'); until(r, 'A');
    for (let i = 0; i < 8; i++) { const c = chooseCommand(r.state); if (c.type === 'end_turn') break; r.do(c, mid); }
    expect(res(r, 'lanet')).toBe(hak); same(r);
  });
});

describe('Kargış Gölgesi (warlock 6)', () => {
  const oldur = (r: Run) => { patch(r, 'B', { hp: 5 }); saldir(r, kilic()); r.fresh(); basla(r); return r.try(use(r, 'lanetli-hayalet', ':eylem'), mid); };
  const kur = (v = YENI, x = {}) => isit(arena('warlock', 'kargisci', 6, v, { extra: [D('D')], place: { D: { col: 8, row: 6 } }, ...x }));
  it('yalnız lanetliyken ölen düşman kalkar; ceset başına bir kez; 199: her ceset', () => {
    const y = kur(); const no = oldur(y); expect(no.ok ? '' : no.error).toBe('Menzilde lanetliyken ölen düşman yok.');
    const l = kur(); lanetle(l); expect(oldur(l).ok).toBe(true);
    l.do(use(l, 'lanetli-hayalet', ':eylem'), mid); expect(Object.values(l.state.combatants).filter((c) => c.summon?.by === 'A').length).toBe(1); same(l);
    l.fresh(); expect(l.try(use(l, 'lanetli-hayalet', ':eylem'), mid).ok).toBe(false);
    const h = kur(YENI, spellHero(['Hex'])); cast(h, 'Hex', { targetId: 'B' }); expect(oldur(h).ok).toBe(true);
    expect(oldur(kur(ESKI)).ok).toBe(true);
  });
  it('Sonsuz Lanet laneti aktarsa da ölen lanetli sayılır; aktarılan lanet sonrakini de sayar', () => {
    const r = isit(arena('warlock', 'kargisci', 14, YENI, { extra: [D('D')], place: { D: { col: 3, row: 4 } } })); lanetle(r); expect(oldur(r).ok).toBe(true); expect(lanetli(r, 'D')).toBe(true); same(r);
  });
});

describe('Kader Saptırma (warlock 10)', () => {
  const kur = (v = YENI, extra: Partial<Parameters<typeof kitArena>[0]> = {}) => { const r = isit(arena('warlock', 'paradoks', 10, v, extra)); patch(r, 'A', { hp: 100, maxHp: 100, ac: 15 }); return r; };
  const vur = (r: Run, option = { ...club, damage: '20' }) => vurulur(r, option, tepkili('Kader Saptırma'));
  it('vuruş o an işlemez, tepki harcanır; hasar kendi sonraki turunun başında durana gelir', () => {
    const r = kur(); vur(r);
    expect([r.c('A').hp, r.c('A').economy.reaction, r.state.map?.zones?.some((z) => z.spellId === 'pk-ertele')]).toEqual([100, true, true]); same(r);
    until(r, 'A'); expect([r.c('A').hp, r.state.map?.zones?.some((z) => z.spellId === 'pk-ertele'), r.c('A').effects?.some((e) => e.ertelenen)]).toEqual([80, false, false]); same(r);
    until(r, 'B'); until(r, 'A'); expect(r.c('A').hp).toBe(80);
    const e = kur(ESKI); vurulur(e, { ...club, damage: '20' }, tepkili('Kader Saptırma')); until(e, 'A'); expect(e.c('A').hp).toBe(100);
  });
  it('kareden çıkınca boşa gider; yerine geçen (düşman da) vuruşu alır, kendi savunmasıyla', () => {
    const r = kur(); vur(r); patch(r, 'A', { pos: { col: 1, row: 1 } }); until(r, 'A'); expect([r.c('A').hp, kayip(r)]).toEqual([100, 0]);
    const y = kur(); vur(y); patch(y, 'A', { pos: { col: 1, row: 1 } }); patch(y, 'B', { pos: { col: 3, row: 3 }, resistances: ['bludgeoning'] }); until(y, 'A'); expect([y.c('A').hp, kayip(y)]).toEqual([100, 10]); same(y);
  });
  it('sahibin direnci bir kez işler; uçarak aynı altıgenin üstüne çıkan etkilenmez; tepki yoksa hasar hemen', () => {
    const d = kur(); patch(d, 'A', { resistances: ['bludgeoning'] }); vur(d); until(d, 'A'); expect(d.c('A').hp).toBe(90);
    const u = kur(); vur(u); patch(u, 'A', { fly: 60, altitudeFt: 20 } as never); until(u, 'A'); expect(u.c('A').hp).toBe(100);
    const t = kur(); vur(t); vur(t); expect(t.c('A').hp).toBe(80);
  });
});

describe('Element Alanı: Deniz (barbarian 14)', () => {
  const kur = (v = YENI, p: Partial<Combatant> = {}, harita = 'ada') => {
    const r = arena('barbarian', 'element-yolu', 14, v); r.state = { ...r.state, map: { ...r.state.map!, id: harita } }; patch(r, 'B', p); isit(r);
    r.do({ type: 'rage', actorId: 'A' }, mid); return r;
  };
  const bitir = (r: Run, rng: Rng) => { const now = r.state.order[r.state.turnIndex] as string; const cmd = { type: 'end_turn', actorId: now } as const; if (r.c(now).ownerId === 'p1') r.do(cmd, rng); else r.gm(cmd, rng); };
  const felc = (r: Run) => r.c('B').conditions.includes('Paralyzed');
  const felcAt = (r: Run, rng: Rng) => { while ((r.state.order[r.state.turnIndex] as string) !== 'B') bitir(r, rng); };
  it('auranın Şimşek hasarını alan, CON kurtarmasını geçemezse kendi sonraki turunun başına dek Paralyzed; geçerse değil', () => {
    const r = kur(); felcAt(r, low); expect([felc(r), kayip(r) > 0]).toEqual([true, true]); same(r);
    const sv = r.events.filter((e) => e.type === 'save_resolved') as { ability: string; dc: number }[]; expect(sv.at(-1)).toMatchObject({ ability: 'con', dc: 8 + r.c('A').proficiency + r.c('A').modifiers.con });
    bitir(r, low); expect(felc(r)).toBe(true); bitir(r, low); expect(felc(r)).toBe(true);
    patch(r, 'B', { saves: { ...r.c('B').saves, con: 40 } }); felcAt(r, high); expect(felc(r)).toBe(false); same(r);
    const g = kur(YENI, { saves: { str: 0, dex: 0, con: 40, int: 0, wis: 0, cha: 0 } }); felcAt(g, high); expect([felc(g), kayip(g) > 0]).toEqual([false, true]);
  });
  it('bağışık olana zar atılmaz; Legendary Resistance kurtarır ve harcanır; Şimşek bağışığı, öfkesiz ve başka harita etkilenmez; 199 yok', () => {
    const zarlar = (r: Run) => r.events.filter((e) => e.type === 'save_resolved').length;
    const b = kur(YENI, { effects: [{ id: 'x', name: 'x', sourceId: 'B', immune: ['Paralyzed'] }] as never }); felcAt(b, low); expect([felc(b), zarlar(b)]).toEqual([false, 0]);
    const l = kur(YENI, { resources: { legendaryResistance: 3 } }); felcAt(l, low); expect([felc(l), l.c('B').resources.legendaryResistance]).toEqual([false, 2]); same(l);
    const s = kur(YENI, { immunities: ['lightning'] }); felcAt(s, low); expect([felc(s), zarlar(s)]).toEqual([false, 0]);
    const h = kur(YENI, {}, 'col'); felcAt(h, low); expect(felc(h)).toBe(false);
    const e = kur(ESKI); felcAt(e, low); expect([felc(e), kayip(e) > 0]).toEqual([false, true]);
  });
});

describe('Kılıktan Kılığa (druid 14)', () => {
  const kur = (v = YENI) => isit(arena('druid', 'element-cemberi', 14, v, { sheet: { wildShapeForms: ['brown-bear', 'wolf', 'giant-elk'] } as never }));
  it('+1 AC ya da su altı nefesi: bonus eylem, hak harcanmaz, 1 dakika, biri öbürünün yerini alır', () => {
    const r = kur(); const hak = res(r, 'wildShape'); const nefes = () => breathesWater(r.c('A')); const ac = () => effectiveAc(r.state, r.c('A')); const a0 = ac();
    r.do(use(r, 'binbir-suret', ':bonus'), mid); expect([ac() - a0, nefes(), r.c('A').economy.bonus, res(r, 'wildShape')]).toEqual([1, false, true, hak]); same(r);
    r.fresh(); basla(r); r.do(use(r, 'binbir-suret', ':bonus:nefes'), mid); expect([ac() - a0, nefes()]).toEqual([0, true]); same(r);
    for (let i = 0; i < 9; i++) { until(r, 'B'); until(r, 'A'); } expect(nefes()).toBe(true); until(r, 'B'); until(r, 'A'); expect(nefes()).toBe(false);
    expect(btn(kur(ESKI), 'binbir-suret', ':bonus:nefes')).toBeUndefined();
  });
  it('biçimdeyken bilinen başka biçime bonus eylemle, hak ve yeni geçici can olmadan; elemental bedelini öder', () => {
    const r = kur(); r.do({ type: 'wild_shape', actorId: 'A', form: 'wolf' }, mid); const hak = res(r, 'wildShape'); r.fresh(); patch(r, 'A', { tempHp: 3 });
    expect(r.try({ type: 'wild_shape', actorId: 'A', form: 'wolf' }, mid)).toMatchObject({ ok: false, error: 'Zaten bu biçimdesin.' });
    expect(r.try({ type: 'wild_shape', actorId: 'A', form: 'rat' }, mid).ok).toBe(false);
    r.do({ type: 'wild_shape', actorId: 'A', form: 'brown-bear' }, mid);
    expect([r.c('A').shape?.form, res(r, 'wildShape'), r.c('A').tempHp, r.c('A').economy.bonus]).toEqual(['brown-bear', hak, 3, true]); same(r);
    r.fresh(); patch(r, 'A', { resources: { ...r.c('A').resources, wildShape: 0 } }); expect(r.try({ type: 'wild_shape', actorId: 'A', form: 'wolf' }, mid).ok).toBe(true); expect(r.try({ type: 'wild_shape', actorId: 'A', form: 'fire-elemental' }, mid).ok).toBe(false);
    r.do({ type: 'wild_shape', actorId: 'A' }, mid); r.fresh(); basla(r); expect(r.c('A').shape).toBeUndefined(); expect(r.try({ type: 'wild_shape', actorId: 'A', form: 'wolf' }, mid).ok).toBe(false); same(r);
    const e = kur(ESKI); e.do({ type: 'wild_shape', actorId: 'A', form: 'wolf' }, mid); const h = res(e, 'wildShape'); e.fresh(); if (h > 0) { e.do({ type: 'wild_shape', actorId: 'A', form: 'brown-bear' }, mid); expect(res(e, 'wildShape')).toBe(h - 1); }
  });
});

/** Yapay zekânın bir turda seçtiği komutlar. */
const turOyna = (r: Run): string[] => {
  const out: string[] = [];
  for (let i = 0; i < 12; i++) { const c = chooseCommand(r.state); if (c.type === 'end_turn') break; out.push(`${c.type}:${(c as { feature?: string }).feature ?? (c as { option?: { label: string } }).option?.label ?? ''}`); r.do(c, mid); }
  return out;
};

describe('Yapay zekâ: Psişik Kirpi (rogue 17)', () => {
  const yay = { weapons: [{ name: 'Shortbow' }, { name: 'Rapier' }] };
  const kur = (v: number, col: number, enemy: Partial<Combatant> = {}) => { const r = isit(arena('rogue', 'psisik-hancerler-kirpi', 17, v, { place: { B: { col, row: 3 }, C: { col: 0, row: 8 } }, sheet: yay as never })); patch(r, 'B', { hp: 40, maxHp: 40, ...enemy }); return r; };
  it('eldeki silah bıçaktan aşağı değilse silahla vurur; hedef silaha dirençliyse bıçağı atar', () => {
    expect(turOyna(kur(YENI, 9)).some((x) => x.includes('ruh-bicaklari'))).toBe(false);
    expect(turOyna(kur(YENI, 9, { immunities: ['piercing', 'slashing', 'bludgeoning'] })).some((x) => x.includes('ruh-bicaklari'))).toBe(true);
  });
  it('uzun savaşta ya da canı azalınca Düşün Sisi ile görünmez olur, bir kez; kısa savaşta saldırır', () => {
    const uzun = kur(YENI, 9, { hp: 400, maxHp: 400 }); expect(turOyna(uzun).some((x) => x.includes('psiyonik-perde'))).toBe(true); expect(uzun.c('A').conditions).toContain('Invisible');
    until(uzun, 'B'); until(uzun, 'A'); expect(turOyna(uzun).some((x) => x.includes('psiyonik-perde'))).toBe(false); same(uzun);
    const yarali = kur(YENI, 9); patch(yarali, 'A', { hp: 20 }); expect(turOyna(yarali).some((x) => x.includes('psiyonik-perde'))).toBe(true);
    expect(turOyna(kur(YENI, 9)).some((x) => x.includes('psiyonik-perde'))).toBe(false);
  });
});

describe('Yapay zekâ: kılıçlı keşiş (monk 11)', () => {
  const kur = (v: number, col: number, silahlar: string[]) => { const r = isit(arena('monk', 'keskinlik-disiplini', 11, v, { place: { B: { col, row: 3 }, C: { col: 0, row: 8 } }, sheet: { weapons: silahlar.map((name) => ({ name })) } as never })); patch(r, 'B', { hp: 300, maxHp: 300 }); return r; };
  const ok = (r: Run) => turOyna(r).filter((x) => x.includes('kensei-silahlari')).length;
  it('düşmana yetişebiliyorken bonus eylemi ok bonusuna gitmez; atılacak ok kalmayınca da gitmez', () => {
    expect(ok(kur(YENI, 8, ['Spear', 'Dagger']))).toBe(0); expect(ok(kur(YENI, 4, ['Spear', 'Dagger']))).toBe(0);
    const r = kur(YENI, 8, ['Shortbow']); const s = turOyna(r); const i = s.findIndex((x) => x.includes('kensei-silahlari')); expect(i < 0 || s.slice(i).some((x) => x.startsWith('attack'))).toBe(true);
    expect([ok(kur(ESKI, 10, ['Spear', 'Shortbow'])), ok(kur(YENI, 10, ['Spear', 'Shortbow']))]).toEqual([1, 0]);
  });
});
