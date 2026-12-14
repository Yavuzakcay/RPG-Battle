/**
 * Görev S2: nesne verisi ve etkin zemin (saf, döngüsüz: `movement.ts` `terrainAt` buradan okur). Nesne altıgenin
 * zeminini değiştirir: hareket (normal/zorlu/engel), örtü (yarım/3/4) ve görüş kesme; kapı ve masa duruma göre.
 * Böylece hareket, örtü, görüş ve yapay zekâ tek yerden etkilenir.
 */
import data from '../../data/nesneler.json';
import kaleKapi from '../../data/kale-kapi.json';
import type { TerrainType } from '../map/terrain';
import type { BattleState, MapObject, ObjectKind, ObjectState } from './types';
import type { Offset } from '../rules/hex';
import { hexesWithin, type HexScaleSrc } from '../rules/hexScale';

interface ObjectTerrain { movement: 'normal' | 'difficult' | 'blocked'; cover: 0 | 2 | 5; blocksSight: boolean }
export interface ObjectDef {
  tr: string; en: string; ac: number; hp: number; material: string; size: string; icon: string; aiRisk: number;
  /** Kuyruk KQ3 NA1: ağırlık (lb), dekor işareti (SRD karşılığı yok), büyülü eşya. */ agirlikLb?: number; dekor?: boolean; buyulu?: boolean; srd?: string;
  flammable?: boolean; carryable?: boolean; door?: boolean; /** Kuyruk 36 */ key?: boolean; weapon?: { damage: string; damageType: string; /** Görev TE99: gerçek silahın eşdeğeri (SRD "Weapon Equivalents"; zarı korunur). */ equivalent?: string }; explodes?: boolean; ignites?: boolean; onBreak?: 'oil' | 'fire'; defaultState?: ObjectState;
  /** Görev K26: iki kat hasar alınan türler (buz: ateş). */ vulnerable?: string[];
  /** Kuyruk K68a (sürüm 52): yapı yüksekliği (ft; Earthquake çöküşü). Yoksa yapı değil. */ yukseklikFt?: number;
  /** Görev KALE-GECE-KAPISI: yalnız bu hasar türlerinden hasar alır (zincir: kesici, ateş, yıldırım, soğuk). */ yalnizHasar?: string[];
  /** Görev KALE-GECE-KAPISI: silahla saldırılmaz (kepenk, asma köprü). */ saldirilmaz?: boolean;
  terrain: ObjectTerrain; states?: Partial<Record<ObjectState, ObjectTerrain>>;
}
/** Görev KALE-GECE-KAPISI: kale gece kapısının nesne türleri `data/kale-kapi.json` `nesneler`'den eklenir (zincir, köprü, kepenk, kapı). */
export const OBJECTS = { ...data.kinds, ...kaleKapi.nesneler } as unknown as Record<ObjectKind, ObjectDef>;
export const OBJECT_KINDS = Object.keys(OBJECTS) as ObjectKind[];
export const OBJECT_DATA = data as unknown as {
  oilSpill: number; lockDc: number;
  /** Görev V2-HARITA B2: patlama yarıçapı ft (`radiusFt`; altıgen ⌊ft / hexFeet⌋, `kegRadius`). */
  keg: { save: 'dex'; dc: number; damage: string; damageType: string; radiusFt: number; half: boolean; srd: string };
};
/** Barut fıçısı patlama yarıçapı (altıgen; 5 ft ızgarada 2). */
export const kegRadius = (s: HexScaleSrc): number => hexesWithin(OBJECT_DATA.keg.radiusFt, s);

const key = (h: Offset) => `${h.col},${h.row}`;

/** Nesnenin kapladığı altıgenler (çoğunda yalnız `at`; v2 haritada geniş kapı). */
export const objectHexes = (o: Pick<MapObject, 'at' | 'kaplar'>): Offset[] => (o.kaplar ? [o.at, ...o.kaplar] : [o.at]);
/** Nesne bu altıgende mi. */
export const onObject = (o: Pick<MapObject, 'at' | 'kaplar'>, h: Offset): boolean => key(o.at) === key(h) || !!o.kaplar?.some((x) => key(x) === key(h));

/** Altıgendeki nesne (yoksa undefined). */
export function objectAt(state: Pick<BattleState, 'map'>, h: Offset): MapObject | undefined {
  const list = state.map?.objects;
  if (!list?.length) return undefined;
  const k = key(h);
  return list.find((o) => !o.carriedBy && (key(o.at) === k || (o.kaplar !== undefined && onObject(o, h))));
}

/** Zeminin nesneyle birleşik hâli: hareket ve görüş nesneden, örtü ikisinin büyüğü; ad nesnenin. */
export function withObject(t: TerrainType, o: MapObject): TerrainType {
  const def = OBJECTS[o.kind];
  if (!def) return t;
  const ot = (o.state && def.states?.[o.state]) || def.terrain;
  const movement = ot.movement === 'blocked' || t.movement === 'blocked' ? 'blocked'
    : t.movement === 'deadly' ? 'deadly' : ot.movement === 'difficult' || t.movement === 'difficult' ? 'difficult' : t.movement;
  return { ...t, name: def.tr, movement, cover: Math.max(t.cover, ot.cover) as TerrainType['cover'], blocksSight: !!(t.blocksSight || ot.blocksSight) };
}
