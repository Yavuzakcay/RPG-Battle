/**
 * Görev KATALOG-GUC-TAM (kural sürümü 109): katalog güç verisine erişim (`data/katalog-gucler.json`, canavar kimliğine göre).
 * 108 ve altında hiçbir kayıt dönmez (eski kayıt ve replay aynen). Yaprak modül (yalnız veri ve sürüm).
 */
import data from '../../data/katalog-gucler.json';
import { katalog109On } from './katalog109Surum';
import { katalog110On } from './katalog110Surum';
import { gemTam1On } from './gemTamSurum';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import type { K109Aura, K109Monster } from './katalog109Types';
import type { AuraSpec } from './auraCore';
import type { BattleState, Combatant } from './types';
import { hexesWithin, type HexScaleSrc } from '../rules/hexScale';

const DATA = withOldNames((data as unknown as { canavarlar: Record<string, K109Monster> }).canavarlar);

/**
 * Görev BOSS-ADLARI-DEX: `eskiAdlar` (eski saldırı adı → yeni) kaydın ad anahtarlı tablolarını eski adla da açar; yarım kalmış
 * kayıtlı savaşta savaşçının saldırısı eski adı taşır. `s110` katmanına da uygulanır. Yeni adlı kayıt değişmez.
 */
function withOldNames(all: Record<string, K109Monster>): Record<string, K109Monster> {
  const open = <T>(t: Record<string, T> | undefined, map: Record<string, string>): Record<string, T> | undefined => {
    if (!t) return t;
    const out = { ...t };
    for (const [eski, yeni] of Object.entries(map)) if (t[yeni] !== undefined && out[eski] === undefined) out[eski] = t[yeni]!;
    return out;
  };
  const fix = <M extends Omit<K109Monster, 's110'>>(g: M, map: Record<string, string>): M => ({ ...g,
    ...(g.ekler ? { ekler: open(g.ekler, map) } : {}), ...(g.saveEk ? { saveEk: open(g.saveEk, map) } : {}),
    ...(g.alanBirak ? { alanBirak: open(g.alanBirak, map) } : {}), ...(g.hedefSayisi ? { hedefSayisi: open(g.hedefSayisi, map) } : {}) });
  return Object.fromEntries(Object.entries(all).map(([id, g]) => {
    const map = g.eskiAdlar;
    if (!map) return [id, g];
    return [id, { ...fix(g, map), ...(g.s110 ? { s110: fix(g.s110, map) } : {}), ...(g.s200 ? { s200: fix(g.s200, map) } : {}) }];
  }));
}

/** GECE-KATALOG-KALAN (110): `s110` bloğu kaydın üst anahtarlarının yerine geçer (önbellekli birleşik kayıt). */
const MERGED110 = new Map<string, K109Monster>();
const BASE109 = new Map<string, K109Monster>();
const MERGED132 = new Map<string, K109Monster>();
const MERGED200 = new Map<string, K109Monster>();
function merged110(id: string, g: K109Monster): K109Monster {
  if (!g.s110 && !g.s132 && !g.s200) return g;
  let m = MERGED110.get(id);
  if (!m) { const { s110, s132: _z, s200: _y, ...base } = g; m = { ...base, ...(s110 ?? {}) }; MERGED110.set(id, m); }
  return m;
}
/** Canavar kimliğinin 109 kaydı (sürüm < 109 ya da kayıt yoksa undefined; 110+ `s110` katmanıyla). */
export function gucOf(s: Pick<BattleState, 'kuralSurumu'> | undefined, monsterId: string | undefined): K109Monster | undefined {
  if (!monsterId || !katalog109On(s)) return undefined;
  const g = DATA[monsterId];
  if (!g) return undefined;
  // Görev METIN-DUZELT PR B (200): `s200` bloğu 132 birleşik kaydın üst anahtarlarının yerine geçer (199 ve altı aynen).
  if (g.s200 && metinDuzelt2On(s)) {
    let m = MERGED200.get(monsterId);
    if (!m) { m = { ...merged110(monsterId, g), ...(g.s132 ?? {}), ...g.s200 } as K109Monster; MERGED200.set(monsterId, m); }
    return m;
  }
  // Görev GEM-TAM Faz 1 (132): `s132` bloğu 110 birleşik kaydın üst anahtarlarının yerine geçer (taş ejderhalar; 131 ve altı aynen).
  if (g.s132 && gemTam1On(s)) {
    let m = MERGED132.get(monsterId);
    if (!m) { m = { ...merged110(monsterId, g), ...g.s132 } as K109Monster; MERGED132.set(monsterId, m); }
    return m;
  }
  if (katalog110On(s)) return merged110(monsterId, g);
  if (!g.s110 && !g.s132 && !g.s200) return g;
  let b = BASE109.get(monsterId);
  if (!b) { const { s110: _x, s132: _y, s200: _z, ...base } = g; b = base; BASE109.set(monsterId, b); }
  return b;
}
/**
 * Görev DUSMAN-KAGIT-2B: savaşçının katalog kaydı kimliği: canavar kimliği, yoksa kâğıt bossun kurulumda bağlanan katalog
 * kimliği (`katalogId`; profilin `katalog` alanından, yalnız B aşamasından sonra kurulan savaşçıda). Canavar yolu aynen.
 */
export const gucKimligi = (c: Pick<Combatant, 'monsterId' | 'katalogId' | 'tabanId'>): string | undefined => c.monsterId ?? c.katalogId ?? c.tabanId;
/** Bütün kayıtlar (testler ve belgeler için). */
export const allGuc = (): Record<string, K109Monster> => DATA;

/**
 * Görev V2-HARITA B2: verideki auralar (yarıçap ft, `radiusFt`) → savaşçının aura kaydı (`radius` altıgen = ⌊ft / hexFeet⌋;
 * 5 ft ızgarada eski değer). Anahtar sırası korunur (aynı yerde `radius`).
 */
export function k109Auras(list: readonly K109Aura[], s: HexScaleSrc): AuraSpec[] {
  return list.map((a) => Object.fromEntries(Object.entries(a).map(([k, v]) => (k === 'radiusFt' ? ['radius', hexesWithin(v as number, s)] : [k, v]))) as unknown as AuraSpec);
}

/**
 * Savaş başı (ve savaşta eklenen canavarın) 109 süren etkisi: canavar auraları (`auraCore`) ve pasifler (`pasif`: `k109` ve diğer
 * ActiveEffect alanları). Kayıt yoksa undefined. `monsterAbilitySetup` çağırır.
 */
export function k109SetupEffect(s: Pick<BattleState, 'kuralSurumu'> & { readonly hexFeet?: number }, c: { id: string; name: string; monsterId?: string; katalogId?: string }): import('./types').ActiveEffect | undefined {
  const g = gucOf(s, gucKimligi(c));
  if (!g || (!g.auralar?.length && !g.pasif)) return undefined;
  return { ...(g.pasif ?? {}), id: `k109:${c.id}`, name: c.name, sourceId: c.id, ...(g.auralar?.length ? { auras: k109Auras(g.auralar, s) } : {}) } as import('./types').ActiveEffect;
}
/** Savaş başının süreli etkileri (`baslangic`; Groggy Veil): mutlak tura dek. */
export function k109StartEffects(s: Pick<BattleState, 'kuralSurumu'>, c: { id: string; monsterId?: string; katalogId?: string }): import('./types').ActiveEffect[] {
  return (gucOf(s, gucKimligi(c))?.baslangic ?? []).map((b, i) => ({ ...b.etki, id: `k109:${c.id}:start:${i}`, sourceId: c.id, until: b.tur }) as import('./types').ActiveEffect);
}

/** Yetenek listesine 109 yamaları (kimliğe göre alan üstüne yazma) ve yeni yetenekler. */
export function k109Abilities<T extends { id: string }>(s: Pick<BattleState, 'kuralSurumu'>, monsterId: string | undefined, list: T[]): T[] {
  const g = gucOf(s, monsterId);
  if (!g || (!g.yetenekler && !g.yetenekEkle)) return list;
  return [...list.map((a) => (g.yetenekler?.[a.id] ? { ...a, ...g.yetenekler[a.id] } as T : a)), ...((g.yetenekEkle ?? []) as unknown as T[])];
}
/** Efsanevi eylem listesine 109 yamaları ve eklemeleri. */
export function k109Legendary<T extends { id: string }>(s: Pick<BattleState, 'kuralSurumu'>, monsterId: string | undefined, list: T[]): T[] {
  const g = gucOf(s, monsterId);
  if (!g?.efsanevi?.length) return list;
  const out = list.map((a) => { const p = g.efsanevi?.find((x) => x.id === a.id && x.patch); return p ? { ...a, ...p.patch } as T : a; });
  for (const x of g.efsanevi) if (x.add) out.push({ id: x.id, ...x.add } as unknown as T);
  return out;
}

/** Sahibine bağlı alanlar (savaş başında; `bagliAlanlar`). */
export function k109SetupZones(s: Pick<BattleState, 'kuralSurumu'> & { readonly hexFeet?: number }, c: { id: string; side: import('./types').Side; monsterId?: string; katalogId?: string }): import('./types').SpellZone[] {
  return (gucOf(s, gucKimligi(c))?.bagliAlanlar ?? []).map((z, i) => ({ id: `k109:${c.id}:bagli:${i}`, spellId: `k109:${z.name}`, name: z.name, casterId: c.id, side: c.side,
    dc: 0, slotLevel: 0, hexes: [], anchorId: c.id, radius: hexesWithin(z.radiusFt, s), spec: z.spec as import('./types').SpellZone['spec'] }));
}
/** Yalnız dost olabilen katalog canavarları (sürümden bağımsız kurulum kuralı). */
export const allyOnlyMonster = (monsterId: string): boolean => !!DATA[monsterId]?.yalnizDost;
