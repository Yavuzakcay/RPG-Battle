/**
 * Görev TEMIZLIK-DND D (kural sürümü 137): taktik kararı değiştiren katalog güçlerinin alan/hedefleme düzeltmeleri
 * (`paket.s137`, `scripts/temizlik_esya.py`). 136 ve altı aynen (s137 yüklenmez, motor ekleri sürüm kapılı).
 */
import { satirlar } from './silahTestKit';
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { itemBag } from './paket/bag';
import { alanKurtulmaRun } from './paket/p113';
import { P1, mk } from './fixtures';
import { blankCharacter } from '../rules/builder';
import { CURRENT_RULES } from './ruleVersion';
import { TEMIZLIK_VERSION } from './temizlikSurum';
import { ilkelErrors } from '../content/ilkelSema';
import katalog from '../../data/items-katalog.json';
import classFeatures from '../../data/class-features.json';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command, SpellZone } from './types';
import type { CharacterSheet } from '../rules/stats';
import type { Ilkel } from './paket/bag';

type Oz = { id: string; ad: string; ilkeller: Ilkel[] };
type Kayit = { id: string; name: string; paket?: { ilkeller?: Ilkel[]; s136?: { ozellikler: Oz[] }; s137?: { ozellikler: Oz[] } }; katalog: { ozellikler: Array<{ durum: string; not?: string }> } };
const KAT = (katalog as unknown as { esyalar: Kayit[] }).esyalar;
const SINIF_KAYNAK = new Set(Object.keys((classFeatures as { resources?: Record<string, unknown> }).resources ?? {}));
const OLD = TEMIZLIK_VERSION - 1;

const sheet = (itemNames: string[], weapons: string[]) => ({ ...blankCharacter('p1').sheet, name: 'Savaşçı', classId: 'fighter', level: 5,
  weapons: weapons.map((name) => ({ name })), itemNames }) as CharacterSheet;
/** A (parti) ve düşman B; ek savaşçılar `more`; konumlar `pos`. */
function arena(itemNames: string[], weapons: string[], v = CURRENT_RULES, more: Combatant[] = [], pos: Record<string, { col: number; row: number }> = {}): BattleState {
  setDefaultRuleVersion(v);
  const a = combatantFromSheet(sheet(itemNames, weapons), { id: 'A', ownerId: 'p1' });
  setDefaultRuleVersion(CURRENT_RULES);
  const parts = [{ ...a, id: 'A', ownerId: 'p1' }, mk('B', { side: 'enemies', hp: 200, maxHp: 200, ac: 5 }), ...more];
  const s0 = startBattle('temizlik-d', 'd-z-zemin', parts, () => 0.5, { kuralSurumu: v, map: { id: 'col' } }).state;
  const at: Record<string, { col: number; row: number }> = { A: { col: 4, row: 3 }, B: { col: 5, row: 3 }, ...pos };
  const combatants = { ...s0.combatants };
  for (const id of Object.keys(combatants)) combatants[id] = { ...(combatants[id] as Combatant), pos: at[id] ?? { col: 1, row: 1 } };
  return { ...s0, status: 'active', round: 2, order: Object.keys(combatants), turnIndex: 0, combatants,
    map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } } as BattleState;
}
const run = (s: BattleState, cmd: Command, rng: () => number = () => 0.2) => {
  const r = execute(s, cmd, P1, rng);
  if (!r.ok) throw new Error(r.error);
  return r;
};
const feat = (c: Combatant, part: string) => (c.features ?? []).find((f) => f.key.includes(part))?.key as string;
const hpLost = (r: { state: BattleState }, s: BattleState, id: string) => (s.combatants[id]!.hp - r.state.combatants[id]!.hp);
const ally = (id: string) => mk(id, { side: 'party', hp: 60, maxHp: 60, ac: 10 });
const foe = (id: string, o: Partial<Combatant> = {}) => mk(id, { side: 'enemies', hp: 60, maxHp: 60, ac: 5, ...o });

describe('TEMIZLIK-DND D: katalog alan/hedefleme düzeltmeleri (137)', () => {
  it('s137 ilkelleri şemaya uyar; her s137 özelliğinin aynı kimlikli s136 karşılığı var', () => {
    let n = 0;
    for (const x of KAT) {
      const list = x.paket?.s137?.ozellikler;
      if (!list) continue;
      const own = new Set([...(x.paket?.s136?.ozellikler ?? []), ...list].flatMap((o) => o.ilkeller).filter((p) => p.tur === 'kaynak').map((p) => p.id as string));
      for (const o of list) {
        expect(x.paket?.s136?.ozellikler.some((y) => y.id === o.id), `${x.id}/${o.id}`).toBe(true);
        expect(ilkelErrors(o.ilkeller, `${x.id}/${o.id}`, { kaynaklar: own, sinifKaynaklari: SINIF_KAYNAK, yaratiklar: new Set() })).toEqual([]);
        n++;
      }
    }
    expect(n).toBeGreaterThanOrEqual(20);
    const bagli = KAT.flatMap((x) => x.katalog.ozellikler).filter((o) => o.not?.startsWith('TEMIZLIK-DND'));
    expect(bagli.length).toBeGreaterThanOrEqual(20);
  });

  it('136 savaşta s137 yüklenmez, 137 savaşta s136 gücünün yerine geçer', () => {
    const prim = (v: number) => itemBag(['Tempest Trident'], v)?.bag.ozellikler.find((f) => f.key === 'esya:tempest-trident/o3')?.ilkeller[0];
    expect(prim(OLD)?.herkes).toBeUndefined();
    expect(prim(TEMIZLIK_VERSION)?.herkes).toBe(true);
  });

  it('Azap Patlaması: hedefin 5 ft çevresindeki dost ve sen de hasar alırsın (136: yalnız düşmanlar)', () => {
    const go = (v: number) => {
      const s = arena(['Scourge of Torment Mace'], ['Mace'], v, [ally('C'), foe('D')], { C: { col: 5, row: 4 }, D: { col: 6, row: 3 } });
      const o = satirlar(s.combatants.A!.weaponOptions, 'mace')[0] as AttackOption;
      const r = run(s, { type: 'attack', actorId: 'A', targetId: 'B', option: { ...o, attackBonus: 30 } }, () => 0.7);
      return { A: hpLost(r, s, 'A'), C: hpLost(r, s, 'C'), D: hpLost(r, s, 'D') };
    };
    const yeni = go(CURRENT_RULES);
    expect(yeni.C).toBeGreaterThan(0);
    expect(yeni.D).toBeGreaterThan(0);
    expect(yeni.A).toBeGreaterThan(0);
    const eski = go(OLD);
    expect(eski.C).toBe(0);
    expect(eski.A).toBe(0);
    expect(eski.D).toBeGreaterThan(0);
  });

  it('fırlatılan bomba Attack eyleminin bir saldırısının yerine: kalan saldırı sürer (136: eylemin tamamı)', () => {
    const go = (v: number) => {
      const s = arena(['Sinkhole Orb'], ['Longsword'], v, [], { B: { col: 8, row: 3 } });
      const r = run(s, { type: 'use_feature', actorId: 'A', feature: feat(s.combatants.A!, 'sinkhole-orb/o0'), to: { col: 8, row: 3 } } as Command);
      return r.state.combatants.A!.economy;
    };
    const yeni = go(CURRENT_RULES);
    expect(yeni.action).toBe(true);
    expect(yeni.attacksLeft).toBe(1);
    expect(go(OLD).attacksLeft).toBe(0);
  });

  it('Havan Atışı: alandaki dost da kurtulur, yarım siper eklenmez, başarısızlıkta merkezden itilir', () => {
    const s = arena(['One-Eyed Mortar Shield'], ['Longsword'], CURRENT_RULES, [ally('C')], { B: { col: 9, row: 3 }, C: { col: 9, row: 4 } });
    const r = run(s, { type: 'use_feature', actorId: 'A', feature: feat(s.combatants.A!, 'one-eyed-mortar-shield/o1'), to: { col: 9, row: 3 } } as Command, () => 0.1);
    const saves = r.events.filter((e) => e.type === 'save_resolved') as Array<Extract<BattleEvent, { type: 'save_resolved' }>>;
    expect(saves.map((e) => e.targetId).sort()).toEqual(['B', 'C']);
    expect(saves.every((e) => e.cover === undefined)).toBe(true);
    expect(r.events.some((e) => e.type === 'area_used' && e.damageType === 'fire')).toBe(true);
  });

  it('Koruyucunun Nefesi: konideki dost geçici can alır, konidışı dost almaz', () => {
    const s = arena(['Guardian Dragon Sigil'], ['Longsword'], CURRENT_RULES, [ally('C'), ally('E')], { B: { col: 7, row: 3 }, C: { col: 6, row: 3 }, E: { col: 2, row: 3 } });
    const r = run(s, { type: 'use_feature', actorId: 'A', feature: feat(s.combatants.A!, 'guardian-dragon-sigil/o1-1'), to: { col: 6, row: 3 } } as Command);
    const temp = r.events.filter((e) => e.type === 'temp_hp').map((e) => (e as Extract<BattleEvent, { type: 'temp_hp' }>).targetId);
    expect(temp).toContain('C');
    expect(temp).not.toContain('E');
    expect(temp).not.toContain('A');
  });

  it('Altın Ufuk Dalgası konideki büyülü karanlığı, Hortum Burgusu çizgideki sisi dağıtır', () => {
    const zone = (id: string, spellId: string, hexes: Array<{ col: number; row: number }>): SpellZone =>
      ({ id, spellId, name: spellId, casterId: 'B', side: 'enemies', dc: 10, slotLevel: 2, hexes } as SpellZone);
    const withZones = (s: BattleState, z: SpellZone[]) => ({ ...s, map: { ...(s.map as NonNullable<BattleState['map']>), zones: z } }) as BattleState;
    const h = withZones(arena(['Horizonlight Greatsword'], ['Greatsword']), [zone('z1', 'darkness', [{ col: 7, row: 3 }])]);
    const r1 = run(h, { type: 'use_feature', actorId: 'A', feature: feat(h.combatants.A!, 'horizonlight-greatsword/o2'), to: { col: 5, row: 3 } } as Command);
    expect(r1.events.some((e) => e.type === 'zone_ended' && e.zoneId === 'z1')).toBe(true);
    const w = withZones(arena(['Windspiral Pike'], ['Pike']), [zone('z2', 'fog-cloud', [{ col: 5, row: 3 }])]);
    const r2 = run(w, { type: 'use_feature', actorId: 'A', feature: feat(w.combatants.A!, 'windspiral-pike/o1'), to: { col: 5, row: 3 } } as Command);
    expect(r2.events.some((e) => e.type === 'zone_ended' && e.zoneId === 'z2')).toBe(true);
    // 136: dağıtmaz.
    const old = withZones(arena(['Horizonlight Greatsword'], ['Greatsword'], OLD), [zone('z1', 'darkness', [{ col: 7, row: 3 }])]);
    const r3 = run(old, { type: 'use_feature', actorId: 'A', feature: feat(old.combatants.A!, 'horizonlight-greatsword/o2'), to: { col: 5, row: 3 } } as Command);
    expect(r3.events.some((e) => e.type === 'zone_ended')).toBe(false);
  });

  it('Flashblind: Construct ek gürültü hasarı ve Stunned; Tremor uçanı etkilemez; Dreadcenser tekrar kurtarması', () => {
    const fl = arena(['Flashblind Capsule'], ['Longsword'], CURRENT_RULES, [], { B: { col: 8, row: 3 } });
    const flc = { ...fl, combatants: { ...fl.combatants, B: { ...(fl.combatants.B as Combatant), creatureType: 'construct' } } } as BattleState;
    const r1 = run(flc, { type: 'use_feature', actorId: 'A', feature: feat(flc.combatants.A!, 'flashblind-capsule/o0'), to: { col: 8, row: 3 } } as Command, () => 0.05);
    expect(r1.events.some((e) => e.type === 'map_effect' && /thunder/.test(JSON.stringify(e)))).toBe(true);
    expect(r1.state.combatants.B!.effects?.some((e) => e.grants?.includes('Stunned'))).toBe(true);

    const tr = arena(['Tremor Sphere'], ['Longsword'], CURRENT_RULES, [foe('D', { altitudeFt: 20, fly: 30 } as Partial<Combatant>)], { B: { col: 8, row: 3 }, D: { col: 8, row: 4 } });
    const r2 = run(tr, { type: 'use_feature', actorId: 'A', feature: feat(tr.combatants.A!, 'tremor-sphere/o0'), to: { col: 8, row: 3 } } as Command, () => 0.05);
    const t2 = r2.events.filter((e) => e.type === 'save_resolved').map((e) => (e as Extract<BattleEvent, { type: 'save_resolved' }>).targetId);
    expect(t2).toContain('B');
    expect(t2).not.toContain('D');

    const dr = arena(['Dreadcenser Bomb'], ['Longsword'], CURRENT_RULES, [], { B: { col: 8, row: 3 } });
    const r3 = run(dr, { type: 'use_feature', actorId: 'A', feature: feat(dr.combatants.A!, 'dreadcenser-bomb/o0'), to: { col: 8, row: 3 } } as Command, () => 0.05);
    const fr = r3.state.combatants.B!.effects?.find((e) => e.grants?.includes('Frightened'));
    expect(fr?.repeatSave?.ability).toBe('wis');
  });

  it('Altın Yargı Sütunu: 40 ft üstünde uçan etkilenmez, altındaki uçan etkilenir (yuvadaki taşın alanı)', () => {
    const s = arena([], ['Longsword'], CURRENT_RULES,
      [foe('D', { altitudeFt: 30, fly: 30 } as Partial<Combatant>), foe('E', { altitudeFt: 50, fly: 60 } as Partial<Combatant>)],
      { B: { col: 8, row: 3 }, D: { col: 8, row: 4 }, E: { col: 9, row: 3 } });
    const p = KAT.find((x) => x.id === 'blinding-sun-shard')!.paket!.s137!.ozellikler[0]!.ilkeller.find((q) => q.tur === 'alanKurtulma')!;
    const r = alanKurtulmaRun(s, s.combatants.A!, p, 'Sütun', 'sun', () => 0.05, { col: 8, row: 3 });
    if (typeof r === 'string') throw new Error(r);
    const ids = r.filter((e) => e.type === 'save_resolved').map((e) => (e as Extract<BattleEvent, { type: 'save_resolved' }>).targetId);
    expect(ids).toContain('D');
    expect(ids).not.toContain('E');
  });

  it('Kızıl Ayin duvarın arkasındaki düşmana da işler (136: görüş kuralı keser)', () => {
    const go = (v: number) => {
      const s0 = arena(['Bloodrite Trident'], ['Trident'], v, [], { B: { col: 6, row: 3 } });
      const tiles = Array.from({ length: 7 }, () => '.....O.........');
      const s = { ...s0, map: { ...(s0.map as NonNullable<BattleState['map']>), tiles } } as BattleState;
      const r = run(s, { type: 'use_feature', actorId: 'A', feature: feat(s.combatants.A!, 'bloodrite-trident/o1') } as Command, () => 0.05);
      return r.events.some((e) => e.type === 'save_resolved' && e.targetId === 'B');
    };
    expect(go(CURRENT_RULES)).toBe(true);
    expect(go(OLD)).toBe(false);
  });
});
