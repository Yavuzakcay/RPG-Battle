/** UNUTULANLAR-1: altıgen bilgi kutusunda ham bilgi (koordinat, zemin harfi, 0 yükseklik; Ayarlar ▸ Geliştirici, varsayılan kapalı). */
const KEY = 'rpg-battle-altigen-ham';

export function storedHexRaw(): boolean {
  try { return localStorage.getItem(KEY) === 'on'; } catch { return false; }
}

export function saveHexRaw(on: boolean): void {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* yalnızca bu oturumda */ }
}
