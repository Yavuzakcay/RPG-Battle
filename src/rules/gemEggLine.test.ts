import { describe, expect, it } from 'vitest';
import { gemCompanionDc, gemEggLine, gemEggScores } from './gemEggLine';

const A = (duzen: number, iyilik = 0) => ({ duzen, iyilik });
const S = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };

describe('GEM-TAM E4: Carrier\'s Imprint (gemEggLine)', () => {
  it('hizalanma tek başına: Kaotik → Sigma (tabloda önce), Yasal → Delta, Tarafsız → Gamma', () => {
    expect(gemEggLine(A(-100), {})).toBe('sigma');
    expect(gemEggLine(A(100), {})).toBe('delta');
    expect(gemEggLine(A(0), {})).toBe('gamma');
  });
  it('aynı hizalanmada zarlar ayırır: Kaotik + CON → Omega, Kaotik + DEX/CHA → Sigma', () => {
    expect(gemEggLine(A(-80), { yetenek: { con: 6, cha: 2 } })).toBe('omega');
    expect(gemEggLine(A(-80), { beceri: { stealth: 5, persuasion: 3 } })).toBe('sigma');
  });
  it('Yasal + STR/CON → Alfa, Yasal + INT/WIS → Delta', () => {
    expect(gemEggLine(A(90), { beceri: { athletics: 8 }, yetenek: { con: 2 } })).toBe('alpha');
    expect(gemEggLine(A(90), { beceri: { arcana: 4, insight: 4 } })).toBe('delta');
  });
  it('beceri zarı kendi niteliğine sayılır; eşitlikte beceri payı kazanır', () => {
    // Kaotik: Sigma ile Omega'nın puanı CHA'da eşit değil; CON (yetenek) ile DEX (beceri) aynı sayıda: toplam pay eşit, beceri Sigma'da.
    const s = gemEggScores(A(-100), { yetenek: { con: 2 }, beceri: { acrobatics: 2 } });
    const sig = s.find((x) => x.hat === 'sigma')!, om = s.find((x) => x.hat === 'omega')!;
    expect(sig.puan).toBeCloseTo(om.puan);
    expect(gemEggLine(A(-100), { yetenek: { con: 2 }, beceri: { acrobatics: 2 } })).toBe('sigma');
  });
  it('deterministik', () => {
    const c = { yetenek: { wis: 3, int: 1 }, beceri: { perception: 2 } };
    expect(gemEggLine(A(10, -20), c)).toBe(gemEggLine(A(10, -20), c));
    expect(gemEggLine(A(10, -20), c)).toBe('gamma');
  });
  it('müttefik DC: 8 + yeterlilik + hattın baskın niteliklerinin en yüksek değiştiricisi', () => {
    expect(gemCompanionDc('alpha', 3, { ...S, str: 18, con: 14 })).toBe(15);
    expect(gemCompanionDc('omega', 2, { ...S, con: 12, wis: 20 })).toBe(15);
    expect(gemCompanionDc('sigma', 4, S)).toBe(12);
  });
});
