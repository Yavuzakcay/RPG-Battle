/** KUCUK-ARTIK-2: motor metninin çeviri kapısı; yaprak ve küçük (ana parçadaki ekranlar da kullanır). */
import { getLang } from '../i18n/dil';

/**
 * Motorun ürettiği ad, etiket ya da not → seçili dil (Türkçede aynen). Çeviriyi `ui/reasons.ts` kaydeder (İngilizce parça onu
 * hep yükler); ana parçadaki ekranlar işlevi buradan alır ki neden tablosu ana parçaya girmesin.
 */
let cevirici: ((msg: string) => string) | null = null;
export const setCevirici = (f: (msg: string) => string): void => { cevirici = f; };
export const motorText = (msg: string): string => (getLang() === 'en' && cevirici ? cevirici(msg) : msg);
