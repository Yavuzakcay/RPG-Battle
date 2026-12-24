/**
 * Görev ODA-6a: canlı karakter kâğıdının ana parçadaki kancası (≈0,3 kB; oda kodu tembel parçada kalır). Uygulama kökü
 * karakter deposunu buraya yazıcı olarak bağlar; çevrimiçi oda istemcisi (`screens/odaCanli.ts`) Game Master'ın
 * değişikliğini asıl karaktere bununla yazar. Ters yön: kök her kayıtta `karakterlerKaydedildi` çağırır, istemci
 * odadaki kopyadan farkı gönderir. Oda yoksa ikisi de etkisiz.
 */
import type { SavedCharacter } from '../rules/builder';
import { uyelikleriOf, uyelikYaz } from '../rules/odaUyeligi';

type Yazici = (fn: (list: SavedCharacter[]) => SavedCharacter[], bildirim?: string) => void;
let yazici: Yazici | null = null;
let gonderici: ((list: SavedCharacter[]) => void) | null = null;

/** Uygulama kökü: karakter deposunun yazıcısı (null: kaldır). */
export function canliYaziciAyarla(f: Yazici | null): void { yazici = f; }
/** Oda istemcisi: asıl karakter listesini günceller (ekran açık olmasa da) ve isteğe bağlı bildirim gösterir. */
export function asilKarakterYaz(fn: (list: SavedCharacter[]) => SavedCharacter[], bildirim?: string): void { yazici?.(fn, bildirim); }
/**
 * HIZALANMA-DUZENLE: ekranda açık kalmış (eski) hâl kaydedilirken üyelik depodaki güncel kayıttan (ekran açıkken odadan atılma
 * kaybolmasın, eski üyelik geri yazılmasın).
 */
export function uyelikKoru(yeni: SavedCharacter, depoda: SavedCharacter | undefined): SavedCharacter {
  return !depoda || JSON.stringify(uyelikleriOf(yeni)) === JSON.stringify(uyelikleriOf(depoda)) ? yeni : uyelikYaz(yeni, uyelikleriOf(depoda));
}
/** Oda istemcisi: kayıtları dinler (null: bırak). */
export function canliGondericiAyarla(f: ((list: SavedCharacter[]) => void) | null): void { gonderici = f; }
/** Uygulama kökü: karakterler kaydedildi. */
export function karakterlerKaydedildi(list: SavedCharacter[]): void { gonderici?.(list); }
