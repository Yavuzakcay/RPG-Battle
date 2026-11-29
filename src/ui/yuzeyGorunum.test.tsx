/**
 * Kuyruk KQ5 YZ1, Görev YUZEY-HEX-1: yüzey görünümü. Zemin türleri dünya koordinatlı kesintisiz doku (tür başına tek dolgu),
 * tür sınırında statik geçiş maskesi, çizgi yalnız boş zemine bakan dış sınırda; gazlar üstte ayrı organik katman; warning
 * altıgen başına çerçeveli karo. Ayarlar JSON'dan.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import gorunum from '../../data/yuzey-gorunum.json';
import { SURFACE_BLEND, SURFACE_PRIORITY, surfaceLayerOf, surfaceStyle, textureOf, transitionStrip, zoneLook } from './sprites';
import { SurfaceLayer, hexUnionPath, outerEdgePath, type SurfaceItem } from './SpriteZone';
import { blendOpts, blendRaster, featherRaster, groundEdges, hexEdges, valueNoise, type HexGeo, type MaskRaster } from './surfaceMask';
import type { Offset } from '../rules/hex';
import { hexKey } from '../rules/hex';

// Basit altıgen çizimi (sütun-satır odd-q, düz tepe): test için yeterli geometri.
const W = 40;
const center = (h: Offset) => ({ x: h.col * W * 0.75, y: h.row * W * 0.866 + (h.col % 2 ? W * 0.433 : 0) });
const pts = (h: Offset, scale = 1) => {
  const c = center(h);
  return Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i; return `${(c.x + Math.cos(a) * (W / 2) * scale).toFixed(1)},${(c.y + Math.sin(a) * (W / 2) * scale).toFixed(1)}`; }).join(' ');
};
const geo: HexGeo = { hexPoints: pts, hexCenter: center, hexW: W };
const hexes = (n: number, row = 0, from = 0): Offset[] => Array.from({ length: n }, (_, i) => ({ col: from + i, row }));
const water = (hs: Offset[]) => zoneLook({ spellId: 'surface:water', surface: 'water' }, hs)!;
const fire = (hs: Offset[], have?: ReadonlySet<string>) => zoneLook({ spellId: 'surface:fire', surface: 'fire' }, hs, have)!;

const render = (items: SurfaceItem[], animate = true, visible?: ReadonlySet<string>) =>
  renderToStaticMarkup(createElement(SurfaceLayer, { items, animate, visible, hexW: W, base: '/', hexPoints: pts, hexCenter: center }));
/** Rasterda dünya noktasının değeri (0–255). */
const at = (r: MaskRaster, x: number, y: number) => r.data[Math.floor((y - r.y) * (r.ch / r.h)) * r.cw + Math.floor((x - r.x) * (r.cw / r.w))]!;

describe('YZ1 / YUZEY-HEX-1 yüzey görünümü', () => {
  it('ayarlar JSON\'dan: her yüzey türünün stili var; katmanlar: gazlar ayrı, warning işaret, kalanı zemin', () => {
    for (const kind of SURFACE_PRIORITY) {
      const st = surfaceStyle(kind);
      expect(st.dolguOpak, kind).toBeGreaterThan(0); expect(st.dolguOpak, kind).toBeLessThanOrEqual(1);
      expect(st.kenarKalinlik, kind).toBeGreaterThan(0); expect(st.renk, kind).toMatch(/^#/); expect(st.karisim, kind).toBeTruthy();
    }
    expect(surfaceStyle('buz').dolguOpak).toBe((gorunum.tur as Record<string, { dolguOpak: number }>).buz?.dolguOpak);
    expect(surfaceStyle('bilinmeyen-tur').dolguOpak).toBe(gorunum.varsayilan.dolguOpak);
    expect(['sis', 'buhar', 'zehir'].map(surfaceLayerOf)).toEqual(['gaz', 'gaz', 'gaz']);
    expect(surfaceLayerOf('warning')).toBe('isaret');
    expect(['su', 'buz', 'yag', 'gres', 'alev', 'ag'].map(surfaceLayerOf)).toEqual(Array(6).fill('zemin'));
    expect(zoneLook({ spellId: 'surface:warning', surface: 'warning' }, hexes(1))?.layer).toBe('isaret');
    expect(zoneLook({ spellId: 'fog-cloud' }, hexes(1))?.layer).toBe('gaz');
  });

  it('doku: su `doku` kaydından (su-havuz tek kare, 2×2 ayna), diğerleri sprite\'lardan geçici desen; alev 3 kare; kayıt değişince yeni dosya', () => {
    expect(water(hexes(1)).texture).toMatchObject({ kind: 'dosya', frames: ['efekt/efekt-su-havuz.webp'], mirror: true, cut: [0, 0, 320, 235] });
    const ice = zoneLook({ spellId: 'surface:ice', surface: 'ice' }, hexes(1))!.texture!;
    expect(ice.kind).toBe('yama'); expect(ice.frames).toHaveLength(1);
    expect(fire(hexes(1)).texture!.frames).toHaveLength(3);
    // Aşama 2: yalnız eşlemedeki `doku` değişir (dosya ya da kareler), çizici aynı yerden okur.
    const t = textureOf({ sprites: ['yuzey-alev-1'], doku: { dosya: ['sprites/doku-alev-1', 'sprites/doku-alev-2', 'sprites/doku-alev-3'], karo: 3 } }, [{ name: 'yuzey-alev-1' }], true)!;
    expect(t).toEqual({ kind: 'dosya', frames: ['sprites/doku-alev-1.webp', 'sprites/doku-alev-2.webp', 'sprites/doku-alev-3.webp'], tileHex: 3, mirror: false });
    expect(textureOf({ sprites: [] }, [], false)).toBeNull();
  });

  it('zemin: tür başına tek dünya koordinatlı desen dolgusu; aynı türün iki alanı tek yüzey', () => {
    const html = render([{ id: 'a', look: water(hexes(2)), hexes: hexes(2) }, { id: 'b', look: water(hexes(2, 0, 2)), hexes: hexes(2, 0, 2) }]);
    expect(html).toContain('patternUnits="userSpaceOnUse"');
    expect(html.match(/class="surface-zone kind-su"/g)).toHaveLength(1);
    expect(html).toContain('data-zone="a b"');
    expect(html).toContain(`fill-opacity="${surfaceStyle('su').dolguOpak}"`);
    expect(html).not.toContain('filter'); // bulanık hale yok
  });

  it('kenar çizgisi yalnız boş zemine bakan dış sınırda: tür sınırında çizgi yok', () => {
    const w = hexes(1), f = [{ col: 1, row: 0 }];
    const html = render([{ id: 'w', look: water(w), hexes: w }, { id: 'f', look: fire(f), hexes: f }]);
    const segs = [...html.matchAll(/<path d="([^"]*)"[^>]*class="surface-edge"/g)].map((m) => (m[1]!.match(/M/g) ?? []).length);
    expect(segs.reduce((a, b) => a + b, 0)).toBe(10); // iki altıgen 12 kenar − ortak kenar (iki yanda) = 10
    const ed = groundEdges(new Map([['su', w], ['alev', f]]), ['su', 'alev'], geo);
    expect(ed.get('alev')!.over).toHaveLength(1); expect(ed.get('su')!.under).toHaveLength(1);
    expect(ed.get('su')!.outer).toHaveLength(5);
  });

  it('YZ1 yardımcıları: birleşim tek yol, dış kenar sayımı aynı', () => {
    const hs = hexes(2);
    const owner = new Map(hs.map((h) => [hexKey(h), 'a']));
    const segs = (d: string) => (d.match(/M/g) ?? []).length;
    expect(segs(outerEdgePath([hs[0]!], new Map([[hexKey(hs[0]!), 'a']]), 'a', pts, center, W))).toBe(6);
    expect(segs(outerEdgePath(hs, owner, 'a', pts, center, W))).toBe(10);
    expect(hexUnionPath(hs, pts).match(/Z/g)).toHaveLength(2);
    expect(hexEdges({ col: 0, row: 0 }, geo).filter((e) => e.n).length).toBe(6);
  });

  it('geçiş maskesi: üstteki tür kendi içinde 1, ortak kenarda ≈ yarı (gürültü payıyla), komşunun derininde 0; alttaki tür üstün altına uzanır', () => {
    const w = hexes(1), f = [{ col: 1, row: 0 }];
    const ed = groundEdges(new Map([['su', w], ['alev', f]]), ['su', 'alev'], geo);
    const o = { ...blendOpts(geo, SURFACE_BLEND), scale: 1 };
    const top = blendRaster(f, ed.get('alev')!, geo, o)!;
    const low = blendRaster(w, ed.get('su')!, geo, o)!;
    const cf = center(f[0]!), cw = center(w[0]!);
    const e = ed.get('alev')!.over[0]!;
    const mid = { x: (e.a[0] + e.b[0]) / 2, y: (e.a[1] + e.b[1]) / 2 };
    expect(at(top, cf.x, cf.y)).toBe(255);
    expect(at(top, cw.x - W * 0.3, cw.y)).toBe(0);
    const m = at(top, mid.x, mid.y) / 255;
    expect(Math.abs(m - 0.5)).toBeLessThanOrEqual(SURFACE_BLEND.gurultu / SURFACE_BLEND.genislik + 0.05);
    expect(at(low, cw.x, cw.y)).toBe(255);
    expect(at(low, mid.x + (cf.x - mid.x) * 0.3, mid.y + (cf.y - mid.y) * 0.3)).toBe(255); // alev söndüğü yerde su altta
    // Başka türe komşusu olmayan zeminde maske yok (sert sınır, kırpma gerekmez).
    expect(blendRaster(w, { outer: [], over: [], under: [] }, geo, o)).toBeNull();
    expect(valueNoise(12.5, 7.25, 10)).toBe(valueNoise(12.5, 7.25, 10));
  });

  it('gaz: zeminin üstünde ayrı katman (zemin sahipliğini silmez), yumuşak kenar maskesi içte 1 dışta 0', () => {
    const w = hexes(3), g = hexes(2);
    const html = render([{ id: 'su', look: water(w), hexes: w }, { id: 'sis', look: zoneLook({ spellId: 'fog-cloud' }, g)!, hexes: g }]);
    expect(html.indexOf('data-layer="zemin"')).toBeLessThan(html.indexOf('data-layer="gaz"'));
    expect(html).toContain('data-zone="su"'); expect(html).toContain('data-zone="sis"');
    const one = [{ col: 2, row: 2 }];
    const outer = hexEdges(one[0]!, geo).map((x) => ({ a: x.a, b: x.b, own: one[0]!, nb: x.n }));
    const r = featherRaster(one, outer, geo, { inner: W * 0.4, outer: W * 0.14, noise: 0, noiseStep: 10, scale: 1 })!;
    const c = center(one[0]!);
    expect(at(r, c.x, c.y)).toBe(255);
    expect(at(r, c.x + W * 0.95, c.y)).toBe(0);
  });

  it('warning: altıgen başına çerçeveli karo; sprite yoksa şerit desenli yer tutucu, görünmeyen altıgen çizilmez', () => {
    const hs = hexes(3);
    // Dosya yokken (EFEKT-BAGLA'dan beri yuzey-warning-1 depoda; boş küme dosyasız durumu sınar).
    const look = zoneLook({ spellId: 'surface:warning', surface: 'warning' }, hs, new Set())!;
    expect(look.patches).toEqual([]);
    const html = render([{ id: 'w', look, hexes: hs }], true, new Set(['0,0', '1,0']));
    expect(html).toContain('data-layer="isaret"');
    expect(html.match(/-serit\)"/g)).toHaveLength(2);
    const withSprite = zoneLook({ spellId: 'surface:warning', surface: 'warning' }, hs, new Set(['yuzey-warning-1']))!;
    expect(render([{ id: 'w', look: withSprite, hexes: hs }])).toContain('href="/sprites/yuzey-warning-1.webp"');
  });

  it('özel geçiş şeridi kancası: dosya varsa çift (iki yönde) bulunur, yoksa null (genel maske)', () => {
    expect(transitionStrip('su', 'buz', new Set())).toBeNull();
    expect(transitionStrip('buz', 'su', new Set(['yuzey-gecis-su-buz']))).toEqual({ name: 'yuzey-gecis-su-buz', first: 'su' });
    expect(transitionStrip('alev', 'gres', new Set(['yuzey-gecis-yag-alev']))?.name).toBe('yuzey-gecis-yag-alev');
  });

  it('animasyon: alev 3 kare döngüsü, su nabız; hareketi azalt/Efekt animasyonu kapalıyken tek kare ve statik', () => {
    const on = render([{ id: 'f', look: fire(hexes(2)), hexes: hexes(2) }, { id: 'w', look: water(hexes(2, 2)), hexes: hexes(2, 2) }], true);
    expect(on.match(/class="cyc cyc3"/g)).toHaveLength(3);
    expect(on).toContain('anim-nabiz');
    const off = render([{ id: 'f', look: fire(hexes(2)), hexes: hexes(2) }, { id: 'w', look: water(hexes(2, 2)), hexes: hexes(2, 2) }], false);
    expect(off).not.toContain('anim-'); expect(off).not.toContain('cyc'); expect(off).not.toContain('drift-a');
  });

  it('yedek: sprite yoksa düz renk dolgu ve dış kenar yine çizilir, doku deseni yok', () => {
    const look = fire(hexes(2), new Set());
    expect(look.patches).toEqual([]); expect(look.texture).toBeNull();
    const html = render([{ id: 'f', look, hexes: hexes(2) }]);
    expect(html).toContain('surface-fill'); expect(html).toContain('surface-edge'); expect(html).not.toContain('<pattern');
  });

  it('çakışma: zemin katmanında aynı altıgende yalnız yüksek öncelikli tür (alev su üstünde)', () => {
    const html = render([{ id: 'su', look: water(hexes(2)), hexes: hexes(2) }, { id: 'alev', look: fire(hexes(1)), hexes: hexes(1) }]);
    expect(html).toContain('data-zone="alev"'); expect(html).toContain('data-zone="su"');
    expect(html.indexOf('kind-su')).toBeLessThan(html.indexOf('kind-alev')); // alt tür önce çizilir
  });
});
