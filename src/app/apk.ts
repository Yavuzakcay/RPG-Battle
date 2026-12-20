/**
 * Görev APK-SERUVEN-GIZLE: APK yapı bayrağı (tek okuma yeri). `npm run build:apk` (`vite build --mode apk`, `.env.apk`:
 * `VITE_APK=1`) derlemede sabitlenir; Vite değeri yerine yazdığı için kapalı dallar (Serüven, Dünya haritası, Yolculuk,
 * görsel galeri parçaları) APK paketine hiç girmez. Web sürümünde (`npm run build`) bayrak kapalı, her şey eskisi gibi.
 * Saf: React, DOM ya da depolama yok; kural, kayıt ve oda protokolü sürümüne girmez.
 */
export const APK_BUILD: boolean = import.meta.env.VITE_APK === '1';

/** Serüven (ana menü kartı, Ayarlar anahtarı, ekran), Dünya haritası (`#dunya`) ve Yolculuk/Serüven seferi bu yapıda var mı. */
export const SERUVEN_AVAILABLE: boolean = !APK_BUILD;

/** Geliştirici sayfaları (`#galeri` görsel envanteri) bu yapıda var mı. */
export const DEV_PAGES_AVAILABLE: boolean = !APK_BUILD;
