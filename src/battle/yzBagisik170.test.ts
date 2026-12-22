/**
 * Kural sürümü 170 (YZ-BAGISIKLIK, `yzBagisikSurum.ts`): yapay zekâ (1) hedefin bağışık olduğu, 0 hasar verecek ve başka etkisi olmayan
 * saldırıyı aday saymaz; (2) aynı turda bıraktığı altıgene dönmez. 169 ve altı eski davranış.
 */
import { afterEach, describe, expect, it } from 'vitest';
import type { Offset } from '../rules/hex';
import { chooseCommand, scoredCandidates } from './ai';
import { bosSaldiri, geriDonus, silahaBagisik } from './ai/bagisik170';
import { getMonster } from '../data';
import { combatantFromMonster, setDefaultRuleVersion } from './create';
import { GM, P1, mk } from './fixtures';
import { execute, startBattle } from './index';
import { applyEvents } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import type { AttackOption, BattleState, Combatant, CombatantAttack, Command } from './types';
import { YZ_BAGISIK_VERSION, yzBagisikOn } from './yzBagisikSurum';

const V = YZ_BAGISIK_VERSION;
const H = (col: number, row = 3): Offset => ({ col, row });
const opt = (label: string, p: Partial<AttackOption> = {}): AttackOption => ({ label, attackBonus: 8, damage: '1d8+4', damageType: 'slashing', ranged: false, spell: false, tag: label.toLowerCase(), weaponId: label.toLowerCase(), ability: 'str', ...p });
const kilic = opt('Longsword', { enchant: 1 });
const duz = opt('Handaxe');
const cirit = opt('Javelin', { damage: '1d6+4', damageType: 'piercing', ranged: true, range: [30, 120] });
const pence = (p: Partial<CombatantAttack> = {}): CombatantAttack => ({ name: 'Claw', bonus: 8, damageDice: '2d6+4', damageType: 'slashing', repeat: 1, ...p }) as CombatantAttack;

function field(ver: number, parts: Combatant[], pos: Record<string, Offset>, turn = 'A'): BattleState {
  const s = startBattle('yz170', 'l-kavurucu-s-cak', parts, () => 0.5, { kuralSurumu: ver, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } } } as never).state;
  const combatants = { ...s.combatants };
  for (const [id, p] of Object.entries(pos)) combatants[id] = { ...(combatants[id] as Combatant), pos: p };
  const order = parts.map((c) => c.id);
  return { ...s, status: 'active', order, turnIndex: order.indexOf(turn), combatants, map: { ...(s.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)), objects: [], zones: [] } };
}
const A = (weapons: AttackOption[], p: Partial<Combatant> = {}) => mk('A', { ownerId: 'p1', hp: 60, maxHp: 60, ac: 16, speed: 30, weaponOptions: weapons, ...p });
const B = (p: Partial<Combatant> = {}) => mk('B', { side: 'enemies', ownerId: '', hp: 80, maxHp: 80, ac: 12, buyusuzSilah: 'bagisik', ...p });
const ctx = (s: BattleState, id: string) => (s.combatants[id]!.side === 'enemies' ? GM : P1);
/** Sıradakinin turunu yapay zekâyla oynatır. */
function tur(s0: BattleState): { cmds: Command[]; s: BattleState } {
  let s = s0;
  const id = s.order[s.turnIndex]!;
  const cmds: Command[] = [];
  for (let i = 0; i < 12; i++) {
    const cmd = chooseCommand(s);
    if (cmd.type === 'end_turn') break;
    const r = execute(s, cmd, ctx(s, id), () => 0.5);
    if (!r.ok) throw new Error(`${JSON.stringify(cmd)}: ${r.error}`);
    cmds.push(cmd); s = r.state;
  }
  return { cmds, s };
}
const atislar = (cmds: Command[]) => cmds.filter((c): c is Extract<Command, { type: 'attack' }> => c.type === 'attack').map((c) => c.option.label);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('bağışık hedefe boş saldırı', () => {
  it('sürüm kapısı', () => {
    expect(V).toBe(170);
    expect(yzBagisikOn({ kuralSurumu: 170 })).toBe(true);
    expect(yzBagisikOn({ kuralSurumu: 169 })).toBe(false);
  });

  it('büyüsüz cirit atılmaz, büyülü kılıçla yaklaşılır; 169\'da cirit atılır', () => {
    const kur = (v: number) => field(v, [A([kilic, cirit]), B()], { A: H(1), B: H(12) });
    const yeni = tur(kur(V));
    expect(atislar(yeni.cmds)).not.toContain('Javelin');
    expect(yeni.cmds.some((c) => c.type === 'move')).toBe(true);
    expect(yeni.s.combatants.A!.pos!.col).toBeGreaterThan(1);
    expect(atislar(tur(kur(V - 1)).cmds)).toContain('Javelin');
  });

  it('bitişikte büyülü silah seçilir; bağışık olmayan hedefe cirit yine aday', () => {
    expect(new Set(atislar(tur(field(V, [A([duz, kilic]), B()], { A: H(5), B: H(6) })).cmds))).toEqual(new Set(['Longsword']));
    expect(atislar(tur(field(V, [A([kilic, cirit]), B({ buyusuzSilah: undefined })], { A: H(1), B: H(14) })).cmds)).toContain('Javelin');
  });

  it('kural geneldir: hasar türü bağışıklığı da (savunma alanı olmadan), canavar tarafında da', () => {
    const s = field(V, [A([duz]), B({ buyusuzSilah: undefined, immunities: ['slashing'] })], { A: H(5), B: H(6) });
    expect(atislar(tur(s).cmds)).toEqual([]);
    expect(scoredCandidates(s, s.combatants.A!).scored.some((x) => x.cmd.type === 'attack')).toBe(false);
    // Ek etkisi olmayan canavar vuruşu; hedef türüne bağışık.
    const dev = (v: number): Combatant => ({ ...combatantFromMonster(getMonster('ogre'), { id: 'B', kuralSurumu: v }), side: 'enemies' as const, attacks: [pence({ damageType: 'piercing' })] });
    const dusman = (v: number) => field(v, [A([duz], { immunities: ['piercing'] }), dev(v)], { A: H(5), B: H(6) }, 'B');
    const vurur = (v: number) => { const s1 = dusman(v); return scoredCandidates(s1, s1.combatants.B!).scored.some((x) => x.cmd.type === 'monster_attack'); };
    expect(vurur(V)).toBe(false);
    expect(tur(dusman(V)).cmds.some((c) => c.type === 'monster_attack')).toBe(false);
    expect(vurur(V - 1)).toBe(true);
  });

  it('ek hasarı işleyen ya da etki bırakan saldırı boş değildir; işareti ayrı komutla kullanılan isabet de', () => {
    const dene = (a: Combatant, b: Combatant, cmd: Command) => {
      const s = field(V, [a, b], { A: H(5), B: H(6) }, (cmd as { actorId: string }).actorId);
      const r = execute(s, cmd, ctx(s, (cmd as { actorId: string }).actorId), () => 0.5);
      if (!r.ok) throw new Error(r.error);
      return bosSaldiri(s, s.combatants[(cmd as { actorId: string }).actorId]!, cmd, r.events);
    };
    const vur: Command = { type: 'attack', actorId: 'A', targetId: 'B', option: duz };
    expect(dene(A([duz]), B(), vur)).toBe(true);
    expect(dene(A([kilic]), B(), { ...vur, option: kilic } as Command)).toBe(false);
    expect(dene(A([duz]), B({ buyusuzSilah: 'direnc' }), vur)).toBe(false);
    // Ana hasara bağışık ama alevli ek hasar işler.
    const kesik = B({ buyusuzSilah: undefined, immunities: ['slashing'] });
    expect(dene(A([duz]), kesik, vur)).toBe(true);
    expect(dene(A([duz], { itemHits: [{ label: 'Alev', dice: '2d6', type: 'fire' }] }), kesik, vur)).toBe(false);
    // Topple ustalığı yere düşürebilir.
    expect(dene(A([duz]), B(), { ...vur, option: { ...duz, mastery: 'topple' } } as Command)).toBe(false);
    // Smite bilen ve slotu olan için isabet değerlidir; slotu yoksa değil.
    expect(dene(A([duz], { spellNames: ['Divine Smite'], spellSlots: [2] }), B(), vur)).toBe(false);
    expect(dene(A([duz], { spellNames: ['Divine Smite'], spellSlots: [0] }), B(), vur)).toBe(true);
  });

  it('ön soru (silahaBagisik) büyülü silahı ve bağışık olmayanı ayırır', () => {
    const s = field(V, [A([kilic, cirit]), B()], { A: H(1), B: H(12) });
    const [a, b] = [s.combatants.A!, s.combatants.B!];
    expect(silahaBagisik(s, a, b, cirit)).toBe(true);
    expect(silahaBagisik(s, a, b, kilic)).toBe(false);
  });
});

describe('aynı turda bırakılan altıgene dönülmez', () => {
  const yuru = (s: BattleState, to: Offset, id = 'A') => { const r = execute(s, { type: 'move', actorId: id, to }, ctx(s, id), () => 0.5); if (!r.ok) throw new Error(r.error); return r; };
  it('iz: bırakılan yer yazılır, tur sonunda silinir; 169\'da yok; replay aynı', () => {
    const s0 = field(V, [A([kilic]), B()], { A: H(1), B: H(12) });
    const r1 = yuru(s0, H(3));
    expect(r1.state.combatants.A!.turIzi).toEqual([{ ...H(1), ft: 0 }]);
    const r2 = yuru(r1.state, H(4));
    expect(r2.state.combatants.A!.turIzi).toEqual([{ ...H(1), ft: 0 }, { ...H(3), ft: 0 }]);
    expect(applyEvents(s0, [...r1.events, ...r2.events])).toEqual(r2.state);
    const son = execute(r2.state, { type: 'end_turn', actorId: 'A' }, P1, () => 0.5);
    if (!son.ok) throw new Error(son.error);
    expect('turIzi' in son.state.combatants.A!).toBe(false);
    expect('turIzi' in yuru(field(V - 1, [A([kilic]), B()], { A: H(1), B: H(12) }), H(3)).state.combatants.A!).toBe(false);
  });

  it('geriDonus: aynı yer ve irtifa; oyuncu komutu serbest (yalnız yapay zekâ)', () => {
    const s = yuru(field(V, [A([kilic]), B()], { A: H(1), B: H(12) }), H(3)).state;
    const a = s.combatants.A!;
    expect(geriDonus(a, { type: 'move', actorId: 'A', to: H(1) })).toBe(true);
    expect(geriDonus(a, { type: 'jump', actorId: 'A', to: H(1) })).toBe(true);
    expect(geriDonus(a, { type: 'move', actorId: 'A', to: H(1), toFt: 10 })).toBe(false);
    expect(geriDonus(a, { type: 'move', actorId: 'A', to: H(2) })).toBe(false);
    expect(execute(s, { type: 'move', actorId: 'A', to: H(1) }, P1, () => 0.5).ok).toBe(true);
  });
});
