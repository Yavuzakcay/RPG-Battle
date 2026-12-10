import { describe, it, expect } from 'vitest';
import { maps, RAW_MAPS, validateMap } from './maps';
import {
  EFFECT_TYPES, MAX_SCALED_ALPHA, effectErrors, effectHexes, effectPoints, effectiveIntensity, particleCount, scaledAlpha, scaledInterval, canvasEffects, type MapEffect,
} from './effects';

import { withOldWeatherEffects } from './havaEski';
import hava from '../../data/hava.json';

/** Görev HAVA-H3: hava efektleri haritadan data/hava-eski.json'a taşındı; kural sürümü < 125 savaşın gördüğü liste. */
const fxOf = (mapId: string, variantId: string): MapEffect[] =>
  canvasEffects(withOldWeatherEffects(mapId, variantId, maps.find((m) => m.id === mapId)?.variants.find((v) => v.id === variantId)?.effects ?? []));
const types = (mapId: string, variantId: string) => fxOf(mapId, variantId).map((e) => e.type);

describe('harita efektleri verisi', () => {
  it('23 efekt türü; bütün varyantların efektleri geçerli', () => {
    expect(EFFECT_TYPES).toHaveLength(23);
    for (const raw of RAW_MAPS) expect(validateMap(raw)).toEqual([]);
    for (const m of maps) for (const v of m.variants) expect(Array.isArray(v.effects)).toBe(true);
  });
  it('istenen eşleşmeler (GOREV 10c)', () => {
    // Kuyruk E4b: deniz haritalarının dalga/su parıltısı katmanı, su altıgenleri üstüne bağlanan SU-DALGA/SU-HAVUZ dokusuyla değişti
    // (src/ui/fx; harita verisinde yalnız yağmur ve şimşek kaldı).
    expect(types('ada', 'firtina')).toEqual(['rain', 'lightning']);
    expect(types('gemi', 'firtina')).toEqual(['rain', 'lightning']);
    expect(types('ada', 'gunes')).toEqual([]);
    expect(types('bataklik', 'bataklik')).toEqual(['fog', 'bubbles', 'fireflies']);
    expect(types('magara', 'magara')).toEqual(['crystalFlicker', 'drip']);
    expect(types('dungeon', 'mesale')).toEqual(['flicker', 'dust']);
    expect(types('sehir-meydani', 'gece')).toEqual(['flicker']);
    expect(types('dag', 'kis')).toEqual(['snow', 'iceGlint']);
    expect(types('dag', 'yaz')).toEqual(['fog']);
    // Görev M: Orman gündüz yaprak, ışık huzmesi, kuş gölgesi; gece yer sisi, soluk toz, tek yaprak (ışık/yanıp sönme yok).
    expect(types('orman', 'orman')).toEqual(['lightShafts', 'fallingLeaves', 'birdShadow']);
    expect(types('orman', 'gece')).toEqual(['groundFog', 'motes', 'fallingLeaves']);
    expect(types('taverna', 'ic-mekan')).toEqual(['flicker', 'flicker', 'dust']);
    expect(types('volkan', 'normal')).toEqual(['lavaGlow', 'sparks', 'heatHaze']);
    expect(types('col', 'aksam')).toEqual(['sandstorm', 'dust']);
  });
  it('HAVA-H3: harita verisinde hava efekti kalmadı (125+ savaş çizmez; hava Game Master\'ın seçimi)', () => {
    const weatherFx = new Set(hava.eski.efektler);
    for (const m of maps) for (const v of m.variants) for (const e of canvasEffects(v.effects ?? [])) expect(weatherFx.has(e.type), `${m.id}/${v.id} ${e.type}`).toBe(false);
    expect(maps.find((m) => m.id === 'ada')?.variants.find((v) => v.id === 'firtina')?.effects).toEqual([]);
  });
  it('Orman gecesinde parlak ya da yanıp sönen efekt yok; sis ve noktalar soluk', () => {
    const night = fxOf('orman', 'gece');
    expect(night.some((e) => ['fireflies', 'flicker', 'lightShafts', 'lightning', 'sparks', 'crystalFlicker'].includes(e.type))).toBe(false);
    for (const e of night) expect(e.params?.alpha ?? 1).toBeLessThanOrEqual(0.55);
    const fog = night.find((e) => e.type === 'groundFog');
    expect(fog?.params?.band?.[0]).toBeGreaterThanOrEqual(0.5); // yer seviyesi
    expect(night.find((e) => e.type === 'fallingLeaves')?.params?.count).toBe(1);
    // Görev M2: en yüksek ayarda bile sis opaklığı 0,4'ü, toz opaklığı verideki değeri (≤ 0,4) aşmaz.
    for (const e of night) {
      if (e.type === 'groundFog') expect(scaledAlpha(e, 'high', 0.12)).toBeLessThanOrEqual(MAX_SCALED_ALPHA);
      if (e.type === 'motes') expect(e.params?.alpha ?? 1).toBeLessThanOrEqual(MAX_SCALED_ALPHA);
    }
  });
  it('Görev M2: Orman güçlü ölçek 1× / 2× / 3,5×; çöl ve volkan eski ölçekte', () => {
    const fx = fxOf;
    for (const e of [...fx('orman', 'orman'), ...fx('orman', 'gece')]) expect(e.scale).toBe('strong');
    for (const [m, v] of [['col', 'gunduz'], ['col', 'aksam'], ['volkan', 'normal'], ['volkan', 'uyuyan-ejderha']] as const) {
      for (const e of fx(m, v)) expect(e.scale).toBeUndefined();
    }
    const leaves = fx('orman', 'orman').find((e) => e.type === 'fallingLeaves') as MapEffect;
    expect([particleCount(10, leaves, 'low'), particleCount(10, leaves, 'medium'), particleCount(10, leaves, 'high')]).toEqual([10, 20, 35]);
    const bird = fx('orman', 'orman').find((e) => e.type === 'birdShadow') as MapEffect;
    const [lo, hi] = scaledInterval(bird, 'high', [20, 45]);
    expect(lo).toBeGreaterThanOrEqual(8);
    expect(hi).toBeLessThanOrEqual(15);
    const shafts = fx('orman', 'orman').find((e) => e.type === 'lightShafts') as MapEffect;
    expect([scaledAlpha(shafts, 'low', 0.08), scaledAlpha(shafts, 'high', 0.08)].map((a) => Math.round(a * 1000) / 1000)).toEqual([0.09, 0.315]);
    // Eski ölçek değişmedi.
    const sand = fx('col', 'aksam')[0] as MapEffect;
    expect(effectiveIntensity(sand, 'high') / sand.intensity).toBeCloseTo(1.5);
  });
  it('parametreler ve yoğunluk ayarı: sayı yoğunlukla ölçeklenir', () => {
    const leaves: MapEffect = { type: 'fallingLeaves', intensity: 0.5, params: { count: 20 } };
    expect([particleCount(10, leaves, 'low'), particleCount(10, leaves, 'medium'), particleCount(10, leaves, 'high')]).toEqual([5, 10, 15]);
    expect(particleCount(10, { type: 'motes', intensity: 1 }, 'medium')).toBe(10);
    expect(particleCount(10, { type: 'motes', intensity: 0.01 }, 'low', 1)).toBe(1);
    expect(effectErrors([{ type: 'fallingLeaves', intensity: 0.5, speed: 9, params: { count: 999, shapes: 7, band: [0.9, 0.2], everySec: [0, 3], alpha: 2 } }], 'x')).toEqual([
      'x efekt 1: hız 0–5 arası sayı olmalı', 'x efekt 1: count 0–400 olmalı', 'x efekt 1: shapes 1–4 olmalı', 'x efekt 1: alpha 0–1 olmalı',
      'x efekt 1: everySec [en az, en çok] olmalı', 'x efekt 1: band [en az, en çok] olmalı',
    ]);
    expect(effectErrors([{ type: 'motes', intensity: 1, scale: 'huge', params: { size: 5 } }], 'x')).toEqual([
      'x efekt 1: scale yalnızca "strong" olabilir', 'x efekt 1: size 1–3 olmalı',
    ]);
  });
  it('doğrulama: bilinmeyen tür, yoğunluk, renk ve nokta', () => {
    expect(effectErrors([{ type: 'confetti', intensity: 2, color: 'red', points: [[2000, 5]] }], 'x')).toEqual([
      'x efekt 1: bilinmeyen tür "confetti"',
      'x efekt 1: yoğunluk 0–1 arası sayı olmalı',
      'x efekt 1: renk "#rrggbb" olmalı',
      'x efekt 1: noktalar görsel içinde [x, y] çiftleri olmalı',
    ]);
    expect(effectErrors(undefined, 'x')).toEqual([]);
  });
  it('zemine bağlı efekt altıgenleri; aynalı haritada noktalar çevrilir', () => {
    const tiles = ['~..', '.f.', '..w'];
    expect(effectHexes('lavaGlow', tiles)).toEqual([{ col: 0, row: 0 }]);
    expect(effectHexes('sparks', tiles)).toEqual([{ col: 0, row: 0 }, { col: 1, row: 1 }]);
    expect(effectHexes('rain', tiles)).toEqual([]);
    expect(effectPoints({ type: 'flicker', intensity: 1, points: [[100, 50]] }, true)).toEqual([{ x: 1180, y: 50 }]);
  });
});
