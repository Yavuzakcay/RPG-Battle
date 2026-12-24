/**
 * Görev AKIN: koşu kaydının anahtarları, giriş ekranının okuduğu kısa özet ve cihazdaki en iyi dereceler. Hafif: motor, veri ve
 * i18n içe aktarmaz (ana parçada). Koşunun kendisi olay günlüğüyle `akinSave.ts`'te (tembel parça).
 */
import { jsonOku, yaz, yerelDepo, type Depo } from './depo';

export const AKIN_KEY = 'rpg-battle-akin';
/** Koşunun savaş kaydı: sıradan kayıtlı savaştan (`rpg-battle-save`) ayrı, ikisi birbirini ezmez. */
export const AKIN_SAVAS_KEY = 'rpg-battle-akin-savas';
export const AKIN_DERECE_KEY = 'rpg-battle-akin-dereceler';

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

/** Zorluk ve uzunluk başına en iyi derece: kazanılan savaş sayısı (hepsi kazanıldıysa koşu bitmiş demektir). */
export type AkinDereceler = Record<string, number>;
export const dereceAnahtari = (zorluk: string, uzunluk: number): string => `${zorluk}:${uzunluk}`;

export function akinDereceleri(s: Depo | null = yerelDepo()): AkinDereceler {
  return Object.fromEntries(Object.entries(jsonOku<Record<string, unknown>>(AKIN_DERECE_KEY, s) ?? {}).filter((e): e is [string, number] => typeof e[1] === 'number' && e[1] >= 0));
}

/** Dereceyi yazar; yeni en iyi ise true. */
export function dereceYaz(zorluk: string, uzunluk: number, kazanilan: number, s: Depo | null = yerelDepo()): boolean {
  const d = akinDereceleri(s);
  const k = dereceAnahtari(zorluk, uzunluk);
  if (kazanilan <= (d[k] ?? 0)) return false;
  return yaz(AKIN_DERECE_KEY, JSON.stringify({ ...d, [k]: kazanilan }), s);
}
