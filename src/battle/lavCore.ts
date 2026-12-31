/**
 * Görev BIYOM-BINEK (kural sürümü 224+): lav canlılarının yaprak sorguları (veri `data/biyom.json` `lav`). Üç işaret:
 * - `yuzer`: lava girer, lav hızıyla gider, içinde durur (`yalniz`: kendi isteğiyle lavdan çıkamaz).
 * - `yurur`: lavın üstünde yürür ve durur.
 * - `dayanir`: kendi isteğiyle giremez; lava gelirse ateşe bağışık herkes gibidir.
 * Lava gelenin ne olacağını tek işlev söyler (`lav.ts` `lavSonucu`). Reducer ve hareket modülleri işaretleri buradan okur.
 */
import biyom from '../../data/biyom.json';
import { sameHex, type Offset } from '../rules/hex';
import { yurtOf } from './biyom';
import { biyom224On } from './biyom224Surum';
import { groundBound, isAirborne } from './flight';
import { leafBody, riderOnMount } from './riderCore';
import { formMonsterId } from './shapeMonsterCore';
import type { BattleState, Combatant } from './types';

export interface LavKaydi { tur: 'yuzer' | 'yurur' | 'dayanir'; hizFt?: number; yalniz?: boolean }
const LAV = biyom.lav as Record<string, LavKaydi>;
export const LAVDAN_CIKIS = biyom.lavdanCikis;
/** Kıyısız lavda ateşe bağışığın saplanması (sayılar derin bataktakiyle aynı; test denetler). */
export const LAV_SAPLANMA = biyom.lavSaplanma;

type Kimlikli = Partial<Pick<Combatant, 'monsterId' | 'tabanId' | 'shape'>>;
type Surumlu = { kuralSurumu?: number };

/** Yaratığın lav işareti (biçimdeyse biçimin); 223 ve altında yok. */
export function lavKaydi(state: Surumlu, c: Kimlikli | undefined): LavKaydi | undefined {
  if (!c || !biyom224On(state)) return undefined;
  const id = formMonsterId(c as Combatant);
  return id === undefined ? undefined : LAV[id];
}
/** Lava kendi isteğiyle girip orada durabilir mi (yüzen ya da üstünde yürüyen). */
export const lavaGirer = (state: Surumlu, c: Kimlikli | undefined): boolean => { const k = lavKaydi(state, c); return !!k && k.tur !== 'dayanir'; };
/** Kendi isteğiyle lavdan çıkamaz mı (Köz Pirana). */
export const lavaBagli = (state: Surumlu, c: Kimlikli | undefined): boolean => !!lavKaydi(state, c)?.yalniz;

/** Haritada lav var mı (hızlı yol; karo dizisi başına bir kez). */
const lavli = new WeakMap<readonly string[], boolean>();
export function lavVar(state: Pick<BattleState, 'map'>): boolean {
  const t = state.map?.tiles;
  if (!t) return false;
  let v = lavli.get(t);
  if (v === undefined) { v = t.some((r) => r.includes('~')); lavli.set(t, v); }
  return v;
}
export const lavKaro = (state: Pick<BattleState, 'map'>, h: Offset): boolean => state.map?.tiles[h.row]?.[h.col] === '~';

/** Gövdesinin bir altıgeni lavda ve yerde mi (uçan değil; süzülen lava değer). */
export function lavda(state: BattleState, c: Combatant): boolean {
  return !!c.pos && lavVar(state) && groundBound(c) && (c.altitudeFt ?? 0) <= 0 && leafBody(state, c).some((h) => lavKaro(state, h));
}

/** Üstünde oturduğu binek (ayrılmış binici değil). */
export const oturduguBinek = (state: BattleState, c: Combatant): Combatant | undefined =>
  (c.riding && riderOnMount(state, c) ? state.combatants[c.riding] : undefined);

/** Lav kenarı ısısı işlemez mi: lav canlısı ya da lavda yüzen/yürüyen bineğin binicisi. */
export const lavIsisizi = (state: BattleState, c: Combatant): boolean => biyom224On(state) && (!!yurtOf(c)?.lavIsi || !!lavKaydi(state, c) || lavaGirer(state, oturduguBinek(state, c)));

/** Lava saplanmış mı (224+; ateşe bağışık, kıyısız lav): yürüyemez, çık ya da çekilmeli; sayaç `mapStatus.sink` (bataktaki alan). */
export const stuckInLava = (state: BattleState, c: Combatant): boolean =>
  biyom224On(state) && c.mapStatus.sink > 0 && lavda(state, c) && !lavaGirer(state, c);

/** Reducer: lavdaki lav canlısının hızı (ft; `Combatant.lavHizi`), değilse yok. */
export function lavHiziOf(state: BattleState, c: Combatant): number | undefined {
  if (!c.pos || !lavVar(state)) return undefined;
  const k = lavKaydi(state, c);
  return k?.hizFt && !isAirborne(c) && (c.altitudeFt ?? 0) <= 0 && lavKaro(state, c.pos) ? k.hizFt : undefined;
}
/** Reducer sonu: `lavHizi` konumdan türetilir (yüzmedeki `inWater` gibi; replay aynı). */
export function syncLav(state: BattleState): BattleState {
  if (!biyom224On(state) || !lavVar(state)) return state;
  let next = state;
  for (const c of Object.values(state.combatants)) {
    const v = lavHiziOf(state, c);
    if (v === c.lavHizi) continue;
    const { lavHizi: _l, ...rest } = c;
    next = { ...next, combatants: { ...next.combatants, [c.id]: (v === undefined ? rest : { ...rest, lavHizi: v }) as Combatant } };
  }
  return next;
}

export const ayniYer = (a: Offset | null | undefined, b: Offset | null | undefined): boolean => (!a || !b ? !a && !b : sameHex(a, b));
