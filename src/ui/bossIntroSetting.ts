/** Görev KESIM-VE-EKLEME D: boss giriş kartı ayarı: Açık (varsayılan) / Kapalı; bu cihazda hatırlanır (savaş kopyasına girmez). */
const KEY = 'rpg-battle-boss-giris';

export function storedBossIntro(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveBossIntro(on: boolean): void {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* yalnızca bu oturumda */ }
}
