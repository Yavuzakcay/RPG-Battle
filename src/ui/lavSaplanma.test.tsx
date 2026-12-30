/**
 * Görev BIYOM-BINEK (lav kuralı), yalnız arayüz: itme önizleme kartı lavın hangi sonucu vereceğini yazar (gerçek kurulum).
 * Çık ve Çek düğmeleri lav haritasında gerçek tarayıcıda denetlenir (`scripts/binek-e2e.mjs --bolum biyom`).
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { createMapBattle, planParticipants } from '../app/setup';
import { DEFAULT_SETTINGS, emptyStore } from '../app/discovery';
import { demoCharacters } from '../screens/fixtures';
import { getMonster } from '../data';
import type { Offset } from '../rules/hex';
import type { BattleState, Combatant, Command, CommandContext } from '../battle/types';
import { movePreview } from './preview/movePreview';
import PreviewCard from './preview/PreviewCard';
import { contextFor, dispatch, type Session } from './session';

const o = (col: number, row = 3): Offset => ({ col, row });

/** İki kişilik parti ve bir düşman lav haritasında; zemin: 5–10. sütunlar lav (6–9 kıyısız). */
function sahne(yer: { a: Offset; b: Offset; e: Offset }): { s: Session; a: string; b: string; e: string } {
  const party = demoCharacters().slice(0, 2).map((c, i) => ({ id: c.id, sheet: { ...c.sheet, baseScores: { str: 14, dex: i ? 8 : 20, con: 14, int: 10, wis: 15, cha: 8 } } }));
  const plan = { party, enemies: [{ monster: getMonster('goblin-warrior'), count: 1 }], mapId: 'volkan' } as never;
  const s = dispatch(createMapBattle(planParticipants(plan), plan, () => 0.5), { type: 'start_battle' }, () => 0.5);
  if (s.error) throw new Error(s.error);
  const a = s.state.order[s.state.turnIndex]!;
  const b = Object.values(s.state.combatants).find((c) => c.side === 'party' && c.id !== a)!.id, e = Object.values(s.state.combatants).find((c) => c.side === 'enemies')!.id;
  const kisi = (id: string, pos: Offset): Combatant => ({ ...s.state.combatants[id] as Combatant, pos });
  const map = s.state.map!;
  const state = { ...s.state, hexFeet: undefined, map: { ...map, objects: [], tiles: Array.from({ length: 7 }, () => '.....~~~~~~....') },
    combatants: { ...s.state.combatants, [a]: kisi(a, yer.a), [b]: kisi(b, yer.b), [e]: kisi(e, yer.e) } } as BattleState;
  return { s: { ...s, state }, a, b, e };
}
/** Kartın sunucu çizimi. */
const kart = (s: Session, cmd: Command, ctx: CommandContext): string =>
  renderToStaticMarkup(<PreviewCard state={s.state} cmd={cmd} ctx={ctx} disc={emptyStore()} settings={DEFAULT_SETTINGS} />);

describe('itme önizleme kartı', () => {
  it.each([[4, 'Kıyılı lav! 10d10 ateş, kıyıya çıkar'], [5, 'Kıyısız lav! Düşerse ölür'], [11, undefined]] as const)('düşman %i. sütunda', (x, not) => {
    const { s, a, e } = sahne({ a: o(x - 1), b: o(0), e: o(x) });
    const cmd: Command = { type: 'shove', actorId: a, targetId: e, effect: 'push' }, ctx = contextFor(s.state, a);
    const mp = movePreview(s.state, cmd, ctx, emptyStore(), DEFAULT_SETTINGS);
    expect(mp.ok).toBe(true);
    expect(mp.lines.find((l) => l.id === e)?.lav).toBe(not);
    const html = kart(s, cmd, ctx);
    if (not) expect(html).toContain(not); else expect(html).not.toMatch(/lav/i);
  });
});
