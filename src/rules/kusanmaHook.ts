/**
 * Görev KUSANMA: kuşanma çekirdeği (`kusanma.ts`, `data/kusanma.json`) tembel parçada; `loadClassData` katalog eşyalarıyla yükleyip
 * burada kaydeder (`socketHook.ts` deseni; ana parça sınırı). Kayıttan önce büyülü zırh ve silah verisi de yoktur. Yaprak modül.
 */
export interface KusanmaImpl { gorunum: <T extends object>(s: T) => T; agirlik: (s: object) => number | null; tabansizlar: (s: never) => Array<{ name: string }>;
  gecis: typeof import('./kusanma').kusanmaGecisi }
let impl: KusanmaImpl | null = null;
export const setKusanmaImpl = (x: KusanmaImpl): void => { impl = x; };
export const kusanmaImpl = (): KusanmaImpl | null => impl;
/** Sayfanın kuşanma görünümü: giyilen büyülü zırhın tabanı `armorName`'de, büyülü silahlar `weapons`'ta (`esya`). Yoksa aynı nesne. */
export const kusanili = <T extends object>(s: T): T => (impl ? impl.gorunum(s) : s);
/** Taşınan ağırlık (her eşya bir kez); eski kural (`kusanmaKapali`) ya da eksik sayfa: null. */
export const kusanmaAgirligi = (s: object): number | null => (impl ? impl.agirlik(s) : null);
