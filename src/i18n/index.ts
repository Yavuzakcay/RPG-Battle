/**
 * Dil seçimi (TR/EN): giriş ekranının Türkçe metinleri `strings.ts`'te (ana parçada), kalanı `strings.tr2.ts`'te; İngilizce
 * `strings.en.ts`'te. İkisi de ayrı parça: yalnız seçili dilinki iner (Görev HAFIF-ACILIS). Seçim tarayıcı belleğinde hatırlanır; bellek yoksa Türkçe. Arayüz metni `t()` ile okur; dil
 * değişince `useLang` kullanan kök yeniden çizer. İlk çizimden önce `ilkDil()` (EN tablosu; Türkçede beklemez),
 * öteki ekranlardan önce `loadLang()` (`App.tsx` `useClassData`).
 */
import { useSyncExternalStore } from 'react';
import { dilEki, dilYaz, getLang } from './dil';
import { STRINGS_TR, addTrExtra, type Lang, type Strings } from './strings';
import { setIssueTexts, setMcIssueTexts } from '../rules/issueText';

export type { Lang, Strings };
export { getLang };
export const LANGS: readonly Lang[] = ['tr', 'en'];
const KEY = 'rpg-battle-lang';

function load(): Lang {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'tr';
  } catch {
    return 'tr';
  }
}

dilYaz(load());
const listeners = new Set<() => void>();
/** Yüklenmiş metin tabloları (TR her zaman). */
const tables: Partial<Record<Lang, Strings>> = { tr: STRINGS_TR };

/** Kuyruk 34a M0: Türkçe savaş metinleri (tembel parça) bir kez yüklenip TR tablosuna eklenir. */
let trExtra: Promise<void> | null = null;
let trHazir = false;
export function loadTrExtra(): Promise<void> {
  trExtra ??= import('./strings.tr2').then((m) => { addTrExtra(m.TR_EXTRA); trHazir = true; });
  trExtra.catch(() => { trExtra = null; });
  return trExtra;
}

/** Dilin bütün metinleri inmiş mi. */
const hazirMi = (lang: Lang): boolean => (lang === 'tr' ? trHazir : !!tables[lang]);
/** Dilin metinlerini yükler; yüklüyse hemen döner. Öteki dil inmez. */
export async function loadLang(lang: Lang): Promise<void> {
  if (hazirMi(lang)) return;
  if (lang === 'en') tables.en = (await import('./strings.en')).en;
  else await loadTrExtra();
}

/** Testler ve önyükleme için: tabloyu doğrudan kaydeder. */
export function registerLang(lang: Lang, table: Strings): void {
  tables[lang] = table;
}

/** Kayıtlı dilin bütün metinleri hazır olsun. Yüklenemezse Türkçe. */
export async function ensureLang(): Promise<void> {
  try { await loadLang(getLang()); } catch { dilYaz('tr'); await loadTrExtra(); }
}

/** İlk çizimden önce: giriş ekranının Türkçesi ana parçada (beklemez); EN tablosu inmezse Türkçe açılır. */
export async function ilkDil(): Promise<void> {
  if (getLang() === 'tr') return;
  try { await loadLang(getLang()); } catch { dilYaz('tr'); }
}

function apply(lang: Lang): void {
  dilYaz(lang);
  try { localStorage.setItem(KEY, lang); } catch { /* yalnızca bu oturumda */ }
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
  for (const f of listeners) f();
}

/** Dili değiştirir; metinleri ve açıklamaları inmediyse önce yüklenir (yüklenene dek eski dil kalır). */
export function setLang(lang: Lang): void {
  if (lang === getLang()) return;
  const ek = dilEki(lang);
  if (hazirMi(lang) && !ek) { apply(lang); return; }
  // Açıklamalar bu arada istenmiş olabilir (sınıf verisi yükleniyor): uygulamadan önce yeniden bakılır.
  void Promise.all([loadLang(lang), ek]).then(() => dilEki(lang)).then(() => apply(lang), () => { /* yüklenemedi: dil değişmez */ });
}

/** Geçerli dilin metinleri (yüklenmemişse Türkçe). */
export const t = (): Strings => tables[getLang()] ?? STRINGS_TR;
// Görev SD4: kural modüllerinin oluşturucu sorun metinleri arayüz diliyle (saf modüller i18n'i içe aktarmaz).
setIssueTexts(() => t().issues);
setMcIssueTexts(() => t().mcIssues);

/** Kök bileşen için: dil değişince yeniden çizilir. */
export function useLang(): Lang {
  return useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, getLang, getLang);
}
