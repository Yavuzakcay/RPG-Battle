/**
 * Görev SILAH-AILELERI PR 3b (kural sürümü 154; harita/belgeler/BUMERANG-PLAN.md §5, §8): 11 sınıf silahı ailesi. Aile başına veri
 * (7 evre, taban, ustalık, sınıf, yetkinlik), büyü silahlarının yetenek/menzil/tür davranışı, fırlatılıp dönen aileler, Pakt Kılıcı'nın
 * Pact of the Blade koşulu ve taş takılı büyü silahında silahın kendi hasarının taşın türüne dönmesi.
 */
import { satirlar } from './silahTestKit';
import { describe, expect, it } from 'vitest';
import { combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { CURRENT_RULES } from './ruleVersion';
import { mk } from './fixtures';
import { blankCharacter } from '../rules/builder';
import { activeItemNames, classLockMet, type CharacterSheet } from '../rules/stats';
import { sheetWeaponProficient, weaponMasteryId } from '../rules/mastery';
import { familySpellWeapon } from '../rules/sockets';
import { items, weapons } from '../data';
import aileler from '../../data/esya-aileleri.json';
import bag from '../../data/esya-silah-bagi.json';
import type { AttackOption, BattleState, Combatant } from './types';

type Aile = { id: string; sinif: string; siniflar?: Array<[string, string]>; taban: string; ustalik: string; buyuSilahi: boolean; uyumKosul?: string; grup: string };
const AILELER = aileler.silah as unknown as Aile[];
/** Sınıf başına ilk on iki aile; ALT-SINIF-ESYA alt sınıflar için on dört aile daha ekledi. */
const EK = ['tide-trident', 'throwing-dagger', 'knight-sword', 'throwing-star', 'wrist-blade', 'crystal-dagger', 'duelist-rapier', 'war-axe', 'war-bow', 'war-yataghan', 'siege-hammer', 'headsman-axe', 'harpoon-gun', 'wayfarer-staff', 'flying-sword', 'katana'];
const ILK = AILELER.filter((f) => !EK.includes(f.id));
const nm = (id: string) => (items.find((i) => i.id === id) as { name: string }).name;
const MASTERY: Record<string, string> = { Graze: 'graze', Cleave: 'cleave', Sap: 'sap', Topple: 'topple', Vex: 'vex', Nick: 'nick', Slow: 'slow', Push: 'push' };

describe('SILAH-AILELERI 3b: 28 silah ailesi × 7 evre', () => {
  it('kullanıcının sınıf eşlemesi; 4 yakın, 4 menzilli, 4 hibrit; menzilli olanlar Asa, Göz Madalyonu, Yelpaze, Bumerang', () => {
    const sinif = Object.fromEntries(ILK.map((f) => [f.sinif, f.id]));
    expect(sinif).toEqual({ paladin: 'oath-greatsword', fighter: 'war-halberd', barbarian: 'rage-flail', cleric: 'censer-mace', wizard: 'arcane-staff',
      sorcerer: 'eye-medallion', bard: 'war-fan', ranger: 'boomerang', monk: 'chakram', rogue: 'shadow-whip', druid: 'moon-sickle', warlock: 'pact-blade' });
    const grup = (g: string) => ILK.filter((f) => f.grup === g).map((f) => f.id).sort();
    expect(grup('yakin')).toHaveLength(4);
    expect(grup('menzilli')).toEqual(['arcane-staff', 'boomerang', 'eye-medallion', 'war-fan']);
    expect(grup('hibrit')).toHaveLength(4);
  });

  for (const f of AILELER) it(`${f.id}: 7 evre, taban ${f.taban}, ustalık tabanınki, sınıfa kilitli`, () => {
    const w = weapons.find((x) => x.id === f.taban)!;
    expect(w, f.taban).toBeDefined();
    // Katana'nın ustalığı katalog katanalarınınki (Vex): eşyanın ilkeli değiştirir.
    expect(weaponMasteryId(w.id)).toBe(f.id === 'katana' ? 'sap' : MASTERY[f.ustalik]);
    for (let n = 1; n <= 7; n++) {
      const it = items.find((i) => i.id === `${f.id}-l${n}`)!;
      expect(it, `${f.id}-l${n}`).toBeDefined();
      expect(it.aile).toBe(f.id);
      expect(it.evre).toBe(n);
      expect(it.uyumSinif).toEqual(f.siniflar ? f.siniflar.map(([id]) => id) : [f.sinif]);
      expect([it.attunement, it.yer]).toEqual([false, (f as { yer?: string }).yer]);
      expect(it.katalog?.taban).toBe(f.taban);
      expect((bag.esyalar as Record<string, unknown>)[it.id]).toEqual([f.taban]);
      expect(it.bonus?.weapon ?? 0).toBe(aileler.evreler[n - 1]!.bonus);
    }
    expect(familySpellWeapon(f.id)).toBe(f.buyuSilahi);
    // Yetkinlik: sınıf taban silahta yetkin (Warlock hariç: Pact of the Blade'in pakt silahı; Uçan Kılıç ve Monk'un katanasında alt sınıftan).
    const s = { ...blankCharacter('y').sheet, classId: f.sinif, level: 5 } as CharacterSheet;
    if (f.sinif !== 'warlock' && !['flying-sword', 'katana'].includes(f.id)) expect(sheetWeaponProficient(s, w), `${f.sinif} ${w.name}`).toBe(true);
  });
});

describe('SILAH-AILELERI 3b: savaşta', () => {
  const sheet = (classId: string, itemId: string, weapon: string, p: Partial<CharacterSheet> = {}) => ({ ...blankCharacter('c').sheet, name: 'X', classId, level: 7,
    baseScores: { str: 10, dex: 12, con: 14, int: 18, wis: 12, cha: 18 }, weapons: [{ name: weapon }], itemNames: [nm(itemId)], armorName: 'Leather Armor', ...p }) as CharacterSheet;
  function fighter(s: CharacterSheet): Combatant {
    setDefaultRuleVersion(CURRENT_RULES);
    const a = combatantFromSheet(s, { id: 'A', ownerId: 'p1' });
    const st = startBattle('aile', 'd-z-zemin', [{ ...a, id: 'A', ownerId: 'p1' }, mk('B', { side: 'enemies' })], () => 0.5, { kuralSurumu: CURRENT_RULES, map: { id: 'col' } }).state as BattleState;
    return st.combatants.A as Combatant;
  }
  const opts = (c: Combatant, w: string) => satirlar(c.weaponOptions, w) as AttackOption[];

  it('Asa: INT ve kuvvet, 1d8, 60/120 fırlatma (döner)', () => {
    const c = fighter(sheet('wizard', 'arcane-staff-l1', 'Quarterstaff'));
    const o = opts(c, 'quarterstaff');
    expect(o.every((x) => x.damageType === 'force')).toBe(true);
    const thrown = o.find((x) => x.ranged);
    expect(thrown?.range).toEqual([60, 120]);
    // INT 18 (+4): saldırı bonusu INT'ten (yetkinlik +3).
    expect(o.find((x) => !x.ranged)?.attackBonus).toBe(4 + 3);
  });

  it('Göz Madalyonu: 60/120 ışıltı CHA; Yelpaze: 30/60 gürültü CHA', () => {
    const g = opts(fighter(sheet('sorcerer', 'eye-medallion-l1', 'Dart')), 'dart').find((x) => x.ranged)!;
    expect(g.range).toEqual([60, 120]);
    expect(g.damageType).toBe('radiant');
    expect(g.damage).toMatch(/^1d8/);
    const y = opts(fighter(sheet('bard', 'war-fan-l1', 'Dagger')), 'dagger').find((x) => x.ranged)!;
    expect(y.range).toEqual([30, 60]);
    expect(y.damageType).toBe('thunder');
    expect(y.damage).toMatch(/^1d6/);
  });

  it('Orak fırlatılır (20/60); başka yakın dövüş silahına fırlatma eklenmez', () => {
    const c = fighter(sheet('druid', 'moon-sickle-l1', 'Sickle', { weapons: [{ name: 'Sickle' }, { name: 'Club' }] }));
    expect(opts(c, 'sickle').find((x) => x.ranged)?.range).toEqual([20, 60]);
    expect(opts(c, 'club').some((x) => x.ranged)).toBe(false);
  });

  it('Pakt Kılıcı: yalnız Pact of the Blade ile; taş takılınca silahın hasarı taşın türüne döner, tür seçeneği kalkar', () => {
    const it = items.find((i) => i.id === 'pact-blade-l3')!;
    expect(classLockMet(it, { classId: 'warlock', level: 5 })).toBe(false);
    expect(classLockMet(it, { classId: 'warlock', level: 5, invocations: ['pact-of-the-blade'] })).toBe(true);
    const base = sheet('warlock', 'pact-blade-l3', 'Rapier', { invocations: ['pact-of-the-blade'], pactWeapon: 'Rapier' });
    expect(activeItemNames(base)).toContain(it.name);
    const plain = opts(fighter(base), 'rapier').find((x) => !x.ranged)!;
    expect(plain.damageType).toBe('piercing');
    const stoned = opts(fighter({ ...base, yuvalar: { 'pact-blade': ['cracked-elemental-stone-necrotic'] } }), 'rapier');
    expect(stoned.every((x) => x.damageType === 'necrotic')).toBe(true);
    expect(stoned.some((x) => (x as { altDamageTypes?: string[] }).altDamageTypes)).toBe(false);
  });

  it('büyü silahı olmayan ailede taş silahın türünü değiştirmez (ek zar ayrı)', () => {
    const c = fighter(sheet('paladin', 'oath-greatsword-l3', 'Greatsword', { yuvalar: { 'oath-greatsword': ['cracked-elemental-stone-fire'] } }));
    expect(opts(c, 'greatsword').every((x) => x.damageType === 'slashing')).toBe(true);
    expect(c.itemHits).toContainEqual(expect.objectContaining({ dice: '1d8', type: 'fire', bound: 'greatsword#oath-greatsword-l3' }));
  });
});
