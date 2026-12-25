/** Görev BOYUT-GERCEK-2, görünüm: kademeye göre ırk ölçeği, uzayan kılık (en × boy), çizim sırası ve kameranın üst payı. */
import { describe, expect, it } from 'vitest';
import sizes from '../../data/token-sizes.json';
import { mk } from '../battle/fixtures';
import type { ActiveEffect, Combatant } from '../battle/types';
import { clampCamera, fitZoom } from './camera';
import { ayakY, drawOrder, tokenScale, uzunSigdir, uzunTepe } from './tokenSize';

const irk = (raceId: string, size: Combatant['size'], boyutAsil?: Combatant['size'], ek: Partial<Combatant> = {}): Combatant =>
  mk('A', { raceId, size, ...(boyutAsil ? { boyutAsil } : {}), ...ek });
const kilik: Partial<Combatant> = { boyFt: 15, effects: [{ id: 'k', name: 'Kılık', uzun: { boyFt: 15, en: 2.3, boy: 3.2 } } as ActiveEffect] };

describe('BOYUT-GERCEK-2 jeton', () => {
  it('Halfling ve Gnome 0,5 / 0,75 / 1; Dwarf 0,75 / 1 / 1,5; öteki ırklar ırk ölçeği × sınıf oranı', () => {
    for (const r of ['halfling', 'gnome']) expect([irk(r, 'S'), irk(r, 'M', 'S'), irk(r, 'L', 'S')].map(tokenScale)).toEqual([0.5, 0.75, 1]);
    expect([irk('dwarf', 'M'), irk('dwarf', 'L', 'M'), irk('dwarf', 'H', 'M')].map(tokenScale)).toEqual([0.75, 1, 1.5]);
    const race = sizes.race as Record<string, number>;
    for (const r of ['human', 'elf', 'goliath', 'orc', 'tiefling', 'dragonborn']) {
      const k = race[r] ?? 1;
      expect([irk(r, 'M'), irk(r, 'L', 'M'), irk(r, 'H', 'M'), irk(r, 'S', 'M')].map(tokenScale)).toEqual([k, k * 1.5, k * 2, k * 0.5].map((x) => expect.closeTo(x, 9)));
    }
  });
  it('uzayan kılıkta jeton ırk ölçeğinden, kademeden bağımsız', () => {
    expect(tokenScale(irk('human', 'L', 'M', kilik))).toBe(tokenScale(irk('human', 'M')));
    expect(tokenScale(irk('goliath', 'M', undefined, kilik))).toBe(tokenScale(irk('goliath', 'M')));
  });
  it('ayak çizgisi yerinde, tepe boy çarpanıyla; üstte yer yoksa oranı bozmadan sığacağı kadar', () => {
    const u = { en: 2.3, boy: 3.2 }, ayak = ayakY(500, 50);
    expect(ayak - uzunTepe(500, 50, u)).toBeCloseTo(3.2 * (ayak - uzunTepe(500, 50, { en: 1, boy: 1 })), 6);
    expect(uzunSigdir(500, 50, u, -1000)).toEqual(u);
    const dar = uzunSigdir(500, 50, u, 300);
    expect(uzunTepe(500, 50, dar)).toBeCloseTo(300, 6);
    expect(dar.boy).toBeLessThan(3.2);
  });
  it('çizim sırası: uzun boylunun arkasındaki küçük jeton üstte kalır', () => {
    const t = (id: string, row: number, sira?: number) => ({ id, pos: { col: 4, row }, y: row * 100, scale: 1, ...(sira ? { sira } : {}) });
    expect(drawOrder([t('uzun', 5, 3.2), t('arkada', 3)]).map((x) => x.id)).toEqual(['uzun', 'arkada']);
    expect(drawOrder([t('kisa', 5), t('arkada', 3)]).map((x) => x.id)).toEqual(['arkada', 'kisa']);
  });
  it('kamera: üst pay kadar yukarı kayar ve "Tümünü göster" payı da sığdırır; pay yoksa eskisi gibi', () => {
    const w = { w: 3000, h: 2000 }, cam = { zoom: 1, x: 0, y: -900 };
    expect(clampCamera(cam, w).y).toBe(0);
    expect(clampCamera(cam, { ...w, ust: 150 }).y).toBe(-150);
    expect(clampCamera({ ...cam, y: 40 }, { ...w, ust: 150 }).y).toBe(40);
    expect(fitZoom({ ...w, ust: 0 })).toBe(fitZoom(w));
    expect(fitZoom({ w: 100, h: 5000, ust: 500 })).toBeLessThan(fitZoom({ w: 100, h: 5000 }));
  });
});
