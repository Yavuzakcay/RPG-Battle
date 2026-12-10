/**
 * Görev YAKINDA-SIFIR (kural sürümü 136): katalog eşyalarının "planlı" güçleri `paket.s136.ozellikler` ile bağlandı
 * (`scripts/yakinda-esya.py`). Şema, sürüm kapısı ve örnek mekanikler.
 */
import { describe, expect, it } from 'vitest';
import katalog from '../../data/items-katalog.json';
import { execute } from './commands';
import { combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { itemBag } from './paket/bag';
import { GM, P1, mk } from './fixtures';
import { blankCharacter } from '../rules/builder';
import { itemResources } from '../rules/itemCharges';
import { CURRENT_RULES } from './ruleVersion';
import { YAKINDA_VERSION } from './yakindaSurum';
import { ilkelErrors } from '../content/ilkelSema';
import classFeatures from '../../data/class-features.json';
import { skillBonus } from '../rules/skills';
import { finalScores } from '../rules/stats';
import { forcedMove } from './motion';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from './types';
import type { CharacterSheet } from '../rules/stats';
import type { Ilkel } from './paket/bag';

type Oz = { id: string; ad: string; ilkeller: Ilkel[]; bag?: string };
type Kayit = { id: string; name: string; spells?: unknown[]; paket?: { ilkeller?: Ilkel[]; s136?: { ozellikler: Oz[] } }; katalog: { ozellikler: Array<{ ad: string; durum: string; not?: string }> } };
const KAT = (katalog as unknown as { esyalar: Kayit[] }).esyalar;
const byId = (id: string) => KAT.find((x) => x.id === id) as Kayit;
/** Sınıf kaynakları (eşya gücü Channel Divinity gibi sınıf kaynağını yenileyebilir). */
const SINIF_KAYNAK = new Set(Object.keys((classFeatures as { resources?: Record<string, unknown> }).resources ?? {}));

const sheet = (itemNames: string[], weapons: string[]) => ({ ...blankCharacter('p1').sheet, name: 'Savaşçı', classId: 'fighter', level: 5,
  weapons: weapons.map((name) => ({ name })), itemNames }) as CharacterSheet;
function arena(itemNames: string[], weapons: string[], foe: Partial<Combatant> = {}, v = CURRENT_RULES, more: Combatant[] = []): BattleState {
  setDefaultRuleVersion(v);
  const a = combatantFromSheet(sheet(itemNames, weapons), { id: 'A', ownerId: 'p1' });
  setDefaultRuleVersion(CURRENT_RULES);
  const parts = [{ ...a, id: 'A', ownerId: 'p1' }, mk('B', { side: 'enemies', hp: 200, maxHp: 200, ac: 5, ...foe }), ...more];
  const s0 = startBattle('yakinda-esya', 'd-z-zemin', parts, () => 0.5, { kuralSurumu: v, map: { id: 'col' } }).state;
  const combatants = { ...s0.combatants };
  const pos: Record<string, { col: number; row: number }> = { A: { col: 4, row: 3 }, B: { col: 5, row: 3 }, C: { col: 9, row: 3 } };
  for (const id of Object.keys(combatants)) combatants[id] = { ...(combatants[id] as Combatant), pos: pos[id] ?? { col: 1, row: 1 } };
  return { ...s0, status: 'active', round: 2, order: Object.keys(combatants), turnIndex: 0, combatants,
    map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } } as BattleState;
}
const run = (s: BattleState, cmd: Command, rng: () => number = () => 0.7) => {
  const r = execute(s, cmd, P1, rng);
  if (!r.ok) throw new Error(r.error);
  return r;
};
const hit = (s: BattleState, weaponId: string, rng: () => number = () => 0.7) => {
  const o = s.combatants.A!.weaponOptions.find((x) => x.weaponId === weaponId && !x.ranged) as AttackOption;
  return run(s, { type: 'attack', actorId: 'A', targetId: 'B', option: { ...o, attackBonus: 30 } }, rng);
};
const featKey = (c: Combatant, part: string) => (c.features ?? []).find((f) => f.key.includes(part))?.key as string;

describe('YAKINDA-SIFIR: katalog eşya güçleri (s136)', () => {
  it('s136 özellikleri şemaya uyar; bağlanan güçlerin notu 136 der', () => {
    let n = 0;
    for (const x of KAT) {
      const list = x.paket?.s136?.ozellikler;
      if (!list) continue;
      const own = new Set([...list, { ilkeller: x.paket?.ilkeller ?? [] }].flatMap((o) => o.ilkeller).filter((p) => p.tur === 'kaynak').map((p) => p.id as string));
      if (x.spells?.length) own.add(`item:${x.id}`);
      for (const o of list) {
        expect(ilkelErrors(o.ilkeller, `${x.id}/${o.id}`, { kaynaklar: own, sinifKaynaklari: SINIF_KAYNAK, yaratiklar: new Set() }), `${x.id}/${o.id}`).toEqual([]);
        n++;
      }
    }
    expect(n).toBeGreaterThan(150);
    const bagli = KAT.flatMap((x) => x.katalog.ozellikler).filter((o) => o.not?.startsWith('YAKINDA-SIFIR'));
    expect(bagli.every((o) => o.durum === 'calisir' || o.durum === 'kismi')).toBe(true);
  });

  it('135 savaşta s136 eşya torbasına girmez, 136 savaşta girer', () => {
    expect(itemBag(['Starcleave'], YAKINDA_VERSION - 1)?.bag.ozellikler.some((f) => f.key.includes('/o')) ?? false).toBe(false);
    expect(itemBag(['Starcleave'], YAKINDA_VERSION)?.bag.ozellikler.filter((f) => f.key.startsWith('esya:starcleave/')).length).toBe(2);
  });

  it('Odak Yırtığı: konsantrasyondaki hedefe avantaj (135 savaşta yok)', () => {
    const mode = (conc: boolean, v = CURRENT_RULES) => {
      const s = arena(['Starcleave'], ['Greatsword'], conc ? { concentration: { spell: 'Bless', turn: 'x' } as unknown as Combatant['concentration'] } : {}, v);
      const ev = hit(s, 'greatsword').events.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>;
      return ev.mode;
    };
    expect(mode(true)).toBe('advantage');
    expect(mode(false)).not.toBe('advantage');
    expect(mode(true, YAKINDA_VERSION - 1)).not.toBe('advantage');
  });

  it('Kanla Diril: yaşayan düşmana isabette iyileşir; yük tur başında dolar', () => {
    let s = arena(['Frenzied Blood Flail'], ['Flail']);
    s = { ...s, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), hp: 10 } } };
    const r = hit(s, 'flail');
    expect(r.events.some((e) => e.type === 'healed' && e.targetId === 'A')).toBe(true);
    const undead = arena(['Frenzied Blood Flail'], ['Flail'], { creatureType: 'undead' });
    const u = { ...undead, combatants: { ...undead.combatants, A: { ...(undead.combatants.A as Combatant), hp: 10 } } };
    expect(hit(u, 'flail').events.some((e) => e.type === 'healed' && e.targetId === 'A')).toBe(false);
  });

  it('Parlaklık yükü: depo savaş başında boş, isabetle dolar; karakter durumunda tutulmaz', () => {
    const s = arena(['Luster Twinblade'], ['Longsword']);
    const key = 'pk-esya-luster-twinblade-parlak';
    expect(s.combatants.A!.resources[key]).toBe(0);
    const after = hit(s, 'longsword').state;
    expect(after.combatants.A!.resources[key]).toBe(1);
    expect(Object.keys(itemResources(sheet(['Luster Twinblade'], ['Longsword'])))).not.toContain(key);
    // 2 yük ister: tek yükle Altın Girdap düğmesi reddedilir.
    const btn = featKey(after.combatants.A!, 'luster-twinblade/o2-1');
    expect(execute(after, { type: 'use_feature', actorId: 'A', feature: btn, to: { col: 5, row: 3 } } as Command, P1, () => 0.5).ok).toBe(false);
  });

  it('Kasırga Kesimi: eylemle erişimdeki her düşmana birer saldırı, yük harcanır', () => {
    const s = arena(['Windpoise'], ['Scimitar'], {}, CURRENT_RULES, [mk('C', { side: 'enemies', hp: 50, maxHp: 50, ac: 5 })]);
    const near: BattleState = { ...s, combatants: { ...s.combatants, C: { ...(s.combatants.C as Combatant), pos: { col: 4, row: 4 } } } };
    const r = run(near, { type: 'use_feature', actorId: 'A', feature: featKey(near.combatants.A!, 'windpoise/o1') } as Command);
    const targets = r.events.filter((e) => e.type === 'attack_resolved').map((e) => (e as Extract<BattleEvent, { type: 'attack_resolved' }>).targetId).sort();
    expect(targets).toEqual(['B', 'C']);
    expect(r.events.some((e) => e.type === 'feature_used')).toBe(true);
  });

  it('eşya büyüsü: Breeze Glaive Dispel Magic yükü eşya kaynağında', () => {
    expect(itemResources(sheet(['Breeze Glaive'], ['Glaive']))['item:breeze-glaive']).toBe(2);
    expect(byId('breeze-glaive').spells?.length).toBe(1);
  });

  // ------------------------------------------------------------------ Tur 4: zırh, kalkan, aksesuar
  it('Tur 4: beceri eki (eksi bedel dahil) süren etkiyle; 135 savaşta yok', () => {
    const base = arena([], ['Longsword']).combatants.A!;
    const a = arena(["Locksmith's Ring"], ['Longsword']).combatants.A!;
    expect(skillBonus(a, 'stealth') - skillBonus(base, 'stealth')).toBe(2);
    expect(skillBonus(a, 'persuasion') - skillBonus(base, 'persuasion')).toBe(-1);
    const old = arena(["Locksmith's Ring"], ['Longsword'], {}, YAKINDA_VERSION - 1).combatants.A!;
    expect(skillBonus(old, 'stealth')).toBe(skillBonus(base, 'stealth'));
  });

  it('Tur 4: Yıldız Taşı Tacı INT +2 (en çok 20) ve en yüksek can −10', () => {
    const plain = sheet([], ['Longsword']);
    const crown = sheet(['Starstone Crown'], ['Longsword']);
    expect(finalScores(crown).int - finalScores(plain).int).toBe(Math.min(2, 20 - finalScores(plain).int));
    expect(arena([], ['Longsword']).combatants.A!.maxHp - arena(['Starstone Crown'], ['Longsword']).combatants.A!.maxHp).toBe(10);
  });

  it('Tur 4: uzaktan ıskalayan saldırgana karşılık (Deflector Knight Shield, tepki + yük)', () => {
    const s0 = arena(['Deflector Knight Shield'], ['Longsword']);
    const s: BattleState = { ...s0, turnIndex: s0.order.indexOf('B'), combatants: { ...s0.combatants, B: { ...(s0.combatants.B as Combatant), pos: { col: 9, row: 3 } } } };
    const bow: AttackOption = { label: 'Ok', attackBonus: -50, damage: '1d6', damageType: 'piercing', ranged: true, spell: false, range: [80, 320], tag: 'ok' };
    const r = execute(s, { type: 'attack', actorId: 'B', targetId: 'A', option: bow } as Command, GM, () => 0.7);
    if (!r.ok) throw new Error(r.error);
    expect(r.events.some((e) => e.type === 'attack_resolved' && !e.hit)).toBe(true);
    expect(r.events.some((e) => e.type === 'save_resolved' && e.targetId === 'B')).toBe(true);
    expect(r.state.combatants.A!.resources['pk-esya-deflector-knight-shield-y']).toBe(s.combatants.A!.resources['pk-esya-deflector-knight-shield-y']! - 1);
  });

  it('Tur 4: Kaya Kütlesi yerdeyken zorla harekete bağışık; Plate of Endurance mesafeyi kısaltır', () => {
    const s = hit(arena(['Verdigris Bastion Plate'], ['Longsword']), 'longsword').state;
    expect(forcedMove(s, 'A', 'push', 10, 'B', () => 0.5)).toEqual([]);
    const old = arena(['Verdigris Bastion Plate'], ['Longsword'], {}, YAKINDA_VERSION - 1);
    expect(forcedMove(old, 'A', 'push', 10, 'B', () => 0.5).length).toBeGreaterThan(0);
    const e = arena(['Plate of Endurance'], ['Longsword']);
    // Direnç kurtarması tutmasın (zar 0,01): 5 ft itme 5 ft kısalır, yerinde kalır.
    const ev = forcedMove(e, 'A', 'push', 5, 'B', () => 0.01);
    expect(ev.some((x) => x.type === 'pushed')).toBe(false);
  });

  it('Tur 4: İkiz El Eldivenleri yan el hasarına yetenek değiştiricisi', () => {
    const offSheet = (items: string[]) => ({ ...sheet(items, ['Shortsword', 'Dagger']), offHand: 'Dagger' }) as CharacterSheet;
    const opt = (items: string[]) => {
      setDefaultRuleVersion(CURRENT_RULES);
      return combatantFromSheet(offSheet(items), { id: 'A', ownerId: 'p1' }).offHandOption;
    };
    const plain = opt([]) as AttackOption;
    const twin = opt(['Twinhand Gloves']) as AttackOption;
    expect(plain.damage).toBe('1d4');
    expect(twin.damage).toBe(`1d4+${plain.abilityMod}`);
  });

  it('Tur 4: Kök Tutuşu Yüzüğü iyileştirmeye +2; şema yeni alanları kabul eder', () => {
    const a = arena(['Rootgrip Ring'], ['Longsword']).combatants.A!;
    expect(a.effects?.some((e) => e.healPlus136 === 2)).toBe(true);
    expect(ilkelErrors([{ tur: 'koruma', itmeBagisikligi: true, durumBagisikligi: ['Prone'], kolayZemin: 'nb', carpmaEk: '3d6' }] as Ilkel[], 't', { kaynaklar: new Set(), sinifKaynaklari: new Set(), yaratiklar: new Set() })).toEqual([]);
  });
});

