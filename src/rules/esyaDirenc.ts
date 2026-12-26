/**
 * Görev METIN-DUZELT PR H (kural sürümü 210): hasar türü seçilen eşya direnci (Koruyucu Ejderha Mührü: on türden ikisi). Seçim
 * karakterde `esyaDirenc` (eşya kimliği → türler), donanım adımında yapılır; seçilmeyen yer listedeki ilk boş türle dolar (eski kayıt,
 * yapay zekânın karakteri). Yaprak modül, saf.
 */
import type { Item } from '../data/types';

export type DirencSecimi = NonNullable<Item['direncSecimi']>;

/** Seçilen türler, eksiği varsayılanla dolu (tam `adet` tane, yinelemesiz, yalnız listedekiler). */
export function direncSecimiOf(secim: DirencSecimi, secilen: readonly string[] | undefined): string[] {
  const gecerli = [...new Set(secilen ?? [])].filter((t) => secim.turler.includes(t)).slice(0, secim.adet);
  return [...gecerli, ...secim.turler.filter((t) => !gecerli.includes(t))].slice(0, secim.adet);
}

/** `i`'inci yere `tur` yazılır; o tür başka yerdeyse yer değiştirirler. */
export function direncSec(secim: DirencSecimi, secilen: readonly string[] | undefined, i: number, tur: string): string[] {
  const l = direncSecimiOf(secim, secilen);
  const eski = l[i];
  return l.map((t, k) => (k === i ? tur : t === tur && eski !== undefined ? eski : t));
}
