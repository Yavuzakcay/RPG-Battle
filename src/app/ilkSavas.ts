/**
 * Görev ILK-SAVAS: ana menüdeki "İlk savaşını yap" kartının işareti (ana parçada; yalnız bu cihaz, savaş kaydına ve karakterlere
 * girmez). Kart ilk açılışta görünür; eğitim bitince, atlanınca ya da kart kapatılınca kalkar. Ayarlar'dan her zaman açılır.
 */
export const ILK_SAVAS_KEY = 'rpg-battle-ilk-savas';

export function ilkSavasGoruldu(): boolean {
  try { return localStorage.getItem(ILK_SAVAS_KEY) !== null; } catch { return true; }
}
export function ilkSavasIsaretle(nasil: 'bitti' | 'atlandi' | 'kapatildi'): void {
  try { localStorage.setItem(ILK_SAVAS_KEY, nasil); } catch { /* yok */ }
}
/** Kart yalnız gerçekten yeni oyuncuya: işaret yok, kayıtlı karakter ve savaş yok. */
export const ilkSavasKarti = (karakterSayisi: number, kayitliSavas: boolean): boolean => karakterSayisi === 0 && !kayitliSavas && !ilkSavasGoruldu();
