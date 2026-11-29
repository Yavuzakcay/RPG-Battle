/**
 * Görev ARAYUZ-SADE-6 (yalnız Ayarlar): altı grup (Genel ve Animasyon açık; Savaş ekranı, Diğer ekranlar, Gelişmiş,
 * Geliştirici katlı), tema ve zar animasyonu Ayarlar'da, "Yolculuk (deneme)" Geliştirici'de ve cihaz ayarı (oda örtüsüne girmez).
 * Saklama anahtarları aynı: `rpg-battle-theme`, `rpg-battle-dice-anim`, `rpg-battle-deneysel.yolculuk`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { SettingsScreen } from './SettingsScreen';
import { journeyEnabled, setJourneyEnabled } from '../app/features';
import { setRoomOverlay } from '../oda/active';
import { DEFAULT_KURALLAR, newRoom, overlayOf } from '../oda/model';
import { t } from '../i18n';

function memoryStorage(): Storage {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, String(v)); }, removeItem: (k: string) => { m.delete(k); }, clear: () => m.clear(), key: (i: number) => [...m.keys()][i] ?? null, get length() { return m.size; } } as Storage;
}
const html = () => renderToStaticMarkup(<SettingsScreen onBack={() => {}} />);
/** `<details>` ya da `<section>` gövdesi: verilen başlığın grubunun HTML'i. */
const groupOf = (h: string, title: string): string => {
  const i = h.indexOf(`>${title}</`);
  const start = Math.max(h.lastIndexOf('<details', i), h.lastIndexOf('<section', i));
  const end = h.indexOf(h.startsWith('<details', start) ? '</details>' : '</section>', i);
  return h.slice(start, end);
};

describe('ARAYUZ-SADE-6 Ayarlar', () => {
  beforeEach(() => { (globalThis as { localStorage?: Storage }).localStorage = memoryStorage(); });
  afterEach(() => setRoomOverlay(null));
  const U = () => t().settingsUi;
  it('üst düzey altı grup: Genel ve Animasyon açık, dördü katlı ve kapalı', () => {
    const h = html();
    expect((h.match(/class="panel set-panel set-group"/g) ?? []).length).toBe(2);
    expect((h.match(/<details class="set-fold panel set-group/g) ?? []).length).toBe(4);
    for (const g of [U().groupGeneral, U().groupAnim]) expect(h).toContain(`<h2>${g}</h2>`);
    for (const g of [U().groupBattle, U().groupOther, U().advanced, U().dev]) expect(h).toContain(`<summary>${g}</summary>`);
    expect(h).not.toMatch(/<details[^>]* open/);
  });
  it('sık kullanılanlar açık grupta: dil, tema, ses, zar animasyonu, iki efekt anahtarı', () => {
    const h = html();
    const gen = groupOf(h, U().groupGeneral), anim = groupOf(h, U().groupAnim);
    for (const s of [U().language, U().theme, U().sound]) expect(gen).toContain(s);
    for (const s of [U().diceAnim, U().effects, U().mapFx]) expect(anim).toContain(s);
  });
  it('geliştirici katı: tüm zarlar açık, galeri, Serüven ana menüde, Yolculuk; Gelişmiş: dış içerik ve yedek', () => {
    const h = html();
    const dev = groupOf(h, U().dev);
    for (const s of [t().diceThemeSetting.allOpen, U().gallery, U().seruvenMenu, U().journey]) expect(dev).toContain(s);
    const adv = h.slice(h.indexOf(`<summary>${U().advanced}</summary>`), h.indexOf(`<summary>${U().dev}</summary>`));
    for (const s of [t().content.title, U().backup]) expect(adv).toContain(s);
    expect(adv).not.toContain(t().diceThemeSetting.allOpen);
  });
  it('kayıtlı ayarlar aynı anahtarlardan okunur (zar Hızlı, tema Koyu, Yolculuk açık)', () => {
    localStorage.setItem('rpg-battle-dice-anim', 'fast');
    localStorage.setItem('rpg-battle-theme', 'dark');
    setJourneyEnabled(true);
    const h = html();
    expect(groupOf(h, U().groupAnim)).toMatch(new RegExp(`aria-checked="true" class="on">${t().dice.anim.fast}<`));
    expect(groupOf(h, U().groupGeneral)).toMatch(new RegExp(`aria-checked="true" class="on">${U().themeDark}<`));
    expect(groupOf(h, U().dev)).toMatch(new RegExp(`${U().journey.replace(/[()]/g, '\\$&')}</strong>.*?aria-checked="true" class="on">${U().on}<`, 's'));
  });
  it('Yolculuk cihaz ayarı: oda örtüsü (yolculuk: false) cihazın değerini ezmez', () => {
    setJourneyEnabled(true);
    setRoomOverlay(overlayOf(newRoom('a', 'A', 'now', { ...DEFAULT_KURALLAR, yolculuk: false })));
    expect(journeyEnabled()).toBe(true);
    expect(JSON.parse(localStorage.getItem('rpg-battle-deneysel') ?? '{}').yolculuk).toBe(true);
  });
});
