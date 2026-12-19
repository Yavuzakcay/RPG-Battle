/** Görev ODA-7: internet aktarıcısı adresinin sırası (yerel ayar → VITE_ODA_URL → data/oda-sunucu.json varsayılanı). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ODA_SUNUCU_KEY, internetSunucusu } from './odaCanli';
import veri from '../../data/oda-sunucu.json';

const depo = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => depo.get(k) ?? null, setItem: (k: string, v: string) => void depo.set(k, v), removeItem: (k: string) => void depo.delete(k) });
afterEach(() => { depo.clear(); vi.stubEnv('VITE_ODA_URL', ''); });

describe('internet aktarıcısı adresi', () => {
  it('varsayılan herkese açık wss adresidir; sır içermez', () => {
    expect(veri.internet).toMatch(/^wss:\/\/[a-z0-9.-]+\.workers\.dev\/oda$/);
    expect(Object.keys(veri).sort()).toEqual(['_not', 'internet']);
    vi.unstubAllEnvs();
    if (import.meta.env.VITE_ODA_URL === undefined) expect(internetSunucusu()).toBe(veri.internet);
  });
  it('VITE_ODA_URL ezer, boşu interneti kapatır', () => {
    vi.stubEnv('VITE_ODA_URL', 'wss://baska.ornek.com/oda');
    expect(internetSunucusu()).toBe('wss://baska.ornek.com/oda');
    vi.stubEnv('VITE_ODA_URL', '');
    expect(internetSunucusu()).toBeNull();
  });
  it('yerel ayar ezer, "kapali" kapatır', () => {
    vi.stubEnv('VITE_ODA_URL', 'wss://baska.ornek.com/oda');
    localStorage.setItem(ODA_SUNUCU_KEY, 'ws://127.0.0.1:8787/oda');
    expect(internetSunucusu()).toBe('ws://127.0.0.1:8787/oda');
    localStorage.setItem(ODA_SUNUCU_KEY, 'kapali');
    expect(internetSunucusu()).toBeNull();
  });
});
