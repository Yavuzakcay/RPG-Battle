/**
 * HAVA-H1 / HAVA-H2: hava verisi (H2: gerçek sprite'lar public/hava/, siyah zeminli screen; yer tutucu doku kalktı) şeması, katman planı, katman bileşeni, Game Master seçicisi ve savaş durumuna yazımı
 * (yalnız görsel; kural/kayıt sürümü değişmez).
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { WEATHER, WEATHER_IDS, layerPlans, lightningSprite, spriteAspect, weatherDef, weatherOpacity, weatherSprite } from '../../map/weather';
import spriteData from '../../../data/hava-sprite.json';
import WeatherLayer from './WeatherLayer';
import { WeatherPicker } from '../gm/WeatherPicker';
import { startBattle, replay } from '../../battle/index';
import { mk, scripted } from '../../battle/fixtures';
import { t } from '../../i18n';
import { en } from '../../i18n/strings.en';

const IDS = ['yok', 'sis', 'zehir', 'kar', 'tipi', 'yagmur', 'firtina', 'spor', 'kum', 'kul', 'toz', 'yaprak'];
const FILES = ['hava-sis', 'hava-zehir', 'hava-kar', 'hava-tipi', 'hava-yagmur', 'hava-simsek-1', 'hava-simsek-2', 'hava-simsek-3', 'hava-simsek-4', 'hava-spor', 'hava-kum', 'hava-kul', 'hava-toz', 'hava-yaprak'];
/** public/hava/ dosya adları (görseller okunmaz; yalnız liste). */
const PUBLIC = Object.keys(import.meta.glob('../../../public/hava/*.webp')).map((f) => f.replace(/^.*\//, '').replace(/\.webp$/, ''));

describe('HAVA-H1: data/hava.json', () => {
  it('12 seçenek, Yok ilk; her hava tanımlı', () => {
    expect([...WEATHER_IDS]).toEqual(IDS);
    for (const id of IDS.slice(1)) expect(weatherDef(id), id).not.toBeNull();
    expect(weatherDef('yok')).toBeNull();
    expect(weatherDef(undefined)).toBeNull();
    expect(weatherDef('bilinmeyen')).toBeNull();
  });
  it('dosya adları, karışım, opaklık ve katmanlar', () => {
    const files = new Set<string>();
    for (const id of IDS.slice(1)) {
      const d = weatherDef(id)!;
      files.add(d.dosya);
      for (const f of d.simsek?.dosyalar ?? []) files.add(f);
      // HAVA-H2: bütün dokular siyah zeminli (sis ve zehir de): screen.
      expect(d.karisim, id).toBe('screen');
      expect(d.hazir, id).toBe(true);
      expect(weatherSprite(d), id).toBe(`hava/${d.dosya}.webp`);
      expect(d.katmanlar.length, id).toBeGreaterThanOrEqual(2);
      expect(d.katmanlar.length, id).toBeLessThanOrEqual(3);
      for (const l of d.katmanlar) {
        expect(l.yon.every(Number.isInteger), id).toBe(true);
        expect(l.yon.some((v) => v !== 0), id).toBe(true);
        expect(l.sureSn, id).toBeGreaterThan(0);
      }
    }
    expect([...files].sort()).toEqual([...FILES].sort());
    expect(WEATHER.opaklik).toBe(0.25);
    expect(weatherOpacity(weatherDef('kar')!)).toBe(0.25);
    // Fırtına: yağmur dokusu, iki katman, daha hızlı ve opak; şimşek.
    const storm = weatherDef('firtina')!, rain = weatherDef('yagmur')!;
    expect(storm.dosya).toBe('hava-yagmur');
    expect(storm.katmanlar).toHaveLength(2);
    expect(Math.max(...storm.katmanlar.map((l) => l.sureSn))).toBeLessThan(Math.min(...rain.katmanlar.map((l) => l.sureSn)));
    expect(weatherOpacity(storm)).toBeGreaterThan(WEATHER.opaklik);
    expect(storm.simsek?.dosyalar).toEqual(['hava-simsek-1', 'hava-simsek-2', 'hava-simsek-3', 'hava-simsek-4']);
    expect(lightningSprite(storm, 1)).toBe('hava/hava-simsek-1.webp');
    expect(lightningSprite(storm, 6)).toBe('hava/hava-simsek-2.webp');
  });
  it('HAVA-H2: her doku public/hava/ altında, boyut kaydı en çok azamiPx', () => {
    const size = (spriteData as unknown as { boyut: Record<string, [number, number]> }).boyut;
    expect(Object.keys(size).sort()).toEqual([...FILES].sort());
    expect(PUBLIC.sort()).toEqual([...FILES].sort());
    for (const [w, h] of Object.values(size)) expect(Math.max(w, h)).toBeLessThanOrEqual(WEATHER.azamiPx);
  });
  it('katman planı: karo en çok azamiPx, eksen döngüleri', () => {
    for (const id of IDS.slice(1)) {
      for (const p of layerPlans(weatherDef(id)!)) {
        expect(Math.max(p.tile, p.tileH)).toBeLessThanOrEqual(WEATHER.azamiPx);
        expect(p.tileH / p.tile).toBeCloseTo(spriteAspect(weatherDef(id)!.dosya), 1);
        expect(p.xSec > 0 || p.ySec > 0).toBe(true);
      }
    }
    const [l] = layerPlans(weatherDef('yagmur')!); // yon [-1, 3], 3 sn
    expect(l).toMatchObject({ xDir: -1, yDir: 1, xSec: 9, ySec: 3 });
  });
});

describe('HAVA-H1: katman ve seçici', () => {
  it('Yok: hiçbir şey çizilmez; hava: pencere kutusu', () => {
    expect(renderToStaticMarkup(<WeatherLayer weather="yok" win={null} animate base="/" />)).toBe('');
    expect(renderToStaticMarkup(<WeatherLayer weather={undefined} win={null} animate base="/" />)).toBe('');
    const html = renderToStaticMarkup(<WeatherLayer weather="kar" win={{ x: 10, y: 20, w: 400, h: 300 }} animate={false} base="/" />);
    expect(html).toContain('weather-box');
    expect(html).toContain('data-weather="kar"');
    expect(html).toContain('left:10px');
    expect(html).toContain('width:400px');
    expect(html).toContain('blend-screen');
    expect(html).not.toContain('weather-flash');
    expect(renderToStaticMarkup(<WeatherLayer weather="sis" win={null} animate base="/" />)).toContain('blend-screen');
  });
  it('Game Master seçicisi: 12 seçenek, varsayılan Yok; TR ve EN adlar', () => {
    const html = renderToStaticMarkup(<WeatherPicker value="yok" onChange={() => {}} />);
    expect(html.match(/<option/g)).toHaveLength(12);
    expect(html).toContain('<option value="yok" selected="">');
    for (const id of IDS) {
      expect(t().gm.weather.names[id], id).toBeTruthy();
      expect(en.gm.weather.names[id], id).toBeTruthy();
    }
  });
});

describe('HAVA-H1: savaş durumu', () => {
  const parts = [mk('a', { side: 'party' }), mk('b', { side: 'enemies' })];
  const start = (weather?: string) => startBattle('h', 'd-z-zemin', parts, scripted([10, 10], [10, 9]), { map: { id: 'kale', ...(weather ? { weather } : {}) } });
  it('seçilen hava map.weather; Yok ya da boşta alan yok; replay aynı', () => {
    const s = start('firtina');
    expect(s.state.map?.weather).toBe('firtina');
    expect(replay(s.events).map?.weather).toBe('firtina');
    expect(start('yok').state.map?.weather).toBeUndefined();
    expect(start().state.map && 'weather' in start().state.map!).toBe(false);
  });
});
