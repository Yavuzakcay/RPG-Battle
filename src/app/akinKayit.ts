/**
 * Görev AKIN: koşu kaydının anahtarları, giriş ekranının okuduğu kısa özet. Hafif: motor, veri ve
 * i18n içe aktarmaz (ana parçada). Koşunun kendisi olay günlüğüyle `akinSave.ts`'te, en iyi dereceler `akinDerece.ts`'te (tembel parça).
 */
import { yerelDepo } from './depo';

export const AKIN_KEY = 'rpg-battle-akin';
/** Koşunun savaş kaydı: sıradan kayıtlı savaştan (`rpg-battle-save`) ayrı, ikisi birbirini ezmez. */
export const AKIN_SAVAS_KEY = 'rpg-battle-akin-savas';

/** Koşu kopyalarının kimlik ön eki: savaş sonucu asıl karaktere yazılmasın diye üye kimliği asıldan farklı. */
export const AKIN_UYE = 'akin:';
export const asilKimlik = (uyeId: string): string => (uyeId.startsWith(AKIN_UYE) ? uyeId.slice(AKIN_UYE.length) : uyeId);

type Okur = Pick<Storage, 'getItem'>;

/** Ana menü kartı için: kaçıncı savaşta, kaç savaşlık; bitmiş koşuda `bitti` (sonuç ekranı görülmeyi bekliyor). */
export interface AkinOzet { durak: number; uzunluk: number; zorluk: string; bitti: boolean }

export function akinOzeti(s: Okur | null = yerelDepo()): AkinOzet | null {
  try {
    const f = JSON.parse(s?.getItem(AKIN_KEY) ?? 'null') as { ozet?: Partial<AkinOzet> } | null;
    const o = f?.ozet;
    return o && typeof o.durak === 'number' && typeof o.uzunluk === 'number' && typeof o.zorluk === 'string' ? { durak: o.durak, uzunluk: o.uzunluk, zorluk: o.zorluk, bitti: o.bitti === true } : null;
  } catch { return null; }
}
