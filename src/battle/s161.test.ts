/**
 * Kural sürümü 161 (BATIK-KILIT-161, `s161Surum.ts`): (1) kaçan yüzücü art arda iki turu batık bitirdiyse çıkar ve o tur
 * yeniden dalmaz; (2) SRD "with Advantage if the target doesn't have all its Hit Points". 160 ve altı eski davranış.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mk } from './fixtures';
import { combatantFromMonster, execute, startBattle } from './index';
import { chooseCommand } from './ai';
import { setDefaultRuleVersion } from './create';
import { CURRENT_RULES } from './ruleVersion';
import { S161_VERSION } from './s161Surum';
import { traitSources } from './classTraits';
import { getMonster } from '../data';
import type { Offset } from '../rules/hex';
import type { AttackOption, BattleState, Combatant } from './types';

const V = S161_VERSION;
const H = (col: number, row = 3): Offset => ({ col, row });
const GM = { playerId: 'gm', isGm: true };
const bow: AttackOption = { label: 'Longbow', attackBonus: 6, damage: '1d8+3', damageType: 'piercing', ranged: true, spell: false, range: [150, 600], tag: 'longbow' };
const A = (p: Partial<Combatant> = {}) => mk('A', { ownerId: 'p1', speed: 30, weaponOptions: [bow], hp: 30, maxHp: 30, ac: 5, ...p });
const yaratik = (id: string, ver: number, p: Partial<Combatant> = {}) => ({ ...combatantFromMonster(getMonster(id), { id: 'S', kuralSurumu: ver }), side: 'enemies' as const, ...p });
const lake = () => Array.from({ length: 7 }, () => Array.from({ length: 15 }, (_, c) => (c >= 7 ? 'w' : '.')).join(''));

function field(ver: number, parts: Combatant[], pos: Record<string, [Offset, number?]>, turn = 'S', tiles = lake()): BattleState {
  const s = startBattle('s161', 'l-kavurucu-s-cak', parts, () => 0.5, { kuralSurumu: ver, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } } } as never).state;
  const combatants = { ...s.combatants };
  for (const [id, [p, alt]] of Object.entries(pos)) combatants[id] = { ...(combatants[id] as Combatant), pos: p, ...(alt ? { altitudeFt: alt } : {}) };
  const order = parts.map((c) => c.id);
  return { ...s, status: 'active', order, turnIndex: order.indexOf(turn), combatants, map: { ...(s.map as NonNullable<BattleState['map']>), tiles, objects: [] } };
}
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('batık yüzücü kilitlenmesi (yalnız yapay zekâ)', () => {
  const up = { type: 'vertical_move', actorId: 'S', toFt: 0 };
  const dive = { type: 'vertical_move', actorId: 'S', toFt: -5 };
  const yarali = (ver: number, alt?: number, batikTur?: number) => field(ver, [A(), yaratik('reef-shark', ver, { hp: 8, maxHp: 30, ...(batikTur ? { batikTur } : {}) })], { A: [H(2)], S: [H(12), alt] });
  const bitir = (s: BattleState) => { const r = execute(s, { type: 'end_turn', actorId: 'S' }, GM, () => 0.5); if (!r.ok) throw new Error(r.error); return r.state.combatants.S!; };

  it('sayaç: batık biten tur +1, yüzeyde biten sıfırlar; 160 savaşında yok', () => {
    expect(bitir(yarali(V, -5)).batikTur).toBe(1);
    expect(bitir(yarali(V, -5, 1)).batikTur).toBe(2);
    expect('batikTur' in bitir(yarali(V, 0, 2))).toBe(false);
    expect('batikTur' in bitir(yarali(V - 1, -5))).toBe(false);
  });

  it('161: art arda iki batık turdan sonra çıkar ve o tur yeniden dalmaz; önce ve 160ta batık kalır', () => {
    expect(chooseCommand(yarali(V, -5, 2))).toMatchObject(up);
    expect(chooseCommand(yarali(V, -5, 1))).not.toMatchObject(up);
    expect(chooseCommand(yarali(V - 1, -5, 2))).not.toMatchObject(up);
    let s = yarali(V, -5, 2);
    for (let k = 0; k < 10; k++) {
      const cmd = chooseCommand(s);
      if (cmd.type === 'end_turn') break;
      expect(cmd).not.toEqual(dive);
      const r = execute(s, cmd, GM, () => 0.5);
      if (!r.ok) throw new Error(r.error);
      s = r.state;
    }
    expect(s.combatants.S!.altitudeFt ?? 0).toBe(0);
  });

  it('yaralı yüzücü turun başında yine kaçmak için dalar (160 ve 161)', () => {
    expect(chooseCommand(yarali(V))).toEqual(dive);
    expect(chooseCommand(yarali(V - 1))).toEqual(dive);
  });
});

describe('canı tam olmayana avantajlı', () => {
  const yer = Array.from({ length: 7 }, () => '.'.repeat(15));
  const mod = (id: string, ad: string, hp: number, ver: number) => {
    const s = field(ver, [A({ hp }), yaratik(id, ver)], { A: [H(4)], S: [H(5)] }, 'S', yer);
    const r = execute(s, { type: 'monster_attack', actorId: 'S', targetId: 'A', attackIndex: s.combatants.S!.attacks.findIndex((a) => a.name === ad) }, GM, () => 0.5);
    if (!r.ok) throw new Error(r.error);
    return (r.events.find((e) => e.type === 'attack_resolved') as { mode: string }).mode;
  };
  it.each([['piranha', 'Bite'], ['hunter-shark', 'Bite'], ['giant-shark', 'Bite'], ['swarm-of-piranhas', 'Bites'], ['lanternfin', 'Bite (Anglerfish)']])('%s %s: yaralı hedefe avantajlı, tam canlıya değil; 160 hiç', (id, ad) => {
    expect([mod(id, ad, 29, V), mod(id, ad, 30, V), mod(id, ad, 29, V - 1)]).toEqual(['advantage', 'normal', 'normal']);
  });
  it('Fener Yunusu: yalnız fener balığı ısırığı (Wild Shape etiketiyle de), yunus ısırığı normal', () => {
    expect(mod('lanternfin', 'Bite (Dolphin)', 29, V)).toBe('normal');
    const s = field(V, [A({ hp: 29 }), yaratik('lanternfin', V)], { A: [H(4)], S: [H(5)] }, 'S', yer);
    const n = (attack?: string) => traitSources(s, s.combatants.S!, s.combatants.A!, { attack }).length;
    expect([n('Bite (Anglerfish) (Lanternfin)'), n('Bite (Dolphin) (Lanternfin)'), n()]).toEqual([1, 0, 0]);
  });
});
