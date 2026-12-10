// Görev LAV-ANIM-1: lav maskesi çekirdeği, küçük sentetik piksel dizisiyle (görsel yok).
import { describe, expect, it } from 'vitest';
import opts from '../../data/lav-maske.json';
import { components, hsv, inHue, lavaMask, maskFromManual, type LavMaskOpts } from './lavMask';

const O = opts as unknown as LavMaskOpts;
const W = 96, H = 64;
type RGB = [number, number, number];
const LAVA: RGB = [250, 90, 5];     // doygun turuncu
const DARK_LAVA: RGB = [150, 25, 4]; // koyu kırmızı kabuk
const FLOOR: RGB = [190, 110, 50];  // aydınlık taş zemin (doygunluk ≈ 0,74)
const GOLD: RGB = [230, 190, 60];   // altın / meşale sarısı
const STONE: RGB = [60, 55, 58];

/** Bölgeleri boyanmış sentetik görsel. */
function image(paint: (x: number, y: number) => RGB): Uint8Array {
  const px = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const [r, g, b] = paint(x, y);
    px.set([r, g, b, 255], (y * W + x) * 4);
  }
  return px;
}
const at = (m: Uint8Array, x: number, y: number) => m[y * W + x]!;

describe('lav maskesi (LAV-ANIM-1)', () => {
  it('HSV dönüşümü ve sarmalı ton bandı', () => {
    const [h, s, v] = hsv(255, 0, 0);
    expect([h, s, v]).toEqual([0, 1, 1]);
    expect(inHue(350, { tonMin: 345, tonMax: 36, doygunluk: 0, parlaklik: 0 })).toBe(true);
    expect(inHue(20, { tonMin: 345, tonMax: 36, doygunluk: 0, parlaklik: 0 })).toBe(true);
    expect(inHue(50, { tonMin: 345, tonMax: 36, doygunluk: 0, parlaklik: 0 })).toBe(false);
  });

  it('büyük lav gölü lav, koyu kabuğu dahil; zemin, altın ve küçük kıvılcım değil', () => {
    const px = image((x, y) => {
      if (x < 40) return (x + y) % 7 === 0 ? DARK_LAVA : LAVA;   // sol: lav gölü (kabuk çizgili)
      if (x > 80 && y > 50) return GOLD;                          // altın yığını
      if (x === 60 && y === 10) return LAVA;                      // tek piksel kıvılcım
      if (x >= 64 && x <= 66 && y >= 20 && y <= 24) return LAVA;  // küçük meşale alevi (alan eşiği altında)
      return x < 70 ? FLOOR : STONE;
    });
    const { mask, coverage } = lavaMask(px, W, H, O);
    expect(at(mask, 15, 30)).toBeGreaterThan(200);
    expect(at(mask, 45, 30)).toBe(0);   // aydınlık zemin
    expect(at(mask, 88, 58)).toBe(0);   // altın
    expect(at(mask, 60, 10)).toBe(0);   // kıvılcım
    expect(at(mask, 65, 22)).toBe(0);   // meşale
    expect(coverage).toBeGreaterThan(0.35);
    expect(coverage).toBeLessThan(0.48);
  });

  it('ince parlak çizgi (rün çemberi, ışın) açmayla gider', () => {
    const px = image((x, y) => (x < 30 ? LAVA : (y === 32 || x === 70) ? LAVA : STONE));
    const { mask } = lavaMask(px, W, H, O);
    expect(at(mask, 10, 10)).toBeGreaterThan(200);
    expect(at(mask, 60, 32)).toBe(0);
    expect(at(mask, 70, 50)).toBe(0);
  });

  it('elle düzeltme parlaklıktan okunur', () => {
    const px = image((x) => (x < W / 2 ? [255, 255, 255] : [0, 0, 0]));
    const { mask, coverage } = maskFromManual(px, W, H);
    expect(at(mask, 5, 5)).toBe(255);
    expect(at(mask, 90, 5)).toBe(0);
    expect(coverage).toBeCloseTo(0.5);
  });

  it('bileşenler 8-bağlı sayılır', () => {
    const m = new Uint8Array(9);
    m[0] = 1; m[4] = 1; m[8] = 1;
    const { areas } = components(m, 3, 3);
    expect(areas.slice(1)).toEqual([3]);
  });
});
