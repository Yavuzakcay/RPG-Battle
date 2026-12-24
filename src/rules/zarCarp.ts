/** Zar ifadesinin çarpanı (ayar düğmeleri: kademe tablosu `src/sim/kademe.ts`, çağrılan yaratık `src/battle/cagirma.ts`). Yaprak, saf. */

/** "8d8+30" × 0,5 → "4d8+15" (zar sayısı en az 1). */
export function zarCarp(dice: string, carpan: number): string {
  const m = /^(\d+)d(\d+)(?:\+(\d+))?$/.exec(dice);
  if (!m || carpan === 1) return dice;
  const ek = Math.round(Number(m[3] ?? 0) * carpan);
  return `${Math.max(1, Math.round(Number(m[1]) * carpan))}d${m[2]}${ek ? `+${ek}` : ''}`;
}
