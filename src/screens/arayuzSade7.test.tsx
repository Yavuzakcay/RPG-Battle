/**
 * Görev ARAYUZ-SADE-7 (yalnız arayüz): oyuncu ve düşman tepki ayarları Ayarlar ▸ Savaş ekranı katında da. Kayıt aynı
 * (`rpg-battle-reactions`, değerler ve varsayılanlar aynı); Ayarlar ve savaş ≡ menüsü aynı yardımcıyı (`useReactionPolicies`)
 * kullanır, yazma olayla açık kancaları eşitler.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { SettingsScreen } from './SettingsScreen';
import { DEFAULT_POLICIES, savePolicies, storedPolicies } from '../ui/reactionSetting';
import { t } from '../i18n';

function memoryStorage(): Storage {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, String(v)); }, removeItem: (k: string) => { m.delete(k); }, clear: () => m.clear(), key: (i: number) => [...m.keys()][i] ?? null, get length() { return m.size; } } as Storage;
}
const g = globalThis as unknown as { window?: unknown; localStorage?: Storage };
const hadWindow = 'window' in g;
const oldWindow = g.window;
const P = () => t().reactions.policy;
const battleGroup = (h: string) => { const i = h.indexOf(`<summary>${t().settingsUi.groupBattle}</summary>`); return h.slice(i, h.indexOf('</details>', i)); };
/** Satırda seçili düğme: etiketin satırındaki aria-checked="true" düğmenin metni. */
const picked = (h: string, label: string) => new RegExp(`<strong>${label}</strong>.*?aria-checked="true"[^>]*>([^<]+)<`, 's').exec(h)?.[1];

describe('ARAYUZ-SADE-7 tepki ayarları Ayarlar\'da', () => {
  beforeEach(() => { g.localStorage = memoryStorage(); });
  afterEach(() => { if (hadWindow) g.window = oldWindow; else delete g.window; });
  it('Savaş ekranı katında iki satır: varsayılan Sor ve Yapay zekâ', () => {
    const h = battleGroup(renderToStaticMarkup(<SettingsScreen onBack={() => {}} />));
    expect(picked(h, P().playerLabel)).toBe(P().ask);
    expect(picked(h, P().enemyLabel)).toBe(P().ai);
    for (const v of [P().ask, P().always, P().never, P().ai]) expect(h).toContain(`>${v}<`);
    expect(h).not.toMatch(/\bGM\b/);
  });
  it('aynı kayıt: yazılan değer yeni çizimde (yenileme) okunur, eksik/bozuk değer varsayılana döner', () => {
    savePolicies({ player: 'never', enemy: 'always' });
    expect(JSON.parse(localStorage.getItem('rpg-battle-reactions') ?? '{}')).toEqual({ player: 'never', enemy: 'always' });
    const h = battleGroup(renderToStaticMarkup(<SettingsScreen onBack={() => {}} />));
    expect(picked(h, P().playerLabel)).toBe(P().never);
    expect(picked(h, P().enemyLabel)).toBe(P().always);
    localStorage.setItem('rpg-battle-reactions', JSON.stringify({ player: 'ai', enemy: 'ask' }));
    expect(storedPolicies()).toEqual(DEFAULT_POLICIES);
  });
  it('yazma açık kancalara olay gönderir (Ayarlar ↔ savaş ≡ eşitlenir)', () => {
    const win = new EventTarget();
    g.window = win;
    let seen = 0;
    win.addEventListener('rpg-battle-reactions-change', () => { seen++; });
    savePolicies({ player: 'always', enemy: 'never' });
    expect(seen).toBe(1);
    expect(storedPolicies()).toEqual({ player: 'always', enemy: 'never' });
  });
});
