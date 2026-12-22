/**
 * Görev MAHSER-YOL-A PR2: Elmas Kabuk (kural sürümü 164; yalnız profilinde `elmasKabuk` olan kâğıt boss: Cebin). Tek vuruşun ham
 * toplamı `esik`in altındaysa hasar yok; `gecen` türler (force, psychic) eşiğe takılmaz. B/P/S direnci ayrı (`resistances`).
 * Eşik yalnız doğrudan vuruş ve büyü hasarında: hasar yolu `damageEffects`'e ham parçaları (`vurus`) verir. Süregelen hasar, aura,
 * zemin ve yüzey parça vermez: eşik işlemez, yalnız direnç. Tek uygulama yeri `damageEffects`.
 */
import type { Combatant } from './types';

export interface HasarParcasi { raw: number; applied: number; type?: string | undefined }
/** Eşiğe ve dirence takılmayan türler. */
export const KABUK_GECEN = ['force', 'psychic'];
export const KABUK_BPS = ['bludgeoning', 'piercing', 'slashing'];
const tip = (t: string | undefined) => (t ?? '').trim().toLowerCase();

export const tekParca = (raw: number, applied: number, type: string | undefined): HasarParcasi[] => [{ raw, applied, type }];
/** Saldırının ana hasarı + ek zarları. */
export const vurusParcalari = (raw: number, applied: number, type: string | undefined, extras: ReadonlyArray<{ raw: number; applied: number; type: string }>): HasarParcasi[] =>
  [{ raw, applied, type }, ...extras.map((x) => ({ raw: x.raw, applied: x.applied, type: x.type }))];

/** Kabuğun kestiği hasar (kesmiyorsa 0). `applied`: direnç ve tepkilerden sonraki toplam. */
export function kabukKeser(t: Pick<Combatant, 'elmasKabuk'>, applied: number, vurus: readonly HasarParcasi[] | undefined): number {
  const k = t.elmasKabuk;
  if (!k || !vurus || applied <= 0) return 0;
  const gecer = (p: HasarParcasi) => k.gecen.includes(tip(p.type));
  const ham = vurus.filter((p) => !gecer(p)).reduce((n, p) => n + p.raw, 0);
  if (ham >= k.esik) return 0;
  return Math.max(0, applied - vurus.filter(gecer).reduce((n, p) => n + Math.max(0, p.applied), 0));
}

/** Yapay zekâ ön puanı: ortalama ham hasarın kabuktan geçen payı (0–1). */
export function kabukPayi(t: Pick<Combatant, 'elmasKabuk'>, ham: number, type: string | undefined): number {
  const k = t.elmasKabuk;
  if (!k || k.gecen.includes(tip(type))) return 1;
  return ham < k.esik ? 0 : KABUK_BPS.includes(tip(type)) ? 0.5 : 1;
}
