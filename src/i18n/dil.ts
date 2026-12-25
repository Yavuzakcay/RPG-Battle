/** Seçili dil (yaprak: tarayıcı ve React yok). `i18n/index.ts` yazar; oda aktarıcısının da derlediği modüller (`ui/reasons.ts`, `ui/motorText.ts`) buradan okur. */
let secili: 'tr' | 'en' = 'tr';
export const getLang = (): 'tr' | 'en' => secili;
export const dilYaz = (lang: 'tr' | 'en'): void => { secili = lang; };
