/// <reference types="vite/client" />

/** Görev ODA-1: build kimliği (vite.config.ts `define`). */
declare const __APP_BUILD__: string;

/** Görev APK-SERUVEN-GIZLE: APK yapısı (`.env.apk`, `vite build --mode apk`); okuma yalnız `src/app/apk.ts`. */
interface ImportMetaEnv {
  readonly VITE_APK?: string;
}
