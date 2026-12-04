/**
 * Görev BOSS-ESYA-KANCA (kural sürümü 113): Mora ve Tarvok imza eşyalarının kancaları (`paket.s113`, `paket/p113.ts`), Hükümdar
 * Vuruşu turda bir + tür seçimi, boss profilinin YZ alanları. Zar sabit (`() => x`); her komutta olaylar başlangıç durumuna
 * uygulanınca aynı durum (reducer = replay). 112'de kancaların hiçbiri yok. Kâğıtlar `data/kagit-dusmanlar.json`'dan seçilir:
 * eşyası olan boss kâğıdı (kodda ad yok).
 */
import { afterEach, describe, expect, it } from 'vitest';
import registry from '../../data/kagit-dusmanlar.json';
import katalog from '../../data/items-katalog.json';
import { combatantFromSheet, execute, startBattle, setDefaultRuleVersion } from './index';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from './index';
import { applyEvents } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import { BOSS_ESYA113_VERSION } from './bossEsya113Surum';
import { bossProfilHatalari, withBossProfil } from './bossProfil';
import { damageProfile } from './common';
import { saveDice } from './effectDice';
import { damageEffect } from './maprules';
import { turnStartHookEvents } from './turnHooks';
import { scoredCandidates } from './ai';
import { ilkelErrors } from '../content/ilkelSema';
import type { Offset } from '../rules/hex';
import type { CharacterSheet } from '../rules/stats';
import { GM, P1, mk } from './fixtures';

const K = (registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar;
const ITEMS = (katalog as unknown as { esyalar: Array<{ id: string; name: string; paket?: { ilkeller?: Array<Record<string, unknown>>; s113?: { ilkeller?: Array<Record<string, unknown>>; ozellikler?: Array<{ id: string; ilkeller: Array<Record<string, unknown>> }> } } }> }).esyalar;
/** Eşya adı → bu eşyayı taşıyan boss kâğıdı (veriden). */
const sheetWith = (itemId: string): CharacterSheet => {
  const name = ITEMS.find((i) => i.id === itemId)!.name;
  return Object.values(K).find((k) => k.sheet.itemNames.includes(name))!.sheet;
};
const PEND = 'abandoned-phylactery-pendulum';
const ROBE = 'robe-of-the-blindspot';
const MONO = 'mountain-crushers-chained-monolith';
const HARN = 'champions-crag-harness';
const ARMOR = 'kaltakkirans-paladin-armor';
const res = (item: string, id: string) => `pk-esya-${item}-${id}`;
const o = (col: number, row: number): Offset => ({ col, row });
const low = () => 0.01;
const mid = () => 0.5;
const high = () => 0.99;
const board = () => Array.from({ length: 11 }, () => '.'.repeat(21));

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

function bossOf(sheet: CharacterSheet, id = 'M', version = BOSS_ESYA113_VERSION): Combatant {
  setDefaultRuleVersion(version);
  return combatantFromSheet(sheet, { id, ownerId: '', side: 'enemies' });
}
function field(parts: Combatant[], positions: Record<string, Offset>, first: string, version = BOSS_ESYA113_VERSION): BattleState {
  setDefaultRuleVersion(version);
  const { state } = startBattle('b113', 'd-z-zemin', parts.map((c) => ({ ...c, initiativeBonus: 0 })), () => 0.5, { map: { id: 'kale' } });
  const combatants = { ...state.combatants };
  for (const [id, pos] of Object.entries(positions)) combatants[id] = { ...(combatants[id] as Combatant), pos };
  const map = { ...(state.map as NonNullable<BattleState['map']>), tiles: board(), objects: [], zones: [] };
  const order = [first, ...Object.keys(combatants).filter((k) => k !== first)];
  return { ...state, status: 'active', order, turnIndex: 0, combatants, map, kuralSurumu: version };
}
function run(s: BattleState, cmd: Command, rng: () => number = mid) {
  const who = s.combatants[(cmd as { actorId: string }).actorId];
  const r = execute(s, cmd, who?.side === 'party' ? P1 : GM, rng);
  if (!r.ok) throw new Error(r.error);
  // Reducer = replay: olaylar başlangıca uygulanınca aynı durum.
  expect(JSON.stringify(applyEvents(s, r.events))).toBe(JSON.stringify(r.state));
  return r;
}
const hero = (id: string, p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p1', hp: 200, maxHp: 200, ...p });
const club = (bonus: number, damage: string, type = 'bludgeoning'): AttackOption => ({ label: 'Club', attackBonus: bonus, damage, damageType: type, ranged: false, spell: false, tag: 'club' });
const featKey = (c: Combatant, part: string) => (c.features ?? []).find((f) => f.key.includes(part))!.key;
const types = (evs: BattleEvent[]) => evs.map((e) => e.type);

describe('BOSS-ESYA-KANCA: veri ve sürüm kapısı', () => {
  it('s113 ilkel listeleri şemadan geçer', () => {
    for (const it of ITEMS.filter((x) => x.paket?.s113)) {
      const s = it.paket!.s113!;
      const all = [...(s.ilkeller ?? []), ...(s.ozellikler ?? []).flatMap((x) => x.ilkeller)];
      // KESIM-VE-EKLEME C: uzun dinlenmeli yük taban katmanda (`paket.ilkeller`; eşya yükü karakter durumunda) olabilir.
      const own = new Set([...all, ...(it.paket!.ilkeller ?? [])].filter((p) => p.tur === 'kaynak').map((p) => p.id as string));
      if (s.ilkeller?.length) expect(ilkelErrors(s.ilkeller, it.id, { kaynaklar: own, sinifKaynaklari: new Set(), yaratiklar: new Set() }), it.id).toEqual([]);
      for (const f of s.ozellikler ?? []) expect(ilkelErrors(f.ilkeller, `${it.id}/${f.id}`, { kaynaklar: own, sinifKaynaklari: new Set(), yaratiklar: new Set() }), f.id).toEqual([]);
    }
    expect(ITEMS.filter((x) => x.paket?.s113).map((x) => x.id).sort()).toEqual([PEND, MONO, HARN, ROBE, 'sacred-yataghan'].sort());
  });
  it('112: s113 kancaları ve Hükümdar Vuruşu turda bir sınırı yüklenmez; 113: yüklenir', () => {
    const m112 = bossOf(sheetWith(PEND), 'M', 112);
    const m113 = bossOf(sheetWith(PEND));
    const prims = (c: Combatant) => (c.paket?.ozellikler ?? []).flatMap((f) => f.ilkeller.map((p) => p.tur));
    expect(prims(m112)).not.toContain('alanKurtulma');
    expect(prims(m112)).not.toContain('olumdenDon');
    expect(prims(m113)).toContain('alanKurtulma');
    const h112 = bossOf(sheetWith(ARMOR), 'H', 112);
    const h113 = bossOf(sheetWith(ARMOR), 'H');
    expect(h112.itemHits?.find((h) => h.label.includes('Hükümdar'))?.turdaBir).toBeUndefined();
    expect(h113.itemHits?.find((h) => h.label.includes('Hükümdar'))?.turdaBir).toBeDefined();
    expect(h113.itemHits?.find((h) => h.label.includes('Hükümdar'))?.secim?.length).toBe(10);
  });
});

describe('Filakteri Sarkacı: Korku Yükleri', () => {
  it('Yüzyıllık Ninni: korkmuş hedefe Kâbus Uykusu, diğerine 1 dk Frightened; Kâbus Sisi WIS −1d4; doğal 1 yük kazandırır', () => {
    const M = bossOf(sheetWith(PEND));
    const P = hero('P', { effects: [{ id: 'korku', name: 'Korku', sourceId: 'M', grants: ['Frightened'] }], conditions: ['Frightened'] });
    const Q = hero('Q');
    let s = field([M, P, Q], { M: o(3, 5), P: o(5, 5), Q: o(6, 5) }, 'M');
    const before = s.combatants.M!.resources[res(PEND, 'korku')];
    expect(before).toBe(6);
    const r = run(s, { type: 'use_feature', actorId: 'M', feature: featKey(s.combatants.M!, '/ninni'), to: o(5, 5) }, low);
    s = r.state;
    const p = s.combatants.P!, q = s.combatants.Q!;
    expect(p.effects?.find((e) => e.id.includes(':uyku:'))?.grants).toEqual(['Unconscious']);
    expect(p.conditions).toContain('Unconscious');
    expect(q.effects?.some((e) => e.grants?.includes('Frightened'))).toBe(true);
    expect(q.hp).toBeLessThan(200);
    // 2 yük harcandı; korkmuş P kurtulmada doğal 1 attı: +1.
    expect(s.combatants.M!.resources[res(PEND, 'korku')]).toBe(5);
    const zone = s.map!.zones!.find((z) => z.p113?.saveDice);
    expect(zone?.p113?.saveDice).toEqual({ ability: 'wis', die: '1d4', sign: -1 });
    expect(saveDice(q, 'wis').some((d) => d.sign === -1 && d.die === '1d4')).toBe(true);
    expect(saveDice(q, 'dex').some((d) => d.sign === -1 && d.die === '1d4')).toBe(false);
    // Uyku: psişik hasar uyandırmaz, ezici hasar uyandırır.
    const psy = applyEvents(s, [damageEffect(p, 't', 'psişik', { dice: '5', type: 'psychic' }, mid)]);
    expect(psy.combatants.P!.conditions).toContain('Unconscious');
    const blow = applyEvents(s, [damageEffect(p, 't', 'darbe', { dice: '5', type: 'bludgeoning' }, mid)]);
    expect(blow.combatants.P!.conditions).not.toContain('Unconscious');
  });

  it('Kör Nokta Perdesi: isabet eden saldırıda saldıran INT kurtulmasını geçemezse ıska + 15 ft kayma; geçerse isabet kalır', () => {
    const M = bossOf(sheetWith(PEND));
    const weak = hero('A', { saves: { str: 0, dex: 0, con: 0, int: -10, wis: 0, cha: 0 }, weaponOptions: [club(40, '2d6')] });
    let s = field([M, weak], { M: o(5, 5), A: o(6, 5) }, 'A');
    const r = run(s, { type: 'attack', actorId: 'A', targetId: 'M', option: club(40, '2d6') });
    expect(r.events.find((e) => e.type === 'attack_resolved')).toMatchObject({ hit: false });
    expect(r.state.combatants.M!.pos).not.toEqual(o(5, 5));
    expect(r.state.combatants.M!.resources[res(PEND, 'korku')]).toBe(5);
    const strong = hero('A', { saves: { str: 0, dex: 0, con: 0, int: 30, wis: 0, cha: 0 }, weaponOptions: [club(40, '2d6')] });
    s = field([bossOf(sheetWith(PEND)), strong], { M: o(5, 5), A: o(6, 5) }, 'A');
    const r2 = run(s, { type: 'attack', actorId: 'A', targetId: 'M', option: club(40, '2d6') });
    expect(r2.events.find((e) => e.type === 'attack_resolved')).toMatchObject({ hit: true });
    expect(r2.state.combatants.M!.pos).toEqual(o(5, 5));
  });

  it('Kör Nokta Perdesi: tek hedefli büyü büyücü INT kurtulmasını geçemezse boşa gider ve boss uzaklaşır', () => {
    const M = bossOf(sheetWith(PEND));
    const caster = hero('A', { saves: { str: 0, dex: 0, con: 0, int: -10, wis: 0, cha: 0 }, spellNames: ['Hold Person'], spellSlots: [4, 3, 3, 0, 0, 0, 0, 0, 0], spellSaveDc: 15, spellAttack: 7, spellMod: 4, level: 9, proficiency: 4 });
    const s = field([M, caster], { M: o(5, 5), A: o(8, 5) }, 'A');
    const r = run(s, { type: 'cast_spell', actorId: 'A', spellName: 'Hold Person', targetId: 'M', slotLevel: 2 });
    expect(r.events.find((e) => e.type === 'spell_cast')).toMatchObject({ countered: true });
    expect(r.state.combatants.M!.pos).not.toEqual(o(5, 5));
    expect(r.state.combatants.M!.conditions).not.toContain('Paralyzed');
  });

  it('Boş Filakterinin Yankısı: 0 HP yerine 1 HP + 30 geçici can, 20 ft WIS patlaması; uzun dinlenmede bir', () => {
    const M0 = bossOf(sheetWith(PEND));
    const M = { ...M0, hp: 5 };
    const A = hero('A', { saves: { str: 0, dex: 0, con: 0, int: 30, wis: 0, cha: 0 }, weaponOptions: [club(40, '199')] });
    // Ölümden dönüş koruması komut sonunda kurulur: önce boş bir komut.
    let s = field([M, A], { M: o(5, 5), A: o(6, 5) }, 'A');
    s = run(s, { type: 'end_turn', actorId: 'A' }).state;
    s = { ...s, turnIndex: s.order.indexOf('A') };
    expect(s.combatants.M!.effects?.some((e) => e.deathWard)).toBe(true);
    const r = run(s, { type: 'attack', actorId: 'A', targetId: 'M', option: club(40, '199') }, mid);
    const m = r.state.combatants.M!;
    expect(m.hp).toBe(1);
    expect(m.tempHp).toBe(30);
    expect(m.resources[res(PEND, 'yanki')]).toBe(0);
    expect(r.events.some((e) => e.type === 'save_resolved' && e.actorId === 'M' && e.targetId === 'A' && e.damageType === 'psychic')).toBe(true);
    expect(r.state.combatants.A!.effects?.some((e) => e.grants?.includes('Frightened'))).toBe(true);
  });
});

describe('Kör Nokta Cübbesi', () => {
  it('Gölge Kayması: hasar yarılanır, 20 ft ışınlanma, suret sonraki tur başında bitişik düşmanda patlar', () => {
    const M0 = bossOf(sheetWith(ROBE));
    // Kör Nokta Perdesi ve Yankı kapalı (yük yok): yalnız cübbenin tepkisi.
    const M = { ...M0, resources: { ...M0.resources, [res(PEND, 'korku')]: 0 } };
    const A = hero('A', { weaponOptions: [club(40, '20')] });
    let s = field([M, A], { M: o(5, 5), A: o(6, 5) }, 'A');
    const r = run(s, { type: 'attack', actorId: 'A', targetId: 'M', option: club(40, '20') });
    const m = r.state.combatants.M!;
    expect(m.maxHp - m.hp).toBe(10);
    expect(m.pos).not.toEqual(o(5, 5));
    expect(m.resources[res(ROBE, 'golge')]).toBe(1);
    const suret = m.effects?.find((e) => e.p113?.suret);
    expect(suret?.p113?.suret?.at).toEqual(o(5, 5));
    s = r.state;
    const evs = turnStartHookEvents(s, 'M', low, applyEvents);
    const after = applyEvents(s, evs);
    expect(evs.some((e) => e.type === 'save_resolved' && e.targetId === 'A' && e.damageType === 'psychic')).toBe(true);
    expect(after.combatants.A!.effects?.some((e) => e.grants?.includes('Frightened'))).toBe(true);
    expect(after.combatants.M!.effects?.some((e) => e.p113?.suret)).toBe(false);
  });

  it('Zihin Perdesi: 2 tur Invisible; hasar veren saldırıdan sonra turun sonunda açılır', () => {
    const M = bossOf(sheetWith(ROBE));
    const A = hero('A');
    let s = field([M, A], { M: o(5, 5), A: o(6, 5) }, 'M');
    s = run(s, { type: 'use_feature', actorId: 'M', feature: featKey(s.combatants.M!, 'robe-of-the-blindspot:bonus') }).state;
    expect(s.combatants.M!.conditions).toContain('Invisible');
    const opt = s.combatants.M!.weaponOptions.find((x) => !x.ranged && !x.spell)!;
    s = run(s, { type: 'attack', actorId: 'M', targetId: 'A', option: opt }, high).state;
    expect(s.combatants.M!.effects?.find((e) => e.p113?.perde)?.p113?.perde?.acilir).toBe(true);
    expect(s.combatants.M!.conditions).toContain('Invisible');
    s = run(s, { type: 'end_turn', actorId: 'M' }).state;
    expect(s.combatants.M!.conditions).not.toContain('Invisible');
  });
});

describe('Zincirli Dikilitaş ve Kaya Koşumu', () => {
  it('Dairesel Yıkım: 15 ft STR, ezici + gürültü, 15 ft itme + Prone; ortak 2 kullanım', () => {
    const T = bossOf(sheetWith(MONO), 'T');
    const A = hero('A'); const B = hero('B');
    let s = field([T, A, B], { T: o(10, 5), A: o(11, 5), B: o(9, 5) }, 'T');
    const r = run(s, { type: 'use_feature', actorId: 'T', feature: featKey(s.combatants.T!, '/dairesel') }, low);
    s = r.state;
    for (const id of ['A', 'B']) {
      expect(r.events.some((e) => e.type === 'save_resolved' && e.targetId === id && e.damageType === 'bludgeoning' && !e.success)).toBe(true);
      expect(r.events.some((e) => e.type === 'map_effect' && e.targetId === id && e.damage?.type === 'thunder')).toBe(true);
      expect(s.combatants[id]!.conditions).toContain('Prone');
    }
    expect(Math.abs(s.combatants.A!.pos!.col - 10)).toBeGreaterThan(1);
    expect(s.combatants.T!.resources[res(MONO, 'savurus')]).toBe(1);
  });

  it('Zincirli Mermi: 30 ft çizgi DEX, başarıda yarı; seçilen hedef kurtulmadan bağımsız 15 ft çekilir', () => {
    const T = bossOf(sheetWith(MONO), 'T');
    const A = hero('A');
    let s = field([T, A], { T: o(4, 5), A: o(9, 5) }, 'T');
    const r = run(s, { type: 'use_feature', actorId: 'T', feature: featKey(s.combatants.T!, '/mermi'), to: o(9, 5), targetId: 'A' }, high);
    s = r.state;
    expect(r.events.find((e) => e.type === 'save_resolved' && e.targetId === 'A')).toMatchObject({ success: true });
    expect(s.combatants.A!.pos!.col).toBeLessThan(9);
    expect(s.combatants.A!.hp).toBeLessThan(200);
  });

  it('Taşın Kalbi: ezici/delici/kesici direnç sonrası −4', () => {
    const T = bossOf(sheetWith(HARN), 'T');
    const s = field([T, hero('A')], { T: o(5, 5), A: o(6, 5) }, 'A');
    expect((damageProfile(s.combatants.T!) as { flat?: Record<string, number> }).flat).toMatchObject({ bludgeoning: 4, piercing: 4, slashing: 4 });
  });

  it("Kaya Yankısı: Stone's Endurance zarına +1d12, azaltılanın yarısı 5 ft içindeki saldırgana gürültü", () => {
    const T = bossOf(sheetWith(HARN), 'T');
    const A = hero('A', { weaponOptions: [club(40, '60', 'slashing')] });
    const s = field([T, A], { T: o(5, 5), A: o(6, 5) }, 'A');
    const r = run(s, { type: 'attack', actorId: 'A', targetId: 'T', option: club(40, '60', 'slashing') }, mid);
    const hit = r.events.find((e) => e.type === 'attack_resolved')!;
    const stone = (hit as { effects: Array<{ kind: string; amount: number; roll: number }> }).effects.find((x) => x.kind === 'stone_endurance');
    expect(stone).toBeDefined();
    // 1d12 + CON (+5) + 1d12 (orta zar 7 + 7): 19.
    expect(stone!.roll).toBe(19);
    const back = r.events.find((e) => e.type === 'map_effect' && e.targetId === 'A');
    expect(back).toMatchObject({ damage: { type: 'thunder', applied: Math.floor(stone!.amount / 2) } });
  });
});

describe("Hex'in Paladin Zırhı: Hükümdar Vuruşu (113)", () => {
  const weak = (id: string) => hero(id, { ac: 5, vulnerabilities: ['cold'] });
  const twice = (version: number) => {
    const H = bossOf(sheetWith(ARMOR), 'H', version);
    let s = field([H, weak('A')], { H: o(5, 5), A: o(6, 5) }, 'H', version);
    const opt = s.combatants.H!.weaponOptions.find((x) => !x.ranged && !x.spell)!;
    const r1 = run(s, { type: 'attack', actorId: 'H', targetId: 'A', option: opt });
    s = r1.state;
    const r2 = run(s, { type: 'attack', actorId: 'H', targetId: 'A', option: opt });
    const ext = (r: { events: BattleEvent[] }) => ((r.events.find((e) => e.type === 'attack_resolved') as { extra?: Array<{ label: string; type: string }> }).extra ?? []).filter((x) => x.label.includes('Hükümdar'));
    return [ext(r1), ext(r2)];
  };
  it('113: turda bir kez ve tür hedefe en çok işleyen taş türü (zaaf: soğuk)', () => {
    const [a = [], b = []] = twice(BOSS_ESYA113_VERSION);
    expect(a.map((x) => x.type)).toEqual(['cold']);
    expect(b).toEqual([]);
  });
  it('112: her isabette, ilk taşın türü (eski davranış)', () => {
    const [a = [], b = []] = twice(112);
    expect(a.map((x) => x.type)).toEqual(['fire']);
    expect(b.map((x) => x.type)).toEqual(['fire']);
  });
});

describe('Boss profili YZ alanları (113)', () => {
  it('şema: yeni alanlar geçer; bilinmeyen alan ve yanlış değer reddedilir', () => {
    expect(bossProfilHatalari({ yz: { ucus: false, rol: 'kontrolcu', kaynak: { carpan: 0.5, guclu: { yuvaEnAz: 5, zaman: 'hep' } }, esyaOnceligi: [PEND] } })).toEqual([]);
    expect(bossProfilHatalari({ yz: { kos: true } })).toHaveLength(1);
    expect(bossProfilHatalari({ yz: { rol: 'ninja' } })).toHaveLength(1);
    expect(bossProfilHatalari({ yz: { kaynak: { carpan: 9, guclu: { yuvaEnAz: 0, zaman: 'bazen' }, x: 1 } } })).toHaveLength(3);
    expect(bossProfilHatalari({ yz: { esyaOnceligi: ['yok-boyle-esya'] } })).toHaveLength(1);
    expect(bossProfilHatalari({ yzz: {} })).toHaveLength(1);
  });
  it('rol yalnız 113+ savaşta; Game Master rolü önce', () => {
    const p = { yz: { rol: 'tank' as const } };
    const c = mk('X', { side: 'enemies' });
    expect(withBossProfil(c, p, 112).aiRole).toBeUndefined();
    expect(withBossProfil(c, p, BOSS_ESYA113_VERSION).aiRole).toBe('tank');
    expect(withBossProfil({ ...c, aiRole: 'destek' }, p, BOSS_ESYA113_VERSION).aiRole).toBe('destek');
  });
  it('eşya önceliği: imza eşya düğmesi aday listesinde ve puanına ek alır; 112 savaşında yok', () => {
    const sheet = sheetWith(MONO);
    for (const v of [112, BOSS_ESYA113_VERSION]) {
      const T = bossOf(sheet, 'T', v);
      const s = field([T, hero('A'), hero('B')], { T: o(10, 5), A: o(11, 5), B: o(9, 5) }, 'T', v);
      const sc = scoredCandidates(s, s.combatants.T!).scored;
      const item = sc.filter((c) => c.cmd.type === 'use_feature' && (c.cmd as { feature: string }).feature.includes(MONO));
      if (v === 112) expect(item).toEqual([]);
      else {
        expect(item.length).toBeGreaterThan(0);
        expect(item.every((c) => (c.parts.bossEsya ?? 0) > 0)).toBe(true);
      }
    }
  });
});

void types;
