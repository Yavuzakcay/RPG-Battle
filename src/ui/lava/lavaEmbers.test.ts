// Görev LAV-ANIM-1: lav kıvılcımı ve lav efekti şeması (görsel yok).
import { describe, expect, it } from 'vitest';
import { emberAlpha, emberCount, maskPoints, seededRandom, spawnEmber, weakDevice } from './lavaEmbers';
import { canvasEffects, effectErrors, lavaEffectOf, lavaMaskPath, type MapEffectEntry } from '../../map/effects';
import { maps } from '../../map/maps';

describe('lav kıvılcımı (LAV-ANIM-1)', () => {
  it('noktalar yalnız maske içinden ve tohumla aynı', () => {
    const w = 10, h = 4;
    const a = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 6; x < 10; x++) a[y * w + x] = 255;
    const p = maskPoints(a, w, h, 30, 5);
    expect(p).toHaveLength(30);
    expect(p.every((q) => q.x >= 0.6 && q.x <= 1 && q.y >= 0 && q.y <= 1)).toBe(true);
    expect(maskPoints(a, w, h, 30, 5)).toEqual(p);
    expect(maskPoints(new Uint8Array(w * h), w, h, 30)).toEqual([]);
  });
  it('sayı: sınır ve zayıf cihazda yarı', () => {
    expect(emberCount(undefined, 40, 60, false)).toBe(40);
    expect(emberCount(99, 40, 60, false)).toBe(60);
    expect(emberCount(50, 40, 60, true)).toBe(25);
    expect(weakDevice({ hardwareConcurrency: 4 })).toBe(true);
    expect(weakDevice({ hardwareConcurrency: 8, deviceMemory: 8 })).toBe(false);
    expect(weakDevice({ deviceMemory: 2 })).toBe(true);
  });
  it('kıvılcım yukarı süzülür, parlar ve söner', () => {
    const e = spawnEmber({ x: 0.5, y: 0.5 }, 100, 50, seededRandom(3));
    expect(e.vy).toBeLessThan(0);
    expect(emberAlpha(e)).toBe(0);
    e.age = e.life * 0.15;
    expect(emberAlpha(e)).toBeCloseTo(1);
    e.age = e.life;
    expect(emberAlpha(e)).toBe(0);
  });
});

describe('lav efekti şeması (kind: lav)', () => {
  it('geçerli ve geçersiz alanlar', () => {
    expect(effectErrors([{ kind: 'lav', intensity: 0.8, speed: 1, ember: 40, smoke: 0.1 }], 'x')).toEqual([]);
    expect(effectErrors([{ kind: 'lav', intensity: 2, ember: 99, renk: 1 }], 'x')).toHaveLength(3);
    expect(effectErrors([{ kind: 'su', intensity: 1 }], 'x')).toHaveLength(1);
  });
  it('tuval efektleri lavı dışarıda bırakır; maske yolu görselden', () => {
    const list: MapEffectEntry[] = [{ kind: 'lav', intensity: 1 }, { type: 'sparks', intensity: 0.5 }];
    expect(canvasEffects(list).map((e) => e.type)).toEqual(['sparks']);
    expect(lavaEffectOf(list)?.kind).toBe('lav');
    expect(lavaMaskPath({ kind: 'lav', intensity: 1 }, 'maps/volkan/volkan-boss.webp')).toBe('maps/volkan/maske/volkan-boss-lav.webp');
    expect(lavaMaskPath({ kind: 'lav', intensity: 1, maske: 'a/b.webp' }, 'maps/x/y.webp')).toBe('a/b.webp');
  });
  it('Lav Adaları ve Volkan haritalarında lav efekti var', () => {
    for (const id of ['volkan', 'volkanik-demirhane', 'kanyon-koprusu', 'isinlanma-salonu', 'lav-tapinagi', 'derinlikler-lav-salonu']) {
      const m = maps.find((x) => x.id === id);
      expect(m?.variants.every((v) => lavaEffectOf(v.effects ?? [])), id).toBe(true);
    }
  });
});
