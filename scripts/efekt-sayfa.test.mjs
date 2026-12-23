// Görev E1: efekt sayfası kesim yardımcıları (parlaklık alfası, karanlık kesim, oluk koşuları).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { pulse } from './efekt-canlandir.mjs';
import { cornerColor, cuts, e2Text, effectRecord, fanFrame, gutterRuns, keepsFile, keyPixel, lumAlpha, objectMask } from './efekt-sayfa.mjs';

describe('efekt sayfası kesimi', () => {
  it('parlaklık alfası: (max − 12) / 243, 0..1', () => {
    expect(lumAlpha(0, 0, 0)).toBe(0);
    expect(lumAlpha(12, 5, 3)).toBe(0);
    expect(lumAlpha(255, 0, 0)).toBe(1);
    expect(lumAlpha(10, 133, 20)).toBeCloseTo(121 / 243);
  });
  it('karanlık kesim beklenen sınıra en yakın karanlık çizgiden', () => {
    // 3 parça, sınırlar 30 ve 60 civarında karanlık (0), arası parlak; 28 ve 63'te boşluk.
    const p = Array.from({ length: 90 }, (_, i) => (i === 28 || i === 27 || i === 29 || i === 62 || i === 63 || i === 64 ? 0 : 200));
    expect(cuts(p, 3)).toEqual([[0, 28], [28, 63], [63, 90]]);
  });
  it('oluk: tek tonlu ince gri çizgi; kalın tek tonlu bant içerik sayılır', () => {
    const min = [30, 30, 5, 5, 5, ...Array(30).fill(4), 30, 30, ...Array(30).fill(4), 30];
    expect(gutterRuns(min)).toEqual([[2, 35], [37, 67]]);
    const band = [30, ...Array(25).fill(4), ...Array(20).fill(40), ...Array(25).fill(4), 30];
    const flat = band.map(() => 1);
    expect(gutterRuns(band, 15, flat)).toEqual([[1, 71]]);
  });
});

/**
 * Kesim → kayıt gidiş-dönüşü: her kayıt kesim tablosundan (`effectRecord`) yeniden üretilir; görselden gelen değerler (kare sayısı, en,
 * boy) kaydın kendisinden alınır. Kayda elle eklenip kesim tablosunda olmayan alan (eski `alfa`/`ton` gibi) tam kesimde kaybolurdu: burada
 * fark olarak yakalanır. `data/efekt-e2.json` metni bayt bayt aynı çıkmalı (tam kesimden sonra `git diff` boş).
 */
describe('kesim → kayıt gidiş-dönüşü (alan kaybı yok)', () => {
  const T = JSON.parse(fs.readFileSync('data/efekt-kesim.json', 'utf8'));
  const regen = (recs) => Object.fromEntries(Object.entries(recs).map(([name, rec]) => {
    const spec = T.sayfalar[rec.kaynak];
    if (!spec) throw new Error(`${name}: kaynak sayfa kesim tablosunda yok (${rec.kaynak})`);
    return [name, effectRecord(rec.kaynak, spec, name.replace(/^efekt-/, ''), { frames: { length: rec.kare }, fw: rec.en, fh: rec.boy })];
  }));
  it('data/efekt-e2.json: her kayıt kesim tablosundan aynı alanlar ve sırayla; dosya metni aynı', () => {
    const text = fs.readFileSync('data/efekt-e2.json', 'utf8');
    const e2 = JSON.parse(text);
    const again = regen(e2.efektler);
    for (const [name, rec] of Object.entries(e2.efektler)) expect(JSON.stringify(again[name]), name).toBe(JSON.stringify(rec));
    expect(e2Text(again, e2.simgeler)).toBe(text);
  });
  it('deprem yarığının alfa/ton alanları kesim tablosundan gelir', () => {
    const rec = JSON.parse(fs.readFileSync('data/efekt-e2.json', 'utf8')).efektler['efekt-zemin-deprem-yarigi'];
    expect(T.sayfalar[rec.kaynak].alfa['zemin-deprem-yarigi']).toBe(0.64);
    expect(rec).toMatchObject({ alfa: 0.64, ton: ['#28120e', '#802c16'] });
  });
  it('koru: ham sayfadan üretilemeyen şeridin var olan dosyası toplu kesimde yazılmaz', () => {
    const spec = T.sayfalar['efekt-tek-kare-3'];
    expect(keepsFile(spec, 'rozet-hipnoz', 'public/efekt/efekt-rozet-hipnoz.webp')).toBe(true);
    expect(keepsFile(spec, 'rozet-hipnoz', 'public/efekt/yok.webp')).toBe(false);
    expect(keepsFile(spec, 'rozet-uyku', 'public/efekt/efekt-rozet-uyku.webp')).toBe(false);
    for (const s of Object.values(T.sayfalar)) for (const ad of s.koru ?? []) expect(s.adlar, ad).toContain(ad);
  });
  it('data/sprite-esleme.json efektler: her kayıt kesim tablosundan aynı', () => {
    const recs = JSON.parse(fs.readFileSync('data/sprite-esleme.json', 'utf8')).efektler;
    const again = regen(recs);
    for (const [name, rec] of Object.entries(recs)) expect(JSON.stringify(again[name]), name).toBe(JSON.stringify(rec));
  });
});

describe('EFEKT-KESIM-1b: ışın şeridinden yelpaze konisi', () => {
  it('çıkış ince, uç geniş; ışınlar arasında boşluk var', () => {
    const S = 128;
    const f = fanFrame(Buffer.alloc(32 * 8 * 4, 255), 32, 8, S, { aci: [-17, 0, 17], bas: 0.006, son: 0.14, us: 1.3 });
    expect(f.length).toBe(S * S * 4);
    // Sütundaki dolu bölümler (alfa > 40).
    const runs = (x) => { const r = []; let n = 0; for (let y = 0; y < S; y++) { if (f[(y * S + x) * 4 + 3] > 40) n++; else if (n) { r.push(n); n = 0; } } return n ? [...r, n] : r; };
    expect(runs(Math.round(S * 0.7))).toHaveLength(3);
    const sum = (x) => runs(x).reduce((a, b) => a + b, 0);
    expect(sum(Math.round(S * 0.12))).toBeLessThan(S * 0.1);
    expect(sum(Math.round(S * 0.7))).toBeGreaterThan(sum(Math.round(S * 0.12)) * 3);
  });
});

describe('EFEKT-KESIM-2: renkli zemin anahtarı', () => {
  const bg = [255, 100, 172];
  it('zemin köşelerden; zemin saydam, siyah damar ve parlak camgöbeği opak, yarı saydamda pembe kalmaz', () => {
    const w = 20; const data = Buffer.alloc(w * w * 3); for (let i = 0; i < w * w; i++) data.set(i === 210 ? [0, 0, 0] : bg, i * 3);
    expect(cornerColor({ data, w, h: w })).toEqual(bg);
    expect(keyPixel(bg, bg)[3]).toBe(0);
    expect(keyPixel([252, 103, 170], bg)[3]).toBe(0);
    expect(keyPixel([0, 0, 0], bg)).toEqual([0, 0, 0, 1]);
    expect(keyPixel([90, 230, 255], bg)[3]).toBe(1);
    const [r, g, b, a] = keyPixel([128, 50, 86], bg, { alt: 0.08, kazanc: 1.35, kirmizi: false });
    expect(a).toBeGreaterThan(0.5);
    expect(Math.max(r, g, b)).toBeLessThan(80);
    expect(r).toBeLessThanOrEqual(g);
  });
});

describe('EFEKT-KESIM-2: opak nesne maskesi ve nabız', () => {
  const W = 40;
  // Ortada koyu gri kaya (15..24), sağında doygun turuncu parıltı, solda tek piksellik gri toz.
  const px = (i) => { const x = i % W; const y = Math.floor(i / W); if (x >= 15 && x < 25 && y >= 15 && y < 25) return x === 20 && y === 20 ? [0, 0, 0] : [60, 58, 55]; if (x >= 28 && x < 34 && y >= 15 && y < 25) return [250, 120, 10]; return x === 5 && y === 5 ? [90, 90, 90] : [0, 0, 0]; };
  it('koyu gövde opak, delik dolu; doygun parıltı ve toz maskede değil', () => {
    const m = objectMask(px, W, W, { esik: 34, doy: 0.3, enAz: 20, doldur: true, yumusat: 0 });
    expect([m[17 * W + 17], m[20 * W + 20], m[20 * W + 30], m[5 * W + 5]]).toEqual([1, 1, 0, 0]);
  });
  it('dışbükey zarf boş parçayı doldurmaz; nabız kare sayısını ve boyu korur', () => {
    expect(Math.max(...objectMask(() => [0, 0, 0], W, W, { esik: 34, kabuk: true, yumusat: 1 }))).toBe(0);
    const f = pulse([Buffer.alloc(W * W * 4, 200), Buffer.alloc(W * W * 4, 200), Buffer.alloc(W * W * 4, 200), Buffer.alloc(W * W * 4, 200)], W, W, { olcek: 0.03, sonuk: 0.3 });
    const mid = (20 * W + 20) * 4 + 3;
    expect(f.map((x) => x.length)).toEqual(Array(4).fill(W * W * 4));
    expect(f[1][mid]).toBeGreaterThan(f[3][mid]);
  });
});
