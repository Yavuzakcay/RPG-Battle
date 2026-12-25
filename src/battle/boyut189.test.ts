/**
 * Görev BOYUT-GERCEK (kural sürümü 189; SRD 5.2.1 Large Form, Enlarge/Reduce): etki sürerken yaratığın boyutu gerçekten değişir, bitince
 * geri gelir. Sahne 3 ft ızgara (v2 `col` haritası düzleştirilir): Medium 3, Large 7, Huge 19 altıgen.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { setVarsayilanIzgara } from '../map/maps';
import { distance, hexKey, sameHex, type Offset } from '../rules/hex';
import { seededRng as seeded } from '../rules/dice';
import { blankCharacter, suggestedScores } from '../rules/builder';
import type { CharacterSheet } from '../rules/stats';
import { getMonster } from '../data';
import { bodyOf } from './body';
import { BOYUT_VERSION } from './boyutSurum';
import { execute } from './commands';
import { combatantFromMonster, combatantFromSheet, startBattle } from './create';
import { GM, mk, P1, sword } from './fixtures';
import { terrainAt } from './movement';
import { applyEvents, replay, speedHexes } from './reduce';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

afterEach(() => { setVarsayilanIzgara(1); });
const h = (col: number, row: number): Offset => ({ col, row });
const DUSUK = { str: -30, dex: -30, con: -30, int: -30, wis: -30, cha: -30 };
const FORM: Command = { type: 'use_feature', actorId: 'A', feature: 'srd19:large-form' };
const buyu = (targetId: string, choice: 'Enlarge' | 'Reduce'): Command => ({ type: 'cast_spell', actorId: 'W', spellName: 'Enlarge/Reduce', slotLevel: 2, targetId, choice, crossSide: true });
const goliath = (patch: Partial<CharacterSheet> = {}) => combatantFromSheet({ ...blankCharacter('g').sheet, name: 'Goliath', raceId: 'goliath', classId: 'fighter', subclassId: 'champion', level: 8, baseScores: suggestedScores('fighter'), ...patch } as CharacterSheet, { id: 'A', ownerId: 'p1' });
const buyucu = (p: Partial<Combatant> = {}) => mk('W', { ownerId: 'p1', hp: 60, maxHp: 60, level: 9, spellNames: ['Enlarge/Reduce'], spellSlots: [4, 4, 4], spellSaveDc: 30, spellAttack: 9, spellMod: 5, ...p });
const dusman = (id: string, p: Partial<Combatant> = {}) => mk(id, { side: 'enemies', hp: 60, maxHp: 60, saves: DUSUK, weaponOptions: [sword], ...p });

/** `acik` verilirse yalnız o altıgenler zemin, gerisi duvar. Sıra A, W, öbürleri. */
function sahne(kisiler: Combatant[], yer: Record<string, Offset>, o: { v?: number; acik?: (x: Offset) => boolean; izgara?: 1 | 2; harita?: { id: string; variantId: string } } = {}): BattleState {
  setVarsayilanIzgara(o.izgara ?? 2);
  const st = startBattle('boy', 'boy', kisiler.map((p) => ({ ...p, pos: null })), () => 0.5, { kuralSurumu: o.v ?? BOYUT_VERSION, map: o.harita ?? { id: 'col', variantId: 'gunduz' } }).state;
  const tiles = st.map!.tiles.map((t, row) => [...t].map((_, col) => (!o.acik || o.acik(h(col, row)) ? '.' : 's')).join(''));
  return { ...st, status: 'active', round: 1, order: kisiler.map((p) => p.id), turnIndex: 0, map: { ...st.map!, tiles, objects: [], zones: [] },
    combatants: Object.fromEntries(Object.entries(st.combatants).map(([id, c]) => [id, { ...c, pos: yer[id] ?? null }])) };
}
const sira = (s: BattleState, id: string): BattleState => ({ ...s, turnIndex: s.order.indexOf(id) });
function yap(s: BattleState, cmd: Command, rng = () => 0.5): { state: BattleState; events: BattleEvent[] } {
  const r = execute(s, cmd, 'actorId' in cmd && s.combatants[cmd.actorId]?.ownerId === 'p1' ? P1 : GM, rng);
  if (!r.ok) throw new Error(r.error);
  // Replay: olaylar baştan oynatılınca aynı durum.
  expect(replay([{ type: 'battle_started', state: s }, ...r.events])).toEqual(r.state);
  return r;
}
const hata = (s: BattleState, cmd: Command) => { const r = execute(s, cmd, P1, () => 0.5); return r.ok ? null : r.error; };
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const govde = (s: BattleState, id: string) => bodyOf(s, C(s, id));
/** Hiçbir gövde duvara ya da başka gövdeye binmez (bineğinin üstündeki binici hariç). */
function cakismaz(s: BattleState, not = ''): void {
  const dolu = new Map<string, string>();
  for (const c of Object.values(s.combatants)) {
    if (!c.pos || c.riding || c.life === 'dead') continue;
    for (const x of bodyOf(s, c)) {
      expect(terrainAt(s, x).movement, `${not} ${c.id} ${hexKey(x)}`).not.toBe('blocked');
      expect(dolu.get(hexKey(x)), `${not} ${c.id} ${hexKey(x)}`).toBeUndefined();
      dolu.set(hexKey(x), c.id);
    }
  }
}
const bitir = (s: BattleState, id: string, effectId: string) => applyEvents(s, [{ type: 'effect_ended', targetId: id, effectId, name: 'x', reason: 'expired' }]);
const BUYU = 'spells:enlarge-reduce', LF = 'srd19:large-form';

describe('BOYUT-GERCEK: açık alanda', () => {
  it('Large Form: Medium 3 → Large 7 altıgen, çapa yerinde; hız ve avantaj bir kez; bitince asıl boyut', () => {
    const s = sahne([goliath(), dusman('E')], { A: h(12, 7), E: h(25, 7) });
    const r = yap(s, FORM), a = C(r.state, 'A');
    expect([a.size, a.boyutAsil, a.pos, govde(r.state, 'A').length, a.resources.largeForm]).toEqual(['L', 'M', h(12, 7), 7, 0]);
    // Hız ve hasar zarı 188'deki gibi (boyut değişince ikinci kez eklenmez).
    const e = yap(sahne([goliath(), dusman('E')], { A: h(12, 7), E: h(25, 7) }, { v: BOYUT_VERSION - 1 }), FORM).state;
    expect(speedHexes(a, r.state)).toBe(speedHexes(C(e, 'A'), e));
    expect(speedHexes(a, r.state)).toBeGreaterThan(speedHexes(C(s, 'A'), s));
    expect(a.effects!.filter((e) => e.id === LF)).toHaveLength(1);
    const b = C(bitir(r.state, 'A', LF), 'A');
    expect([b.size, b.pos, 'boyutAsil' in b]).toEqual(['M', h(12, 7), false]);
  });
  it('5 ft ızgarada çok altıgen kapalıyken de boyut değişir (gövde tek altıgen)', () => {
    const r = yap(sahne([goliath(), dusman('E')], { A: h(4, 3), E: h(9, 3) }, { izgara: 1 }), FORM);
    expect([C(r.state, 'A').size, govde(r.state, 'A').length]).toEqual(['L', 1]);
  });
  it('yakalama ve itme sınırı yeni boyuttan: Huge hedef ancak büyüyünce, küçülünce Large hedef olmaz', () => {
    const itis = (s: BattleState): string | null => hata(s, { type: 'shove', actorId: 'A', targetId: 'E', effect: 'push' } as Command);
    const s = sahne([goliath(), buyucu(), dusman('E', { size: 'H' })], { A: h(12, 7), W: h(4, 7), E: h(17, 7) });
    expect(itis(s)).toMatch(/itilemeyecek kadar büyük/);
    const buyuk = yap(s, FORM).state;
    expect(itis(buyuk)).not.toMatch(/büyük/);
    const kucuk = sahne([goliath(), buyucu(), dusman('E', { size: 'L' })], { A: h(12, 7), W: h(4, 7), E: h(15, 7) });
    expect(itis(kucuk)).toBeNull();
    expect(itis(sira(yap(sira(kucuk, 'W'), buyu('A', 'Reduce')).state, 'A'))).toMatch(/itilemeyecek kadar büyük/);
  });
  it('Large Form + Enlarge üst üste: Huge; hangisi biterse o kademe düşer; Enlarge üstüne Reduce yerine geçer', () => {
    let s = yap(sahne([goliath(), buyucu(), dusman('E')], { A: h(12, 7), W: h(4, 7), E: h(28, 7) }), FORM).state;
    s = yap(sira(s, 'W'), buyu('A', 'Enlarge')).state;
    expect([C(s, 'A').size, govde(s, 'A').length]).toEqual(['H', 19]);
    expect(C(bitir(s, 'A', LF), 'A').size).toBe('L');
    expect(C(bitir(s, 'A', BUYU), 'A').size).toBe('L');
    expect(C(bitir(bitir(s, 'A', BUYU), 'A', LF), 'A')).toMatchObject({ size: 'M' });
    const w2 = { ...C(s, 'W'), economy: { ...C(s, 'W').economy, action: false } };
    const k = yap(sira({ ...s, round: 2, combatants: { ...s.combatants, W: w2 } }, 'W'), buyu('A', 'Reduce')).state;
    expect([C(k, 'A').size, C(k, 'A').effects!.filter((e) => e.id === BUYU).length]).toEqual(['M', 1]);
  });
  it('sınırlar: Gargantuan büyümez, Tiny küçülmez; zar ve avantaj işler', () => {
    const s = sahne([buyucu(), dusman('E', { size: 'G' }), dusman('F', { size: 'T' })], { W: h(3, 3), E: h(11, 8), F: h(4, 6) });
    const g = yap(s, buyu('E', 'Enlarge')).state, t = yap(s, buyu('F', 'Reduce')).state;
    expect([C(g, 'E').size, C(g, 'E').effects!.at(-1)!.hitDie]).toEqual(['G', '1d4']);
    expect([C(t, 'F').size, C(t, 'F').effects!.at(-1)!.damagePenalty?.die]).toEqual(['T', '1d4']);
  });
});

describe('BOYUT-GERCEK: yer', () => {
  const koridor = (en: number) => (x: Offset) => x.row >= 7 && x.row < 7 + en;
  it('dar koridor: Large Form nedenini yazıp reddedilir, hak harcanmaz; Enlarge o boyda kalır, öteki yararları işler', () => {
    const s = sahne([goliath(), buyucu()], { A: h(12, 7), W: h(6, 7) }, { acik: koridor(2) });
    expect(govde(s, 'A').every((x) => terrainAt(s, x).movement !== 'blocked')).toBe(true);
    expect(hata(s, FORM)).toBe('Large Form: burada büyüyecek yer yok.');
    expect(C(s, 'A').resources.largeForm).toBe(1);
    const r = yap(sira(s, 'W'), buyu('A', 'Enlarge')), a = C(r.state, 'A');
    expect([a.size, a.pos, a.effects!.at(-1)!.hitDie, a.effects!.at(-1)!.saveAdv]).toEqual(['M', h(12, 7), '1d4', ['str']]);
    expect(r.events.some((e) => e.type === 'map_note' && /büyüyecek yer yok/.test(e.text))).toBe(true);
    // Sonradan açık alana çıkınca kendiliğinden büyümez; bitince de iz kalmaz.
    expect('boyutAsil' in C(bitir(r.state, 'A', BUYU), 'A')).toBe(false);
  });
  it('geniş koridorda büyür; büyüyen gövde dar geçitten geçemez, küçülen geçer', () => {
    const acik = (x: Offset) => (x.col < 18 ? koridor(5)(x) : x.row >= 8 && x.row <= 9);
    const s = sahne([goliath(), buyucu(), dusman('E')], { A: h(14, 9), W: h(4, 9), E: h(30, 8) }, { acik });
    const git: Command = { type: 'move', actorId: 'A', to: h(20, 8) };
    expect(hata(s, git)).toBeNull();
    const buyuk = yap(s, FORM).state;
    expect(C(buyuk, 'A').size).toBe('L');
    expect(hata(buyuk, git)).not.toBeNull();
    const huge = sahne([dusman('A', { ownerId: 'p1', side: 'party', size: 'L', speed: 60 }), buyucu(), dusman('E')], { A: h(14, 9), W: h(4, 9), E: h(30, 8) }, { acik });
    expect(hata(huge, git)).not.toBeNull();
    expect(hata(sira(yap(sira(huge, 'W'), buyu('A', 'Reduce')).state, 'A'), git)).toBeNull();
  });
  it('duvar dibi ve köşe: çapa en az kayar, yeni gövde eski gövdeyle kesişir', () => {
    const oda = (x: Offset) => (x.col >= 8 && x.col <= 20 && x.row >= 2 && x.row <= 9) || x.col <= 6;
    let denenen = 0, kayan = 0;
    for (let col = 8; col <= 20; col++) for (const row of [2, 3, 7, 8, 9]) {
      const yer = h(col, row), s = sahne([goliath(), buyucu()], { A: yer, W: h(4, 9) }, { acik: oda });
      if (govde(s, 'A').some((x) => terrainAt(s, x).movement === 'blocked')) continue;
      const r = yap(s, FORM).state, a = C(r, 'A'), k = distance(a.pos!, yer);
      expect([a.size, k <= 2], hexKey(yer)).toEqual(['L', true]);
      expect(govde(s, 'A').some((x) => govde(r, 'A').some((y) => sameHex(x, y)))).toBe(true);
      denenen++;
      if (k) kayan++;
      for (const x of govde(r, 'A')) expect(terrainAt(r, x).movement, `${hexKey(yer)} → ${hexKey(x)}`).toBe('normal');
    }
    expect([denenen > 40, kayan > 8]).toEqual([true, true]);
  });
  it('kimsenin üstüne binmez, kimseyi itmez; çevresi doluysa büyüyemez', () => {
    const s = sahne([goliath(), dusman('E')], { A: h(12, 7), E: h(12, 5) });
    const r = yap(s, FORM).state;
    expect(C(r, 'E').pos).toEqual(h(12, 5));
    cakismaz(r);
    const komsu = [h(12, 5), h(14, 7), h(12, 9), h(10, 8), h(10, 6)];
    const k = sahne([goliath(), ...komsu.map((_, i) => dusman(`E${i}`))], { A: h(12, 7), ...Object.fromEntries(komsu.map((x, i) => [`E${i}`, x])) });
    cakismaz(k);
    expect(hata(k, FORM)).toMatch(/büyüyecek yer yok/);
  });
  it('alçak tavan (Kasaba Lağımı, 10 ft): Large boy (10 ft) sığar, Huge boy (15 ft) sığmaz', () => {
    const kur = (size: Combatant['size']) => yap(sahne([buyucu(), dusman('E', { size })], { W: h(3, 3), E: h(4, 3) }, { izgara: 1, harita: { id: 'kasaba-lagim', variantId: 'karanlik' } }), buyu('E', 'Enlarge')).state;
    expect([C(kur('M'), 'E').size, C(kur('L'), 'E').size]).toEqual(['L', 'L']);
  });
});

describe('BOYUT-GERCEK: etkinin bitmesi', () => {
  /** E (Large) küçültülür, sonra eski gövdesinin yerine F girer. */
  const kucuk = (yerF: Offset, acik?: (x: Offset) => boolean): BattleState => {
    const s = yap(sira(sahne([buyucu(), dusman('E', { size: 'L' }), dusman('F')], { W: h(4, 7), E: h(12, 7), F: h(24, 7) }, acik ? { acik } : {}), 'W'), buyu('E', 'Reduce')).state;
    expect([C(s, 'E').size, C(s, 'E').pos, govde(s, 'E').length]).toEqual(['M', h(12, 7), 3]);
    return { ...s, combatants: { ...s.combatants, F: { ...C(s, 'F'), pos: yerF } } };
  };
  it('konsantrasyon bozulur: yer boşsa aynı çapada, doluysa en yakın sığan yerde eski boy', () => {
    const boz = (s: BattleState) => applyEvents(s, [{ type: 'concentration_ended', actorId: 'W', label: 'Enlarge/Reduce' }]);
    const bos = boz(kucuk(h(24, 7)));
    expect([C(bos, 'E').size, C(bos, 'E').pos, C(bos, 'E').effects?.length ?? 0]).toEqual(['L', h(12, 7), 0]);
    const s = kucuk(h(12, 5)), dolu = boz(s);
    cakismaz(s);
    expect(C(dolu, 'E').size).toBe('L');
    expect(C(dolu, 'F').pos).toEqual(h(12, 5));
    expect(distance(C(dolu, 'E').pos!, h(12, 7))).toBeLessThanOrEqual(2);
    cakismaz(dolu);
  });
  it('dar yerde küçükken biterse açığa çıkar; hiçbir yere sığmıyorsa yer açılana dek küçük kalır', () => {
    const acik = (x: Offset) => (x.col <= 16 ? x.row >= 3 && x.row <= 11 : x.row >= 7 && x.row <= 8);
    const s0 = kucuk(h(6, 10), acik);
    const s = { ...s0, combatants: { ...s0.combatants, E: { ...C(s0, 'E'), pos: h(20, 7) } } };
    cakismaz(s);
    const b = bitir(s, 'E', BUYU);
    expect(C(b, 'E').size).toBe('L');
    expect(C(b, 'E').pos!.col).toBeLessThan(18);
    cakismaz(b);
    const kapali = { ...s, map: { ...s.map!, tiles: s.map!.tiles.map((t, row) => [...t].map((_, col) => (row >= 7 && row <= 8 && col >= 2 ? '.' : 's')).join('')) } };
    const d = bitir(kapali, 'E', BUYU);
    expect([C(d, 'E').size, C(d, 'E').boyutAsil]).toEqual(['M', 'L']);
    const acildi = applyEvents({ ...d, map: s.map! }, [{ type: 'map_note', text: 'yer açıldı' }]);
    expect([C(acildi, 'E').size, 'boyutAsil' in C(acildi, 'E')]).toEqual(['L', false]);
    cakismaz(acildi);
  });
  it('süre dolunca ve ölünce de döner', () => {
    const s = yap(sira(sahne([goliath(), buyucu(), dusman('E')], { A: h(12, 7), W: h(4, 7), E: h(20, 7) }), 'W'), buyu('A', 'Enlarge')).state;
    expect(C(s, 'A').size).toBe('L');
    expect(C(applyEvents({ ...s, round: 11 }, [{ type: 'map_note', text: '' }]), 'A').size).toBe('M');
    expect(C(yap(s, { type: 'adjust_hp', targetId: 'W', hp: 0 } as Command).state, 'A').size).toBe('M');
  });
  it('rastgele yerleşim: büyüme, küçülme ve bitişte hiçbir gövde duvara ya da başka gövdeye binmez', () => {
    let buyuyen = 0, yersiz = 0, tasinan = 0;
    for (let t = 1; t <= 60; t++) {
      const r = seeded(t), n = (k: number) => Math.floor(r() * k);
      const duvar = new Set(Array.from({ length: 40 }, () => hexKey(h(5 + n(20), 2 + n(14)))));
      const boylar = ['S', 'M', 'L', 'H'] as const;
      const kisiler = [buyucu(), ...Array.from({ length: 5 }, (_, i) => dusman(`E${i}`, { size: boylar[n(4)]! }))];
      let s = sahne(kisiler, { W: h(2, 9) }, { acik: (x) => !duvar.has(hexKey(x)) });
      for (const c of kisiler.slice(1)) {
        for (let k = 0; k < 80; k++) {
          const aday = { ...s, combatants: { ...s.combatants, [c.id]: { ...C(s, c.id), pos: h(6 + n(12), 3 + n(12)) } } };
          const g = govde(aday, c.id), oteki = new Set(Object.values(s.combatants).filter((x) => x.pos).flatMap((x) => bodyOf(s, x)).map(hexKey));
          if (g.every((x) => x.row >= 0 && x.col >= 0 && s.map!.tiles[x.row]?.[x.col] === '.' && !oteki.has(hexKey(x)))) { s = aday; break; }
        }
      }
      cakismaz(s, `t${t}`);
      for (const c of kisiler.slice(1)) for (const sec of ['Enlarge', 'Reduce'] as const) {
        if (!C(s, c.id).pos || !execute(s, buyu(c.id, sec), P1, () => 0.5).ok) continue;
        const y = yap(s, buyu(c.id, sec)).state, once = C(s, c.id), a = C(y, c.id);
        cakismaz(y, `t${t} ${c.id} ${sec}`);
        if (sec === 'Enlarge') { if (a.size === once.size) yersiz++; else buyuyen++; } else expect(a.pos).toEqual(once.pos);
        // Araya biri girmiş olabilir: komşu bir yaratık bu gövdenin boşalttığı yere gelir.
        const digeri = kisiler.slice(1).find((x) => x.id !== c.id && C(y, x.id).pos && x.size !== 'H');
        let z = y;
        if (digeri && sec === 'Reduce') {
          for (const x of bodyOf(s, once)) {
            const aday = { ...y, combatants: { ...y.combatants, [digeri.id]: { ...C(y, digeri.id), pos: x } } };
            const dolu = new Set(Object.values(y.combatants).filter((q) => q.pos && q.id !== digeri.id).flatMap((q) => bodyOf(y, q)).map(hexKey));
            if (govde(aday, digeri.id).every((q) => s.map!.tiles[q.row]?.[q.col] === '.' && !dolu.has(hexKey(q)))) { z = aday; break; }
          }
        }
        const b = bitir(z, c.id, BUYU);
        cakismaz(b, `t${t} ${c.id} ${sec} bitti`);
        expect(C(b, c.id).size).toBe(once.size);
        if (!sameHex(C(b, c.id).pos!, once.pos!)) tasinan++;
      }
    }
    expect([buyuyen > 20, yersiz > 5, tasinan > 10]).toEqual([true, true, true]);
  });
});

describe('BOYUT-GERCEK: binek', () => {
  const at = (p: Partial<Combatant> = {}) => mk('H', { ownerId: 'p1', size: 'L', speed: 60, hp: 60, maxHp: 60, ...p });
  const binmis = (o: Parameters<typeof sahne>[2] = {}, p: Partial<Combatant> = {}) => {
    const s = sahne([goliath(), buyucu(), at(p)], { A: h(12, 7), W: h(4, 7), H: h(12, 7) }, o);
    return { ...s, combatants: { ...s.combatants, A: { ...C(s, 'A'), riding: 'H' }, H: { ...C(s, 'H'), rider: 'A' } } };
  };
  it('Large ata binmiş Goliath büyüyünce save atmadan yanına iner; bütün gövdesi sığar', () => {
    const s = binmis(), r = yap(s, FORM), a = C(r.state, 'A');
    expect([a.size, a.riding, C(r.state, 'H').rider, a.conditions]).toEqual(['L', undefined, undefined, []]);
    expect(C(r.state, 'H').pos).toEqual(h(12, 7));
    expect(r.events.some((e) => e.type === 'save_resolved')).toBe(false);
    cakismaz(r.state);
  });
  it('Huge bineğin üstünde kalır; inecek yer yoksa Large Form reddedilir', () => {
    const huge = yap(binmis({}, { size: 'H' }), FORM).state;
    expect([C(huge, 'A').size, C(huge, 'A').riding]).toEqual(['L', 'H']);
    expect(hata(binmis({ acik: (x) => distance(x, h(12, 7)) <= 1 || x.col < 8 }), FORM)).toMatch(/büyüyecek yer yok/);
  });
  it('binek küçülünce binici iner; binek büyüyünce binici üstünde, yeni çapada', () => {
    const kucuk = yap(sira(binmis(), 'W'), buyu('H', 'Reduce')).state;
    expect([C(kucuk, 'H').size, C(kucuk, 'A').riding]).toEqual(['M', undefined]);
    cakismaz(kucuk);
    const oda = (x: Offset) => x.row >= 6 || x.col < 8;
    const buyuk = yap(sira(binmis({ acik: oda }), 'W'), buyu('H', 'Enlarge')).state;
    expect([C(buyuk, 'H').size, C(buyuk, 'A').riding, C(buyuk, 'A').pos]).toEqual(['H', 'H', C(buyuk, 'H').pos]);
    expect(C(buyuk, 'H').pos).not.toEqual(h(12, 7));
    cakismaz(buyuk);
    const bitti = bitir(buyuk, 'H', BUYU);
    expect([C(bitti, 'H').size, C(bitti, 'A').riding]).toEqual(['L', 'H']);
  });
});

describe('BOYUT-GERCEK: biçim ve Size Shift ile birlikte', () => {
  const degis = (s: BattleState, size: Combatant['size'] | null): BattleState => applyEvents(s, [{ type: 'shape_changed', actorId: 'A', ...(size ? { stats: { form: 'x', name: 'x', ac: 12, speed: 40, fly: 0, size,
    modifiers: C(s, 'A').modifiers, saves: C(s, 'A').saves, weaponOptions: [], attacksPerAction: 1, avatar: C(s, 'A').avatar } } : {}) } as unknown as BattleEvent]);
  it('biçimin boyutuna kademe eklenir; biçimden ve büyüden hangi sırayla çıkılırsa çıkılsın asıl boyut', () => {
    const s = yap(sira(sahne([goliath(), buyucu()], { A: h(12, 9), W: h(4, 7) }), 'W'), buyu('A', 'Enlarge')).state;
    const ayi = degis(s, 'L');
    expect(C(ayi, 'A').size).toBe('H');
    expect(C(degis(ayi, null), 'A').size).toBe('L');
    expect(C(bitir(degis(ayi, null), 'A', BUYU), 'A').size).toBe('M');
    const b = bitir(ayi, 'A', BUYU);
    expect([C(b, 'A').size, C(degis(b, null), 'A').size]).toEqual(['L', 'M']);
  });
  it('küçültülmüş ejderha Size Shift ile asıl boyunu seçer; büyü bitince seçtiği boyda', () => {
    const ejder = { ...combatantFromMonster(getMonster('dragon-of-hexonia-a'), { id: 'D' }), saves: DUSUK, legendaryResistance: 0 } as Combatant;
    let s = sahne([buyucu(), ejder], { W: h(3, 3), D: h(14, 9) });
    s = { ...s, combatants: { ...s.combatants, D: { ...C(s, 'D'), resources: {}, traitTurns: { 'k109:negate': 'r1' } } } }; // Out-of-Time Storm bu tur harcanmış
    const k = yap(s, buyu('D', 'Reduce')).state;
    expect(C(k, 'D').size).toBe('H');
    const sec = yap(sira(k, 'D'), { type: 'monster_ability', actorId: 'D', abilityId: 'size-shift', option: 'L' } as Command).state;
    expect(C(sec, 'D').size).toBe('M');
    expect(C(bitir(sec, 'D', BUYU), 'D').size).toBe('L');
  });
});

describe('BOYUT-GERCEK: kapsam ve eski sürüm', () => {
  it('188: boyut yalnız etiket, dar koridorda da Large Form kullanılır', () => {
    const v = BOYUT_VERSION - 1;
    const s = sahne([goliath(), buyucu()], { A: h(12, 7), W: h(6, 7) }, { v, acik: (x) => x.row >= 7 && x.row < 9 });
    const r = yap(s, FORM).state, a = C(r, 'A');
    expect([a.size, 'boyutAsil' in a, a.effects!.find((e) => e.id === LF)]).toEqual(['M', false, expect.not.objectContaining({ k109: expect.anything() })]);
    const e = yap(sira(s, 'W'), buyu('A', 'Enlarge'));
    expect([C(e.state, 'A').size, e.events.some((x) => x.type === 'map_note')]).toEqual(['M', false]);
  });
  it('yalnız iki kaynak: listede olmayan `size` etkisi (Potion of Growth) etiket kalır', () => {
    const s = sahne([goliath(), buyucu()], { A: h(12, 7), W: h(4, 7) });
    const x = applyEvents(s, [{ type: 'effect_added', targetId: 'A', effect: { id: 'item:potion-of-growth', name: 'Potion of Growth', sourceId: 'A', size: 1, hitDie: '1d4' } }]);
    expect(C(x, 'A').size).toBe('M');
  });
});
