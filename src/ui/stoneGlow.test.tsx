/**
 * Görev SILAH-AILELERI PR 3a (plan §4.7): taş ışıması: taşsız, efekt kapalı ve hareketi azaltta yok; kademe şiddeti; altında zayıf.
 * Görsel açılmaz (yalnız işaretleme).
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { stoneGlow, stoneGlowStyle, type StoneGlow } from './stoneGlow';
import StoneGlowIcon from './StoneGlowIcon';

const on = { effects: true, reducedMotion: false };

describe('taş ışıması', () => {
  it('taşsız, efekt kapalı, hareketi azalt ya da bilinmeyen türde yok', () => {
    expect(stoneGlow(undefined, on)).toBeNull();
    expect(stoneGlow({ kademe: 1, tur: 'fire' }, { ...on, effects: false })).toBeNull();
    expect(stoneGlow({ kademe: 1, tur: 'fire' }, { ...on, reducedMotion: true })).toBeNull();
    expect(stoneGlow({ kademe: 1, tur: 'bludgeoning' }, on)).toBeNull();
  });

  it('kademe şiddeti artar; altın yüzeyde zayıf; renk türden', () => {
    const [a, b, c] = ([1, 2, 3] as const).map((k) => stoneGlow({ kademe: k, tur: 'cold' }, on)!) as [StoneGlow, StoneGlow, StoneGlow];
    expect(a.strength).toBeLessThan(b.strength);
    expect(b.strength).toBeLessThan(c.strength);
    expect(stoneGlow({ kademe: 3, tur: 'cold' }, { ...on, altin: true })!.strength).toBeLessThan(c.strength);
    expect(a.color).not.toBe(stoneGlow({ kademe: 1, tur: 'fire' }, on)!.color);
    expect(stoneGlowStyle(c).pointerEvents).toBe('none');
  });

  it('bileşen: taşla ışıma katmanı ve taş ikonu, taşsız yalnız eşya ikonu', () => {
    const withStone = renderToStaticMarkup(<StoneGlowIcon itemId="boomerang-l3" stoneId="cracked-elemental-stone-fire" />);
    expect(withStone).toContain('esya/kucuk/boomerang-l3.webp');
    expect(withStone).toContain('esya/kucuk/cracked-elemental-stone-fire.webp');
    const bare = renderToStaticMarkup(<StoneGlowIcon itemId="boomerang-l3" />);
    expect(bare).toContain('data-glow="0"');
    expect(bare).not.toContain('stone-glow-stone');
  });
});
