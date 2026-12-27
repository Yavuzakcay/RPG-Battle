/**
 * Görev KATALOG-GUC-TAM D: yuva kuralı (`sockets.ts`, `data/yuva-kurallari.json`) tembel parçada; `loadClassData` katalog
 * eşyalarıyla birlikte yükleyip burada kaydeder (ana parça sınırı; `mcHook.ts` deseni). Mühür taşları yalnız katalog eşyası
 * olduğundan kayıt öncesinde taş yoktur. Yaprak modül.
 */
export interface SocketImpl { isStone: (id: string) => boolean; socketItemNames: (s: { itemNames: string[]; armorName?: string | null; shield?: boolean; yuvalar?: Record<string, string[]> }) => string[];
  /** Görev METIN-DUZELT PR B: özel konaktaki Seviye 3 taşlar (Boss Savaş Sanatı). */ socketPowerNames: SocketImpl['socketItemNames'];
  /** Görev KUSANMA PR 2: konağı kalmayan taşlar. */ orphanStones: (s: Parameters<SocketImpl['socketItemNames']>[0]) => Array<{ key: string; stones: string[] }>;
  /** Görev HEX-TAKIM: eşyanın kaynaşmış taşına göre tuttuğu uyum yuvası. */ uyumBedeli: (itemId: string, s: Parameters<SocketImpl['socketItemNames']>[0]) => number;
  /** Görev TAS-VE-DORT-YER: kaldırılan taşların eski kayıttaki karşılığı. */ eskiTasGecisi: typeof import('./sockets').eskiTasGecisi; eskiTasAdi: (ad: string) => boolean;
  /** Görev METIN-DUZELT PR D: eşya yükünün okunur adı (`yukAdi.ts`). */ yukAdi: (id: string) => string | undefined }
let impl: SocketImpl | null = null;
export const setSocketImpl = (x: SocketImpl): void => { impl = x; };
export const socketImpl = (): SocketImpl | null => impl;
