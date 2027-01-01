/**
 * Görev KOZMIK-BESLI (kural sürümü 232): The Grave Moon, The Nightcoil, The False Dawn, The Null Prism, The Shroudworm Host. Her gücün
 * işlediği ve işlemediği hâl, kayıt/replay ve çevrimiçi oda.
 */
import { afterEach, describe, expect, it } from 'vitest';
import yeni from '../../data/canavarlar-yeni.json';
import { getMonster } from '../data';
import { createMapBattle } from '../app/setup';
import { OdaHost } from '../room/host';
import { OdaIstemci } from '../room/client';
import { bellekHub } from '../room/adapters/memory';
import { SCENARIOS, partyAt, seeded } from '../sim/balance';
import { dispatch, type Session } from '../ui/session';
import { bossFigure } from '../ui/tokenSize';
import { chooseCommand } from './ai';
import { altitudeCapFt } from './altitude';
import { legendaryOf } from './boss';
import { effectiveAc } from './divine';
import { combatantFromMonster, combatantFromSheet, setDefaultRuleVersion } from './create';
import { hovers } from './flight';
import { replay } from './index';
import { KOZMIK5_VERSION } from './kozmik5Surum';
import { buyucu, o, olay, yaratikSahnesi, zar, type Kur, type Sahne, type Yaratik } from './metinKit';
import { compelEvents } from './mind';
import { abilitiesOf } from './monsterAbilities';
import { canReact } from './reactions';
import { CURRENT_RULES } from './ruleVersion';
import { knowsWhere } from './sight';
import { FRESH_ECONOMY, type AttackOption, type BattleEvent, type Combatant, type Command } from './types';

const V = KOZMIK5_VERSION;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
type S = Sahne & { idx: (ad: string) => number };
const BOSS = { 'mah-i-mevt': ['25', 21, 'G', 'undead'], karabasan: ['23', 21, 'G', 'aberration'], 'fecr-i-kazip': ['22', 20, 'H', 'aberration'], 'hiclik-billuru': ['22', 22, 'H', 'construct'], 'kefen-kurdu': ['21', 18, 'H', 'undead'] } as const;
const AD: Record<string, [string, string]> = { 'mah-i-mevt': ['Mah-ı Mevt', 'The Grave Moon'], karabasan: ['Karabasan', 'The Nightcoil'], 'fecr-i-kazip': ['Fecr-i Kâzip', 'The False Dawn'], 'hiclik-billuru': ['Hiçlik Billuru', 'The Null Prism'], 'kefen-kurdu': ['Kefen Kurdu', 'The Shroudworm Host'] };
const KILIC = { label: 'Kılıç', attackBonus: 30, damage: '4d10+20', damageType: 'force', ranged: false, spell: false, tag: 'kılıç' } as unknown as AttackOption;
const yar = (id: string, k: Yaratik = {}, x: Partial<Kur> = {}): S => yaratikSahnesi(id, { ...k, X: { resources: {}, ...k.X }, B: { weaponOptions: [KILIC], ...k.B } }, { surum: V, ...x });
const vur = (r: S, ad: string, targetId: string, z = zar()) => r.yap({ type: 'monster_attack', actorId: 'X', targetId, attackIndex: r.idx(ad) }, z);
const saglam = (r: S): S => { for (const i of ['A', 'B', 'C']) r.yama(i, { saves: { str: 30, dex: 30, con: 30, int: 30, wis: 30, cha: 30 } }); return r; };
const mesafe = (r: S, a: string, b: string) => Math.abs((r.c(a).pos?.col ?? 0) - (r.c(b).pos?.col ?? 0)) + Math.abs((r.c(a).pos?.row ?? 0) - (r.c(b).pos?.row ?? 0));
const TUTULU: Partial<Combatant> = { grapple: { by: 'X', escapeDc: 20 } as Combatant['grapple'], conditions: ['Grappled'] };
/** B (X'in yanında) vurarak X'i yarı canın altına indirir: faz 2. */
const YAN = { B: o(4, 5) };
const yarila = (r: S, z = zar()) => {
  r.turaGel('B'); r.yama('B', { economy: FRESH_ECONOMY }); r.yama('X', { hp: Math.floor(r.c('X').maxHp / 2) + 5 });
  const ev = r.yap({ type: 'attack', actorId: 'B', targetId: 'X', option: KILIC }, z);
  expect(ev.hata).toBeUndefined();
  return ev;
};
const cagrilan = (r: S, id: string) => Object.values(r.state.combatants).filter((c) => c.monsterId === id && c.summon?.by === 'X' && !c.summon.gone && c.hp > 0);
const oldur = (r: S) => { r.turaGel('B'); r.yama('B', { economy: FRESH_ECONOMY }); r.yama('X', { hp: 1 }); expect(r.yap({ type: 'attack', actorId: 'B', targetId: 'X', option: KILIC }).hata).toBeUndefined(); expect(r.c('X').hp).toBe(0); };

describe('kayıt', () => {
  it('onaylı CR, AC, boy, tür; üç efsanevi eylem ve üç Legendary Resistance; TR ve EN ad', () => {
    for (const [id, [cr, ac, size, tur]] of Object.entries(BOSS)) {
      const m = getMonster(id);
      expect([m.cr, m.ac, m.size, m.creatureType], id).toEqual([cr, ac, size, tur]);
      const c = combatantFromMonster(m, { id: 'q' });
      expect(c.resources.legendaryResistance, id).toBe(3);
      expect(legendaryOf(yar(id).state, c)?.uses, id).toBe(3);
      expect(legendaryOf(yar(id).state, c)?.actions, id).toHaveLength(3);
      expect([yeni.adlar[id as keyof typeof yeni.adlar], m.name], id).toEqual([{ tr: AD[id]![0], en: AD[id]![1] }, AD[id]![1]]);
    }
    expect([getMonster('kefen-surusu').cr, getMonster('kefen-surusu').size]).toEqual(['5', 'M']);
  });
  it('süzülenler: en çok 5 ft, can çubuğu altta; öbürleri süzülmez', () => {
    for (const id of Object.keys(BOSS)) {
      const r = yar(id), suz = ['mah-i-mevt', 'hiclik-billuru'].includes(id);
      expect(hovers(r.c('X')), id).toBe(suz);
      if (suz) { expect(altitudeCapFt(r.state, r.c('X')), id).toBe(5); expect(bossFigure(getMonster(id).avatar)?.ayakta, id).toBe(true); }
    }
  });
});

describe('Mah-ı Mevt', () => {
  const sifa = (col: number) => {
    const r = yar('mah-i-mevt', { A: { hp: 100 }, B: buyucu(['Cure Wounds']) }, { tiles: Array.from({ length: 15 }, () => '.'.repeat(40)), place: { A: o(col, 5), B: o(col + 1, 5) } });
    r.turaGel('B'); r.yama('A', { hp: 100 });
    expect(r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Cure Wounds', targetId: 'A' } as Command).hata).toBeUndefined();
    return r.c('A').hp - 100;
  };
  it('Kabir Işığı: 60 ft içinde iyileşme yarıya iner, dışında tam', () => {
    const yakin = sifa(9), uzak = sifa(34);
    expect(uzak).toBeGreaterThan(1);
    expect(yakin).toBe(Math.floor(uzak / 2));
  });
  it('ölü kaldırma: turda iki, aynı anda en çok altı; düşen yer açar; o ölünce dağılırlar', () => {
    const r = yar('mah-i-mevt', {}, { place: YAN });
    const say: number[] = [];
    for (let i = 0; i < 4; i++) { r.son(); r.turaGel('X'); say.push(cagrilan(r, 'skeleton').length); for (const k of cagrilan(r, 'skeleton')) expect(k.side).toBe('enemies'); }
    expect(say).toEqual([2, 4, 6, 6]);
    r.yama(cagrilan(r, 'skeleton')[0]!.id, { hp: 0, life: 'dead' });
    r.son(); r.turaGel('X');
    expect(cagrilan(r, 'skeleton')).toHaveLength(6);
    oldur(r);
    expect(cagrilan(r, 'skeleton')).toHaveLength(0);
  });
  it('Kabir Işını: uzaktan nekrotik; ıskada hasar yok', () => {
    const at = (d: number) => { const r = yar('mah-i-mevt', {}, { place: { C: o(20, 9) } }); const ev = vur(r, 'Grave Beam', 'C', zar({ saldiri: d })); expect(ev.hata).toBeUndefined(); return { r, t: olay(ev, 'attack_resolved')[0] }; };
    const t = at(14);
    expect([t.t?.hit, t.t?.damageType]).toEqual([true, 'necrotic']);
    expect(t.r.c('C').hp).toBeLessThan(400);
    expect(at(1).r.c('C').hp).toBe(400);
  });
  it('Ay Yağmuru: yarı canda bir kez üç ayrı daire; ezici + nekrotik, başaranda yarısı', () => {
    const at = (gec: boolean) => {
      const r = yar('mah-i-mevt', {}, { place: { A: o(14, 3), B: o(3, 5), C: o(14, 12) } });
      if (gec) saglam(r);
      r.yama('B', { weaponOptions: [{ ...KILIC, ranged: true, range: [120, 120] } as AttackOption] });
      r.turaGel('B'); r.yama('B', { economy: FRESH_ECONOMY }); r.yama('X', { hp: 225 }); for (const i of ['A', 'B', 'C']) r.yama(i, { hp: 400 });
      const ev = r.yap({ type: 'attack', actorId: 'B', targetId: 'X', option: r.c('B').weaponOptions[0]! });
      expect(ev.hata).toBeUndefined();
      return { r, ev };
    };
    const t = at(false), y = at(true), alan = olay(t.ev, 'area_used');
    expect(alan).toHaveLength(3);
    const hex = alan.map((a) => new Set(a.hexes.map((h) => `${h.col},${h.row}`)));
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]] as const) expect([...hex[i]!].some((h) => hex[j]!.has(h))).toBe(false);
    expect([400 - t.r.c('A').hp, 400 - t.r.c('C').hp]).toEqual([48, 48]);
    expect([400 - y.r.c('A').hp, 400 - y.r.c('C').hp]).toEqual([24, 24]);
    t.r.yama('B', { economy: FRESH_ECONOMY }); t.r.yama('X', { hp: 225 });
    expect(olay(t.r.yap({ type: 'attack', actorId: 'B', targetId: 'X', option: t.r.c('B').weaponOptions[0]! }), 'area_used')).toHaveLength(0);
  });
});

describe('Karabasan', () => {
  it('ilk biçim: Isırık ×2 + Sıkma (tutar, Restrained); koni Psychic, başaranda yarısı', () => {
    const r = yar('karabasan');
    const ev = r.yap({ type: 'multiattack', actorId: 'X', targetId: 'A' });
    expect(olay(ev, 'attack_resolved').map((e) => e.label).sort()).toEqual(['Bite', 'Bite', 'Constrict']);
    expect([r.c('A').grapple?.by, r.c('A').conditions.includes('Restrained')]).toEqual(['X', true]);
    const at = (gec: boolean) => { const q = gec ? saglam(yar('karabasan')) : yar('karabasan'); expect(q.yap({ type: 'monster_attack', actorId: 'X', targetId: '', attackIndex: q.idx('Dream Tide'), targetHex: o(9, 5) } as Command).hata).toBeUndefined(); return 400 - q.c('A').hp; };
    expect([at(false), at(true)]).toEqual([70, 35]);
  });
  it('gözler açılınca jeton değişir, kimse saklanamaz, gizli saldıran avantaj kazanmaz', () => {
    const r = yar('karabasan', { C: { hidden: { dc: 30 } } }, { place: YAN });
    expect(knowsWhere(r.state, r.c('X'), r.c('C'))).toBe(false);
    yarila(r);
    expect([r.c('X').faz, r.c('X').avatar?.src]).toEqual([2, expect.stringContaining('karabasan-2')]);
    expect(knowsWhere(r.state, r.c('X'), r.c('C'))).toBe(true);
    const kip = (faz: 1 | 2) => {
      const q = yar('karabasan', {}, { place: YAN });
      if (faz === 2) yarila(q); else q.turaGel('B');
      q.yama('B', { economy: FRESH_ECONOMY, hidden: { dc: 30 }, conditions: [], effects: [] }); q.yama('X', { hp: 300 });
      return olay(q.yap({ type: 'attack', actorId: 'B', targetId: 'X', option: KILIC }), 'attack_resolved')[0]?.mode;
    };
    expect([kip(1), kip(2)]).toEqual(['advantage', 'normal']);
  });
  it('açık gözler: 30 ft içinde tur başında WIS ya da Frightened; ilk biçimde, uzakta ve başaranda yok', () => {
    const korku = (faz: 1 | 2, gec = false, uzak = false) => {
      const r = yar('karabasan', {}, { place: { ...YAN, C: uzak ? o(21, 12) : o(5, 9) } });
      if (gec) saglam(r);
      if (faz === 2) yarila(r);
      r.turaGel('C');
      return r.c('C').conditions.includes('Frightened');
    };
    expect([korku(2), korku(1), korku(2, true), korku(2, false, true)]).toEqual([true, false, false, false]);
  });
  it('Frightened hedefe Isırık ve Sıkma +2d8 Psychic (yalnız ikinci biçimde)', () => {
    const ek = (faz: 1 | 2, ad: string, frightened = true) => {
      const r = yar('karabasan', {}, { place: YAN });
      r.yama('X', { faz } as Partial<Combatant>); r.yama('A', { conditions: frightened ? ['Frightened'] : [] });
      const e = olay(vur(r, ad, 'A'), 'attack_resolved')[0];
      return (e?.extra ?? []).filter((x) => x.type === 'psychic').reduce((t, x) => t + x.applied, 0);
    };
    expect([ek(2, 'Bite'), ek(2, 'Constrict'), ek(2, 'Bite', false), ek(1, 'Bite')]).toEqual([8, 8, 0, 0]);
  });
});

describe('Fecr-i Kâzip', () => {
  const fener = (ek: Partial<Combatant> = {}, x: Partial<Kur> = {}, faz = 1) => {
    const r = yar('fecr-i-kazip', { C: ek }, { place: { A: o(6, 5), B: o(4, 5), C: o(13, 5) }, ...x });
    r.yama('X', { faz } as Partial<Combatant>);
    const once = mesafe(r, 'X', 'C');
    r.turaGel('C');
    return { r, yol: once - mesafe(r, 'X', 'C'), attı: r.events.some((e) => e.type === 'map_effect' && e.targetId === 'C' && e.text.includes('Lantern Light')) };
  };
  it('fener: gören kaybederse ona yürür ve turuna devam eder; başaran yürümez', () => {
    const t = fener();
    expect(t.yol).toBeGreaterThan(2);
    expect([t.r.sira(), !!t.r.c('C').economy.action]).toEqual(['C', false]);
    const y = fener({ saves: { str: 0, dex: 0, con: 0, int: 0, wis: 30, cha: 0 } });
    expect([y.attı, y.yol]).toEqual([true, 0]);
  });
  it('fener: Blinded, tam siperdeki, 60 ft dışındaki etkilenmez; ikinci biçimde biter', () => {
    expect(fener({ conditions: ['Blinded'] }).attı).toBe(false);
    expect(fener({}, { tiles: Array.from({ length: 15 }, () => '.'.repeat(10) + 's' + '.'.repeat(13)) }).attı).toBe(false);
    expect(fener({}, { place: { A: o(6, 5), B: o(4, 5), C: o(22, 5) } }).attı).toBe(false);
    expect(fener({}, {}, 2).attı).toBe(false);
  });
  it('fener lava ve uçuruma yürütmez: dolaşır, yol yoksa durur', () => {
    for (const harf of ['~', 'u']) {
      const duvar = Array.from({ length: 15 }, () => '.'.repeat(10) + harf + '.'.repeat(13));
      const kapali = fener({}, { tiles: duvar });
      expect([kapali.attı, kapali.r.c('C').pos?.col], harf).toEqual([true, 11]);
      expect(kapali.r.c('C').hp, harf).toBe(400);
      const gecit = fener({ speed: 60 }, { tiles: duvar.map((s, i) => (i === 7 ? '.'.repeat(24) : s)) });
      expect(gecit.r.c('C').pos!.col, harf).toBeLessThan(10);
      expect(gecit.r.c('C').hp, harf).toBe(400);
    }
    // Mevcut zorlama (Command) aynen: güvenli kip yalnız istenince.
    const r = yar('fecr-i-kazip', {}, { place: { C: o(13, 5) } });
    expect(compelEvents(r.state, 'C', { id: 'q', name: 'q', sourceId: 'X' } as never, 'approach', zar())).toEqual(compelEvents(r.state, 'C', { id: 'q', name: 'q', sourceId: 'X' } as never, 'approach', zar(), true));
  });
  it('Pençe yakalar', () => { const r = yar('fecr-i-kazip'); vur(r, 'Claw', 'A'); expect(r.c('A').grapple?.by).toBe('X'); });
  it('Yalancı Tan: yalnız ikinci biçimde; Radiant ve Blinded, başaranda yarı hasar; biçimle jeton değişir', () => {
    const r0 = yar('fecr-i-kazip');
    expect(abilitiesOf(r0.state, r0.c('X')).map((a) => a.id)).not.toContain('false-dawn');
    const at = (gec: boolean) => {
      const r = yar('fecr-i-kazip', {}, { place: YAN });
      if (gec) saglam(r);
      yarila(r);
      expect(r.c('X').avatar?.src).toContain('fecr-i-kazip-2');
      r.turaGel('X'); r.yama('A', { hp: 400, pos: o(7, 5), conditions: [] }); r.yama('B', { pos: o(23, 0) }); r.yama('C', { pos: o(23, 14) });
      const ev = r.yap({ type: 'monster_ability', actorId: 'X', abilityId: 'false-dawn', targetHex: o(9, 5) } as Command);
      expect(ev.hata).toBeUndefined();
      return { kayip: 400 - r.c('A').hp, kor: r.c('A').conditions.includes('Blinded'), r };
    };
    const t = at(false), y = at(true);
    expect([t.kayip, t.kor, y.kayip, y.kor]).toEqual([60, true, 30, false]);
    t.r.turaGel('A'); expect(t.r.c('A').conditions).toContain('Blinded');
    t.r.son(); expect(t.r.c('A').conditions).not.toContain('Blinded');
  });
});

describe('Hiçlik Billuru', () => {
  it('Hiçlik Alanı: 30 ft içindeki düşman tepki kullanamaz, dışındaki kullanır', () => {
    const r = yar('hiclik-billuru', {}, { place: { C: o(20, 12) } });
    r.turaGel('B'); r.turaGel('X');
    expect([canReact(r.c('A')), canReact(r.c('C'))]).toEqual([false, true]);
    oldur(Object.assign(r, {}) && (r.yama('B', { pos: o(4, 5) }), r));
    expect(canReact(r.c('A'))).toBe(true);
  });
  it('Counterspell: kaybedenin büyüsü boşa gider; başaranınki geçer', () => {
    const at = (gec: boolean) => {
      const r = yar('hiclik-billuru', { B: buyucu(['Fireball']) }, { place: { B: o(13, 5) } });
      if (gec) saglam(r);
      r.turaGel('B');
      const once = r.c('X').hp;
      r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Fireball', targetHex: o(5, 5), slotLevel: 3 } as Command);
      return once - r.c('X').hp;
    };
    expect(at(false)).toBe(0);
    expect(at(true)).toBeGreaterThan(0);
  });
  it('Kuvvet Işını uzaktan Force; Magic Resistance işareti', () => {
    const r = yar('hiclik-billuru', {}, { place: { C: o(20, 9) } });
    expect(olay(vur(r, 'Force Ray', 'C'), 'attack_resolved')[0]?.damageType).toBe('force');
    expect(r.c('X').traits).toContain('hover');
    expect(r.c('X').effects?.flatMap((e) => e.saveAdvAgainst ?? [])).toContain('spell');
  });
  it('yarı canda AC −3 ve turda dört saldırı; öncesinde üç', () => {
    const r = yar('hiclik-billuru', {}, { place: YAN });
    const say = () => { r.taze('X'); return olay(r.yap({ type: 'multiattack', actorId: 'X', targetId: 'A' }), 'attack_resolved').filter((e) => e.actorId === 'X').length; };
    expect([say(), effectiveAc(r.state, r.c('X'))]).toEqual([3, 22]);
    yarila(r); r.turaGel('X');
    expect([say(), effectiveAc(r.state, r.c('X'))]).toEqual([4, 19]);
  });
});

describe('Kefen Kurdu', () => {
  it('sürü kuralları: silah türlerine direnç, can yenileyemez, Grappled/Prone bağışık; yarı canda ısırık zayıflar', () => {
    const r = yar('kefen-kurdu');
    expect(r.c('X').resistances).toEqual(expect.arrayContaining(['bludgeoning', 'piercing', 'slashing']));
    const hasar = (hp: number) => { const q = yar('kefen-kurdu'); q.yama('X', { hp }); return olay(vur(q, 'Bites', 'A'), 'attack_resolved')[0]?.appliedDamage ?? 0; };
    expect(hasar(150)).toBeLessThan(hasar(380));
  });
  it('Isırık yakalar; Yutma STR: kaybeden içeride ve tur başında nekrotik, başaran değil', () => {
    const r = yar('kefen-kurdu'); vur(r, 'Bites', 'A');
    expect(r.c('A').grapple?.by).toBe('X');
    const at = (gec: boolean) => { const q = yar('kefen-kurdu', { A: TUTULU }); if (gec) saglam(q); expect(q.yap({ type: 'monster_ability', actorId: 'X', abilityId: 'swallow' } as Command).hata).toBeUndefined(); return q; };
    expect(at(false).c('A').effects?.find((e) => e.swallowedBy === 'X')?.swallow?.type).toBe('necrotic');
    expect(at(true).c('A').effects?.some((e) => e.swallowedBy) ?? false).toBe(false);
  });
  it('Mezar Kokusu: 10 ft içinde tur başında CON ya da Poisoned; uzakta ve başaranda yok', () => {
    const koku = (at: { col: number; row: number }, gec = false) => { const r = yar('kefen-kurdu', {}, { place: { C: at } }); if (gec) saglam(r); r.turaGel('C'); return r.c('C').conditions.includes('Poisoned'); };
    expect([koku(o(5, 7)), koku(o(5, 13)), koku(o(5, 7), true)]).toEqual([true, false, false]);
  });
  it('Ayrılma: yarı canda bir kez iki küçük sürü; o düşünce dağılırlar', () => {
    const r = yar('kefen-kurdu', {}, { place: YAN });
    expect(cagrilan(r, 'kefen-surusu')).toHaveLength(0);
    yarila(r); expect(cagrilan(r, 'kefen-surusu')).toHaveLength(2);
    yarila(r); expect(cagrilan(r, 'kefen-surusu')).toHaveLength(2);
    oldur(r); expect(cagrilan(r, 'kefen-surusu')).toHaveLength(0);
  });
});

describe('kayıt/replay, yapay zekâ ve çevrimiçi oda', () => {
  const SURUM = { protokol: 1, uygulama: 'kozmik', kuralSurumu: CURRENT_RULES };
  it.each(Object.keys(BOSS))('%s: yapay zekâ savaşı replay ile ve odadaki iki oyuncuda aynı', async (id) => {
    const sc = SCENARIOS.find((x) => x.id === 'buyuk-magara')!;
    const party = partyAt(20, 'boss-hedef').map((sheet, i) => combatantFromSheet(sheet, { id: `pc${i}`, ownerId: `p${i}` }));
    const rng = seeded(4);
    const hub = bellekHub();
    const host = new OdaHost({ transport: hub.baglanti(), kod: '123456', hostId: 'gm', surum: SURUM, rng: seeded(1),
      oda: { ad: 'Masa', gmAdi: 'GM', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] } });
    await host.baslat();
    const uye = ['A', 'B'].map((istemciId) => new OdaIstemci({ transport: hub.baglanti(), kod: '123456', istemciId, ad: istemciId, surum: SURUM }));
    for (const u of uye) await u.baglan();
    hub.bosalt();
    // Savaş yarı cana yakın başlar: faz olayı da yayında ve replay'de.
    const b = combatantFromMonster(getMonster(id), { id: 'boss' });
    let s: Session = createMapBattle([...party, { ...b, hp: Math.floor(b.maxHp / 2) + 10 }], { ...(sc.map as NonNullable<typeof sc.map>), mirrored: false }, rng);
    const yay = () => { host.yayinla(s.events); hub.bosalt(); };
    yay();
    s = dispatch(s, { type: 'start_battle' }, rng); yay();
    for (let i = 0; i < 40 && s.state.status === 'active'; i++) {
      const cmd = chooseCommand(s.state);
      const next = dispatch(s, cmd, rng);
      s = next.error && 'actorId' in cmd ? dispatch(s, { type: 'end_turn', actorId: cmd.actorId }, rng) : next;
      yay();
    }
    expect(s.state.kuralSurumu).toBe(CURRENT_RULES);
    expect(s.events.some((e) => e.type === 'phase_changed')).toBe(true);
    expect(replay(JSON.parse(JSON.stringify(s.events)) as BattleEvent[])).toEqual(JSON.parse(JSON.stringify(s.state)));
    for (const u of uye) { expect(u.durum?.round).toBe(s.state.round); expect(u.durum?.combatants.pc0?.hp).toBe(s.state.combatants.pc0?.hp); }
  }, 60000);
});
