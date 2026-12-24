/** `coneProbe` (yapay zekânın hızlı yön taraması) `areaHexes` ile aynı koniyi verir. */
import { describe, expect, it } from 'vitest';
import { areaHexes, coneDeger, coneNoktalari, coneProbe, coneYon, yonKimligi } from './area';
import { seeded } from '../sim/balance';

describe('coneProbe', () => {
  it('rastgele çıkış ve yönlerde altıgen kümesi ve sayı aynı', () => {
    const rng = seeded(7);
    const size = { cols: 31, rows: 17 };
    const r = (n: number) => Math.floor(rng() * n);
    for (let i = 0; i < 150; i++) {
      const o = { col: r(31), row: r(17) };
      const aim = { col: r(90) - 30, row: r(60) - 20 };
      const sizeFt = [15, 30, 60, 90][r(4)] as number;
      const s = { hexFt: i % 2 ? 3 : 5 } as never;
      const hexes = areaHexes({ shape: 'cone', sizeFt, origin: 'self' }, o, aim, size, s);
      const set = new Set(hexes.map((h) => `${h.col},${h.row}`));
      const p = coneProbe(sizeFt, o, aim, size, s);
      expect(p.count()).toBe(hexes.length);
      let n = 0;
      for (let col = 0; col < size.cols; col++) for (let row = 0; row < size.rows; row++) if (p.has({ col, row })) { n++; expect(set.has(`${col},${row}`)).toBe(true); }
      expect(n).toBe(hexes.length);
      // Görev YZ-HIZ: hazır noktalarla sorma aynı.
      const yon = coneYon(o, aim);
      const len = Math.floor(sizeFt / 5);
      const besFt = { hexFeet: 5 };
      const q = coneProbe(sizeFt, o, aim, size, besFt);
      for (let k = 0; k < 40; k++) { const h = { col: r(33) - 1, row: r(19) - 1 }; expect((aim.col !== o.col || aim.row !== o.row) && coneDeger(coneNoktalari(sizeFt, o, [h], size, besFt), len, yon)).toBe(q.has(h)); }
      expect(p.count([o, ...hexes.slice(0, 2)])).toBe(Math.max(0, hexes.length - 2));
    }
  });

  it('YZ-HIZ: aynı yön kimliği aynı altıgenler (çizgi, geniş çizgi, küp, küre)', () => {
    const size = { cols: 31, rows: 17 };
    const o = { col: 11, row: 8 };
    for (const spec of [{ shape: 'line', sizeFt: 60 }, { shape: 'line', sizeFt: 60, widthFt: 10 }, { shape: 'cube', sizeFt: 15 }, { shape: 'sphere', sizeFt: 20 }] as const) {
      const ilk = new Map<string, string>();
      let ayni = 0;
      for (let col = 0; col < 31; col++) for (let row = 0; row < 17; row++) {
        if (col === o.col && row === o.row) continue;
        const k = yonKimligi({ ...spec, origin: 'self' }, o, { col, row }, null);
        const v = JSON.stringify(areaHexes({ ...spec, origin: 'self' }, o, { col, row }, size, null));
        if (ilk.has(k)) { ayni++; expect(v).toBe(ilk.get(k)); } else ilk.set(k, v);
      }
      expect(ayni).toBeGreaterThan(50);
    }
  });
});
