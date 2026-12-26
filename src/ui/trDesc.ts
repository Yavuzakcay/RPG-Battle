/**
 * Görev SD4 / EN-ACIKLAMA: açıklama erişimi. Türkçe arayüzde `data/aciklamalar-tr.json`; İngilizce arayüzde
 * `data/aciklamalar-en.json` (SRD 5.2.1 metni ya da çeviri). EN karşılığı yoksa (geriye uyum) kısa "açıklama yalnız
 * Türkçe" notu. Açıklama hiç yoksa undefined.
 */
import { enAciklama, katalogKisaEn, katalogParagrafEn, trAciklama, type AciklamaTuru } from '../data';
import type { KatalogOzellik } from '../data';
import { getLang, t } from '../i18n';

export function describeTr(tur: AciklamaTuru, id: string): string | undefined {
  const text = trAciklama(tur, id);
  if (getLang() === 'tr') return text;
  const en = enAciklama(tur, id);
  if (en) return en;
  return text ? t().common.descTrOnly : undefined;
}

/**
 * Görev METIN-DUZELT PR C: katalog eşyasının gücü kartta (Dungeondex prospektüsü, Akın ödülü): verideki metin ve varsa oyundaki farkı
 * düz dille söyleyen oyuncu notu. Geliştirici notu (`not`) hiçbir yerde gösterilmez.
 */
/** Gücün adı ve metni, arayüz dilinde; İngilizcesi yazılmamışsa Türkçesi (`tr`: yalnız Türkçe). */
export const gucYazisi = (o: KatalogOzellik, lang: string): { ad: string; metin: string; tr: boolean } =>
  (lang === 'en' && o.en ? { ad: o.en.ad, metin: gucMetni(o.en), tr: false } : { ad: o.ad, metin: gucMetni(o), tr: true });
/** Görev METIN-SON: katalog eşyasının kısa alanı (uyum koşulu, yuva, bonus, hasar, menzil, taban farkı), arayüz dilinde. */
export const kisaYazi = (s: string | undefined, lang: string): string | undefined => (s && lang === 'en' ? katalogKisaEn[s] ?? s : s);
/** Görev KATALOG-RISK-EN: katalog eşyasının "Riskler" ya da "Kimler kullanamaz" paragrafı, arayüz dilinde; İngilizcesi yoksa Türkçesi (`tr`: yalnız Türkçe). */
export const paragrafYazi = (s: string, lang: string): { metin: string; tr: boolean } =>
  (lang === 'en' && katalogParagrafEn[s] ? { metin: katalogParagrafEn[s], tr: false } : { metin: s, tr: true });
export const gucMetni = (o: Pick<KatalogOzellik, 'metin' | 'oyuncuNotu'>): string => (o.oyuncuNotu ? `${o.metin} (${o.oyuncuNotu})` : o.metin);
