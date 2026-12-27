/**
 * Görev SILAH-AILELERI PR 3a (kural sürümü 154; harita/belgeler/BUMERANG-PLAN.md §4, §8): yuva genelleştirme (aile konağı, evre →
 * kademe, L7'de İlkel taş, Hex aynen, taş tek yerde, silah yuvasında savunma bastırma), sınıfa kilitli uyum, taşın bağlı silaha ek
 * hasarı (kritikte iki kat, Sv.3 turda bir, 153 ve altında yok), 7 bumerang evresinin verisi ve üreticinin idempotentliği.
 */
import { satirlar } from './silahTestKit';
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { SILAH_AILE_VERSION } from './silahAileSurum';
import { CURRENT_RULES } from './ruleVersion';
import { itemBag } from './paket/bag';
import { P1, mk } from './fixtures';
import { blankCharacter, characterIssues } from '../rules/builder';
import { activeItemNames, classLockMet, type CharacterSheet } from '../rules/stats';
import { type SocketHost, STONE_IDS, stoneOf, evreTier, familySpellWeapon, socketHosts, socketParts, socketProblem, socketedStones, socketItemNames, stoneHostKinds, weaponSocketHits } from '../rules/sockets';
import { DEMO_SHEETS } from '../demo';
import { items } from '../data';
import aileler from '../../data/esya-aileleri.json';
import bag from '../../data/esya-silah-bagi.json';
import muhur from '../../data/bosslar-muhur.json';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';

const nm = (id: string) => (items.find((i) => i.id === id) as { name: string }).name;
const ranger = (p: Partial<CharacterSheet> = {}): CharacterSheet => ({ ...blankCharacter('r1').sheet, name: 'Avcı', classId: 'ranger', level: 7,
  weapons: [{ name: 'Dart' }, { name: 'Shortsword' }], weaponMasteries: ['dart'], armorName: 'Leather Armor', ...p }) as CharacterSheet;
/** Aile konakları (217+: aynı yerin öteki adayları olmadan). */
const fam = (s: CharacterSheet) => socketHosts(s).filter((h) => h.family).map(({ adaylar: _a, ...h }) => h);
const ELEM = ['fire', 'cold', 'lightning', 'thunder', 'acid', 'poison', 'radiant', 'necrotic', 'psychic', 'force'];

describe('SILAH-AILELERI 3a: aile konağı ve taş kuralları', () => {
  it('evre → kademe: L1–L4 1 (217+), L5–L6 2, L7 3; anahtar aile kimliği, silah yuvası', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map(evreTier)).toEqual([1, 1, 1, 1, 2, 2, 3]);
    for (const [n, tier] of [[1, 1], [2, 1], [3, 1], [4, 1], [5, 2], [6, 2], [7, 3]] as const) {
      const h = fam(ranger({ itemNames: [nm(`boomerang-l${n}`)] }));
      expect(h).toEqual([{ key: 'boomerang', name: nm(`boomerang-l${n}`), slots: 1, tier, family: 'boomerang', weapon: true, yer: 'yan' }]);
    }
    // Bir aileden tek konak (ikinci eşya oluşturucu sorunu).
    expect(fam(ranger({ itemNames: [nm('boomerang-l3'), nm('boomerang-l5')] }))).toHaveLength(1);
  });

  it('takılma: Sv.3 yalnız L7de; aynı boss taşı Hex\'in zırhına da girer, normal zırha 17. seviyede', () => {
    const [l3, l5, l7] = [3, 5, 7].map((n) => fam(ranger({ itemNames: [nm(`boomerang-l${n}`)] }))[0]!) as [SocketHost, SocketHost, SocketHost];
    expect(socketProblem(l3, 'cracked-elemental-stone-fire')).toBeNull();
    expect(socketProblem(l3, 'awakened-elemental-stone-fire')).toBe('kademe');
    expect(socketProblem(l5, 'awakened-elemental-stone-fire')).toBeNull();
    expect(socketProblem(l5, 'ember-core')).toBe('ozel');
    expect(socketProblem(l7, 'ember-core')).toBeNull();
    const hex = socketHosts({ ...DEMO_SHEETS.BOR, itemNames: [nm('kaltakkirans-paladin-armor')] } as CharacterSheet).find((h) => h.key === 'kaltakkirans-paladin-armor')!;
    expect(socketProblem(hex, 'ember-core')).toBeNull();
    const armor = (level: number) => socketHosts({ ...DEMO_SHEETS.BOR, level, armorName: 'Chain Mail', itemNames: [] } as CharacterSheet)[0]!;
    expect([1, 8, 11, 16, 17].map((n) => socketProblem(armor(n), 'ember-core'))).toEqual(['ozel', 'ozel', 'ozel', 'ozel', null]);
    expect(stoneHostKinds('ember-core')).toEqual(['zirh', 'cubbe', 'kalkan', 'silah', 'odak', 'ozel']);
    expect(stoneHostKinds('cracked-elemental-stone-fire')).not.toContain('ozel');
  });

  it("Hex'in yuva çıktısı aile konağı varken de aynı", () => {
    const SV3 = ['ember-core', 'frost-heart', 'storm-spire', 'resonance-seal', 'dissolution-drop'];
    const base = { ...DEMO_SHEETS.BOR, itemNames: [nm('kaltakkirans-paladin-armor')], yuvalar: { 'kaltakkirans-paladin-armor': SV3 } } as CharacterSheet;
    const withFam = { ...base, itemNames: [...base.itemNames, nm('boomerang-l7')], yuvalar: { ...base.yuvalar, boomerang: ['cracked-elemental-stone-fire'] } } as CharacterSheet;
    expect(socketParts(withFam)).toEqual(socketParts(base));
  });

  it('taş tek yerde: aynı taş ikinci konakta düşer; kalıcı konaktaki taş önce sayılır', () => {
    const s = ranger({ armorName: 'Leather Armor', itemNames: [nm('boomerang-l3')], yuvalar: { $armor: ['cracked-elemental-stone-fire'], boomerang: ['cracked-elemental-stone-fire'] } });
    const got = socketedStones(s);
    expect(got.map((x) => x.host.key)).toEqual(['$armor']);
    const s2 = ranger({ armorName: 'Leather Armor', itemNames: [nm('boomerang-l3')], yuvalar: { $armor: ['cracked-elemental-stone-cold'], boomerang: ['cracked-elemental-stone-fire'] } });
    expect(socketedStones(s2).map((x) => x.host.key)).toEqual(['$armor', 'boomerang']);
  });

  it('silah yuvasında savunma bastırılır: −3 ve Sv.2 eşya kaydı yok; ek hasar kademeye göre', () => {
    const s1 = ranger({ itemNames: [nm('boomerang-l3')], yuvalar: { boomerang: ['cracked-elemental-stone-fire'] } });
    expect(socketParts(s1).effects).toEqual([]);
    expect(weaponSocketHits(s1)).toMatchObject([{ family: 'boomerang', dice: '1d8', type: 'fire', tier: 1, once: false }]);
    const s2 = ranger({ itemNames: [nm('boomerang-l5')], yuvalar: { boomerang: ['awakened-elemental-stone-cold'] } });
    expect(socketItemNames(s2)).toEqual([]);
    expect(activeItemNames(s2)).not.toContain(nm('awakened-elemental-stone-cold'));
    expect(weaponSocketHits(s2)).toMatchObject([{ dice: '2d6', type: 'cold', tier: 2, once: false }]);
    const s3 = ranger({ itemNames: [nm('boomerang-l7')], yuvalar: { boomerang: ['sepulcher-orb'] } });
    expect(weaponSocketHits(s3)).toMatchObject([{ dice: '2d8', type: 'necrotic', tier: 3, once: false }]);
    expect(weaponSocketHits({ ...s3, dortYerEski: true })).toMatchObject([{ dice: '2d8', type: 'necrotic', tier: 3, once: true }]);
  });
});

describe('SILAH-AILELERI 3a: sınıfa kilitli uyum', () => {
  it('tek ve çoklu sınıf: kilit karşılanmazsa eşya etkisiz ve oluşturucu söyler', () => {
    const it = items.find((i) => i.id === 'boomerang-l2')!;
    expect(classLockMet(it, { classId: 'ranger', level: 3 })).toBe(true);
    expect(classLockMet(it, { classId: 'bard', level: 3 })).toBe(false);
    expect(classLockMet(it, { classId: 'bard', level: 5, classes: [{ classId: 'bard', level: 3 }, { classId: 'ranger', level: 2 }] })).toBe(true);
    expect(classLockMet(it, {})).toBe(true);
    expect(activeItemNames(ranger({ itemNames: [it.name] }))).toEqual([it.name]);
    expect(activeItemNames(ranger({ classId: 'bard', itemNames: [it.name] }))).toEqual([]);
    const c = blankCharacter('f1');
    const f = { ...c, sheet: { ...c.sheet, classId: 'bard', itemNames: [it.name] } };
    expect(characterIssues(f).some((x) => x.step === 'equipment' && x.text.includes(it.name) && x.text.includes('Ranger'))).toBe(true);
  });

  it('oluşturucu: aynı aileden iki eşya ya da aynı silaha iki sınıf silahı sorun', () => {
    const c = blankCharacter('r2');
    const r = { ...c, sheet: { ...c.sheet, classId: 'ranger', weapons: [{ name: 'Dart' }], itemNames: [nm('boomerang-l1'), nm('boomerang-l3')] } };
    expect(characterIssues(r).some((x) => x.text.includes(nm('boomerang-l1')) && x.text.includes(nm('boomerang-l3')))).toBe(true);
  });
});

describe('SILAH-AILELERI 3a: savaşta taş ek hasarı', () => {
  function arena(v = CURRENT_RULES, sheet = ranger({ itemNames: [nm('boomerang-l3')], yuvalar: { boomerang: ['cracked-elemental-stone-fire'] } })): BattleState {
    setDefaultRuleVersion(v);
    const a = combatantFromSheet(sheet, { id: 'A', ownerId: 'p1' });
    setDefaultRuleVersion(CURRENT_RULES);
    const s0 = startBattle('aile', 'd-z-zemin', [{ ...a, id: 'A', ownerId: 'p1' }, mk('B', { side: 'enemies', hp: 300, maxHp: 300, ac: 5 })], () => 0.5, { kuralSurumu: v, map: { id: 'col' } }).state;
    const combatants = { ...s0.combatants };
    for (const [id, p] of Object.entries({ A: { col: 4, row: 3 }, B: { col: 5, row: 3 } })) combatants[id] = { ...(combatants[id] as Combatant), pos: p };
    return { ...s0, status: 'active', round: 2, order: ['A', 'B'], turnIndex: 0, combatants,
      map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } } as BattleState;
  }
  const opt = (s: BattleState, w: string, ranged: boolean) => satirlar(s.combatants.A!.weaponOptions, w).find((o) => !!o.ranged === ranged) as AttackOption;
  const hit = (s: BattleState, o: AttackOption, rng: () => number = () => 0.5) => {
    const r = execute(s, { type: 'attack', actorId: 'A', targetId: 'B', option: { ...o, attackBonus: 40 } }, P1, rng);
    if (!r.ok) throw new Error(r.error);
    return r.events.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>;
  };

  it('L3 bumerang: Dart 1d8 ezici + bekleme; bonus +1 yalnız Dart; taş eki yalnız bağlı silah (Dart)', () => {
    const s = arena();
    const d = opt(s, 'dart', true);
    expect(d.damage).toMatch(/^1d8/);
    expect(d.damageType).toBe('bludgeoning');
    expect(d.bumerang).toEqual({ bekleme: 1 });
    expect(s.combatants.A!.itemHits).toContainEqual(expect.objectContaining({ dice: '1d8', type: 'fire', bound: 'dart#boomerang-l3' }));
    const e = hit(s, d);
    expect(e.extra?.some((x) => x.type === 'fire' && x.rolls.length === 1)).toBe(true);
    const sw = hit(s, opt(s, 'shortsword', false));
    expect(sw.extra?.some((x) => x.type === 'fire') ?? false).toBe(false);
  });

  it('kritikte taş zarı iki kat', () => {
    const s = arena();
    const e = hit(s, opt(s, 'dart', true), () => 0.999);
    expect(e.critical).toBe(true);
    expect(e.extra?.find((x) => x.type === 'fire')?.rolls.length).toBe(2);
  });

  it('Sv.3 her isabette (216 ve altında turda bir); büyü silahı olmayan ailede silahın türü değişmez', () => {
    const k = ranger({ itemNames: [nm('boomerang-l7')], yuvalar: { boomerang: ['blinding-sun-shard'] } }), s = arena(CURRENT_RULES, k);
    const ek = (x: BattleState) => x.combatants.A!.itemHits!.filter((h) => h.bound === 'dart#boomerang-l7' && h.type === 'radiant');
    expect(ek(s)).toEqual([expect.objectContaining({ dice: '2d8' })]);
    expect(ek(s)[0]!.turdaBir).toBeUndefined();
    expect(ek(arena(216, k))).toEqual([expect.objectContaining({ dice: '2d8', turdaBir: 'tas:boomerang' })]);
    expect(familySpellWeapon('boomerang')).toBe(false);
    expect(opt(s, 'dart', true).damageType).toBe('bludgeoning');
  });

  it('sınıf kilidi savaşta da: Bard elindeki L3 bumerang düz Dart, taş eki yok', () => {
    const s = arena(CURRENT_RULES, ranger({ classId: 'bard', itemNames: [nm('boomerang-l3')], yuvalar: { boomerang: ['cracked-elemental-stone-fire'] } }));
    expect(opt(s, 'dart', true).damage).toMatch(/^1d4/);
    expect(s.combatants.A!.itemHits ?? []).toEqual([]);
  });

  it('153 ve altı: aile gücü ve taş eki yok', () => {
    const s = arena(SILAH_AILE_VERSION - 1);
    expect(opt(s, 'dart', true).damage).toMatch(/^1d4/);
    expect((s.combatants.A!.itemHits ?? []).some((h) => h.type === 'fire')).toBe(false);
    expect(itemBag([nm('boomerang-l3')], SILAH_AILE_VERSION - 1)).toBeUndefined();
    expect(itemBag([nm('boomerang-l3')], SILAH_AILE_VERSION)?.bag.ozellikler[0]?.ilkeller.map((p) => p.tur)).toEqual(['silahOzelligi', 'bumerang']);
  });
});

describe('SILAH-AILELERI 3a: veri ve üretici', () => {
  it('bumerang 7 evre: kimlik, bonus, nadirlik, sınıf, yer, taban bağı', () => {
    const ev = aileler.evreler;
    for (const e of ev) {
      const it = items.find((i) => i.id === `boomerang-l${e.evre}`)!;
      expect(it, `boomerang-l${e.evre}`).toBeDefined();
      expect(it.aile).toBe('boomerang');
      expect(it.evre).toBe(e.evre);
      expect([it.attunement, it.yer]).toEqual([false, 'yan']);
      expect(it.uyumSinif).toEqual(['ranger', 'barbarian', 'fighter']);
      expect(it.bonus?.weapon ?? 0).toBe(e.bonus);
      expect(it.katalog?.nadirlik).toBe(e.nadirlik);
      expect(it.katalog?.fiyatGp).toBe(e.fiyatGp);
      expect((bag.esyalar as Record<string, unknown>)[it.id]).toEqual(['dart']);
    }
  });

  it('30 element taşı: 10 tür × 3 kademe; İlkel taş ve ek ganimeti hiçbir yerde yok (TAS-VE-DORT-YER)', () => {
    for (const kademe of [1, 2, 3]) expect(STONE_IDS.filter((id) => stoneOf(id)!.kademe === kademe).map((id) => stoneOf(id)!.tur).sort(), String(kademe)).toEqual([...ELEM].sort());
    expect(items.filter((i) => /primal/i.test(`${i.id} ${i.name}`)).map((i) => i.id)).toEqual([]);
    const sv3 = (muhur.canavarlar as Array<{ kademe?: number; ganimet?: string }>).filter((b) => b.kademe === 3);
    expect(new Set(sv3.map((b) => b.ganimet)).size).toBe(10);
    expect(JSON.stringify(muhur)).not.toContain('ganimetEk');
  });

  it('üretici idempotent (ikinci çalıştırma değişiklik yazmaz)', () => {
    const out = execFileSync('node', ['scripts/esya-aileleri.mjs', '--kuru'], { encoding: 'utf8' });
    expect(out).toContain('Değişiklik yok.');
  });
});
