/**
 * Görev KESIM-VE-EKLEME C: beş yeni katalog silahı (Twins of Night and Day iki kayıt: motor bir eşyayı tek silaha bağlar).
 * Çalışan güçler mevcut alanlarla: `onHit` (silah süzgeci `weaponId`, `vs`, `replaceType`), `passive` ışık, `paket.s110` ekHasar
 * (`hedefYariCan`, `hedefBoyut:H`), `paket.s113` alanKurtulma (taban katmanda uzun dinlenmeli yük). KANCA-121 isteyen güçler
 * veride `planli`; kural sürümü değişmedi.
 */
import { describe, expect, it } from 'vitest';
import katalog from '../../data/items-katalog.json';
import { execute } from './commands';
import { combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { itemBag } from './paket/bag';
import { P1, mk } from './fixtures';
import { blankCharacter } from '../rules/builder';
import { itemResources } from '../rules/itemCharges';
import { CURRENT_RULES } from './ruleVersion';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';
import type { CharacterSheet } from '../rules/stats';

type K = { id: string; name: string; katalog: { taban: string; ozellikler: Array<{ ad: string; durum: string; not?: string }> } };
const KAT = (katalog as unknown as { esyalar: K[] }).esyalar;
const IDS = ['twins-of-night-and-day-day', 'twins-of-night-and-day-night', 'under-flame', 'sacred-yataghan', 'bukrek-fang', 'bukrek-blade'];

const sheet = (itemNames: string[], weapons: string[]) => ({ ...blankCharacter('p1').sheet, name: 'Savaşçı', classId: 'fighter', level: 5,
  weapons: weapons.map((name) => ({ name })), itemNames }) as CharacterSheet;

function arena(itemNames: string[], weapons: string[], foe: Partial<Combatant> = {}, v = CURRENT_RULES): BattleState {
  setDefaultRuleVersion(v);
  const a = combatantFromSheet(sheet(itemNames, weapons), { id: 'A', ownerId: 'p1' });
  setDefaultRuleVersion(CURRENT_RULES);
  const parts = [{ ...a, id: 'A', ownerId: 'p1' }, mk('B', { side: 'enemies', hp: 200, maxHp: 200, ac: 5, ...foe })];
  const s0 = startBattle('kesim-c', 'd-z-zemin', parts, () => 0.5, { kuralSurumu: v, map: { id: 'col' } }).state;
  const combatants = { ...s0.combatants };
  for (const [id, p] of Object.entries({ A: { col: 4, row: 3 }, B: { col: 5, row: 3 } })) combatants[id] = { ...(combatants[id] as Combatant), pos: p };
  return { ...s0, status: 'active', round: 2, order: ['A', 'B'], turnIndex: 0, combatants, map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } } as BattleState;
}
/** Bu silahla vuruşun ek hasarları: etiket → tür. */
const extras = (s: BattleState, weaponId: string): Array<{ label: string; type: string }> => {
  const o = s.combatants.A!.weaponOptions.find((x) => x.weaponId === weaponId && !x.ranged && !x.offhand) as AttackOption;
  const r = execute(s, { type: 'attack', actorId: 'A', targetId: 'B', option: { ...o, attackBonus: 30 } }, P1, () => 0.5);
  if (!r.ok) throw new Error(r.error);
  return ((r.events.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>).extra ?? []).map((x) => ({ label: x.label, type: x.type }));
};
const has = (xs: Array<{ label: string; type: string }>, label: string, type: string) => xs.some((x) => x.label === label && x.type === type);

describe('KESIM-VE-EKLEME C: beş silah', () => {
  it('kayıtlar: taban silah, uyum, planlı güçler KANCA-121 notuyla', () => {
    for (const id of IDS) {
      const k = KAT.find((x) => x.id === id);
      expect(k, id).toBeDefined();
      for (const o of k!.katalog.ozellikler.filter((x) => x.durum === 'planli' && x.ad !== 'Tek Uyum' && x.ad !== 'Kum Duyusu')) expect(o.not, `${id}/${o.ad}`).toContain('KANCA-121');
    }
    expect(KAT.filter((x) => IDS.includes(x.id)).map((x) => x.katalog.taban)).toEqual(['scimitar', 'shortsword', 'longsword', 'longsword', 'dagger', 'greatsword']);
  });

  it('Twins: gündüz alevi yalnız Scimitar, gece ayazı yalnız Shortsword ile', () => {
    const s = arena(['Twin of Day', 'Twin of Night'], ['Scimitar', 'Shortsword']);
    const sc = extras(s, 'scimitar');
    const ss = extras(s, 'shortsword');
    expect(has(sc, 'Twin of Day', 'fire')).toBe(true);
    expect(has(sc, 'Twin of Night', 'cold')).toBe(false);
    expect(has(ss, 'Twin of Night', 'cold')).toBe(true);
    expect(has(ss, 'Twin of Day', 'fire')).toBe(false);
  });

  it('Under Flame: yarı canın altındaki hedefe +2d10 nekrotik; silah seçeneğine nekrotik tür', () => {
    const full = arena(['Under Flame'], ['Longsword']);
    expect(has(extras(full, 'longsword'), 'Under Flame', 'necrotic')).toBe(false);
    const half = arena(['Under Flame'], ['Longsword'], { hp: 90 });
    expect(has(extras(half, 'longsword'), 'Under Flame', 'necrotic')).toBe(true);
    expect(full.combatants.A!.weaponOptions.filter((o) => o.weaponId === 'longsword').every((o) => o.altDamageType === 'necrotic')).toBe(true);
    // 109 savaşta s110 katmanı yok.
    expect(itemBag(['Under Flame'], 109)).toBeUndefined();
  });

  it('Sacred Yataghan: Fiend/Undead\'e +2d10 ışıltı, 30 + 30 ft ışık, günde bir Nur Patlaması (113+)', () => {
    expect(has(extras(arena(['Sacred Yataghan'], ['Longsword'], { creatureType: 'undead' }), 'longsword'), 'Sacred Yataghan', 'radiant')).toBe(true);
    const beast = arena(['Sacred Yataghan'], ['Longsword'], { creatureType: 'beast' });
    expect(has(extras(beast, 'longsword'), 'Sacred Yataghan', 'radiant')).toBe(false);
    expect(beast.combatants.A!.effects?.find((e) => e.id === 'item:sacred-yataghan')).toMatchObject({ light: 6, lightDim: 6 });
    const b113 = itemBag(['Sacred Yataghan'], 113)!;
    expect(b113.bag.ozellikler.find((f) => f.key === 'esya:sacred-yataghan/nur')?.ilkeller[0]).toMatchObject({ tur: 'alanKurtulma', sekil: 'yayilim', boyFt: 30 });
    expect(b113.resources['pk-esya-sacred-yataghan-nur-patlamasi']).toBe(1);
    expect(itemBag(['Sacred Yataghan'], 112)!.bag.ozellikler.some((f) => f.key.endsWith('/nur'))).toBe(false);
    // Yük karakter durumunda tutulur, uzun dinlenmede dolar (günde bir).
    expect(itemResources(sheet(['Sacred Yataghan'], ['Longsword']))['pk-esya-sacred-yataghan-nur-patlamasi']).toBe(1);
  });

  it('Bükrek Fang +1d6 asit; Bükrek Blade yalnız Huge ve büyüğüne +2d10 asit', () => {
    expect(has(extras(arena(['Bükrek Fang'], ['Dagger']), 'dagger'), 'Bükrek Fang', 'acid')).toBe(true);
    expect(has(extras(arena(['Bükrek Blade'], ['Greatsword'], { size: 'H' }), 'greatsword'), 'Bükrek Blade', 'acid')).toBe(true);
    expect(has(extras(arena(['Bükrek Blade'], ['Greatsword'], { size: 'L' }), 'greatsword'), 'Bükrek Blade', 'acid')).toBe(false);
  });
});
