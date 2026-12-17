// ORMAN-ACIKLIK: v2 ham görselinin yolu ve ızgara verisine ölçeği (saf; sharp yok, testlenir). Kullanan: `v2-gorsel.ts`, `v2-izgara.ts`,
// `v2-koordinat.ts`.
import fs from 'node:fs';
import path from 'node:path';

/** ORMAN-ACIKLIK: uzantısız `dosya` için denenen uzantılar (sırayla). */
export const HAM_UZANTILAR = ['.jpg', '.jpeg', '.png', '.webp'] as const;

/** Ham görselin yolu: `dosya` uzantılıysa olduğu gibi; uzantısızsa `HAM_UZANTILAR` sırasıyla ilk bulunan (yoksa hata). */
export function hamDosya(ham: string, dosya: string): string {
  if (path.extname(dosya)) return path.join(ham, dosya);
  for (const u of HAM_UZANTILAR) {
    const yol = path.join(ham, dosya + u);
    if (fs.existsSync(yol)) return yol;
  }
  throw new Error(`${dosya}: ham görsel yok (${HAM_UZANTILAR.join(', ')} denendi)`);
}

/**
 * ORMAN-ACIKLIK: ham görselin ızgara verisine (köşeler, poligonlar `boyut` pikselinde) ölçeği. Boyut aynıysa 1; aynı oranda (en çok
 * %0,5 fark) başka boyuttaysa ham en / `boyut` eni; oran farklıysa hata (bugünkü davranış).
 */
export function hamOlcek(W: number, H: number, boyut: readonly [number, number], ad: string): number {
  if (W === boyut[0] && H === boyut[1]) return 1;
  const s = W / boyut[0];
  if (Math.abs(H / boyut[1] - s) / s > 0.005) throw new Error(`${ad}: boyut ${W}×${H}, ızgarada ${boyut.join('×')} (oran farklı)`);
  return s;
}
