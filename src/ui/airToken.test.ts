import { describe, expect, it } from 'vitest';
import { HAVADA, airLiftOf, airShadowBox, airShadowOpacity, alcakYer, coveredBy, altPillPos, salinimFazi, salinimHizala } from './airToken';
import { bossFigure } from './tokenSize';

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

// SUZULME-GORUNUM (yalnız görünüm): alçakta süzülen jeton gölgesinin tam üstünde.
describe('alçakta süzülen jeton', () => {
  const R = 100, A = HAVADA.alcak, w = 2 * R;
  const MALEK = ['azurit', 'kizil', 'yesim', 'altin', 'ak', 'mor', 'kara'].map((x) => bossFigure(`boss/malek-${x}.webp`)!);
  /** Yükselmiş figürün ayağı ile gölgenin üst kenarı arası. */
  const bosluk = (y: ReturnType<typeof alcakYer>, alt: number) => y.zemin - y.ry - (w * (alt - 0.5) - y.kalkis);
  it('yedi Malek: gölge ayak çizgisinde, arası figür boyunun beşte biri, eni figürün yarısı', () => {
    for (const f of MALEK) {
      const y = alcakYer(f, R, 5), en = Math.min(1, (f.alt - f.ust) * f.oran) * w, boy = en / f.oran;
      expect(y.zemin).toBeCloseTo(w * (f.alt - 0.5));
      expect(bosluk(y, f.alt)).toBeCloseTo(boy * 0.2);
      expect(2 * y.rx).toBeCloseTo(en / 2);
      expect(y.ry).toBeLessThan(y.rx / 2);
      expect(y.sal).toBeCloseTo(boy * 0.03);
    }
  });
  it('0, 5 ve 10 ft aynı; üstünde yükselme sürer (Altın Malek 15 ft)', () => {
    const f = MALEK[3]!;
    expect(alcakYer(f, R, 0)).toEqual(alcakYer(f, R, 5));
    expect(alcakYer(f, R, 10)).toEqual(alcakYer(f, R, 5));
    expect(alcakYer(f, R, 15).kalkis - alcakYer(f, R, 5).kalkis).toBeCloseTo((R * 5) / HAVADA.ftBolen);
  });
  it('harita üst kenarı: baş kesilmez, kalan boşluk gölge aşağı inerek korunur', () => {
    const f = MALEK[4]!, genis = alcakYer(f, R, 5);
    for (const room of [30, 0, -40]) {
      const y = alcakYer(f, R, 5, room);
      expect(y.kalkis).toBeLessThanOrEqual(Math.max(1, room + w * f.ust));
      expect(y.kalkis).toBeGreaterThan(0);
      expect(bosluk(y, f.alt)).toBeCloseTo(bosluk(genis, f.alt));
    }
  });
  it('kare jeton ve sığdırılmış figür: gölge kendi ayak çizgisinde', () => {
    const kare = alcakYer(null, R, 5);
    expect(2 * kare.rx).toBeCloseTo(w * A.kareEn * A.golge.en);
    expect(kare.zemin).toBeGreaterThan(R * 0.9);
    const s = bossFigure('boss/alphadrake-b.webp')!, y = alcakYer(s, R, 5);
    expect(s.sigdir).toBeTruthy();
    expect(2 * y.rx).toBeCloseTo(w * s.sigdir!.en * A.golge.en);
    expect(y.zemin).toBeCloseTo(w * (s.alt - 0.5));
  });
  it('salınım: süre 3–4 sn, faz kimlikten ve her jetonda farklı; animasyon sayfa saatine bağlanır', () => {
    expect(A.salinim.sureMs).toBeGreaterThanOrEqual(3000);
    expect(A.salinim.sureMs).toBeLessThanOrEqual(4000);
    const f = Array.from({ length: 12 }, (_, i) => salinimFazi(`foe${i}`));
    expect(new Set(f).size).toBe(12);
    expect(Math.max(...f) - Math.min(...f)).toBeGreaterThan(A.salinim.sureMs / 2);
    expect(salinimFazi('foe1')).toBe(f[1]);
    const an = [{ startTime: 1234 }], el = { getAnimations: () => an } as unknown as Element;
    salinimHizala({ target: null, currentTarget: el });
    expect(an[0]!.startTime).toBe(1234); // içteki öğenin animasyonu (nefes) değiştirmez
    salinimHizala({ target: el, currentTarget: el });
    expect(an[0]!.startTime).toBe(0);
  });
});
