/**
 * Kuyruk K51: hizalanma (ev kuralı `hizalanma`; savaş hesabına girmez, kural sürümüne dokunmaz). HIZALANMA-8EKSEN: dört
 * Düzen ekseni (+ Lawful / − Chaotic yönü) ve sekiz erdem ekseni (+ erdem / − günah), hepsi −100…+100
 * (`alignmentMigrate.ts` `EKSENLER`). Düzen ve İyilik ayrı tutulmaz: kırpılmış eksenlerin grup ortalamalarıdır (türetilir). Değer = başlangıç + günlükteki
 * geri alınmamış kayıtların toplamı, her eksen ayrı kırpılır. Etiket 9 kutu (Düzen × İyilik; eşik ±12, 3 puan histerezis; Moral bağının eksen eşikleri ayrı: 34).
 * Başlangıç sınıf, geçmiş, alt sınıf ve (anahtar açıksa) ırk katkılarının toplamı. Veriler `data/hizalanma*.json`. Saf.
 */
import cfg from '../../data/hizalanma.json';
import table from '../../data/hizalanma-8eksen.json';
import spread from '../../data/hizalanma-eylem-eksen.json';
import events from '../../data/hizalanma-olaylari.json';
import { races } from '../data';
import { CELESTIAL } from './celestialData';
import { DUZEN_EKSENLERI, EKSENLER, equalAxes, ERDEM_EKSENLERI, isDuzen, mapAxes, migrateAlignment, type Axes, type Eksen, type Point } from './alignmentMigrate';

export { DUZEN_EKSENLERI, EKSENLER, equalAxes, ERDEM_EKSENLERI, isDuzen, migrateAlignment, type Axes, type Eksen, type Point };

/** `duzen` / `iyilik`: dört / sekiz eksene birden eşit yazılan giriş. */
export type Axis = 'duzen' | 'iyilik' | Eksen;
export type Bucket = 'pos' | 'neu' | 'neg';
export type StartKind = 'otomatik' | 'orta' | 'satir-orta' | 'sutun-orta' | 'gm' | 'kare';
export interface AlignmentEntry {
  id: string;
  /** olay: hazır düğme; serbest: Game Master serbest girişi; yeniden: Game Master başlangıcı yeniden belirledi; altSinif: alt sınıf değişince güncelleme. */
  tur: 'olay' | 'serbest' | 'yeniden' | 'altSinif' | 'donum' | 'duzelt' | 'arinma' | 'elle';
  kim: string;
  olay?: string;
  /** Düzen ve İyilik: eksen paylarının grup ortalaması (yuvarlanmış). */
  duzen: number;
  iyilik: number;
  /** HIZALANMA-8EKSEN: eksen payları (yoksa grup ortalamasına eşit). */
  eksenler?: Axes;
  /** Tek eksene yazılan serbest giriş. */
  eksen?: Eksen;
  /** `arinma` kaydı: kilit açıldı mı kapandı mı. */
  arinma?: boolean;
  /** Yeni yol ödülü karakter başına tavana ulaştığı için (tamamı) verilmedi. */
  yeniYolTavan?: true;
  gerekce: string;
  zaman: string;
  oturum?: string;
  geriAlindi?: boolean;
  /** Azalan getiri uygulandı (eski kayıtlarda aynı olay art arda 3. kez ve sonrası; yarı etki). */
  yarim?: boolean;
  /** Kuyruk AL2: tekrar azalımı çarpanı (pencerede aynı olay 2. = 0,5, 3. = 0,25, 4+ = 0); yoksa 1. */
  azalim?: number;
  /** Kuyruk AL2: dönüm noktası kaydı (başlık gerekçededir; eski ve yeni değer ve etiket kovaları). */
  donum?: { eski: Point & { kova: { duzen: Bucket; iyilik: Bucket } }; yeni: Point & { kova: { duzen: Bucket; iyilik: Bucket } }; baslik: string };
  /** Kuyruk K52: savrulma çarpanı (Moral ≤ 1/3 iken ×1.5); yoksa 1. */
  carpan?: number;
  /** Kuyruk K52: bu kayıttan doğan Moral değişimi (vicdan çatışması / iç huzur / yeni yol). Geri alma Moral'e dokunmaz. */
  moral?: { delta: number; nedenler: MoralReasonA[] };
}
/** Kuyruk K52: hizalanma kaynaklı Moral nedenleri. */
export type MoralReasonA = 'vicdan' | 'huzur' | 'yeniYol';
/** Kuyruk K52: Moral bağının sayaçları (günlük kayıp, uzun dinlenme başına huzur, eksen başına yeni yol ve karakter başına verilen toplam). */
export interface ConscienceBook { gun?: string; kayip?: number; huzurAlindi?: true; yeniYol?: Partial<Record<Eksen, true>>; yeniYolToplam?: number }
export interface Alignment {
  /** Türetilmiş: dört Düzen ve sekiz erdem ekseninin ortalaması. */
  duzen: number;
  iyilik: number;
  /** HIZALANMA-8EKSEN: on iki eksen (yoksa eski ±50 kaydı; `migrateAlignment`). */
  eksenler?: Axes;
  baslangic: Point;
  baslangicTuru: StartKind;
  /** HIZALANMA-SERBEST: oyuncu oluştururken eksen kaydırıcısı kullandı (yalnız oluşturucu okur; `alignmentShift.ts`). */
  kaydirma?: true;
  /** SD12: başlangıç katkılarının hesaplandığı çarpan (yoksa 1: eski karakter, değerlerine dokunulmaz). */
  katkiCarpani?: number;
  gunluk: AlignmentEntry[];
  /** Karakter kartında gizli (Game Master). */
  gizli?: boolean;
  /** Son etiket kovaları (histerezis). */
  kova?: { duzen: Bucket; iyilik: Bucket };
  /** Eksen başına kova (Moral "yeni yol"; kendi eşiği `moral.yeniYolEsik`). */
  eksenKova?: Axes<Bucket>;
  /** Hex'in arınması: sekiz erdem ekseninin negatif yarısı kilitli (0'ın altına inemez). */
  arinma?: true;
  /** Eski kayıttan taşındı: başlangıç katkıları eski kuralla (eksenlere eşit) hesaplanır. */
  esitBaslangic?: true;
  /** Kuyruk K52: Moral bağı sayaçları (yoksa boş). */
  vicdan?: ConscienceBook;
  /** Kuyruk AL2: tekrar azalımı penceresinin başı (günlük dizini; son uzun dinlenme ya da dönüm noktası). Yoksa ilk olayda şimdiki uzunluk. */
  pencereBas?: number;
  /** Kuyruk AL2: etiket geçmişi (yalnız etiket değişince; kova, neden, zaman). Eski kayıtta yok. */
  etiketGecmisi?: Array<{ zaman: string; duzen: Bucket; iyilik: Bucket; neden: string; /** Değişimden önceki etiket kovaları. */ eski: { duzen: Bucket; iyilik: Bucket } }>;
}
export interface Contribution { kaynak: 'sinif' | 'gecmis' | 'altSinif' | 'irk'; id: string; duzen: number; iyilik: number; eksenler?: Axes; gerekce: { tr: string; en: string }; /** Düzen (Law / Chaos) gerekçesi; `gerekce` erdem eksenlerinindir. */ gerekceDuzen?: { tr: string; en: string } }

export const ALIGN = cfg;
/** Hazır olaylar: her biri tek `hizalanmaEtki` (Moral bağı bundan türer; ayrı moral etkisi yok). */
export const ALIGN_EVENTS = (events.olaylar as Array<{ id: string; ad: { tr: string; en: string }; hizalanmaEtki: { duzen: number; iyilik: number } }>)
  .map((e) => ({ ...e, duzen: e.hizalanmaEtki.duzen, iyilik: e.hizalanmaEtki.iyilik }));
interface Row { eksenler: number[]; gerekce: { tr: string; en: string }; gerekceDuzen?: { tr: string; en: string } }
const T = table as unknown as Record<'sinif' | 'gecmis' | 'altSinif' | 'irk' | 'altSoy', Record<string, Row>> & { sira: Eksen[] };

const clamp = (v: number, n: number, low = -n) => Math.max(low, Math.min(n, Math.round(v))) + 0; // + 0: −0 yazılmaz
const mean = (x: Axes, ks: readonly Eksen[]): number => Math.round(ks.reduce((n, k) => n + x[k], 0) / ks.length) + 0;
export const axesOf = (p: Point): Axes => p.eksenler ?? equalAxes(p.duzen, p.iyilik);
/** Eksenlerden nokta: Düzen dört, İyilik sekiz eksenin ortalaması (yuvarlanmış). */
export const pointOf = (eksenler: Axes): Required<Point> => ({ duzen: mean(eksenler, DUZEN_EKSENLERI), iyilik: mean(eksenler, ERDEM_EKSENLERI), eksenler });
/** Eksen adları (her arayüz dilinde İngilizce, Görev SD4): eksi ve artı ucu. */
export const eksenAdi = (k: Eksen): { neg: string; pos: string } => cfg.eksenler.find((x) => x.id === k) as { neg: string; pos: string };

/** Bir grubun etkisini eksenlerine ağırlıkla böler: payların ortalaması tam `v` (en büyük kalan yöntemi); ağırlıksız eşit. */
function spreadGroup(v: number, ks: readonly Eksen[], agirlik?: Partial<Axes>): Partial<Axes> {
  const w = ks.map((k) => (agirlik && ks.some((x) => agirlik[x] !== undefined) ? agirlik[k] ?? spread.dolgu : 1)), sum = w.reduce((n, x) => n + x, 0);
  const total = Math.abs(v) * ks.length, raw = w.map((x) => (total * x) / sum), out = raw.map(Math.floor);
  const rest = total - out.reduce((n, x) => n + x, 0);
  raw.map((x, i) => ({ i, k: x - Math.floor(x) })).sort((x, y) => y.k - x.k || x.i - y.i).slice(0, rest).forEach(({ i }) => { out[i] = (out[i] as number) + 1; });
  return Object.fromEntries(ks.map((k, i) => [k, Math.sign(v) * (out[i] as number) + 0]));
}
/** Düzen etkisi dört, İyilik etkisi sekiz eksene. */
export const spreadAxes = (duzen: number, iyilik: number, agirlik?: Partial<Axes>): Axes =>
  ({ ...spreadGroup(duzen, DUZEN_EKSENLERI, agirlik), ...spreadGroup(iyilik, ERDEM_EKSENLERI, agirlik) }) as Axes;
/** Hazır olayın eksen ağırlıkları (`data/hizalanma-eylem-eksen.json`; satır yoksa eşit dağılım). */
export const eventWeights = (olayId: string): Partial<Axes> | undefined => (spread.olaylar as Record<string, Partial<Axes>>)[olayId];

/** Etiket kovası (Düzen / İyilik; histerezis: içinde olunan kovadan çıkmak için eşiğin `histerezis` puan altına inmek gerekir). */
export function bucketOf(v: number, prev?: Bucket, e: number = cfg.esik, h: number = cfg.histerezis): Bucket {
  if (prev === 'pos' && v >= e - h) return 'pos';
  if (prev === 'neg' && v <= -(e - h)) return 'neg';
  if (v >= e) return 'pos';
  if (v <= -e) return 'neg';
  return 'neu';
}
/** Tek eksenin "yeni yol" kovası (Moral bağı): etiket eşiğinden ayrı eşik ve histerezis. */
export const axisBucketOf = (v: number, prev?: Bucket): Bucket => bucketOf(v, prev, cfg.moral.yeniYolEsik, cfg.moral.yeniYolHisterezis);
/** Kaydın şimdiki etiket kovaları: yazılı kova değerle yeniden okunur (eski eşikle yazılmış kayıt da bugünküne uyar). */
export const kovaOf = (a: Pick<Alignment, 'duzen' | 'iyilik' | 'kova'>): { duzen: Bucket; iyilik: Bucket } =>
  ({ duzen: bucketOf(a.duzen, a.kova?.duzen), iyilik: bucketOf(a.iyilik, a.kova?.iyilik) });
/** Etiket (dil). */
export function alignmentLabel(duzen: Bucket, iyilik: Bucket, _lang: 'tr' | 'en'): string {
  // Görev SD4: etiket adları (Lawful Good, True Neutral, Chaotic Evil…) her arayüz dilinde İngilizce; `_lang` API uyumu için kalır.
  if (duzen === 'neu' && iyilik === 'neu') return cfg.gercekTarafsiz.en;
  return `${cfg.duzen[duzen].en} ${cfg.iyilik[iyilik].en}`;
}

/** SD12: başlangıç katkılarının tek çarpanı (`data/hizalanma.json` `katkiCarpani`; elle ayarlanabilir; yalnız yeni karakterler). */
export const KATKI_CARPANI: number = (cfg as { katkiCarpani?: number }).katkiCarpani ?? 1;

/**
 * Kuyruk AS1a: alt soy tablosunun anahtarı (`<ırk>/<alt soy>`). Soyu olmayan ya da seçilmemiş kayıtta anahtar yok; Celestial'da 3. seviyeden itibaren Göksel Uyanış (seçilmediyse varsayılanı), öncesinde yok.
 */
export function altSoyKey(sheet: { raceId: string; lineageId?: string; celestialAwakening?: string; level?: number }): string | undefined {
  const race = races.find((r) => r.id === sheet.raceId);
  if (!race) return undefined;
  if (race.evKurali) return sheet.level !== undefined && sheet.level >= CELESTIAL.awakening.minLevel ? `${race.id}/${sheet.celestialAwakening ?? CELESTIAL.awakening.default}` : undefined;
  // Soyu seçilmemiş kayıt (eski kayıt, `lineageId` yok) eski ırk değerine düşer; `defaultLineage` burada devreye girmez.
  return sheet.lineageId ? `${race.id}/${sheet.lineageId}` : undefined;
}

/**
 * Başlangıç katkıları (ırk satırı en altta; tabloda olmayan kalem atlanır, yani 0). Kuyruk AS1a: alt soy satırı varsa
 * ırk satırının YERİNE geçer (mutlak değer; kaynak yine `irk`, kimlik `<ırk>/<alt soy>`); yoksa eski ırk değeri.
 * `esit` (eski kayıttan taşınan karakter): satırın Düzen'i dört, İyilik'i sekiz eksene eşit yazılır ve eski ölçekte yuvarlanır; başlangıcı
 * tek puan oynamaz.
 */
export function startContributions(sheet: { classId: string; backgroundId?: string; subclassId?: string; raceId: string; lineageId?: string; celestialAwakening?: string; level?: number }, irk = true, carpan: number = KATKI_CARPANI, esit = false): Contribution[] {
  const out: Contribution[] = [];
  const k = (n: number) => Math.round(n * carpan) + 0, eski = (n: number) => Math.round((n / 2) * carpan) * 2 + 0;
  const push = (kaynak: Contribution['kaynak'], id: string, r: Row) => {
    const ax = Object.fromEntries(T.sira.map((e, i) => [e, r.eksenler[i] ?? 0])) as Axes;
    const raw = pointOf(ax);
    const p = pointOf(esit ? equalAxes(eski(raw.duzen), eski(raw.iyilik)) : mapAxes((e) => k(ax[e])));
    out.push({ kaynak, id, ...p, gerekce: r.gerekce, ...(r.gerekceDuzen ? { gerekceDuzen: r.gerekceDuzen } : {}) });
  };
  const add = (kaynak: Contribution['kaynak'], id: string | undefined) => {
    const r = id ? T[kaynak][id] : undefined;
    if (id && r) push(kaynak, id, r);
  };
  add('sinif', sheet.classId);
  add('gecmis', sheet.backgroundId);
  add('altSinif', sheet.subclassId);
  if (irk) {
    const key = altSoyKey(sheet);
    const alt = key ? T.altSoy[key] : undefined;
    if (key && alt) push('irk', key, alt);
    else add('irk', sheet.raceId);
  }
  return out;
}
/** Katkı toplamı: her eksen ayrı ±100'e kırpılır (başka eksene taşmaz), Düzen ve İyilik kırpılmış eksenlerin ortalaması. */
export function startValue(list: Contribution[]): Required<Point> {
  const n = cfg.baslangicKirp;
  return pointOf(mapAxes((k) => clamp(list.reduce((s, c) => s + axesOf(c)[k], 0), n)));
}

/**
 * Kabul etmeme seçenekleri: orta nokta, satırın orta çizgisi (Düzen 0, İyilik aynı), sütunun orta çizgisi (sekiz eksen 0,
 * Düzen aynı). Kutu zaten orta çizgideyse o seçenek gizlenir; Gerçek Tarafsız çıkarsa hiçbiri (kabul etmeme yok).
 */
export function rejectOptions(v: { duzen: number; iyilik: number }): Array<Exclude<StartKind, 'otomatik' | 'gm'>> {
  const d = bucketOf(v.duzen), g = bucketOf(v.iyilik);
  if (d === 'neu' && g === 'neu') return [];
  return ['orta', ...(d !== 'neu' ? ['satir-orta' as const] : []), ...(g !== 'neu' ? ['sutun-orta' as const] : [])];
}
export function applyStartKind(kind: StartKind, v: Point): Required<Point> {
  const x = axesOf(v), sifir = (d: boolean, g: boolean) => pointOf(mapAxes((k) => ((isDuzen(k) ? d : g) ? 0 : x[k])));
  switch (kind) {
    case 'orta': return sifir(true, true);
    case 'satir-orta': return sifir(true, false);
    case 'sutun-orta': return sifir(false, true);
    default: return pointOf(x);
  }
}

/**
 * Değer = başlangıç + geri alınmamış günlük kayıtları (eksen başına ±100; arınmada erdem eksenlerinin alt sınırı 0). Düzen
 * ve İyilik kırpılmış eksenlerin ortalaması. Etiket kovaları ve eksen kovaları histerezisle güncellenir.
 */
export function recompute(a: Alignment): Alignment {
  const live = a.gunluk.filter((e) => !e.geriAlindi), base = axesOf(a.baslangic);
  const p = pointOf(mapAxes((k) => clamp(base[k] + live.reduce((s, e) => s + axesOf(e)[k], 0), cfg.eksen, a.arinma && !isDuzen(k) ? 0 : undefined)));
  return { ...a, ...p, kova: kovaOf({ ...p, kova: kovaOf(a) }),
    eksenKova: mapAxes((k) => axisBucketOf(p.eksenler[k], a.eksenKova?.[k])) };
}
/** Kuyruk AL2: etiket değiştiyse (kova farkı) etiket geçmişine bir satır ekler; değişmediyse aynen. Histerezis `recompute`'taki kovayla korunur; yalnız eşik değişimi satır yazmaz. */
export function withLabelHistory(prev: Alignment, next: Alignment, neden: string, zaman: string): Alignment {
  const a = kovaOf(prev), b = kovaOf(next);
  if (a.duzen === b.duzen && a.iyilik === b.iyilik) return next;
  return { ...next, etiketGecmisi: [...(next.etiketGecmisi ?? []), { zaman, duzen: b.duzen, iyilik: b.iyilik, neden, eski: a }] };
}

/** Kuyruk AL2: kısa yol haritası ("Lawful Good → Neutral Good → …"): başlangıç etiketi + geçmiş. */
export function labelPath(a: Alignment, lang: 'tr' | 'en'): string[] {
  const h = a.etiketGecmisi ?? [];
  if (!h.length) return [];
  const first = h[0] as NonNullable<Alignment['etiketGecmisi']>[number];
  const start = alignmentLabel(first.eski.duzen, first.eski.iyilik, lang);
  return [start, ...h.map((x) => alignmentLabel(x.duzen, x.iyilik, lang))];
}

/** Yeni hizalanma (oluşturucu son adımı). */
export function newAlignment(computed: Point, kind: StartKind, carpan: number = KATKI_CARPANI): Alignment {
  const start = applyStartKind(kind, computed);
  return recompute({ duzen: 0, iyilik: 0, baslangic: start, baslangicTuru: kind, katkiCarpani: carpan, gunluk: [] });
}
/** SD12: karenin merkez değeri (`kareMerkezi`: Düzenli/İyi +25, Tarafsız 0, Kaotik/Kötü −25; eksenler eşit; yalnız yeni seçimde okunur). */
export function squareCenter(d: Bucket, g: Bucket): Required<Point> {
  const m = cfg.kareMerkezi;
  const v = (b: Bucket) => (b === 'pos' ? m : b === 'neg' ? -m : 0);
  return pointOf(equalAxes(v(d), v(g)));
}
/** SD12: oyuncunun seçtiği kareden başlangıç ('kare' türü); kare önerilenle aynıysa çağıran 'otomatik' kullanır. */
export function newAlignmentAt(d: Bucket, g: Bucket, carpan: number = KATKI_CARPANI): Alignment {
  return recompute({ duzen: 0, iyilik: 0, baslangic: squareCenter(d, g), baslangicTuru: 'kare', katkiCarpani: carpan, gunluk: [] });
}
export const squareOf = (v: { duzen: number; iyilik: number }): { d: Bucket; g: Bucket } => ({ d: bucketOf(v.duzen), g: bucketOf(v.iyilik) });
/** Kayıttaki hizalanma: alan yoksa 0/0 ve boş günlük; eski ölçekteyse taşınmış hâli. */
export const alignmentOf = (a: Alignment | undefined): Alignment => (a ? migrateAlignment(a) : undefined) ?? recompute({ duzen: 0, iyilik: 0, baslangic: { duzen: 0, iyilik: 0 }, baslangicTuru: 'orta', gunluk: [] });
export const labelOf = (a0: Alignment, lang: 'tr' | 'en'): string => { const k = kovaOf(migrateAlignment(a0)); return alignmentLabel(k.duzen, k.iyilik, lang); };

/** Kuyruk K52: savrulma çarpanı (yarım yukarı, işaret korunur; ×1'de aynen). Yuvarlama `adim` katlarına: ±50 ölçeğindeki sonuçların tam iki katı. */
const scaled = (x: number, k: number, r: (n: number) => number): number => (k === 1 || !x || !k ? (k ? x : 0) : Math.sign(x) * r((Math.abs(x) / cfg.adim) * k) * cfg.adim);
const swing = (x: number, k: number): number => scaled(x, k, Math.round);

let seq = 0;
export const entryId = (zaman: string) => `h${Date.parse(zaman) || 0}-${(seq++).toString(36)}`;

const REPEAT: number[] = (cfg as { tekrar?: { carpanlar?: number[] } }).tekrar?.carpanlar ?? [1];

/** Kuyruk AL2: aynı hazır olay türü pencerede (son uzun dinlenme ya da dönüm noktasından beri) kaçıncı kez; geri alınanlar sayılmaz. */
export function repeatIndex(a: Alignment, olayId: string): number {
  const from = a.pencereBas ?? a.gunluk.length;
  return a.gunluk.filter((e, i) => i >= from && !e.geriAlindi && e.tur === 'olay' && e.olay === olayId).length;
}
/** Kuyruk AL2: bu olay şimdi uygulanırsa tekrar çarpanı (1, 0,5, 0,25, 0). */
export const repeatFactor = (a: Alignment, olayId: string): number => REPEAT[Math.min(repeatIndex(a, olayId), REPEAT.length - 1)] ?? 1;

/** Hazır olay (Kuyruk AL2 tekrar azalımı: pencerede aynı olay 1. tam, 2. yarı, 3. çeyrek, 4+ etkisiz; çarpanlar `hizalanma.json`; yalnız hazır düğmeler). */
export function addEvent(a: Alignment, olayId: string, kim: string, zaman: string, oturum?: string, gerekce = '', carpan = 1): Alignment {
  const ev = ALIGN_EVENTS.find((e) => e.id === olayId);
  if (!ev) return a;
  const k = repeatFactor(a, olayId);
  const base = a.pencereBas === undefined ? { ...a, pencereBas: a.gunluk.length } : a;
  const scale = (x: number) => swing(scaled(x, k, Math.ceil), carpan);
  const p = pointOf(spreadAxes(scale(ev.duzen), scale(ev.iyilik), eventWeights(olayId)));
  const next = recompute({ ...base, gunluk: [...base.gunluk, { id: entryId(zaman), tur: 'olay', kim, olay: olayId, ...p,
    gerekce: gerekce || ev.ad.tr, zaman, ...(oturum ? { oturum } : {}), ...(k < 1 ? { azalim: k } : {}), ...(k === 0.5 ? { yarim: true } : {}), ...(carpan !== 1 ? { carpan } : {}) }] });
  return withLabelHistory(a, next, gerekce || ev.ad.tr, zaman);
}
/** Serbest giriş (eksen + miktar −20…+20 + gerekçe): tek eksen ya da `duzen` / `iyilik` (grubun bütün eksenlerine aynı miktar). */
export function addFree(a: Alignment, eksen: Axis, miktar: number, gerekce: string, kim: string, zaman: string, oturum?: string, carpan = 1): Alignment {
  const m = swing(clamp(miktar, cfg.serbestEnCok), carpan);
  if (!m) return a;
  const p = pointOf(mapAxes((k) => (eksen === k || eksen === (isDuzen(k) ? 'duzen' : 'iyilik') ? m : 0)));
  const next = recompute({ ...a, gunluk: [...a.gunluk, { id: entryId(zaman), tur: 'serbest', kim, ...p, gerekce, zaman,
    ...(eksen === 'duzen' || eksen === 'iyilik' ? {} : { eksen }),
    ...(oturum ? { oturum } : {}), ...(carpan !== 1 ? { carpan } : {}) }] });
  return withLabelHistory(a, next, gerekce, zaman);
}
/** Geri al / geri getir. */
export const toggleUndo = (a: Alignment, id: string): Alignment => {
  const e0 = a.gunluk.find((e) => e.id === id);
  const next = recompute({ ...a, gunluk: a.gunluk.map((e) => (e.id === id ? { ...e, geriAlindi: !e.geriAlindi } : e)) });
  return withLabelHistory(a, next, `${e0?.gerekce ?? ''} (${e0?.geriAlindi ? 'geri getirildi' : 'geri alındı'})`, e0?.zaman ?? '');
};

/** Kuyruk AL2: değerleri `to` yapacak başlangıç (günlükteki geri alınmamış toplam çıkarılır; ±200'e kırpılır). */
function anchorFor(a: Alignment, to: Point): Required<Point> {
  const live = a.gunluk.filter((e) => !e.geriAlindi), n = cfg.eksen, x = axesOf(to);
  return pointOf(mapAxes((k) => clamp(clamp(x[k], n) - live.reduce((s, e) => s + axesOf(e)[k], 0), 2 * n)));
}
/** Günlükte son dönüm noktası/düzeltme/arınmanın dizini (öncesindeki kayıtlar geri alınamaz; yoksa −1). */
export const lastAnchorIndex = (a: Alignment): number => a.gunluk.reduce((n, e, i) => (e.tur === 'donum' || e.tur === 'duzelt' || e.tur === 'arinma' ? i : n), -1);

/**
 * Kuyruk AL2 Dönüm noktası: Game Master on iki ekseni yeni değerlere çeker (başlık + gerekçe zorunlu). Günlükte öne çıkan ◆ satırı
 * (eski → yeni etiket ve değerler), etiket değiştiyse etiket geçmişine girer (histerezis korunur), tekrar sayaçları sıfırlanır,
 * isteğe bağlı "kartta gizli".
 */
export function turningPoint(a: Alignment, to: Point, baslik: string, gerekce: string, kim: string, zaman: string, gizli?: boolean): Alignment {
  const eski = { ...pointOf(axesOf(a)), kova: kovaOf(a) };
  const moved = recompute({ ...a, baslangic: anchorFor(a, to) });
  const yeni = { ...pointOf(axesOf(moved)), kova: moved.kova as { duzen: Bucket; iyilik: Bucket } };
  const entry: AlignmentEntry = { id: entryId(zaman), tur: 'donum', kim, duzen: 0, iyilik: 0, gerekce: `${baslik}: ${gerekce}`, zaman, donum: { eski, yeni, baslik } };
  const next = { ...moved, gunluk: [...moved.gunluk, entry], pencereBas: moved.gunluk.length + 1, ...(gizli !== undefined ? { gizli } : {}) };
  return withLabelHistory(a, next, `${baslik}: ${gerekce}`, zaman);
}
/** Kuyruk AL2 Düzelt: yanlış girişi gerekçesiz düzeltir; günlüğe "düzeltildi", etiket geçmişine ve sayaçlara dokunmaz. */
export function correctValue(a: Alignment, to: Point, kim: string, zaman: string): Alignment {
  const moved = recompute({ ...a, baslangic: anchorFor(a, to) });
  return { ...moved, gunluk: [...moved.gunluk, { id: entryId(zaman), tur: 'duzelt', kim, duzen: 0, iyilik: 0, gerekce: `${a.duzen}/${a.iyilik} → ${moved.duzen}/${moved.iyilik}`, zaman }] };
}

/**
 * Hex'in arınması (DECISIONS.md HIZALANMA-8EKSEN): açılınca sekiz erdem ekseninin negatif yarısı kilitlenir (negatif eksen 0'a gelir,
 * sonraki kayıtlar 0'ın altına indiremez); Düzen eksenleri etkilenmez. Kapatmak değerleri değiştirmez, yalnız kilidi kaldırır.
 */
export function setPurified(a: Alignment, on: boolean, kim: string, zaman: string, gerekce = ''): Alignment {
  if (!!a.arinma === on) return a;
  const { arinma: _k, ...rest } = a;
  const open: Alignment = on ? { ...rest, arinma: true } : rest;
  const now = pointOf(mapAxes((k) => (on && !isDuzen(k) ? Math.max(0, axesOf(a)[k]) : axesOf(a)[k])));
  const moved = recompute({ ...open, baslangic: anchorFor(a, now) });
  return withLabelHistory(a, { ...moved, gunluk: [...moved.gunluk, { id: entryId(zaman), tur: 'arinma', kim, duzen: 0, iyilik: 0, arinma: on, gerekce, zaman }] }, gerekce, zaman);
}

/** Game Master başlangıcı yeniden belirler (yeni başlangıç değeri; günlüğe yazılır, değişim kaydı sıfır). */
export function gmRedetermine(a: Alignment, to: Point, kim: string, zaman: string, gerekce: string): Alignment {
  const start = pointOf(mapAxes((k) => clamp(axesOf(to)[k], cfg.eksen)));
  return recompute({ ...a, baslangic: start, baslangicTuru: 'gm',
    gunluk: [...a.gunluk, { id: entryId(zaman), tur: 'yeniden', kim, duzen: 0, iyilik: 0, gerekce: `${gerekce} (${a.baslangic.duzen}/${a.baslangic.iyilik} → ${start.duzen}/${start.iyilik})`, zaman }] });
}

export const samePoint = (a: Point, b: Point): boolean => EKSENLER.every((k) => axesOf(a)[k] === axesOf(b)[k]);
/**
 * Alt sınıf seçilince/değişince: başlangıç "otomatik" kabul edildiyse yeni toplama güncellenir (bildirim döner);
 * orta nokta/çizgi seçildiyse değişmez, yalnızca öneri döner.
 */
export function onSubclassChange(a: Alignment, computed: Point, kim: string, zaman: string): { alignment: Alignment; changed: boolean; suggested: Point } {
  if (a.baslangicTuru !== 'otomatik' || samePoint(a.baslangic, computed)) {
    return { alignment: a, changed: false, suggested: computed };
  }
  const next = recompute({ ...a, baslangic: pointOf(axesOf(computed)),
    gunluk: [...a.gunluk, { id: entryId(zaman), tur: 'altSinif', kim, duzen: 0, iyilik: 0, gerekce: `${a.baslangic.duzen}/${a.baslangic.iyilik} → ${computed.duzen}/${computed.iyilik}`, zaman }] });
  return { alignment: next, changed: true, suggested: computed };
}
