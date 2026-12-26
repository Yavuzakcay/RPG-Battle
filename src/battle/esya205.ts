/**
 * Görev METIN-DUZELT PR D (kural sürümü 205): katalog eşyasının sürüm katmanı `s205`: sabit etkisine (`passive`) ve tüketilebilirine
 * (`use`) eklenen alanlar. Alanların hepsi motorda zaten olan etkilerdir; 204 ve altı bu katmanı okumaz. Yaprak modül, saf.
 */
import type { Item } from '../data/types';
import { METIN_DUZELT4_VERSION } from './metinDuzelt4Surum';

/** Eşyanın savaş kural sürümündeki sabit etkisi. */
export const pasifAt = (it: Pick<Item, 'passive' | 's205'>, surum: number): Item['passive'] =>
  (surum >= METIN_DUZELT4_VERSION && it.s205?.passive ? { ...it.passive, ...it.s205.passive } : it.passive);

/** Tüketilebilirin savaş kural sürümündeki kullanımı. */
export const kullanimAt = (it: Pick<Item, 'use' | 's205'>, surum: number): Item['use'] =>
  (surum >= METIN_DUZELT4_VERSION && it.use && it.s205?.use ? { ...it.use, ...it.s205.use } as Item['use'] : it.use);
