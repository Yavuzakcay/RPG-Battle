/**
 * Görev M1: ana menü. Kayıtlı savaş varken "devam et" kartı ve kayıt özeti, yokken kart yok; başlık APP_NAME'den,
 * işlevler (Karakterlerim, Game Master, Durum, Ayarlar, dil) aynen; simgeler SVG (emoji yok); sürüm package.json'dan.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Home } from './Screens';
import { SAVE_KEY, savedBattleSummary } from '../app/saveKey';
import pkg from '../../package.json';

const memStore = (v: string | null) => ({ getItem: (k: string) => (k === SAVE_KEY ? v : null) });
const save = JSON.stringify({ version: 19, savedAt: '2026-10-30T18:40:00.000Z', events: [
  { type: 'battle_started', state: { round: 1, map: { id: 'kale', variantId: 'gece' } } },
  { type: 'turn_ended', round: 2 }, { type: 'turn_ended', round: 3 },
] });

// Test ortamında localStorage yok: basit bellek deposu.
const mem = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); }, removeItem: (k: string) => { mem.delete(k); } };
afterEach(() => { mem.clear(); });

describe('ana menü', () => {
  // Kuyruk 18 H10: giriş ekranındaki Durum düğmesi kaldırıldı.
  it('kayıtlı savaş yok: devam kartı yok; Karakterlerim, Game Master, Ayarlar ve dil anahtarı var, Durum yok', () => {
    const html = renderToStaticMarkup(<Home onPlayer={() => {}} onGm={() => {}} onStatus={() => {}} onSettings={() => {}} />);
    expect(html).not.toContain('home-card resume');
    expect(html).not.toContain('Kayıtlı savaşa devam et');
    // ANA-MENU-SADELESTIR: "Oyuncu" kartının adı "Karakterlerim".
    for (const s of ['Karakterlerim', 'Game Master', 'Ayarlar', 'role="radiogroup"', 'home2-panel']) expect(html).toContain(s);
    expect(html).not.toContain('>Durum<');
    expect((html.match(/class="role home-card/g) ?? []).length).toBe(2);
    expect(html).toContain(`Sürüm ${pkg.version.split('.').slice(0, 2).join('.')} · SRD 5.2.1`);
    expect(html).toContain('<svg');
    expect(html).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  });
  it('kayıtlı savaş var: devam kartı en üstte ve kayıt özeti (tur, gece)', () => {
    localStorage.setItem(SAVE_KEY, save);
    const html = renderToStaticMarkup(<Home onPlayer={() => {}} onGm={() => {}} onStatus={() => {}} onResume={() => {}} />);
    expect(html).toContain('home-card resume');
    expect(html.indexOf('home-card resume')).toBeLessThan(html.indexOf('home-card player'));
    expect(html).toMatch(/gece · 3\. tur/);
    expect(savedBattleSummary(memStore(save))).toEqual({ mapId: 'kale', variantId: 'gece', round: 3, savedAt: '2026-10-30T18:40:00.000Z' });
    expect(savedBattleSummary(memStore('{ bozuk'))).toBeNull();
    expect(savedBattleSummary(memStore(null))).toBeNull();
  });
  // KAYIT-41: açılamayan kayıtta devam kartı yerine uyarı + "Kaydı sil"; yeni sürümlü kayıtta yenile/güncelle önerisi.
  it('açılamayan kayıt: devam kartı yok, uyarı ve Kaydı sil düğmesi', () => {
    const html = renderToStaticMarkup(<Home onPlayer={() => {}} onGm={() => {}} onResume={() => {}} saveProblem={{ durum: 'yeni', surum: 99 }} onDeleteSave={() => {}} />);
    expect(html).toContain('home-save-problem');
    expect(html).toContain('Kayıtlı savaş açılamıyor');
    expect(html).toContain('kayıt sürümü 99');
    expect(html).toContain('Kaydı sil');
    expect(html).not.toContain('data-testid="home-resume"');
    const bozuk = renderToStaticMarkup(<Home onPlayer={() => {}} onGm={() => {}} saveProblem={{ durum: 'bozuk' }} onDeleteSave={() => {}} />);
    expect(bozuk).toContain('Kayıt dosyası bozuk');
  });
});
