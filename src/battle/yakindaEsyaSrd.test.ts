/**
 * Görev YAKINDA-SIFIR Tur 6 (kural sürümü 136): "savaş dışı" (`offCombat`) etiketli SRD eşyalarından savaşta etkisi olanlar
 * gerçek mekanikle (`scripts/yakinda_esya_srd.py`); eşya büyüsünün yük bedeli ve yapım seviyesi (`spells[].cost`/`level`).
 */
import { satirlar } from './silahTestKit';
import { describe, expect, it } from 'vitest';
import itemsSrd from '../../data/items-srd.json';
import { execute } from './commands';
import { combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { GM, P1, mk } from './fixtures';
import { blankCharacter } from '../rules/builder';
import { finalScores } from '../rules/stats';
import { CURRENT_RULES } from './ruleVersion';
import { YAKINDA_VERSION } from './yakindaSurum';
import type { BattleState, Combatant, Command } from './types';
import type { CharacterSheet } from '../rules/stats';

type Srd = { id: string; name: string; offCombat?: string; paket?: unknown; spells?: unknown[]; passive?: unknown; use?: unknown; effects?: Record<string, unknown> };
const SRD = itemsSrd as unknown as Srd[];

const sheet = (itemNames: string[], extra: Partial<CharacterSheet> = {}) => ({ ...blankCharacter('p1').sheet, name: 'Savaşçı', classId: 'fighter', level: 5,
  weapons: [{ name: 'Longsword' }], itemNames, ...extra }) as CharacterSheet;
function arena(itemNames: string[], foe: Partial<Combatant> = {}, v = CURRENT_RULES): BattleState {
  setDefaultRuleVersion(v);
  const a = combatantFromSheet(sheet(itemNames), { id: 'A', ownerId: 'p1' });
  setDefaultRuleVersion(CURRENT_RULES);
  const parts = [{ ...a, id: 'A', ownerId: 'p1' }, mk('B', { side: 'enemies', hp: 200, maxHp: 200, ac: 5, ...foe })];
  const s0 = startBattle('yakinda-srd', 'd-z-zemin', parts, () => 0.5, { kuralSurumu: v, map: { id: 'col' } }).state;
  const combatants = { ...s0.combatants };
  const pos: Record<string, { col: number; row: number }> = { A: { col: 4, row: 3 }, B: { col: 5, row: 3 } };
  for (const id of Object.keys(combatants)) combatants[id] = { ...(combatants[id] as Combatant), pos: pos[id] ?? { col: 1, row: 1 } };
  return { ...s0, status: 'active', round: 2, order: Object.keys(combatants), turnIndex: 0, combatants,
    map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } } as BattleState;
}
const run = (s: BattleState, cmd: Command, rng: () => number = () => 0.7) => {
  const r = execute(s, cmd, P1, rng);
  if (!r.ok) throw new Error(r.error);
  return r;
};
const featKey = (c: Combatant, part: string) => (c.features ?? []).find((f) => f.key.includes(part))?.key as string;

const BAGLANAN = ['pearl-of-power', 'ring-of-spell-storing', 'stone-of-good-luck', 'pipes-of-haunting', 'sphere-of-annihilation', 'talisman-of-the-sphere',
  'lantern-of-revealing', 'gem-of-seeing', 'eversmoking-bottle', 'gloves-of-swimming-and-climbing', 'potion-of-water-breathing', 'iron-flask', 'cubic-gate',
  'ring-of-three-wishes', 'potion-of-animal-friendship', 'ring-of-animal-influence', 'helm-of-telepathy', 'amulet-of-the-planes', 'dragon-orb',
  'ring-of-elemental-command', 'bowl-of-commanding-water-elementals', 'brazier-of-commanding-fire-elementals', 'censer-of-controlling-air-elementals',
  'stone-of-controlling-earth-elementals', 'ring-of-djinni-summoning', 'efreeti-bottle', 'pipes-of-the-sewers', 'rod-of-rulership', 'candle-of-invocation',
  'instant-fortress', 'decanter-of-endless-water', 'dust-of-dryness', 'manual-of-bodily-health', 'manual-of-gainful-exercise', 'manual-of-quickness-of-action',
  'tome-of-clear-thought', 'tome-of-leadership-and-influence', 'tome-of-understanding', 'ball-bearings', 'caltrops', 'oil', 'hunting-trap', 'manacles', 'chain', 'rope',
  'dimensional-shackles'];

describe('YAKINDA-SIFIR Tur 6: savaş dışı SRD eşyaları', () => {
  it('bağlanan eşyaların "savaş dışı" etiketi yok, savaş verisi var', () => {
    for (const id of BAGLANAN) {
      const it = SRD.find((x) => x.id === id) as Srd;
      expect(it, id).toBeTruthy();
      expect(it.offCombat, id).toBeUndefined();
      const mech = !!(it.paket || it.spells?.length || it.passive || it.use || Object.keys(it.effects ?? {}).length);
      expect(mech, id).toBe(true);
    }
  });

  it('Dragon Orb: Cure Wounds 9. seviyeden, 4 yük; 135 savaşta eski davranış (1 yük, taban seviye)', () => {
    const s = arena(['Dragon Orb']);
    const A0 = { ...(s.combatants.A as Combatant), hp: 1, maxHp: 300 };
    const st = { ...s, combatants: { ...s.combatants, A: A0 } };
    expect(A0.itemSpellCost?.['Cure Wounds']).toBe(4);
    expect(A0.castLevels?.['Cure Wounds']).toBe(9);
    const r = run(st, { type: 'cast_spell', actorId: 'A', spellName: 'Cure Wounds', targetId: 'A' } as Command);
    expect(r.state.combatants.A!.resources['item:dragon-orb']).toBe(3);
    // 9. seviye Cure Wounds 9d8 (+ değiştirici): 1. seviyenin üst sınırını (2d8 + 5) aşar.
    const healed = r.events.find((e) => e.type === 'healed') as { amount: number } | undefined;
    expect(healed?.amount ?? 0).toBeGreaterThan(21);
    // 3 yükle 4 bedelli büyü yapılamaz; 0 bedelli Detect Magic yine olur.
    expect(execute(r.state, { type: 'cast_spell', actorId: 'A', spellName: 'Cure Wounds', targetId: 'A' } as Command, P1, () => 0.7).ok).toBe(false);
    const old = arena(['Dragon Orb'], {}, YAKINDA_VERSION - 1).combatants.A!;
    expect(old.itemSpellCost).toBeUndefined();
    expect(old.castLevels?.['Cure Wounds']).toBeUndefined();
  });

  it('Pipes of Haunting: 30 ft içindeki düşmanlar WIS kurtarmasını geçemezse Frightened', () => {
    const s = arena(['Pipes of Haunting']);
    const r = run(s, { type: 'use_feature', actorId: 'A', feature: featKey(s.combatants.A!, 'pipes-of-haunting/ezgi') } as Command, () => 0.05);
    expect(r.state.combatants.B!.conditions).toContain('Frightened');
  });

  it('Sphere of Annihilation: DEX 19 kurtarmasını geçemeyene 8d10 kuvvet', () => {
    const s = arena(['Sphere of Annihilation']);
    const r = run(s, { type: 'use_feature', actorId: 'A', feature: featKey(s.combatants.A!, 'sphere-of-annihilation/kure'), targetId: 'B' } as Command, () => 0.05);
    expect(r.state.combatants.B!.hp).toBeLessThan(200);
  });

  it('Bowl of Commanding Water Elementals: Water Elemental çağrılır (SRD stat bloğu), sahibinin tarafında', () => {
    const s = arena(['Bowl of Commanding Water Elementals']);
    const r = run(s, { type: 'use_feature', actorId: 'A', feature: featKey(s.combatants.A!, 'bowl-of-commanding-water-elementals/cagir'), to: { col: 3, row: 3 } } as Command);
    const sum = Object.values(r.state.combatants).find((c) => c.summon?.by === 'A');
    expect(sum?.side).toBe('party');
    expect(sum?.maxHp).toBeGreaterThan(50);
  });

  it('Kitaplar: yetenek +2, tavan 22', () => {
    const base = finalScores(sheet([], { scores: { str: 20, dex: 10, con: 10, int: 10, wis: 10, cha: 10 } } as Partial<CharacterSheet>));
    const up = finalScores(sheet(['Manual of Gainful Exercise'], { scores: { str: 20, dex: 10, con: 10, int: 10, wis: 10, cha: 10 } } as Partial<CharacterSheet>));
    expect(up.str - base.str).toBe(2);
  });

  it('Gloves of Swimming and Climbing ve Lantern of Revealing kalıcı etki verir', () => {
    const a = arena(['Gloves of Swimming and Climbing', 'Lantern of Revealing']).combatants.A!;
    const g = a.effects?.find((e) => e.id === 'item:gloves-of-swimming-and-climbing');
    expect(g?.climb && g?.swim).toBe(true);
    expect(a.effects?.find((e) => e.id === 'item:lantern-of-revealing')?.seeInvisible).toBe(true);
  });

  it('Potion of Water Breathing: içince su soluma etkisi', () => {
    const s = arena(['Potion of Water Breathing']);
    const r = run(s, { type: 'use_item', actorId: 'A', itemId: 'potion-of-water-breathing', targetId: 'A' } as Command);
    expect(r.state.combatants.A!.effects?.some((e) => e.waterBreathing)).toBe(true);
  });

  it('Manacles: yalnız Grappled hedefe; kurtarmayı geçemezse Restrained', () => {
    const s = arena(['Manacles']);
    const key = featKey(s.combatants.A!, 'manacles/bagla');
    expect(execute(s, { type: 'use_feature', actorId: 'A', feature: key, targetId: 'B' } as Command, P1, () => 0.05).ok).toBe(false);
    const g = arena(['Manacles'], { conditions: ['Grappled'] });
    const r = run(g, { type: 'use_feature', actorId: 'A', feature: key, targetId: 'B' } as Command, () => 0.05);
    expect(r.state.combatants.B!.conditions).toContain('Restrained');
  });

  it('Ball Bearings: yere bilye alanı kurulur', () => {
    const s = arena(['Ball Bearings']);
    const r = run(s, { type: 'use_feature', actorId: 'A', feature: featKey(s.combatants.A!, 'ball-bearings/dok'), to: { col: 6, row: 3 } } as Command);
    expect((r.state.map?.zones ?? []).length).toBeGreaterThan((s.map?.zones ?? []).length);
  });
});

void GM;

describe('YAKINDA-SIFIR kilit turu: katalog silahının taban farkı (silahOzelligi zar/ustalık/menzil)', () => {
  const opts = (item: string, weapon: string, extra: Partial<CharacterSheet> = {}) => {
    const c = combatantFromSheet({ ...sheet([item], extra), weapons: [{ name: weapon }] } as CharacterSheet, { id: 'A', ownerId: 'p1' });
    return satirlar(c.weaponOptions, weapon.toLowerCase().replace(/ /g, '-'));
  };
  it('Skybolt Spear: tek el 1d8, iki el 1d10, Finesse', () => {
    const list = opts('Skybolt Spear', 'Spear');
    const melee = list.filter((o) => !o.ranged);
    expect(melee.length).toBeGreaterThan(0);
    for (const o of melee) {
      expect(o.damage.startsWith(o.twoHands ? '1d10' : '1d8'), o.label).toBe(true);
      expect(o.finesse, o.label).toBe(true);
    }
  });
  it('Ember Perfume Bottle: 1d6 ateş, 15/45 ft', () => {
    const o = opts('Ember Perfume Bottle', 'Dart').find((x) => x.ranged);
    expect(o?.damage.startsWith('1d6')).toBe(true);
    expect(o?.damageType).toBe('fire');
    expect(o?.range).toEqual([15, 45]);
  });
  it('Mooncut Katana: Longsword ustalığı seçilmişse Vex; 135 savaşta taban', () => {
    const o = opts('Mooncut Katana', 'Longsword', { weaponMasteries: ['longsword'] } as Partial<CharacterSheet>).find((x) => !x.ranged);
    expect(o?.mastery).toBe('vex');
    setDefaultRuleVersion(YAKINDA_VERSION - 1);
    const old = opts('Mooncut Katana', 'Longsword', { weaponMasteries: ['longsword'] } as Partial<CharacterSheet>).find((x) => !x.ranged);
    setDefaultRuleVersion(CURRENT_RULES);
    expect(old?.mastery).toBe('sap');
  });
});
