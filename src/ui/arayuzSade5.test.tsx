/**
 * Görev ARAYUZ-SADE-5 (yalnız savaş ekranı arayüzü): bağlam satırının başlatıcıları (tırman, yerinde zıpla, bırak…) Hareket/Eşya
 * alt menülerinde; boşta saklanma gözleri kendiliğinden çizilmez; altıgen bilgisinde ham zemin harfi yalnız `raw` ile, "Tuzak"
 * normal yazım; ≡ menüsünde tema tam etiketle. Gerçek kurulum (`createMapBattle`), sunucu çizimi (`Battle`).
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, describe, expect, it } from 'vitest';
import { Battle } from '../MapBattle';
import { createMapBattle, planParticipants } from '../app/setup';
import { demoCharacters } from '../screens/fixtures';
import { getMonster } from '../data';
import { dispatch, type Session } from './session';
import { contextStarters } from './contextActions';
import { placeOf } from './actionMenu';
import { terrainInfo } from './mapView';
import { ThemeButton } from './theme';
import { t } from '../i18n';

const g = globalThis as unknown as { window?: unknown };
const had = 'window' in g;
const old = g.window;
afterAll(() => { if (had) g.window = old; else delete g.window; });
function render(w: number, h: number, session: Session): string {
  g.window = { innerWidth: w, innerHeight: h, addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
  return renderToStaticMarkup(<Battle initial={session} onExit={() => undefined} />);
}
/** Dere Kenarı (çalılık: saklanma yeri bol), parti sırada ilk. */
function battle(): Session {
  const chars = demoCharacters();
  const plan = { party: chars.map((c) => ({ id: c.id, sheet: { ...c.sheet, baseScores: { ...c.sheet.baseScores, dex: 20 } } })), enemies: [{ monster: getMonster('goblin-warrior'), count: 1 }], mapId: 'orman', variantId: 'orman' } as never;
  let s = dispatch(createMapBattle(planParticipants(plan), plan, () => 0.5), { type: 'start_battle' }, () => 0.5);
  if (s.error) throw new Error(s.error);
  for (let i = 0; i < 6 && s.state.combatants[s.state.order[s.state.turnIndex]!]?.side !== 'party'; i++) {
    s = dispatch(s, { type: 'end_turn', actorId: s.state.order[s.state.turnIndex]! }, () => 0.5);
  }
  return s;
}
const actorOf = (s: Session) => s.state.combatants[s.state.order[s.state.turnIndex]!]!;
const rowOf = (html: string) => /<div class="economy economy-extra"[^>]*>(.*?)<\/div>/s.exec(html)?.[1] ?? '';

describe('ARAYUZ-SADE-5 savaş ekranı', () => {
  it('başlatıcılar menüde: dikey hareket Hareket, el/kitap/yerden al Eşya', () => {
    for (const k of ['vert-highJump', 'vert-climbStart', 'vert-flyUp', 'vert-burrow', 'vert-dive', 'vert-lev-x']) expect(placeOf(k).area, k).toBe('move');
    for (const k of ['held-drop', 'held-book-b', 'held-pick-x']) expect(placeOf(k).area, k).toBe('items');
  });
  it('bağlam satırında yerinde zıpla ve bırak yok; aynı komutlar contextStarters içinde', () => {
    const s = battle();
    const a = actorOf(s);
    expect(a.side).toBe('party');
    const keys = contextStarters(s.state, a).map((c) => c.key);
    expect(keys).toContain('vert-highJump');
    expect(keys).toContain('held-drop');
    const jump = contextStarters(s.state, a).find((c) => c.key === 'vert-highJump');
    expect(jump?.cmd).toEqual({ type: 'jump', actorId: a.id, to: a.pos });
    expect(jump?.tip).toMatch(/dikey erişim/);
    for (const [w, h] of [[1280, 800], [390, 844]] as const) {
      const row = rowOf(render(w, h, s));
      expect(row, `${w}×${h}`).not.toContain(t().battle.sade5.highJump);
      expect(row, `${w}×${h}`).not.toMatch(/ bırak</);
    }
  });
  it('boşta saklanma gözü çizilmez (masaüstü ve telefon dikey)', () => {
    const s = battle();
    for (const [w, h] of [[1280, 800], [390, 844]] as const) expect(render(w, h, s), `${w}×${h}`).not.toContain('hide-zone');
  });
  it('altıgen bilgisi: ham harf yalnız raw ile; Tuzak normal yazım; tema tam etiket', () => {
    const s = battle();
    const hex = actorOf(s).pos!;
    expect(terrainInfo(s.state, hex, undefined, { raw: false })).not.toMatch(/"."/);
    expect(terrainInfo(s.state, hex)).toMatch(/"."/);
    expect(t().view.trap).toBe('Tuzak');
    expect(renderToStaticMarkup(<ThemeButton full />)).toContain(t().common.theme.auto);
  });
});
