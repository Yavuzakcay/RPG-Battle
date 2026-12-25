/**
 * Görev KUCUK-MOTOR 1 (kural sürümü 198; DECISIONS.md KUCUK-MOTOR 1): her satır gerçek motorla: etki oluyor, hakkı düşüyor, süresi bitiyor;
 * 197 eski davranış; replay aynı. Paketler depodaki `icerik/` dosyalarından.
 */
import { afterEach, describe, expect, it } from 'vitest';
import bard from '../../icerik/ek-bard.json';
import cleric from '../../icerik/ek-cleric.json';
import ranger from '../../icerik/ek-ranger.json';
import warlock from '../../icerik/ek-warlock.json';
import wizard from '../../icerik/ek-wizard.json';
import { validatePack } from '../content/schema';
import { applyPackSubclasses } from '../content/paket';
import { classData } from '../data';
import { KUCUK_MOTOR_VERSION } from './altSinifVeriSurum';
import { GM, mk } from './fixtures';
import { high, kitArena, kitHero, low, mid } from './k54bKit';
import { execute } from './commands';
import { replay, speedHexes } from './reduce';
import type { Rng } from '../rules/dice';
import type { AttackOption, BattleEvent, Combatant } from './types';

const PACKS = [bard, cleric, ranger, warlock, wizard];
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
const YENI = KUCUK_MOTOR_VERSION;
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

describe('Tepkiyle gerçek dezavantaj (kesin ıska yerine)', () => {
  const HEPSI: [string, string, number, string][] = [['cleric', 'aydin-alani', 3, 'Kör Eden'], ['ranger', 'izci', 15, 'Karanlık Geçiş'], ['warlock', 'muhterem', 6, 'Psişik Kalkan']];
  for (const [cls, sub, lv, ad] of HEPSI) it(`${ad}: iki d20'nin küçüğü; iki zar da tutarsa isabet; reddedince tepki kalır; 197'de kesin ıska`, () => {
    const dene = (v: number, zar: number[], evet: string | null) => {
      const r = arena(cls, sub, lv, v); patch(r, 'A', { hp: 90, maxHp: 90, ac: 15 });
      const e = vurB(r, 'A', zarla(zar, evet));
      return { hit: e.hit, mode: e.mode, d20: e.d20, neden: e.reasons.some((x) => x.includes(ad)), tepki: !!r.c('A').economy.reaction };
    };
    expect(dene(YENI, [18, 3], ad)).toEqual({ hit: false, mode: 'disadvantage', d20: [18, 3], neden: true, tepki: true });
    expect(dene(YENI, [18, 17], ad)).toEqual({ hit: true, mode: 'disadvantage', d20: [18, 17], neden: true, tepki: true });
    expect(dene(YENI, [18, 3], null)).toEqual({ hit: true, mode: 'normal', d20: [18], neden: false, tepki: false });
    expect(dene(ESKI, [18, 17], ad)).toMatchObject({ hit: false, mode: 'normal', tepki: true });
  });
  it('avantajı götürür (tek zar), dezavantajlı saldırıda sorulmaz, tepki yoksa sorulmaz', () => {
    const r = arena('cleric', 'aydin-alani', 3, YENI); patch(r, 'A', { hp: 90, maxHp: 90, ac: 15, conditions: ['Prone'] });
    expect(vurB(r, 'A', zarla([18, 3], 'Kör Eden')).d20).toEqual([18]);
    const d = arena('cleric', 'aydin-alani', 3, YENI); patch(d, 'A', { hp: 90, maxHp: 90, ac: 15 }); patch(d, 'B', { conditions: ['Poisoned'] });
    const sorulan: string[] = [];
    vurB(d, 'A', zarla([18, 3], 'Kör Eden', 0.5, sorulan));
    expect([sorulan, !!d.c('A').economy.reaction]).toEqual([[], false]);
    const t = arena('cleric', 'aydin-alani', 3, YENI); patch(t, 'A', { hp: 90, maxHp: 90, ac: 15 });
    vurB(t, 'A', zarla([18, 3], 'Kör Eden')); expect(vurB(t, 'A', zarla([18, 3], 'Kör Eden')).hit, 'ikinci saldırı').toBe(true);
  });
  it('Koruyucu Hale: 30 ft içindeki dosta; uzakta, 5. seviyede ve Kör Eden Parıltı ile dosta yok; kendine tek soru', () => {
    const dene = (lv: number, C: { col: number; row: number }, zar = [18, 3]) => {
      const r = arena('cleric', 'aydin-alani', lv, YENI, { place: { A: { col: 0, row: 3 }, B: { col: C.col + 1, row: C.row }, C } }); patch(r, 'C', { ac: 15 });
      const e = vurB(r, 'C', zarla(zar, 'Koruyucu Hale'));
      return [e.hit, !!r.c('A').economy.reaction];
    };
    expect(dene(6, { col: 5, row: 3 })).toEqual([false, true]);
    expect(dene(6, { col: 5, row: 3 }, [18, 17])).toEqual([true, true]);
    expect(dene(6, { col: 8, row: 3 })).toEqual([true, false]);
    expect(dene(5, { col: 5, row: 3 })).toEqual([true, false]);
    const r = arena('cleric', 'aydin-alani', 6, YENI); patch(r, 'A', { hp: 90, maxHp: 90, ac: 15 });
    const sorulan: string[] = []; vurB(r, 'A', zarla([18, 3], null, 0.5, sorulan));
    expect(sorulan).toEqual(['Kör Eden Parıltı']);
  });
  it('canavar saldırısı, fırsat saldırısı ve büyü saldırısı da dezavantajlı', () => {
    const m = arena('cleric', 'aydin-alani', 3, YENI); patch(m, 'A', { hp: 90, maxHp: 90, ac: 15 });
    patch(m, 'B', { weaponOptions: [], attacks: [{ name: 'Pençe', bonus: 5, damage: '10 slashing', damageDice: '10', damageType: 'slashing', repeat: 1, ranged: false, reachFt: 5 }] as never });
    sira(m, 'B'); m.fresh('B'); m.events = [{ type: 'battle_started', state: m.state } as BattleEvent];
    const e = m.gm({ type: 'monster_attack', actorId: 'B', targetId: 'A', attackIndex: 0 } as never, zarla([18, 3], 'Kör Eden')); same(m);
    expect(e.find((x) => x.type === 'attack_resolved')).toMatchObject({ hit: false, mode: 'disadvantage' });
    const f = arena('cleric', 'aydin-alani', 3, YENI); patch(f, 'A', { hp: 90, maxHp: 90, ac: 15 }); patch(f, 'B', { weaponOptions: [], attacks: [{ name: 'Pençe', bonus: 5, damage: '10 slashing', damageDice: '10', damageType: 'slashing', repeat: 1, ranged: false, reachFt: 5 }] as never });
    const k = f.do({ type: 'move', actorId: 'A', to: { col: 0, row: 3 } }, zarla([18, 3], '')); same(f);
    expect(k.find((x) => x.type === 'attack_resolved')).toMatchObject({ hit: false, mode: 'disadvantage', opportunity: true });
    const b = arena('cleric', 'aydin-alani', 3, YENI, { extra: [{ ...kitHero({ cls: 'sorcerer', sub: 'alevbaz', level: 11, sheet: { spellNames: ['Eldritch Blast'] } as never }, 'D'), side: 'enemies' } as Combatant] });
    patch(b, 'A', { hp: 90, maxHp: 90, ac: 15 }); patch(b, 'D', { pos: { col: 9, row: 3 } }); sira(b, 'D'); b.events = [{ type: 'battle_started', state: b.state } as BattleEvent];
    const s = b.gm({ type: 'cast_spell', actorId: 'D', spellName: 'Eldritch Blast', targetId: 'A' }, zarla([18, 3, 18, 5, 18], 'Kör Eden')); same(b);
    expect(s.flatMap((x) => (x.type === 'attack_resolved' ? [x.mode] : [])), 'yalnız ilk ışın').toEqual(['disadvantage', 'normal', 'normal']);
  });
  it('Psişik Kalkan: ıskalatınca sonraki saldırı (silah, büyü) avantajlı ve bir kez; isabette yok; 197\'de yok', () => {
    const dene = (v: number, zar: number[], spell?: string) => {
      const r = arena('warlock', 'muhterem', 6, v, spellHero(['Eldritch Blast'])); patch(r, 'A', { hp: 90, maxHp: 90, ac: 15 });
      vurB(r, 'A', zarla(zar, 'Psişik'));
      sira(r, 'A'); r.fresh(); r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
      const kip = (evs: BattleEvent[]) => evs.flatMap((e) => (e.type === 'attack_resolved' && e.actorId === 'A' ? [e.mode] : []));
      if (spell) return kip(cast(r, spell, { targetId: 'B' }));
      return [...kip(saldir(r, kilic())), ...kip(saldir(r, kilic()))];
    };
    expect(dene(YENI, [18, 3])).toEqual(['advantage', 'normal']);
    expect(dene(YENI, [18, 17])).toEqual(['normal', 'normal']);
    expect(dene(ESKI, [18, 3])).toEqual(['normal', 'normal']);
    // Eldritch Blast bitişikte dezavantajlı: ilk ışında avantaj onu götürür, ikincide kalmaz.
    expect(dene(YENI, [18, 3], 'Eldritch Blast')).toEqual(['normal', 'disadvantage']);
  });
});

describe('Büyü saldırısı isabeti, tek mühür', () => {
  const muhur = (r: Run) => (r.c('B').effects ?? []).filter((e) => e.ongoing).length;
  const P = (v: number, names: string[]) => arena('warlock', 'paradoks', 6, v, { ...spellHero(names), enemy: { hp: 300, maxHp: 300, ac: 5, weaponOptions: [club] } });
  it('Gecikmeli Darbe: silah + büyüyle tek mühür, bir patlama, sonra yarım hız; 197\'de iki patlama', () => {
    const dene = (v: number) => {
      const r = P(v, ['Eldritch Blast']);
      saldir(r, kilic()); r.fresh(); r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
      cast(r, 'Eldritch Blast', { targetId: 'B' }); same(r);
      const once = kayip(r); const tam = hiz(r, 'A'); const n = muhur(r);
      until(r, 'B'); const sonuc = [n, kayip(r) - once, hiz(r, 'B') / tam];
      until(r, 'A'); return [...sonuc, muhur(r), hiz(r, 'B') / tam];
    };
    const y = dene(YENI);
    expect(y.slice(0, 2)).toEqual([1, 6]); expect(y[2]).toBeCloseTo(0.5, 1); expect(y.slice(3)).toEqual([0, 1]);
    expect(dene(ESKI).slice(0, 2)).toEqual([2, 12]);
  });
  it('iki Paradoks aynı hedefe: yine tek mühür', () => {
    const r = P(YENI, []);
    const D = kitHero({ cls: 'warlock', sub: 'paradoks', level: 6 }, 'D');
    r.state = { ...r.state, order: [...r.state.order, 'D'], combatants: { ...r.state.combatants, D: { ...D, paket: r.c('A').paket, pos: { col: 5, row: 3 } } as Combatant } };
    saldir(r, kilic()); sira(r, 'D');
    r.do({ type: 'attack', actorId: 'D', targetId: 'B', option: kilic() }); same(r);
    expect(muhur(r)).toBe(1);
  });
  it('başka sınıfın büyüsü (Fire Bolt) de mühürler; ıskada yok; 197\'de yok', () => {
    const dene = (v: number, rng: Rng = mid) => { const r = P(v, ['Fire Bolt']); cast(r, 'Fire Bolt', { targetId: 'B' }, rng); same(r); return muhur(r); };
    expect([dene(YENI), dene(YENI, low), dene(ESKI)]).toEqual([1, 0, 0]);
  });
  it('Vampiric Touch\'ın yinelenen vuruşu da mühürler; 197\'de yok', () => {
    const dene = (v: number) => {
      const r = P(v, ['Vampiric Touch']); patch(r, 'A', { spellSlots: [0, 0, 2] });
      cast(r, 'Vampiric Touch', { targetId: 'B', slotLevel: 3 });
      until(r, 'B'); until(r, 'A'); expect(muhur(r)).toBe(0); r.fresh(); r.events = [{ type: 'battle_started', state: r.state } as BattleEvent];
      r.do({ type: 'spell_followup', actorId: 'A', targetId: 'B' }); same(r);
      return muhur(r);
    };
    expect([dene(YENI), dene(ESKI)]).toEqual([1, 0]);
  });
  it('Hazırla ile düşmanın kendi turunda vurulan: o tur patlamaz ve yavaşlamaz, SONRAKİ turunda patlar', () => {
    const r = arena('warlock', 'paradoks', 6, YENI, { ...spellHero(['Eldritch Blast']), place: { B: { col: 12, row: 3 } }, enemy: { hp: 300, maxHp: 300, ac: 5, weaponOptions: [club] } });
    r.do({ type: 'ready', actorId: 'A', trigger: 'yakina-gelir', response: { kind: 'spell', spellName: 'Eldritch Blast' } } as never); same(r);
    until(r, 'B'); r.fresh('B'); const tam = hiz(r, 'B');
    r.gm({ type: 'move', actorId: 'B', to: { col: 8, row: 3 } }, () => 0.7); same(r);
    expect([muhur(r), hiz(r, 'B')]).toEqual([1, tam]);
    const once = kayip(r);
    until(r, 'A'); expect([muhur(r), kayip(r)]).toEqual([1, once]);
    until(r, 'B'); expect([kayip(r) - once > 0, hiz(r, 'B') < tam]).toEqual([true, true]);
    until(r, 'A'); expect(muhur(r)).toBe(0);
  });
  it('Korku Kılığı: Fire Bolt isabetinde de; silahla ortak turda bir; 197\'de Fire Bolt\'ta yok', () => {
    const dene = (v: number) => {
      const r = arena('warlock', 'gulyabani', 5, v, spellHero(['Fire Bolt'])); r.do(use(r, 'dehset-sureti', 'bonus'));
      const n = (evs: BattleEvent[]) => evs.filter((e) => e.type === 'save_resolved').length;
      const a = n(cast(r, 'Fire Bolt', { targetId: 'B' })); r.fresh();
      return [a, n(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: kilic() })), (r.c('B').effects ?? []).filter((e) => e.grants?.includes('Frightened')).length];
    };
    expect(dene(YENI)).toEqual([1, 0, 1]);
    expect(dene(ESKI)).toEqual([0, 1, 1]);
  });
});

describe('Gerçek Charmed', () => {
  const vurabilir = (r: Run, id: string) => { sira(r, 'B'); r.fresh('B'); return execute(r.state, { type: 'attack', actorId: 'B', targetId: id, option: club }, GM, mid).ok; };
  it('Gölge İrfanı: büyülenen Bard\'a saldıramaz, dostuna saldırır; 3 tur sonra biter; 197\'de saldırırdı', () => {
    const dene = (v: number) => { const r = arena('bard', 'islik-koleji', 14, v, { place: { C: { col: 5, row: 3 } } }); r.do(use(r, 'golge-irfani', 'eylem', { targetId: 'B' })); same(r); return r; };
    const r = dene(YENI);
    expect([vurabilir(r, 'A'), vurabilir(r, 'C')]).toEqual([false, true]);
    r.state = { ...r.state, round: r.state.round + 3 }; until(r, 'A');
    expect(vurabilir(r, 'A')).toBe(true);
    expect(vurabilir(dene(ESKI), 'A')).toBe(true);
  });
  it('Peri Cazibesi: iki düğme, aynı hak; Büyüle Charmed, Korkut Frightened; bir tur; kurtulanda yok; 197\'de tek düğme', () => {
    const dur = (r: Run, d: string) => (r.c('B').effects ?? []).some((e) => e.grants?.includes(d));
    const A = (v: number) => arena('warlock', 'ruhsar', 3, v, { place: { C: { col: 0, row: 8 } } });
    const adlar = (r: Run) => (r.c('A').features ?? []).filter((f) => f.key.includes('/peri-cazibesi')).map((f) => f.name);
    expect(adlar(A(YENI))).toEqual(['Peri Cazibesi: Korkut', 'Peri Cazibesi: Büyüle']);
    expect(adlar(A(ESKI))).toEqual(['Peri Cazibesi']);
    const r = A(YENI); const hak = res(r, 'peri');
    r.do(use(r, 'peri-cazibesi', ':buyule')); same(r);
    expect([dur(r, 'Charmed'), dur(r, 'Frightened'), res(r, 'peri'), vurabilir(r, 'A')]).toEqual([true, false, hak - 1, false]);
    sira(r, 'A'); until(r, 'B'); until(r, 'A'); expect(vurabilir(r, 'A')).toBe(true);
    const k = A(YENI); k.do(use(k, 'peri-cazibesi', ':eylem')); same(k);
    expect([dur(k, 'Charmed'), dur(k, 'Frightened'), res(k, 'peri')]).toEqual([false, true, hak - 1]);
    const s = A(YENI); s.do(use(s, 'peri-cazibesi', ':buyule'), high); expect(dur(s, 'Charmed')).toBe(false);
    const b = A(YENI); patch(b, 'A', { resources: { ...b.c('A').resources, [Object.keys(b.c('A').resources).find((x) => x.endsWith('-peri')) as string]: 0 } });
    expect([b.try(use(b, 'peri-cazibesi', ':buyule')).ok, b.try(use(b, 'peri-cazibesi', ':eylem')).ok]).toEqual([false, false]);
  });
});

describe('Warlock ve Wizard kalanları', () => {
  it('Küllerinden Doğuş: savaşta bir kez (Şifa Pınarı kalsa da); körlük hedefin sonraki turunun sonuna dek; 197\'de ikinci kez de', () => {
    const kor = (r: Run) => (r.c('B').effects ?? []).some((e) => e.grants?.includes('Blinded'));
    const dene = (v: number) => {
      const r = isit(arena('warlock', 'melek', 14, v));
      patch(r, 'A', { hp: 5, maxHp: 80 }); vurB(r, 'A', tepkili(null), club);
      const ilk = r.c('A').hp; const pinar = res(r, 'pinar');
      isit(r); patch(r, 'A', { hp: 5, maxHp: 80 }); vurB(r, 'A', tepkili(null), club);
      return { r, sonuc: [ilk, r.c('A').hp, pinar > 0, res(r, 'pinar') === pinar] };
    };
    expect(dene(YENI).sonuc).toEqual([40, 0, true, true]);
    expect(dene(ESKI).sonuc).toEqual([40, 40, true, false]);
    // B'nin kendi turunda patladı: o tur sayılmaz, sonraki turunun sonuna dek.
    const r = isit(arena('warlock', 'melek', 14, YENI)); patch(r, 'A', { hp: 5, maxHp: 80 }); vurB(r, 'A', tepkili(null), club);
    expect(kor(r)).toBe(true); until(r, 'A'); expect(kor(r)).toBe(true); until(r, 'B'); expect(kor(r)).toBe(true); until(r, 'A'); expect(kor(r)).toBe(false);
    // Sıra C'deyken patladı (B henüz oynamadı): B'nin ilk turunun sonunda biter.
    const d = isit(arena('warlock', 'melek', 14, YENI, { extra: [mk('D', { side: 'enemies', hp: 300, maxHp: 300, monsterId: 'bandit', weaponOptions: [club] })] }));
    patch(d, 'D', { pos: { col: 2, row: 3 } }); patch(d, 'A', { hp: 5, maxHp: 80 }); d.state = { ...d.state, order: ['A', 'D', 'B', 'C'] }; sira(d, 'D'); d.fresh('D'); d.events = [{ type: 'battle_started', state: d.state } as BattleEvent];
    d.gm({ type: 'attack', actorId: 'D', targetId: 'A', option: club }, tepkili(null)); same(d);
    until(d, 'B'); expect(kor(d)).toBe(true); until(d, 'C'); expect(kor(d)).toBe(false);
  });
  it('Kara Sayıklama: tur sonunda tek WIS zarı üç durumu birden bitirir; tutmazsa üçü sürer; 197\'de üç zar', () => {
    const DUR = ['Restrained', 'Blinded', 'Frightened'];
    const dene = (v: number, rng: Rng) => {
      const r = arena('warlock', 'ruhsar', 14, v, { place: { C: { col: 0, row: 8 } } });
      r.do(use(r, 'karanlik-hezeyan', 'eylem', { to: { col: 4, row: 3 } })); same(r);
      const basta = DUR.filter((d) => r.c('B').conditions.includes(d)).length;
      until(r, 'B'); const n = r.events.length; until(r, 'A', rng); same(r);
      return [basta, r.events.slice(n).filter((e) => e.type === 'effect_tick' && e.save).length, DUR.filter((d) => r.c('B').conditions.includes(d)).length];
    };
    expect(dene(YENI, high)).toEqual([3, 1, 0]);
    expect(dene(YENI, low)).toEqual([3, 1, 3]);
    expect(dene(ESKI, high)).toEqual([3, 3, 0]);
  });
  it('Vakit Kaydırma: düşmanın tutan saldırısı yeniden atılır, yeni zar geçerli (kritik dahil); reddedince ve 30 ft dışında yok; 197\'de kesin ıska', () => {
    const dene = (v: number, zar: number[], evet: string | null = 'Vakit', uzakta = false) => {
      const r = isit(arena('wizard', 'zamanalti-ogretisi', 5, v, { place: { C: { col: 5, row: 3 }, ...(uzakta ? { A: { col: 14, row: 3 } } : {}) } })); patch(r, 'C', { ac: 15 });
      const e = vurB(r, 'C', zarla(zar, evet));
      return [e.hit, e.critical, !!r.c('A').economy.reaction];
    };
    expect(dene(YENI, [15, 3])).toEqual([false, false, true]);
    expect(dene(YENI, [15, 14])).toEqual([true, false, true]);
    expect(dene(YENI, [20, 3])).toEqual([false, false, true]);
    expect(dene(YENI, [15, 20])).toEqual([true, true, true]);
    expect(dene(YENI, [15, 3], null)).toEqual([true, false, false]);
    expect(dene(YENI, [15, 3], 'Vakit', true)).toEqual([true, false, false]);
    expect(dene(ESKI, [15, 14])).toEqual([false, false, true]);
  });
  it('Vakit Kaydırma: düşmanın tutan kurtarması yeniden atılır', () => {
    const dene = (zar: number[]) => {
      const r = isit(arena('wizard', 'zamanalti-ogretisi', 5, YENI, { ...spellHero(['Hold Person']), enemy: { hp: 300, maxHp: 300, creatureType: 'humanoid', saves: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 } } }));
      const s = cast(r, 'Hold Person', { targetId: 'B', slotLevel: 2 }, zarla(zar, 'Vakit')).find((e) => e.type === 'save_resolved'); same(r);
      return [(s as { success: boolean }).success, !!r.c('A').economy.reaction];
    };
    expect(dene([18, 3])).toEqual([false, true]);
    expect(dene([18, 17])).toEqual([true, true]);
  });
  it('Anka Kıyameti bugünkü gibi: 0 HP\'de infilak ve hemen yarı can, savaşta bir kez; kart da bunu söylüyor', () => {
    const r = isit(arena('wizard', 'anka-ogretisi', 14, YENI)); patch(r, 'A', { hp: 5, maxHp: 80 });
    vurB(r, 'A', tepkili(null), club); expect([r.c('A').hp, kayip(r) > 0]).toEqual([40, true]);
    patch(r, 'A', { hp: 5, maxHp: 80 }); vurB(r, 'A', tepkili(null), club); expect(r.c('A').hp).toBe(0);
    const k = (wizard.subclasses as unknown as { id: string; features: { id: string; description: { tr: string; en: string } }[] }[]).find((s) => s.id === 'anka-ogretisi')?.features.find((f) => f.id === 'anka-kiyameti')?.description;
    expect(k?.tr).toContain('hemen %50 canla'); expect(k?.en).toContain('at once');
  });
});
