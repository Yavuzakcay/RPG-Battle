/**
 * Görev METIN-DUZELT PR C (kural sürümü 203): kurtarma avantajı (Magic Resistance…) Legendary Resistance'tan önce sayılır; Sarsan Yankı
 * (Yankı Adımı Çizmeleri) verdiğin her durumu sayar. 202 ve altı aynen.
 */
import { afterEach, describe, expect, it } from 'vitest';
import kagitlar from '../../data/kagit-dusmanlar.json';
import { kayitSheet, sheetFoeCombatant } from '../app/sheetFoe';
import { items, katalogMonsters, monsters } from '../data';
import { resolveSave } from '../rules/attack';
import type { DiceHook, Rng } from '../rules/dice';
import type { CharacterSheet } from '../rules/stats';
import { combatantFromMonster, setDefaultRuleVersion, startBattle } from './create';
import { saveDice } from './effectDice';
import { buyucu, esyaSahnesi, yaratikSahnesi, zar, type Kahraman, type Kur, type Sahne } from './metinKit';
import { lateMonster } from './monsterSetup';
import { METIN_DUZELT3_VERSION } from './metinDuzelt3Surum';
import { CURRENT_RULES } from './ruleVersion';
import { FRESH_ECONOMY, type BattleEvent, type Combatant, type Command } from './types';

const YENI = METIN_DUZELT3_VERSION, ESKI = YENI - 1;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

/** X'in kurtarma zarları sırayla (bitince son değer), öbür zarlar kit'inki; `atilan` X'in kaç kurtarma zarı attığı. */
function sirali(vals: number[], by = 'X'): { rng: Rng; atilan: () => number } {
  const base = zar() as Rng & { dice: DiceHook };
  let n = 0;
  const dice: DiceHook = (req) => (req.sides === 20 && req.kind === 'save' && req.by === by
    ? Array.from({ length: req.count }, () => vals[Math.min(n++, vals.length - 1)] as number) : base.dice(req));
  return { rng: Object.assign((() => 0.5) as Rng, base, { dice }), atilan: () => n };
}
const lr = (c: Combatant) => c.resources.legendaryResistance ?? 0;
const kurtarma = (ev: BattleEvent[]) => ev.find((e) => e.type === 'save_resolved') as Extract<BattleEvent, { type: 'save_resolved' }>;

describe('METIN-DUZELT PR C 3: önce avantajlı zar, sonra Legendary Resistance', () => {
  /** Kurulumdan sonra iki gücü de olan bütün canavarlar (stat bloğundan, motorla). */
  const ikili = (): string[] => [...monsters, ...katalogMonsters].filter((m) => {
    const s = startBattle('t', 't', [combatantFromMonster(m, { id: 'Z' })], zar(), {}).state;
    const c = lateMonster({ ...s, kuralSurumu: YENI }, combatantFromMonster(m, { id: 'X' }), m).combatant;
    return lr(c) > 0 && !!c.effects?.some((e) => e.saveAdvAgainst?.includes('spell'));
  }).map((m) => m.id);
  const buyu = (v: number, id: string, zarlar: number[], once: (r: Sahne) => void = () => undefined) => {
    const r = yaratikSahnesi(id, { X: { saves: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 }, conditions: [] }, A: buyucu(['Hold Monster']) }, { surum: v });
    r.yama('X', { reactions: [], effects: (r.c('X').effects ?? []).map(({ immune: _i, ...e }) => e) }); // tepkisiz: Hiçlik Billuru büyüyü Counterspell ile durdurmasın
    r.state = { ...r.state, order: ['A', 'X', 'B', 'C'] };
    once(r);
    const z = sirali(zarlar);
    const s = r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Hold Monster', slotLevel: 5, targetId: 'X', targetIds: ['X'] }, z.rng);
    if (s.hata) throw new Error(`${id}: ${s.hata}`);
    return { r, ev: s.events, atilan: z.atilan() };
  };

  it('iki gücü de olan yaratıklar', () => {
    expect(ikili().sort()).toEqual(['balor', 'hiclik-billuru', 'mummy-lord', 'pit-fiend', 'solar', 'statue-golem', 'tarrasque', 'unicorn']);
  });
  it.each(['balor', 'hiclik-billuru', 'mummy-lord', 'pit-fiend', 'solar', 'statue-golem', 'tarrasque', 'unicorn'])('%s: ikinci zar tutarsa hak durur; o da tutmazsa hak harcanır; 202: ilk zarda harcanır', (id) => {
    const tutar = buyu(YENI, id, [2, 19]);
    expect([tutar.atilan, kurtarma(tutar.ev).success, lr(tutar.r.c('X')), tutar.r.c('X').lrLock ?? false]).toEqual([2, true, lr(combatantFromMonster([...monsters, ...katalogMonsters].find((m) => m.id === id)!, { id: 'X' })), false]);
    const tutmaz = buyu(YENI, id, [2, 3]);
    expect([tutmaz.atilan, kurtarma(tutmaz.ev).success, lr(tutmaz.r.c('X'))]).toEqual([2, true, lr(tutar.r.c('X')) - 1]);
    expect(tutmaz.r.c('X').lrLock).toBe(true);
    const eski = buyu(ESKI, id, [2, 19]);
    expect([eski.atilan, kurtarma(eski.ev).success, lr(eski.r.c('X'))]).toEqual([1, true, lr(tutar.r.c('X')) - 1]);
  });
  it('ilk zar tutarsa ikincisi atılmaz; hak kilitliyken yalnız avantajlı zar', () => {
    expect(buyu(YENI, 'balor', [19, 1]).atilan).toBe(1);
    const kilitli = buyu(YENI, 'balor', [2, 3], (r) => r.yama('X', { lrLock: true }));
    expect([kilitli.atilan, kurtarma(kilitli.ev).success, lr(kilitli.r.c('X'))]).toEqual([2, false, 3]);
  });
  it('büyü olmayan kurtarmada avantaj yok: hak hemen harcanır; Magic Resistance\'ı olmayan boss iki sürümde de aynı', () => {
    const { r } = buyu(YENI, 'balor', [19]);
    const dene = (c: Combatant, against?: string[]) => { const z = sirali([2, 19]); const s = resolveSave({ modifier: 0, dc: 15, mode: 'normal', extra: saveDice(c, 'wis'), ...(against ? { against } : {}) }, Object.assign(z.rng, { tag: { by: 'X' } })); return s.extra?.map((x) => x.label) ?? []; };
    expect(dene(r.c('X'))).toEqual(['Legendary Resistance']);
    for (const v of [ESKI, YENI]) {
      const d = yaratikSahnesi('adult-red-dragon', {}, { surum: v }).c('X');
      expect(d.lrSonra).toBeUndefined();
      expect(dene(d, ['spell'])).toEqual(['Legendary Resistance']);
    }
  });
  it('kâğıt bosslar: Mahşer kadrosu ve büyüye avantajı olan her boss aynı sırayla', () => {
    const olan: string[] = [];
    for (const [id, k] of Object.entries((kagitlar as unknown as { kagitlar: Record<string, { sheet: CharacterSheet; cr?: string }> }).kagitlar)) {
      const s = startBattle('t', 't', [sheetFoeCombatant(kayitSheet(k), { id: 'X' })], zar(), { kuralSurumu: YENI }).state;
      const c = s.combatants.X!;
      if (lr(c) > 0 && c.effects?.some((e) => e.saveAdvAgainst?.includes('spell'))) olan.push(id);
    }
    expect(olan).toEqual(expect.arrayContaining(['hodbin', 'yavuz', 'haris', 'hasid', 'gazab', 'atalet', 'semiz', 'fettan', 'cebin', 'yalin', 'armagan', 'candan', 'rafet', 'mahir', 'mutedil', 'duru']));
  });
});

describe('METIN-DUZELT PR C 4: Sarsan Yankı verdiğin her durumu sayar', () => {
  const CIZME = 'stormstep-boots';
  const kur = (k: Kahraman, x: Partial<Kur> & { surum: number }, esya = CIZME) => esyaSahnesi(esya, k, x);
  const yanki = (ev: BattleEvent[]) => ev.filter((e) => e.type === 'save_resolved' && e.dc === 14 && e.ability === 'con').length;
  const silah = (ad: string): Kahraman => ({ sheet: { weapons: [{ name: ad }], weaponMasteries: [ad.toLowerCase().replace(/ /g, '-')] } });
  const vur = (r: Sahne, ad: RegExp): Command => ({ type: 'attack', actorId: 'A', targetId: 'B', option: r.c('A').weaponOptions.find((o) => ad.test(o.label))! });
  const buyuYap = (ad: string, slotLevel: number) => (r: Sahne): Command => ({ type: 'cast_spell', actorId: 'A', spellName: ad, slotLevel, targetId: 'B', targetIds: ['B'], targetHex: r.c('B').pos }) as Command;
  const B = (ad: string): Kahraman & { yama: Partial<Combatant> } => ({ cls: 'wizard', level: 17, yama: buyucu([ad]) });
  const YOLLAR: Array<[string, Kahraman & { yama?: Partial<Combatant> }, (r: Sahne) => Command]> = [
    ['Hold Person', B('Hold Person'), buyuYap('Hold Person', 2)], ['Blindness', B('Blindness/Deafness'), buyuYap('Blindness/Deafness', 2)],
    ['Slow büyüsü', B('Slow'), buyuYap('Slow', 3)], ['Sleep', B('Sleep'), buyuYap('Sleep', 1)], ['Grease (Prone)', B('Grease'), buyuYap('Grease', 1)],
    ['Topple', silah('Quarterstaff'), (r) => vur(r, /Quarterstaff/)], ['Sap', silah('Longsword'), (r) => vur(r, /Longsword/)], ['Slow ustalığı', silah('Club'), (r) => vur(r, /Club/)],
    ['Shove', {}, () => ({ type: 'shove', actorId: 'A', targetId: 'B', effect: 'prone' })], ['Grapple', {}, () => ({ type: 'grapple', actorId: 'A', targetId: 'B' })],
  ];
  const yap = (v: number, k: Kahraman & { yama?: Partial<Combatant> }, cmd: (r: Sahne) => Command, esya = CIZME, once: (r: Sahne) => void = () => undefined) => {
    const r = kur(k, { surum: v }, esya);
    if (k.yama) r.yama('A', k.yama);
    once(r);
    const s = r.yap(cmd(r));
    if (s.hata) throw new Error(s.hata);
    return { r, ev: s.events };
  };

  it.each(YOLLAR)('%s: hedef DC 14 CON kurtarması atar, geçemeyince 1d4 gürültü ve Prone; 202: sayılmaz', (_ad, k, cmd) => {
    const { r, ev } = yap(YENI, k, cmd);
    expect(yanki(ev)).toBe(1);
    expect(r.c('B').conditions).toContain('Prone');
    expect(yanki(yap(ESKI, k, cmd).ev)).toBe(0);
  });
  it('eskiden sayılanlar (süren etkiyle verilen durum) iki sürümde de bir kez; kendi turunda ilk kez', () => {
    for (const v of [ESKI, YENI]) expect(yanki(yap(v, B('Contagion'), buyuYap('Contagion', 5)).ev), String(v)).toBe(1);
    const r = kur({}, { surum: YENI });
    expect(yanki(r.yap({ type: 'shove', actorId: 'A', targetId: 'B', effect: 'prone' }).events)).toBe(1);
    r.taze('A');
    expect(yanki(r.yap({ type: 'grapple', actorId: 'A', targetId: 'B' }).events)).toBe(1);
    r.yama('A', { economy: FRESH_ECONOMY });
    r.yama('B', { conditions: [] });
    expect(yanki(r.yap({ type: 'shove', actorId: 'A', targetId: 'B', effect: 'prone' }).events)).toBe(0);
  });
  it('sayılmayanlar: Vex, düz saldırı, zaten Prone olanı devirmek, tarafına geçen yaratık, düşen hedef', () => {
    expect(yanki(yap(YENI, silah('Shortsword'), (r) => vur(r, /Shortsword/)).ev)).toBe(0);
    expect(yanki(yap(YENI, { sheet: { weapons: [{ name: 'Longsword' }] } }, (r) => vur(r, /Longsword/)).ev)).toBe(0);
    expect(yanki(yap(YENI, silah('Quarterstaff'), (r) => vur(r, /Quarterstaff/), CIZME, (r) => r.yama('B', { conditions: ['Prone'] })).ev)).toBe(0);
    const { r, ev } = yap(YENI, B('Charm Person'), buyuYap('Charm Person', 1));
    expect([r.c('B').side, yanki(ev)]).toEqual(['party', 0]);
    expect(yanki(yap(YENI, silah('Quarterstaff'), (q) => vur(q, /Quarterstaff/), CIZME, (q) => q.yama('B', { hp: 1 })).ev)).toBe(0);
  });
  it('aynı tetiği kullanan öbür eşyalar değişmez: 203\'te sayımı genişleten tek eşya çizmeler (öbürleri 205 ilkeli)', () => {
    const ilkeller = (v: unknown): Array<Record<string, unknown>> => (v && typeof v === 'object' ? [...('tur' in v ? [v as Record<string, unknown>] : []), ...Object.values(v).flatMap(ilkeller)] : []);
    const genis = items.filter((i) => ilkeller(i.paket).some((p) => p.herDurum === true && p.surumMin !== 205)).map((i) => i.id);
    expect(genis).toEqual([CIZME]);
    // Şifacı Omuz Örtüsü: Poisoned olmayan düşmanı devirmek iki sürümde de iyileştirmez.
    for (const v of [ESKI, YENI]) {
      const { ev } = yap(v, {}, () => ({ type: 'shove', actorId: 'A', targetId: 'B', effect: 'prone' }), 'menders-mantle', (r) => r.yama('A', { hp: 10 }));
      expect(ev.filter((e) => e.type === 'healed'), String(v)).toEqual([]);
    }
  });
});
