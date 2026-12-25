/**
 * Görev DONUSUM-ANIM PR-2 (yalnız görünüm): tek seferlik efektlerin ömrü. Her efekt kendi süresi dolunca ekrandan kalkar; arkasından
 * yeni olay gelmesi öncekinin silinmesini iptal etmez (eskiden ederdi: biten efektler listede birikir, ekran bütçesi dolar, durum
 * döngüleri sabit kareye düşerdi). React'e bağlı değil: `FxShots` listeyi, burası yalnız zamanlayıcıları tutar.
 */
import type { FxShot } from './fxPlan';

/** Efektin bittiği an (ms, oynamaya başladığı çizimden): bekleme, parçaların kendi gecikmesi, süre (döngü iki tur). */
export const efektSonu = (s: Pick<FxShot, 'delay' | 'sprite' | 'points' | 'fire'>): number =>
  s.delay + Math.max(0, ...(s.points ?? s.fire?.flames ?? []).map((q) => q.delay)) + s.sprite.ms * (s.sprite.loop ? 2 : 1);

/** Son kareden sonraki pay (ms). */
const PAY = 80;

export function efektDefteri<T extends Parameters<typeof efektSonu>[0]>(sil: (biten: ReadonlySet<T>) => void) {
  const zaman = new Set<ReturnType<typeof setTimeout>>();
  return {
    ekle(liste: readonly T[]) {
      // Aynı anda bitenler tek zamanlayıcıda (alan büyüsünün yirmi hedefi tek yeniden çizim).
      const gruplar = new Map<number, Set<T>>();
      for (const s of liste) { const son = efektSonu(s); gruplar.set(son, (gruplar.get(son) ?? new Set<T>()).add(s)); }
      for (const [son, biten] of gruplar) {
        const t = setTimeout(() => { zaman.delete(t); sil(biten); }, son + PAY);
        zaman.add(t);
      }
    },
    /** Savaş ekranı kapanırken. */
    kapat() { for (const t of zaman) clearTimeout(t); zaman.clear(); },
  };
}
