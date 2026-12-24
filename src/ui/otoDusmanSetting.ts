/** Görev DOKUNMA: "Düşmanlar kendiliğinden oynasın" (tek cihazla oynanan savaş; varsayılan kapalı, bu cihazda hatırlanır). */
const KEY = 'rpg-battle-oto-dusman';

export function storedOtoDusman(): boolean {
  try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
}

export function saveOtoDusman(on: boolean): void {
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* yalnızca bu oturumda */ }
}
