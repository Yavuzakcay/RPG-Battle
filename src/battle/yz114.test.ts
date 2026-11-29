/**
 * Görev YZ-DUZELT (kural sürümü 114): bonus eylemin konsantrasyon çakışması, yuva seviyesi adayları ve maliyeti, iki YZ kipi
 * (tekil/grup), tekil yakın dövüşçünün kapanması, Kör Nokta Cübbesi +3 konsantrasyon. 113'te eski davranış. Kâğıtlar veriden
 * (`data/kagit-dusmanlar.json`; eşyayı taşıyan boss kâğıdı); 113 imza regresyonu `src/sim/yz114Regresyon.test.ts`.
 */
import { afterEach, describe, expect, it } from 'vitest';
import registry from '../../data/kagit-dusmanlar.json';
import katalog from '../../data/items-katalog.json';
import { combatantFromSheet, execute, startBattle, setDefaultRuleVersion } from './index';
import type { BattleState, Combatant, Command } from './index';
import { CURRENT_RULES } from './ruleVersion';
import { YZ114_VERSION } from './yz114Surum';
import { aiKip, slotCostFactor, upcastLevels } from './yz114';
import { chooseCommand, scoredCandidates } from './ai';
import { spells } from '../data';
import type { Offset } from '../rules/hex';
import type { CharacterSheet } from '../rules/stats';
import { GM, P1, mk } from './fixtures';

const K = (registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar;
const ITEMS = (katalog as unknown as { esyalar: Array<{ id: string; name: string }> }).esyalar;
const sheetWith = (itemId: string): CharacterSheet => {
  const name = ITEMS.find((i) => i.id === itemId)!.name;
  return Object.values(K).find((k) => k.sheet.itemNames.includes(name))!.sheet;
};
const CASTER = sheetWith('abandoned-phylactery-pendulum');
const BRUTE = sheetWith('mountain-crushers-chained-monolith');
const o = (col: number, row: number): Offset => ({ col, row });
const board = () => Array.from({ length: 11 }, () => '.'.repeat(21));
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

function bossOf(sheet: CharacterSheet, id: string, version: number): Combatant {
  setDefaultRuleVersion(version);
  return combatantFromSheet(sheet, { id, ownerId: '', side: 'enemies' });
}
function field(parts: Combatant[], positions: Record<string, Offset>, first: string, version: number): BattleState {
  setDefaultRuleVersion(version);
  const { state } = startBattle('y114', 'd-z-zemin', parts.map((c) => ({ ...c, initiativeBonus: 0 })), () => 0.5, { map: { id: 'kale' } });
  const combatants = { ...state.combatants };
  for (const [id, pos] of Object.entries(positions)) combatants[id] = { ...(combatants[id] as Combatant), pos };
  const map = { ...(state.map as NonNullable<BattleState['map']>), tiles: board(), objects: [], zones: [] };
  return { ...state, status: 'active', order: [first, ...Object.keys(combatants).filter((k) => k !== first)], turnIndex: 0, combatants, map, kuralSurumu: version };
}
const hero = (id: string, p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p1', hp: 160, maxHp: 160, ac: 18, level: 20, ...p });
/** Sıradaki savaşçının turunu yapay zekâyla oynatır (komutlar). */
function turn(s0: BattleState): { cmds: Command[]; state: BattleState } {
  let s = s0;
  const cmds: Command[] = [];
  const id = s.order[s.turnIndex] as string;
  for (let i = 0; i < 12; i++) {
    const cmd = chooseCommand(s);
    cmds.push(cmd);
    if (cmd.type === 'end_turn') break;
    const r = execute(s, cmd, s.combatants[id]?.side === 'party' ? P1 : GM, () => 0.5);
    if (!r.ok) break;
    s = r.state;
    if (s.order[s.turnIndex] !== id) break;
  }
  return { cmds, state: s };
}
const conc = (name: string) => !!spells.find((s) => s.name === name)?.concentration;
const party = () => [hero('A'), hero('B'), hero('C'), hero('D')];
const partyAt = { A: o(10, 4), B: o(11, 5), C: o(10, 6), D: o(12, 5) };

describe('YZ-DUZELT: kip ve yuva maliyeti', () => {
  it('tek başına boss tekil, parti grup; 113 ve altında kip yok', () => {
    const s = field([bossOf(CASTER, 'M', YZ114_VERSION), ...party()], { M: o(3, 5), ...partyAt }, 'M', YZ114_VERSION);
    expect(aiKip(s, s.combatants.M!)).toBe('tekil');
    expect(aiKip(s, s.combatants.A!)).toBe('grup');
    expect(aiKip({ ...s, kuralSurumu: 113 }, s.combatants.M!)).toBeNull();
  });
  it('yuva maliyeti kalan yuvayla azalır, tekilde daha ucuz; yukarı slot adayları en yüksek kalanlar', () => {
    const c = mk('X', { spellSlots: [4, 3, 3, 3, 2, 1, 1, 1, 1] });
    expect(slotCostFactor(c, 1, 'grup')).toBeLessThan(slotCostFactor(c, 9, 'grup'));
    expect(slotCostFactor(c, 9, 'tekil')).toBeLessThan(slotCostFactor(c, 9, 'grup'));
    expect(upcastLevels(c, 3)).toEqual([9, 8]);
    expect(upcastLevels(mk('Y', { spellSlots: [2, 0, 1, 0, 0, 0, 0, 0, 0] }), 1)).toEqual([3]);
  });
});

describe('YZ-DUZELT: büyücü boss (114)', () => {
  it('Hex konsantrasyonu daha iyi konsantrasyon büyüsünü eleyecekse atılmaz; konsantrasyon büyüsü seçilir; 113 eski sıra', () => {
    const s114 = field([bossOf(CASTER, 'M', YZ114_VERSION), ...party()], { M: o(3, 5), ...partyAt }, 'M', YZ114_VERSION);
    const t114 = turn(s114).cmds.filter((c) => c.type === 'cast_spell') as Array<Extract<Command, { type: 'cast_spell' }>>;
    expect(t114.some((c) => c.spellName === 'Hex')).toBe(false);
    expect(t114.some((c) => conc(c.spellName))).toBe(true);
    const s113 = field([bossOf(CASTER, 'M', 113), ...party()], { M: o(3, 5), ...partyAt }, 'M', 113);
    const t113 = turn(s113).cmds.filter((c) => c.type === 'cast_spell') as Array<Extract<Command, { type: 'cast_spell' }>>;
    expect(t113[0]?.spellName).toBe('Hex');
  });
  it('yukarı slot etkili büyüye yuva seviyesi adayları üretilir; kısa savaşta 5. ve üstü yuva harcanır', () => {
    let s = field([bossOf(CASTER, 'M', YZ114_VERSION), ...party()], { M: o(3, 5), ...partyAt }, 'M', YZ114_VERSION);
    const sc = scoredCandidates(s, s.combatants.M!).scored;
    expect(sc.some((c) => c.cmd.type === 'cast_spell' && (c.cmd.slotLevel ?? 0) > (spells.find((x) => x.name === (c.cmd as { spellName: string }).spellName)?.level ?? 9))).toBe(true);
    const slots0 = [...s.combatants.M!.spellSlots];
    for (let i = 0; i < 3; i++) s = turn({ ...s, turnIndex: s.order.indexOf('M'), combatants: { ...s.combatants, M: { ...s.combatants.M!, economy: { ...s.combatants.M!.economy, action: false, bonus: false } } } }).state;
    const spentHigh = slots0.slice(4).reduce((n, v, i) => n + v - (s.combatants.M!.spellSlots[i + 4] ?? 0), 0);
    expect(spentHigh).toBeGreaterThan(0);
  });
  it('Kör Nokta Cübbesi: 114 konsantrasyon kurtulmasına +3; 113 yok', () => {
    const at = (v: number) => field([bossOf(CASTER, 'M', v), hero('A')], { M: o(3, 5), A: o(9, 5) }, 'M', v).combatants.M!;
    expect(at(YZ114_VERSION).effects?.some((e) => e.concBonus === 3)).toBe(true);
    expect(at(113).effects?.some((e) => e.concBonus)).toBe(false);
  });
});

describe('YZ-DUZELT: tekil yakın dövüşçü kapanır (114)', () => {
  it('uzaktaki partiye yürüyüp yakın dövüşe girer; 113 uzaktan oynar', () => {
    const run = (v: number) => {
      const T = bossOf(BRUTE, 'T', v);
      const s = field([T, ...party()], { T: o(4, 5), ...partyAt }, 'T', v);
      return turn(s).cmds;
    };
    const c114 = run(YZ114_VERSION);
    const c113 = run(113);
    const firstHit = (cs: Command[]) => cs.find((c) => c.type === 'attack') as Extract<Command, { type: 'attack' }> | undefined;
    expect(c114.some((c) => c.type === 'move')).toBe(true);
    expect(firstHit(c114)?.option.ranged ?? false).toBe(false);
    // 113: yürümeden uzaktan oynar (fırlatma ya da Zincirli Mermi).
    expect(c113.some((c) => c.type === 'move')).toBe(false);
  });
});

describe('YZ-DUZELT: grup kipi odak ateşi (114)', () => {
  it('yaralı düşmana saldırı odak terimi alır; 113 almaz', () => {
    for (const v of [113, YZ114_VERSION]) {
      const sword = { label: 'Longsword', attackBonus: 9, damage: '1d8+5', damageType: 'slashing', ranged: false, spell: false, tag: 'sword' };
      const A = hero('A', { weaponOptions: [sword] });
      const B = hero('B');
      const F = mk('F', { side: 'enemies', hp: 10, maxHp: 60 });
      const s = field([A, B, F], { A: o(5, 5), B: o(4, 4), F: o(6, 5) }, 'A', v);
      const sc = scoredCandidates(s, s.combatants.A!).scored.find((c) => c.cmd.type === 'attack' && c.cmd.targetId === 'F');
      expect(!!sc?.parts.odak114, `sürüm ${v}`).toBe(v >= YZ114_VERSION);
    }
  });
});
