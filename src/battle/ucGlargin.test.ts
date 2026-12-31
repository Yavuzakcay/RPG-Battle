/**
 * Görev UC-ALT-SINIF (228): Glargin: Dipsiz Mide (hedefli, alan, kalıcı alan, dost büyüsü, Counterspell, tepki büyüsü, taşma), Aç El,
 * Hazım, Açlık Krizi, Geri Kusma; 226'da yok; replay aynı.
 */
import { describe, expect, it } from 'vitest';
import { midede, MIDE, KILIT, GLARGIN } from './glarginCore';
import { replay } from './reduce';
import { chooseCommand } from './ai';
import { sword } from './fixtures';
import { UC_VERSION } from './ucAltSinifSurum';
import { deriveStats } from '../rules/stats';
import { fullStatus, shortRestStatus } from '../rules/characterRest';
import { alwaysAnswer } from '../rules/reactionChoice';
import { buyucu, high, iyi, kotu, low, mid, olay, secenek, ucSahne, ucSheet, type Sahne } from './ucKit';
import type { BattleEvent, Combatant, Command } from './types';

const K = (f: string) => `imza:${GLARGIN}/${f}`;
const S = (lv: number, o: Sahne = {}) => ucSahne('warlock', GLARGIN, lv, o);
type R = ReturnType<typeof S>;
const F = (f: string, x: object = {}): Command => ({ type: 'use_feature', actorId: 'A', feature: K(f), ...x } as Command);
const buyu = (who: string, spellName: string, slotLevel: number, x: object = {}): Command => ({ type: 'cast_spell', actorId: who, spellName, ...(slotLevel ? { slotLevel } : {}), ...x } as Command);
const el = (r: R) => secenek(r.c('A'), 'unarmed-strike');
const dol = (r: R) => midede(r.c('A'));
const D = (...n: string[]): Sahne => ({ foes: [{ id: 'B', ...buyucu(...n) }], hero: { hp: 30 } });
const kaydet = (evs: BattleEvent[]) => olay(evs, 'save_resolved').filter((e) => e.targetId === 'A');

describe('Glargin: Dipsiz Mide', () => {
  it('3: hedefli düşman büyüsü işlemez; mide yapıldığı seviye, cantrip 1; seviyesi yüksek büyü normal işler; 226 savaşta yok', () => {
    const r = S(3, D('Hold Person', 'Fire Bolt', 'Blindness/Deafness'));
    r.sira('B');
    const hp = r.c('A').hp;
    r.do(buyu('B', 'Hold Person', 2, { targetId: 'A', targetIds: ['A'] }), low);
    expect([r.c('A').conditions, r.c('A').effects?.some((e) => e.grants?.includes('Paralyzed')) ?? false, dol(r)]).toEqual([[], false, 2]);
    r.taze('B');
    r.do(buyu('B', 'Fire Bolt', 0, { targetId: 'A' }), high);
    expect([r.c('A').hp, dol(r)]).toEqual([hp, 3]);
    r.sira('A'); r.sira('B');
    r.do(buyu('B', 'Hold Person', 3, { targetId: 'A', targetIds: ['A'] }), low);
    expect(dol(r)).toBe(3);
    expect(r.c('A').effects?.some((e) => e.grants?.includes('Paralyzed')) || r.c('A').conditions.includes('Paralyzed')).toBe(true);
    expect(replay(r.events)).toEqual(r.state);
    const e = S(3, { ...D('Fire Bolt'), surum: UC_VERSION - 1 });
    e.sira('B'); e.do(buyu('B', 'Fire Bolt', 0, { targetId: 'A' }), high);
    expect(e.c('A').hp).toBeLessThan(hp);
  });

  it('kapasite CON puanı; yutma sınırı 3/5/9/17. seviyede 2/3/5/9', () => {
    expect(S(3).c('A').mideEnCok).toBe(deriveStats(ucSheet('warlock', GLARGIN, 3)).scores.con);
    for (const [lv, sv] of [[3, 2], [5, 3], [9, 5], [17, 9]] as const) {
      const dene = (slot: number) => { const r = S(lv, { ...D('Fireball'), hero: { hp: 200, maxHp: 200 } }); r.sira('B'); r.do(buyu('B', 'Fireball', slot, { targetHex: { col: 5, row: 3 } })); return dol(r); };
      if (sv >= 3) expect(dene(sv)).toBe(sv);
      if (sv < 9) expect(dene(Math.max(3, sv + 1))).toBe(0);
    }
  });

  it('dostun büyüsü de işlemez (iyileştirme); kendi cantrip\'i ve iksir işler', () => {
    const r = S(5, { hero: { hp: 10, consumables: { 'potion-of-healing': 1 }, spellNames: ['Eldritch Blast'] }, dost: { ...buyucu('Cure Wounds', 'Healing Word') } });
    r.sira('C');
    r.do(buyu('C', 'Healing Word', 1, { targetId: 'A' }));
    expect([r.c('A').hp, dol(r)]).toEqual([10, 1]);
    r.sira('A');
    r.do({ type: 'use_item', actorId: 'A', itemId: 'potion-of-healing', targetId: 'A' } as Command);
    r.do({ type: 'cast_spell', actorId: 'A', spellName: 'Eldritch Blast', targetId: 'B' } as Command, high);
    expect([r.c('A').hp > 10, r.c('B').hp < 200, dol(r)]).toEqual([true, true, 1]);
  });

  it('alan büyüsü: Glargin etkilenmez, yanındaki etkilenir; tek yapım bir kez doldurur', () => {
    const r = S(5, { ...D('Fireball'), yer: { C: { col: 5, row: 4 } }, dost: { saves: kotu, hp: 100, maxHp: 100 } });
    r.sira('B');
    const ev = r.do(buyu('B', 'Fireball', 3, { targetHex: { col: 5, row: 3 } }));
    expect([kaydet(ev).length, r.c('A').hp, r.c('C').hp < 100, dol(r)]).toEqual([0, 30, true, 3]);
    expect(replay(r.events)).toEqual(r.state);
  });

  it('kalıcı alan: ilk değişte yutulur (bir kez), sonraki turlarda işlemez; başkasına işler', () => {
    const r = S(7, { ...D('Moonbeam', 'Spirit Guardians'), hero: { hp: 40, maxHp: 40 }, yer: { B: { col: 9, row: 3 } } });
    r.sira('B');
    r.do(buyu('B', 'Moonbeam', 2, { targetHex: { col: 5, row: 3 } }), low);
    expect([r.c('A').hp, dol(r)]).toEqual([40, 2]);
    r.sira('A'); r.do({ type: 'end_turn', actorId: 'A' }, low); r.sira('A', low);
    r.do({ type: 'end_turn', actorId: 'A' }, low);
    expect([r.c('A').hp, dol(r)]).toEqual([40, 2]);
    // Sonradan içine girilen alan.
    const g = S(7, { ...D('Moonbeam'), hero: { hp: 40, maxHp: 40 }, yer: { B: { col: 11, row: 3 }, C: { col: 8, row: 3 } } });
    g.sira('B'); g.do(buyu('B', 'Moonbeam', 2, { targetHex: { col: 8, row: 3 } }), low);
    expect(dol(g)).toBe(0);
    g.sira('A', low);
    g.do({ type: 'move', actorId: 'A', to: { col: 7, row: 3 } } as Command, low);
    if (g.state.order[g.state.turnIndex] === 'A') g.do({ type: 'end_turn', actorId: 'A' }, low);
    expect([g.c('A').hp, dol(g)]).toEqual([40, 2]);
    expect(replay(g.events)).toEqual(g.state);
  });

  it('Counterspell yutulur: Glargin\'in cantrip\'i sürer, büyücünün tepkisi ve slotu gider', () => {
    const r = S(7, { foes: [{ id: 'B', ...buyucu('Counterspell'), reactions: [{ id: 'spells:counterspell', name: 'Counterspell', spell: 'Counterspell', kind: 'counterspell', save: 'con', rangeFt: 60 }] as never }], hero: { saves: kotu, spellNames: ['Eldritch Blast'] } });
    // Öneri cantrip'e Counterspell yapmaz: tepki "Her zaman".
    const ev = r.do({ type: 'cast_spell', actorId: 'A', spellName: 'Eldritch Blast', targetId: 'B' } as Command, Object.assign(() => 0.85, { react: alwaysAnswer }));
    expect([olay(ev, 'reaction_used').length, dol(r), r.c('B').hp < 200]).toEqual([1, 3, true]);
  });

  it('tepki büyüsü (Hellish Rebuke) yutulur', () => {
    const r = S(5, { hero: { hp: 30 }, foes: [{ id: 'B', ...buyucu('Hellish Rebuke'), reactions: [{ id: 'spells:hellish-rebuke', name: 'Hellish Rebuke', spell: 'Hellish Rebuke', kind: 'rebuke', rangeFt: 60 }] as never }] });
    const ev = r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: el(r) } as Command, high);
    expect(olay(ev, 'reaction_used').length).toBeGreaterThan(0);
    expect(r.c('A').hp).toBe(30);
    expect(dol(r)).toBeGreaterThan(0);
  });

  it('taşma: büyü tam işler, bayılır (hasarla uyanır), dinlenmeye dek yutmaz; mide olduğu gibi kalır', () => {
    const r = S(5, { ...D('Fire Bolt', 'Hold Person', 'Fireball'), hero: { hp: 200, maxHp: 200, resources: { [MIDE]: 1, [KILIT]: 1 } as never } });
    r.sira('B');
    r.do(buyu('B', 'Fireball', 3, { targetHex: { col: 5, row: 3 } }));
    expect(r.c('A').hp).toBeLessThan(200);
    const bay = (c: Combatant) => c.conditions.includes('Unconscious') || !!c.effects?.some((e) => e.grants?.includes('Unconscious'));
    expect([bay(r.c('A')), r.c('A').resources[KILIT], r.c('A').resources[MIDE]]).toEqual([true, 0, 1]);
    r.taze('B');
    r.do(buyu('B', 'Fire Bolt', 0, { targetId: 'A' }), high);
    expect(bay(r.c('A'))).toBe(false);
    expect(r.c('A').resources[MIDE]).toBe(1);
    expect(replay(r.events)).toEqual(r.state);
  });

  it('dinlenme mideyi boşaltır ve kilidi açar', () => {
    const sheet = ucSheet('warlock', GLARGIN, 5);
    const tam = fullStatus(sheet);
    expect([tam.resources[MIDE], tam.resources[KILIT]]).toEqual([deriveStats(sheet).scores.con, 1]);
    const son = shortRestStatus(sheet, { ...tam, resources: { ...tam.resources, [MIDE]: 0, [KILIT]: 0 } }, 0, mid);
    const st = (son as { status?: typeof tam }).status ?? (son as unknown as typeof tam);
    expect([st.resources[MIDE], st.resources[KILIT]]).toEqual([tam.resources[MIDE], 1]);
  });
});

describe('Glargin: Aç El, Hazım, Açlık Krizi, Geri Kusma', () => {
  it('3: silahsız 1d6 + DEX, zırhsız AC 10 + DEX + CON, seviyeli büyü yok, yuva isabette seviye başına 1d8 Force (turda bir)', () => {
    const r = S(3);
    const d = deriveStats(ucSheet('warlock', GLARGIN, 3));
    expect(r.c('A').ac).toBe(10 + d.modifiers.dex + d.modifiers.con);
    expect([el(r).damage, el(r).ability, el(r).damageType, el(r).attackBonus]).toEqual([`1d6+${d.modifiers.dex}`, 'dex', 'bludgeoning', d.modifiers.dex + d.proficiency]);
    r.koy('A', { spellNames: ['Hex', 'Eldritch Blast'] });
    expect(r.hata(buyu('A', 'Hex', 2, { targetId: 'B' }))).toMatch(/seviyeli büyü/);
    expect(r.hata(F('slot-force'))).toMatch(/isabetin yok/);
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: el(r) } as Command, high);
    const e = olay(r.do(F('slot-force')), 'extra_damage')[0]!;
    expect([e.rolls.length, e.damageType, r.c('A').spellSlots[1]]).toEqual([2, 'force', 1]);
    expect(r.hata(F('slot-force'))).toMatch(/turda bir/);
    expect(replay(r.events)).toEqual(r.state);
  });

  it('3: Attack eyleminden sonra bonus eylemle bir vuruş daha; Attack olmadan, bonus eylem harcanmışken ve 227 savaşta yok', () => {
    const vur = { type: 'bonus_strike', actorId: 'A', targetId: 'B' } as Command;
    const r = S(3);
    expect(r.hata(vur)).toMatch(/önce Attack/);
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: el(r) } as Command, high);
    const hp = r.c('B').hp;
    const e = olay(r.do(vur, high), 'attack_resolved')[0]!;
    expect([e.hit, r.c('B').hp < hp, r.c('A').economy.bonus]).toEqual([true, true, true]);
    expect(r.hata(vur)).toBeTruthy();
    // Sonraki turda yeniden Attack ister.
    r.sira('A'); r.taze('A'); r.state = { ...r.state, round: r.state.round + 1 };
    expect(r.hata(vur)).toMatch(/önce Attack/);
    // Silahla yapılan Attack da açar.
    const k = S(3); k.do({ type: 'attack', actorId: 'A', targetId: 'B', option: sword } as Command, low); k.do(vur, high);
    expect(k.c('A').economy.bonus).toBe(true);
    expect(replay(k.events)).toEqual(k.state);
    const eski = S(3, { surum: UC_VERSION - 1 });
    eski.do({ type: 'attack', actorId: 'A', targetId: 'B', option: el(eski) } as Command, high);
    expect(eski.hata(vur)).toBeTruthy();
    expect(eski.c('A').tempHp ?? 0).toBe(0);
  });

  it('yapay zekâ: saldırıları bitince bonus eylemle vurur', () => {
    const r = S(5, { hero: { spellSlots: [0, 0, 0] } });
    const turler: string[] = [];
    for (let i = 0; i < 6; i++) { const c = chooseCommand(r.state); if (c.type === 'end_turn') break; turler.push(c.type); r.do(c, high); }
    expect(turler.filter((t) => t === 'attack' || t === 'bonus_strike')).toEqual(['attack', 'attack', 'bonus_strike']);
  });

  it('3: turdaki ilk Aç El isabetinde yeterlilik bonusu kadar geçici can; ikinci isabette yok, fazlası varsa kalır', () => {
    const r = S(5);
    const vur = (f: () => number) => olay(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: el(r) } as Command, f), 'temp_hp').map((e) => e.amount);
    expect(vur(high)).toEqual([3]);
    r.koy('A', { tempHp: 0 });
    expect(vur(high)).toEqual([]);
    const f = S(5, { hero: { tempHp: 9 } });
    f.do({ type: 'attack', actorId: 'A', targetId: 'B', option: el(f) } as Command, high);
    expect(f.c('A').tempHp).toBe(9);
    const i = S(5); i.do({ type: 'attack', actorId: 'A', targetId: 'B', option: el(i) } as Command, low);
    expect(i.c('A').tempHp ?? 0).toBe(0);
  });

  it('Dayanıklılık: azami can Warlock seviyesi başına +2; çoklu sınıfta yalnız Warlock seviyesi', () => {
    const can = (alt: string, lv: number, x: object = {}) => deriveStats({ ...ucSheet('warlock', alt, lv), ...x }).maxHp;
    for (const lv of [3, 7, 20]) expect(can(GLARGIN, lv) - can('imza_astrolog', lv)).toBe(2 * lv);
    const mc = { classes: [{ classId: 'warlock', level: 3, subclassId: '' }, { classId: 'fighter', level: 2 }], level: 5 };
    const w = (alt: string) => can(alt, 5, { classes: mc.classes.map((c) => (c.classId === 'warlock' ? { ...c, subclassId: alt } : c)) });
    expect(w(GLARGIN) - w('imza_astrolog')).toBe(6);
  });

  it('3: savaş başında seviyeli büyüler listeden kalkar; 5: Attack\'ta iki saldırı', () => {
    const r = S(5, { sheet: { spellNames: ['Hex', 'Eldritch Blast', 'Hellish Rebuke'] } });
    expect(r.c('A').spellNames).toEqual(['Eldritch Blast']);
    expect(r.c('A').reactions?.some((x) => x.spell) ?? false).toBe(false);
    expect([S(3).c('A').attacksPerAction, r.c('A').attacksPerAction]).toEqual([1, 2]);
  });

  it('biçimin doğal silahı: DEX, tür doğal silahınki, zarlardan büyüğü, toplanmaz', () => {
    const dogal = (damage: string) => ({ label: 'Isırık', attackBonus: 9, damage, damageType: 'piercing', ranged: false, spell: false, reachFt: 5, tag: 'bite', weaponId: 'beast:bite', beast: true, ability: 'str', abilityMod: 5 }) as never;
    const vur = (damage: string) => { const r = S(3, { hero: { weaponOptions: [dogal(damage)] } }); return olay(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: r.c('A').weaponOptions[0] } as Command, high), 'attack_resolved')[0]!; };
    const [kucuk, buyuk] = [vur('1d4+5'), vur('2d6+5')];
    expect([kucuk.damageRolls.length, kucuk.damageType, buyuk.damageRolls.length]).toEqual([1, 'piercing', 2]);
    // GLARGIN-MIDE (229): sahnede silah yok (eller boş): 3. seviyede 1d8.
    expect(kucuk.appliedDamage).toBe(7 + 3); // 1d8 (0,85 → 7) + DEX 3
  });

  it('6: Hazım: yutulan büyünün 3 katı geçici HP', () => {
    const r = S(6, D('Hold Person'));
    r.sira('B'); r.do(buyu('B', 'Hold Person', 2, { targetId: 'A', targetIds: ['A'] }));
    expect(r.c('A').tempHp).toBe(6);
  });

  it('10: Açlık Krizi: Aç El avantajlı, hasarın yarısı iyileşir; WIS tutmazsa en yakındakine (dost) saldırır, tutarsa kendi turu', () => {
    const r = S(10, { hero: { hp: 20, saves: kotu }, yer: { C: { col: 5, row: 4 }, B: { col: 8, row: 3 } } });
    r.do(F('hunger-frenzy'));
    r.sira('C'); r.do({ type: 'end_turn', actorId: 'C' });
    const once = r.c('C').hp;
    const bas = r.events.length;
    r.sira('A', high);
    expect(olay(r.events.slice(bas), 'save_resolved').some((e) => e.actorId === 'A' && !e.success)).toBe(true);
    expect(r.c('C').hp).toBeLessThan(once);
    expect(r.c('A').hp).toBeGreaterThan(20);
    const t = S(10, { hero: { hp: 20, saves: iyi } });
    t.do(F('hunger-frenzy')); t.tur(high);
    expect(t.c('C').hp).toBe(60);
    const a = olay(t.do({ type: 'attack', actorId: 'A', targetId: 'B', option: el(t) } as Command, high), 'attack_resolved')[0]!;
    expect([a.mode, t.c('A').hp]).toEqual(['advantage', 20 + Math.floor(a.appliedDamage / 2)]);
    expect(replay(t.events)).toEqual(t.state);
  });

  it('14: Geri Kusma: 30 ft koni, her 2 doluluk 1d6 Force (en çok 10d6), DEX yarım, mide boşalır; boş midede olmaz', () => {
    const r = S(14, { foes: [{ id: 'B' }, { id: 'B2', saves: iyi }] });
    expect(r.hata(F('regurgitate', { to: { col: 7, row: 3 } }))).toMatch(/doluluk/);
    r.koy('A', { resources: { ...r.c('A').resources, [MIDE]: r.c('A').mideEnCok! - 7 } });
    const ev = r.do(F('regurgitate', { to: { col: 7, row: 3 } }), mid);
    const [b, b2] = ['B', 'B2'].map((id) => olay(ev, 'save_resolved').find((e) => e.targetId === id)!);
    expect([b!.damageRolls.length, b!.damageType, dol(r)]).toEqual([3, 'force', 0]);
    expect(b2!.appliedDamage).toBe(Math.floor(b!.appliedDamage / 2));
    r.taze(); r.koy('A', { resources: { ...r.c('A').resources, [MIDE]: 0 } });
    expect(r.hata(F('regurgitate', { to: { col: 7, row: 3 } }))).not.toBeNull();
    expect(replay(r.events)).toEqual(r.state);
  });
});
