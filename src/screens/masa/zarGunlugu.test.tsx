/** Görev ODA-8c: zar günlüğü arayüzü: tepsi zarı dönüşümü ve odasız çizim. */
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { tepsiZari, ZarGunluguDugmesi, ZarGunluguPanel } from './ZarGunlugu';
import type { ZarKaydi } from '../../room/masa/zar';

const k = (p: Partial<ZarKaydi>): ZarKaydi => ({ id: 'x', zaman: '2026-12-19T10:00:00Z', kimden: { istemciId: 'A', ad: 'Ada' }, ifade: '1d20', zarlar: [7], toplam: 7, gorunurluk: 'herkes', ...p });

describe('ODA-8c: zar günlüğü arayüzü', () => {
  it('tepsi zarı: avantajda iki d20 + ek, kh\'de yalnız sayılanlar', () => {
    expect(tepsiZari(k({ ifade: '1d20+3 adv', zarlar: [4, 17], atilan: [0], toplam: 20 }))).toEqual({ sides: 20, values: [4, 17], bonus: 3, mode: 'advantage' });
    expect(tepsiZari(k({ ifade: '4d6kh3', zarlar: [3, 6, 1, 4], atilan: [2], toplam: 13 }))).toEqual({ sides: 6, values: [3, 6, 4] });
    expect(tepsiZari(k({ ifade: '1d100-2', zarlar: [50], toplam: 48 }))).toEqual({ sides: 100, values: [50], bonus: -2 });
  });
  it('oda yokken hiçbir şey çizilmez', () => {
    expect(renderToStaticMarkup(<ZarGunluguPanel gm={false} />)).toBe('');
    expect(renderToStaticMarkup(<ZarGunluguDugmesi gm odaId="yok" />)).toBe('');
  });
});
