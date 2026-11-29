/**
 * Görev YUZEY-GECIS-SERITLERI (yalnız görünüm): geçiş şeridi çift tablosu (`data/yuzey-gorunum.json` `gecis.seritler` +
 * `seritsiz`). Tablo altı zemin türünün 15 çiftini tam bir kez kapsar; yönlü şerit ters sırada komşulukta yatay çevrilir,
 * simetrik şerit (su-yağ, su-gres) çevrilmez ve geniş sönüm maskesiyle çizilir; dosyası olmayan çift genel maskeye düşer;
 * doku listesindeki (`data/sprite-mevcut.json` `doku`) her şerit diskte var (yalnız dosya adları listelenir).
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import gorunum from '../../data/yuzey-gorunum.json';
import mevcut from '../../data/sprite-mevcut.json';
import { SURFACE_BLEND, surfaceLayerOf, transitionStrip, zoneLook } from './sprites';
import { SurfaceLayer } from './SpriteZone';
import type { Offset } from '../rules/hex';

const GROUND = Object.keys((gorunum as { tur: Record<string, unknown> }).tur).filter((k) => surfaceLayerOf(k) === 'zemin');
const DISK = new Set(Object.keys(import.meta.glob('../../public/sprites/doku/*.webp')).map((p) => `doku/${p.split('/').pop()!.replace(/\.webp$/, '')}`));
const HAVE_DOKU = new Set((mevcut as { doku?: string[] }).doku ?? []);
const file = (d: unknown) => (typeof d === 'string' ? d : (d as { dosya: string }).dosya);
const pairKey = (k: string) => k.split('|').sort().join('|');

describe('YUZEY-GECIS-SERITLERI: çift tablosu', () => {
  it('altı zemin türü; seritler + seritsiz 15 çifti tam bir kez kapsar, şerit adı gecis-<sol>-<sag>', () => {
    expect([...GROUND].sort()).toEqual(['ag', 'alev', 'buz', 'gres', 'su', 'yag']);
    const all = [...Object.keys(SURFACE_BLEND.seritler), ...SURFACE_BLEND.seritsiz];
    const keys = all.map(pairKey);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.length).toBe((GROUND.length * (GROUND.length - 1)) / 2);
    for (const k of all) for (const t of k.split('|')) expect(GROUND).toContain(t);
    for (const [k, d] of Object.entries(SURFACE_BLEND.seritler)) expect(file(d)).toBe(`doku/gecis-${k.replace('|', '-')}`);
    // Yönlü çiftler kullanıcı tablosundaki yönle; simetrik yalnız su-yağ ve su-gres; şeritsizler bilerek.
    expect(Object.keys(SURFACE_BLEND.seritler).sort()).toEqual(['buz|ag', 'buz|alev', 'buz|gres', 'buz|yag', 'su|alev', 'su|buz', 'su|gres', 'su|yag', 'yag|gres']);
    expect(Object.entries(SURFACE_BLEND.seritler).filter(([, d]) => typeof d !== 'string' && d.simetrik).map(([k]) => k).sort()).toEqual(['su|gres', 'su|yag']);
    expect([...SURFACE_BLEND.seritsiz].sort()).toEqual(['alev|ag', 'alev|gres', 'alev|yag', 'gres|ag', 'su|ag', 'yag|ag']);
  });

  it('doku listesindeki her şerit diskte var; tablodaki şeridin dosyası listedeyse çizilir, yoksa genel maske (null)', () => {
    for (const n of HAVE_DOKU) expect(DISK.has(n)).toBe(true);
    expect(HAVE_DOKU.has('doku/gecis-su-buz')).toBe(true);
    for (const [k, d] of Object.entries(SURFACE_BLEND.seritler)) {
      const [a, b] = k.split('|') as [string, string];
      const s = transitionStrip(a, b);
      if (HAVE_DOKU.has(file(d))) expect(s?.name).toBe(file(d));
      else expect(s).toBeNull();
      expect(transitionStrip(a, b, new Set(), new Set())).toBeNull();
    }
    for (const k of SURFACE_BLEND.seritsiz) {
      const [a, b] = k.split('|') as [string, string];
      expect(transitionStrip(a, b, new Set(), DISK)).toBeNull();
      expect(transitionStrip(b, a, new Set(), DISK)).toBeNull();
    }
  });

  it('yönlü şerit: sahibi sol türse çevrilmez, sağ türse yatay çevrilir; simetrik şerit hiç çevrilmez; hepsi dikey aynalı', () => {
    const all = new Set(Object.values(SURFACE_BLEND.seritler).map(file));
    for (const [k, d] of Object.entries(SURFACE_BLEND.seritler)) {
      const [a, b] = k.split('|') as [string, string];
      const sym = typeof d !== 'string' && !!d.simetrik;
      expect(transitionStrip(a, b, new Set(), all)).toEqual({ name: file(d), first: a, flip: false, mirror: 'y', symmetric: sym });
      expect(transitionStrip(b, a, new Set(), all)).toEqual({ name: file(d), first: a, flip: !sym, mirror: 'y', symmetric: sym });
    }
  });
});

// Basit altıgen geometrisi (yuzeyGorunum.test.tsx ile aynı).
const W = 40;
const center = (h: Offset) => ({ x: h.col * W * 0.75, y: h.row * W * 0.866 + (h.col % 2 ? W * 0.433 : 0) });
const pts = (h: Offset, scale = 1) => {
  const c = center(h);
  return Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i; return `${(c.x + Math.cos(a) * (W / 2) * scale).toFixed(1)},${(c.y + Math.sin(a) * (W / 2) * scale).toFixed(1)}`; }).join(' ');
};
const SURF: Record<string, string> = { su: 'water', yag: 'oil' };

describe('YUZEY-GECIS-SERITLERI: simetrik şerit çizimi', () => {
  it.runIf(HAVE_DOKU.has('doku/gecis-su-yag'))('su-yağ: çevrilmez, geniş sönüm maskesi (-ss)', () => {
    const w = [{ col: 0, row: 0 }], o = [{ col: 1, row: 0 }];
    const look = (k: string, hs: Offset[]) => zoneLook({ spellId: `surface:${SURF[k]}`, surface: SURF[k] as 'water' }, hs)!;
    const html = renderToStaticMarkup(createElement(SurfaceLayer, { items: [{ id: 'w', look: look('su', w), hexes: w }, { id: 'o', look: look('yag', o), hexes: o }], animate: true, hexW: W, base: '/', hexPoints: pts, hexCenter: center }));
    expect(html).toContain('href="/sprites/doku/gecis-su-yag.webp"');
    expect(html).not.toContain('scale(-1 1)');
    expect(html.match(/<rect [^>]*mask="url\(#[^)]*-ss\)"/g)).toHaveLength(1);
  });
});
