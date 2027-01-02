/**
 * Görev GLARGIN-MIDE ekleri (229): adla tanınan sürdürülen büyü, 0 HP'de mide, Aç El tablosu, Dans Koleji (silah, Ritim, Extra Attack),
 * Gerçek Suret 8d10; 228'de eski davranış; replay aynı.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { chooseCommand } from './ai';
import { acElDurumu, ellerBos, GLARGIN, midede } from './glarginCore';
import { setDefaultRuleVersion } from './create';
import { MIDE_VERSION } from './mideSurum';
import { ritimOf } from './imzaDans';
import { replay } from './reduce';
import { sword } from './fixtures';
import { sheetWeaponProficient } from '../rules/mastery';
import { onerilenTakim } from '../rules/altSinifEsya';
import { recommendedKit } from '../screens/builderDefaults';
import { items, weapons } from '../data';
import { buyucu, high, iyi, kotu, low, mid, olay, secenek, ucSahne, ucSheet, type Sahne } from './ucKit';
import type { AttackOption, Command } from './types';

afterEach(() => setDefaultRuleVersion(MIDE_VERSION));
/** 228 savaşçısı ve savaşı: kahraman da o sürümle kurulur. */
const eski = (classId: string, sub: string, lv: number, o: Sahne = {}) => { setDefaultRuleVersion(MIDE_VERSION - 1); return ucSahne(classId, sub, lv, { ...o, surum: MIDE_VERSION - 1 }); };
const G = (lv: number, o: Sahne = {}) => ucSahne('warlock', GLARGIN, lv, o);
type R = ReturnType<typeof G>;
const buyu = (who: string, spellName: string, slotLevel: number, x: object = {}): Command => ({ type: 'cast_spell', actorId: who, spellName, ...(slotLevel ? { slotLevel } : {}), ...x } as Command);
const takip = (who: string, x: object = {}): Command => ({ type: 'spell_followup', actorId: who, ...x } as Command);
const D = (...n: string[]): Sahne => ({ foes: [{ id: 'B', ...buyucu(...n) }], hero: { hp: 100, maxHp: 100, saves: kotu } });
const bosEl: Partial<Parameters<typeof ucSheet>[3]> = { weapons: [] };
const elSecenek = (r: R) => secenek(r.c('A'), 'unarmed-strike');
/** Silahsız vuruşun o sahnedeki hasar zarı (atılan yüzlerden). */
const zarAt = (r: R, command: Command = { type: 'attack', actorId: 'A', targetId: 'B', option: elSecenek(r) } as Command) => {
  const e = olay(r.do(command, high), 'attack_resolved')[0]!;
  return { sayi: e.damageRolls.length, toplam: e.rawDamage };
};

describe('1: sürdürülen büyü adıyla tanınır (bir yapım bir kez doldurur)', () => {
  const nokta = { col: 5, row: 3 };
  const durum: Array<[string, number, Command, Command]> = [
    ['Call Lightning', 3, buyu('B', 'Call Lightning', 3, { targetHex: nokta }), takip('B', { targetId: 'A', targetHex: nokta })],
    ['Heat Metal', 2, buyu('B', 'Heat Metal', 2, { targetId: 'A' }), takip('B', { targetId: 'A' })],
    ['Vampiric Touch', 3, buyu('B', 'Vampiric Touch', 3, { targetId: 'A' }), takip('B', { targetId: 'A' })],
    ['Sunbeam', 6, buyu('B', 'Sunbeam', 6, { targetHex: nokta }), takip('B', { targetId: 'A' })],
    ['Eyebite', 6, buyu('B', 'Eyebite', 6, { targetId: 'A' }), takip('B', { targetId: 'A' })],
    ['Telekinesis', 5, buyu('B', 'Telekinesis', 5, { targetId: 'A' }), takip('B', { targetId: 'A' })],
    ['Moonbeam', 2, buyu('B', 'Moonbeam', 2, { targetHex: nokta }), takip('B', { targetId: 'A', targetHex: nokta })],
  ];
  it.each(durum)('%s', (_ad, sv, yap, tekrar) => {
    const r = G(17, { foes: [{ id: 'B', saves: iyi, ...buyucu(_ad) }], hero: { hp: 100, maxHp: 100, saves: kotu, metalArmor: true }, sheet: { ...bosEl, baseScores: { str: 10, dex: 16, con: 20, int: 10, wis: 10, cha: 16 } } });
    r.sira('B', low); r.do(yap, high);
    expect(midede(r.c('A'))).toBe(sv);
    r.sira('A', low); r.sira('B', low);
    const once = midede(r.c('A'));
    r.do(tekrar, high);
    expect(midede(r.c('A'))).toBe(once);
    expect(replay(r.events)).toEqual(r.state);
  });

  it('228: Call Lightning tekrarı mideyi yine doldurur', () => {
    const r = eski('warlock', GLARGIN, 7, { ...D('Call Lightning'), yer: { B: { col: 12, row: 3 } } });
    r.sira('B'); r.do(buyu('B', 'Call Lightning', 3, { targetHex: nokta }), low);
    r.sira('A', low); r.sira('B', low);
    r.do(takip('B', { targetId: 'A', targetHex: nokta }), low);
    expect(midede(r.c('A'))).toBe(6);
  });
});

describe('2: 0 HP\'de mide çalışmaz', () => {
  const yerde = { hero: { hp: 0, maxHp: 100, life: 'dying' as const }, dost: { ...buyucu('Healing Word', 'Cure Wounds') } };
  it('dostun iyileştirmesi işler ve kaldırır; yer dolmaz', () => {
    const r = G(5, yerde);
    r.sira('C');
    r.do(buyu('C', 'Healing Word', 1, { targetId: 'A' }), high);
    expect(r.c('A').hp).toBeGreaterThan(0);
    expect(midede(r.c('A'))).toBe(0);
    expect(replay(r.events)).toEqual(r.state);
  });
  it('228: iyileştirme mideye gider', () => {
    const r = eski('warlock', GLARGIN, 5, yerde);
    r.sira('C');
    r.do(buyu('C', 'Healing Word', 1, { targetId: 'A' }), high);
    expect(r.c('A').hp).toBe(0);
    expect(midede(r.c('A'))).toBe(1);
  });
});

describe('3: Aç El zarı seviyeye ve ellere göre', () => {
  const S = (lv: number, sheet: Parameters<typeof ucSheet>[3]) => G(lv, { sheet: { baseScores: { str: 10, dex: 16, con: 14, int: 10, wis: 10, cha: 16 }, ...sheet } });
  const zar = (r: R) => acElDurumu(r.state, r.c('A'), elSecenek(r))!;
  it.each([[3, '1d6', '1d8'], [5, '1d8', '1d10'], [11, '1d10', '1d12'], [17, '1d12', '2d8']])('seviye %i: elde silah %s, eller boş %s', (lv, dolu, bos) => {
    expect(zar(S(lv, {}))).toEqual({ zar: dolu, bos: false });
    expect(zar(S(lv, bosEl))).toEqual({ zar: bos, bos: true });
    expect(zar(S(lv, { ...bosEl, shield: true }))).toEqual({ zar: dolu, bos: false });
  });

  it('atılan zar o anki zar; silahı bırakınca büyür', () => {
    const r = S(17, {});
    r.sira('A');
    expect(zarAt(r).sayi).toBe(1);
    const b = S(17, bosEl);
    b.sira('A');
    expect(zarAt(b).sayi).toBe(2);
    expect(replay(b.events)).toEqual(b.state);
    r.taze();
    r.do({ type: 'drop_item', actorId: 'A', item: 'dagger' } as Command);
    expect(ellerBos(r.c('A'))).toBe(true);
    r.taze();
    expect(zarAt(r).sayi).toBe(2);
  });

  it('küçük asa, Katlanır Kalkan ve yan aile silahı el doldurmaz; ana aile silahı doldurur', () => {
    const esya = (aile: string) => items.find((i) => i.aile === aile && i.evre === 1)!.name;
    expect(zar(S(5, { ...bosEl, itemNames: [esya('spell-wand'), esya('folding-buckler')] })).bos).toBe(true);
    const yan = items.find((i) => i.aile === 'throwing-dagger' && i.evre === 1)!;
    expect(zar(S(5, { weapons: [{ name: 'Dagger', esya: yan.name }], itemNames: [yan.name] })).bos).toBe(true);
    const ana = items.find((i) => i.aile === 'eye-medallion' && i.evre === 1)!;
    expect(zar(S(5, { weapons: [{ name: weapons.find((w) => w.id === ana.katalog!.taban)!.name, esya: ana.name }], itemNames: [ana.name] })).bos).toBe(false);
  });

  it('`bosEl` silahı (eldiven ailesi) doldurmaz', () => {
    const dagger = weapons.find((w) => w.id === 'dagger')!;
    dagger.bosEl = true;
    try { expect(zar(S(5, {})).bos).toBe(true); } finally { delete dagger.bosEl; }
  });

  it('bonus vuruş ve fırsat saldırısı aynı zarla', () => {
    const r = S(17, bosEl);
    r.sira('A');
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: elSecenek(r) } as Command, high);
    expect(zarAt(r, { type: 'bonus_strike', actorId: 'A', targetId: 'B' } as Command).sayi).toBe(2);
    const f = S(17, bosEl);
    f.sira('B');
    const ev = f.do({ type: 'move', actorId: 'B', to: { col: 9, row: 3 } } as Command, high);
    const vurus = olay(ev, 'attack_resolved').find((e) => e.actorId === 'A');
    expect(vurus?.damageRolls).toHaveLength(2);
  });

  it('biçimde eller boş; doğal silahla ortalaması büyük olan', () => {
    const dogal = (damage: string): AttackOption => ({ ...sword, label: 'Pençe', damage, weaponId: undefined, beast: true, damageType: 'slashing' } as unknown as AttackOption);
    const vur = (damage: string) => {
      const r = G(5, { sheet: bosEl, hero: { weaponOptions: [dogal(damage)], shape: { form: 'x' } as never, shieldHeld: true } });
      return olay(r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: r.c('A').weaponOptions[0] } as Command, high), 'attack_resolved')[0]!;
    };
    expect(vur('1d4').appliedDamage).toBe(9 + 3); // 1d10 (0,85 → 9)
    expect(vur('2d8').damageRolls).toHaveLength(2);
  });

  it('228: hep 1d6', () => {
    const r = eski('warlock', GLARGIN, 17, { sheet: bosEl });
    expect(elSecenek(r).damage).toMatch(/^1d6/);
    expect(acElDurumu(r.state, r.c('A'), elSecenek(r))).toBeNull();
    r.sira('A');
    expect(zarAt(r).sayi).toBe(1);
  });

  it('hazır donanım ana yerde eldiven (el doldurmaz), küçük asa ve Katlanır Kalkan verir; yapay zekâ yerden silah almaz', () => {
    const s = ucSheet('warlock', GLARGIN, 17, { itemNames: [] });
    const t = onerilenTakim(s);
    expect([t.ana?.aile, t.yan?.aile, t.kalkan?.aile]).toEqual(['starhunger-gauntlet', 'spell-wand', 'folding-buckler']);
    expect(recommendedKit('warlock', s)).toEqual({ armorName: 'Zırhsız', shield: false, weapons: [] });
    expect(recommendedKit('warlock', s, true)).toEqual({ armorName: 'Zırhsız', shield: false, weapons: [], takim: [t.yan!.name, t.ana!.name, t.kalkan!.name], ana: t.ana!.name });
    const r = S(5, {});
    r.sira('A');
    r.do({ type: 'drop_item', actorId: 'A', item: 'dagger' } as Command);
    expect(chooseCommand(r.state)?.type).not.toBe('pick_up');
  });
});

describe('4–6: Dans Koleji', () => {
  const S = (lv: number, o: Sahne = {}) => ucSahne('bard', 'imza_dans', lv, o);
  const cevik = () => weapons.find((w) => w.name === 'Scimitar')!;
  const sheet = (lv: number) => ucSheet('bard', 'imza_dans', lv);

  it('3: Finesse Martial yakın dövüş silahlarında yetkinlik; 228 savaşçısında yok', () => {
    for (const ad of ['Rapier', 'Scimitar', 'Shortsword', 'Whip']) expect(sheetWeaponProficient(sheet(3), weapons.find((w) => w.name === ad)!), ad).toBe(true);
    expect(sheetWeaponProficient(sheet(3), weapons.find((w) => w.name === 'Greatsword')!)).toBe(false);
    expect(sheetWeaponProficient(sheet(2), cevik())).toBe(false);
    const bonus = (r: R) => secenek(r.c('A'), 'scimitar').attackBonus;
    const o = { sheet: { weapons: [{ name: 'Scimitar' }] } };
    expect(bonus(S(3, o)) - bonus(eski('bard', 'imza_dans', 3, o))).toBe(2);
  });

  it('savaş 1 Ritimle başlar; yürümeden biten tur 1 düşürür; 228: 0 ile başlar, sıfırlanır', () => {
    const r = ucSahne('bard', 'imza_dans', 3);
    // Sahne `startBattle`'dan geçer: Ritim oradan.
    expect(ritimOf(r.c('A'))).toBe(1);
    r.sira('A'); r.tur();
    expect(ritimOf(r.c('A'))).toBe(0);
    const uc = S(3);
    uc.koy('A', { effects: uc.c('A').effects!.map((e) => (e.name === 'Ritim' ? { ...e, ritim: 3, dice: { on: ['attack'], die: '3', sign: 1 } } as typeof e : e)) });
    uc.sira('A'); uc.do({ type: 'end_turn', actorId: 'A' });
    expect(ritimOf(uc.c('A'))).toBe(2);
    expect(replay(uc.events)).toEqual(uc.state);
    expect(ritimOf(eski('bard', 'imza_dans', 3).c('A'))).toBe(0);
  });

  it('6: Attack eyleminde iki saldırı; yapay zekâ ikisini de yapar; 5\'te ve 228\'de tek', () => {
    expect(S(6).c('A').attacksPerAction).toBe(2);
    expect(S(5).c('A').attacksPerAction).toBe(1);
    expect(eski('bard', 'imza_dans', 6).c('A').attacksPerAction).toBe(1);
    setDefaultRuleVersion(MIDE_VERSION);
    const r = S(6, { sheet: { weapons: [{ name: 'Rapier' }], spellNames: [] } });
    r.sira('A');
    let vurus = 0;
    for (let i = 0; i < 8 && r.state.order[r.state.turnIndex] === 'A'; i++) {
      const c = chooseCommand(r.state) ?? { type: 'end_turn', actorId: 'A' } as Command;
      vurus += olay(r.do(c, mid), 'attack_resolved').filter((e) => e.actorId === 'A').length;
    }
    expect(vurus).toBe(2);
    expect(replay(r.events)).toEqual(r.state);
  });
});

describe('7: Gerçek Suret 8d10', () => {
  const vur = (r: R) => olay(r.do({ type: 'use_feature', actorId: 'A', feature: 'imza:imza_binbir_suret/true-visage', targetId: 'B' } as Command), 'save_resolved')[0]!;
  it('229: 8d10, başaran yarım; 228: 4d10', () => {
    const e = vur(ucSahne('warlock', 'imza_binbir_suret', 14));
    expect(e.damageRolls).toHaveLength(8);
    expect(vur(eski('warlock', 'imza_binbir_suret', 14)).damageRolls).toHaveLength(4);
  });
});
