/// <reference types="vite/client" />

/** Görev ODA-1: build kimliği (vite.config.ts `define`). */
declare const __APP_BUILD__: string;
/** Görev SAGLAMLIK: commit zamanı (epoch saniye) ve motorun özeti (src/app/yapi.ts). */
declare const __APP_ZAMAN__: number;
declare const __MOTOR_OZETI__: string;

/** Görev APK-SERUVEN-GIZLE: APK yapısı (`.env.apk`, `vite build --mode apk`); okuma yalnız `src/app/apk.ts`. */
interface ImportMetaEnv {
  readonly VITE_APK?: string;
}
