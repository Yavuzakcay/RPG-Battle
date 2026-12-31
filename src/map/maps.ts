/**
 * Harita verisi: JSON'dan yükleme, doğrulama, başlangıç bölgeleri ve aynalama.
 * Yeni harita eklemek yalnızca `harita/<bolge>/` altına JSON ve `public/maps/<bolge>/` altına görsel
 * eklemektir; kod değişmez.
 */
import regionData from '../../harita/_ortak/harita-bolgeleri.json';
import dikeyData from '../../data/dikey.json';
import ayakIzi from '../../data/ayak-izi.json';
import v2Ayar from '../../data/v2-harita.json';
import { environments } from '../data';
import { neighbors, type GridSize, type Offset } from '../rules/hex';
import { TERRAIN, isSafeStart, isStandable, terrainOf, type TerrainType } from './terrain';
import { effectErrors, type MapEffectEntry } from './effects';
import type { SeyirciAlani } from '../ui/arena/seyirciPlan';
import { cmpCode } from '../rules/order';

/** Standart ızgara: 15 sütun × 7 satır (Klasik haritalar; ekran penceresi bu boyutta). */
export const GRID: GridSize = { cols: 15, rows: 7 };
/** Görev H1: harita boyutu veride serbest; kademeler standart 15×7, orta 21×11, geniş 31×17; güvenli üst sınır. */
export const MAP_SIZES = { standard: { cols: 15, rows: 7 }, medium: { cols: 21, rows: 11 }, large: { cols: 31, rows: 17 } } as const;
/** Görev H2: standart (15×7) pencereden büyük harita (Game Master seçicisinde "Geniş haritalar"). */
export const isWideMap = (m: { size: GridSize }): boolean => m.size.cols > GRID.cols || m.size.rows > GRID.rows;
export const MIN_GRID: GridSize = { cols: 5, rows: 5 };
/** LAV-GOLU-153: 52×28 → 62×31 (Lav Gölü, Gargantuan kratere sığsın). */
export const MAX_GRID: GridSize = { cols: 62, rows: 31 };

/**
 * Harita kuralı: kimliği ve JSON'daki parametreleri (DC, hasar, tur sayısı...). Görev V2-HARITA B2: mesafeler ft olarak yazılır
 * (`lightRadiusFt`, `brightRadiusFt`, `dimRadiusFt`, `darkvisionFt`, `unlitSightFt`, `tileLightRadiusFt`, `radiusFt`,
 * `spreadFt`, `visibilityFt`, `rangedDisadvantageBeyondFt`, `downwindRangeFt`, masumda `speedFt`); okuyan kod
 * `dataHexes(kural, '<ad>Ft', durum, '<eski altıgen anahtarı>')` ile altıgene çevirir (eski kayıtların Game Master ezmesi kazanır).
 */
export interface MapRuleData {
  id: string;
  [param: string]: unknown;
}

export interface MapVariant {
  /** Değişmez kimlik (kayıtlar, ses eşlemesi, kontroller buna bağlı). */
  id: string;
  /** Görünen ad (Türkçe). */
  name: string;
  /** Görünen ad (İngilizce); yoksa Türkçe ad. */
  nameEn?: string;
  /** `public/` altındaki yol, örneğin "maps/harita-volkan-adalar.webp". */
  image: string;
  /** Bu varyantın ortamı haritanınkinden farklıysa (fırtına gibi). */
  environmentId?: string;
  rules: MapRuleData[];
  /** Hareketli görsel katman (Adım 10c); kurallara dokunmaz. */
  effects?: MapEffectEntry[];
  /**
   * Varyantın kendi düzeni (Dağ yaz/kış gibi): verilirse haritanınkini ezer. Aynalama
   * varyantın kendi zemini ve başlangıç bölgeleriyle yapılır.
   */
  tiles?: string[];
  startZones?: RawMap['startZones'];
  /** Kuyruk 21 D2b: varyantın kendi nesneleri (verilirse haritanınkini ezer; yürüyen merdivenin kolu gibi). */
  objects?: RawMap['objects'];
  /** Kuyruk K68b: iç mekânın tavan yüksekliği (ft; yalnız kural sürümü 52+). Yoksa açık gök. `scripts/k71-dikey.py` yazar. */
  tavanFt?: number;
  /** Kuyruk K71c (sürüm 58+): açık gökte uçuş üst sınırı (ft, 5'in katı; yoksa `data/dikey.json` `ucus.ucusUstFt`, 60). */
  ucusUstFt?: number;
  /** Kuyruk K71a: dikey ezmeler (yalnız kural sürümü 56+; `scripts/k71-dikey.py` `ONAYLI` yazar). */
  dikey?: MapDikey;
  /**
   * ARENA-SEYIRCI (yalnız görünüm): tribün seyircileri: `data/seyirci.json` `tribunler` anahtarı ya da gömülü alan (poligonlar
   * kaynak görselin pikselinde, ızgaradan bağımsız). Haritanınkini ezer.
   */
  seyirci?: string | SeyirciAlani;
}

/**
 * Kuyruk K71a (sürüm 56+; K71-PLAN §3.4): varyantın dikey ezmeleri, hepsi isteğe bağlı. Anahtar "sütun,satır".
 * - `harfFt`: bu haritada zemin harfinin engel yüksekliği (ft; `data/dikey.json` varsayılanını ezer).
 * - `engel`: altıgen ezmesi (ft; null = sonsuz/tam engel).
 * - `tavan`: altıgen tavanı (ft; 0 = açık gök); `tavanBolge`: dikdörtgen bölge [sütun0, satır0, sütun1, satır1] tavanı.
 *   Altıgen ezmesi bölgeden önce; ikisi de yoksa varyantın `tavanFt`'i.
 */
export interface MapDikey {
  harfFt?: Record<string, number>;
  engel?: Record<string, number | null>;
  tavan?: Record<string, number>;
  tavanBolge?: Array<{ dikdortgen: [number, number, number, number]; ft: number }>;
  /** Kuyruk K71b (sürüm 57+): harfin tırmanma yüzeyi ezmesi (`data/dikey.json` `tirmanma.siniflar` sınıfı ya da `tirmanilmaz`). */
  yuzey?: Record<string, string>;
  /** Kuyruk K72 (sürüm 60+): bina içi oda tavanı (altıgenler "sütun,satır", 0 tabanlı; `scripts/k72-tavan-bolge.py`). */
  odalar?: Array<{ ft: number; altigenler: string[] }>;
  /** Kuyruk K72 (sürüm 60+, K5): tepesinde durulan duvar harfleri (sur yolu). */
  surUstu?: string[];
  /** Kuyruk K72 (sürüm 60+): çok katlı binanın üst katları (döşeme `ft` altıgen zemininden; merdiven ve delik altıgenleri). */
  katlar?: MapKat[];
}

/** Kuyruk K72: bir üst kat. `altigenler` döşemeli altıgenler; `merdiven` katlar arası geçiş; `delik` döşemesiz açıklık. */
export interface MapKat { id: string; ad?: string; en?: string; ft: number; altigenler: string[]; merdiven?: string[]; delik?: string[]; hp?: number }

const CLIMB_CLASSES = dikeyData.tirmanma.siniflar as Record<string, unknown>;
const FT_OK = (n: unknown): boolean => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 120 && n % 5 === 0;
const KEY_OK = (k: string): boolean => /^\d+,\d+$/.test(k);
/** Kuyruk K71a: `dikey` şeması (ft 0–120, 5'in katı; anahtar "sütun,satır"; tavan 0 = açık gök ya da ≥ 5). */
export function dikeyErrors(d: MapDikey, where: string): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(d.harfFt ?? {})) if (k.length !== 1 || !FT_OK(v)) out.push(`${where}: harfFt "${k}" geçersiz`);
  for (const [k, v] of Object.entries(d.engel ?? {})) if (!KEY_OK(k) || (v !== null && !FT_OK(v))) out.push(`${where}: engel "${k}" geçersiz`);
  for (const [k, v] of Object.entries(d.tavan ?? {})) if (!KEY_OK(k) || !FT_OK(v) || (v > 0 && v < 5)) out.push(`${where}: tavan "${k}" geçersiz`);
  for (const b of d.tavanBolge ?? []) {
    const r = b.dikdortgen;
    if (!Array.isArray(r) || r.length !== 4 || r.some((x) => !Number.isInteger(x) || x < 0) || r[0] > r[2] || r[1] > r[3] || !FT_OK(b.ft) || b.ft < 5) out.push(`${where}: tavanBolge ${JSON.stringify(r)} geçersiz`);
  }
  for (const [k, v] of Object.entries(d.yuzey ?? {})) if (k.length !== 1 || !(v === 'tirmanilmaz' || v in CLIMB_CLASSES)) out.push(`${where}: yuzey "${k}" geçersiz`);
  for (const o of d.odalar ?? []) if (!FT_OK(o.ft) || o.ft < 5 || !Array.isArray(o.altigenler) || !o.altigenler.length || !o.altigenler.every(KEY_OK)) out.push(`${where}: oda geçersiz`);
  for (const k of d.surUstu ?? []) if (typeof k !== 'string' || k.length !== 1) out.push(`${where}: surUstu "${String(k)}" geçersiz`);
  const ids = new Set<string>();
  for (const k of d.katlar ?? []) {
    const lists = [k.altigenler, k.merdiven ?? [], k.delik ?? []];
    if (!k.id || ids.has(k.id) || !FT_OK(k.ft) || k.ft < 5 || !Array.isArray(k.altigenler) || !k.altigenler.length || lists.some((l) => !Array.isArray(l) || !l.every(KEY_OK))
      || (k.hp !== undefined && !(Number.isInteger(k.hp) && k.hp > 0))) out.push(`${where}: kat "${String(k.id)}" geçersiz`);
    ids.add(k.id);
  }
  return out;
}

/** Başlangıç bölgesi: 1 tabanlı sütun aralığı ve isteğe bağlı hazır altıgen listesi ([sütun, satır], 1 tabanlı). */
export interface RawZone {
  colRange: number[];
  hexes?: number[][];
}

/** Belirme noktası: 1 tabanlı [sütun, satır], isteğe bağlı görünümle. */
export type BelirmeKaydi = [number, number] | [number, number, string];

/** Zemin harfi → haritaya özgü görünen ad. */
export type ZeminAdlari = Readonly<Record<string, { tr: string; en: string }>>;

/** JSON'daki ham biçim. Sütun aralıkları 1 tabanlı ve iki uç dahil. */
export interface RawMap {
  id: string;
  name: string;
  environmentId: string;
  orientation: string;
  offset: string;
  size: { cols: number; rows: number };
  hexFeet: number;
  tiles: string[];
  startZones: { players: RawZone; enemies: RawZone; note?: string };
  variants: MapVariant[];
  /** ARENA-SEYIRCI: bütün varyantların tribün seyircileri (varyantın `seyirci`'si ezer). */
  seyirci?: string | SeyirciAlani;
  /** KUCUK-ARTIK-1 (yalnız görünüm): zemin harfinin bu haritadaki adı (`src/ui/zeminAdi.ts`); kuralı harfinki. */
  zeminAdlari?: ZeminAdlari;
  /** Haritaya özel gizlenme yerleri (data/stealth.json'daki genel kurallara ek; Görev K). */
  hide?: RawHide;
  /** Görev K13B: sefer haritası: açtığı ev kuralları (`data/ev-kurallari.json`, `sefer: true` olanlar). */
  seferKurallari?: string[];
  /** Görev S2: hazır nesne yerleşimi (1 tabanlı [sütun, satır]; Game Master kurulumda değiştirir). */
  objects?: Array<{ id?: string; kind: string; at: [number, number]; /** v2: geniş kapının öteki altıgenleri. */ kaplar?: Array<[number, number]>; state?: string; lockDc?: number; gizli?: boolean; bulDc?: number; flag?: string; /** Kuyruk K68a: yapı yüksekliği ezmesi (ft). */ yukseklikFt?: number; /** Kuyruk KQ3 NA1: ağırlık ezmesi (lb). */ agirlikLb?: number; /** DERINLIKLER-BAGLA: yalnız savaş bayrağı varken kurulur. */ bayrak?: string; /** NESNE-GORUNUM (v2, yalnız çizim): haritanın resminde çizili (true ya da çizili olduğu varyantlar). */ resimde?: true | string[] }>;
  /** Görev S4: uyuyan/habersiz grup alanları (1 tabanlı altıgenler; durum asleep|calm|alarmed; komşular). */
  groups?: Array<{ id: string; state?: 'asleep' | 'calm' | 'alarmed'; hexes: Array<[number, number]>; links?: string[]; route?: Array<[number, number]>; pause?: number }>;
  /** Görev S3: hazır hedefler (1 tabanlı altıgenler; `battle/types` `Goals` biçimi). */
  goals?: RawGoals;
  /** HARITA-HEDEF: haritanın önerilen hedefi (Game Master kurulumunda tek dokunuş; savaşa kendiliğinden girmez). */
  oneriHedef?: RawOneri;
  /** Görev AKIN-20: Akın savaşlarının görevleri (kimlik → `oneriHedef` biçimi; `hazir`: haritanın kendi `goals`'u, yalnız adı burada). */
  gorevler?: Record<string, RawOneri | HazirGorev>;
  /**
   * Kuyruk 16 K16B: savaş başında hazır yüzeyler (1 tabanlı altıgenler): `kind` yüzey türü (`data/yuzeyler.json`) ya da
   * `spell` kalıcı alan büyüsü (fog-cloud, web, grease…; sahipsiz, süresiz, konsantrasyonsuz). Yalnızca bu alanı olan
   * haritalarda (eski haritalar değişmez).
   */
  surfaces?: RawSurface[];
  /** Kuyruk 16 K16B: test/vitrin haritası (seçicide ayrı grup; denge ölçümlerine katılmaz). */
  /** Kuyruk 25: seçicide gizli. */
  gizli?: boolean;
  /** 2026-11-03: JSON yerinde aynalandı (tarih); eski kayıtların çizim göçü `migrateFlippedMaps`. */
  yonCevrildi?: string;
  vitrin?: boolean;
  /**
   * Kuyruk 26: yükseklik katmanı: `tiles` ile aynı boyutta, satır satır her altıgenin tamsayı seviyesi (−3..+8; bir seviye
   * Game Master parametresiyle 10 ft). Yoksa seviye zeminden (H, h = 1; z = 2; diğerleri 0) ve yükseklik mekanikleri kapalı.
   */
  heights?: number[][];
  /** Kuyruk 26: rampa/merdiven altıgenleri (1 tabanlı [sütun, satır]); 2+ seviye farkı normal maliyetle geçilir. */
  ramps?: Array<[number, number]>;
  /** Görev ZEMIN-SRD-2: `ramps` içinden eğimi 20° ve üstü olanlar (zorlu arazi, 226+); ızgaradan derlenir. */
  dikRampa?: Array<[number, number]>;
  /** Görev MALEK-CAGIRMA: boss çağırmasının belirme noktaları (1 tabanlı [sütun, satır]; baca, ocak, koza, kazan…). Yoksa çağıranın yanı.
   *  İsteğe bağlı üçüncü öğe görünüm (`[12, 5, "kizil"]`): nokta yalnız o görünümün yuvası. */
  belirme?: BelirmeKaydi[];
  /** Kuyruk 19 D1: görsel bölgesi (klasör: harita/<bolge>/, public/maps/<bolge>/, assets-ham/harita/<bolge>/). */
  bolge?: string;
  /** Kuyruk 19 D1: görselin "<bolge>/<bolge>-<ad>" adı (uzantısız; ilk varyant `maps/<gorsel>.webp`). Kimlikten bağımsız. */
  gorsel?: string;
  /** Kuyruk 18 V1: sefer haritası (seçicide seferin grubunda; `data/seferler.json`). */
  sefer?: string;
  /** Görev V2-HARITA-MEKANIK: v2 ızgarasından derlenen harita (`harita/<bolge>/izgara/<kimlik>.harita.json`, `npm run v2-derle`). */
  izgara?: 2;
  /**
   * LAV-GOLU-153: dondurulmuş eski v2 hâli (`harita/<bolge>/izgara/<kimlik>.s<N>.harita.json`): kural sürümü `surumAlti`'nın altındaki
   * savaşlar (ve kayıtları) bunu açar; güncel derleme aynı kimlikle ayrı dosyada. Elle düzenlenmez, yeniden derlenmez.
   */
  donmus?: { surumAlti: number };
  /** Dar kenar kuralı (sürüm 145+): düşülecek yere değen altıgende zemin payı ("sütun,satır" 0 tabanlı → yüzde) ve derinlik (ft). */
  kenar?: RawKenar;
  /** v2: harita dosyası dışında (Serüven, sefer, yerleşim, hapishane verisi) v1 altıgeniyle yazılmış listelerin karşılığı (`disAnahtar`; 1 tabanlı). */
  dis?: Record<string, Array<[number, number]>>;
  notes?: unknown;
}

/** Harita JSON'undaki hedef listesi (1 tabanlı altıgenler). */
export interface RawGoals { mode?: 'all' | 'any'; list: Array<Record<string, unknown> & { kind: string; hexes?: Array<[number, number]> }>; fail?: Array<Record<string, unknown> & { kind: string }> }
/**
 * HARITA-HEDEF: önerinin kurulumda görünen adı, kurduğu ek nesneler (yalnız öneri seçilince haritaya konur) ve birlikte açılan
 * isteğe bağlı harita kuralları (masumlar: `objective`).
 */
export type RawOneri = RawGoals & OneriBilgisi & { nesneler?: Array<{ id: string; kind: string; at: [number, number] }> };
export interface HazirGorev { ad: OneriBilgisi['ad']; hazir: true }
export interface OneriBilgisi { ad: { tr: string; en: string }; secenekler?: string[] }

export interface RawKenar { ft: number; pay: Record<string, number> }

export interface RawSurface { kind?: string; spell?: string; hexes: Array<[number, number]> }

export type HideCover = 'leaves' | 'sand' | 'shadow';

/**
 * Gizlenme yerleri (veri): üstünde durulan zemin (`terrain`, harf → Stealth bonusu), bitişiğinde durulan
 * engel (`adjacentTo`, harf → bonus; ağaç, direk, sandık arkası) ve gizli jetonun örtü görüntüsü (`cover`).
 */
export interface RawHide {
  terrain?: Record<string, number>;
  adjacentTo?: Record<string, number>;
  cover?: Record<string, HideCover>;
  note?: string;
}

export type Side = 'players' | 'enemies';

/** Yüklenmiş, doğrulanmış harita. Koordinatlar 0 tabanlı. */
export interface BattleMap {
  id: string;
  name: string;
  environmentId: string;
  size: GridSize;
  hexFeet: number;
  /** Düzeni yüklenen varyant (varyantlar kendi zemin ve başlangıç bölgelerini verebilir). */
  variantId: string;
  /** Satır satır zemin harfleri (aynalanmışsa aynalı hâli). */
  tiles: string[];
  variants: MapVariant[];
  /** ARENA-SEYIRCI: haritanın tribün seyircileri (yalnız görünüm). */
  seyirci?: string | SeyirciAlani;
  /** Yatay aynalı mı (arayüz görseli de çevirmeli). Kuyruk 19: yalnızca eski kayıtlar (kural sürümü < 16). */
  mirrored: boolean;
  /** 1 tabanlı sütun aralıkları (aynalamada değişmez: oyuncular hep solda). */
  zoneRanges: Record<Side, [number, number]>;
  /**
   * Başlangıç altıgenleri: JSON'da hazır liste varsa o, yoksa aralıktaki durulabilir,
   * tehlikesiz ve kaya kümesi olmayan altıgenler.
   */
  startZones: Record<Side, Offset[]>;
  /** Başlangıç altıgenleri JSON'daki hazır listeden mi geldi. */
  explicitZones: boolean;
  /** KUCUK-ARTIK-1 (yalnız görünüm): zemin harfinin bu haritadaki adı (`src/ui/zeminAdi.ts`); kuralı harfinki. */
  zeminAdlari?: ZeminAdlari;
  /** Haritanın gizlenme yerleri (genel kurallarla birleştirilmemiş ham hâli; birleşik: `battle/stealth.ts`). */
  hide: RawHide;
  /** Görev K13B: sefer haritasının açtığı ev kuralları (Klasik haritalarda boş). */
  seferKurallari: string[];
  /** Görev S2: hazır nesneler (0 tabanlı; aynalı haritada aynalı). */
  objects: Array<{ id?: string; kind: string; at: Offset; kaplar?: Offset[]; state?: string; lockDc?: number; gizli?: boolean; bulDc?: number; flag?: string; agirlikLb?: number; /** DERINLIKLER-BAGLA: yalnız savaş bayrağı varken kurulur. */ bayrak?: string; /** NESNE-GORUNUM (v2, yalnız çizim). */ resimde?: true | string[] }>;
  /** Görev S3: hazır hedefler (0 tabanlı; aynalı haritada aynalı). */
  goals?: MapGoals;
  /** HARITA-HEDEF: önerilen hedef (0 tabanlı; seçilmedikçe savaşa girmez). */
  oneriHedef?: MapOneri;
  /** Görev AKIN-20: Akın görevleri (0 tabanlı; yalnız v2 haritada). Game Master kurulumunda ve savaş durumunda yok. */
  gorevler?: Record<string, MapOneri>;
  /** Görev S4: grup alanları (0 tabanlı; aynalı haritada aynalı). */
  groups?: Array<{ id: string; state?: 'asleep' | 'calm' | 'alarmed'; hexes: Offset[]; links?: string[]; route?: Offset[]; pause?: number }>;
  /** Kuyruk 16 K16B: hazır yüzeyler (0 tabanlı; aynalı haritada aynalı). */
  surfaces?: Array<{ kind?: string; spell?: string; hexes: Offset[] }>;
  /** Kuyruk 16 K16B: test/vitrin haritası. */
  vitrin?: boolean;
  /** Kuyruk 19 D1: görsel bölgesi (klasör: harita/<bolge>/, public/maps/<bolge>/, assets-ham/harita/<bolge>/). */
  bolge?: string;
  /** Kuyruk 19 D1: görselin "<bolge>/<bolge>-<ad>" adı (uzantısız; ilk varyant `maps/<gorsel>.webp`). Kimlikten bağımsız. */
  gorsel?: string;
  /** Kuyruk 18 V1: sefer haritası. */
  sefer?: string;
  /** Kuyruk 25: seçicide gizli (yer tutucu görselli deneme haritası; ya da yalnızca başka haritadan girilen). Harita silinmez. */
  gizli?: boolean;
  /** Kuyruk 26: yükseklik katmanı (satır → sütun → seviye; aynalı haritada aynalı). */
  heights?: number[][];
  /** Kuyruk 26: rampa altıgenleri (0 tabanlı). */
  ramps?: Offset[];
  /** Görev ZEMIN-SRD-2: dik (20° ve üstü) rampa altıgenleri (0 tabanlı). */
  dikRampa?: Offset[];
  /** Görev MALEK-CAGIRMA: boss çağırmasının belirme noktaları (0 tabanlı; aynalı haritada aynalı; `battle/cagirma.ts`); `gorunum`: yalnız o görünümün. */
  belirme?: Array<Offset & { gorunum?: string }>;
  /** v2 ızgarasından derlenen harita (3 ft altıgen); v1 kaydında yok. */
  izgara?: 2;
  /**
   * LAV-GOLU-153: haritanın dondurulmuş eski v2 hâli varsa güncel hâlin sürümü (o sürümden itibaren açılır; savaş durumuna
   * `map.haritaSurum` olarak yazılır, `haritaOf`). Dondurulmuş hâlde ve eski hâli olmayan haritada yok.
   */
  haritaSurum?: number;
  /** Dar kenar: zemin payı ve derinlik (yalnız v2 haritada). */
  kenar?: RawKenar;
}

export interface MapGoals {
  mode: 'all' | 'any';
  list: Array<Record<string, unknown> & { id: string; kind: string; hexes?: Offset[] }>;
  fail?: Array<Record<string, unknown> & { kind: string }>;
}

export interface MapOneri extends OneriBilgisi { goals: MapGoals; nesneler: BattleMap['objects'] }

const SIDES = ['players', 'enemies'] as const;

/** JSON'daki hazır listeyi 0 tabanlı altıgenlere çevirir. */
const toOffsets = (hexes: number[][]): Offset[] => hexes.map(([c, r]) => ({ col: (c ?? 0) - 1, row: (r ?? 0) - 1 }));
const mirrorHex = (o: Offset, size: GridSize): Offset => ({ col: size.cols - 1 - o.col, row: o.row });

/** Kuyruk 29: bölgenin görsel/dosya adında kullanılabilecek kısa önekler (`harita-bolgeleri.json` `onekler`; bataklik → batak). */
const REGION_PREFIXES: Record<string, string[]> = Object.fromEntries(
  (regionData.bolgeler as Array<{ id: string; onekler?: string[] }>).map((b) => [b.id, b.onekler ?? []]),
);

/** Ham haritadaki sorunları listeler; boş liste geçerli demektir. */
/** Kuyruk 26: yükseklik seviyesi aralığı. */
export const HEIGHT_RANGE = { min: -3, max: 8 } as const;

/** Kuyruk 26: yükseklik katmanı ve rampa listesinin denetimi (boyut, tamsayı, aralık). */
function validateHeights(raw: RawMap): string[] {
  const errors: string[] = [];
  const where = `Harita "${raw.id}"`;
  if (raw.heights !== undefined) {
    if (!Array.isArray(raw.heights) || raw.heights.length !== raw.size.rows) errors.push(`${where}: heights ${raw.size.rows} satır olmalı`);
    else raw.heights.forEach((row, r) => {
      if (!Array.isArray(row) || row.length !== raw.size.cols) errors.push(`${where}: heights satır ${r + 1} ${raw.size.cols} sütun olmalı`);
      else row.forEach((v, c) => {
        if (!Number.isInteger(v) || v < HEIGHT_RANGE.min || v > HEIGHT_RANGE.max) errors.push(`${where}: heights [${c + 1}, ${r + 1}] ${HEIGHT_RANGE.min}..${HEIGHT_RANGE.max} arası tamsayı olmalı`);
      });
    });
  }
  for (const h of raw.ramps ?? []) {
    const [c, r] = h;
    if (!Number.isInteger(c) || !Number.isInteger(r) || c < 1 || r < 1 || c > raw.size.cols || r > raw.size.rows) errors.push(`${where}: rampa [${String(c)}, ${String(r)}] ızgara dışında`);
  }
  for (const [c, r] of raw.dikRampa ?? []) if (!raw.ramps?.some(([x, y]) => x === c && y === r)) errors.push(`${where}: dikRampa [${c}, ${r}] rampa listesinde yok`);
  if (raw.ramps?.length && !raw.heights) errors.push(`${where}: rampa listesi yükseklik katmanı ister`);
  // Görev MALEK-CAGIRMA: belirme noktası ızgara içinde ve üstünde durulabilir zeminde.
  for (const h of raw.belirme ?? []) {
    const [c, r, g] = h;
    if (h.length > 3 || (g !== undefined && (typeof g !== 'string' || !g))) errors.push(`${where}: belirme noktası [${h.join(', ')}] [sütun, satır] ya da [sütun, satır, "görünüm"] olmalı`);
    const ch = Number.isInteger(c) && Number.isInteger(r) ? raw.tiles?.[r - 1]?.[c - 1] : undefined;
    if (ch === undefined) errors.push(`${where}: belirme noktası [${String(c)}, ${String(r)}] ızgara dışında`);
    else if (TERRAIN[ch] && !isStandable(TERRAIN[ch])) errors.push(`${where}: belirme noktası [${c}, ${r}] durulamaz zeminde (${TERRAIN[ch].name})`);
  }
  return errors;
}

export function validateMap(raw: RawMap, opts: { images?: ReadonlySet<string> } = {}): string[] {
  const errors = [...validateBase(raw, opts), ...validateHeights(raw)];
  // Düzen (zemin, başlangıç bölgeleri, aynalama) her varyant için kendi ezmeleriyle denetlenir;
  // varyantların hepsi haritanın düzenini kullanıyorsa bir kez.
  const own = (raw.variants ?? []).filter((v) => v.tiles || v.startZones);
  const layouts = own.length === 0 ? [raw] : (raw.variants ?? []).map((v) => withVariant(raw, v));
  for (const l of layouts) {
    for (const e of validateLayout(l)) if (!errors.includes(e)) errors.push(e);
  }
  return errors;
}

/** Varyantın düzeni haritanınkini ezer. */
function withVariant(raw: RawMap, v: MapVariant): RawMap {
  return {
    ...raw,
    id: raw.variants.length > 1 && (v.tiles || v.startZones) ? `${raw.id}/${v.id}` : raw.id,
    tiles: v.tiles ?? raw.tiles,
    startZones: v.startZones ?? raw.startZones,
    ...(v.objects ? { objects: v.objects } : {}),
  };
}

/** Haritanın genel alanları (biçim, ortam, varyantlar). */
function validateBase(raw: RawMap, opts: { images?: ReadonlySet<string> }): string[] {
  const errors: string[] = [];
  for (const [ch, ad] of Object.entries(raw.zeminAdlari ?? {})) {
    if (!TERRAIN[ch] || !ad?.tr?.trim() || !ad?.en?.trim()) errors.push(`Harita "${raw.id}": zeminAdlari "${ch}" bilinen harf ve TR/EN ad ister`);
  }
  const where = `Harita "${raw.id}"`;
  if (raw.orientation !== 'flat-top') errors.push(`${where}: yön "flat-top" olmalı`);
  if (raw.offset !== 'odd-q') errors.push(`${where}: offset "odd-q" olmalı`);
  const c = raw.size?.cols, r = raw.size?.rows;
  if (!Number.isInteger(c) || !Number.isInteger(r) || (c as number) < MIN_GRID.cols || (r as number) < MIN_GRID.rows
    || (c as number) > MAX_GRID.cols || (r as number) > MAX_GRID.rows) {
    errors.push(`${where}: boyut ${String(c)}×${String(r)} geçersiz (en az ${MIN_GRID.cols}×${MIN_GRID.rows}, en çok ${MAX_GRID.cols}×${MAX_GRID.rows})`);
  }
  // PR-B3: altıgen genişliği ayak izi tablosunda olmalı (`data/ayak-izi.json` `olcekler`: 5 ve 3 ft).
  if (!(String(raw.hexFeet) in ayakIzi.olcekler)) errors.push(`${where}: hexFeet ${String(raw.hexFeet)} desteklenmiyor (${Object.keys(ayakIzi.olcekler).join(', ')})`);
  if (!environments.some((e) => e.id === raw.environmentId)) {
    errors.push(`${where}: ortam bulunamadı "${raw.environmentId}"`);
  }
  for (const table of [raw.hide?.terrain ?? {}, raw.hide?.adjacentTo ?? {}]) {
    for (const [ch, bonus] of Object.entries(table)) {
      if (!TERRAIN[ch]) errors.push(`${where}: gizlenme yeri bilinmeyen harf "${ch}"`);
      if (!Number.isInteger(bonus)) errors.push(`${where}: "${ch}" gizlenme bonusu tam sayı olmalı`);
    }
  }
  for (const [ch, cover] of Object.entries(raw.hide?.cover ?? {})) {
    if (!TERRAIN[ch]) errors.push(`${where}: gizlenme örtüsü bilinmeyen harf "${ch}"`);
    if (!['leaves', 'sand', 'shadow'].includes(cover)) errors.push(`${where}: "${ch}" örtüsü leaves, sand ya da shadow olmalı`);
  }
  if (!Array.isArray(raw.variants) || raw.variants.length === 0) errors.push(`${where}: en az bir varyant olmalı`);
  // Kuyruk 19 D1: ad kuralı: küçük harf, rakam, tire, yalnızca ASCII; "<bolge>/<bolge>-<ad>"; varyant görselleri bölge klasöründe.
  const ascii = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  if (raw.bolge !== undefined || raw.gorsel !== undefined) {
    const [dir, name, extra] = (raw.gorsel ?? '').split('/');
    if (!raw.bolge || !ascii.test(raw.bolge)) errors.push(`${where}: bölge adı geçersiz "${String(raw.bolge)}"`);
    const prefixes = [raw.bolge ?? '', ...(REGION_PREFIXES[raw.bolge ?? ''] ?? [])];
    if (extra !== undefined || dir !== raw.bolge || !name || !ascii.test(name) || !prefixes.some((p) => name.startsWith(`${p}-`))) errors.push(`${where}: görsel adı "<bolge>/<bolge>-<ad>" olmalı: "${String(raw.gorsel)}"`);
    for (const v of raw.variants ?? []) {
      const m = /^maps\/([^/]+)\/([^/]+)\.webp$/.exec(v.image);
      if (!m || m[1] !== raw.bolge || !ascii.test(m[2] as string) || !(m[2] as string).startsWith(name ?? '\0')) errors.push(`${where}: "${v.id}" görseli "maps/${String(raw.gorsel)}[-…].webp" olmalı: "${v.image}"`);
    }
  }
  for (const v of raw.variants ?? []) {
    if (opts.images && !opts.images.has(v.image)) errors.push(`${where}: görsel yok "${v.image}"`);
    if (v.environmentId !== undefined && !environments.some((e) => e.id === v.environmentId)) {
      errors.push(`${where}: "${v.id}" varyantının ortamı bulunamadı "${v.environmentId}"`);
    }
    for (const rule of v.rules ?? []) {
      if (typeof rule.id !== 'string') errors.push(`${where}: "${v.id}" varyantında kimliksiz kural`);
    }
    errors.push(...effectErrors(v.effects, `${where} "${v.id}" varyantı`));
    if (v.tavanFt !== undefined && !(Number.isInteger(v.tavanFt) && v.tavanFt >= 5 && v.tavanFt <= 120)) errors.push(`${where}: "${v.id}" varyantının tavanı 5–120 ft tam sayı olmalı`);
    if (v.dikey) errors.push(...dikeyErrors(v.dikey, `${where}: "${v.id}" varyantının dikey verisi`));
    if (v.ucusUstFt !== undefined && (!FT_OK(v.ucusUstFt) || v.ucusUstFt < 5)) errors.push(`${where}: "${v.id}" varyantının ucusUstFt değeri 5–120 ft ve 5'in katı olmalı`);
  }
  return errors;
}

/** Zemin tablosu, başlangıç bölgeleri ve aynalama uyumu. */
function validateLayout(raw: RawMap): string[] {
  const errors: string[] = [];
  const where = `Harita "${raw.id}"`;
  const size = raw.size ?? GRID;
  if (!Array.isArray(raw.tiles) || raw.tiles.length !== size.rows) {
    errors.push(`${where}: ${size.rows} satır olmalı`);
  }
  (raw.tiles ?? []).forEach((line, i) => {
    if ([...line].length !== size.cols) errors.push(`${where}: satır ${i + 1} ${size.cols} karakter olmalı`);
    for (const ch of new Set(line)) {
      if (!TERRAIN[ch]) errors.push(`${where}: satır ${i + 1} bilinmeyen harf "${ch}"`);
    }
  });
  for (const side of ['players', 'enemies'] as const) {
    const r = raw.startZones?.[side]?.colRange;
    const [a, b] = r ?? [];
    if (!r || r.length !== 2 || a === undefined || b === undefined || a < 1 || b > size.cols || a > b) {
      errors.push(`${where}: ${side} sütun aralığı 1..${size.cols} içinde olmalı`);
    }
  }
  // Başlangıç bölgeleri ancak tablo düzgünse denetlenebilir.
  if (errors.length === 0) {
    const seen = new Map<string, Side>();
    for (const side of SIDES) {
      const zone = raw.startZones[side];
      const [a, b] = zone.colRange as [number, number];
      const hexes = zone.hexes ? toOffsets(zone.hexes) : zoneHexes(raw.tiles, [a, b]);
      if (hexes.length === 0) errors.push(`${where}: ${side} başlangıç bölgesi boş`);
      if (!zone.hexes) continue;
      for (const h of hexes) {
        const label = `${side} başlangıç altıgeni ${h.col + 1},${h.row + 1}`;
        const ch = raw.tiles[h.row]?.[h.col];
        if (h.col + 1 < a || h.col + 1 > b || ch === undefined) {
          errors.push(`${where}: ${label} sütun aralığının veya haritanın dışında`);
          continue;
        }
        if (!isSafeStart(terrainOf(ch))) errors.push(`${where}: ${label} başlangıç için uygun değil ("${ch}")`);
        const key = `${h.col},${h.row}`;
        const prev = seen.get(key);
        if (prev) errors.push(`${where}: ${label} ${prev === side ? 'iki kez yazılmış' : 'iki tarafta birden'}`);
        seen.set(key, side);
      }
    }
    // Kuyruk 19: aynalama yeni savaşlarda yok (`mirrorable` alanı kalktı); eski aynalı kayıtlar `mirrorMap` ile çizilir.
    const explicit = raw.startZones.players.hexes !== undefined || raw.startZones.enemies.hexes !== undefined;
    if (explicit && (!raw.startZones.players.hexes || !raw.startZones.enemies.hexes)) {
      errors.push(`${where}: hazır başlangıç listesi iki tarafta da olmalı`);
    }
  }
  return errors;
}

function zoneHexes(tiles: string[], [a, b]: [number, number]): Offset[] {
  const out: Offset[] = [];
  for (let row = 0; row < tiles.length; row++) {
    for (let col = a - 1; col <= b - 1; col++) {
      const ch = tiles[row]?.[col];
      if (ch !== undefined && isSafeStart(terrainOf(ch))) out.push({ col, row });
    }
  }
  return out;
}

/** Hedef listesi 0 tabanlı (VEYA'nın iç altıgenlerini `goalsFromData` çevirir). */
const hedefler = (g: RawGoals): MapGoals => ({
  mode: g.mode ?? 'all',
  list: g.list.map((x, i) => { const { hexes, ...rest } = x; return { ...rest, id: typeof x.id === 'string' ? x.id : `g${i + 1}`, ...(hexes ? { hexes: hexes.map((h): Offset => ({ col: h[0] - 1, row: h[1] - 1 })) } : {}) }; }),
  ...(g.fail ? { fail: g.fail.map((f) => ({ ...f })) } : {}),
});

const oneri = (o: RawOneri): MapOneri => ({
  ad: o.ad, goals: hedefler(o), ...(o.secenekler ? { secenekler: [...o.secenekler] } : {}),
  nesneler: (o.nesneler ?? []).map((n) => ({ ...n, at: { col: n.at[0] - 1, row: n.at[1] - 1 } })),
});
const gorevler = (raw: RawMap): Record<string, MapOneri> => Object.fromEntries(Object.entries(raw.gorevler ?? {}).map(([id, g]) =>
  [id, 'hazir' in g ? { ad: g.ad, goals: hedefler(raw.goals as RawGoals), nesneler: [] } : oneri(g)]));

function build(base: RawMap, variantId: string | undefined, mirrored: boolean): BattleMap {
  const v = base.variants.find((x) => x.id === variantId) ?? base.variants[0];
  const raw = v ? withVariant(base, v) : base;
  const tiles = [...raw.tiles];
  const zoneRanges = {
    players: raw.startZones.players.colRange as [number, number],
    enemies: raw.startZones.enemies.colRange as [number, number],
  };
  return {
    id: base.id,
    variantId: v?.id ?? '',
    name: raw.name,
    environmentId: raw.environmentId,
    size: { cols: raw.size.cols, rows: raw.size.rows },
    hexFeet: raw.hexFeet,
    tiles,
    variants: raw.variants,
    ...(raw.seyirci ? { seyirci: raw.seyirci } : {}),
    mirrored,
    zoneRanges,
    startZones: {
      players: raw.startZones.players.hexes ? toOffsets(raw.startZones.players.hexes) : zoneHexes(tiles, zoneRanges.players),
      enemies: raw.startZones.enemies.hexes ? toOffsets(raw.startZones.enemies.hexes) : zoneHexes(tiles, zoneRanges.enemies),
    },
    explicitZones: raw.startZones.players.hexes !== undefined,
    hide: { ...(raw.hide ?? {}) },
    seferKurallari: [...(raw.seferKurallari ?? [])],
    objects: (raw.objects ?? []).map((o) => ({ ...o, at: { col: o.at[0] - 1, row: o.at[1] - 1 }, ...(o.kaplar ? { kaplar: toOffsets(o.kaplar) } : {}) } as BattleMap['objects'][number])),
    ...(raw.groups ? { groups: raw.groups.map(({ route, ...g }) => ({ ...g, hexes: g.hexes.map((h): Offset => ({ col: h[0] - 1, row: h[1] - 1 })), ...(route ? { route: route.map((h): Offset => ({ col: h[0] - 1, row: h[1] - 1 })) } : {}) })) } : {}),
    ...(raw.surfaces?.length ? { surfaces: raw.surfaces.map((x) => ({ ...x, hexes: x.hexes.map((h): Offset => ({ col: h[0] - 1, row: h[1] - 1 })) })) } : {}),
    ...(raw.bolge ? { bolge: raw.bolge } : {}),
    ...(raw.gorsel ? { gorsel: raw.gorsel } : {}),
    ...(raw.sefer ? { sefer: raw.sefer } : {}),
    ...(raw.gizli ? { gizli: true } : {}),
    ...(raw.zeminAdlari ? { zeminAdlari: raw.zeminAdlari } : {}),
    ...(raw.izgara === 2 ? { izgara: 2 as const } : {}),
    ...(raw.kenar ? { kenar: raw.kenar } : {}),
    ...(raw.heights ? { heights: raw.heights.map((row) => [...row]) } : {}),
    ...(raw.ramps?.length ? { ramps: raw.ramps.map((h): Offset => ({ col: h[0] - 1, row: h[1] - 1 })) } : {}),
    ...(raw.dikRampa?.length ? { dikRampa: raw.dikRampa.map((h): Offset => ({ col: h[0] - 1, row: h[1] - 1 })) } : {}),
    ...(raw.belirme?.length ? { belirme: raw.belirme.map(([c, r, gorunum]) => ({ col: c - 1, row: r - 1, ...(gorunum ? { gorunum } : {}) })) } : {}),
    ...(raw.goals ? { goals: hedefler(raw.goals) } : {}),
    ...(raw.oneriHedef ? { oneriHedef: oneri(raw.oneriHedef) } : {}),
    ...(raw.gorevler ? { gorevler: gorevler(raw) } : {}),
  };
}

/** Ham haritayı doğrular ve yükler; sorun varsa hepsini tek hatada listeler. */
export function loadMap(raw: RawMap, opts: { images?: ReadonlySet<string> } = {}): BattleMap {
  const errors = validateMap(raw, opts);
  if (errors.length > 0) throw new Error(errors.join('\n'));
  return build(raw, undefined, false);
}

/**
 * Yatay aynalama: her satır ters çevrilir (sütun c → cols − 1 − c). Son sütun indeksi çift (sütun sayısı tek: 15, 21,
 * 31) olduğu için sütunların tek/çift kayması korunur ve komşuluklar bozulmaz (H1: aynalanabilir harita tek sütunlu olmalı). Başlangıç sütun
 * aralıkları aynı kalır (oyuncular yine solda), altıgenleri aynalı zeminden yeniden
 * hesaplanır; böylece Çöl'de taraflar zeminin öbür yarısında başlar. Hazır listeli
 * haritalarda oyuncular düşmanların, düşmanlar oyuncuların listesinin aynasını alır
 * (aynı sonuç: sol taraftaki zeminin hazır altıgenleri).
 */
export function mirrorMap(map: BattleMap): BattleMap {
  // Kuyruk 19: yalnızca eski kayıtlar için (yeni savaş aynalanmaz). Çift sütunlu haritada odd-q komşuluğu bozulur.
  if (map.size.cols % 2 === 0) throw new Error(`Harita "${map.id}" aynalanamaz`);
  const tiles = map.tiles.map((line) => [...line].reverse().join(''));
  const startZones = map.explicitZones
    ? { players: map.startZones.enemies.map((h) => mirrorHex(h, map.size)), enemies: map.startZones.players.map((h) => mirrorHex(h, map.size)) }
    : { players: zoneHexes(tiles, map.zoneRanges.players), enemies: zoneHexes(tiles, map.zoneRanges.enemies) };
  return { ...map, tiles, mirrored: !map.mirrored, startZones, objects: map.objects.map((o) => ({ ...o, at: mirrorHex(o.at, map.size) })),
    ...(map.groups ? { groups: map.groups.map((g) => ({ ...g, hexes: g.hexes.map((h) => mirrorHex(h, map.size)), ...(g.route ? { route: g.route.map((h) => mirrorHex(h, map.size)) } : {}) })) } : {}),
    ...(map.surfaces ? { surfaces: map.surfaces.map((x) => ({ ...x, hexes: x.hexes.map((h) => mirrorHex(h, map.size)) })) } : {}),
    ...(map.heights ? { heights: map.heights.map((row) => [...row].reverse()) } : {}),
    ...(map.ramps ? { ramps: map.ramps.map((h) => mirrorHex(h, map.size)) } : {}),
    ...(map.dikRampa ? { dikRampa: map.dikRampa.map((h) => mirrorHex(h, map.size)) } : {}),
    ...(map.belirme ? { belirme: map.belirme.map((h) => ({ ...h, ...mirrorHex(h, map.size) })) } : {}),
    ...(map.goals ? { goals: { ...map.goals, list: map.goals.list.map((g) => (g.hexes ? { ...g, hexes: g.hexes.map((h) => mirrorHex(h, map.size)) } : g)) } } : {}) };
}

/** Altıgenin zemin türü; ızgara dışıysa oyun alanı dışı (#) sayılır. */
export function tileAt(map: BattleMap, o: Offset): TerrainType {
  return terrainOf(map.tiles[o.row]?.[o.col] ?? '#');
}

/** Gölgede mi: kendisi veya bitişiklerinden biri gölge veren bir altıgen. */
export function isShaded(map: BattleMap, o: Offset): boolean {
  return [o, ...neighbors(o, map.size)].some((h) => tileAt(map, h).shade === true);
}

/**
 * Kuyruk 19C/19D: harita dosyaları `harita/<bolge>/<ad>.json` (ad = görsel adı; kimlik JSON'un `id` alanından) (alt klasörler `gorsel/`, `onizleme/`, `prompt/`,
 * `duzeltme/` ve `harita/belgeler/`, `harita/_ortak/` dahil değil). Anahtar: depo kökünden göreli yol (doğrulama testi
 * klasör = `bolge`, dosya adı = ad tabanı eşleşmesini denetler).
 */
export const MAP_FILES: Readonly<Record<string, RawMap>> = Object.fromEntries(
  Object.entries(import.meta.glob<RawMap>(['../../harita/*/*.json', '!../../harita/_ortak/*.json', '!../../harita/belgeler/*.json'], { eager: true, import: 'default' }))
    .map(([p, m]) => [p.replace(/^(\.\.\/)+/, ''), m]),
);

/** Bütün haritalar, kimliğe göre sıralı. Yeni JSON eklemek yeter (bölge klasörüne). */
export const RAW_MAPS: readonly RawMap[] = Object.values(MAP_FILES).sort((a, b) => cmpCode(a.id, b.id));

/**
 * Görev V2-HARITA-MEKANIK: v2 ızgarasından derlenmiş haritalar (3 ft altıgen; `npm run v2-derle` üretir, elle düzenlenmez).
 * Kimlik v1 ile aynı; v1 kaydı eski savaşlar (kural sürümü 144 ve altı) için durur. Kapatma: `data/v2-harita.json` `kapali`.
 */
const V2_GLOB = Object.entries(import.meta.glob<RawMap>('../../harita/*/izgara/*.harita.json', { eager: true, import: 'default' }))
  .filter(([, m]) => !(v2Ayar.kapali as string[]).includes(m.id)).map(([p, m]) => [p.replace(/^(\.\.\/)+/, ''), m] as const);
export const V2_FILES: Readonly<Record<string, RawMap>> = Object.fromEntries(V2_GLOB.filter(([, m]) => !m.donmus));
/**
 * LAV-GOLU-153: dondurulmuş eski v2 hâller (kimlik → `surumAlti` sırasıyla). Kural sürümü `surumAlti`'nın altındaki savaş ilk
 * uyanını açar; yeni savaş güncel derlemeyi (`V2_MAPS`) açar ve durumuna `map.haritaSurum` yazılır.
 */
export const V2_DONMUS_FILES: Readonly<Record<string, RawMap>> = Object.fromEntries(V2_GLOB.filter(([, m]) => !!m.donmus));
const V2_DONMUS = new Map<string, Array<{ surumAlti: number; raw: RawMap; map: BattleMap }>>();
for (const m of Object.values(V2_DONMUS_FILES)) {
  const l = V2_DONMUS.get(m.id) ?? [];
  l.push({ surumAlti: m.donmus!.surumAlti, raw: m, map: loadMap(m) });
  V2_DONMUS.set(m.id, l.sort((a, b) => a.surumAlti - b.surumAlti));
}
/** Kural sürümüne uyan dondurulmuş hâl (yoksa undefined: güncel derleme). `surum` verilmezse güncel. */
const donmusOf = (id: string, surum: number | undefined) => (surum === undefined ? undefined : V2_DONMUS.get(id)?.find((d) => surum < d.surumAlti));
const V2_RAW = new Map(Object.values(V2_FILES).map((m) => [m.id, m]));
const V2_MAPS = new Map([...V2_RAW].map(([id, m]) => {
  const surum = V2_DONMUS.get(id)?.at(-1)?.surumAlti;
  return [id, surum === undefined ? loadMap(m) : { ...loadMap(m), haritaSurum: surum }];
}));

/** v1 kataloğu (5 ft; eski kayıtlar, eski kural sürümü). */
export const v1Maps: readonly BattleMap[] = RAW_MAPS.map((m) => loadMap(m));
/** Güncel katalog: v2'si olan harita v2 hâliyle (seçici, yeni savaş); v1'i olmayan yeni v2 haritalar sonda değil, kimlik sırasında. */
export const maps: readonly BattleMap[] = katalog(2);
function katalog(i: Izgara): BattleMap[] {
  if (i === 1) return [...v1Maps];
  return [...v1Maps.map((m) => V2_MAPS.get(m.id) ?? m), ...[...V2_MAPS.values()].filter((m) => !v1Maps.some((x) => x.id === m.id))].sort((a, b) => cmpCode(a.id, b.id));
}
let varsayilan: Izgara = 2;
/** Yeni savaşın ve kataloğun ızgarası. Yalnız testler (`src/test-setup.ts`: 1) ve sim `--izgara 1` değiştirir: v1 altıgenine yazılmış testler ve altınlar v2 haritalar açıldıkça değişmesin. */
export function setVarsayilanIzgara(i: Izgara): void { varsayilan = i; (maps as BattleMap[]).splice(0, maps.length, ...katalog(i)); }
export const varsayilanIzgara = (): Izgara => varsayilan;

/**
 * Haritayı kimliğiyle getirir: verilen varyantın düzeniyle (yoksa ilk varyant), istenirse
 * aynalı hâli.
 */
/** Eski harita kimlikleri (yeniden adlandırılan haritalar): eski kimlik yeni haritayı açar. */
const MAP_ALIASES: Record<string, string> = {
  'volkan-adalar': 'volkan',
  // HS1: silinen klasik Kale (15×7) eski kayıtlarda Kale ve avlu'yu açar; silinen Ortamlar Diyarı (test/vitrin) en yakın geniş harita Kale ve avlu'ya düşer.
  'kale': 'kale-avlu',
  'ortamlar-diyari': 'kale-avlu',
};
/** HS1: silinen varyantlar (harita kimliği/varyant → bugünkü varyant): Dungeon'un düz "Merdiven" varyantı Yürüyen merdiven'e eşlenir. */
const VARIANT_ALIASES: Record<string, string> = { 'dungeon/merdiven': 'merdiven-yuruyen' };
const variantOf = (mapId: string, variantId: string | undefined): string | undefined => (variantId ? VARIANT_ALIASES[`${mapId}/${variantId}`] ?? variantId : variantId);

/**
 * Kayıttan ya da eski bir oturumdan gelen harita/varyant seçimini bugünkü kataloğa oturtur:
 * eski kimlik eşlenir, bilinmeyen harita ilk haritaya, bilinmeyen varyant haritanın ilk varyantına düşer.
 */
export function resolveMapChoice(id: string, variantId?: string): { id: string; variantId: string } {
  // KADIM-ACIKLIK: v1'i olmayan yeni harita v1 kataloğunda (testler, eski kural sürümü) da kendisi (getMap gibi); eskiden ilk haritaya düşüyordu.
  const map = maps.find((m) => m.id === (MAP_ALIASES[id] ?? id)) ?? V2_MAPS.get(MAP_ALIASES[id] ?? id) ?? maps[0];
  if (!map) throw new Error('Harita kataloğu boş');
  const wanted = variantOf(map.id, variantId);
  const variant = map.variants.find((v) => v.id === wanted) ?? map.variants[0];
  return { id: map.id, variantId: variant?.id ?? '' };
}

/** Haritanın hangi ızgarası: 2 güncel (v2'si yoksa v1), 1 eski 5 ft kayıt. Verilmezse güncel. */
export type Izgara = 1 | 2;
/** Savaş durumundaki haritanın ızgarası (`map.izgara`; yoksa v1: eski kayıt). */
export const izgaraOf = (map: { izgara?: 2 } | undefined): Izgara => (map?.izgara === 2 ? 2 : 1);
/**
 * LAV-GOLU-153: savaş durumundaki haritanın `getMap` seçimi (ızgara ve harita sürümü). v2 savaşında `map.haritaSurum` yoksa (152 ve
 * altında başlamış savaş ya da kayıt) dondurulmuş eski hâl açılır; eski hâli olmayan haritada fark yok.
 */
export const haritaSecimi = (map: { izgara?: 2; haritaSurum?: number } | undefined): { izgara: Izgara; surum?: number } =>
  (map?.izgara === 2 ? { izgara: 2, surum: map.haritaSurum ?? 0 } : { izgara: izgaraOf(map) });
/** Savaşın haritası: durumun ızgarasındaki kayıt; haritasız savaşta ya da bilinmeyen kimlikte undefined. */
export function haritaOf(map: { id: string; izgara?: 2; haritaSurum?: number } | undefined): BattleMap | undefined {
  if (!map) return undefined;
  return (map.izgara === 2 ? donmusOf(map.id, map.haritaSurum ?? 0)?.map ?? V2_MAPS.get(map.id) : undefined)
    ?? v1Maps.find((m) => m.id === map.id) ?? maps.find((m) => m.id === map.id);
}

/** Dış koordinat listesinin anahtarı (1 tabanlı "sütun,satır" sırası). */
export const disAnahtar = (l: readonly (readonly number[])[]): string => l.map((h) => h.join(',')).join(';');
/** Harita dosyası dışındaki (v1 altıgeniyle yazılmış, 1 tabanlı) liste, oynanan ızgarada. v2'si olmayan haritada aynen. */
export function disHexler(id: string, liste: Array<[number, number]>, izgara: Izgara = varsayilan): Array<[number, number]> {
  return (izgara === 1 ? undefined : V2_RAW.get(MAP_ALIASES[id] ?? id)?.dis?.[disAnahtar(liste)]) ?? liste;
}
/** Hedef verisindeki (`goals` biçimi) bütün `hexes` listeleri `disHexler` ile. */
export function disHedef<T>(id: string, hedef: T, izgara: Izgara = varsayilan): T {
  if (Array.isArray(hedef)) return hedef.map((x) => disHedef(id, x, izgara)) as T;
  if (!hedef || typeof hedef !== 'object') return hedef;
  return Object.fromEntries(Object.entries(hedef).map(([k, v]) => [k, k === 'hexes' && Array.isArray(v) ? disHexler(id, v as Array<[number, number]>, izgara) : disHedef(id, v, izgara)])) as T;
}

/**
 * `surum` (LAV-GOLU-153): savaşın kural sürümü ya da `haritaSecimi`'nin sürümü; dondurulmuş eski v2 hâli olan haritada sürüm
 * `surumAlti`'nın altındaysa o açılır. Verilmezse güncel (seçici, kurulum ekranı).
 */
export function getMap(id: string, opts: { mirrored?: boolean; variantId?: string; izgara?: Izgara; surum?: number } = {}): BattleMap {
  id = MAP_ALIASES[id] ?? id;
  const don = (opts.izgara ?? varsayilan) === 1 ? undefined : donmusOf(id, opts.surum);
  const v2 = (opts.izgara ?? varsayilan) === 1 ? undefined : don?.map ?? V2_MAPS.get(id);
  // Görev EJDER-MEZARI: v1'i olmayan yeni harita v1 ızgarasında da (eski kural sürümü, testler) tek kaydıyla, v2 hâliyle açılır.
  const found = v2 ?? v1Maps.find((m) => m.id === id) ?? maps.find((m) => m.id === id) ?? V2_MAPS.get(id);
  if (!found) throw new Error(`Harita bulunamadı: "${id}"`);
  const raw = (v2 ? don?.raw ?? V2_RAW.get(id) : RAW_MAPS.find((m) => m.id === id) ?? V2_RAW.get(id)) as RawMap;
  const wanted = variantOf(id, opts.variantId);
  const built = wanted && wanted !== found.variantId ? build(raw, wanted, false) : found;
  const layout = found.haritaSurum !== undefined && built.haritaSurum === undefined ? { ...built, haritaSurum: found.haritaSurum } : built;
  return opts.mirrored ? mirrorMap(layout) : layout;
}

/** Varyantın ortamı: varyant kendi ortamını veriyorsa o, yoksa haritanınki. */
export function environmentFor(map: BattleMap, variantId: string): string {
  return map.variants.find((v) => v.id === variantId)?.environmentId ?? map.environmentId;
}

/** Varyantın görünen adı (dile göre; İngilizce ad yoksa Türkçe). */
export const variantLabel = (v: Pick<MapVariant, 'name' | 'nameEn'>, lang: 'tr' | 'en'): string =>
  lang === 'en' && v.nameEn ? v.nameEn : v.name;

/** Harita seçicide görünür mü (gizli değil). 2026-11-19: Kuyruk 41b'nin "Üst seviye" gizlemesi (`ustSeviyeGizli`) anahtarla kalktı. */
export const pickerVisible = (m: Pick<BattleMap, 'gizli'>): boolean => !m.gizli;
