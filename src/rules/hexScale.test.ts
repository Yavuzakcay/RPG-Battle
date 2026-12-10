import { describe, expect, it } from 'vitest';
import { adjacentFt, adjacentHexes, dataFt, dataHexes, ftToHex, hexFeetOf, hexesWithin, hexToFt, withinFt } from './hexScale';

describe('hexScale (Görev V2-HARITA B1)', () => {
  it('kaynaksız ya da hexFeet yoksa 5 ft', () => {
    expect(hexFeetOf(null)).toBe(5);
    expect(hexFeetOf(undefined)).toBe(5);
    expect(hexFeetOf({})).toBe(5);
    expect(hexFeetOf({ hexFeet: 3 })).toBe(3);
  });
  it('5 ft ızgarada eski elle yazılmış hesaplarla bayt bayt aynı', () => {
    for (const ft of [0, 5, 10, 15, 20, 25, 30, 35, 60, 90, 120, 7, 12.5, -15]) {
      expect(ftToHex(ft, null)).toBe(ft / 5);
      expect(Math.floor(ftToHex(ft, null))).toBe(Math.floor(ft / 5));
      expect(hexesWithin(ft, null)).toBe(Math.floor(ft / 5));
    }
    for (const h of [0, 1, 2, 3, 12, 24, 0.5]) expect(hexToFt(h, null)).toBe(h * 5);
    for (let d = 0; d <= 30; d++) {
      expect(adjacentFt(d, null)).toBe(d <= 1);
      expect(withinFt(d, 60, null)).toBe(d <= 12);
      expect(withinFt(d, 30, null)).toBe(d <= 6);
      expect(withinFt(d, 10, null)).toBe(d <= 2);
    }
    expect(adjacentHexes(null)).toBe(1);
  });
  it('3 ft ızgarada: 60 ft → 20 altıgen, 5 ft içi → 1 altıgen', () => {
    const s = { hexFeet: 3 };
    expect(hexesWithin(60, s)).toBe(20);
    expect(adjacentHexes(s)).toBe(1);
    expect(withinFt(20, 60, s)).toBe(true);
    expect(withinFt(21, 60, s)).toBe(false);
    expect(hexToFt(10, s)).toBe(30);
  });
});

describe('dataFt / dataHexes (Görev V2-HARITA B2)', () => {
  it('ft anahtarı okunur; eski altıgen anahtarı (kayıt ezmesi) önce gelir', () => {
    expect(dataFt({ lightRadiusFt: 20 }, 'lightRadiusFt', 'lightRadiusHexes')).toBe(20);
    expect(dataFt({ lightRadiusFt: 20, lightRadiusHexes: 2 }, 'lightRadiusFt', 'lightRadiusHexes')).toBe(10);
    expect(dataFt({}, 'lightRadiusFt', 'lightRadiusHexes')).toBeUndefined();
    expect(dataHexes({ lightRadiusFt: 20 }, 'lightRadiusFt', null)).toBe(4);
    expect(dataHexes({ lightRadiusFt: 20 }, 'lightRadiusFt', { hexFeet: 3 })).toBe(6);
  });
});
