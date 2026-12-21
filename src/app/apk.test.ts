import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';

/** Görev APK-SERUVEN-GIZLE: APK yapı bayrağı (`VITE_APK=1`) Serüven ve Yolculuk anahtarlarını kayıttan bağımsız kapatır. */
const m = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } });

describe('APK yapı bayrağı', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); m.clear(); });

  it('web yapısında kapalı; kayıttaki Serüven/Yolculuk anahtarları eskisi gibi okunur', async () => {
    vi.resetModules();
    const apk = await import('./apk');
    const f = await import('./features');
    expect(apk.APK_BUILD).toBe(false);
    expect(apk.SERUVEN_AVAILABLE).toBe(true);
    localStorage.setItem('rpg-battle-deneysel', JSON.stringify({ seruvenMenu: true, yolculuk: true }));
    expect(f.seruvenMenuEnabled()).toBe(true);
    expect(f.journeyEnabled()).toBe(true);
  });

  it('APK yapısında Serüven, Yolculuk ve geliştirici sayfaları kapalı; kayıttaki anahtar açık olsa da', async () => {
    vi.stubEnv('VITE_APK', '1');
    vi.resetModules();
    const apk = await import('./apk');
    const f = await import('./features');
    expect(apk.APK_BUILD).toBe(true);
    expect(apk.SERUVEN_AVAILABLE).toBe(false);
    expect(apk.DEV_PAGES_AVAILABLE).toBe(false);
    localStorage.setItem('rpg-battle-deneysel', JSON.stringify({ seruvenMenu: true, yolculuk: true }));
    expect(f.seruvenMenuEnabled()).toBe(false);
    expect(f.journeyEnabled()).toBe(false);
  });
});

afterAll(() => { vi.unstubAllGlobals(); });
