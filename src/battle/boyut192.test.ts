/**
 * Görev BOYUT-ALT-SINIF (kural sürümü 192): 7. seviyeden paladin (ve bineği) kalıcı bir kademe büyür; yol hep kendi boyuyla, gövde sığdığı
 * yerde büyük. Element Çemberi (Wild Shape yolundan Yırtıcı Biçim ve Elemental Kılık), Vahşi Öfke, Gölge Kılığı, Cin'in lambası. Sahne 3 ft ızgara: Small ve Medium 3, Large 7, Huge 19 altıgen.
 */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import bard from '../../icerik/ek-bard.json';
import druid from '../../icerik/ek-druid.json';
import ranger from '../../icerik/ek-ranger.json';
import warlock from '../../icerik/ek-warlock.json';
import jeton from '../../data/token-sizes.json';
import veri from '../../data/boyut.json';
import { applyPackSubclasses } from '../content/paket';
import { validatePack } from '../content/schema';
import { classData, getMonster, monsters } from '../data';
import { setVarsayilanIzgara } from '../map/maps';
import { hexKey, type Offset } from '../rules/hex';
import { blankCharacter, suggestedScores } from '../rules/builder';
import type { CharacterSheet } from '../rules/stats';
import { tokenScale } from '../ui/tokenSize';
import { bodyOf } from './body';
import { BOYUT3_VERSION, kendiBoy } from './boyutSurum';
import { execute } from './commands';
import { availableForms, sekilEki, shapeLimits, wildShapeFeature } from './druid';
import { combatantFromMonster, combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { GM, mk, P1, sword } from './fixtures';
import { terrainAt } from './movement';
import { applyEvents, replay } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

beforeAll(() => {
  const subs = [];
  for (const pack of [bard, druid, ranger, warlock]) {
    const only = { ...pack, subclasses: pack.subclasses.filter((s) => ['islik-koleji', 'element-cemberi', 'coban', 'cin'].includes(s.id)) };
    const r = validatePack(only, { taken: classData.subclasses.map((s) => s.id), packs: [] });
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    subs.push(...r.pack.subclasses);
  }
  applyPackSubclasses(subs);
});
afterAll(() => applyPackSubclasses([]));
afterEach(() => { setVarsayilanIzgara(1); setDefaultRuleVersion(CURRENT_RULES); });

type Boy = Combatant['size'];
const h = (col: number, row: number): Offset => ({ col, row });
const ALTIGEN: Record<Boy, number> = { T: 1, S: 3, M: 3, L: 7, H: 19, G: 37 };
const PAL = 'oath-of-devotion';

function kisi(classId: string, subclassId: string, level: number, o: { irk?: string; id?: string; classes?: CharacterSheet['classes']; patch?: Partial<Combatant> } = {}): Combatant {
  const sheet = { ...blankCharacter('g').sheet, name: o.id ?? 'Kahraman', raceId: o.irk ?? 'human', classId, subclassId, level, baseScores: suggestedScores(classId), ...(o.classes ? { classes: o.classes } : {}) } as CharacterSheet;
  return { ...combatantFromSheet(sheet, { id: o.id ?? 'A', ownerId: 'p1' }), ...o.patch };
}
const paladin = (level: number, irk = 'human', patch: Partial<Combatant> = {}) => kisi('paladin', PAL, level, { irk, patch });
const at = (id = 'H') => ({ ...combatantFromMonster(getMonster('riding-horse'), { id }), side: 'party' as const, ownerId: 'p1' });
const dusman = (id: string, p: Partial<Combatant> = {}) => mk(id, { side: 'enemies', hp: 60, maxHp: 60, weaponOptions: [sword], ...p });

/** Hepsi olayla yerleşir (gerçek kurulum gibi: her olaydan sonra eşitleme). */
function sahne(kisiler0: Combatant[], yer0: Record<string, Offset>, o: { v?: number; harf?: (x: Offset) => string; harita?: { id: string; variantId: string } } = {}): BattleState {
  setVarsayilanIzgara(2);
  const tek = kisiler0.some((k) => k.side === 'enemies') ? [] : [dusman('E')], kisiler = [...kisiler0, ...tek];
  const yer = tek.length ? { ...yer0, E: h(22, 8) } : yer0;
  const st = startBattle('boy', 'boy', kisiler.map((p) => ({ ...p, pos: null })), () => 0.5, { kuralSurumu: o.v ?? BOYUT3_VERSION, map: o.harita ?? { id: 'col', variantId: 'gunduz' } }).state;
  const tiles = st.map!.tiles.map((t, row) => [...t].map((_, col) => o.harf?.(h(col, row)) ?? '.').join(''));
  const s: BattleState = { ...st, status: 'active', round: 1, order: kisiler.map((p) => p.id), turnIndex: 0, map: { ...st.map!, tiles, objects: [], zones: [] } };
  return Object.entries(yer).reduce((x, [id, to]) => tasi(x, id, to), s);
}
/** Yaratık bu altıgende (olayla; eşitleme çalışır). */
const tasi = (s: BattleState, id: string, to: Offset): BattleState => applyEvents(s, [{ type: 'teleported', actorId: id, from: C(s, id).pos ?? to, to, label: 'test' }]);
const sira = (s: BattleState, id: string): BattleState => ({ ...s, turnIndex: s.order.indexOf(id) });
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const yeniTur = (s: BattleState, id = 'A'): BattleState => ({ ...sira(s, id), combatants: { ...s.combatants, [id]: { ...C(s, id), movementUsed: 0, economy: { ...C(s, id).economy, action: false, bonus: false } } } });
function yap(s: BattleState, cmd: Command): { state: BattleState; events: BattleEvent[] } {
  const r = execute(s, cmd, 'actorId' in cmd && C(s, cmd.actorId)?.ownerId === 'p1' ? P1 : GM, () => 0.5);
  if (!r.ok) throw new Error(r.error);
  expect(replay([{ type: 'battle_started', state: s }, ...r.events])).toEqual(r.state);
  cakismaz(r.state);
  return r;
}
const hata = (s: BattleState, cmd: Command) => { const r = execute(s, cmd, P1, () => 0.5); return r.ok ? null : r.error; };
const yuru = (to: Offset, actorId = 'A'): Command => ({ type: 'move', actorId, to });
const govde = (s: BattleState, id: string) => bodyOf(s, C(s, id)).length;
const boy = (s: BattleState, id = 'A') => C(s, id).size;
/** Hiçbir gövde duvara ya da başka gövdeye binmez. */
function cakismaz(s: BattleState): void {
  const dolu = new Set<string>();
  for (const c of Object.values(s.combatants)) if (c.pos && !c.riding && !c.summon?.gone) for (const x of bodyOf(s, c)) {
    expect(terrainAt(s, x).movement).not.toBe('blocked');
    expect(dolu.has(hexKey(x)), `${c.id} ${hexKey(x)}`).toBe(false);
    dolu.add(hexKey(x));
  }
}
/** Sütun 12–14'te duvar, 5. satırdan başlayan `en` altıgenlik kapı. */
const kapi = (en: number) => (x: Offset) => (x.col >= 12 && x.col <= 14 && !(x.row >= 5 && x.row < 5 + en) ? 's' : '.');

describe('BOYUT-ALT-SINIF: 7. seviyeden paladin', () => {
  it('sürüm ve veri', () => { expect(BOYUT3_VERSION).toBe(192); expect(CURRENT_RULES).toBeGreaterThanOrEqual(192); expect(veri.kalici.seviye).toBe(7); });
  it('6. seviye kendi boyunda, 7. seviye bir kademe büyük (bütün alt sınıflar, hak ve süre yok); jeton boyu', () => {
    const K = jeton.irkKademe as unknown as Record<string, number[]>;
    for (const irk of ['human', 'halfling', 'dwarf', 'goliath']) {
      const alti = sahne([paladin(6, irk)], { A: h(8, 9) }), yedi = sahne([paladin(7, irk)], { A: h(8, 9) });
      const asil = boy(alti), buyuk: Boy = asil === 'S' ? 'M' : 'L';
      expect([irk, C(alti, 'A').esnek, boy(yedi), C(yedi, 'A').esnek, C(yedi, 'A').boyutAsil, govde(yedi, 'A')]).toEqual([irk, undefined, buyuk, asil, asil, ALTIGEN[buyuk]]);
      expect(tokenScale(C(yedi, 'A')) / tokenScale(C(alti, 'A'))).toBeCloseTo((K[irk]?.[1] ?? 1.5) / (K[irk]?.[0] ?? 1), 6);
      cakismaz(yedi);
    }
    for (const alt of ['imza_hizir', 'olmayan-alt-sinif']) expect(kisi('paladin', alt, 7).kaliciBoy).toBe(1);
    expect(kisi('fighter', 'champion', 20).kaliciBoy).toBeUndefined();
  });
  it('çoklu sınıfta paladin seviyesine bakılır', () => {
    const cok = (p: number, f: number) => kisi('paladin', PAL, p + f, { classes: [{ classId: 'paladin', level: p, subclassId: PAL }, { classId: 'fighter', level: f, subclassId: 'champion' }] });
    expect([cok(6, 6).kaliciBoy, cok(7, 1).kaliciBoy]).toEqual([undefined, 1]);
    const s = sahne([cok(7, 1)], { A: h(8, 9) });
    expect(boy(s)).toBe('L');
  });
  it('191 ve altında yok; boss profilli kâğıt düşman büyümez', () => {
    setDefaultRuleVersion(191);
    expect(paladin(20).kaliciBoy).toBeUndefined();
    setDefaultRuleVersion(CURRENT_RULES);
    const boss = { ...paladin(20), side: 'enemies' as const, ownerId: null, bossProfil: {} as Combatant['bossProfil'] };
    expect(boy(sahne([boss, dusman('F', { side: 'party', ownerId: 'p1' })], { A: h(8, 9), F: h(20, 9) }))).toBe('M');
  });
  it('dar geçit: kendi boyuyla geçer, kapıda kendi boyunda durur, öte yanda yine büyür', () => {
    // Medium gövde (3 altıgen) iki altıgenlik kapıdan geçer, Large gövde (7) sığmaz.
    const s = sahne([paladin(7)], { A: h(9, 5) }, { harf: kapi(2) });
    expect(boy(s)).toBe('L');
    const icinde = yap(s, yuru(h(13, 5))).state;
    expect([boy(icinde), C(icinde, 'A').esnek, 'boyutAsil' in C(icinde, 'A')]).toEqual(['M', undefined, false]);
    const ote = yap(icinde, yuru(h(17, 5))).state;
    expect([boy(ote), C(ote, 'A').esnek]).toEqual(['L', 'M']);
    // Tek hamlede de geçer.
    expect(boy(yap(s, yuru(h(17, 5))).state)).toBe('L');
  });
  it('yeri dolunca küçülür, boşalınca büyür; kimse sıkışmaz', () => {
    let s = sahne([paladin(7), dusman('E', { size: 'T' })], { A: h(9, 9), E: h(20, 9) });
    s = tasi(s, 'E', h(8, 9));
    cakismaz(s);
    expect(boy(s)).toBe('M');
    s = tasi(s, 'E', h(20, 9));
    expect(boy(s)).toBe('L');
  });
  it('alçak tavanda büyümez', () => {
    // Han İçi 12 ft: Large (10 ft) sığar; Large Form'lu Goliath'ın Huge boyu (15 ft) sığmaz, kalıcı kademe bekler.
    const s = sahne([paladin(7, 'goliath')], { A: h(9, 5) }, { harita: { id: 'taverna', variantId: 'ic-mekan' } });
    expect(boy(s)).toBe('L');
    const r = yap(s, { type: 'use_feature', actorId: 'A', feature: 'srd19:large-form' } as Command).state;
    expect([boy(r), C(r, 'A').esnek]).toEqual(['L', undefined]);
  });
  it('büyük gövde yeni tehlikeli altıgene uzanmaz', () => {
    const s = sahne([paladin(7)], { A: h(9, 9) }, { harf: (x) => (x.col === 8 ? 'f' : '.') });
    expect(boy(s)).toBe('M');
  });
  it('küçülerek fırsat saldırısından kaçılmaz: büyük gövdenin yanındaki düşman saldırır', () => {
    // Büyük gövde düşmana bitişik, kendi boyundaki gövde değil.
    const s = sahne([paladin(7), dusman('E', { size: 'T' })], { A: h(9, 9), E: h(7, 9) });
    expect(boy(s)).toBe('L');
    const r = yap(s, yuru(h(16, 9)));
    expect(r.events.some((e) => e.type === 'attack_resolved' && e.actorId === 'E')).toBe(true);
  });
  it('en çok +2: kalıcı kademe de sayılır; büyü bitince kalıcı büyüme sürer', () => {
    const W = mk('W', { ownerId: 'p1', hp: 60, maxHp: 60, level: 9, spellNames: ['Enlarge/Reduce'], spellSlots: [4, 4, 4], spellSaveDc: 30, spellAttack: 9, spellMod: 5 });
    let s = sahne([paladin(7, 'goliath', { consumables: { 'potion-of-growth': 1 } }), W], { A: h(13, 5), W: h(3, 5) });
    s = yap(yeniTur(s), { type: 'use_feature', actorId: 'A', feature: 'srd19:large-form' } as Command).state;
    expect([boy(s), C(s, 'A').esnek, C(s, 'A').boyutAsil, govde(s, 'A')]).toEqual(['H', 'L', 'M', 19]);
    s = yap(sira(s, 'W'), { type: 'cast_spell', actorId: 'W', spellName: 'Enlarge/Reduce', slotLevel: 2, targetId: 'A', choice: 'Enlarge' }).state;
    expect([boy(s), C(s, 'A').esnek]).toEqual(['H', undefined]);
    s = applyEvents(s, [{ type: 'effect_ended', targetId: 'A', effectId: 'spells:enlarge-reduce', name: 'x', reason: 'expired' }]);
    expect([boy(s), C(s, 'A').esnek]).toEqual(['H', 'L']);
    s = applyEvents(s, [{ type: 'effect_ended', targetId: 'A', effectId: 'srd19:large-form', name: 'x', reason: 'expired' }]);
    expect([boy(s), C(s, 'A').esnek, C(s, 'A').boyutAsil]).toEqual(['L', 'M', 'M']);
  });
});

describe('BOYUT-ALT-SINIF: binek', () => {
  const steed = (by: string, id = 'H') => ({ ...at(id), summon: { by, spellId: 'find-steed', spell: 'Find Steed', turn: 'after-owner', level: 2, mount: { controlled: true } } }) as unknown as Combatant;
  it('Find Steed bineği hep bir kademe büyük (sahibi 7+ ise), binicisi olmasa da', () => {
    const s = sahne([paladin(7), steed('A')], { A: h(6, 5), H: h(16, 5) });
    expect([boy(s, 'H'), C(s, 'H').esnek, govde(s, 'H')]).toEqual(['H', 'L', 19]);
    const alti = sahne([paladin(6), steed('A')], { A: h(6, 5), H: h(16, 5) });
    expect(boy(alti, 'H')).toBe('L');
  });
  it('başka binek yalnız paladin üstündeyken büyür; binince ve inince kimse düşmez, kimse binmekten kalmaz', () => {
    let s = sahne([paladin(7), at()], { A: h(9, 5), H: h(12, 5) });
    expect([boy(s), boy(s, 'H')]).toEqual(['L', 'L']);
    s = yap(yeniTur(s), { type: 'mount', actorId: 'A', mountId: 'H' }).state;
    expect([C(s, 'A').riding, boy(s), boy(s, 'H'), govde(s, 'H'), kendiBoy(C(s, 'A')), kendiBoy(C(s, 'H'))]).toEqual(['H', 'L', 'H', 19, 'M', 'L']);
    const inis = yap(yeniTur(s), { type: 'dismount', actorId: 'A', to: h(15, 5) }).state;
    expect([C(inis, 'A').riding, boy(inis, 'H'), 'esnek' in C(inis, 'H')]).toEqual([undefined, 'L', false]);
  });
  it('binici ve binek birlikte dar kapıdan geçer: birlikte küçülür, birlikte büyür, binici düşmez', () => {
    let s = sahne([paladin(7), steed('A')], { A: h(4, 6), H: h(8, 6) }, { harf: kapi(3) });
    s = yap(yeniTur(s), { type: 'mount', actorId: 'A', mountId: 'H' }).state;
    expect([C(s, 'A').riding, boy(s), boy(s, 'H'), C(s, 'H').controlledBy]).toEqual(['H', 'L', 'H', 'A']);
    const yeni = (x: BattleState) => yeniTur(yeniTur(x, 'H'));
    const kapida = yap(yeni(s), yuru(h(13, 6))).state;
    expect([C(kapida, 'A').riding, boy(kapida), boy(kapida, 'H')]).toEqual(['H', 'M', 'L']);
    const ote = yap(yeni(kapida), yuru(h(18, 6))).state;
    expect([C(ote, 'A').riding, boy(ote), boy(ote, 'H')]).toEqual(['H', 'L', 'H']);
  });
});

describe('BOYUT-ALT-SINIF: alt sınıflar', () => {
  const ELEMENT = 'pk:element-cemberi/elementel-form:bonus', GOLGE = 'pk:islik-koleji/golge-sureti:bonus', LAMBA = 'pk:cin/cin-kabi-darbe:bonus', DOST = 'pk:coban/sadik-yoldas:eylem';
  const guc = (feature: string, ek: object = {}): Command => ({ type: 'use_feature', actorId: 'A', feature, ...ek }) as Command;
  const druid = (level: number, o: { irk?: string; patch?: Partial<Combatant> } = {}) => kisi('druid', 'element-cemberi', level, o);
  const sekil = (form?: string): Command => ({ type: 'wild_shape', actorId: 'A', ...(form ? { form } : {}) });
  const hak = (s: BattleState) => C(s, 'A').resources.wildShape ?? 0;
  it('Elemental Kılık gerçek dönüşüm: dört elementin AC, hız, saldırı ve özellikleri; bırakınca hepsi geri', () => {
    const s = sahne([druid(10)], { A: h(9, 5) }), once = C(s, 'A');
    const BEKLENEN = {
      'air-elemental': { ac: 15, speed: 10, fly: 90, saldiri: 'Thunderous Slam', hasar: '2d8+5', direnc: 'lightning', bagisik: 'thunder' },
      'earth-elemental': { ac: 17, speed: 30, fly: 0, saldiri: 'Slam', hasar: '2d8+5', bagisik: 'poison' },
      'fire-elemental': { ac: 13, speed: 50, fly: 0, saldiri: 'Burn', hasar: '2d6+3', direnc: 'slashing', bagisik: 'fire' },
      'water-elemental': { ac: 14, speed: 30, fly: 0, saldiri: 'Slam', hasar: '2d8+4', direnc: 'acid', bagisik: 'poison' },
    } as const;
    for (const [id, b] of Object.entries(BEKLENEN)) {
      const r = yap(s, sekil(id)).state, a = C(r, 'A'), m = getMonster(id);
      expect([id, a.ac, a.speed, a.fly, a.size, govde(r, 'A'), a.avatar.src, a.attacksPerAction]).toEqual([id, b.ac, b.speed, b.fly, 'L', 7, `monsters/${id}.webp`, 2]);
      expect([a.weaponOptions[0]!.label, a.weaponOptions[0]!.damage]).toEqual([`${b.saldiri} (${m.name})`, b.hasar]);
      expect(a.immunities).toContain(b.bagisik);
      if ('direnc' in b) expect(a.resistances).toContain(b.direnc);
      // Zihinsel puanlar, can ve büyü yasağı Wild Shape gibi; geçici can Yırtıcı Biçim'le iki kat; iki kullanım.
      expect([a.modifiers.wis, a.modifiers.int, a.hp, a.tempHp, hak(r)]).toEqual([once.modifiers.wis, once.modifiers.int, once.hp, 20, hak(s) - 2]);
      expect([a.modifiers.str, a.modifiers.dex, a.modifiers.con]).toEqual((['str', 'dex', 'con'] as const).map((k) => Math.floor((m.abilities[k] - 10) / 2)));
      expect(hata(yeniTur(r), { type: 'cast_spell', actorId: 'A', spellName: 'Shillelagh', slotLevel: 0 })).not.toBeNull();
      // Eski genel yararlar yok.
      expect(a.effects?.some((e) => e.id.startsWith('pk-bicim:element'))).toBeFalsy();
      expect(tokenScale(a)).toBe((jeton.scale as Record<string, number>).L);
      const c = C(yap(yeniTur(r), sekil()).state, 'A');
      expect([c.shape, c.ac, c.speed, c.fly, c.size, c.avatar, c.weaponOptions, c.immunities, c.resistances]).toEqual([undefined, once.ac, once.speed, once.fly, once.size, once.avatar, once.weaponOptions, once.immunities, once.resistances]);
    }
  });
  it('Hava uçar, Toprak kazar ve kayanın içinden geçer, Su yüzer; Ateşin aurası biçimle başlar ve biter', () => {
    const s = sahne([druid(10), dusman('E')], { A: h(9, 5), E: h(20, 5) });
    const hava = yap(yeniTur(yap(s, sekil('air-elemental')).state), { type: 'move', actorId: 'A', to: h(15, 5), toFt: 20 }).state;
    expect([C(hava, 'A').altitudeFt, C(hava, 'A').pos]).toEqual([20, h(15, 5)]);
    const toprak = C(yap(s, sekil('earth-elemental')).state, 'A');
    expect([toprak.burrowFt, toprak.senses?.tremorsense, toprak.effects?.some((e) => e.phase)]).toEqual([30, 60, true]);
    expect(C(yap(s, sekil('water-elemental')).state, 'A').swimFt).toBe(90);
    const ates = yap(s, sekil('fire-elemental')).state, aura = (x: BattleState) => (x.map!.zones ?? []).filter((z) => z.bicim).map((z) => z.name);
    expect([aura(s), aura(ates), aura(yap(yeniTur(ates), sekil()).state)]).toEqual([[], ['Fire Aura'], []]);
  });
  it('0 HP ve Incapacitated biçimi bitirir (Wild Shape çıkış kuralı)', () => {
    const r = yap(sahne([druid(10), dusman('E')], { A: h(9, 5), E: h(12, 5) }), sekil('water-elemental')).state;
    const sifir = { ...r, combatants: { ...r.combatants, A: { ...C(r, 'A'), hp: 1, tempHp: 0 } } };
    const d = execute(sifir, { type: 'adjust_hp', targetId: 'A', hp: 0 }, GM, () => 0.5);
    if (!d.ok) throw new Error(d.error);
    expect([C(d.state, 'A').hp, C(d.state, 'A').shape, boy(d.state), C(d.state, 'A').ac]).toEqual([0, undefined, 'M', C(sahne([druid(10)], { A: h(9, 5) }), 'A').ac]);
    const s = execute(r, { type: 'set_condition', targetId: 'A', condition: 'Stunned', present: true }, GM, () => 0.5);
    if (!s.ok) throw new Error(s.error);
    expect(C(s.state, 'A').shape).toBeUndefined();
  });
  it('hak yetmiyorsa ya da Large gövde sığmıyorsa red, hak harcanmaz; dar yerde kayarak sığar', () => {
    const tek = sahne([druid(10, { patch: {} })], { A: h(9, 5) });
    const az = { ...tek, combatants: { ...tek.combatants, A: { ...C(tek, 'A'), resources: { ...C(tek, 'A').resources, wildShape: 1 } } } };
    expect(hata(az, sekil('air-elemental'))).toBe('Elemental Kılık: 2 Wild Shape hakkı gerekir (1 kaldı).');
    const dar = sahne([druid(10)], { A: h(9, 5) }, { harf: (x) => (x.row >= 5 && x.row <= 6 ? '.' : 's') });
    expect(hata(dar, sekil('air-elemental'))).toBe('Air Elemental: gövdesi buraya sığmıyor.');
    // Duvar dibinde gövde bir altıgen kayar.
    const dip = sahne([druid(10)], { A: h(9, 5) }, { harf: (x) => (x.row < 5 ? 's' : '.') }), r = yap(dip, sekil('air-elemental'));
    expect([boy(r.state), C(r.state, 'A').pos === C(dip, 'A').pos, r.events.some((e) => e.type === 'shape_changed' && !!e.at)]).toEqual(['L', false, true]);
  });
  it('sıradan hayvan biçiminin gövdesi de sığmalı (191: duvarın içine taşıyordu)', () => {
    const dar = (v: number) => { setDefaultRuleVersion(v); return sahne([druid(9)], { A: h(9, 5) }, { v, harf: (x) => (x.row >= 5 && x.row <= 6 ? '.' : 's') }); };
    const kayit = (s: BattleState) => ({ ...s, combatants: { ...s.combatants, A: { ...C(s, 'A'), wildShapeForms: ['brown-bear'] } } });
    expect(hata(kayit(dar(192)), sekil('brown-bear'))).toBe('Brown Bear: gövdesi buraya sığmıyor.');
    const eski = execute(kayit(dar(191)), sekil('brown-bear'), { playerId: 'p1', isGm: true }, () => 0.5);
    if (!eski.ok) throw new Error(eski.error);
    expect(bodyOf(eski.state, C(eski.state, 'A')).some((x) => terrainAt(eski.state, x).movement === 'blocked')).toBe(true);
  });
  it('Yırtıcı Biçim: en yüksek CR = Druid seviyesi / 3 (normal sınırdan düşük olmaz), geçici can iki kat', () => {
    const cr = (lv: number, alt = 'element-cemberi') => { const c = kisi('druid', alt, lv), s = startBattle('x', 'x', [c, dusman('E')], () => 0.5, { kuralSurumu: 192 }).state, x = C(s, 'A'); return shapeLimits(wildShapeFeature(x)!, lv, sekilEki(x))!.maxCr; };
    expect([3, 5, 6, 9, 14, 20].map((n) => cr(n))).toEqual([1, 1, 2, 3, 4, 6]);
    expect([3, 8].map((n) => cr(n, 'circle-of-the-land'))).toEqual([0.25, 1]);
    const s = sahne([druid(9)], { A: h(9, 5) });
    expect(availableForms(monsters, C(s, 'A'), 192).map((m) => m.id)).toContain(monsters.find((m) => m.cr === '3' && m.id === 'giant-scorpion')!.id);
    const r = yap(s, sekil('giant-scorpion')).state;
    expect([C(r, 'A').shape?.form, C(r, 'A').tempHp, hak(r)]).toEqual(['giant-scorpion', 18, hak(s) - 1]);
    // Eski +1 AC düğmesi yok.
    expect(C(r, 'A').features?.some((f) => f.key === 'pk:element-cemberi/savas-donusumu:bonus')).toBe(true);
    expect(C(r, 'A').ac).toBe(getMonster('giant-scorpion').ac);
  });
  it('biçimdeyken bonus eylemle yuva harcayıp yuva seviyesi başına 1d8 can', () => {
    const YUVA = (amount?: number): Command => guc('pk:element-cemberi/savas-donusumu:bonus', amount ? { amount } : {});
    const s0 = sahne([druid(9)], { A: h(9, 5) }), s = { ...s0, combatants: { ...s0.combatants, A: { ...C(s0, 'A'), hp: 20 } } };
    expect(hata(s, YUVA(3))).not.toBeNull();
    const b = yeniTur(yap(s, sekil('giant-scorpion')).state), slot = C(b, 'A').spellSlots;
    const r = yap(b, YUVA(3));
    // rng 0,5 → d8 = 5.
    expect([C(r.state, 'A').hp, C(r.state, 'A').spellSlots[2], C(r.state, 'A').economy.bonus, C(r.state, 'A').shape?.form]).toEqual([35, slot[2]! - 1, true, 'giant-scorpion']);
    expect(hata(b, YUVA())).not.toBeNull();
    expect(hata(b, YUVA(9))).not.toBeNull();
    const dolu = { ...b, combatants: { ...b.combatants, A: { ...C(b, 'A'), hp: C(b, 'A').maxHp } } };
    expect(hata(dolu, YUVA(1))).toBe('Yırtıcı Biçim: canın dolu.');
  });
  it('Vahşi Öfke: 11. seviyede çağrılan yoldaş kalıcı bir kademe büyük, 10. seviyede değil', () => {
    for (const [lv, beklenen] of [[10, 'M'], [11, 'L']] as const) {
      const r = yap(sahne([kisi('ranger', 'coban', lv)], { A: h(9, 9) }), guc(DOST)).state;
      const y = Object.values(r.combatants).find((c) => c.summon?.by === 'A') as Combatant;
      expect([lv, y.size, y.kaliciBoy]).toEqual([lv, beklenen, lv === 11 ? 1 : undefined]);
    }
  });
  it('Gölge Kılığı: süzülürken bir kademe küçük', () => {
    const s = sahne([kisi('bard', 'islik-koleji', 6)], { A: h(9, 9) }), r = yap(s, guc(GOLGE)).state;
    expect([boy(r), C(r, 'A').boyutAsil, tokenScale(C(r, 'A')) < tokenScale(C(s, 'A'))]).toEqual(['S', 'M', true]);
    const b = applyEvents(r, C(r, 'A').effects!.filter((e) => e.id.startsWith('pk:')).map((e) => ({ type: 'effect_ended', targetId: 'A', effectId: e.id, name: 'x', reason: 'expired' }) as BattleEvent));
    expect([boy(b), 'boyutAsil' in C(b, 'A')]).toEqual(['M', false]);
  });
  it("Cin'in lambası: Tiny, yerinden kıpırdamaz, eylemsiz, saldırılar dezavantajlı; sonraki turunun başında çıkar, yeri doluysa en yakın boş yer", () => {
    let s = sahne([kisi('warlock', 'cin', 3), dusman('E')], { A: h(9, 9), E: h(20, 9) });
    const hak = C(s, 'A').resources[Object.keys(C(s, 'A').resources).find((k) => k.endsWith('lamba')) ?? ''];
    expect(hak).toBe(C(s, 'A').proficiency);
    s = yap(s, guc(LAMBA)).state;
    expect([boy(s), govde(s, 'A')]).toEqual(['T', 1]);
    expect(hata(s, yuru(h(5, 9)))).not.toBeNull();
    expect(hata(s, { type: 'attack', actorId: 'A', targetId: 'E', option: C(s, 'A').weaponOptions[0]! })).not.toBeNull();
    expect(hata(s, { type: 'cast_spell', actorId: 'A', spellName: 'Eldritch Blast', slotLevel: 0, targetId: 'E' })).not.toBeNull();
    // Büyüme lambada işlemez.
    expect(C(s, 'A').effects!.some((e) => e.attackedDis)).toBe(true);
    // Düşman boşalan altıgenlere yerleşir.
    s = yap(s, { type: 'end_turn', actorId: 'A' }).state;
    s = tasi(s, 'E', h(11, 9));
    const r = yap(s, { type: 'end_turn', actorId: 'E' }).state;
    expect([boy(r), govde(r, 'A'), C(r, 'A').effects?.some((e) => e.id.startsWith('pk-bicim:lamba'))]).toEqual(['M', 3, false]);
  });
  it('191 savaşında dördü eskisi gibi', () => {
    setDefaultRuleVersion(191);
    const d = sahne([kisi('druid', 'element-cemberi', 10)], { A: h(9, 9) }, { v: 191 }), r = yap(d, guc(ELEMENT)).state;
    expect([boy(r), C(r, 'A').shape, C(r, 'A').ac, C(r, 'A').effects!.find((e) => e.id === 'pk-bicim:element:A')]).toMatchObject(['M', undefined, C(d, 'A').ac, { fly: 30, resist: ['fire', 'cold', 'lightning'] }]);
    expect(hata(d, sekil('air-elemental'))).not.toBeNull();
    const y0 = yap(d, guc('pk:element-cemberi/savas-donusumu:bonus')).state;
    expect([C(y0, 'A').tempHp, C(y0, 'A').effects!.find((e) => e.id === 'pk-bicim:savas:A')?.ac, sekilEki(C(d, 'A'))]).toEqual([20, 1, {}]);
    const i = yap(sahne([kisi('bard', 'islik-koleji', 6)], { A: h(9, 9) }, { v: 191 }), guc(GOLGE)).state;
    expect(boy(i)).toBe('M');
    expect(hata(sahne([kisi('warlock', 'cin', 3)], { A: h(9, 9) }, { v: 191 }), guc(LAMBA))).not.toBeNull();
    const y = Object.values(yap(sahne([kisi('ranger', 'coban', 11)], { A: h(9, 9) }, { v: 191 }), guc(DOST)).state.combatants).find((c) => c.summon) as Combatant;
    expect([y.size, 'kaliciBoy' in y]).toEqual(['M', false]);
  });
});
