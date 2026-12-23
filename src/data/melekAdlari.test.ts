import { describe, expect, it } from 'vitest';
import adlar from '../../data/melek-adlari.json';
import boss from '../../data/boss-gorsel.json';
import gorsel from '../../data/melek-nur-gorsel.json';
import { ERDEM_EKSENLERI } from '../rules/alignmentMigrate';

describe('KESIM-MELEK-NUR-2: melek adları', () => {
  const M = Object.entries(adlar.melekler);
  it('sekiz erdem ekseninin her birine bir melek; kimlik görsel kaydıyla aynı', () => {
    expect(M.map(([, m]) => m.erdem as string).sort()).toEqual([...ERDEM_EKSENLERI].sort());
    for (const [id, m] of M) expect(id).toBe(`melek-${m.erdem}`);
    expect(M.map(([id]) => id).sort()).toEqual(Object.keys(gorsel.melek).sort());
  });
  it('ad ve unvan tekrarsız, iki dilde dolu; görseller bağlanmamış', () => {
    for (const f of [M.map(([, m]) => m.ad), M.map(([, m]) => m.unvan.tr), M.map(([, m]) => m.unvan.en)]) expect(new Set(f).size).toBe(8);
    expect(M.every(([, m]) => m.unvan.tr.endsWith(' Meleği') && m.unvan.en.startsWith('Angel of '))).toBe(true);
    expect(Object.entries(gorsel.melek).filter(([, g]) => g.bagli).map(([k]) => k).sort()).toEqual(Object.keys(boss.mahser).filter((k) => k.startsWith('melek-')).sort());
  });
});
