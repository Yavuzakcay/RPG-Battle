/**
 * Görev METIN-DUZELT PR D (kural sürümü 205): katalog eşyasının sürüm katmanı `s205`: sabit etkisine (`passive`) ve tüketilebilirine
 * (`use`) eklenen alanlar. Alanların hepsi motorda zaten olan etkilerdir; 204 ve altı bu katmanı okumaz. Yaprak modül, saf.
 */
import type { Item } from '../data/types';
import { METIN_DUZELT4_VERSION } from './metinDuzelt4Surum';
import { METIN_DUZELT5_VERSION } from './metinDuzelt5Surum';

/** Eşyanın savaş kural sürümündeki sabit etkisi. */
export const pasifAt = (it: Pick<Item, 'passive' | 's205'>, surum: number): Item['passive'] =>
  (surum >= METIN_DUZELT4_VERSION && it.s205?.passive ? { ...it.passive, ...it.s205.passive } : it.passive);

/** Tüketilebilirin savaş kural sürümündeki kullanımı (`s207`: METIN-DUZELT PR F). */
export const kullanimAt = (it: Pick<Item, 'use' | 's205' | 's207'>, surum: number): Item['use'] => {
  let u = it.use;
  if (u && it.s205?.use && surum >= METIN_DUZELT4_VERSION) u = { ...u, ...it.s205.use } as Item['use'];
  if (u && it.s207?.use && surum >= METIN_DUZELT5_VERSION) u = { ...u, ...it.s207.use } as Item['use'];
  return u;
};
