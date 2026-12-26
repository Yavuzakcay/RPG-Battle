/**
 * Görev CANAVAR-ESYA PR 1: canavarların taşıdığı 21 eşya (`data/items-katalog.json`, ref OZGUN#801–821). Etkiler yalnız var olan
 * alanlarla (`bonus`, `onHit`, `passive`, `spells`, `paket.s136`); kartta yazan her etki burada gerçek motorda denenir.
 * Barding `gizli`: Dungeondex'te var, oyuncu seçemez, ödül olmaz (Marksman's Eyepatch PR 2'de açıldı).
 */
import { describe, expect, it } from 'vitest';
import katalog from '../../data/items-katalog.json';
import bag from '../../data/esya-silah-bagi.json';
import tr from '../../data/aciklamalar-tr.json';
import en from '../../data/aciklamalar-en.json';
import type { Item } from '../data';
import { odulHavuzu } from '../app/akinOdul';
import { ilkelErrors } from '../content/ilkelSema';
import { blankCharacter } from '../rules/builder';
import { itemTone } from '../rules/itemWorks';
import type { CharacterSheet } from '../rules/stats';
import { execute } from './commands';
import { combatantFromSheet, startBattle } from './create';
import { GM, P1, mk } from './fixtures';
import { satirlar } from './silahTestKit';
import type { Ilkel } from './paket/bag';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from './types';

const KAT = (katalog as unknown as { esyalar: Item[] }).esyalar.filter((x) => /^OZGUN#8\d\d$/.test(x.katalog!.ref));
const GIZLI = ['barding'];
const byId = (id: string) => KAT.find((x) => x.id === id)!;

const sheet = (itemNames: string[], weapons: string[], extra: Partial<CharacterSheet> = {}) => ({ ...blankCharacter('p1').sheet, name: 'Kahraman', classId: 'fighter', level: 5,
  weapons: weapons.map((name) => ({ name })), itemNames, ...extra }) as CharacterSheet;
function arena(itemNames: string[], weapons: string[] = ['Longsword'], foe: Partial<Combatant> = {}, more: Combatant[] = [], extra: Partial<CharacterSheet> = {}): BattleState {
  const a = combatantFromSheet(sheet(itemNames, weapons, extra), { id: 'A', ownerId: 'p1' });
  const parts = [{ ...a, id: 'A', ownerId: 'p1' }, mk('B', { side: 'enemies', hp: 200, maxHp: 200, ac: 5, ...foe }), ...more];
  const s0 = startBattle('canavar-esya', 'd-z-zemin', parts, () => 0.5, { map: { id: 'col' } }).state;
  const pos: Record<string, { col: number; row: number }> = { A: { col: 4, row: 3 }, B: { col: 5, row: 3 }, C: { col: 4, row: 2 } };
  const combatants = Object.fromEntries(Object.entries(s0.combatants).map(([id, c]) => [id, { ...c, pos: pos[id] ?? { col: 1, row: 1 } }]));
  return { ...s0, status: 'active', round: 2, order: Object.keys(combatants), turnIndex: 0, combatants,
    map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } } as BattleState;
}
/** Savaş başı kancaları (geçici can) gerçek `start_battle` komutuyla. */
const begin = (s: BattleState) => { const r = execute({ ...s, status: 'setup' }, { type: 'start_battle' }, GM, () => 0.5); if (!r.ok) throw new Error(r.error); return r.state; };
const set = (s: BattleState, id: string, p: Partial<Combatant>): BattleState => ({ ...s, combatants: { ...s.combatants, [id]: { ...(s.combatants[id] as Combatant), ...p } } });
const run = (s: BattleState, cmd: Command, rng: () => number = () => 0.7) => {
  const r = execute(s, cmd, P1, rng);
  if (!r.ok) throw new Error(r.error);
  return r;
};
type Res = Extract<BattleEvent, { type: 'attack_resolved' }>;
const attack = (s: BattleState, weaponId: string, ranged = false, rng: () => number = () => 0.7, bonus: number | null = 30) => {
  const o = satirlar(s.combatants.A!.weaponOptions, weaponId).find((x) => x.ranged === ranged) as AttackOption;
  const r = run(s, { type: 'attack', actorId: 'A', targetId: 'B', option: { ...o, ...(bonus === null ? {} : { attackBonus: bonus }) } }, rng);
  return { ...r, res: r.events.find((e) => e.type === 'attack_resolved') as Res };
};
const button = (s: BattleState, part: string) => (s.combatants.A!.features ?? []).find((f) => f.key.includes(part))?.key as string;
const use = (s: BattleState, part: string, targetId?: string, rng: () => number = () => 0.5) =>
  run(s, { type: 'use_feature', actorId: 'A', feature: button(s, part), ...(targetId ? { targetId } : {}) } as Command, rng);
const ek = (r: Res, type: string) => (r.extra ?? []).filter((x) => x.type === type);
const weaponPlus = (name: string, weapon: string, id: string, ranged = false) => {
  const of = (names: string[]) => satirlar(arena(names, [weapon]).combatants.A!.weaponOptions, id).find((o) => o.ranged === ranged)!.attackBonus;
  return of([name]) - of([]);
};

describe('CANAVAR-ESYA PR 1: kayıtlar', () => {
  it('21 eşya: şema doğru, TR + EN açıklama var, silahlar taban silahına bağlı, çalışmayan etki yazılı değil', () => {
    expect(KAT).toHaveLength(21);
    for (const x of KAT) {
      const list = (x.paket as { s136?: { ozellikler: Array<{ id: string; ilkeller: Ilkel[] }> } } | undefined)?.s136?.ozellikler ?? [];
      const own = new Set(list.flatMap((o) => o.ilkeller).filter((p) => p.tur === 'kaynak').map((p) => p.id as string));
      for (const o of list) expect(ilkelErrors(o.ilkeller, `${x.id}/${o.id}`, { kaynaklar: own, sinifKaynaklari: new Set(), yaratiklar: new Set() }), x.id).toEqual([]);
      expect((tr.esya as Record<string, string>)[x.id], x.id).toBeTruthy();
      expect((en.esya as Record<string, string>)[x.id], x.id).toBeTruthy();
      if (x.katalog!.tur === 'silah') expect((bag.esyalar as Record<string, unknown>)[x.id], x.id).toEqual([x.katalog!.taban]);
      expect(itemTone(x), x.id).toBe(GIZLI.includes(x.id) ? 'off' : 'ok');
    }
  });

  it('Barding gizli: ödül havuzunda yok; kalan 20 eşya havuzda', () => {
    expect(KAT.filter((x) => x.gizli).map((x) => x.id).sort()).toEqual(GIZLI);
    const havuz = new Set(odulHavuzu().map((x) => x.id));
    for (const x of KAT) expect(havuz.has(x.id), x.id).toBe(!x.gizli);
  });
});

describe('CANAVAR-ESYA PR 1: silahlar', () => {
  it('büyülü bonuslar', () => {
    expect(weaponPlus('Khopesh', 'Scimitar', 'scimitar')).toBe(2);
    expect(weaponPlus('Kanabo', 'Maul', 'maul')).toBe(1);
    expect(weaponPlus('Roped Harpoon', 'Spear', 'spear', true)).toBe(1);
    expect(weaponPlus('War Scythe', 'Glaive', 'glaive')).toBe(1);
    expect(weaponPlus("Frost Giant's Axe", 'Greataxe', 'greataxe')).toBe(1);
    expect(weaponPlus("Ice Devil's Spear", 'Spear', 'spear', true)).toBe(2);
    expect(weaponPlus('Salamander Spear', 'Spear', 'spear')).toBe(1);
  });

  it('Khopesh: +1d6 nekrotik; hedef senin sonraki turunun sonuna dek iyileşemez', () => {
    const r = attack(arena(['Khopesh'], ['Scimitar']), 'scimitar');
    expect(ek(r.res, 'necrotic')).toHaveLength(1);
    expect(r.state.combatants.B!.effects?.some((e) => e.noHeal)).toBe(true);
    expect(attack(arena([], ['Scimitar']), 'scimitar').state.combatants.B!.effects?.some((e) => e.noHeal) ?? false).toBe(false);
  });

  it('Kanabo: başarısız STR kurtarması Prone; turda bir', () => {
    const r = attack(arena(['Kanabo'], ['Maul'], { saves: { str: -20 } as unknown as Combatant['saves'] }), 'maul', false, () => 0.3);
    expect(r.events.some((e) => e.type === 'condition_changed' && e.condition === 'Prone' && e.targetId === 'B')).toBe(true);
    const up = set({ ...r.state }, 'B', { conditions: [] });
    const again = attack(set(up, 'A', { economy: { ...up.combatants.A!.economy, action: true } as Combatant['economy'] }), 'maul', false, () => 0.3);
    expect(again.events.some((e) => e.type === 'condition_changed' && e.condition === 'Prone' && e.targetId === 'B')).toBe(false);
  });

  it('Roped Harpoon: fırlatınca Large hedefi 15 ft çeker, Huge hedefi çekmez', () => {
    const far = (size: Combatant['size']) => attack(set(arena(['Roped Harpoon'], ['Spear'], { size }), 'B', { pos: { col: 8, row: 3 } }), 'spear', true).state.combatants.B!.pos;
    expect(far('L')).toMatchObject({ col: 5 });
    expect(far('H')).toEqual({ col: 8, row: 3 });
  });

  it('War Scythe: yalnız kritikte ve kartta yazdığı gibi 2 zar nekrotik', () => {
    const s = arena(['War Scythe'], ['Glaive']);
    expect(ek(attack(s, 'glaive').res, 'necrotic')).toHaveLength(0);
    const crit = attack(s, 'glaive', false, () => 0.999);
    expect(crit.res.critical).toBe(true);
    // Kritikte 1d6 iki kez atılır: 2d6 (bu zarla 12).
    expect(ek(crit.res, 'necrotic').map((x) => x.raw)).toEqual([12]);
  });

  it("Frost Giant's Axe: +1d6 soğuk, hız −10 ft; Ice Devil's Spear ve Salamander Spear ek hasarı ve ışığı", () => {
    const r = attack(arena(["Frost Giant's Axe"], ['Greataxe']), 'greataxe');
    expect(ek(r.res, 'cold')).toHaveLength(1);
    expect(r.state.combatants.B!.effects?.some((e) => e.speedFt === -10)).toBe(true);
    const buz = arena(["Ice Devil's Spear"], ['Spear']);
    const bir = attack(buz, 'spear', true);
    expect(ek(bir.res, 'cold')).toHaveLength(1);
    // Fırlatılan mızrak elde kalır (döner): seçenek savaşçıda durur.
    expect(satirlar(bir.state.combatants.A!.weaponOptions, 'spear').some((o) => !!o.weaponId?.includes('#') && o.ranged)).toBe(true);
    const ates = arena(['Salamander Spear'], ['Spear']);
    expect(ek(attack(ates, 'spear').res, 'fire')).toHaveLength(1);
    expect(ates.combatants.A!.effects?.find((e) => e.id === 'item:salamander-spear')).toMatchObject({ light: 2, lightDim: 2 });
  });
});

describe('CANAVAR-ESYA PR 1: giyilenler', () => {
  it("Pharaoh's Nemes: Frightened bağışıklığı; günde bir bakış", () => {
    const s = set(arena(["Pharaoh's Nemes"], undefined, { saves: { wis: -20 } as unknown as Combatant['saves'] }), 'B', { pos: { col: 10, row: 3 } });
    expect(s.combatants.A!.effects?.some((e) => e.immune?.includes('Frightened'))).toBe(true);
    const r = use(s, 'pharaohs-nemes', 'B', () => 0.1);
    expect(r.state.combatants.B!.conditions).toContain('Frightened');
    expect(r.state.combatants.A!.resources['pk-esya-pharaohs-nemes-y']).toBe(0);
  });

  it('Samurai Armor: inisiyatif avantajı', () => {
    // İki d20'nin ikincisi yüksek: avantajlı savaşçı onu alır.
    const init = (names: string[]) => { const a = combatantFromSheet(sheet(names, ['Longsword']), { id: 'A', ownerId: 'p1' }); let n = 0;
      return startBattle('ini', 'd-z-zemin', [{ ...a, id: 'A', ownerId: 'p1' }], () => (n++ ? 0.9 : 0.1), { map: { id: 'col' } }).state.combatants.A!.initiative; };
    expect(init(['Samurai Armor']) - init([])).toBe(16);
  });

  it("Gladiator's Helm ve Bear Pelt Cloak: savaş başında geçici can; miğferde Frightened avantajı", () => {
    expect(begin(arena(["Gladiator's Helm"])).combatants.A!.tempHp).toBe(10);
    expect(begin(arena(['Bear Pelt Cloak'])).combatants.A!.tempHp).toBe(5);
    expect(arena(["Gladiator's Helm"]).combatants.A!.effects?.some((e) => e.saveAdvAgainst?.includes('Frightened'))).toBe(true);
  });

  it("Captain's Tricorn: yalnız menzilli silahta +1", () => {
    const total = (names: string[], ranged: boolean) => attack(set(arena(names, ['Longsword', 'Longbow']), 'B', { pos: ranged ? { col: 9, row: 3 } : { col: 5, row: 3 } }), ranged ? 'longbow' : 'longsword', ranged, () => 0.5, null).res.total;
    expect(total(["Captain's Tricorn"], true) - total([], true)).toBe(1);
    expect(total(["Captain's Tricorn"], false) - total([], false)).toBe(0);
  });

  it('beceri avantajları', () => {
    const adv = (name: string) => arena([name]).combatants.A!.effects?.flatMap((e) => (e.checkAdvSkill ?? []).map((k) => (k as { skill: string }).skill)) ?? [];
    expect(adv("Captain's Tricorn").sort()).toEqual(['intimidation', 'persuasion']);
    expect(adv('Antler Crown')).toEqual(['nature']);
    expect(adv('Bone Fiend Mask')).toEqual(['intimidation']);
    expect(adv("Marksman's Eyepatch")).toEqual(['perception']);
  });

  it("Marksman's Eyepatch: turda bir menzilli silah isabetinde silahın türünde +1d4, yakın dövüşte yok", () => {
    const s = set(arena(["Marksman's Eyepatch"], ['Longsword', 'Longbow'], {}, [], { level: 5 }), 'B', { pos: { col: 9, row: 3 } });
    const bir = attack(s, 'longbow', true);
    expect((bir.res.extra ?? []).map((x) => [x.type, x.raw])).toEqual([['piercing', 3]]);
    const iki = attack(set(bir.state, 'A', { economy: s.combatants.A!.economy }), 'longbow', true);
    expect(iki.res.extra ?? []).toEqual([]);
    expect(attack(set(s, 'B', { pos: { col: 5, row: 3 } }), 'longsword').res.extra ?? []).toEqual([]);
  });

  it('Horned Helm ve Lich Crown: dirençler; Lich Crown ve Floating Grimoire büyü bonusu', () => {
    const fx = (n: string) => arena([n]).combatants.A!.effects?.find((e) => e.id.startsWith('item:'));
    expect(fx('Horned Helm')).toMatchObject({ resist: ['cold'], saveAdv: ['str'] });
    expect(fx('Lich Crown')).toMatchObject({ resist: ['necrotic'] });
    const dc = (names: string[]) => arena(names, ['Dagger'], {}, [], { classId: 'wizard' }).combatants.A!;
    expect(dc(['Lich Crown']).spellSaveDc! - dc([]).spellSaveDc!).toBe(2);
    expect(dc(['Lich Crown']).spellAttack! - dc([]).spellAttack!).toBe(2);
    expect(dc(['Floating Grimoire']).spellSaveDc! - dc([]).spellSaveDc!).toBe(1);
  });

  it('Lich Crown: günde bir 0 yerine 1 can', () => {
    const s0 = begin(arena(['Lich Crown'], undefined, { weaponOptions: arena([], ['Greataxe']).combatants.A!.weaponOptions }));
    const s = { ...set(s0, 'A', { hp: 1, ac: 1 }), order: ['A', 'B'], turnIndex: 1 };
    const o = s.combatants.B!.weaponOptions.find((x) => x.weaponId === 'greataxe')!;
    const r = execute(s, { type: 'attack', actorId: 'B', targetId: 'A', option: { ...o, attackBonus: 30 } } as Command, GM, () => 0.6);
    if (!r.ok) throw new Error(r.error);
    expect(r.state.combatants.A!.hp).toBe(1);
    expect(r.state.combatants.A!.resources['pk-esya-lich-crown-y']).toBe(0);
  });

  it('Antler Crown Entangle, Bone Fiend Mask Bane: günde bir, DC 13', () => {
    for (const [n, id, sp] of [['Antler Crown', 'antler-crown', 'Entangle'], ['Bone Fiend Mask', 'bone-fiend-mask', 'Bane']] as const) {
      const a = arena([n]).combatants.A!;
      expect(a.resources[`item:${id}`]).toBe(1);
      expect(byId(id)).toMatchObject({ dc: 13, recharge: 'all', spells: [{ name: sp, level: 1 }] });
      expect(JSON.stringify(a)).toContain(sp);
    }
  });

  it('Soul Sack: yanında düşen düşman 1 ruh; bonus eylemle 2d4 + 2 can; uzaktaki sayılmaz', () => {
    const key = 'pk-esya-soul-sack-ruh';
    const s = set(arena(['Soul Sack'], ['Longsword'], { hp: 1, maxHp: 1 }, [mk('C', { side: 'enemies', hp: 50, maxHp: 50, ac: 5 })]), 'A', { hp: 5 });
    expect(s.combatants.A!.resources[key]).toBe(0);
    const r = attack(s, 'longsword');
    expect(r.state.combatants.A!.resources[key]).toBe(1);
    const h = use(r.state, 'soul-sack');
    expect(h.state.combatants.A!.hp).toBe(5 + 2 * 3 + 2);
    expect(h.state.combatants.A!.resources[key]).toBe(0);
    const uzak = attack(set(set(arena(['Soul Sack'], ['Longbow'], { hp: 1, maxHp: 1 }, [mk('C', { side: 'enemies', hp: 50, maxHp: 50, ac: 5 })]), 'B', { pos: { col: 9, row: 3 } }), 'C', { pos: { col: 12, row: 5 } }), 'longbow', true);
    expect(uzak.state.combatants.B!.hp).toBe(0);
    expect(uzak.state.combatants.A!.resources[key]).toBe(0);
  });

  it('Floating Grimoire: en çok 4. seviye harcanmış yuva geri gelir', () => {
    const s0 = arena(['Floating Grimoire'], ['Dagger'], {}, [], { classId: 'wizard', level: 11 });
    const s = set(s0, 'A', { spellSlots: s0.combatants.A!.spellSlots.map(() => 0) });
    const r = use(s, 'floating-grimoire');
    const now = r.state.combatants.A!.spellSlots;
    expect(now.reduce((a, b) => a + b, 0)).toBe(1);
    expect(now.slice(0, 4).reduce((a, b) => a + b, 0)).toBe(1);
  });

  it("Goblin King's Crown: 30 ft içindeki dost tepkisiyle saldırır", () => {
    const s = arena(["Goblin King's Crown"], ['Longsword'], {}, [mk('C', { side: 'party', hp: 30, maxHp: 30, weaponOptions: arena([]).combatants.A!.weaponOptions })]);
    const near = set(s, 'C', { pos: { col: 5, row: 2 } });
    const r = use(near, 'goblin-kings-crown', 'C');
    const atk = r.events.find((e) => e.type === 'attack_resolved') as Res;
    expect([atk.actorId, atk.targetId]).toEqual(['C', 'B']);
    expect(r.events.some((e) => e.type === 'reaction_used')).toBe(true);
    expect(r.state.combatants.A!.resources['pk-esya-goblin-kings-crown-y']).toBe(0);
  });
});
