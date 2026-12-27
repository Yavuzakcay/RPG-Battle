/**
 * Görev BIYOM-BINEK (kural sürümü 224+): lav canlılarının yaprak sorguları (veri `data/biyom.json` `lav`). Lav bugün uçmayan herkese
 * ölümcüldür; üç işaret dışında aynen kalır:
 * - `yuzer`: lava girer, lav hızıyla gider, içinde durur (`yalniz`: kendi isteğiyle lavdan çıkamaz).
 * - `yurur`: lavın üstünde yürür ve durur.
 * - `dayanir`: kendi isteğiyle giremez; itilir ya da düşerse hasarsız en yakın boş kıyıya çıkar.
 * Lava düşenin ne olacağını tek işlev söyler (`lavSonucu`); olayları `lav.ts` üretir. Reducer ve hareket modülleri buradan okur.
 */
import biyom from '../../data/biyom.json';
import { sameHex, type Offset } from '../rules/hex';
import { biyom224On } from './biyom224Surum';
import { groundBound, isAirborne } from './flight';
import { leafBody, riderOnMount } from './riderCore';
import { formMonsterId } from './shapeMonsterCore';
import type { BattleState, Combatant } from './types';

export interface LavKaydi { tur: 'yuzer' | 'yurur' | 'dayanir'; hizFt?: number; yalniz?: boolean }
const LAV = biyom.lav as Record<string, LavKaydi>;
export const LAVDAN_CIKIS = biyom.lavdanCikis;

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
const oturduguBinek = (state: BattleState, c: Combatant): Combatant | undefined =>
  (c.riding && riderOnMount(state, c) ? state.combatants[c.riding] : undefined);

/** Lav kenarı ısısı işlemez mi: lav canlısı ya da lavda yüzen/yürüyen bineğin binicisi. */
export const lavIsisizi = (state: BattleState, c: Combatant): boolean => biyom224On(state) && (!!lavKaydi(state, c) || lavaGirer(state, oturduguBinek(state, c)));

/** Lava gelenin sonucu: zarar görmez, hasarsız kıyıya çıkar, yanıp kıyıya çıkar ya da ölür. */
export type LavSonucu = 'guvende' | 'kiyi' | 'yanar' | 'olur';

/**
 * Tek denetim: itme, düşme, atlama, ışınlanma, düdükle gelme, lav yükselmesi ve biçim değişimi hepsi bunu sorar. `once`: komuttan
 * önceki durum (lav bineğinden düşen ve lav canlısı biçimi biten oradan bilinir).
 */
export function lavSonucu(state: BattleState, c: Combatant, once?: BattleState): LavSonucu {
  if (!groundBound(c)) return 'guvende';
  if (!biyom224On(state)) return 'olur';
  const kendi = lavKaydi(state, c);
  if (kendi) return kendi.tur === 'dayanir' ? 'kiyi' : 'guvende';
  const binek = oturduguBinek(state, c);
  const b = lavKaydi(state, binek);
  // Dayanan binek batınca binicisi lava değer (⚠ yorum); yüzen/yürüyen bineğin binicisi yalnız üstündeyken korunur.
  if (b) return b.tur === 'dayanir' ? 'yanar' : 'guvende';
  for (const s of [state, once]) {
    const o = s?.combatants[c.id];
    if (!s || !o) continue;
    if (lavKaydi(s, o)) return 'yanar';
    const m = o.riding ? s.combatants[o.riding] : undefined;
    // Lavdaki lav bineğinden düşen/itilen: binek şimdi ya da komuttan önce lavdaydı (kıyıdaki binekten itilen herkes gibidir).
    if (m && lavKaydi(s, m) && riderOnMount(s, o) && [state, s].some((x) => { const y = x.combatants[m.id]; return !!y && lavda(x, y); })) return 'yanar';
  }
  return 'olur';
}

/** İtilince/yer değiştirince lava gelse ne olur: oturan binici bineğinden ayrılmış sayılır. */
export function lavAyrilinca(state: BattleState, c: Combatant): LavSonucu {
  if (!oturduguBinek(state, c)) return lavSonucu(state, c);
  const yaya = { ...c, riding: undefined } as Combatant;
  return lavSonucu({ ...state, combatants: { ...state.combatants, [c.id]: yaya } }, yaya, state);
}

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
