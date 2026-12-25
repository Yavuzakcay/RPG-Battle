/** Haritanın seçili dildeki adı: metin tablosundaki ad (`gm.mapInfo`), yoksa kaydın kendi (Türkçe) adı. */
import { t } from '../i18n';

export const haritaAdi = (m: { id: string; name: string }): string => t().gm.mapInfo[m.id]?.name ?? m.name;
