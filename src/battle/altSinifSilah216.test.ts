/** Görev ALT-SINIF-ESYA: yeni silah ailelerinin savaştaki hâli (cellat baltası, zıpkın tabancası, yatağan, gezgin değneği, Uçan Kılıç, katana) ve Katlanır Kalkan. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import monk from '../../icerik/ek-monk.json';
import wizard from '../../icerik/ek-wizard.json';
import { applyPackSubclasses } from '../content/paket';
import { validatePack } from '../content/schema';
import { execute } from './commands';
import { combatantFromSheet, startBattle } from './create';
import { P1, mk } from './fixtures';
import { applyEvents } from './reduce';
import { blankCharacter, suggestedScores } from '../rules/builder';
import type { CharacterSheet } from '../rules/stats';
import { classData, items } from '../data';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';

const ilk = classData.subclasses;
/** Yalnız iki alt sınıf: yetkinlikleri, İkinci Vuruş ve Galibiyet Ezgisi pakette. */
beforeAll(() => {
  const alt = [monk, wizard].flatMap((p) => { const r = validatePack(p, { taken: [], packs: [] }); if (!r.ok) throw new Error(JSON.stringify(r.errors)); return r.pack.subclasses; }).filter((x) => ['keskinlik-disiplini', 'kilic-sarkisi-ogretisi'].includes(x.id));
  classData.subclasses = [...ilk, ...alt];
  applyPackSubclasses(alt);
});
afterAll(() => { classData.subclasses = ilk; applyPackSubclasses([]); });
const nm = (id: string) => items.find((i) => i.id === id)!.name;
const kagit = (classId: string, p: Partial<CharacterSheet>): CharacterSheet => ({ ...blankCharacter('k').sheet, name: 'Deneme', classId, level: 5, armorName: 'Zırhsız', baseScores: suggestedScores(classId), weapons: [], ...p });
/** A hedefin yanında, dostu C hedefin öbür yanında. */
function sahne(s: CharacterSheet, uzak = 1): BattleState {
  const s0 = startBattle('s216', 'd', [combatantFromSheet(s, { id: 'A', ownerId: 'p1' }), mk('C', { hp: 40, maxHp: 40 }), mk('T', { side: 'enemies', hp: 400, maxHp: 400, ac: 5 })], () => 0.5, { map: { id: 'col' } } as never).state;
  const yer = { A: { col: 3, row: 3 }, T: { col: 3 + uzak, row: 3 }, C: { col: 4 + uzak, row: 3 } } as Record<string, { col: number; row: number }>;
  return { ...s0, status: 'active', turnIndex: s0.order.indexOf('A'), combatants: Object.fromEntries(Object.entries(s0.combatants).map(([id, c]) => [id, { ...(c as Combatant), pos: yer[id] }])) } as BattleState;
}
const secenek = (s: BattleState, esya: string): AttackOption[] => (s.combatants.A as Combatant).weaponOptions.filter((o) => o.weaponId?.endsWith(`#${esya}`));
function vur(s: BattleState, option: AttackOption): { s: BattleState; olay: BattleEvent[]; hata?: string } {
  const r = execute(s, { type: 'attack', actorId: 'A', targetId: 'T', option }, P1, () => 0.6);
  return r.ok ? { s: applyEvents(s, r.events), olay: r.events } : { s, olay: [], hata: r.error };
}

describe('yeni silah aileleri', () => {
  it('cellat baltası: kesici, DEX ile vurur, Sneak Attack zarı eklenir; günlükte ve seçenekte Rapier yok', () => {
    const s = sahne(kagit('rogue', { itemNames: [nm('headsman-axe-l2')] })), [o] = secenek(s, 'headsman-axe-l2');
    expect([o!.damageType, o!.finesse, o!.label]).toEqual(['slashing', true, nm('headsman-axe-l2')]);
    const r = vur(s, o!), a = r.olay.find((e) => e.type === 'attack_resolved')!;
    expect(r.s.combatants.A?.sneakTurn).toBe(`${s.round}:${s.turnIndex}`);
    expect(JSON.stringify(a)).toMatch(/sneak/i);
    expect(JSON.stringify(r.olay)).not.toContain('Rapier');
  });
  it('zıpkın tabancası: 30/90 ft, 1d8 delici, aynı turda ve sonraki turda yeniden atılır', () => {
    let s = sahne(kagit('ranger', { itemNames: [nm('harpoon-gun-l2')], armorName: 'Leather Armor' }), 5);
    const o = secenek(s, 'harpoon-gun-l2').find((x) => x.range)!;
    expect([o.damage.slice(0, 3), o.damageType, o.range]).toEqual(['1d8', 'piercing', [30, 90]]);
    const taze = (s.combatants.A as Combatant).economy;
    for (const tur of [0, 1]) {
      for (let i = 0; i < 2; i++) { const r = vur(s, secenek(s, 'harpoon-gun-l2').find((x) => x.range)!); expect(r.hata, `${tur} ${i}`).toBeUndefined(); s = r.s; }
      s = { ...s, round: s.round + 1, combatants: { ...s.combatants, A: { ...(s.combatants.A as Combatant), economy: taze } } };
    }
    expect((s.map?.objects ?? []).length).toBe(0);
  });
  it('yatağan STR ve DEX\'in yükseğiyle; gezgin değneği Monk silahı: DEX ve Martial Arts zarı', () => {
    const y = (str: number, dex: number) => secenek(sahne(kagit('fighter', { itemNames: [nm('war-yataghan-l2')], baseScores: { str, dex, con: 12, int: 10, wis: 10, cha: 10 } })), 'war-yataghan-l2')[0]!.attackBonus;
    expect(y(10, 16)).toBe(y(16, 10));
    const m = sahne(kagit('monk', { level: 17, itemNames: [nm('wayfarer-staff-l6')], baseScores: { str: 8, dex: 16, con: 12, int: 10, wis: 14, cha: 10 } })), o = secenek(m, 'wayfarer-staff-l6')[0]!;
    expect([!!o.martialArts, o.damage]).toEqual([true, '1d12+5']);
  });
  it('Uçan Kılıç: asayla birlikte kuşanılı; yanında ve 60 ft\'te INT ile 1d8 kesici, eline döner; İkinci Vuruş ve Galibiyet Ezgisi işler', () => {
    const w = (uzak: number) => sahne(kagit('wizard', { level: 14, subclassId: 'kilic-sarkisi-ogretisi', itemNames: [nm('arcane-staff-l4'), nm('flying-sword-l6')], baseScores: { str: 8, dex: 14, con: 14, int: 16, wis: 10, cha: 10 } }), uzak);
    for (const [uzak, menzilli] of [[1, false], [12, true]] as const) {
      let s = w(uzak);
      expect(secenek(s, 'arcane-staff-l4').length, 'asa da elde').toBe(2);
      const sec = () => secenek(s, 'flying-sword-l6').find((x) => x.ranged === menzilli)!;
      const o = sec(), asa = secenek(s, 'arcane-staff-l4').find((x) => x.ranged === menzilli)!;
      expect([o.damage, o.damageType, o.range ?? null, o.attackBonus]).toEqual(['1d8+5', 'slashing', menzilli ? [60, 120] : null, 5 + 3 + 2]);
      expect([asa.damageType, asa.attackBonus]).toEqual(['force', o.attackBonus - 1]);
      const vurus: string[] = [];
      for (let i = 0; i < 2; i++) { const r = vur(s, sec()); expect(r.hata, `${uzak} ${i}`).toBeUndefined(); s = r.s; vurus.push(JSON.stringify(r.olay)); }
      expect(vur(s, sec()).hata, 'üçüncü saldırı yok').toBeDefined();
      expect(vurus[0]).toMatch(/Galibiyet Ezgisi/);
      expect((s.map?.objects ?? []).length).toBe(0);
    }
  });
  it('Katana: Keskinlik\'te Monk silahı, DEX ve Martial Arts zarı (iki elle de); Fighter STR ve DEX\'in yükseğiyle', () => {
    const m = (level: number, dex = 16) => secenek(sahne(kagit('monk', { level, subclassId: 'keskinlik-disiplini', itemNames: [nm('katana-l2')], baseScores: { str: 8, dex, con: 12, int: 10, wis: 14, cha: 10 } })), 'katana-l2');
    for (const [L, zar, isabet] of [[3, '1d10', 6], [11, '1d10', 8], [17, '1d12', 10]] as const) expect(m(L).map((o) => [!!o.martialArts, o.damage, o.attackBonus]), String(L)).toEqual([[true, `${zar}+4`, isabet]]);
    const f = (str: number, dex: number) => secenek(sahne(kagit('fighter', { itemNames: [nm('katana-l2')], baseScores: { str, dex, con: 12, int: 10, wis: 10, cha: 10 } })), 'katana-l2')[0]!.attackBonus;
    expect(f(10, 16)).toBe(f(16, 10));
  });
  it('Katlanır Kalkan: AC eki savaşta, kalkan sayılmaz', () => {
    const c = (itemNames: string[], ek: Partial<CharacterSheet> = {}) => combatantFromSheet(kagit('monk', { itemNames, ...ek }), { id: 'A', ownerId: 'p1' });
    expect([4, 5, 7].map((n) => c([nm(`folding-buckler-l${n}`)]).ac - c([]).ac)).toEqual([0, 1, 2]);
    expect(c([nm('folding-buckler-l5')]).weaponOptions).toEqual(c([]).weaponOptions);
  });
});
