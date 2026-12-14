/**
 * Görev V2-HARITA-MEKANIK: uyuyan ejderha v2 (3 ft) haritada. "Yanına girdi" gövdeden ölçülür ve yapay zekâ partisi uyandıran
 * büyüyü seçmez; 144 ve altı savaş (v1, 5 ft) eskisi gibi çapadan ölçer.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mk } from './fixtures';
import { startBattle } from './create';
import { chooseCommand } from './ai';
import { execute } from './commands';
import { contextFor } from '../ui/session';
import { dragonWakeAfter } from './dragon';
import { gap } from './body';
import { distance, type Offset } from '../rules/hex';
import { setVarsayilanIzgara } from '../map/maps';
import type { BattleState, Combatant, Command } from './types';

beforeAll(() => setVarsayilanIzgara(2));
afterAll(() => setVarsayilanIzgara(1));
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;

function kur(v: number): { s: BattleState; d: Combatant } {
  const st = startBattle('ejder', 'volkan', [mk('A', { ownerId: 'p1', hp: 40, maxHp: 40 }), mk('D', { side: 'enemies', size: 'L', hp: 178, maxHp: 178 }), mk('B', { side: 'enemies', hp: 40, maxHp: 40 })],
    () => 0.5, { map: { id: 'volkan', variantId: 'uyuyan-ejderha' }, kuralSurumu: v }).state;
  const at: Offset = v >= 145 ? { col: 17, row: 7 } : { col: 7, row: 2 };
  const d = { ...C(st, 'D'), pos: at, asleep: true };
  return { d, s: { ...st, status: 'active', order: ['A', 'B', 'D'], turnIndex: 0, map: { ...st.map!, dragon: { id: 'D', mode: 'never', chancePct: 0 } }, combatants: { ...st.combatants, D: d } } as BattleState };
}
/** A'yı `pos`'a getirince uyanır mı (komut olaysız: yalnız konum denetimi). */
const uyanir = (s: BattleState, pos: Offset): boolean => {
  const once = { ...s, combatants: { ...s.combatants, A: { ...C(s, 'A'), pos: { col: 1, row: 8 } } } } as BattleState;
  const sonra = { ...once, combatants: { ...once.combatants, A: { ...C(once, 'A'), pos } } } as BattleState;
  return dragonWakeAfter(once, sonra, [], { type: 'end_turn', actorId: 'A' } as Command) !== null;
};
const hepsi = (s: BattleState): Offset[] => s.map!.tiles.flatMap((r, row) => [...r].map((_, col) => ({ col, row })));

describe('uyuyan ejderha: v2 gövde, v1 çapa', () => {
  it('v2 (145+): gövdeye bitişen uyandırır, bir altıgen boşluk bırakan uyandırmaz', () => {
    const { s, d } = kur(145);
    expect([s.map?.izgara, s.hexFeet]).toEqual([2, 3]);
    for (const h of hepsi(s)) {
      const u = gap(s, { ...C(s, 'A'), pos: h }, d);
      if (u >= 1) expect(uyanir(s, h), `${h.col},${h.row} uzaklık ${u}`).toBe(u === 1);
    }
  });
  it('v1 (144): yalnız çapaya bitişik altıgen; harita işareti yok', () => {
    const { s, d } = kur(144);
    expect([s.map?.izgara, s.hexFeet]).toEqual([undefined, undefined]);
    for (const h of hepsi(s)) expect(uyanir(s, h), `${h.col},${h.row}`).toBe(distance(h, d.pos!) === 1);
  });
  it('v2: yapay zekâ partisi ejderhayı da kapsayacak Shatter yerine uyandırmayan hamle seçer', () => {
    const { s } = kur(145);
    const caster = { ...C(s, 'A'), pos: { col: 6, row: 8 }, spellNames: ['Shatter'], spellSlots: [0, 2], spellSaveDc: 15, spellMod: 4, spellAttack: 7 };
    const durum = { ...s, combatants: { ...s.combatants, A: caster, B: { ...C(s, 'B'), pos: { col: 14, row: 8 } } } } as BattleState;
    const cmd = chooseCommand(durum);
    const r = execute(durum, cmd, contextFor(durum, 'A'), () => 0.5);
    if (!r.ok) throw new Error(r.error);
    expect(r.events.some((e) => e.type === 'dragon_woke')).toBe(false);
  });
});
