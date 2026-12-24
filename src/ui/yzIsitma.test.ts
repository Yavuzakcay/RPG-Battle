/** Görev YZ-HIZ: ısıtma boş anlarda dilim dilim yürür, durdurulunca adım atmaz. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sayac = { adim: 0 };
vi.mock('../battle/ai', () => ({ yzIsitma: function* () { for (let i = 0; i < 5; i++) { sayac.adim++; yield; } } }));
import { isit } from './yzIsitma';

/** Tarayıcı yerine: zamanlayıcılar sahte saatten, boş süre isteği testin kendisinden. */
let w: Record<string, unknown> = {};
beforeEach(() => {
  sayac.adim = 0;
  vi.useFakeTimers();
  w = { setTimeout: (f: () => void, ms: number) => setTimeout(f, ms), clearTimeout: (id: never) => clearTimeout(id) };
  vi.stubGlobal('window', w);
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('yapay zekâ ısıtması', () => {
  it('boş süre vermeyen tarayıcıda çerçeve arasında tek adım; bitince durur', () => {
    isit({} as never);
    expect(sayac.adim).toBe(0);
    vi.advanceTimersByTime(400 + 16);
    expect(sayac.adim).toBe(1);
    vi.advanceTimersByTime(16);
    expect(sayac.adim).toBe(2);
    vi.advanceTimersByTime(1000);
    expect(sayac.adim).toBe(5);
    expect(vi.getTimerCount()).toBe(0);
  });
  it('boş süre bitene dek birden çok adım', () => {
    const bekleyen: Array<(b: { timeRemaining(): number }) => void> = [];
    w.requestIdleCallback = (cb: (typeof bekleyen)[number]) => bekleyen.push(cb);
    isit({} as never);
    vi.advanceTimersByTime(400);
    let kalan = 30;
    bekleyen.shift()!({ timeRemaining: () => (kalan -= 10) });
    expect(sayac.adim).toBe(3);
    expect(bekleyen).toHaveLength(1);
  });
  it('durdurulunca adım yok', () => {
    const dur = isit({} as never);
    vi.advanceTimersByTime(416);
    dur();
    vi.advanceTimersByTime(1000);
    expect(sayac.adim).toBe(1);
  });
});
