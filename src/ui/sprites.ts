/**
 * Kuyruk 14 SP1, Kuyruk 15 K15C: yüzey/alan ve nesne sprite'ları (`data/sprite-esleme.json`). Yalnızca `npm run
 * sprite-ice`'ın ürettiği (`data/sprite-mevcut.json`) adlar kullanılır; yoksa null ve harita eski yer tutucuyu çizer.
 * Varyant (ağırlıklı), döndürme ve aynalama altıgen başına sütun/satır hash'iyle deterministik. Yalnızca görsel:
 * motor, replay ve kayıt bunlara bakmaz. Bu modül yalnızca savaş ekranı parçasında (tembel) yüklenir.
 */
import esleme from '../../data/sprite-esleme.json';
import mevcut from '../../data/sprite-mevcut.json';
import gorunum from '../../data/yuzey-gorunum.json';
import type { Offset } from '../rules/hex';
import type { SpellZone } from '../battle/types';

export type SpriteAnim = 'drift' | 'flicker' | 'shimmer' | 'rise' | 'none';
export interface SpriteDraw { name: string; opacity: number; scale: number }
type Variant = string | { name: string; agirlik?: number; anim?: SpriteAnim };
interface Entry { sprites: Variant[]; eski?: string; opacity?: number; scale?: number; renk?: string; soft?: boolean; anim?: SpriteAnim; ms?: number; tur?: string; dolgu?: 'opak' | 'yari'; tabanOpak?: number; kenar?: string }

const HAVE = new Set<string>((mevcut as { sprites: string[] }).sprites);
const ZONES = (esleme as unknown as { zones: Record<string, Entry> }).zones;
const OBJECTS = (esleme as unknown as { objects: Record<string, Entry> }).objects;
const EFFECTS = (esleme as unknown as { effects: Record<string, Entry> }).effects;
/** Kuyruk 16 K16A: tür önceliği (önce gelen çakışmada çizilir). */
export const SURFACE_PRIORITY: readonly string[] = (esleme as unknown as { oncelik: string[] }).oncelik;

/** Sütun/satırdan deterministik tamsayı (aynı altıgen hep aynı varyant). */
export function hexHash(h: Offset, salt = 0): number {
  let x = (h.col * 73856093) ^ (h.row * 19349663) ^ Math.imul(salt + 1, 83492791);
  x = Math.imul(x ^ (x >>> 13), 0x5bd1e995);
  return (x ^ (x >>> 15)) >>> 0;
}

/** Eksiz ad ile `-1` aynı varyant: eşlemedeki adı mevcut dosya adına çevirir (yoksa null). */
export function resolveSprite(name: string, have: ReadonlySet<string> = HAVE): string | null {
  if (have.has(name)) return name;
  const base = name.replace(/-1$/, '');
  if (base !== name && have.has(base)) return base;
  if (base === name && have.has(`${name}-1`)) return `${name}-1`;
  return null;
}

/** Mevcut varyantlar ve ağırlıkları (ağırlık varsayılan 1; 0 ya da negatif olan atlanır). */
export function variantsOf(entry: Entry | undefined, have: ReadonlySet<string> = HAVE): Array<{ name: string; weight: number; anim?: SpriteAnim }> {
  return (entry?.sprites ?? []).flatMap((v) => {
    const raw = typeof v === 'string' ? v : v.name;
    const weight = typeof v === 'string' ? 1 : v.agirlik ?? 1;
    const name = resolveSprite(raw, have);
    const anim = typeof v === 'string' ? undefined : v.anim;
    return name && weight > 0 ? [{ name, weight, ...(anim ? { anim } : {}) }] : [];
  });
}

/** Ağırlıklı deterministik seçim: hash [0,1) aralığına çevrilir, birikimli ağırlıkta aranır. */
export function pickWeighted(list: ReadonlyArray<{ name: string; weight: number }>, hash: number): string | null {
  const total = list.reduce((n, v) => n + v.weight, 0);
  if (!list.length || total <= 0) return null;
  let u = (hash % 100000) / 100000 * total;
  for (const v of list) { if (u < v.weight) return v.name; u -= v.weight; }
  return list[list.length - 1]!.name;
}

function pick(entry: Entry | undefined, h: Offset, have: ReadonlySet<string>): SpriteDraw | null {
  const name = pickWeighted(variantsOf(entry, have), hexHash(h));
  return entry && name ? { name, opacity: entry.opacity ?? 1, scale: entry.scale ?? 1 } : null;
}

/** Alanın eşleme anahtarı: yüzey `surface:<tür>`, büyü alanı `spells:<kimlik>`. */
export const zoneKey = (z: Pick<SpellZone, 'surface' | 'spellId'>): string =>
  (z.surface ? `surface:${z.surface}` : z.spellId.startsWith('spells:') ? z.spellId : `spells:${z.spellId}`);

export function zoneSprite(z: Pick<SpellZone, 'surface' | 'spellId'>, h: Offset, have: ReadonlySet<string> = HAVE): SpriteDraw | null {
  return pick(ZONES[zoneKey(z)], h, have);
}

/**
 * Görev NESNE-SPRITE: nesne sprite'ı duruma göre. Seçilen varyantın `<ad>-<durum>` dosyası (ör. `nesne-door-open`) varsa o
 * (`state` dolu döner), yoksa varyantın kendisi (`state` yok: çizim durum ipucunu sprite'ın üstüne ekler), sprite hiç yoksa null
 * (emoji yolu). Varsayılan durum (`defaultState`, ör. kapalı kapı) için çağıran `state` vermez ya da dosyası yoksa taban çizilir.
 */
export function objectSprite(kind: string, h: Offset, have: ReadonlySet<string> = HAVE, state?: string): (SpriteDraw & { state?: string }) | null {
  const base = pick(OBJECTS[kind], h, have);
  if (!base || !state) return base;
  const named = `${base.name.replace(/-1$/, '')}-${state}`;
  return have.has(named) ? { ...base, name: named, state } : base;
}

/** Emoji yolundaki durum ipuçlarının sprite karşılığı: durum sprite'ı yoksa taban sprite'ın üstünde gösterilir. */
export const OBJECT_STATE_HINTS: readonly string[] = ['open', 'locked', 'tipped'];
/** Taban sprite'la çizilen nesnede gösterilecek durum ipucu (durum sprite'ı çizildiyse ya da sprite yoksa null). */
export function objectStateHint(state: string | undefined, sp: { state?: string } | null): string | null {
  return sp && state && !sp.state && OBJECT_STATE_HINTS.includes(state) ? state : null;
}

/** Alan çizimi: taban rengi, yumuşak taban, animasyon türü ve altıgen başına yama (varyant, dönüş, ayna, faz). */
export interface ZonePatch { hex: Offset; name: string; rot: number; flip: boolean; phase: number; cycle: string[]; anim: SpriteAnim }
/** Kuyruk KQ5 YZ1: tür başına yüzey stili (`data/yuzey-gorunum.json`). */
export interface SurfaceStyle { renk: string; kenar: string; dolguOpak: number; kenarKalinlik: number; kenarOpak: number; karisim: string; dokuOpak: number; anim: 'nabiz' | 'titrek' | 'yok' }
export const SURFACE_ANIM = gorunum.animasyon;
export function surfaceStyle(kind: string): SurfaceStyle {
  const g = gorunum as unknown as { varsayilan: SurfaceStyle; tur: Record<string, Partial<SurfaceStyle>> };
  return { ...g.varsayilan, ...(g.tur[kind] ?? {}) };
}

export interface ZoneLook {
  /** YZ1: tür stili (opaklık, kenar, karışım, doku opaklığı, animasyon). */
  style: SurfaceStyle;
  color: string; soft: boolean; opacity: number; scale: number; anim: SpriteAnim; patches: ZonePatch[];
  /** Kuyruk 16 K16A: tür (öncelik), opak dolgu mu, taban opaklığı, iç kenar çizgisi. */
  kind: string; solid: boolean; baseAlpha: number; edgeLine: string | null;
}

/** Dönüş 60°'nin katı (altıgen simetrisi); ayna, faz (0–1) ve alev döngüsünün başlangıcı ayrı tuzlu hash'ten. */
export function zoneLook(z: Pick<SpellZone, 'surface' | 'spellId'>, hexes: readonly Offset[], have: ReadonlySet<string> = HAVE): ZoneLook | null {
  const entry = ZONES[zoneKey(z)];
  const list = variantsOf(entry, have);
  // YZ1: sprite yok/yüklenmediyse de eşlemesi olan yüzey düz renk dolguyla çizilir (yedek); eşlemesiz alan eski yer tutucuda.
  if (!entry) return null;
  const anim = entry.anim ?? 'none';
  const patches = list.length ? hexes.map((hex) => {
    const name = pickWeighted(list, hexHash(hex)) as string;
    const start = list.findIndex((v) => v.name === name);
    const own = list[start]?.anim ?? anim;
    const cycle = own === 'flicker' && list.length > 1 ? list.map((_, i) => list[(start + i) % list.length]!.name) : [name];
    // Alev ve yükselen parçacık dik durur (yalnızca yatay ayna); diğerleri 60°'nin katı döner.
    const rot = own === 'flicker' || own === 'rise' ? 0 : (hexHash(hex, 1) % 6) * 60;
    return { hex, name, rot, flip: hexHash(hex, 2) % 2 === 1, phase: (hexHash(hex, 3) % 1000) / 1000, cycle, anim: own };
  }) : [];
  const solid = entry.dolgu === 'opak';
  const style = surfaceStyle(entry.tur ?? zoneKey(z));
  return {
    style, color: style.renk, soft: !!entry.soft, opacity: entry.opacity ?? 1, scale: entry.scale ?? 1.5, anim, patches,
    kind: entry.tur ?? zoneKey(z), solid, baseAlpha: entry.tabanOpak ?? (solid ? 1 : 0.45), edgeLine: entry.kenar ?? null,
  };
}

/** Türün öncelik sırası (küçük = önde); listede yoksa en sonda. */
export const priorityOf = (kind: string): number => {
  const i = SURFACE_PRIORITY.indexOf(kind);
  return i < 0 ? SURFACE_PRIORITY.length : i;
};

/**
 * Kuyruk 16 K16A: çakışma çözümü. Her altıgen yalnızca en yüksek öncelikli türün alanına ait olur (aynı öncelikte
 * listede sonra gelen alan, yani daha yeni olan). Motorda yeni yüzey eskisinin yerini aldığından (aynı altıgende tek
 * yüzey) bu yalnızca yüzey + büyü alanı (sis, ağ, zehir bulutu) bindiğinde fark eder. Dönen: altıgen anahtarı → alan kimliği.
 */
export function surfaceOwners(items: ReadonlyArray<{ id: string; kind: string; hexes: readonly Offset[] }>): Map<string, string> {
  const best = new Map<string, { id: string; p: number }>();
  for (const it of items) {
    const p = priorityOf(it.kind);
    for (const h of it.hexes) {
      const k = `${h.col},${h.row}`;
      const cur = best.get(k);
      if (!cur || p <= cur.p) best.set(k, { id: it.id, p });
    }
  }
  return new Map([...best].map(([k, v]) => [k, v.id]));
}

/** Tek seferlik patlama sprite'ı (yoksa null: yalnızca mevcut yer tutucu efektler). */
export function burstSprite(have: ReadonlySet<string> = HAVE): (SpriteDraw & { ms: number }) | null {
  const e = EFFECTS.patlama;
  const name = pickWeighted(variantsOf(e, have), 0);
  return e && name ? { name, opacity: e.opacity ?? 1, scale: e.scale ?? 1.6, ms: e.ms ?? 400 } : null;
}

/** Eşlemedeki bütün sprite adları (test ve rapor). */
export function mappedSpriteNames(): string[] {
  // Görev E1: efekt şeritleri (`efektler`) ve durum ikonları (`efektIkonlari`) da eşlemede (`npm run sprite-ice -- --efekt`).
  const E = esleme as unknown as { efektler?: Record<string, unknown>; efektIkonlari?: Record<string, string> };
  return [...new Set([...[...Object.values(ZONES), ...Object.values(OBJECTS), ...Object.values(EFFECTS)]
    // NESNE-KAZAN-YANAN: `eski` (görseli değişen nesnenin eski sprite'ı, ör. sönük kazan `nesne-cauldron-out`) da eşlemede sayılır.
    .flatMap((e) => [...e.sprites.map((v) => (typeof v === 'string' ? v : v.name)), ...(e.eski ? [e.eski] : [])]), ...Object.keys(E.efektler ?? {}), ...Object.values(E.efektIkonlari ?? {})])].sort();
}
