/**
 * Mahşer kadroları (`data/mahser-kadro.json`): kâğıt bossun yanındaki refakatçiler. Game Master seçicisindeki "Kadrosuyla ekle"
 * ve denge ölçümü (`src/sim/bossSatir.ts`) aynı listeyi okur. Kadrodaki hayvan, SRD canavarının birebir statıyla ama kendi adı
 * ve jetonuyla gelir; tek başına seçilen canavar değişmez. Kod hiçbir boss adı bilmez.
 */
import data from '../../data/mahser-kadro.json';
import type { Monster } from '../data';
import { isKagitKey, KAGIT_PREFIX } from './sheetFoe';

interface Kadro { dusmanlar: Record<string, number>; hayvan?: { canavar: string; gorsel: string; ad: { tr: string; en: string } } }
const KADROLAR = data.kadrolar as unknown as Record<string, Kadro>;

/** Seçicide hayvanın sayaç anahtarı (aynı canavarın kendi sayacından ayrı). */
export const HAYVAN_PREFIX = 'hayvan:';

/** `kagit:<kimlik>` bossun kadrosu (yoksa undefined). */
export const mahserKadrosu = (kagitId: string): Kadro | undefined => KADROLAR[kagitId.slice(KAGIT_PREFIX.length)];
/** Yanında kimse olmayan kadro (boss tek başına). */
export const tekBasina = (k: Kadro): boolean => Object.keys(k.dusmanlar).length === 1;

/** "Kadrosuyla ekle": seçici sayaçları (`canavar`: canavar ya da hayvan anahtarı → adet) ve kâğıt düşmanlar (`kagit`). */
export function kadroSayaclari(k: Kadro, kagitId: string): { canavar: Record<string, number>; kagit: Record<string, number> } {
  const canavar: Record<string, number> = {}, kagit: Record<string, number> = {};
  for (const [id, n] of Object.entries(k.dusmanlar)) {
    if (isKagitKey(id)) kagit[id] = n;
    else canavar[k.hayvan?.canavar === id ? `${HAYVAN_PREFIX}${kagitId}` : id] = n;
  }
  return { canavar, kagit };
}

export interface KadroHayvani { key: string; ad: { tr: string; en: string }; monster: Monster }
/** Kadroların hayvanları: `monster` `canavar` kaydının aynısı, yalnız jetonu kendisinin; adı (motorda Türkçe) savaş planında verilir. */
export function kadroHayvanlari(monsters: readonly Monster[]): KadroHayvani[] {
  return Object.entries(KADROLAR).flatMap(([id, { hayvan }]) => {
    const m = hayvan && monsters.find((x) => x.id === hayvan.canavar);
    return m && hayvan ? [{ key: `${HAYVAN_PREFIX}${KAGIT_PREFIX}${id}`, ad: hayvan.ad, monster: { ...m, avatar: hayvan.gorsel, avatarUyku: hayvan.gorsel } }] : [];
  });
}
