/**
 * Kuyruk 14 SP1, Kuyruk 15 K15C: yüzey/alan ve nesne sprite'ları (`data/sprite-esleme.json`). Yalnızca `npm run
 * sprite-ice`'ın ürettiği (`data/sprite-mevcut.json`) adlar kullanılır; yoksa null ve harita eski yer tutucuyu çizer.
 * Varyant (ağırlıklı), döndürme ve aynalama altıgen başına sütun/satır hash'iyle deterministik. Yalnızca görsel:
 * motor, replay ve kayıt bunlara bakmaz. Bu modül yalnızca savaş ekranı parçasında (tembel) yüklenir.
 */
import esleme from '../../data/sprite-esleme.json';
import mevcut from '../../data/sprite-mevcut.json';
import gorunum from '../../data/yuzey-gorunum.json';
import gazDoku from '../../data/gaz-doku.json';
import type { Offset } from '../rules/hex';
import type { SpellZone } from '../battle/types';

export type SpriteAnim = 'drift' | 'flicker' | 'shimmer' | 'rise' | 'none';
export interface SpriteDraw { name: string; opacity: number; scale: number }
export type Variant = string | { name: string; agirlik?: number; anim?: SpriteAnim };
/** Aynalı döşeme: true = 2×2 (iki eksen), 'x' / 'y' = yalnız o eksen (kendiliğinden kesintisiz olmayan kenar). */
export type Ayna = boolean | 'x' | 'y';
/**
 * Görev YUZEY-HEX-2: doku katmanı. İlki taban (bütün altıgenler), sonrakiler altıgen seçimiyle üstüne yarım altıgen tüylü
 * karışımla: `kural: 'ic'` 6 komşusu da aynı tür olan iç altıgenler, `kural: 'oran'` dünya koordinatından deterministik
 * seçim (`oran` payı; birden çok oran katmanı aynı hash'in ardışık dilimlerini alır).
 */
export interface DokuLayer { dosya: string; ayna?: Ayna; kural?: 'ic' | 'oran'; oran?: number }
/** Görev YUZEY-HEX-1: zemin türünün kesintisiz doku kaynağı (`data/sprite-esleme.json` zones `doku`); YUZEY-HEX-2 `katmanlar`. */
export interface DokuEntry { dosya?: string | string[]; karo?: number; kesit?: number[]; boyut?: number[]; ayna?: Ayna; katmanlar?: DokuLayer[];
  /** Görev YUZEY-GAZ-DOKU: gaz parçaları (dikişsiz saydam kesimler; kenar altıgeni seyrek, iç altıgen yogun). */
  parcalar?: { seyrek: string[]; yogun?: string[] } }
export interface Entry { sprites: Variant[]; opacity?: number; scale?: number; renk?: string; soft?: boolean; anim?: SpriteAnim; ms?: number; tur?: string; dolgu?: 'opak' | 'yari'; tabanOpak?: number; kenar?: string; doku?: DokuEntry; gol?: LakeLook;
  /** Görev NESNE-DURUM-BAGLA (yalnız nesne): çizilen durumlar (`<taban>-<durum>` dosyası). */
  durumlar?: string[] }

const HAVE = new Set<string>((mevcut as { sprites: string[] }).sprites);
/** Görev YUZEY-ASIT: tek göl çizimi (`zones.*.gol`): kıyı biçimi (hexW katı) ve çizgi, yanık izi, kabarcık renkleri; iç dolgu türün `doku`su. */
export interface LakeLook { yumusat: number; kivrim: number; cizgi: number[]; isik: string; iz: string; kabarcik: string }
/** Görev YUZEY-HEX-2: `public/sprites/doku/` dosyaları (`doku/<ad>`; `npm run sprite-ice -- --doku`). */
const HAVE_DOKU = new Set<string>((mevcut as { doku?: string[] }).doku ?? []);
/** Doku dosyası var mı: `sprites/doku/<ad>` listede olmalı; başka yollar (eski efekt dokusu) denetlenmez. */
const dokuOk = (dosya: string, have: ReadonlySet<string>) => !dosya.startsWith('sprites/doku/') || have.has(dosya.slice('sprites/'.length));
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
 * Görev NESNE-DURUM-BAGLA: durum yalnız eşlemedeki `durumlar` listesindeyse aranır (dosya yoksa yine taban + ipucu).
 */
export function objectSprite(kind: string, h: Offset, have: ReadonlySet<string> = HAVE, state?: string): (SpriteDraw & { state?: string }) | null {
  const entry = OBJECTS[kind];
  const base = pick(entry, h, have);
  if (!base || !state || !entry?.durumlar?.includes(state)) return base;
  const named = `${base.name.replace(/-1$/, '')}-${state}`;
  return have.has(named) ? { ...base, name: named, state } : base;
}

/** Emoji yolundaki durum ipuçlarının sprite karşılığı: durum sprite'ı yoksa taban sprite'ın üstünde gösterilir. */
export const OBJECT_STATE_HINTS: readonly string[] = ['open', 'locked', 'tipped'];
/** Taban sprite'la çizilen nesnede gösterilecek durum ipucu (durum sprite'ı çizildiyse ya da sprite yoksa null). */
export function objectStateHint(state: string | undefined, sp: { state?: string } | null): string | null {
  return sp && state && !sp.state && OBJECT_STATE_HINTS.includes(state) ? state : null;
}

/** v2 harita görselinde çizili olan türler (sağlam köprü): üstüne ikinci bir köprü çizilmez. */
const GORSELDE: ReadonlySet<string> = new Set(['bridge']);
export const gorseldeCizili = (kind: string, izgara: 2 | undefined): boolean => izgara === 2 && GORSELDE.has(kind);

/** Alan çizimi: taban rengi, yumuşak taban, animasyon türü ve altıgen başına yama (varyant, dönüş, ayna, faz). */
export interface ZonePatch { hex: Offset; name: string; rot: number; flip: boolean; phase: number; cycle: string[]; anim: SpriteAnim }
/** Kuyruk KQ5 YZ1: tür başına yüzey stili (`data/yuzey-gorunum.json`). */
export interface SurfaceStyle { renk: string; kenar: string; dolguOpak: number; kenarKalinlik: number; kenarOpak: number; karisim: string; dokuOpak: number; anim: 'nabiz' | 'titrek' | 'yok' }
export const SURFACE_ANIM = gorunum.animasyon;
export function surfaceStyle(kind: string): SurfaceStyle {
  const g = gorunum as unknown as { varsayilan: SurfaceStyle; tur: Record<string, Partial<SurfaceStyle>> };
  return { ...g.varsayilan, ...(g.tur[kind] ?? {}) };
}

/** Görev YUZEY-HEX-1: katman (zemin: kesintisiz doku; gaz: zeminin üstünde organik; isaret: altıgen başına çerçeveli karo). */
export type SurfaceLayerKind = 'zemin' | 'gaz' | 'isaret';
const KATMAN = (gorunum as unknown as { katman: Record<'gaz' | 'isaret', string[]> }).katman;
export function surfaceLayerOf(kind: string): SurfaceLayerKind {
  return KATMAN.gaz.includes(kind) ? 'gaz' : KATMAN.isaret.includes(kind) ? 'isaret' : 'zemin';
}
/** Geçiş, gaz ve işaret ayarları (`data/yuzey-gorunum.json`). */
/**
 * Görev YUZEY-GECIS-SERITLERI: geçiş şeridi tanımı (`gecis.seritler` değeri). Düz metin = yönlü, aynasız (eski biçim).
 * `simetrik`: karışık şerit (iki yüz aynı karışım; çevrilmez, daha geniş yumuşak sönümle iki yana bindirilir), `ayna`: kenar
 * boyunca döşemede eksen başına ayna (`'y'`: üst↔alt kenarı kesintisiz olmayan şerit). Görev YUZEY-GECIS-IKI-YUZ: `yuzler` (tür →
 * şerit): iki yüzlü çift, her altıgen bandın kendi yarısında kendi türünün şeridini görür.
 */
export type StripDef = string | { dosya: string; ayna?: Ayna; simetrik?: boolean } | { yuzler: Record<string, string>; ayna?: Ayna };
export const SURFACE_BLEND = (gorunum as unknown as { gecis: { genislik: number; gurultu: number; gurultuAdim: number; maskeOlcek: number; seritler: Record<string, StripDef>; seritsiz: string[]; seritEn: number; seritBoy: number; seritOran: number; seritSonum: number; seritSonumSimetrik: number; seritYuzSonum: number; seritYuzGecis: number } }).gecis;
/** Görev YUZEY-GECIS-IKI-YUZ: çiftin bütün şerit dosyaları (iki yüzlüde yüz başına; aynı dosya birden çok yüzde olabilir). */
export const stripFiles = (d: StripDef): string[] => (typeof d === 'string' ? [d] : 'yuzler' in d ? Object.values(d.yuzler) : [d.dosya]);
export const SURFACE_GAS = (gorunum as unknown as { gaz: { kenarIc: number; kenarDis: number; parcaGecis: number } }).gaz;
/**
 * Görev GAZ-DALGA: gaz dokusunun hareketi (`data/gaz-doku.json` `hareket`; tür → tip, devir süresi, genlik [x, y] altıgen eninin
 * katı, kabarmada en düşük opaklık). Yalnız görünüm.
 */
export interface GasMotion { tip: 'yuksel' | 'surukle' | 'kabar'; sureSn: number; genlik: [number, number]; opaklik?: number; yukselSn?: number }
const GAS_MOTION = (gazDoku as unknown as { hareket: Record<string, GasMotion | string> }).hareket;
export function gasMotionOf(kind: string): GasMotion | null {
  const m = GAS_MOTION[kind];
  return m && typeof m === 'object' && m.sureSn > 0 ? m : null;
}
export const SURFACE_MARK = (gorunum as unknown as { isaret: { olcek: number; bevel: number; karoOran: number } }).isaret;
const DOKU_KARO = (gorunum as unknown as { dokuKaro: number }).dokuKaro;

/**
 * Görev YUZEY-HEX-1: zemin türünün doku deseni. `dosya`: kesintisiz doku dosyası (kareler animasyon; yol `public/` altında,
 * uzantılı), isteğe bağlı şeritten tek kare (`cut` kaynak pikselleri, `full` dosyanın boyu) ve 2×2 ayna. `yama`: dosya yokken
 * türün sprite'larından geçici desen (kare başına damga listesi). `tileHex`: desen eni, altıgen eninin katı.
 */
/** Görev YUZEY-HEX-2: taban dokunun üstündeki seçimli katman (dosya uzantılı). */
export interface TextureOverlay { file: string; mirror: Ayna; rule: 'ic' | 'oran'; oran: number }
export type SurfaceTexture =
  | { kind: 'dosya'; frames: string[]; tileHex: number; cut?: [number, number, number, number]; full?: [number, number]; mirror: Ayna; overlays?: TextureOverlay[] }
  | { kind: 'yama'; frames: string[][]; tileHex: number }
  /**
   * Görev YUZEY-GAZ-DOKU: gaz parçaları (dosyalar uzantılı). `files` = seyrek + yogun; altıgen başına tek parça (`gasPieceOf`),
   * komşu parçalar çapraz söner. `dense` yogun parçaların `files` içindeki başlangıcı (yoksa = files.length).
   */
  | { kind: 'parca'; files: string[]; dense: number; tileHex: number };

export function textureOf(entry: Entry, list: ReadonlyArray<{ name: string }>, flicker: boolean, haveDoku: ReadonlySet<string> = HAVE_DOKU): SurfaceTexture | null {
  const d = entry.doku;
  // YUZEY-GAZ-DOKU: gaz parçaları (dosyası olmayan atlanır; seyrek hiç yoksa yogun da kullanılmaz: doku yok).
  if (d?.parcalar) {
    const ok = (l: readonly string[] | undefined) => (l ?? []).filter((f) => dokuOk(f, haveDoku)).map((f) => `${f}.webp`);
    const sparse = ok(d.parcalar.seyrek), dense = sparse.length ? ok(d.parcalar.yogun) : [];
    if (sparse.length) return { kind: 'parca', files: [...sparse, ...dense], dense: sparse.length, tileHex: d.karo ?? DOKU_KARO };
  }
  // YUZEY-HEX-2: katmanlı doku (taban yoksa eski yola düşer; eksik üst katman atlanır).
  const layers = (d?.katmanlar ?? []).filter((l) => dokuOk(l.dosya, haveDoku));
  if (d?.katmanlar?.length && layers[0] === d.katmanlar[0]) {
    const [base, ...rest] = layers as [DokuLayer, ...DokuLayer[]];
    const overlays = rest.map((l): TextureOverlay => ({ file: `${l.dosya}.webp`, mirror: l.ayna ?? false, rule: l.kural ?? 'oran', oran: l.oran ?? 0.5 }));
    return { kind: 'dosya', frames: [`${base.dosya}.webp`], tileHex: d.karo ?? DOKU_KARO, mirror: base.ayna ?? false, ...(overlays.length ? { overlays } : {}) };
  }
  if (d?.dosya) {
    const files = (Array.isArray(d.dosya) ? d.dosya : [d.dosya]).map((f) => `${f}.webp`);
    const cut = d.kesit?.length === 4 ? (d.kesit as [number, number, number, number]) : undefined;
    const full = d.boyut?.length === 2 ? (d.boyut as [number, number]) : undefined;
    return { kind: 'dosya', frames: files, tileHex: d.karo ?? DOKU_KARO, ...(cut ? { cut } : {}), ...(full ? { full } : {}), mirror: !!d.ayna };
  }
  if (!list.length) return null;
  const names = list.map((v) => v.name);
  // Alev: varyant başına bir kare (döngü); diğerleri tek kare, bütün varyantlar damga.
  const frames = flicker && names.length > 1 ? names.map((_, i) => names.map((__, j) => names[(i + j) % names.length]!)) : [names];
  return { kind: 'yama', frames, tileHex: d?.karo ?? DOKU_KARO };
}

/**
 * Görev YUZEY-HEX-2: altıgen başına üst katman seçimi (dizin; -1 = yalnız taban). Önce `ic` katmanları (6 komşusu da
 * `keys` içinde), sonra `oran` katmanları tek hash'in ardışık dilimlerinde. Dünya koordinatından deterministik.
 */
export function overlayIndexOf(tex: SurfaceTexture | null, h: Offset, keys: ReadonlySet<string>, neighborsOf: (h: Offset) => Offset[]): number {
  const ov = tex?.kind === 'dosya' ? tex.overlays ?? [] : [];
  if (!ov.length) return -1;
  const ic = ov.findIndex((o) => o.rule === 'ic');
  if (ic >= 0 && neighborsOf(h).every((n) => keys.has(`${n.col},${n.row}`))) return ic;
  const u = (hexHash(h, 17) % 10000) / 10000;
  let acc = 0;
  for (let i = 0; i < ov.length; i++) {
    if (ov[i]!.rule !== 'oran') continue;
    acc += ov[i]!.oran;
    if (u < acc) return i;
  }
  return -1;
}

/**
 * Görev YUZEY-GAZ-DOKU: altıgenin gaz parçası (`files` dizini). İç altıgen (6 komşusu da `keys` içinde) yogun parçalardan,
 * diğerleri seyrek; parça içinde dünya koordinatından deterministik (tuz 23). Parça dokusu değilse -1.
 */
export function gasPieceOf(tex: SurfaceTexture | null, h: Offset, keys: ReadonlySet<string>, neighborsOf: (h: Offset) => Offset[]): number {
  if (tex?.kind !== 'parca') return -1;
  const inner = tex.dense < tex.files.length && neighborsOf(h).every((n) => keys.has(`${n.col},${n.row}`));
  const [lo, n] = inner ? [tex.dense, tex.files.length - tex.dense] : [0, tex.dense];
  return lo + (hexHash(h, 23) % n);
}

/**
 * Görev YUZEY-HEX-1: özel geçiş şeridi (tür çifti, iki yönde aranır); sprite yoksa null (genel maske). `first`: şeridin sol
 * yüzünün (çiftin ilk) türü. YUZEY-HEX-2: `doku/<ad>` şeritleri doku listesinden (dikey şerit: sol ilk tür, sağ ikinci).
 * Görev YUZEY-GECIS-SERITLERI: `a` çizen (kenarın sahibi) tür; şerit `a`'dan `b`'ye döner, yönlü şeritte altıgenler ters sırada
 * komşuysa (`first !== a`) yatay çevrilir (`flip`); simetrik şerit hiç çevrilmez. `mirror`: kenar boyunca döşeme aynası.
 * Görev YUZEY-GECIS-IKI-YUZ: iki yüzlü çiftte `faces` (`own`: `a`'nın yüzü, `nb`: `b`'nin yüzü); `name` = `own`, `flip` yok.
 */
export function transitionStrip(a: string, b: string, have: ReadonlySet<string> = HAVE, haveDoku: ReadonlySet<string> = HAVE_DOKU): { name: string; first: string; flip: boolean; mirror: Ayna; symmetric: boolean; faces?: { own: string; nb: string } } | null {
  const resolve = (raw: string) => (raw.startsWith('doku/') ? (haveDoku.has(raw) ? raw : null) : resolveSprite(raw, have));
  for (const [x, y] of [[a, b], [b, a]] as const) {
    const def = SURFACE_BLEND.seritler[`${x}|${y}`];
    if (!def) continue;
    // Görev YUZEY-GECIS-IKI-YUZ: iki yüzlü çift: `a` (kenarın sahibi) kendi yüzünü, `b` kendininkini görür; biri yoksa genel maske.
    if (typeof def !== 'string' && 'yuzler' in def) {
      const own = def.yuzler[a] ? resolve(def.yuzler[a]) : null, nb = def.yuzler[b] ? resolve(def.yuzler[b]) : null;
      if (!own || !nb) continue;
      return { name: own, first: a, flip: false, mirror: def.ayna ?? false, symmetric: false, faces: { own, nb } };
    }
    const name = resolve(typeof def === 'string' ? def : def.dosya);
    if (!name) continue;
    const symmetric = typeof def !== 'string' && 'simetrik' in def && !!def.simetrik;
    return { name, first: x, flip: !symmetric && x !== a, mirror: typeof def === 'string' ? false : def.ayna ?? false, symmetric };
  }
  return null;
}

export interface ZoneLook {
  /** YZ1: tür stili (opaklık, kenar, karışım, doku opaklığı, animasyon). */
  style: SurfaceStyle;
  /** Görev YUZEY-HEX-1: katman ve zemin dokusu (zemin dışında null olabilir). */
  layer: SurfaceLayerKind;
  texture: SurfaceTexture | null;
  color: string; soft: boolean; opacity: number; scale: number; anim: SpriteAnim; patches: ZonePatch[];
  /** Görev YUZEY-ASIT: bitişik altıgenleri tek göl (yalnız dış sınırda kenar). */
  lake?: LakeLook | null;
  /** Kuyruk 16 K16A: tür (öncelik), opak dolgu mu, taban opaklığı, iç kenar çizgisi. */
  kind: string; solid: boolean; baseAlpha: number; edgeLine: string | null;
}

/** Dönüş 60°'nin katı (altıgen simetrisi); ayna, faz (0–1) ve alev döngüsünün başlangıcı ayrı tuzlu hash'ten. */
export function zoneLook(z: Pick<SpellZone, 'surface' | 'spellId'>, hexes: readonly Offset[], have: ReadonlySet<string> = HAVE, haveDoku: ReadonlySet<string> = HAVE_DOKU): ZoneLook | null {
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
  const kind = entry.tur ?? zoneKey(z);
  const style = surfaceStyle(kind);
  return {
    style, layer: surfaceLayerOf(kind), texture: textureOf(entry, list, anim === 'flicker', haveDoku), color: style.renk, soft: !!entry.soft, opacity: entry.opacity ?? 1, scale: entry.scale ?? 1.5, anim, patches,
    lake: entry.gol ?? null,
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
    .flatMap((e) => e.sprites.map((v) => (typeof v === 'string' ? v : v.name))),
    // Görev NESNE-DURUM-BAGLA: nesne durum sprite'ları (her varyantın `<ad>-<durum>`'u).
    ...Object.values(OBJECTS).flatMap((e) => (e.durumlar ?? []).flatMap((d) => e.sprites.map((v) => `${(typeof v === 'string' ? v : v.name).replace(/-1$/, '')}-${d}`))),
    ...Object.keys(E.efektler ?? {}), ...Object.values(E.efektIkonlari ?? {}),
    // Görev YUZEY-HEX-1: özel geçiş şeritleri (YUZEY-HEX-2: `doku/` şeritleri doku listesinde, burada değil).
    ...Object.values(SURFACE_BLEND.seritler).flatMap(stripFiles).filter((n) => !n.startsWith('doku/'))])].sort();
}
