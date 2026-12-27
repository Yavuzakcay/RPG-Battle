/**
 * Görev METIN-DUZELT PR D (kural sürümü 205): katalog eşyasının sürüm katmanı `s205`: sabit etkisine (`passive`) ve tüketilebilirine
 * (`use`) eklenen alanlar (`s211`: PR H). Alanların hepsi motorda zaten olan etkilerdir; 204 ve altı bu katmanı okumaz. Yaprak modül, saf.
 */
import type { Item } from '../data/types';
import { METIN_DUZELT4_VERSION } from './metinDuzelt4Surum';
import { METIN_DUZELT5_VERSION } from './metinDuzelt5Surum';
import { METIN_DUZELT6_VERSION } from './metinDuzelt6Surum';
import { KATALOG_GUC_VERSION } from './katalogGucSurum';

/** Görev KATALOG-GUC (218): katmanın alanlarını ekler; `null` alanı kaldırır. */
const ekle = <T,>(a: T, b: Record<string, unknown> | undefined): T => {
  if (!b) return a;
  const o: Record<string, unknown> = { ...(a as Record<string, unknown> | undefined) };
  for (const [k, v] of Object.entries(b)) if (v === null) delete o[k]; else o[k] = v;
  return o as T;
};
/** Eşyanın savaş kural sürümündeki hâli (isabet eki, bonus, yüklü büyüler; sabit etki ve kullanım ayrı okunur). */
export const esyaAt = <T extends Pick<Item, 's218'>>(it: T, surum: number): T => {
  if (!it.s218 || surum < KATALOG_GUC_VERSION) return it;
  const { passive: _p, use: _u, ...kalan } = it.s218;
  return ekle(it, kalan);
};

/** Eşyanın savaş kural sürümündeki sabit etkisi. */
export const pasifAt = (it: Pick<Item, 'passive' | 's205' | 's211' | 's218'>, surum: number): Item['passive'] => {
  const p = surum >= METIN_DUZELT4_VERSION && it.s205?.passive ? { ...it.passive, ...it.s205.passive } : it.passive;
  const q = surum >= METIN_DUZELT6_VERSION && it.s211?.passive ? { ...p, ...it.s211.passive } : p;
  return surum >= KATALOG_GUC_VERSION ? ekle(q, it.s218?.passive) : q;
};

/** Tüketilebilirin savaş kural sürümündeki kullanımı (`s209`: METIN-DUZELT PR F). */
export const kullanimAt = (it: Pick<Item, 'use' | 's205' | 's209' | 's218'>, surum: number): Item['use'] => {
  let u = it.use;
  if (u && it.s205?.use && surum >= METIN_DUZELT4_VERSION) u = { ...u, ...it.s205.use } as Item['use'];
  if (u && it.s209?.use && surum >= METIN_DUZELT5_VERSION) u = { ...u, ...it.s209.use } as Item['use'];
  return u && surum >= KATALOG_GUC_VERSION ? ekle(u, it.s218?.use) : u;
};
