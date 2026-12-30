/**
 * Görev BIYOM-BINEK (kural sürümü 224+): biyom alışkanlığı (veri `data/biyom.json` `alisik` ve `zemin`). Alışık yaratığa o zemin zorlu
 * arazi sayılmaz ve onu batırmaz. Etki canavar özelliklerinin süren etkisine yazılır (`monsterTraits.ts`): `iceWalker` ve `normalTiles`
 * var olan alanlar; `karYurur` şiddetli karda açık karın, `batmaz` derin batağın ve batıran çamurun etkisini kaldırır. Yaprak modül.
 */
import veri from '../../data/biyom.json';
import { biyom224On } from './biyom224Surum';
import type { ActiveEffect, BattleState, Combatant, YurtEtki } from './types';
import { zemin225On } from './zemin225Surum';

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
  // ZEMIN-SRD: derin kum (`D`) yalnız 225+ haritalarında var; eski savaşın etkisi aynen kalır.
  const karolar = [...new Set(e.flatMap((x) => x.normalTiles ?? []))].filter((k) => k !== 'D' || zemin225On(state));
  return {
    ...(e.some((x) => x.iceWalker) ? { iceWalker: true as const } : {}), ...(karolar.length ? { normalTiles: karolar } : {}),
    ...(e.some((x) => x.karYurur) ? { karYurur: true as const } : {}), ...(e.some((x) => x.batmaz) ? { batmaz: true as const } : {}),
  };
}

type Fx = Pick<Combatant, 'effects'> & Partial<Pick<Combatant, 'shape'>>;
/**
 * Görev ZEMIN-SRD (225+): ırkının yurdu (etkide `yurt`, `YURT`). Biçim değiştirmişken (Wild Shape, Polymorph, ele geçirilmiş beden) işlemez:
 * biçimin kendi alışkanlığı geçer.
 */
export const yurtOf = (c: Fx | undefined): YurtEtki | undefined => (!c || c.shape ? undefined : c.effects?.find((e) => e.yurt)?.yurt);
export const batmaz = (c: Fx | undefined): boolean => !!c?.effects?.some((e) => e.batmaz) || !!yurtOf(c)?.batmaz;
export const karYurur = (c: Fx | undefined): boolean => !!c?.effects?.some((e) => e.karYurur) || !!yurtOf(c)?.karYurur;
/** Buz ve kar yavaşlatmaz, buzda kaymaz (Ice Walk ya da yurt). */
export const buzdaYurur = (c: Fx | undefined): boolean => !!c?.effects?.some((e) => e.iceWalker) || !!yurtOf(c)?.iceWalker;
/** Zorlu arazi sayılmayan zemin harfleri (alışkanlık, eşya, yurt); yoksa null. */
export function kolayZemin(c: Fx): Set<string> | null {
  const y = yurtOf(c)?.normalTiles;
  if (!y && !c.effects?.some((e) => e.normalTiles)) return null;
  return new Set([...(c.effects ?? []).flatMap((e) => e.normalTiles ?? []), ...(y ?? [])]);
}

/** Bu zemin harfi yaratığı yavaşlatmaz mı (alışkanlık, Ice Walk, yurt). */
export const zemineAlisik = (c: Fx, ch: string): boolean => !!kolayZemin(c)?.has(ch) || ((ch === 'i' || ch === 'q') && (buzdaYurur(c) || (ch === 'q' && karYurur(c))));

// ---------------------------------------------------------------------------------------------
// Irk yurdu (`data/biyom.json` `yurt`)

const YURT = veri.yurt as Record<string, { ad: { tr: string; en: string }; zemin: string[]; ek?: Omit<YurtEtki, 'normalTiles'>; yalnizMetin?: boolean }>;
const TUR_YURDU = veri.turYurdu as Record<string, string>;
export const YURT_ETKISI = 'yurt:';
/** Türün (soyu varsa soyunun) yurt kaydı: `tür/soy` yoksa `tür`. */
const yurtKaydi = (raceId: string, lineageId?: string) => YURT[(lineageId && TUR_YURDU[`${raceId}/${lineageId}`]) || TUR_YURDU[raceId] || ''];
/** "Yurdu: …" satırının metni (karakter oluşturucu, karakter kâğıdı); yurdu yoksa null. */
export const yurtMetni = (raceId: string, lineageId?: string): { tr: string; en: string } | null => yurtKaydi(raceId, lineageId)?.ad ?? null;
/** Savaşçıya yazılan yurt etkisi (224 ve altında `withYurt` siler). */
export function yurtEtkisi(raceId: string, lineageId: string | undefined, id: string): ActiveEffect[] {
  const k = yurtKaydi(raceId, lineageId);
  if (!k || k.yalnizMetin) return [];
  const e = k.zemin.map((z) => ZEMIN[z]!.etki);
  const yurt: YurtEtki = { ...Object.assign({}, ...e.map(({ normalTiles: _, ...x }) => x)), ...(k.ek ?? {}) };
  const karolar = [...new Set(e.flatMap((x) => x.normalTiles ?? []))];
  if (karolar.length) yurt.normalTiles = karolar;
  return [{ id: `${YURT_ETKISI}${raceId}`, name: `Yurdu: ${k.ad.tr}`, sourceId: id, yurt }];
}
/** 224 ve altı savaşta yurt etkisi yok (kayıt ve tekrar eskisiyle aynı). */
export function withYurt(state: BattleState): BattleState {
  if (zemin225On(state) || !Object.values(state.combatants).some((c) => c.effects?.some((e) => e.yurt))) return state;
  return { ...state, combatants: Object.fromEntries(Object.entries(state.combatants).map(([id, c]) => [id, yurtsuz(c)])) };
}
export const yurtsuz = (c: Combatant): Combatant => (c.effects?.some((e) => e.yurt) ? { ...c, effects: c.effects.filter((e) => !e.yurt) } : c);
