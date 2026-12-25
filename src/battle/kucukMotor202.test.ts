/**
 * Görev KUCUK-MOTOR 3 (kural sürümü 202; DECISIONS.md KUCUK-MOTOR 3): her satır gerçek motorla: etki oluyor, hakkı düşüyor, süresi bitiyor;
 * 201 eski davranış; replay aynı. Paketler depodaki `icerik/` dosyalarından.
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
import { deriveStats, sheetArmorProficient, type CharacterSheet } from '../rules/stats';
import { neighbors, type Offset } from '../rules/hex';
import { sheetModel } from '../screens/sheet/sheetModel';
import { combatantFromSheet } from './create';
import { itemAttackPlus } from './itemEffects';
import { offHandAttackOption } from './weapons';
import { erteleEvents } from './paket/p202';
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
  it('30 ft ve görüş ister; aynı anda tek hedef, yenisi eskisini kaldırır; 201: düğme yok', () => {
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
  it('19–20 kritik yalnız senin lanetlediğin hedefte: Lanetle, Hex, Bestow Curse; 201: her hedefte', () => {
    const krit = (r: Run, id = 'B') => vurus(saldir(r, kilic({ attackBonus: 5 }), id, on9())).critical;
    const yeni = () => isit(arena('warlock', 'kargisci', 14, YENI, { extra: [D('D')], place: { D: { col: 3, row: 4 } }, sheet: { spellNames: ['Hex', 'Bestow Curse'] } as never }));
    expect(krit(yeni())).toBe(false); expect(krit(isit(arena('warlock', 'kargisci', 5, ESKI)))).toBe(true);
    const a = yeni(); lanetle(a); expect([krit(a), krit(a, 'D')]).toEqual([true, false]);
    const h = yeni(); cast(h, 'Hex', { targetId: 'B' }); expect([krit(h), krit(h, 'D')]).toEqual([true, false]);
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
  it('yalnız lanetliyken ölen düşman kalkar; ceset başına bir kez; 201: her ceset', () => {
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

describe('Kargış Bağı: yakın dövüşte CHA, Medium Armor ve Shield yetkinliği (sürümsüz: kâğıt, oluşturucu, savaş)', () => {
  const kagit = (p: Partial<CharacterSheet> = {}): CharacterSheet => { load('kargisci'); return { ...blankCharacter('k').sheet, raceId: 'human', classId: 'warlock', subclassId: 'kargisci', level: 3, baseScores: { str: 10, dex: 12, con: 12, int: 10, wis: 10, cha: 17 }, weapons: [{ name: 'Mace' }, { name: 'Dagger' }, { name: 'Sling' }], ...p } as CharacterSheet; };
  const sec = (s: CharacterSheet, ad: string) => combatantFromSheet(s, { id: 'A', ownerId: 'p1' }).weaponOptions.find((o) => o.label === ad) as AttackOption;
  it('CHA yüksekse bütün yakın dövüş silahlarında (fırlatma dahil) saldırı ve hasar; menzilli silah ve Unarmed Strike eskisi gibi', () => {
    const s = kagit(); const d = deriveStats(s); const cha = d.modifiers.cha; expect(cha).toBeGreaterThan(d.modifiers.dex);
    for (const ad of ['Mace', 'Dagger', 'Dagger (fırlatma)']) expect(sec(s, ad)).toMatchObject({ attackBonus: cha + d.proficiency, abilityMod: cha, ability: 'cha' });
    expect(sec(s, 'Mace').damage).toBe(`1d6+${cha}`);
    expect(sec(s, 'Sling')).toMatchObject({ attackBonus: d.modifiers.dex + d.proficiency, ability: 'dex' }); expect(sec(s, 'Unarmed Strike').ability).toBe('str');
  });
  it('STR ya da DEX daha yüksekse o; 2. seviyede ve başka alt sınıfta yok; yan elde yetenek hasara eklenmez', () => {
    expect(sec(kagit({ baseScores: { str: 18, dex: 12, con: 12, int: 10, wis: 10, cha: 14 } } as never), 'Mace').ability).toBe('str');
    expect(sec(kagit({ level: 2 }), 'Mace').ability).toBe('str');
    const ikiz = kagit({ weapons: [{ name: 'Dagger' }, { name: 'Handaxe' }], offHand: 'Handaxe' } as never); const o = offHandAttackOption(ikiz);
    expect([o?.ability, o?.damage]).toEqual(['cha', '1d6']);
  });
  it('çoklu sınıfta alt sınıf kendi sınıf seviyesiyle; iksirin STR\'si CHA\'yı geçerse aradaki fark eklenir', () => {
    const mc = (w: number) => kagit({ level: 5, classId: 'fighter', subclassId: undefined, classes: [{ classId: 'fighter', level: 5 - w }, { classId: 'warlock', level: w, ...(w >= 3 ? { subclassId: 'kargisci' } : {}) }] } as never);
    expect([sec(mc(3), 'Mace').ability, sec(mc(2), 'Mace').ability]).toEqual(['cha', 'str']);
    const s = kagit(); const c = combatantFromSheet(s, { id: 'A', ownerId: 'p1' }); const mace = sec(s, 'Mace'); const cha = mace.abilityMod as number;
    const iksir = (strFloor: number) => itemAttackPlus({ ...c, effects: [{ id: 'x', name: 'x', sourceId: 'A', strFloor }] as never }, mace, true);
    expect([iksir(12), iksir(27)]).toEqual([0, 8 - cha]);
  });
  it('Medium Armor ve Shield: AC, eğitimsiz zırh cezası yok; kâğıt ve oluşturucu aynı işlevden; 2. seviyede yok', () => {
    const s = kagit({ armorName: 'Scale Mail', shield: true }); expect([sheetArmorProficient(s, 'medium'), sheetArmorProficient(s, 'shield'), sheetArmorProficient(s, 'heavy')]).toEqual([true, true, false]);
    expect([sheetArmorProficient({ ...s, level: 2 }, 'medium'), sheetArmorProficient({ ...s, subclassId: 'paradoks' }, 'shield')]).toEqual([false, false]);
    expect(deriveStats(s).ac).toBe(14 + 1 + 2);
    const m = sheetModel({ id: 'k', name: 'K', sheet: s } as never, 'tr'); const d = deriveStats(s);
    expect([m.ac, m.attacks.find((x) => x.name === 'Mace')?.attack]).toEqual([17, d.modifiers.cha + d.proficiency]);
  });
});

describe('Sonsuz Lanet (warlock 14)', () => {
  const kur = (v = YENI, x = {}) => isit(arena('warlock', 'kargisci', 14, v, { extra: [D('D'), D('E')], place: { D: { col: 3, row: 4 }, E: { col: 2, row: 3 } }, ...x }));
  const hedefSec = (id: string | null, sorulan: string[][] = []): Rng => Object.assign(() => 0.5, { react: (q: { options: { id: string; name: string; choices?: { id: string }[] }[] }) => {
    const o = q.options.find((x) => x.name === 'Sonsuz Lanet'); if (!o) return null; sorulan.push((o.choices ?? []).map((c) => c.id)); return id ? { option: o.id, choice: id } : null; } }) as unknown as Rng;
  const oldur = (r: Run, rng: Rng, kim = 'B') => { patch(r, kim, { hp: 5 }); return saldir(r, kilic(), kim, rng); };
  it('bedelsiz düğme yok; 201: düğme var, aktarım tepkisiz', () => {
    expect(btn(kur(), 'sonsuz-lanet')).toBeUndefined();
    const e = kur(ESKI); expect(btn(e, 'sonsuz-lanet', ':bonus')).toBeTruthy(); e.do(use(e, 'sonsuz-lanet', ':bonus', { targetId: 'B' }), mid); oldur(e, mid); expect([lanetli(e, 'D') || lanetli(e, 'E'), e.c('A').economy.reaction]).toEqual([true, false]);
  });
  it('lanetli ölünce tepkiyle, hak harcamadan, kalan süresiyle seçilen düşmana geçer', () => {
    const r = kur(); lanetle(r); const hak = res(r, 'lanet'); const son = r.c('B').effects?.find((x) => x.id === LANET)?.until as number;
    for (let i = 0; i < 3; i++) { until(r, 'B'); until(r, 'A'); }
    const sor: string[][] = []; oldur(r, hedefSec('E', sor));
    expect([sor, lanetli(r, 'E'), lanetli(r, 'D'), hak - res(r, 'lanet'), r.c('A').economy.reaction]).toEqual([[['D', 'E']], true, false, 0, true]);
    expect(r.c('E').effects?.find((x) => x.id === LANET)?.until).toBe(son); expect(son - r.state.round).toBe(6);
    expect(vurus(saldir(r, kilic({ attackBonus: 5 }), 'E', on9())).critical).toBe(true);
    // Tepki bu tur harcandı: ikinci ölümde sorulmaz.
    const sor2: string[][] = []; r.fresh(); patch(r, 'E', { hp: 5 }); patch(r, 'A', { economy: { ...r.c('A').economy, reaction: true } }); r.do({ type: 'attack', actorId: 'A', targetId: 'E', option: kilic() }, hedefSec('D', sor2)); expect([r.c('E').hp, sor2, lanetli(r, 'D')]).toEqual([0, [], false]);
  });
  it('hayır denirse, 30 ft içinde görünen düşman yoksa ya da ölen lanetsizse geçmez, tepki kalır', () => {
    const h = kur(); lanetle(h); oldur(h, hedefSec(null)); expect([lanetli(h, 'D'), lanetli(h, 'E'), h.c('A').economy.reaction]).toEqual([false, false, false]);
    const u = kur(YENI, { place: { D: { col: 10, row: 3 }, E: { col: 6, row: 3 } } }); lanetle(u); patch(u, 'E', { conditions: ['Invisible'] }); const sor: string[][] = []; oldur(u, hedefSec('D', sor)); expect(sor).toEqual([]);
    const l = kur(); const sor2: string[][] = []; oldur(l, hedefSec('D', sor2)); expect(sor2).toEqual([]);
    const hex = kur(YENI, spellHero(['Hex'])); cast(hex, 'Hex', { targetId: 'B' }); const sor3: string[][] = []; oldur(hex, hedefSec('D', sor3)); expect(sor3).toEqual([]);
  });
  it('başkasının turunda ölünce de geçer; kendisi baygınken geçmez', () => {
    const r = kur(); lanetle(r); patch(r, 'B', { hp: 5, side: 'enemies' }); until(r, 'C', mid);
    const vur = (x: Run, rng: Rng) => { x.fresh('C'); basla(x); return x.do({ type: 'attack', actorId: 'C', targetId: 'B', option: { ...bow, attackBonus: 40 } }, rng); };
    vur(r, hedefSec('D')); expect([lanetli(r, 'D'), r.c('A').economy.reaction]).toEqual([true, true]); same(r);
    const b = kur(); lanetle(b); patch(b, 'B', { hp: 5 }); until(b, 'C', mid); patch(b, 'A', { hp: 0, conditions: ['Unconscious'] }); vur(b, hedefSec('D')); expect(lanetli(b, 'D')).toBe(false);
  });
});

describe('Kader Saptırma (warlock 10)', () => {
  const kur = (v = YENI, extra: Partial<Parameters<typeof kitArena>[0]> = {}) => { const r = isit(arena('warlock', 'paradoks', 10, v, extra)); patch(r, 'A', { hp: 100, maxHp: 100, ac: 15 }); return r; };
  const vur = (r: Run, option = { ...club, damage: '20' }) => vurulur(r, option, tepkili('Kader Saptırma'));
  const isaret = (r: Run) => r.state.map?.zones?.filter((z) => z.spellId === 'pk-ertele').length;
  const bitir = (r: Run) => { r.do({ type: 'end_turn', actorId: 'A' }, mid); };
  it('vuruş o an işlemez, tepki harcanır; hasar kendi sonraki turunun SONUNDA durana gelir, işaret o ana dek kalır', () => {
    const r = kur(); vur(r); expect([r.c('A').hp, r.c('A').economy.reaction, isaret(r)]).toEqual([100, true, 1]); same(r);
    until(r, 'A'); expect([r.c('A').hp, isaret(r)]).toEqual([100, 1]);
    bitir(r); expect([r.c('A').hp, isaret(r), r.c('A').effects?.some((e) => e.ertelenen)]).toEqual([80, 0, false]); same(r);
    until(r, 'A'); bitir(r); expect(r.c('A').hp).toBe(80);
    const e = kur(ESKI); vurulur(e, { ...club, damage: '20' }, tepkili('Kader Saptırma')); until(e, 'A'); bitir(e); expect(e.c('A').hp).toBe(100);
  });
  it('kendi turunda yürüyüp çıkınca boşa gider; yerine geçen (düşman da) vuruşu alır, kendi savunmasıyla', () => {
    const r = kur(); vur(r); until(r, 'A'); patch(r, 'B', { pos: { col: 10, row: 6 } }); r.do({ type: 'move', actorId: 'A', to: { col: 2, row: 3 } }, mid); bitir(r); expect([r.c('A').hp, kayip(r)]).toEqual([100, 0]); same(r);
    const y = kur(); vur(y); until(y, 'A'); const eski = y.c('A').pos; patch(y, 'A', { pos: { col: 1, row: 1 } }); patch(y, 'B', { pos: eski, resistances: ['bludgeoning'] }); bitir(y); expect([y.c('A').hp, kayip(y)]).toEqual([100, 10]); same(y);
  });
  it('sahibin direnci bir kez işler; uçarak aynı altıgenin üstüne çıkan etkilenmez; tepki yoksa hasar hemen', () => {
    const d = kur(); patch(d, 'A', { resistances: ['bludgeoning'] }); vur(d); until(d, 'A'); bitir(d); expect(d.c('A').hp).toBe(90);
    const u = kur(); vur(u); until(u, 'A'); patch(u, 'A', { fly: 60, altitudeFt: 20 } as never); bitir(u); expect(u.c('A').hp).toBe(100);
    const t = kur(); vur(t); vur(t); expect(t.c('A').hp).toBe(80);
  });
  it('kendi turunda ertelenen vuruş o turun değil sonraki turunun sonunda gelir; iki bekleyen vuruş birbirini silmez', () => {
    const r = kur(); vur(r); until(r, 'A');
    // Kendi turunda ikinci vuruş (Hazırla/fırsat saldırısı yerine doğrudan motor işlevi).
    const me = r.c('A'); const evs = erteleEvents(r.state, me, { attacker: r.c('B'), damage: 7, damageType: 'bludgeoning' }, 'Kader Saptırma'); r.state = replay([{ type: 'battle_started', state: r.state } as BattleEvent, ...evs]); basla(r);
    expect(isaret(r)).toBe(2); bitir(r); expect([r.c('A').hp, isaret(r)]).toEqual([80, 1]);
    until(r, 'A'); expect(r.c('A').hp).toBe(80); bitir(r); expect([r.c('A').hp, isaret(r)]).toEqual([73, 0]); same(r);
  });
  it('turu atlanan (Command) sahibe de o turun sonunda gelir', () => {
    const r = kur(); vur(r); patch(r, 'A', { effects: [...(r.c('A').effects ?? []), { id: 'spells:command', name: 'Command', sourceId: 'B', command: 'halt', until: r.state.round + 1 }] as never });
    r.gm({ type: 'end_turn', actorId: 'B' }, mid); for (let i = 0; i < 4 && r.c('A').hp === 100; i++) { const now = r.state.order[r.state.turnIndex] as string; if (r.c(now).ownerId === 'p1') r.do({ type: 'end_turn', actorId: now }, mid); else r.gm({ type: 'end_turn', actorId: now }, mid); }
    expect([r.c('A').hp, isaret(r)]).toEqual([80, 0]); same(r);
  });
  it('yapay zekâ turunu bitirmeden o altıgenden güvenle çıkar; fırsat saldırısı yiyecekse ya da hareketi yoksa kalır', () => {
    const oyna = (r: Run) => { until(r, 'A'); const eski = r.c('A').pos; const s = turOyna(r); return { cikti: JSON.stringify(eski) !== JSON.stringify(r.c('A').pos), s }; };
    const uzak = kur(YENI, { place: { B: { col: 9, row: 3 } } }); vur(uzak, { ...bow, damage: '20', attackBonus: 40 }); const u = oyna(uzak); expect(u.cikti).toBe(true); bitir(uzak); expect(uzak.c('A').hp).toBe(100); same(uzak);
    const bagli = kur(YENI, { place: { B: { col: 9, row: 3 } } }); vur(bagli, { ...bow, damage: '20', attackBonus: 40 }); patch(bagli, 'A', { conditions: ['Restrained'] }); expect(oyna(bagli).cikti).toBe(false); bitir(bagli); expect(bagli.c('A').hp).toBe(80);
    // Tek düşmanın yanında: onun erişiminden çıkmayan komşu altıgene kayar, fırsat saldırısı yok.
    const yan = kur(); vur(yan); const y = oyna(yan); expect(y.cikti).toBe(true); expect(yan.events.some((e) => e.type === 'attack_resolved' && e.opportunity)).toBe(false); bitir(yan); expect(yan.c('A').hp).toBe(100);
    // Çevresi düşmanla dolu, tek boşluk erişimlerinin dışında: çıkmak fırsat saldırısı yedirir, kalır.
    const p = { col: 3, row: 3 }; const n = neighbors(p, { cols: 15, rows: 7 }); const kusatma = kur(YENI, { place: { A: p, B: n[0] as Offset, ...Object.fromEntries(n.slice(1, 5).map((h, i) => [`K${i}`, h])) }, extra: n.slice(1, 5).map((_h, i) => D(`K${i}`, { hp: 300, maxHp: 300, weaponOptions: [club] })) });
    vur(kusatma); expect(oyna(kusatma).cikti).toBe(false);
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
  it('bağışık olana zar atılmaz; Legendary Resistance kurtarır ve harcanır; Şimşek bağışığı, öfkesiz ve başka harita etkilenmez; 201 yok', () => {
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
