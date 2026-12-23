/**
 * JETON-SIGDIRMA (yalnız görünüm; `data/jeton-figur.json` ← `scripts/jeton-figur.py`): kare olmayan jeton kırpılmadan ve orantılı çizilir;
 * jeton ölçeği ve okunabilirlik alt sınırı aynı kalır. Resim dosyası okunmaz.
 */
import { describe, expect, it } from 'vitest';
import figurler from '../../data/jeton-figur.json';
import fuzyon from '../../data/canavarlar-fuzyon.json';
import gorsel from '../../data/yeni-canavar-gorsel.json';
import sizes from '../../data/token-sizes.json';
import { figureRect } from './figureRect';
import { bossFigure, tokenScale } from './tokenSize';
import { readableScale, tokenReadability } from './tokenReadability';

const J = figurler.jeton as unknown as Record<string, { oran: number; boyut: [number, number]; kutu?: [number, number, number, number] }>;
const HEPSI = Object.keys(J);

describe('jeton sığdırma', () => {
  it('kare olmayan füzyon jetonlarının hepsi tabloda', () => {
    const boy = (gorsel as unknown as { fuzyon: Record<string, { dosya: string; boyut: [number, number] }> }).fuzyon;
    const beklenen = fuzyon.canavarlar.map((c) => boy[c.id]!).filter((g) => Math.abs(g.boyut[0] / g.boyut[1] - 1) > 0.02);
    expect(beklenen.length).toBeGreaterThanOrEqual(25);
    for (const g of beklenen) expect(J[g.dosya]?.boyut, g.dosya).toEqual(g.boyut);
  });
  it('orantı korunur, figür (alfa sınırı) tam hesaplanan kutuda, uzun kenar jeton kutusundan kısa değil', () => {
    for (const src of HEPSI) {
      const f = bossFigure(src)!, s = f.sigdir!, r = figureRect(f, 500, 400, 100)!, [w, h] = J[src]!.boyut;
      expect(Math.abs(r.width / r.height / (w / h) - 1), src).toBeLessThan(0.01);
      const sol = r.x + s.kutu[0] * r.width, sag = r.x + s.kutu[2] * r.width, ust = r.y + s.kutu[1] * r.height, alt = r.y + s.kutu[3] * r.height;
      expect((sol + sag) / 2, src).toBeCloseTo(500, 5);
      expect(sag - sol, src).toBeCloseTo(100 * s.en, 5);
      expect(alt - ust, src).toBeCloseTo(100 * s.boy, 5);
      // TUTSAK-UYKU: yatan figürün ayak çizgisi görsele özel (`ayakOzel`), kalanı ortak.
      expect(alt, src).toBeCloseTo(350 + 100 * ((figurler.olcu.ayakOzel as Record<string, number>)[src] ?? 0.969), 5);
      expect(Math.max(s.en, s.boy), src).toBeGreaterThanOrEqual(0.999);
      expect(s.en).toBeLessThanOrEqual(figurler.olcu.enCokEn + 1e-9);
      expect(s.boy).toBeLessThanOrEqual(figurler.olcu.enCokBoy + 1e-9);
      expect(s.en * s.boy, src).toBeLessThanOrEqual(1.0001);
    }
  });
  it('jeton ölçeği boyut sınıfından, dar ekranda en küçük jeton çapı korunur', () => {
    const olcekli = (sizes as unknown as { figurOlcek: Record<string, unknown> }).figurOlcek;
    for (const src of HEPSI) {
      expect(olcekli[src], src).toBeUndefined();
      for (const size of ['T', 'S', 'M', 'L', 'H', 'G'] as const) expect(tokenScale({ side: 'enemies', size, avatar: { src } })).toBe(sizes.scale[size]);
      const R = 30, k = 0.25, s = bossFigure(src)!.sigdir!;
      const cap = 2 * R * k * readableScale(sizes.scale.T, tokenReadability(k, R));
      // Alt sınır Medium'dan büyütmez (k = 0,25'te Medium 15 px); figürün uzun kenarı bu kutudan kısa değil.
      expect(cap * Math.max(s.en, s.boy), src).toBeGreaterThanOrEqual(Math.min(sizes.okunabilirlik.minJetonPx, 2 * R * k) - 0.01);
    }
  });
  it('dikey ve geniş örnekler; kare görsel eski tam kutu', () => {
    expect(bossFigure('boss/trunk-penguin.webp')!.sigdir!.boy).toBeGreaterThan(1.1);
    expect(bossFigure('boss/reachhorse.webp')!.sigdir!.boy).toBeGreaterThan(1.05);
    expect(bossFigure('boss/owlwolf.webp')!.sigdir!.en).toBeGreaterThan(1.05);
    expect(bossFigure('boss/sky-jackal.webp')).toBeNull();
    expect(bossFigure('boss/mora.webp')!.sigdir).toBeUndefined();
  });
});
