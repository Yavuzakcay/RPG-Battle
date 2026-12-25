/**
 * Görev BOYUT-GERCEK-2 (kural sürümü 190): büyüme asıl boyuttan kademe (iksirler, Dev Duruşu, paketin `boyut` ilkeli), toplam en çok +2,
 * iksir ↔ Enlarge/Reduce aynı etki; Titan Süvarisi ejderhayı büyütür; Korku Kılığı yalnız dikey boyu uzatır. Sahne 3 ft ızgara
 * (`boyut189.test.ts` ile aynı): Small ve Medium 3, Large 7, Huge 19 altıgen.
 */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import barbarian from '../../icerik/ek-barbarian.json';
import fighter from '../../icerik/ek-fighter.json';
import ranger from '../../icerik/ek-ranger.json';
import sorcerer from '../../icerik/ek-sorcerer.json';
import warlock from '../../icerik/ek-warlock.json';
import irklar from '../../data/races.json';
import jeton from '../../data/token-sizes.json';
import { applyPackSubclasses } from '../content/paket';
import { validatePack } from '../content/schema';
import { classData } from '../data';
import { setVarsayilanIzgara } from '../map/maps';
import { hexKey, type Offset } from '../rules/hex';
import { blankCharacter, suggestedScores } from '../rules/builder';
import type { CharacterSheet } from '../rules/stats';
import { donusumPlan } from '../ui/fx/donusum';
import { tokenScale, uzunOf } from '../ui/tokenSize';
import { bodyHeightFt, eyeFt } from './altitude';
import { bodyOf } from './body';
import { adimliBoyut, BOYUT2_VERSION } from './boyutSurum';
import { featureProblem } from './divine';
import { execute } from './commands';
import { lineOfFire, sightBlockedBetween } from './cover';
import { combatantFromSheet, startBattle } from './create';
import { GM, mk, P1, sword } from './fixtures';
import { terrainAt } from './movement';
import { boyutEngeli } from './paket';
import { applyEvents, replay, speedHexes } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

beforeAll(() => {
  const subs = [];
  for (const pack of [barbarian, fighter, ranger, sorcerer, warlock]) {
    const only = { ...pack, subclasses: pack.subclasses.filter((s) => ['heybet-yolu', 'pehlivan', 'ejder-muhafizi', 'titan-kani', 'gulyabani'].includes(s.id)) };
    const r = validatePack(only, { taken: classData.subclasses.map((s) => s.id), packs: [] });
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    subs.push(...r.pack.subclasses);
  }
  applyPackSubclasses(subs);
});
afterAll(() => applyPackSubclasses([]));
afterEach(() => { setVarsayilanIzgara(1); });

type Boy = Combatant['size'];
const h = (col: number, row: number): Offset => ({ col, row });
const IRKLAR = (irklar as unknown as { races?: Array<{ id: string }> }).races ?? (irklar as unknown as Array<{ id: string }>);
const SIRA: Boy[] = ['T', 'S', 'M', 'L', 'H', 'G'];
const ALTIGEN: Record<Boy, number> = { T: 1, S: 3, M: 3, L: 7, H: 19, G: 37 };
const PARANOYA = 'pk:heybet-yolu/ulu-sal-paranoya:bonus', KUDRET = 'pk:heybet-yolu/ulu-sal-kudret:bonus', TITAN = 'pk:pehlivan/run-ustaligi-dev-heybeti:bonus',
  BASPEHLIVAN = 'pk:pehlivan/kudretli-titan:bonus', SUVARI = 'pk:ejder-muhafizi/titan-suvarisi:bonus', CAGIR = 'pk:ejder-muhafizi/ejderha-yoldasi:eylem',
  MONOLIT = 'pk:titan-kani/monolit-sureti:bonus', KILIK = 'pk:gulyabani/dehset-sureti:bonus', LF = 'srd19:large-form', BUYU = 'spells:enlarge-reduce',
  BUYUME = 'item:potion-of-growth', KUCULME = 'item:potion-of-diminution';

function kisi(raceId: string, classId: string, subclassId: string, level: number, patch: Partial<Combatant> = {}): Combatant {
  const c = combatantFromSheet({ ...blankCharacter('g').sheet, name: 'Kahraman', raceId, classId, subclassId, level, baseScores: suggestedScores(classId) } as CharacterSheet, { id: 'A', ownerId: 'p1' });
  return { ...c, consumables: { 'potion-of-growth': 3, 'potion-of-diminution': 3 }, ...patch };
}
const OFKE = { rage: { until: 99 } } as unknown as Partial<Combatant>;
const barbar = (irk: string, level = 14) => kisi(irk, 'barbarian', 'heybet-yolu', level, OFKE);
const buyucu = () => mk('W', { ownerId: 'p1', hp: 60, maxHp: 60, level: 9, spellNames: ['Enlarge/Reduce'], spellSlots: [4, 4, 4], spellSaveDc: 30, spellAttack: 9, spellMod: 5 });
const dusman = (id: string, p: Partial<Combatant> = {}) => mk(id, { side: 'enemies', hp: 60, maxHp: 60, weaponOptions: [sword], ...p });

/** Düşman verilmezse uzağa bir tane konur (savaş bitmesin). */
function sahne(kisiler0: Combatant[], yer0: Record<string, Offset>, o: { v?: number; harf?: (x: Offset) => string; izgara?: 1 | 2; harita?: { id: string; variantId: string } } = {}): BattleState {
  setVarsayilanIzgara(o.izgara ?? 2);
  const tek = kisiler0.some((k) => k.side === 'enemies') ? [] : [dusman('E')], kisiler = [...kisiler0, ...tek];
  const yer = tek.length ? { ...yer0, E: o.izgara === 1 ? h(13, 3) : h(22, 7) } : yer0;
  const st = startBattle('boy', 'boy', kisiler.map((p) => ({ ...p, pos: null })), () => 0.5, { kuralSurumu: o.v ?? BOYUT2_VERSION, map: o.harita ?? { id: 'col', variantId: 'gunduz' } }).state;
  const tiles = st.map!.tiles.map((t, row) => [...t].map((_, col) => o.harf?.(h(col, row)) ?? '.').join(''));
  return { ...st, status: 'active', round: 1, order: kisiler.map((p) => p.id), turnIndex: 0, map: { ...st.map!, tiles, objects: [], zones: [] },
    combatants: Object.fromEntries(Object.entries(st.combatants).map(([id, c]) => [id, { ...c, pos: yer[id] ?? null }])) };
}
const sira = (s: BattleState, id: string): BattleState => ({ ...s, turnIndex: s.order.indexOf(id) });
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
/** Yeni tur: ekonomi tazelenir. */
const taze = (s: BattleState, id = 'A'): BattleState => ({ ...sira(s, id), combatants: { ...s.combatants, [id]: { ...C(s, id), economy: { ...C(s, id).economy, action: false, bonus: false } } } });
function yap(s: BattleState, cmd: Command): { state: BattleState; events: BattleEvent[] } {
  const r = execute(s, cmd, 'actorId' in cmd && C(s, cmd.actorId)?.ownerId === 'p1' ? P1 : GM, () => 0.5);
  if (!r.ok) throw new Error(r.error);
  // Replay: olaylar baştan oynatılınca aynı durum.
  expect(replay([{ type: 'battle_started', state: s }, ...r.events])).toEqual(r.state);
  return r;
}
const hata = (s: BattleState, cmd: Command) => { const r = execute(s, cmd, P1, () => 0.5); return r.ok ? null : r.error; };
const guc = (feature: string, ek: object = {}): Command => ({ type: 'use_feature', actorId: 'A', feature, ...ek }) as Command;
const ic = (itemId: string, targetId = 'A'): Command => ({ type: 'use_item', actorId: 'A', itemId, targetId }) as Command;
const buyu = (targetId: string, choice: 'Enlarge' | 'Reduce'): Command => ({ type: 'cast_spell', actorId: 'W', spellName: 'Enlarge/Reduce', slotLevel: 2, targetId, choice, crossSide: true });
const bitir = (s: BattleState, id: string, effectId: string) => applyEvents(s, [{ type: 'effect_ended', targetId: id, effectId, name: 'x', reason: 'expired' }]);
const govde = (s: BattleState, id: string) => bodyOf(s, C(s, id)).length;
const olcek = (s: BattleState, id = 'A') => tokenScale(C(s, id));
const etki = (s: BattleState, id: string, eid: string) => C(s, id).effects?.find((e) => e.id === eid);
const koridor = (en: number) => (x: Offset) => (x.row >= 7 && x.row < 7 + en ? '.' : 's');
/** Hiçbir gövde duvara ya da başka gövdeye binmez. */
function cakismaz(s: BattleState): void {
  const dolu = new Set<string>();
  for (const c of Object.values(s.combatants)) if (c.pos && !c.riding && !c.summon?.gone) for (const x of bodyOf(s, c)) {
    expect(terrainAt(s, x).movement).not.toBe('blocked');
    expect(dolu.has(hexKey(x)), `${c.id} ${hexKey(x)}`).toBe(false);
    dolu.add(hexKey(x));
  }
}

describe('BOYUT-GERCEK-2: kademeler', () => {
  it('sürüm', () => { expect(BOYUT2_VERSION).toBe(190); expect(CURRENT_RULES).toBeGreaterThanOrEqual(BOYUT2_VERSION); });
  it('bütün ırklar: +1 (iksir, Ulu\'sal Paranoya), +2 (Ulu\'sal Kudret), −1 (Diminution); gövde ve jeton ölçeği, bitince asıl', () => {
    const O = jeton.scale as Record<Boy, number>, R = jeton.race as Record<string, number>, K = jeton.irkKademe as unknown as Record<string, number[]>;
    for (const { id: irk } of IRKLAR) {
      const s = sahne([barbar(irk), dusman('E')], { A: h(14, 9), E: h(22, 3) }), asil = C(s, 'A').size, i = SIRA.indexOf(asil);
      for (const [cmd, eid, n] of [[ic('potion-of-growth'), BUYUME, 1], [guc(PARANOYA), 'paket', 1], [guc(KUDRET), 'paket', 2], [ic('potion-of-diminution'), KUCULME, -1]] as const) {
        const r = yap(s, cmd).state, to = SIRA[i + n] as Boy;
        expect([irk, n, C(r, 'A').size, C(r, 'A').boyutAsil, govde(r, 'A')]).toEqual([irk, n, to, asil, ALTIGEN[to]]);
        cakismaz(r);
        const beklenen = (n > 0 ? K[irk]?.[n] : undefined) ?? (R[irk] ?? 1) * (O[to] / O[asil]);
        expect(olcek(r), `${irk} ${n}`).toBeCloseTo(beklenen, 6);
        const e = eid === 'paket' ? C(r, 'A').effects!.find((x) => x.k109?.sizeStep !== undefined)!.id : eid;
        const b = bitir(r, 'A', e);
        expect([C(b, 'A').size, 'boyutAsil' in C(b, 'A'), olcek(b)]).toEqual([asil, false, olcek(s)]);
      }
    }
  });
  it('kullanıcı tablosu: Halfling, Gnome 0,5 / 0,75 / 1; Dwarf 0,75 / 1 / 1,5; İnsan 1 / 1,5 / 2; Goliath 1,4 / 2,1 / 2,8', () => {
    const satir = (irk: string) => { const s = sahne([barbar(irk)], { A: h(14, 9) }); return [s, yap(s, guc(PARANOYA)).state, yap(s, guc(KUDRET)).state].map((x) => [C(x, 'A').size, Number(olcek(x).toFixed(2))].join(' ')); };
    expect(['halfling', 'gnome', 'dwarf', 'human', 'goliath'].map(satir)).toEqual([['S 0.5', 'M 0.75', 'L 1'], ['S 0.5', 'M 0.75', 'L 1'], ['M 0.75', 'L 1', 'H 1.5'], ['M 1', 'L 1.5', 'H 2'], ['M 1.4', 'L 2.1', 'H 2.8']]);
  });
  it('aynı alt sınıfın +1 ve +2 hâli toplanmaz, büyüğü geçerli; biri bitince öteki kalır', () => {
    let s = yap(sahne([barbar('human')], { A: h(14, 9) }), guc(PARANOYA)).state;
    s = yap(taze(s), guc(KUDRET)).state;
    expect(C(s, 'A').size).toBe('H');
    const kudret = C(s, 'A').effects!.find((e) => e.size === 2)!.id, paranoya = C(s, 'A').effects!.find((e) => e.size === 1)!.id;
    expect([C(bitir(s, 'A', kudret), 'A').size, C(bitir(s, 'A', paranoya), 'A').size]).toEqual(['L', 'H']);
  });
  it('toplam en çok +2: Large Form + Enlarge + alt sınıf; biri bitince ötekiler sürer', () => {
    let s = yap(sahne([barbar('goliath'), buyucu(), dusman('E')], { A: h(14, 9), W: h(4, 3), E: h(22, 3) }), guc(LF)).state;
    s = yap(sira(s, 'W'), buyu('A', 'Enlarge')).state;
    s = yap(taze(s), guc(KUDRET)).state;
    expect([C(s, 'A').size, C(s, 'A').effects!.filter((e) => e.k109?.sizeStep).length]).toEqual(['H', 3]);
    expect(C(bitir(s, 'A', LF), 'A').size).toBe('H');
    expect(C(bitir(bitir(s, 'A', LF), 'A', BUYU), 'A').size).toBe('H');
    const a = [{ id: LF, k109: { sizeStep: 1 } }, { id: BUYU, k109: { sizeStep: -1 } }] as unknown as Combatant['effects'];
    expect([adimliBoyut('M', a), adimliBoyut('H', [{ id: 'x', k109: { sizeStep: 2 } }] as unknown as Combatant['effects']), adimliBoyut('G', [{ id: 'x', k109: { sizeStep: 2 } }] as unknown as Combatant['effects'])]).toEqual(['M', 'G', 'G']);
  });
  it('hasar, erişim ve hız yalnız bir kez (189 ile aynı)', () => {
    for (const g of [PARANOYA, KUDRET]) {
      const kur = (v: number) => yap(sahne([barbar('human'), dusman('E')], { A: h(14, 9), E: h(22, 3) }, { v }), guc(g)).state;
      const yeni = kur(190), eski = kur(189), al = (s: BattleState) => C(s, 'A').effects!.filter((e) => e.size).map((e) => [e.hitDie, e.reachPlus, e.until]);
      expect(al(yeni)).toEqual(al(eski));
      expect(speedHexes(C(yeni, 'A'), yeni)).toBe(speedHexes(C(eski, 'A'), eski));
    }
  });
});

describe('BOYUT-GERCEK-2: iksir ve Enlarge/Reduce aynı etki', () => {
  const kur = () => sahne([barbar('human'), buyucu(), dusman('E')], { A: h(14, 9), W: h(4, 3), E: h(22, 3) });
  it('üst üste binmez: son yapılan işler, öncekinin yararı bekler ve sonuncu bitince geri gelir', () => {
    let s = yap(sira(kur(), 'W'), buyu('A', 'Enlarge')).state;
    s = yap(taze(s), ic('potion-of-growth')).state;
    expect([C(s, 'A').size, etki(s, 'A', BUYU)!.hitDie, etki(s, 'A', BUYU)!.saveAdv, etki(s, 'A', BUYUME)!.hitDie]).toEqual(['L', undefined, undefined, '1d4']);
    const b = bitir(s, 'A', BUYUME);
    expect([C(b, 'A').size, etki(b, 'A', BUYU)!.hitDie, etki(b, 'A', BUYU)!.saveAdv, etki(b, 'A', BUYU)!.golge]).toEqual(['L', '1d4', ['str'], undefined]);
    expect(C(bitir(b, 'A', BUYU), 'A').size).toBe('M');
    expect('boyutAsil' in C(bitir(bitir(s, 'A', BUYU), 'A', BUYUME), 'A')).toBe(false);
  });
  it('Reduce üstüne Growth: Large; Growth üstüne Diminution: Small; büyücünün konsantrasyonu bozulunca iksir sürer', () => {
    let s = yap(sira(kur(), 'W'), buyu('A', 'Reduce')).state;
    s = yap(taze(s), ic('potion-of-growth')).state;
    expect(C(s, 'A').size).toBe('L');
    const k = applyEvents(s, [{ type: 'concentration_ended', actorId: 'W', label: 'Enlarge/Reduce' }]);
    expect([C(k, 'A').size, etki(k, 'A', BUYU)]).toEqual(['L', undefined]);
    const d = yap(taze(s), ic('potion-of-diminution')).state;
    expect([C(d, 'A').size, C(d, 'A').effects!.filter((e) => e.golge).length]).toEqual(['S', 2]);
    // Sıra geri sarılır: önce Growth, sonra Reduce.
    const g = bitir(d, 'A', KUCULME);
    expect([C(g, 'A').size, C(bitir(g, 'A', BUYUME), 'A').size]).toEqual(['L', 'S']);
  });
});

describe('BOYUT-GERCEK-2: yer', () => {
  it('başka yararı da olan güç sığabildiği en büyük boyutla çalışır, hakkı harcar', () => {
    const pehlivan = () => kisi('human', 'fighter', 'pehlivan', 18);
    const dene = (en: number) => { const s = sahne([pehlivan()], { A: h(12, 7) }, { harf: koridor(en) }); const r = yap(s, guc(BASPEHLIVAN)); return { a: C(r.state, 'A'), once: C(s, 'A'), r }; };
    const kaynak = Object.keys(dene(9).once.resources).find((k) => k.includes('pehlivan'))!;
    for (const [en, boy] of [[9, 'H'], [4, 'L'], [2, 'M']] as const) {
      const { a, once, r } = dene(en);
      expect([en, a.size, a.effects!.find((e) => e.size)!.hitDie, once.resources[kaynak]! - a.resources[kaynak]!]).toEqual([en, boy, '1d10', 1]);
      expect(r.events.filter((e) => e.type === 'map_note').map((e) => (e as { text: string }).text)).toEqual(boy === 'H' ? [] : [boy === 'L' ? 'Başpehlivan: Kahraman için yer dar, bir kademe büyüdü.' : 'Başpehlivan: Kahraman için büyüyecek yer yok, boyutu değişmedi.']);
      cakismaz(r.state);
    }
    // Monolit Sureti: dar yerde direnç yine işler.
    const m = yap(sahne([kisi('human', 'sorcerer', 'titan-kani', 14)], { A: h(12, 7) }, { harf: koridor(2) }), guc(MONOLIT)).state;
    expect([C(m, 'A').size, C(m, 'A').effects!.some((e) => e.resist?.includes('slashing'))]).toEqual(['M', true]);
    // Dar yerde içilen iksir: boy aynı, zar ve avantaj işler; bitince iz kalmaz.
    const g = yap(sahne([barbar('human')], { A: h(12, 7) }, { harf: koridor(2) }), ic('potion-of-growth')).state;
    expect([C(g, 'A').size, etki(g, 'A', BUYUME)!.hitDie, 'boyutAsil' in C(bitir(g, 'A', BUYUME), 'A')]).toEqual(['M', '1d4', false]);
  });
  it('alçak tavan (Kasaba Lağımı, 10 ft): +2 isteyen Large boyda kalır', () => {
    const s = sahne([barbar('human')], { A: h(4, 3) }, { izgara: 1, harita: { id: 'kasaba-lagim', variantId: 'karanlik' } });
    expect(C(yap(s, guc(KUDRET)).state, 'A').size).toBe('L');
  });
  it('binek: iksirle büyüyen binici Large attan iner, Huge bineğin üstünde kalır', () => {
    const bin = (size: Boy) => { const s = sahne([barbar('human'), mk('H', { ownerId: 'p1', size, speed: 60, hp: 60, maxHp: 60 })], { A: h(14, 9), H: h(14, 9) });
      return { ...s, combatants: { ...s.combatants, A: { ...C(s, 'A'), riding: 'H' }, H: { ...C(s, 'H'), rider: 'A' } } }; };
    const l = yap(bin('L'), ic('potion-of-growth')).state, g = yap(bin('H'), ic('potion-of-growth')).state;
    expect([C(l, 'A').size, C(l, 'A').riding, C(g, 'A').size, C(g, 'A').riding]).toEqual(['L', undefined, 'L', 'H']);
    cakismaz(l);
  });
});

describe('BOYUT-GERCEK-2: Large Form eylemsiz biter', () => {
  it('bonus eylem harcanmışken de; etkin değilken nedenini yazar', () => {
    const s = sahne([barbar('goliath')], { A: h(14, 9) });
    expect(hata(s, guc(LF, { choice: 'end' }))).toBe('Large Form etkin değil.');
    const f = yap(s, guc(LF)).state, son = yap(f, guc(LF, { choice: 'end' })).state;
    expect([C(f, 'A').economy.bonus, C(son, 'A').size, etki(son, 'A', LF), C(son, 'A').economy.action]).toEqual([true, 'M', undefined, false]);
    expect(hata(yap(sahne([barbar('goliath')], { A: h(14, 9) }, { v: 189 }), guc(LF)).state, guc(LF, { choice: 'end' }))).not.toBeNull();
  });
});

describe('BOYUT-GERCEK-2: Ejder Muhafızı', () => {
  const muhafiz = (level: number) => kisi('human', 'ranger', 'ejder-muhafizi', level);
  const cagir = (level: number, o: Parameters<typeof sahne>[2] = {}) => { const s = yap(sahne([muhafiz(level), dusman('E')], { A: h(14, 9), E: h(22, 3) }, o), guc(CAGIR)).state;
    return { s, id: Object.values(s.combatants).find((c) => c.summon)!.id }; };
  it('ejderha 3. seviyede Small, 7. seviyede Medium', () => {
    expect([3, 6, 7, 15].map((n) => { const { s, id } = cagir(n); return C(s, id).size; })).toEqual(['S', 'S', 'M', 'M']);
    const { s, id } = cagir(7, { v: 189 });
    expect(C(s, id).size).toBe('S');
  });
  it('Titan Süvarisi: ejderha Large olur ve uçar, karakterin boyu değişmez; ejderha savaşta değilse neden, bonus eylem harcanmaz', () => {
    const yok = sahne([muhafiz(15), dusman('E')], { A: h(14, 9), E: h(22, 3) });
    expect(hata(yok, guc(SUVARI))).toBe('Titan Süvarisi: Küçük Ejderha savaşta değil.');
    const f = C(yok, 'A').features!.find((x) => x.key === SUVARI)!;
    expect(boyutEngeli(yok, C(yok, 'A'), f)).toBe('Titan Süvarisi: Küçük Ejderha savaşta değil.');
    const { s, id } = cagir(15);
    const r = yap(taze(s), guc(SUVARI)), d = C(r.state, id);
    expect([d.size, d.boyutAsil, d.fly, C(r.state, 'A').size, C(r.state, 'A').effects?.some((e) => e.size)]).toEqual(['L', 'M', 30, 'M', false]);
    expect(donusumPlan(r.events, s, r.state).map((x) => [x.id, x.tur])).toEqual([[id, 'boy']]);
    cakismaz(r.state);
    // Ejderhanın büyüyecek yeri yok: tek yararı büyütmek olan güç reddedilir.
    const dar = { ...taze(s), map: { ...s.map!, tiles: s.map!.tiles.map((t, row) => [...t].map((_, col) => (bodyOf(s, C(s, id)).some((x) => x.col === col && x.row === row) || col > 22 ? '.' : 's')).join('')) } };
    expect(hata(dar, guc(SUVARI))).toBe('Titan Süvarisi: burada büyüyecek yer yok.');
    // 189: etki karakterde, etiket.
    const { s: e } = cagir(15, { v: 189 });
    expect(C(yap(taze(e), guc(SUVARI)).state, 'A').effects!.some((x) => x.size === 1)).toBe(true);
  });
});

describe('BOYUT-GERCEK-2: Korku Kılığı', () => {
  const gul = (irk: string) => kisi(irk, 'warlock', 'gulyabani', 5);
  const kilik = (s: BattleState) => yap(s, guc(KILIK)).state;
  it('dikey boy 5 ft × ırk ölçeği × 3,2 (en yakın 5); boyut, gövde, erişim ve hız aynı; jeton 2,3 × 3,2', () => {
    const boy: Record<string, number> = {};
    for (const { id: irk } of IRKLAR) {
      const s = sahne([gul(irk)], { A: h(14, 9) }), r = kilik(s), a = C(r, 'A');
      boy[irk] = a.boyFt!;
      expect([a.size, 'boyutAsil' in a, govde(r, 'A'), speedHexes(a, r), bodyHeightFt(a), eyeFt(a), olcek(r), uzunOf(a)]).toEqual([C(s, 'A').size, false, govde(s, 'A'), speedHexes(C(s, 'A'), s), a.boyFt, a.boyFt! / 2, olcek(s), { en: 2.3, boy: 3.2 }]);
      const b = bitir(r, 'A', a.effects!.find((e) => e.uzun)!.id);
      expect(['boyFt' in C(b, 'A'), uzunOf(C(b, 'A'))]).toEqual([false, null]);
      expect([donusumPlan(yap(s, guc(KILIK)).events, s, r), donusumPlan([{ type: 'map_note', text: '' }], r, b)].map((p) => p.map((x) => x.tur))).toEqual([['boy'], ['boy']]);
    }
    expect(boy).toMatchObject({ halfling: 10, gnome: 10, dwarf: 10, human: 15, elf: 15, tiefling: 15, celestial: 15, orc: 20, dragonborn: 20, goliath: 20 });
  });
  it('görüş ve siper göz yüksekliğinden, iki yönlü: alçak duvarın üstünden görülür ve siper almaz', () => {
    const s = sahne([gul('goliath'), dusman('E')], { A: h(10, 9), E: h(20, 9) }, { harf: (x) => (x.col === 15 ? 'k' : '.') });
    const once = [lineOfFire(s, C(s, 'A'), C(s, 'E')).cover, lineOfFire(s, C(s, 'E'), C(s, 'A')).cover];
    const r = kilik(s);
    expect([once, lineOfFire(r, C(r, 'A'), C(r, 'E')).cover, lineOfFire(r, C(r, 'E'), C(r, 'A')).cover]).toEqual([[2, 2], 0, 0]);
    // 10 ft'lik engel (kendi yanında): 20 ft'lik gövdenin gözü 10 ft'te; iki yön aynı yanıtı verir.
    for (const harf of ['s', 'm', 'v', 'k', 'a']) for (const col of [12, 15, 18]) {
      const t = kilik(sahne([gul('goliath'), dusman('E')], { A: h(10, 9), E: h(20, 9) }, { harf: (x) => (x.col === col ? harf : '.') })), A = C(t, 'A'), E = C(t, 'E');
      expect(sightBlockedBetween(t, A.pos!, E.pos!, { from: A, to: E }) === null, `${harf} ${col}`).toBe(sightBlockedBetween(t, E.pos!, A.pos!, { from: E, to: A }) === null);
    }
  });
  it('araya giren uzun gövde: uçan düşmana giden hattı keser (yarım siper)', () => {
    const s = sahne([gul('goliath'), buyucu(), dusman('E', { fly: 60, altitudeFt: 15 })], { A: h(6, 3), W: h(2, 3), E: h(10, 3) }, { izgara: 1 });
    const r = kilik(s);
    expect([lineOfFire(s, C(s, 'W'), C(s, 'E')).cover, lineOfFire(r, C(r, 'W'), C(r, 'E')).cover]).toEqual([0, 2]);
  });
  it('uçan 10 ft\'te üstünden geçemez, başının üstünden geçer', () => {
    const gec = (r: BattleState, alt: number) => hata({ ...sira(r, 'W'), combatants: { ...r.combatants, W: { ...C(r, 'W'), altitudeFt: alt } } }, { type: 'move', actorId: 'W', to: h(14, 9) } as Command);
    const s = sahne([gul('human'), { ...buyucu(), fly: 60, speed: 60 }], { A: h(14, 9), W: h(8, 9) }), r = kilik(s);
    expect([gec(s, 10), gec(r, 10) !== null, gec(r, 15)]).toEqual([null, true, null]);
  });
  it('alçak tavanda tavana dek uzar, yolu kapanmaz; üstünde uçan varken eğilir', () => {
    const s = sahne([gul('human')], { A: h(4, 3) }, { izgara: 1, harita: { id: 'kasaba-lagim', variantId: 'karanlik' } }), r = kilik(s), a = C(r, 'A');
    expect([a.boyFt, uzunOf(a)!.boy]).toEqual([10, 3.2 * (10 / 15)]);
    for (const to of [h(5, 3), h(6, 3), h(4, 5)]) expect(hata(r, { type: 'move', actorId: 'A', to } as Command)).toBe(hata(s, { type: 'move', actorId: 'A', to } as Command));
    const u = kilik(sahne([gul('human'), { ...buyucu(), fly: 60, altitudeFt: 10 }], { A: h(14, 9), W: h(14, 9) }));
    expect(C(u, 'A').boyFt).toBe(10);
    const git = yap(u, { type: 'move', actorId: 'A', to: h(20, 9) } as Command).state;
    expect(C(git, 'A').boyFt).toBe(5 * 3);
  });
  it('kademelerden bağımsız: Enlarge sürerken dikey boy ve kılık jetonu aynı; başka biçimde uzamaz', () => {
    const s = kilik(sahne([gul('human'), buyucu()], { A: h(14, 9), W: h(5, 9) }));
    const e = yap(sira(s, 'W'), buyu('A', 'Enlarge')).state;
    expect([C(e, 'A').size, C(e, 'A').boyFt, olcek(e)]).toEqual(['L', 15, 1]);
    const b = applyEvents(s, [{ type: 'shape_changed', actorId: 'A', stats: { form: 'x', name: 'x', ac: 12, speed: 40, fly: 0, size: 'S', modifiers: C(s, 'A').modifiers, saves: C(s, 'A').saves, weaponOptions: [], attacksPerAction: 1, avatar: C(s, 'A').avatar } } as unknown as BattleEvent]);
    expect([C(b, 'A').boyFt, uzunOf(C(b, 'A'))]).toEqual([5, null]);
    expect(C(applyEvents(b, [{ type: 'shape_changed', actorId: 'A' } as BattleEvent]), 'A').boyFt).toBe(15);
  });
});

describe('BOYUT-GERCEK-2: eski sürüm', () => {
  it('189: iksir ve paket yalnız etiket, kılık boyu uzatmaz', () => {
    const v = 189;
    const s = sahne([barbar('human')], { A: h(14, 9) }, { v });
    for (const cmd of [ic('potion-of-growth'), guc(KUDRET)]) {
      const a = C(yap(s, cmd).state, 'A'), e = a.effects!.find((x) => x.size)!;
      expect([a.size, 'boyutAsil' in a, e.size, e.k109]).toEqual(['M', false, 1, undefined]);
    }
    const g = yap(sahne([kisi('human', 'warlock', 'gulyabani', 5)], { A: h(14, 9) }, { v }), guc(KILIK)).state;
    expect(['boyFt' in C(g, 'A'), C(g, 'A').effects!.some((e) => e.uzun)]).toEqual([false, false]);
    expect(featureProblem(s, C(s, 'A'), { type: 'use_feature', actorId: 'A', feature: TITAN } as never)).toBe('Bu özellik yok.');
  });
});
