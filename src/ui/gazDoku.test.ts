/**
 * Görev YUZEY-GAZ-DOKU: gaz dokusu kesiminin saf hesabı (scripts/lib/gaz-doku.mjs). Görsel dosyası okunmaz: bellekte
 * dikişsiz sentetik desen (tam sayı periyotlu dalgalar) üretilir. Dikiş/döşeme: her kesim kendi başına kesintisiz döşenir
 * (kenar farkı ≈ iç komşu farkı); seyrek ⊆ yoğun; koyu taban saydam, açık dalga görünür; kenar onarımı sarmayı kapatır.
 */
import { describe, expect, it } from 'vitest';
import cfg from '../../data/gaz-doku.json';

import * as L from '../../scripts/lib/gaz-doku.mjs';

const S = 64;
/** Dikişsiz desen: koyu taban + yeşilimsi açık dalgalar (periyotlar S'yi tam böler). */
function pattern(seamY = false): Buffer {
  const out = Buffer.alloc(S * S * 3);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const v = 0.5 + 0.25 * Math.sin((2 * Math.PI * x * 2) / S) + 0.25 * Math.sin((2 * Math.PI * (x + 2 * y)) / S);
    const b = 20 + 200 * v * v + (seamY ? (y / S) * 80 : 0);
    const i = (y * S + x) * 3;
    out[i] = Math.min(255, b * 0.6); out[i + 1] = Math.min(255, b); out[i + 2] = Math.min(255, b * 0.4);
  }
  return out;
}

describe('YUZEY-GAZ-DOKU gaz dokusu kesimi', () => {
  it('ayarlar: dört gaz, iki yoğunluk (seyrek eşiği yüksek), en az 4 farklı kesim', () => {
    expect(Object.keys(cfg.gazlar).sort()).toEqual(['buhar', 'duman', 'sis', 'zehir']);
    for (const [k, o] of Object.entries(cfg.gazlar)) expect(o.seyrek.esik[0]!, k).toBeGreaterThan(o.yogun.esik[0]!);
    expect(cfg.kesimler.length).toBeGreaterThanOrEqual(4);
    expect(new Set(cfg.kesimler.map((c) => JSON.stringify([c.kay, c.dondur, c.ayna]))).size).toBe(cfg.kesimler.length);
  });

  it('parlaklık → alfa: koyu taban ≈ saydam, açık dalga görünür; seyrek her pikselde yoğundan az; renk korunur', () => {
    const rgb = pattern();
    const range = L.lumPercentiles(rgb, cfg.yuzdelik);
    const o = { ...cfg.gazlar.zehir, kontrast: 1, aydinlat: 0, karart: 0, doygunluk: 1 };
    const sp = L.gasAlpha(rgb, S, S, { ...o, ...o.seyrek }, range), de = L.gasAlpha(rgb, S, S, { ...o, ...o.yogun }, range);
    let dark = 0, bright = 0;
    for (let i = 0; i < S * S; i++) {
      expect(sp[i * 4 + 3]!).toBeLessThanOrEqual(de[i * 4 + 3]!);
      const g = rgb[i * 3 + 1]!;
      if (g < 40) dark = Math.max(dark, de[i * 4 + 3]!);
      if (g > 200) { bright = Math.max(bright, sp[i * 4 + 3]!); expect(de[i * 4 + 1]).toBe(rgb[i * 3 + 1]); }
    }
    expect(dark).toBeLessThan(40);
    expect(bright).toBeGreaterThan(180);
  });

  it('dikiş/döşeme: her kesim kendi başına kesintisiz (kenar ≈ iç); kesimler birbirinden farklı', () => {
    const rgb = pattern();
    const o = cfg.gazlar.buhar;
    const rgba = L.gasAlpha(rgb, S, S, { ...o, ...o.yogun }, L.lumPercentiles(rgb, cfg.yuzdelik));
    const outs = cfg.kesimler.map((c) => L.applyCut(rgba, S, 4, c));
    for (const px of outs) {
      const r = L.seamRatioRgba(px, S, S);
      expect(r.x).toBeLessThan(1.6); expect(r.y).toBeLessThan(1.6);
    }
    expect(new Set(outs.map((p) => Buffer.from(p).toString('base64'))).size).toBe(outs.length);
  });

  it('kenar onarımı: üst↔alt dikişli kaynağın sarması kesintisizleşir, iç kısım aynen kalır', () => {
    const raw = pattern(true);
    expect(L.seamRatioRgb(raw, S, S).y).toBeGreaterThan(cfg.dikisOnarim.esik);
    const healed = L.healSeams(raw, S, ['y'], cfg.dikisOnarim.bant);
    expect(L.seamRatioRgb(healed, S, S).y).toBeLessThan(1.6);
    const mid = (S / 2) * S * 3;
    expect(healed.subarray(mid, mid + S * 3)).toEqual(raw.subarray(mid, mid + S * 3));
  });
});
