/**
 * TUTSAK-UYKU (yalnız görünüm): uyuyan jeton veriden (`Monster.avatarUyku` ← `boss-gorsel.json` `uyku`); uyurken uyku görseli,
 * uyanınca uyanık jeton. Kare olmayan uyku görseli kırpılmaz, gövde uzunluğu uyanıkla eşit, yön kuralı aynı.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import gorsel from '../../data/boss-gorsel.json';
import figurler from '../../data/jeton-figur.json';
import dexEsleme from '../../data/dungeondex-gorsel-esleme.json';
import { createMapBattle } from '../app/setup';
import { execute } from '../battle';
import { formGroupsEvent } from '../battle/alarm';
import { monsterAvatar } from '../battle/avatar';
import { DRAGON_ID, startBattle } from '../battle/create';
import { GM, mk, scripted } from '../battle/fixtures';
import { applyEvents } from '../battle/reduce';
import type { BattleEvent, BattleState, Combatant } from '../battle/types';
import { getMonster } from '../data';
import { AvatarCircle, drawnFigure } from './Avatar';
import { facesLeft } from './tokenFacing';
import { bossFigure } from './tokenSize';

const UYKU = Object.entries((gorsel as unknown as { uyku: Record<string, { dosya: string }> }).uyku);
const ESIT = (figurler.olcu as unknown as { esitUzunluk: Record<string, string> }).esitUzunluk;
const BUYUT = (figurler.olcu as unknown as { uykuBuyut: Record<string, number> }).uykuBuyut;
const files = new Set(Object.keys(import.meta.glob('/public/boss/*.webp')).map((p) => p.replace('/public/', '')));
const [ID, { dosya: SRC }] = UYKU[0]!;

/** Savaş jetonunun `<image>` öznitelikleri (MapBattle'daki prop'larla; `eager`: zincirin ilk görseli). */
function draw(c: Pick<Combatant, 'avatar' | 'asleep'>, flip = false): Record<string, string> {
  const html = renderToStaticMarkup(<svg><AvatarCircle avatar={c.avatar} cx={500} cy={400} r={50} asleep={c.asleep === true} flip={flip} eager
    figure={bossFigure(c.avatar.src)} asleepFigure={c.asleep ? bossFigure(c.avatar.asleepSrc) : null} /></svg>);
  const tag = /<image ([^>]*)>/.exec(html)![1]!;
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1]!, m[1] === 'href' ? m[2]!.replace(/^\//, '') : m[2]!]));
}

describe('TUTSAK-UYKU', () => {
  it('uyku bölümü: dosya var, kayıttaki `avatarUyku` ve jetonun `asleepSrc`si aynı dosya; kaydı olmayan canavar eski kuralda', () => {
    expect(UYKU.length).toBeGreaterThan(0);
    for (const [id, g] of UYKU) {
      expect(files.has(g.dosya), id).toBe(true);
      expect(getMonster(id).avatarUyku, id).toBe(g.dosya);
      expect(monsterAvatar(getMonster(id)), id).toMatchObject({ src: getMonster(id).avatar, asleepSrc: g.dosya });
    }
    expect(monsterAvatar(getMonster('young-red-dragon')).asleepSrc).toBe('monsters/young-red-dragon-uyku.webp');
  });
  it('Dungeondex eşlemesinde uyku görseli yok', () => {
    for (const [, g] of UYKU) expect(JSON.stringify(dexEsleme)).not.toContain(g.dosya);
  });
  it('Lav Gölü uyuyan ejderha seçeneği: uyurken uyku görseli, Game Master uyandırınca uyanık jeton', () => {
    const s = createMapBattle([mk('A', { ownerId: 'p1' })], { mapId: 'volkan', variantId: 'uyuyan-ejderha', mirrored: false, dragon: ID }, scripted()).state;
    const d = s.combatants[DRAGON_ID] as Combatant;
    expect(d).toMatchObject({ asleep: true, avatar: { asleepSrc: SRC } });
    expect(draw(d).href).toBe(SRC);
    const r = execute({ ...s, status: 'active' } as BattleState, { type: 'wake_dragon' } as never, GM, scripted([20, 10], [20, 10]));
    if (!r.ok) throw new Error(r.error);
    const w = r.state.combatants[DRAGON_ID] as Combatant;
    expect(w.asleep).not.toBe(true);
    expect(draw(w).href).toBe(getMonster(ID).avatar);
  });
  it('uyuyan grup üyesi aynı alandan uyku görselini alır', () => {
    const at = { col: 12, row: 1 };
    const b = mk('B', { side: 'enemies', avatar: monsterAvatar(getMonster(ID)) });
    const st = startBattle('u', 'd-z-zemin', [mk('A', { ownerId: 'p1' }), b], () => 0.5, { map: { id: 'col' } }).state;
    const s0 = { ...st, combatants: { ...st.combatants, B: { ...(st.combatants.B as Combatant), pos: at } }, groups: [{ id: 'g', state: 'asleep', hexes: [at] }] } as BattleState;
    const s = applyEvents(s0, [formGroupsEvent(s0) as BattleEvent]);
    expect(s.combatants.B).toMatchObject({ asleep: true, avatar: { asleepSrc: SRC } });
  });
  it('uyku görseli kırpılmaz: figür orantılı, gövde uzunluğu uyanıkla eşit, ejderhada `uykuBuyut` kadar uzun (jeton kutusundan kısa değil)', () => {
    for (const [uyku, uyanik] of Object.entries(ESIT)) {
      const u = bossFigure(uyku)!, a = bossFigure(uyanik); // kare uyanık jeton: tam kutu (eni 1)
      expect(u.sigdir!.en, uyku).toBeGreaterThanOrEqual(1);
      expect(Math.abs(u.sigdir!.en / (a?.sigdir!.en ?? 1) / (BUYUT[uyku] ?? 1) - 1), uyku).toBeLessThan(0.05);
      // Yatan figür altıgen merkezini örter (Lav Gölü: kraterin içinde), ayak çizgisine inmez.
      expect(u.ust, uyku).toBeLessThan(0.5);
      expect(u.alt, uyku).toBeGreaterThan(0.5);
      expect(u.alt, uyku).toBeLessThan(a?.alt ?? figurler.olcu.ayak);
    }
    const el = draw({ avatar: monsterAvatar(getMonster(ID)), asleep: true });
    const boyut = (figurler.jeton as unknown as Record<string, { boyut: [number, number] }>)[SRC]!.boyut;
    expect(el).toMatchObject({ href: SRC, preserveAspectRatio: 'xMidYMax meet' });
    expect(Math.abs(Number(el.width) / Number(el.height) / (boyut[0] / boyut[1]) - 1)).toBeLessThan(0.01);
    expect(Number(el.width)).toBeGreaterThanOrEqual(100);
  });
  it('ilk yön eski kuraldan: en yakın karşı taraf soldaysa uyku görseli aynalanır, sonra dönmez', () => {
    const d = { ...mk('D', { side: 'enemies', avatar: monsterAvatar(getMonster(ID)) }), asleep: true, pos: { col: 8, row: 3 } } as Combatant;
    for (const [col, flip] of [[2, true], [13, false]] as const) {
      const p = { ...mk('P', {}), pos: { col, row: 3 } } as Combatant;
      expect(facesLeft({ D: d, P: p }, d, 1000)).toBe(flip);
      expect(facesLeft({ D: d, P: { ...p, pos: { col: 15 - col, row: 3 } } }, d, 1000, flip)).toBe(flip);
      const el = draw(d, flip);
      expect(el.href).toBe(SRC);
      expect(el.transform).toBe(flip ? 'translate(1000 0) scale(-1 1)' : undefined);
    }
  });
  it('uyku görseli yüklenemezse uyanık jeton kendi figür kutusuyla', () => {
    const a = monsterAvatar(getMonster(ID)), awake = bossFigure(a.src), asleep = bossFigure(SRC);
    expect(drawnFigure(a, SRC, awake, asleep)).toBe(asleep);
    expect(drawnFigure(a, a.src, awake, asleep)).toBe(awake);
    // Kendi figür kutusu olmayan (kare) uyku görseli: eskisi gibi tam kutu.
    expect(drawnFigure(a, SRC, awake, null)).toBeNull();
  });
});
