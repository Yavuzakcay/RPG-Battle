/** Görev YUZEY-ASIT: asit tek göl olarak çizilir; kenar yalnız birleşimin dış sınırında. Beş durum. */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { neighbors, type Offset } from '../rules/hex';
import { SurfaceLayer, type SurfaceItem } from './SpriteZone';
import { zoneLook } from './sprites';
import { lakeBubbles, lakeEdges, lakeLoops, lakeShape } from './surfaceLake';
import type { Pt } from './surfaceMask';

const W = 60, H = W * Math.sqrt(3) / 2;
const hexCenter = (h: Offset) => ({ x: h.col * W * 0.75, y: (h.row + (h.col & 1) * 0.5) * H });
const hexPoints = (h: Offset, scale = 1) => {
  const c = hexCenter(h);
  return Array.from({ length: 6 }, (_, i) => `${c.x + Math.cos((i * Math.PI) / 3) * (W / 2) * scale},${c.y + Math.sin((i * Math.PI) / 3) * (W / 2) * scale}`).join(' ');
};
const geo = { hexPoints, hexCenter, hexW: W };
const sekil = { yumusat: 0.17, dalga: 0.035, cizgi: [0.025, 0.06] as [number, number] };
const orta = { col: 4, row: 4 };
const halka = neighbors(orta);
const DURUM: Record<string, { hexes: Offset[]; kenar: number; halka: number }> = {
  tek: { hexes: [orta], kenar: 6, halka: 1 },
  iki: { hexes: [orta, halka[0]!], kenar: 10, halka: 1 },
  yedi: { hexes: [orta, ...halka], kenar: 18, halka: 1 },
  bosluk: { hexes: halka, kenar: 24, halka: 2 },
  bolunmus: { hexes: [{ col: 1, row: 1 }, { col: 1, row: 2 }, { col: 7, row: 1 }, { col: 7, row: 2 }], kenar: 20, halka: 2 },
};
/** Nokta sıvının içinde mi (bütün halkalar; tek/çift). */
const icinde = (rings: Pt[][], x: number, y: number) => rings.reduce((on, r) => r.reduce((a, p, i) => {
  const q = r[(i + 1) % r.length]!;
  return (p[1] > y) !== (q[1] > y) && x < p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]) ? !a : a;
}, on), false);
const ciz = (items: SurfaceItem[]) => renderToStaticMarkup(<svg><SurfaceLayer items={items} animate={false} hexW={W} base="/" hexPoints={hexPoints} hexCenter={hexCenter} /></svg>);
const alan = (hexes: Offset[], surface = 'acid', id = 'a'): SurfaceItem => ({ id, look: zoneLook({ surface } as Parameters<typeof zoneLook>[0], hexes)!, hexes });

describe('asit gölü', () => {
  it.each(Object.entries(DURUM))('%s: yalnız dış sınır; altıgenlerin ortası dolu, komşuya belirgin taşmaz', (_ad, d) => {
    const e = lakeEdges(d.hexes, geo);
    expect(e).toHaveLength(d.kenar);
    expect(lakeLoops(e, W)).toHaveLength(d.halka);
    const { rings } = lakeShape(d.hexes, geo, sekil);
    expect(rings).toHaveLength(d.halka);
    const var_ = new Set(d.hexes.map((h) => `${h.col},${h.row}`));
    for (const h of d.hexes) {
      const c = hexCenter(h);
      expect(icinde(rings, c.x, c.y), `${h.col},${h.row}`).toBe(true);
      for (let i = 0; i < 6; i++) expect(icinde(rings, c.x + Math.cos((i * Math.PI) / 3) * W * 0.25, c.y + Math.sin((i * Math.PI) / 3) * W * 0.25), `${h.col},${h.row} yarı yol`).toBe(true);
      for (const n of neighbors(h)) if (!var_.has(`${n.col},${n.row}`)) { const q = hexCenter(n); expect(icinde(rings, q.x, q.y), `komşu ${n.col},${n.row}`).toBe(false); }
    }
  });
  it('iki altıgenin beli incelmez; şekil her hesapta aynı', () => {
    const { rings } = lakeShape(DURUM.iki!.hexes, geo, sekil);
    const a = hexCenter(orta), b = hexCenter(halka[0]!);
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, l = Math.hypot(b.x - a.x, b.y - a.y);
    const nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l;
    for (const k of [-0.18, 0.18]) expect(icinde(rings, mx + nx * W * k, my + ny * W * k)).toBe(true);
    expect(lakeShape(DURUM.iki!.hexes, geo, sekil).d).toBe(lakeShape(DURUM.iki!.hexes, geo, sekil).d);
  });
  it('tek altıgen de aynı yöntem (hazır çizim yok); bölünen göl iki gövde', () => {
    for (const ad of ['tek', 'iki', 'yedi', 'bosluk']) {
      const s = ciz([alan(DURUM[ad]!.hexes)]);
      expect([s.match(/data-body/g)?.length, s.includes('yuzey-asit-'), s.includes('sprites/doku/asit-su-1.webp')], ad).toEqual([1, false, true]);
    }
    expect(ciz([alan(DURUM.bolunmus!.hexes)]).match(/data-body/g)).toHaveLength(2);
  });
  it('kabarcıklar seyrek ve sabit', () => {
    const a = lakeBubbles(DURUM.yedi!.hexes, geo);
    expect(a.length).toBeLessThanOrEqual(14);
    expect(a).toEqual(lakeBubbles(DURUM.yedi!.hexes, geo));
  });
  it('yanındaki başka yüzey dış sınır sayılır; öbür yüzeyin çizimi göl yoluna girmez', () => {
    const su = alan(halka.slice(3), 'water', 'b');
    const s = ciz([alan([orta, halka[0]!]), su]);
    expect(s.match(/data-lake/g)).toHaveLength(1);
    expect(s).toContain('data-kind="su"');
    expect(s).toContain(`d="${lakeShape([orta, halka[0]!], geo, sekil).d}"`);
  });
});
