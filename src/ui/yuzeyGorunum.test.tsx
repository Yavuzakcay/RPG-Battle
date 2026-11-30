/**
 * Kuyruk KQ5 YZ1, Görev YUZEY-HEX-1: yüzey görünümü. Zemin türleri dünya koordinatlı kesintisiz doku (tür başına tek dolgu),
 * tür sınırında statik geçiş maskesi, çizgi yalnız boş zemine bakan dış sınırda; gazlar üstte ayrı organik katman; warning
 * altıgen başına çerçeveli karo. Ayarlar JSON'dan. Görev YUZEY-HEX-2: katmanlı doku (taban + iç/oran üst katmanları, eksen
 * başına ayna), su↔buz dikey geçiş şeridi.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import gorunum from '../../data/yuzey-gorunum.json';
import { SURFACE_BLEND, SURFACE_PRIORITY, gasMotionOf, overlayIndexOf, surfaceLayerOf, surfaceStyle, textureOf, transitionStrip, zoneLook } from './sprites';
import { SurfaceLayer, hexUnionPath, outerEdgePath, type SurfaceItem } from './SpriteZone';
import { blendOpts, blendRaster, featherRaster, groundEdges, hexEdges, valueNoise, type HexGeo, type MaskRaster } from './surfaceMask';
import type { Offset } from '../rules/hex';
import { hexKey, neighbors } from '../rules/hex';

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
const fire = (hs: Offset[], have?: ReadonlySet<string>, haveDoku?: ReadonlySet<string>) => zoneLook({ spellId: 'surface:fire', surface: 'fire' }, hs, have, haveDoku)!;

const render = (items: SurfaceItem[], animate = true, visible?: ReadonlySet<string>) =>
  renderToStaticMarkup(createElement(SurfaceLayer, { items, animate, visible, hexW: W, base: '/', hexPoints: pts, hexCenter: center }));
/** Rasterda dünya noktasının değeri (0–255). */
const at = (r: MaskRaster, x: number, y: number) => r.data[Math.floor((y - r.y) * (r.ch / r.h)) * r.cw + Math.floor((x - r.x) * (r.cw / r.w))]!;

describe('YZ1 / YUZEY-HEX-1 yüzey görünümü', () => {
  it('ayarlar JSON\'dan: her yüzey türünün stili var; katmanlar: gazlar ayrı, warning işaret, kalanı zemin', () => {
    for (const kind of SURFACE_PRIORITY) {
      const st = surfaceStyle(kind);
      // YUZEY-HEX-2: ağ saydam bindirme (taban dolgusu 0, zemini kapatmaz); diğerleri taban renkli.
      if (kind === 'ag') expect(st.dolguOpak).toBe(0); else expect(st.dolguOpak, kind).toBeGreaterThan(0);
      expect(st.dolguOpak, kind).toBeLessThanOrEqual(1);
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

  it('doku (YUZEY-HEX-2): katmanlı doku listeden; taban + seçimli üst katmanlar, eksen başına ayna; dosya yoksa eski yol', () => {
    const doku = (n: string) => `sprites/doku/yuzey-${n}.webp`;
    expect(water(hexes(1)).texture).toEqual({ kind: 'dosya', frames: [doku('su-1')], tileHex: 3, mirror: 'y', overlays: [{ file: doku('su-2'), mirror: 'y', rule: 'oran', oran: 0.5 }] });
    const ice = zoneLook({ spellId: 'surface:ice', surface: 'ice' }, hexes(1))!.texture!;
    expect(ice).toMatchObject({ frames: [doku('buz-1')], overlays: [{ file: doku('buz-2'), rule: 'ic' }] });
    const oil = zoneLook({ spellId: 'surface:oil', surface: 'oil' }, hexes(1))!.texture!;
    expect(oil).toMatchObject({ frames: [doku('yag-karanlik')], overlays: [{ file: doku('yag-canli'), rule: 'ic' }] });
    const f = fire(hexes(1)).texture!;
    expect(f).toMatchObject({ frames: [doku('alev-1')], overlays: [{ file: doku('alev-2'), rule: 'oran' }, { file: doku('alev-3'), rule: 'oran' }] });
    if (f.kind === 'dosya') expect(f.overlays![1]!.oran).toBeLessThan(f.overlays![0]!.oran); // alev-3 seyrek
    for (const k of ['grease', 'web'] as const) expect(zoneLook({ spellId: k }, hexes(1))!.texture).toMatchObject({ kind: 'dosya', overlays: [{ rule: 'oran' }] });
    // Doku listesinde yoksa: taban eksikse eski yol (sprite'lardan geçici desen), yalnız üst katman eksikse o katman atlanır.
    expect(fire(hexes(1), undefined, new Set()).texture!.kind).toBe('yama');
    expect(fire(hexes(1), undefined, new Set(['doku/yuzey-alev-1', 'doku/yuzey-alev-3'])).texture).toMatchObject({ frames: [doku('alev-1')], overlays: [{ file: doku('alev-3') }] });
    // Eski tek dosya kaydı aynen (kareler, kesit, ayna).
    const t = textureOf({ sprites: ['yuzey-alev-1'], doku: { dosya: ['sprites/doku-alev-1', 'sprites/doku-alev-2', 'sprites/doku-alev-3'], karo: 3 } }, [{ name: 'yuzey-alev-1' }], true)!;
    expect(t).toEqual({ kind: 'dosya', frames: ['sprites/doku-alev-1.webp', 'sprites/doku-alev-2.webp', 'sprites/doku-alev-3.webp'], tileHex: 3, mirror: false });
    expect(textureOf({ sprites: [] }, [], false)).toBeNull();
  });

  it('üst katman seçimi: iç (6 komşusu aynı tür) buz-2 / canlı yağ, kenar taban; oran dünya koordinatından deterministik', () => {
    const blob = [{ col: 2, row: 2 }, ...neighbors({ col: 2, row: 2 })];
    const keys = new Set(blob.map(hexKey));
    const ice = zoneLook({ spellId: 'surface:ice', surface: 'ice' }, blob)!.texture;
    expect(overlayIndexOf(ice, { col: 2, row: 2 }, keys, neighbors)).toBe(0);
    for (const h of neighbors({ col: 2, row: 2 })) expect(overlayIndexOf(ice, h, keys, neighbors)).toBe(-1);
    const wtex = water(hexes(1)).texture;
    const big = Array.from({ length: 400 }, (_, i) => ({ col: i % 20, row: Math.floor(i / 20) }));
    const picks = big.map((h) => overlayIndexOf(wtex, h, new Set(), neighbors));
    expect(picks).toEqual(big.map((h) => overlayIndexOf(wtex, h, new Set(), neighbors)));
    const share = picks.filter((j) => j === 0).length / picks.length;
    expect(share).toBeGreaterThan(0.4); expect(share).toBeLessThan(0.6);
    const fl = fire(hexes(1)).texture;
    const fp = big.map((h) => overlayIndexOf(fl, h, new Set(), neighbors));
    expect(fp.filter((j) => j === 1).length).toBeLessThan(fp.filter((j) => j === 0).length); // alev-3 alev-2'den seyrek
  });

  it('üst katman çizimi: desen + seçili altıgenlerde maske/kırpma; eksen başına ayna desen boyunda', () => {
    const blob = [{ col: 2, row: 2 }, ...neighbors({ col: 2, row: 2 })];
    const html = render([{ id: 'b', look: zoneLook({ spellId: 'surface:ice', surface: 'ice' }, blob)!, hexes: blob }], false);
    expect(html).toContain('data-overlay="0"');
    expect(html).toContain('href="/sprites/doku/yuzey-buz-2.webp"');
    // y aynası: desen boyu 2 × karo, eni 1 × karo.
    expect(html).toContain(`width="${W * 3}" height="${W * 6}"`);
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

  it('gaz dokusu (YUZEY-GAZ-DOKU): renk + parçalar tek gaz maskesinde; altıgen başına tek parça deseni, eski kök sprite yok', () => {
    // Çiçek (merkez + 6 komşu): merkez yoğun parça, halka seyrek parçalar; tuvalsiz ortamda parça başına sert kırpma.
    const c = { col: 4, row: 4 };
    const flower = [c, ...neighbors(c)];
    const html = render([{ id: 'sis', look: zoneLook({ spellId: 'fog-cloud' }, flower)!, hexes: flower }]);
    expect(html).toContain('data-gas="doku"');
    expect(html).not.toContain('sprites/yuzey-sis');
    for (let n = 1; n <= 4; n++) expect(html).toContain(`href="/sprites/doku/gaz-sis-yogun-${n}.webp"`);
    const pieces = [...html.matchAll(/data-piece="(\d+)"/g)].map((m) => Number(m[1]));
    expect(pieces.some((j) => j >= 4)).toBe(true); // merkez yoğun
    expect(pieces.some((j) => j < 4)).toBe(true); // kenar seyrek
    expect(new Set(pieces).size).toBe(pieces.length); // parça başına tek grup
    // Doku dosyası yoksa: yalnız taban rengi (yama da yok, gazın sprite listesi boş).
    const flat = render([{ id: 'sis', look: zoneLook({ spellId: 'fog-cloud' }, flower, new Set(), new Set())!, hexes: flower }]);
    expect(flat).not.toContain('data-gas="doku"'); expect(flat).not.toContain('<image');
    expect(flat).toContain('data-zone="sis"');
  });

  it('gaz hareketi (GAZ-DALGA): değerler veriden; her gaz kendi hareketi, parçalar ortak dikdörtgen ve fazda; animasyon kapalıyken tek sabit kare', () => {
    expect(gasMotionOf('buhar')).toMatchObject({ tip: 'yuksel' });
    expect(gasMotionOf('sis')).toMatchObject({ tip: 'surukle' });
    expect(gasMotionOf('zehir')).toMatchObject({ tip: 'kabar' });
    expect(gasMotionOf('duman')).toBeNull(); // bağlı değil
    expect(gasMotionOf('su')).toBeNull();
    const c = { col: 4, row: 4 };
    const flower = [c, ...neighbors(c)];
    const look = (spellId: string, surface?: string) => zoneLook(surface ? { spellId, surface: surface as 'steam' } : { spellId }, flower)!;
    const steam = render([{ id: 'b', look: look('surface:steam', 'steam'), hexes: flower }]);
    const pieces = (steam.match(/data-piece=/g) ?? []).length;
    // Buhar: parça başına tek desen dikdörtgeni yukarı kayar (bir karo boyu, sıçramasız), dış grup yana kıvrılır; hepsi aynı
    // dikdörtgen ve aynı fazda (parça sınırında desenler birlikte kayar). Kayma payı kadar aşağı taşar.
    expect((steam.match(/class="gaz-hareket gaz-salin"/g) ?? []).length).toBe(pieces);
    expect((steam.match(/class="gaz-hareket gaz-yuksel"/g) ?? []).length).toBe(pieces);
    const rects = [...steam.matchAll(/<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"[^>]*class="gaz-hareket/g)].map((m) => m.slice(1).join(','));
    expect(new Set(rects).size).toBe(1);
    const tile = (look('surface:steam', 'steam').texture!.tileHex * W).toFixed(2);
    expect(steam).toContain(`--gt:${tile}px`);
    expect(steam).toContain(`--gx:${(gasMotionOf('buhar')!.genlik[0] * W).toFixed(2)}px`);
    const delays = (re: RegExp) => new Set([...steam.matchAll(re)].map((m) => m[1]));
    expect(delays(/class="gaz-hareket gaz-yuksel" style="[^"]*animation-delay:([^;"]+)/g).size).toBe(1);
    expect(delays(/class="gaz-hareket gaz-salin" style="[^"]*animation-delay:([^;"]+)/g).size).toBe(1);
    expect(render([{ id: 's', look: look('spells:fog-cloud'), hexes: flower }])).toContain('class="gaz-hareket gaz-surukle"');
    const poison = render([{ id: 'z', look: look('surface:poison', 'poison'), hexes: flower }]);
    expect(poison).toContain('class="gaz-hareket gaz-kabar"'); expect(poison).toContain('--go:0.86');
    // Efekt animasyonu kapalı / hareketi azalt (animate yanlış): hareket yok, tek katman, dikdörtgen yine taşar.
    const still = render([{ id: 'b', look: look('surface:steam', 'steam'), hexes: flower }], false);
    expect(still).not.toContain('gaz-hareket');
    expect((still.match(/<rect /g) ?? []).length).toBe(pieces);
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

  it('geçiş şeridi (YUZEY-GECIS-SERITLERI): doku listesinden, iki yönde, sol su; ters sırada çevrilir; şeritsiz çiftler genel maske; çizimde dikey aynalı şerit deseni + sönüm maskesi', () => {
    expect(transitionStrip('su', 'buz', new Set(), new Set())).toBeNull();
    // Kenarın sahibi buz (çiftin ikinci türü): şerit yatay çevrilir; dikey ayna döşeme.
    expect(transitionStrip('buz', 'su', new Set(), new Set(['doku/gecis-su-buz']))).toEqual({ name: 'doku/gecis-su-buz', first: 'su', flip: true, mirror: 'y', symmetric: false });
    expect(transitionStrip('su', 'buz', new Set(), new Set(['doku/gecis-su-buz']))).toMatchObject({ first: 'su', flip: false });
    expect(transitionStrip('alev', 'gres')).toBeNull();
    expect(transitionStrip('yag', 'alev')).toBeNull();
    const w = hexes(1), i = [{ col: 1, row: 0 }];
    const html = render([{ id: 'w', look: water(w), hexes: w }, { id: 'i', look: zoneLook({ spellId: 'surface:ice', surface: 'ice' }, i)!, hexes: i }]);
    expect(html).toContain('href="/sprites/doku/gecis-su-buz.webp"');
    expect(html.match(/<rect [^>]*mask="url\(#[^)]*-sm\)"/g)).toHaveLength(1); // ortak kenar bir kez
    // Dikey ayna: desen iki periyot, ikinci görsel ters (matrix 1 0 0 -1).
    expect(html).toContain('matrix(1 0 0 -1 0 ');
    // Şeridin x ekseni kenarın sahibinden (öncelik: buz) komşuya döner, sahip ikinci tür olduğundan yatay çevrilir: sol yüz yine suda.
    const ang = (Math.atan2(center(w[0]!).y - center(i[0]!).y, center(w[0]!).x - center(i[0]!).x) * 180) / Math.PI;
    expect(html).toContain(`rotate(${ang.toFixed(1)}) scale(-1 1)`);
  });

  it('animasyon: alev üst katmanları titrer (YUZEY-HEX-2: kare döngüsü yerine), su nabız; hareketi azalt/Efekt animasyonu kapalıyken statik', () => {
    const row = Array.from({ length: 24 }, (_, i) => ({ col: i, row: 0 }));
    const on = render([{ id: 'f', look: fire(row), hexes: row }, { id: 'w', look: water(hexes(2, 2)), hexes: hexes(2, 2) }], true);
    expect(on).toContain('anim-titrek');
    expect(on).not.toContain('cyc3');
    expect(on).toContain('anim-nabiz');
    const off = render([{ id: 'f', look: fire(hexes(2)), hexes: hexes(2) }, { id: 'w', look: water(hexes(2, 2)), hexes: hexes(2, 2) }], false);
    expect(off).not.toContain('anim-'); expect(off).not.toContain('cyc'); expect(off).not.toContain('drift-a');
  });

  it('yedek: sprite ve doku dosyası yoksa düz renk dolgu ve dış kenar yine çizilir, doku deseni yok', () => {
    const look = fire(hexes(2), new Set(), new Set());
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
