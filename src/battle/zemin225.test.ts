/**
 * Görev ZEMIN-SRD (kural sürümü 225): zemin ve hava kurallarının SRD 5.2.1 uyumu (1–7. maddeler) ve ırk yurdu (8. madde; ırk başına bir
 * satır). 224 ve altında eski davranış.
 */
import { describe, expect, it } from 'vitest';
import { getMonster, races } from '../data';
import type { Rng } from '../rules/dice';
import type { Offset } from '../rules/hex';
import type { CharacterSheet } from '../rules/stats';
import { blankCharacter } from '../rules/builder';
import { chooseCommand } from './ai';
import { yurtMetni, yurtOf } from './biyom';
import { execute } from './commands';
import { combatantFromMonster, combatantFromSheet, startBattle } from './create';
import { GM, P1, mk } from './fixtures';
import { highlandsRoundEvents } from './highlands';
import { lavIsisizi } from './lavCore';
import { enterHexEvents, isBog, siddetliRuzgar, turnEndMapEvents, turnStartMapEvents } from './maprules';
import { moveCostFn, terrainAt } from './movement';
import { checkReach } from './range';
import { applyEvents } from './reduce';
import { ruzgarRoundEvents, ruzgarTurSonu } from './ruzgar225';
import { soyTurnStartEvents } from './soyEtki';
import { executeSearch, passivePerception } from './stealth';
import { surfaceEvent } from './surfaces';
import { weatherOf } from './wilds';
import { zoneTurnEvents } from './zones';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';

const o = (col: number, row = 3): Offset => ({ col, row });
const lo: Rng = () => 0.01, hi: Rng = () => 0.99;
const LOW = { str: -10, dex: -10, con: -10, int: -10, wis: -10, cha: -10 };
const bow: AttackOption = { label: 'Yay', attackBonus: 5, damage: '1d6', damageType: 'piercing', ranged: true, spell: false, tag: 'x', range: [150, 600] };
const C = (s: BattleState, id = 'A') => s.combatants[id] as Combatant;
const yer = (ch: string) => Array.from({ length: 9 }, () => ch.repeat(17));

interface Op { v?: number; harita?: string; tiles?: string[]; a?: Combatant; as?: Partial<Combatant>; bs?: Partial<Combatant>; b?: Offset; hava?: string; param?: Record<string, Record<string, number | string>>; kural?: Record<string, boolean> }
function sahne(op: Op = {}): BattleState {
  const v = op.v ?? 225;
  const parts = [{ ...(op.a ?? mk('A', { ownerId: 'p1', hp: 60, maxHp: 60 })), ownerId: 'p1', ...op.as }, mk('B', { side: 'enemies', hp: 60, maxHp: 60, ...op.bs })];
  const st = startBattle('z', 'dag', parts, () => 0.5, { kuralSurumu: v, map: { id: op.harita ?? 'buzul-acik', ...(op.hava ? { weather: op.hava } : {}),
    ...(op.param ? { ruleParams: op.param } : {}), ...(op.kural ? { ruleToggles: op.kural } : {}) } } as never).state;
  const map = { ...(st.map as NonNullable<BattleState['map']>), tiles: op.tiles ?? yer('.'), objects: [], zones: [], heights: undefined, ramps: undefined, dikey: undefined } as NonNullable<BattleState['map']>;
  return { ...st, status: 'active', round: 1, order: ['A', 'B'], turnIndex: 0, map,
    combatants: { A: { ...C(st), pos: o(5), movementUsed: 0 }, B: { ...C(st, 'B'), pos: op.b ?? o(12) } } } as BattleState;
}
const kagit = (raceId: string, lineageId?: string, patch: Partial<CharacterSheet> = {}): Combatant =>
  combatantFromSheet({ ...blankCharacter('z225').sheet, name: 'Y', raceId, lineageId, armorName: 'Chain Mail', ...patch } as CharacterSheet, { id: 'A', ownerId: 'p1' });
const maliyet = (s: BattleState, to = o(6)) => moveCostFn(s, C(s))(to, o(5));
const etki = (evs: BattleEvent[], rule: string) => evs.filter((e): e is Extract<BattleEvent, { type: 'map_effect' }> => e.type === 'map_effect' && e.rule === rule);

describe('ZEMIN-SRD 1: buz', () => {
  const buz = (x: Partial<Op> = {}) => sahne({ tiles: yer('i'), as: { saves: LOW }, ...x });
  it('zorlu arazi; 224\'te normal zemin; Ice Walk yavaşlatmaz', () => {
    expect([maliyet(buz()), maliyet(buz({ v: 224 }))]).toEqual([2, 1]);
    expect(maliyet(buz({ as: { effects: [{ id: 'x', name: 'x', sourceId: 'A', iceWalker: true }] } }))).toBe(1);
  });
  it('turda yalnız ilk girişte zar; başarısızlık yalnız Prone, kalan hareket yanmaz', () => {
    const s = buz();
    const r1 = enterHexEvents(s, C(s), o(6), lo);
    expect(r1.stop).toBe(true);
    const e = etki(r1.events, 'ice')[0]!;
    expect([e.addCondition, e.stopMovement]).toEqual(['Prone', undefined]);
    const s2 = applyEvents(s, enterHexEvents(s, C(s), o(6), hi).events);
    const kalkik = { ...s2, combatants: { ...s2.combatants, A: { ...C(s2), conditions: [], saves: LOW } } };
    expect(etki(enterHexEvents(kalkik, C(kalkik), o(7), lo).events, 'ice')).toEqual([]);
    const sonra = { ...kalkik, round: 2 };
    expect(etki(enterHexEvents(sonra, C(sonra), o(7), lo).events, 'ice')).toHaveLength(1);
  });
  it('yürüyüş düştüğü altıgende biter, kalan hareketiyle kalkabilir (224: hareket biter)', () => {
    const git = (v: number) => {
      const s = buz({ v });
      const r = execute(s, { type: 'move', actorId: 'A', to: o(7) }, P1, lo);
      if (!r.ok) throw new Error(r.error);
      return { s: r.state, kalk: execute(r.state, { type: 'stand_up', actorId: 'A' }, P1, lo).ok };
    };
    const yeni = git(225), eski = git(224);
    expect([C(yeni.s).pos?.col, C(yeni.s).conditions.includes('Prone'), yeni.kalk]).toEqual([6, true, true]);
    expect(eski.kalk).toBe(false);
  });
  it('turuna buzda başlayan atar; yerde olan ve kaymayan atmaz; 224\'te tur başı yok', () => {
    const n = (s: BattleState) => etki(turnStartMapEvents(s, C(s), lo), 'ice').length;
    expect([n(buz()), n(buz({ v: 224 })), n(buz({ as: { saves: LOW, conditions: ['Prone'] } })),
      n(buz({ as: { effects: [{ id: 'x', name: 'x', sourceId: 'A', iceWalker: true }] } })), n(buz({ as: { fly: 30 } }))]).toEqual([1, 0, 0, 0, 0]);
  });
  it('buz yüzeyi turuna orada başlayanı da kaydırır', () => {
    const y = (v: number) => { const s0 = sahne({ v, as: { saves: LOW } }); const s = applyEvents(s0, [surfaceEvent(s0, 'ice', [o(5), o(6)], 'B', 'enemies')]); return zoneTurnEvents(s, 'A', 'start', lo).length > 0; };
    expect([y(225), y(224)]).toEqual([true, false]);
  });
  it('beyaz ejderha ve Kutup binekleri kaymaz, yavaşlamaz', () => {
    for (const id of ['adult-white-dragon', 'polar-horse']) {
      const s = buz({ a: { ...combatantFromMonster(getMonster(id), { id: 'A', kuralSurumu: 225 }), fly: 0, side: 'party' } as Combatant, as: { fly: 0 } });
      expect([id, etki(turnStartMapEvents(s, C(s), lo), 'ice').length, maliyet(s)]).toEqual([id, 0, 1]);
    }
  });
});

describe('ZEMIN-SRD 2–3: kum ve kar', () => {
  it('kum tepesi ve derin kum zorlu, düz kum normal; derin kum siper vermez; 224\'te tepe normal', () => {
    const m = (ch: string, v = 225) => maliyet(sahne({ harita: 'col-vaha', tiles: yer(ch), v }));
    expect([m('d'), m('D'), m('.'), m('q'), m('d', 224)]).toEqual([2, 2, 1, 2, 1]);
    const s = sahne({ harita: 'col-vaha', tiles: yer('D') });
    expect([terrainAt(s, o(5)).name, terrainAt(s, o(5)).cover]).toEqual(['Derin kum', 0]);
  });
  it('kum alışkanlığı (deve) ikisinde de işler', () => {
    const deve = { ...combatantFromMonster(getMonster('camel'), { id: 'A', kuralSurumu: 225 }), side: 'party' } as Combatant;
    for (const ch of ['d', 'D']) expect(maliyet(sahne({ harita: 'col-vaha', tiles: yer(ch), a: deve }))).toBe(1);
  });
});

describe('ZEMIN-SRD 4: şiddetli rüzgâr', () => {
  const ruzgarli = (x: Op = {}) => sahne({ harita: 'orman-ork-kampi', param: { wind: { dir: 'N', strength: 2 } }, ...x });
  const nedenler = (s: BattleState, spell = false, a = 'A', b = 'B') => { const r = checkReach(s, C(s, a), C(s, b), { kind: 'ranged', normalFt: 150, longFt: 600, ...(spell ? { spell: true } : {}) } as never); return r.ok && 'sources' in r ? r.sources.map((x) => x.reason) : ['hata']; };
  it('yalnız şiddet 2 ve Fırtına', () => {
    expect([siddetliRuzgar(ruzgarli()), siddetliRuzgar(ruzgarli({ param: { wind: { dir: 'N', strength: 1 } } })), siddetliRuzgar(sahne({ hava: 'firtina' })),
      siddetliRuzgar(sahne({ hava: 'yagmur' })), siddetliRuzgar(ruzgarli({ v: 224 }))]).toEqual([true, false, true, false, false]);
  });
  it('silahla menzilli saldırı her yönde dezavantajlı; büyü saldırısı değil', () => {
    for (const s of [ruzgarli(), sahne({ hava: 'firtina' })]) {
      expect([nedenler(s), nedenler(s, false, 'B', 'A')]).toEqual([['Şiddetli rüzgâr'], ['Şiddetli rüzgâr']]);
      expect(nedenler(s, true)).toEqual([]);
    }
    expect(nedenler(sahne({ hava: 'firtina', v: 224 }), true)).toEqual(['Fırtına']);
  });
  it('yeni turda alev, mangal ve sis gider; haritanın sisi yok', () => {
    const s0 = ruzgarli();
    let s = applyEvents(s0, [surfaceEvent(s0, 'fire', [o(8), o(9)], 'B', 'enemies')]);
    s = applyEvents(s, [surfaceEvent(s, 'steam', [o(2)], 'B', 'enemies')]);
    s = { ...s, map: { ...s.map!, objects: [{ id: 'm', kind: 'brazier', at: o(10), hp: 10 }] } };
    const son = applyEvents(s, ruzgarRoundEvents(s));
    expect([son.map?.zones?.length ?? 0, son.map?.objects?.[0]?.state]).toEqual([0, 'out']);
    const hafif = { ...s, map: { ...s.map!, ruleParams: { wind: { dir: 'N', strength: 1 } } } } as BattleState;
    expect(ruzgarRoundEvents(hafif)).toEqual([]);
    const sisli = (st: number) => weatherOf(sahne({ harita: 'orman-ork-kampi', hava: 'sis', param: { wind: { dir: 'N', strength: st } } }));
    expect([sisli(1) !== null, sisli(2)]).toEqual([true, null]);
  });
  it('turunu havada bitiren uçan düşer; Levitate\'li, Celestial ve hafif rüzgâr hariç', () => {
    const u = (x: Partial<Combatant>, st = 2) => { const s = ruzgarli({ as: { fly: 40, altitudeFt: 20, ...x }, param: { wind: { dir: 'N', strength: st } } }); const s2 = { ...s, combatants: { ...s.combatants, A: { ...C(s), altitudeFt: 20 } } }; const son = applyEvents(s2, ruzgarTurSonu(s2, 'A', () => 0.5)); return [C(son).altitudeFt ?? 0, C(son).hp < 60]; };
    expect(u({})).toEqual([0, true]);
    expect(u({ traits: ['hover'] })).toEqual([0, true]);
    expect(u({ effects: [{ id: 'l', name: 'Levitate', sourceId: 'A', airborne: true, levitate: true } as never] })).toEqual([20, false]);
    expect(u({ effects: [{ id: 'yurt:celestial', name: 'y', sourceId: 'A', yurt: { ruzgar: true } }] })).toEqual([20, false]);
    expect(u({}, 1)).toEqual([20, false]);
  });
  it('yapay zekâ havadaki uçanı turu bitmeden indirir', () => {
    const s0 = ruzgarli({ as: { fly: 60, speed: 60, weaponOptions: [bow] }, b: o(15, 0) });
    let s: BattleState = { ...s0, combatants: { ...s0.combatants, A: { ...C(s0), altitudeFt: 20 } } };
    for (let i = 0; i < 12; i++) {
      const cmd = chooseCommand(s);
      if (cmd.type === 'end_turn') break;
      const r = execute(s, cmd, P1, () => 0.5);
      if (!r.ok) throw new Error(r.error);
      s = r.state;
    }
    expect(C(s).altitudeFt ?? 0).toBe(0);
    expect(C(s).hp).toBe(60);
  });
});

describe('ZEMIN-SRD 5: yoğun yağış', () => {
  it('pasif Algı −5 yağmurda ve orta/şiddetli karda; ikisi birikmez; 224\'te kar etkisiz', () => {
    const p = (hava?: string, v = 225) => { const s = sahne({ v, ...(hava ? { hava } : {}) }); return passivePerception(s, C(s), o(8)); };
    expect([p(), p('yagmur'), p('firtina'), p('kar'), p('tipi'), p('kar', 224), p('yagmur', 224)]).toEqual([10, 5, 5, 5, 5, 10, 5]);
  });
  it('Ara zarı dezavantajlı (225), 224\'te toplamdan −5', () => {
    const ara = (v: number, hava?: string) => {
      const s0 = sahne({ v, ...(hava ? { hava } : {}) });
      const s = { ...s0, combatants: { ...s0.combatants, B: { ...C(s0, 'B'), pos: o(8), hidden: { dc: 10 } as Combatant['hidden'] } } };
      let i = 0;
      const r = executeSearch(s, C(s), () => ([14.5 / 20, 3.5 / 20][Math.min(i++, 1)] as number));
      return r.ok ? r.events.flatMap((e) => (e.type === 'searched' ? [e.natural, e.found.length] : [])) : [];
    };
    expect(ara(225)).toEqual([15, 1]);
    expect(ara(225, 'kar')).toEqual([4, 0]);
    expect(ara(224, 'yagmur')).toEqual([15, 1]);
  });
});

describe('ZEMIN-SRD 6–7: ince buz ve sıcak', () => {
  it('ince buz ağır zırhlının yanı sıra Large ve büyük yaratıkta da çatırdar', () => {
    const tiles = yer('.').map((r, i) => (i === 3 ? '.......u.........' : r));
    const c = (x: Partial<Combatant>, v = 225) => { const s = sahne({ harita: 'buzul-acik', tiles, v, as: x }); return enterHexEvents(s, C(s), o(6), lo).events.some((e) => e.type === 'map_note' && !!e.crackIce); };
    expect([c({ size: 'L' }), c({ size: 'M' }), c({ size: 'M', heavyArmor: true }), c({ size: 'L' }, 224)]).toEqual([true, false, true, false]);
  });
  it('orta ve ağır zırhta dezavantajlı zar; ateşe dirençli/bağışık geçer; zırhsız zar atmaz', () => {
    const z = (x: Partial<Combatant>, v = 225) => { const s = sahne({ harita: 'col', v, as: x }); const e = etki(turnEndMapEvents(s, C(s), lo), 'heat')[0]; return e?.roll?.mode ?? null; };
    expect([z({ heavyArmor: true }), z({ mediumArmor: true }), z({}), z({ heavyArmor: true, resistances: ['fire'] }), z({ heavyArmor: true, immunities: ['fire'] })])
      .toEqual(['disadvantage', 'disadvantage', null, null, null]);
    expect([z({ heavyArmor: true }, 224), z({ mediumArmor: true }, 224)]).toEqual(['normal', null]);
  });
});

describe('ZEMIN-SRD 8: ırk yurdu', () => {
  const TUM = ['i', 'q', 'd', 'D', 't', 'r', 'g', 'n', 'x'];
  const kolaylar = (raceId: string, lineageId?: string, v = 225) => TUM.filter((ch) => maliyet(sahne({ harita: 'col-vaha', tiles: yer(ch), a: kagit(raceId, lineageId), v })) === 1).join('');
  // Irk (ve soy) başına bir satır: yavaşlatmayan zemin harfleri.
  const SATIR: Array<[string, string | undefined, string]> = [
    ['goliath', 'frost', 'iq'], ['tiefling', 'infernal', 'dD'], ['dwarf', 'crag', 'tr'], ['dwarf', 'knoll', 'tr'], ['dwarf', 'undervault', 'tr'],
    ['elf', 'drow', 'tr'], ['elf', 'high-elf', 'g'], ['elf', 'wood-elf', 'g'], ['halfling', 'slender', 'g'], ['halfling', 'sturdy', 'g'],
    ['gnome', 'subterranean', 'tr'], ['gnome', 'forest-gnome', 'n'], ['gnome', 'rock-gnome', 'n'],
    ['orc', 'glacier', 'iq'], ['orc', 'wildwood', 'g'], ['orc', 'fen', 'n'], ['dragonborn', undefined, 't'], ['human', 'pure-city', 'x'], ['celestial', undefined, ''],
  ];
  it.each(SATIR)('%s %s: "%s"', (r, l, beklenen) => {
    expect(kolaylar(r, l)).toBe(beklenen);
    // 224: Wildwood dışında muafiyet yok (kum tepesi ve buz zaten normal zemin).
    expect(kolaylar(r, l, 224)).toBe(l === 'wildwood' ? 'idg' : 'id');
  });
  it('her ırkın yurdu TR/EN yazılı', () => {
    for (const r of races) for (const l of r.lineages?.length ? r.lineages.map((x) => x.id) : [undefined]) {
      const m = yurtMetni(r.id, l);
      expect([r.id, l, !!m?.tr, !!m?.en]).toEqual([r.id, l, true, true]);
    }
  });
  it('Goliath kaymaz, soğuk zarı atmaz; Tiefling sıcak zarı atmaz; Dragonborn lav kenarında yanmaz', () => {
    const g = (r: string, l?: string) => { const s = { ...sahne({ tiles: yer('i'), a: kagit(r, l), kural: { coldExposure: true } }), round: 3 }; return [etki(turnStartMapEvents(s, C(s), lo), 'ice').length, highlandsRoundEvents(s, lo).some((e) => e.type === 'map_effect' && e.targetId === 'A')]; };
    expect([g('goliath', 'frost'), g('orc', 'glacier'), g('human', 'tenhausser')]).toEqual([[0, false], [0, false], [1, true]]);
    const h = (r: string, l?: string) => { const s = sahne({ harita: 'col', a: kagit(r, l) }); const c = { ...C(s), resistances: [], heavyArmor: true }; return etki(turnEndMapEvents({ ...s, combatants: { ...s.combatants, A: c } }, c, lo), 'heat').length; };
    expect([h('tiefling', 'abyssal'), h('human', 'tenhausser')]).toEqual([0, 1]);
    const d = sahne({ harita: 'volkan', a: kagit('dragonborn') }), n = sahne({ harita: 'volkan', a: kagit('human', 'tenhausser') });
    expect([lavIsisizi(d, C(d)), lavIsisizi(n, C(n))]).toEqual([true, false]);
  });
  it('bataklık yurdu batmaz; Celestial fırtınada iki kat ödemez; Human masa nesnesini zorlu saymaz', () => {
    const b = sahne({ harita: 'bataklik', tiles: yer('b'), a: kagit('gnome', 'forest-gnome') }), n = sahne({ harita: 'bataklik', tiles: yer('b'), a: kagit('human', 'tenhausser') });
    expect([isBog(b, o(6), C(b)), isBog(n, o(6), C(n))]).toEqual([false, true]);
    const f = (r: string, l?: string) => maliyet(sahne({ hava: 'firtina', a: { ...kagit(r, l), fly: 30 } }));
    expect([f('celestial'), f('human', 'tenhausser')]).toEqual([1, 2]);
    const m = (r: string, l?: string) => { const s = sahne({ a: kagit(r, l) }); return maliyet({ ...s, map: { ...s.map!, objects: [{ id: 't', kind: 'table', at: o(6), hp: 10 }] } }); };
    expect([m('human', 'tenhausser'), m('dwarf', 'crag')]).toEqual([1, 2]);
  });
  it('büyüyle açılan zorlu alan herkes gibi işler', () => {
    const s = sahne({ a: kagit('elf', 'wood-elf'), tiles: yer('g') });
    const z = { ...s, map: { ...s.map!, zones: [{ id: 'z', spellId: 'spike-growth', name: 'Spike Growth', casterId: 'B', side: 'enemies', dc: 13, slotLevel: 2, hexes: [o(6)] }] } } as BattleState;
    expect(maliyet(z)).toBe(2);
  });
  it('Wild Shape\'te ırkın yurdu geçmez, biçimin alışkanlığı geçer', () => {
    const a = kagit('goliath', 'frost');
    expect(yurtOf(a)).toBeTruthy();
    expect(yurtOf({ ...a, shape: {} as never })).toBeUndefined();
  });
  it('Khadyrga cezası muaf olduğu zeminde (varil, sandık, masa) işlemez, taşlıkta işler', () => {
    const k = (ch: string, v = 225) => { const s = sahne({ harita: 'col-vaha', tiles: yer(ch), a: kagit('human', 'khadyrga'), v }); return soyTurnStartEvents(s, 'A').length; };
    expect([k('x'), k('t'), k('x', 224)]).toEqual([0, 1, 1]);
  });
});
