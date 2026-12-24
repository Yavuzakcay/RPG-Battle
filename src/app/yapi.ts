/** Derleme bilgisi (vite.config.ts `define`): yalnız gösterim ve oda uyumu. Aynı commit her derlemede aynı değeri verir. */
/** Sürüm + git kısa kimliği ("0.2.0+989b517d"; işlenmemiş değişiklikle derlendiyse sonunda `*`). */
export const YAPI = typeof __APP_BUILD__ === 'string' ? __APP_BUILD__ : 'bilinmiyor';
/** Commit zamanı (epoch saniye; işlenmemiş değişiklikle derlendiyse derleme anı, git yoksa 0): iki sayfadan hangisi eski. */
export const YAPI_ZAMANI = typeof __APP_ZAMAN__ === 'number' ? __APP_ZAMAN__ : 0;
/** Savaş motorunun ve kural verisinin özeti (`scripts/lib/motor-ozeti.mjs`): aynı motor aynı özeti verir. */
export const MOTOR_OZETI = typeof __MOTOR_OZETI__ === 'string' ? __MOTOR_OZETI__ : 'bilinmiyor';
