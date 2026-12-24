/** `coneProbe` (yapay zekânın hızlı yön taraması) `areaHexes` ile aynı koniyi verir. */
import { describe, expect, it } from 'vitest';
import { areaHexes, coneProbe } from './area';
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
      expect(p.count([o, ...hexes.slice(0, 2)])).toBe(Math.max(0, hexes.length - 2));
    }
  });
});
