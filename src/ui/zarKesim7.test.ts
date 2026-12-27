/**
 * Görev ZAR-KESIM-7: dış çizgiden kesim (`outlineSegment`) ve cam pikseli. Kesim yapay sayfayla sınanır (yumuşak geçişli parıltı,
 * keskin kenarlı zarlar). Yedi set dışındaki 73 setin çıktısı bayt bayt aynı: dosyalar çizilmez, yalnız özetleri karşılaştırılır.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import kesim from '../../data/zar-kesim.json';
// @ts-ignore: saf JS betik kütüphanesi (tür bildirimi yok)
import * as lib from '../../scripts/lib/zar-kesim.mjs';
import ozet from './zarOzet.json';

const SEVEN = ['dusman-iblis', 'dusman-lich', 'irk-celestial', 'item-kum-saati', 'sinif-cleric', 'sinif-druid', 'sinif-paladin'];
const W = 760, H = 160, R = 30, GLOW = 24;
type Rgb = [number, number, number];
const BG: Rgb = [255, 0, 255];

/** Yedi daire zar: 4 px koyu çizgi, açık iç, çevresinde zemine yumuşakça karışan sarı parıltı; `extra` üstüne çizilir. */
function glowSheet(extra: (x: number, y: number) => Rgb | null = () => null): Uint8Array {
  const d = new Uint8Array(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let dist = Infinity;
    for (let k = 0; k < 7; k++) dist = Math.min(dist, Math.hypot(x - (60 + k * 100), y - 90));
    const a = Math.max(0, 1 - (dist - R) / GLOW);
    const glow = BG.map((v, c) => Math.round(v + (([255, 230, 120] as const)[c as 0 | 1 | 2] - v) * a)) as Rgb;
    d.set(extra(x, y) ?? (dist <= R - 4 ? [200, 200, 215] : dist <= R ? [0, 0, 0] : glow), (y * W + x) * 3);
  }
  return d;
}

describe('ZAR-KESIM-7: dış çizgiden kesim', () => {
  it('parıltının tamamı zemin: zar dış çizgisinde biter, içi dolu kalır', () => {
    const r = lib.outlineSegment(glowSheet(), W, H);
    expect(r.ok).toBe(true);
    for (const p of r.kept) {
      expect(p.maxX - p.minX + 1).toBeLessThanOrEqual(2 * R + 3);
      expect(p.count).toBeGreaterThan(Math.PI * R * R * 0.95);
    }
  });
  it('çizginin dışına taşan keskin parça kalır; `kopuk` renkli ayrık uç zara katılır, başka renk atılır', () => {
    const horn = (x: number, y: number): Rgb | null => (x >= 56 && x < 64 && y >= 40 && y < 62 ? [90, 70, 60]
      : x >= 56 && x < 64 && y >= 22 && y < 30 ? [40, 250, 120]
      : x >= 156 && x < 164 && y >= 22 && y < 30 ? [180, 200, 60] : null);
    const plain = lib.outlineSegment(glowSheet(horn), W, H);
    expect(plain.kept[0].minY).toBeGreaterThanOrEqual(40);
    expect(plain.kept[0].minY).toBeLessThanOrEqual(43);
    const flame = lib.outlineSegment(glowSheet(horn), W, H, { kopuk: { g: [190, 255], gr: 60, gb: 40 } });
    expect(flame.kept[0].minY).toBeLessThanOrEqual(25);
    expect(flame.kept[1].minY).toBeGreaterThan(50);
  });
  it('cam: macenta açık mavi yarı saydam olur; kum ve altın çizgi aynen', () => {
    const cam = kesim.cizgi['item-kum-saati'].cam;
    const [r, g, b, a] = lib.glassPixel(230, 90, 230, cam);
    expect(b).toBeGreaterThan(r); expect(g).toBeGreaterThan(r); expect(a).toBeLessThan(255);
    for (const keep of [[250, 210, 110], [200, 120, 50], [120, 50, 30]]) expect(lib.glassPixel(...keep, cam)).toBeNull();
  });
});

describe('ZAR-KESIM-7: öteki setler', () => {
  it('dış çizgiden kesim yalnız yedi sette', () => {
    expect(Object.keys(kesim.cizgi).sort()).toEqual(SEVEN);
  });
  it('73 setin görselleri bayt bayt aynı', () => {
    const sets = Object.entries(ozet.setler);
    expect(sets.length).toBe(73);
    const changed = sets.filter(([theme, sha]) => {
      const h = createHash('sha256');
      for (const die of lib.NAMES) h.update(readFileSync(`public/zarlar/${theme}/${die}.webp`));
      return h.digest('hex') !== sha;
    });
    expect(changed.map(([theme]) => theme)).toEqual([]);
  });
});
