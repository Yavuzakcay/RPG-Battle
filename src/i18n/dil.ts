/** Seçili dil (yaprak: tarayıcı ve React yok). `i18n/index.ts` yazar; oda aktarıcısının da derlediği modüller (`ui/reasons.ts`, `ui/motorText.ts`) buradan okur. */
let secili: 'tr' | 'en' = 'tr';
export const getLang = (): 'tr' | 'en' => secili;
export const dilYaz = (lang: 'tr' | 'en'): void => { secili = lang; };
/**
 * Görev HAFIF-ACILIS: metin tablosu dışında dile bağlı tembel veri (`data/index.ts` açıklamaları). Dil değişmeden önce
 * beklenir; gerekmiyorsa ya da zaten yüklüyse null. Yaprak kanca: i18n veri modülünü içe aktarmaz.
 */
let ek: (lang: 'tr' | 'en') => Promise<void> | null = () => null;
export const dilEkiAyarla = (f: typeof ek): void => { ek = f; };
export const dilEki = (lang: 'tr' | 'en'): Promise<void> | null => ek(lang);
