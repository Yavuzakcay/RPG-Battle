import { describe, expect, it } from 'vitest';
import { HAVADA, airLiftOf, airShadowBox, airShadowOpacity, coveredBy, altPillPos } from './airToken';

// GARGANTUAN-UCUS (yalnız görünüm): havadaki jetonun yükselmesi, gölgesi ve örtme denetimi.
describe('havadaki jeton', () => {
  const T = 23; // Medium jeton yarıçapı (dünya birimi; MapBattle TOKEN_R ölçeğinde)
  it('yükselme irtifayla ve jeton boyuyla büyür; eski 25 px sınırı yok, 30 ft ile 60 ft ayrılır', () => {
    const g = T * 4 * 5 / 3; // Gargantuan, 3 ft ızgara
    expect(airLiftOf(60, false, g, T)).toBeGreaterThan(airLiftOf(30, false, g, T) * 1.5);
    expect(airLiftOf(30, false, g, T)).toBeGreaterThan(airLiftOf(30, false, T, T) * 3);
    expect(airLiftOf(60, false, g, T)).toBeGreaterThan(T * 1.1 * 5);
    expect(airLiftOf(0, false, g, T)).toBe(0);
    expect(airLiftOf(0, true, g, T)).toBeCloseTo(g * HAVADA.suzulme);
  });
  it('harita üst kenarında yükselme sınırlanır, yine de kısa bir kalkış kalır', () => {
    expect(airLiftOf(60, false, 100, T, 120)).toBe(120);
    expect(airLiftOf(60, false, 100, T, -50)).toBeCloseTo(100 * HAVADA.suzulme);
  });
  it('gölge gövde izinin ortasında ve gövde genişliğine göre; yükseldikçe solar', () => {
    const b = airShadowBox([{ x: 0, y: 0 }, { x: 300, y: 0 }, { x: 150, y: 90 }], 75);
    expect(b.cx).toBe(150);
    expect(b.cy).toBe(30);
    expect(b.w).toBeCloseTo(375 * HAVADA.golge.en);
    expect(b.h).toBeCloseTo(b.w * HAVADA.golge.basiklik);
    expect(airShadowOpacity(60)).toBeLessThan(airShadowOpacity(10));
    expect(airShadowOpacity(1000)).toBe(HAVADA.golge.enAzOpaklik);
  });
  it('örtme: resmin kutusu içindeki jeton örtülür', () => {
    expect(coveredBy({ x: 0, y: 0 }, 100, { x: 50, y: 60 })).toBe(true);
    expect(coveredBy({ x: 0, y: 0 }, 100, { x: 95, y: 0 })).toBe(false);
  });
  it('irtifa rozeti: tepede yer yoksa yanına, yan da yoksa altına; her zaman pencere içinde', () => {
    const view = { x: 0, y: 0, w: 1000, h: 600 };
    // Tepede yer var: jetonun üstünde.
    expect(altPillPos({ x: 500, top: 200, bottom: 400, half: 100 }, 80, 30, view)).toEqual({ x: 500, y: 196 });
    // Üst kenarda: sağda, pencere içinde.
    const s = altPillPos({ x: 500, top: 10, bottom: 300, half: 100 }, 80, 30, view);
    expect(s.x).toBeGreaterThan(600); expect(s.y - 30).toBeGreaterThanOrEqual(4);
    // Sağda yer yok: solda.
    expect(altPillPos({ x: 900, top: 10, bottom: 300, half: 100 }, 80, 30, view).x).toBeLessThan(800);
    // İki yan da dar: altında.
    const a = altPillPos({ x: 500, top: 10, bottom: 300, half: 460 }, 80, 30, { x: 0, y: 0, w: 1000, h: 600 });
    expect(a.y).toBeGreaterThan(300);
    // Kamera penceresi kaymışsa onun üst kenarına göre.
    const k = altPillPos({ x: 500, top: 210, bottom: 500, half: 100 }, 80, 30, { x: 0, y: 200, w: 1000, h: 600 });
    expect(k.y - 30).toBeGreaterThanOrEqual(204);
  });
});
