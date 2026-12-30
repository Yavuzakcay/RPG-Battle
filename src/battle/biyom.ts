/**
 * Görev BIYOM-BINEK (kural sürümü 224+): biyom alışkanlığı (veri `data/biyom.json` `alisik` ve `zemin`). Alışık yaratığa o zemin zorlu
 * arazi sayılmaz ve onu batırmaz. Etki canavar özelliklerinin süren etkisine yazılır (`monsterTraits.ts`): `iceWalker` ve `normalTiles`
 * var olan alanlar; `karYurur` şiddetli karda açık karın, `batmaz` derin batağın ve batıran çamurun etkisini kaldırır. Yaprak modül.
 */
import veri from '../../data/biyom.json';
import { biyom224On } from './biyom224Surum';
import type { ActiveEffect, Combatant } from './types';

interface Zemin { ad: { tr: string; en: string }; etki: { iceWalker?: boolean; normalTiles?: string[]; karYurur?: boolean; batmaz?: boolean } }
const ZEMIN = veri.zemin as Record<string, Zemin>;
const ALISIK = veri.alisik as Record<string, string[]>;

/** Yaratığın alışık olduğu zeminler (Dungeondex kartı); yoksa boş. */
export const alisikZeminler = (id: string): Array<{ tr: string; en: string }> => (ALISIK[id] ?? []).flatMap((z) => (ZEMIN[z] ? [ZEMIN[z]!.ad] : []));

/** Alışkanlığın süren etki alanları; alışkanlığı yoksa ya da 223 ve altında null. */
export function biyomEtkisi(state: { kuralSurumu?: number }, id: string): Partial<ActiveEffect> | null {
  const list = biyom224On(state) ? ALISIK[id] : undefined;
  if (!list?.length) return null;
  const e = list.map((z) => ZEMIN[z]!.etki);
  const karolar = [...new Set(e.flatMap((x) => x.normalTiles ?? []))];
  return {
    ...(e.some((x) => x.iceWalker) ? { iceWalker: true as const } : {}), ...(karolar.length ? { normalTiles: karolar } : {}),
    ...(e.some((x) => x.karYurur) ? { karYurur: true as const } : {}), ...(e.some((x) => x.batmaz) ? { batmaz: true as const } : {}),
  };
}

export const batmaz = (c: Pick<Combatant, 'effects'> | undefined): boolean => !!c?.effects?.some((e) => e.batmaz);
export const karYurur = (c: Pick<Combatant, 'effects'> | undefined): boolean => !!c?.effects?.some((e) => e.karYurur);
