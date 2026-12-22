/**
 * Kuyruk K51, HIZALANMA-8EKSEN: hizalanma (ev kuralı `hizalanma`; savaş hesabına girmez, kural sürümüne dokunmaz).
 * Düzen (+ Düzenli / − Kaotik) ve sekiz erdem/günah ekseni, hepsi −100…+100 (+ erdem, − günah). İyilik/Kötülük ayrı tutulmaz:
 * sekiz eksenin ORTALAMASIDIR (`iyilik` kayıtta türetilmiş değer). Değer = başlangıç + günlükteki geri alınmamış kayıtların
 * toplamı, HER EKSEN ayrı ±100'e kırpılır (taşan kısım başka eksene yayılmaz), ortalama kırpılmış eksenlerden alınır. Etiket 9
 * kutu, Düzen ve İyilik'e bakar (eşik ±34, 4 puan histerezis). Başlangıç sınıf, geçmiş, alt sınıf ve (anahtar açıksa) ırk
 * katkılarının toplamı. Veriler `data/hizalanma*.json`. Eski ±50 kayıt `alignmentMigrate.ts` ile taşınır. Saf.
 */
import cfg from '../../data/hizalanma.json';
import table from '../../data/hizalanma-8eksen.json';
import events from '../../data/hizalanma-olaylari.json';
import spread from '../../data/hizalanma-eylem-eksen.json';
import { races } from '../data';
import { CELESTIAL } from './celestialData';
import { evenAxes, migrateAlignment } from './alignmentMigrate';

/** Sekiz eksen, erdem ucunun kimliğiyle (karşıtları sırasıyla kibir, açgözlülük, haset, öfke, tembellik, oburluk, şehvet, korkaklık). */
export type Virtue = 'tevazu' | 'comertlik' | 'sevgi' | 'merhamet' | 'gayret' | 'itidal' | 'iffet' | 'cesaret';
export type AxisValues = Record<Virtue, number>;
/** Hizalanma değeri; `eksenler` yoksa sekiz eksenin hepsi `iyilik` sayılır. */
export interface AlignValue { duzen: number; iyilik: number; eksenler?: AxisValues }
export type FullValue = Required<AlignValue>;
export interface LabelValue extends AlignValue { kova: { duzen: Bucket; iyilik: Bucket } }
export type Axis = 'duzen' | 'iyilik';
/** Etiketi değiştiren bütün eksenler (Moral "yeni yol": Düzen + sekiz). */
export type AnyAxis = 'duzen' | Virtue;
export const VIRTUES = cfg.eksenSirasi as Virtue[];
export type Bucket = 'pos' | 'neu' | 'neg';
export type StartKind = 'otomatik' | 'orta' | 'satir-orta' | 'sutun-orta' | 'gm' | 'kare';
export interface AlignmentEntry {
  id: string;
  /** olay: hazır düğme; serbest: Game Master serbest girişi; yeniden: Game Master başlangıcı yeniden belirledi; altSinif: alt sınıf değişince güncelleme. */
  tur: 'olay' | 'serbest' | 'yeniden' | 'altSinif' | 'donum' | 'duzelt' | 'arinma';
  kim: string;
  olay?: string;
  duzen: number;
  /** Ortalamadaki değişim (sekiz eksendeki toplam / 8). */
  iyilik: number;
  /** Eksen başına değişim; yoksa hepsi `iyilik` kadar. */
  eksenler?: AxisValues;
  gerekce: string;
  zaman: string;
  oturum?: string;
  geriAlindi?: boolean;
  /** Azalan getiri uygulandı (eski kayıtlarda aynı olay art arda 3. kez ve sonrası; yarı etki). */
  yarim?: boolean;
  /** Kuyruk AL2: tekrar azalımı çarpanı (pencerede aynı olay 2. = 0,5, 3. = 0,25, 4+ = 0); yoksa 1. */
  azalim?: number;
  /** Kuyruk AL2: dönüm noktası kaydı (başlık gerekçededir; eski ve yeni değer ve etiket kovaları). */
  donum?: { eski: LabelValue; yeni: LabelValue; baslik: string };
  /** Kuyruk K52: savrulma çarpanı (Moral ≤ 1/3 iken ×1.5); yoksa 1. */
  carpan?: number;
  /** Kuyruk K52: bu kayıttan doğan Moral değişimi (vicdan çatışması / iç huzur / yeni yol). Geri alma Moral'e dokunmaz. */
  moral?: { delta: number; nedenler: MoralReasonA[]; /** Yeni yol ödülü karakterin toplam tavanına takıldı (`yeniYolTavan`). */ tavan?: true };
}
/** Kuyruk K52: hizalanma kaynaklı Moral nedenleri. */
export type MoralReasonA = 'vicdan' | 'huzur' | 'yeniYol';
/** Kuyruk K52: Moral bağının sayaçları (günlük kayıp, uzun dinlenme başına huzur, eksen başına yeni yol). */
export interface ConscienceBook { gun?: string; kayip?: number; huzurAlindi?: true; yeniYol?: Partial<Record<Axis | Virtue, true>>; /** Verilen yeni yol ödüllerinin toplamı (yoksa 0). */ yeniYolToplam?: number }
export interface Alignment {
  duzen: number;
  /** Türetilmiş: sekiz eksenin ortalaması (tam sayıya yuvarlanır). */
  iyilik: number;
  /** Sekiz eksen (±100). Yoksa kayıt eski ±50 ölçeğindedir (`migrateAlignment`). */
  eksenler?: AxisValues;
  /** Eski ölçekten taşındı: başlangıcı yalnız sınıf/geçmiş/alt sınıf/ırk gerçekten değişince yeni tabloyla hesaplanır. */
  tasindi?: true;
  /** Arınma: sekiz eksenin negatif yarısı kilitli (hiçbiri 0'ın altına inmez; Düzen etkilenmez). */
  arindi?: true;
  baslangic: AlignValue;
  baslangicTuru: StartKind;
  /** SD12: başlangıç katkılarının hesaplandığı çarpan (yoksa 1: eski karakter, değerlerine dokunulmaz). */
  katkiCarpani?: number;
  gunluk: AlignmentEntry[];
  /** Karakter kartında gizli (Game Master). */
  gizli?: boolean;
  /** Son etiket kovaları (histerezis). */
  kova?: { duzen: Bucket; iyilik: Bucket };
  /** Kuyruk K52: Moral bağı sayaçları (yoksa boş). */
  vicdan?: ConscienceBook;
  /** Kuyruk AL2: tekrar azalımı penceresinin başı (günlük dizini; son uzun dinlenme ya da dönüm noktası). Yoksa ilk olayda şimdiki uzunluk. */
  pencereBas?: number;
  /** Kuyruk AL2: etiket geçmişi (yalnız etiket değişince; kova, neden, zaman). Eski kayıtta yok. */
  etiketGecmisi?: Array<{ zaman: string; duzen: Bucket; iyilik: Bucket; neden: string; /** Değişimden önceki etiket kovaları. */ eski: { duzen: Bucket; iyilik: Bucket } }>;
}
export interface Contribution { kaynak: 'sinif' | 'gecmis' | 'altSinif' | 'irk'; id: string; duzen: number; iyilik: number; eksenler: AxisValues; gerekce: { tr: string; en: string } }

export const ALIGN = cfg;
/** Hazır olaylar: her biri tek `hizalanmaEtki` (Moral bağı bundan türer; ayrı moral etkisi yok). */
export const ALIGN_EVENTS = (events.olaylar as Array<{ id: string; ad: { tr: string; en: string }; hizalanmaEtki: { duzen: number; iyilik: number } }>)
  .map((e) => ({ ...e, duzen: e.hizalanmaEtki.duzen, iyilik: e.hizalanmaEtki.iyilik }));
interface Row { duzen: number; eksenler: number[]; gerekce: { tr: string; en: string } }
const T = table as unknown as Record<'sinif' | 'gecmis' | 'altSinif' | 'irk' | 'altSoy', Record<string, Row>>;

const clamp = (v: number, n: number) => Math.max(-n, Math.min(n, Math.round(v)));
const axesOf = (f: (k: Virtue, i: number) => number): AxisValues => Object.fromEntries(VIRTUES.map((k, i) => [k, f(k, i)])) as AxisValues;
/** Ortalama (İyilik): tam sayı, yarım sıfırdan uzağa (iyi ve kötü simetrik). */
export const averageOf = (e: AxisValues): number => {
  const m = VIRTUES.reduce((s, k) => s + e[k], 0) / VIRTUES.length;
  return Math.sign(m) * Math.round(Math.abs(m)) || 0;
};
const ax = (v: AlignValue): AxisValues => v.eksenler ?? evenAxes(v.iyilik);
const valueOf = (duzen: number, eksenler: AxisValues): FullValue => ({ duzen, iyilik: averageOf(eksenler), eksenler });
/** Eksen kırpması: ±100; arınmışta alt sınır 0. */
const bound = (v: number, arindi?: boolean) => { const n = clamp(v, cfg.eksen); return arindi ? Math.max(0, n) : n; };

/** Eksen kovası (histerezis: içinde olunan kovadan çıkmak için eşiği `histerezis` puanı geçmek gerekir). */
export function bucketOf(v: number, prev?: Bucket): Bucket {
  const e = cfg.esik, h = cfg.histerezis;
  if (prev === 'pos' && v >= e - h) return 'pos';
  if (prev === 'neg' && v <= -(e - h)) return 'neg';
  if (v >= e) return 'pos';
  if (v <= -e) return 'neg';
  return 'neu';
}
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
 */
export function startContributions(sheet: { classId: string; backgroundId?: string; subclassId?: string; raceId: string; lineageId?: string; celestialAwakening?: string; level?: number }, irk = true, carpan: number = KATKI_CARPANI): Contribution[] {
  const out: Contribution[] = [];
  const k = (n: number) => Math.round(n * carpan);
  const push = (kaynak: Contribution['kaynak'], id: string, r: Row) => out.push({ kaynak, id, ...valueOf(k(r.duzen), axesOf((_v, i) => k(r.eksenler[i] ?? 0))), gerekce: r.gerekce });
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
/** Katkı toplamı: her eksen ayrı ±100'e kırpılır (yayma yok), İyilik kırpılmış eksenlerin ortalaması. */
export function startValue(list: Contribution[]): FullValue {
  return valueOf(bound(list.reduce((s, c) => s + c.duzen, 0)), axesOf((v) => bound(list.reduce((s, c) => s + c.eksenler[v], 0))));
}

/**
 * Kabul etmeme seçenekleri: orta nokta, satırın orta çizgisi (Düzen 0, İyilik aynı), sütunun orta çizgisi (İyilik 0,
 * Düzen aynı). Kutu zaten orta çizgideyse o seçenek gizlenir; Gerçek Tarafsız çıkarsa hiçbiri (kabul etmeme yok).
 */
export function rejectOptions(v: { duzen: number; iyilik: number }): Array<Exclude<StartKind, 'otomatik' | 'gm'>> {
  const d = bucketOf(v.duzen), g = bucketOf(v.iyilik);
  if (d === 'neu' && g === 'neu') return [];
  return ['orta', ...(d !== 'neu' ? ['satir-orta' as const] : []), ...(g !== 'neu' ? ['sutun-orta' as const] : [])];
}
export function applyStartKind(kind: StartKind, v: AlignValue): AlignValue {
  switch (kind) {
    case 'orta': return { duzen: 0, iyilik: 0 };
    case 'satir-orta': return { ...v, duzen: 0 };
    case 'sutun-orta': return { duzen: v.duzen, iyilik: 0 };
    default: return { ...v };
  }
}

/** Değer = başlangıç + geri alınmamış günlük kayıtları (her eksen ayrı ±100; arınmışta 0…+100). Kovalar histerezisle güncellenir. */
export function recompute(a: Alignment): Alignment {
  const live = a.gunluk.filter((e) => !e.geriAlindi);
  const start = ax(a.baslangic);
  const { duzen, iyilik, eksenler } = valueOf(clamp(a.baslangic.duzen + live.reduce((s, e) => s + e.duzen, 0), cfg.eksen),
    axesOf((v) => bound(start[v] + live.reduce((s, e) => s + (e.eksenler ? e.eksenler[v] : e.iyilik), 0), a.arindi)));
  return { ...a, duzen, iyilik, eksenler, kova: { duzen: bucketOf(duzen, a.kova?.duzen), iyilik: bucketOf(iyilik, a.kova?.iyilik) } };
}
/** Kuyruk AL2: etiket değiştiyse (kova farkı) etiket geçmişine bir satır ekler; değişmediyse aynen. Histerezis `recompute`'taki kovayla korunur. */
export function withLabelHistory(prev: Alignment, next: Alignment, neden: string, zaman: string): Alignment {
  const a = prev.kova ?? { duzen: bucketOf(prev.duzen), iyilik: bucketOf(prev.iyilik) };
  const b = next.kova ?? { duzen: bucketOf(next.duzen), iyilik: bucketOf(next.iyilik) };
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
export function newAlignment(computed: AlignValue, kind: StartKind, carpan: number = KATKI_CARPANI): Alignment {
  const start = applyStartKind(kind, computed);
  return recompute({ duzen: 0, iyilik: 0, baslangic: start, baslangicTuru: kind, katkiCarpani: carpan, gunluk: [] });
}
/** SD12: karenin merkez değeri (Düzenli/İyi +66, Tarafsız 0, Kaotik/Kötü −66; Gerçek Tarafsız 0/0; İyilik sekiz eksene eşit). */
export function squareCenter(d: Bucket, g: Bucket): { duzen: number; iyilik: number } {
  const m = cfg.kareMerkezi;
  const v = (b: Bucket) => (b === 'pos' ? m : b === 'neg' ? -m : 0);
  return { duzen: v(d), iyilik: v(g) };
}
/** SD12: oyuncunun seçtiği kareden başlangıç ('kare' türü); kare önerilenle aynıysa çağıran 'otomatik' kullanır. */
export function newAlignmentAt(d: Bucket, g: Bucket, carpan: number = KATKI_CARPANI): Alignment {
  return recompute({ duzen: 0, iyilik: 0, baslangic: squareCenter(d, g), baslangicTuru: 'kare', katkiCarpani: carpan, gunluk: [] });
}
export const squareOf = (v: AlignValue): { d: Bucket; g: Bucket } => ({ d: bucketOf(v.duzen), g: bucketOf(v.iyilik) });
/** Kayıttaki hizalanma: alan yoksa 0/0, günlük boş; eski ±50 ölçeğindeyse taşınmış hâli. */
export const alignmentOf = (a: Alignment | undefined): Alignment => (a ? migrateAlignment(a) : recompute({ duzen: 0, iyilik: 0, baslangic: { duzen: 0, iyilik: 0 }, baslangicTuru: 'orta', gunluk: [] }));
/** Sekiz eksenin şimdiki değeri. */
export const axisValues = (a: Alignment): AxisValues => ax(alignmentOf(a));
export const labelOf = (a: Alignment, lang: 'tr' | 'en'): string => alignmentLabel(a.kova?.duzen ?? bucketOf(a.duzen), a.kova?.iyilik ?? bucketOf(a.iyilik), lang);

const STEP = cfg.olayAdimi;
/** Kuyruk K52: savrulma çarpanı (`olayAdimi`na yarım yukarı, işaret korunur; ×1'de aynen). */
const swing = (x: number, k: number): number => (k === 1 || !x ? x : Math.sign(x) * Math.round((Math.abs(x) / STEP) * k) * STEP);

const SPREAD = spread as { taban: number; olaylar: Record<string, Partial<AxisValues>> };
/**
 * Hazır olayın İyilik etkisinin sekiz eksene dağılımı (`data/hizalanma-eylem-eksen.json`; listede yoksa eşit): toplam pay
 * `iyilik × 8`, yani ortalama tam `iyilik` kadar değişir (kırpma yoksa). Artan birimler en büyük kesre, eşitlikte eksen sırasına.
 */
export function spreadGood(iyilik: number, olayId?: string): AxisValues {
  const extra = olayId ? SPREAD.olaylar[olayId] : undefined;
  if (!extra || !iyilik) return evenAxes(iyilik);
  const w = VIRTUES.map((v) => SPREAD.taban + (extra[v] ?? 0));
  const total = Math.abs(iyilik) * VIRTUES.length, sum = w.reduce((s, x) => s + x, 0);
  const raw = w.map((x) => (total * x) / sum), base = raw.map(Math.floor);
  const rest = total - base.reduce((s, x) => s + x, 0);
  const order = raw.map((x, i) => ({ i, f: x - Math.floor(x) })).sort((p, q) => q.f - p.f || p.i - q.i);
  for (let n = 0; n < rest; n++) base[order[n]!.i]!++;
  return axesOf((_v, i) => Math.sign(iyilik) * base[i]!);
}

let seq = 0;
const entryId = (zaman: string) => `h${Date.parse(zaman) || 0}-${(seq++).toString(36)}`;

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
  const scale = (x: number) => swing(k < 1 ? (k === 0 ? 0 : Math.sign(x) * Math.ceil((Math.abs(x) / STEP) * k) * STEP) : x, carpan);
  const iyilik = scale(ev.iyilik);
  const next = recompute({ ...base, gunluk: [...base.gunluk, { id: entryId(zaman), tur: 'olay', kim, olay: olayId, duzen: scale(ev.duzen), iyilik, ...(iyilik ? { eksenler: spreadGood(iyilik, olayId) } : {}),
    gerekce: gerekce || ev.ad.tr, zaman, ...(oturum ? { oturum } : {}), ...(k < 1 ? { azalim: k } : {}), ...(k === 0.5 ? { yarim: true } : {}), ...(carpan !== 1 ? { carpan } : {}) }] });
  return withLabelHistory(a, next, gerekce || ev.ad.tr, zaman);
}
/** Serbest giriş (eksen + miktar −20…+20 + gerekçe): Düzen, İyilik (sekiz eksenin hepsi) ya da tek bir eksen. */
export function addFree(a: Alignment, eksen: Axis | Virtue, miktar: number, gerekce: string, kim: string, zaman: string, oturum?: string, carpan = 1): Alignment {
  const m = swing(clamp(miktar, cfg.serbestEnCok), carpan);
  if (!m) return a;
  const tek = eksen === 'duzen' || eksen === 'iyilik' ? null : axesOf((v) => (v === eksen ? m : 0));
  const next = recompute({ ...a, gunluk: [...a.gunluk, { id: entryId(zaman), tur: 'serbest', kim, duzen: eksen === 'duzen' ? m : 0, iyilik: tek ? m / VIRTUES.length : eksen === 'iyilik' ? m : 0, ...(tek ? { eksenler: tek } : {}), gerekce, zaman,
    ...(oturum ? { oturum } : {}), ...(carpan !== 1 ? { carpan } : {}) }] });
  return withLabelHistory(a, next, gerekce, zaman);
}
/** Geri al / geri getir. */
export const toggleUndo = (a: Alignment, id: string): Alignment => {
  const e0 = a.gunluk.find((e) => e.id === id);
  const next = recompute({ ...a, gunluk: a.gunluk.map((e) => (e.id === id ? { ...e, geriAlindi: !e.geriAlindi } : e)) });
  return withLabelHistory(a, next, `${e0?.gerekce ?? ''} (${e0?.geriAlindi ? 'geri getirildi' : 'geri alındı'})`, e0?.zaman ?? '');
};

/** Kuyruk AL2: değerleri `to` yapacak başlangıç (günlükteki geri alınmamış toplam çıkarılır; eksen aralığının iki katına kırpılır). */
function anchorFor(a: Alignment, to: AlignValue): FullValue {
  const live = a.gunluk.filter((e) => !e.geriAlindi);
  const want = ax(to), n = 2 * cfg.eksen;
  return valueOf(clamp(clamp(to.duzen, cfg.eksen) - live.reduce((s, e) => s + e.duzen, 0), n),
    axesOf((v) => clamp(bound(want[v], a.arindi) - live.reduce((s, e) => s + (e.eksenler ? e.eksenler[v] : e.iyilik), 0), n)));
}
/** Günlükte son dönüm noktası/düzeltmenin dizini (öncesindeki kayıtlar geri alınamaz; yoksa −1). */
export const lastAnchorIndex = (a: Alignment): number => a.gunluk.reduce((n, e, i) => (e.tur === 'donum' || e.tur === 'duzelt' || e.tur === 'arinma' ? i : n), -1);

/**
 * Kuyruk AL2 Dönüm noktası: Game Master Düzen'i ve sekiz ekseni yeni değerlere çeker (başlık + gerekçe zorunlu). Günlükte öne çıkan ◆ satırı
 * (eski → yeni etiket ve değerler), etiket değiştiyse etiket geçmişine girer (histerezis korunur), tekrar sayaçları sıfırlanır,
 * isteğe bağlı "kartta gizli".
 */
export function turningPoint(a: Alignment, to: AlignValue, baslik: string, gerekce: string, kim: string, zaman: string, gizli?: boolean): Alignment {
  const eski: LabelValue = { duzen: a.duzen, iyilik: a.iyilik, eksenler: ax(a), kova: { duzen: a.kova?.duzen ?? bucketOf(a.duzen), iyilik: a.kova?.iyilik ?? bucketOf(a.iyilik) } };
  const moved = recompute({ ...a, baslangic: anchorFor(a, to) });
  const yeni: LabelValue = { duzen: moved.duzen, iyilik: moved.iyilik, eksenler: ax(moved), kova: moved.kova as { duzen: Bucket; iyilik: Bucket } };
  const entry: AlignmentEntry = { id: entryId(zaman), tur: 'donum', kim, duzen: 0, iyilik: 0, gerekce: `${baslik}: ${gerekce}`, zaman, donum: { eski, yeni, baslik } };
  const next = { ...moved, gunluk: [...moved.gunluk, entry], pencereBas: moved.gunluk.length + 1, ...(gizli !== undefined ? { gizli } : {}) };
  return withLabelHistory(a, next, `${baslik}: ${gerekce}`, zaman);
}
/** Kuyruk AL2 Düzelt: yanlış girişi gerekçesiz düzeltir; günlüğe "düzeltildi", etiket geçmişine ve sayaçlara dokunmaz. */
export function correctValue(a: Alignment, to: AlignValue, kim: string, zaman: string): Alignment {
  const moved = recompute({ ...a, baslangic: anchorFor(a, to) });
  return { ...moved, gunluk: [...moved.gunluk, { id: entryId(zaman), tur: 'duzelt', kim, duzen: 0, iyilik: 0, gerekce: `${a.duzen}/${a.iyilik} → ${moved.duzen}/${moved.iyilik}`, zaman }] };
}

/**
 * Arınma (Hex'in zırhından "arınma" finali, `data/katalog-anlatim.json` kararma kayıtları): sekiz eksenin negatif yarısı kilitlenir;
 * negatif eksenler 0'a çıkar ve bir daha 0'ın altına inmez. Düzen etkilenmez. Bağlanma noktası: Serüven'in arınma sahnesi
 * bunu çağırır (sahne ve Kararma sayacı motorda yok, yalnız anlatım). Zaten arınmışsa aynı nesne.
 */
export function purify(a0: Alignment, gerekce: string, kim: string, zaman: string): Alignment {
  const a = alignmentOf(a0);
  if (a.arindi) return a;
  const kilitli: Alignment = { ...a, arindi: true };
  const next = recompute({ ...kilitli, baslangic: anchorFor(kilitli, a),
    gunluk: [...a.gunluk, { id: entryId(zaman), tur: 'arinma', kim, duzen: 0, iyilik: 0, gerekce, zaman }] });
  return withLabelHistory(a, next, gerekce, zaman);
}

/** Game Master başlangıcı yeniden belirler (yeni başlangıç değeri; günlüğe yazılır, değişim kaydı sıfır). */
export function gmRedetermine(a: Alignment, to: AlignValue, kim: string, zaman: string, gerekce: string): Alignment {
  const want = ax(to);
  const start = valueOf(clamp(to.duzen, cfg.eksen), axesOf((v) => bound(want[v], a.arindi)));
  return recompute({ ...a, baslangic: start, baslangicTuru: 'gm',
    gunluk: [...a.gunluk, { id: entryId(zaman), tur: 'yeniden', kim, duzen: 0, iyilik: 0, gerekce: `${gerekce} (${a.baslangic.duzen}/${a.baslangic.iyilik} → ${start.duzen}/${start.iyilik})`, zaman }] });
}

/**
 * Alt sınıf seçilince/değişince: başlangıç "otomatik" kabul edildiyse yeni toplama güncellenir (bildirim döner);
 * orta nokta/çizgi seçildiyse değişmez, yalnızca öneri döner. Eski ölçekten taşınmış kayıtta (`tasindi`) `onceki` (düzenlemeden
 * önceki sayfanın toplamı) yeni toplamla aynıysa dokunulmaz: tablo değişti diye eski karakterin değeri değişmez.
 */
export function onSubclassChange(a: Alignment, computed: AlignValue, kim: string, zaman: string, onceki?: AlignValue): { alignment: Alignment; changed: boolean; suggested: AlignValue } {
  const same = (x: AlignValue, y: AlignValue) => { const p = ax(x), q = ax(y); return x.duzen === y.duzen && VIRTUES.every((v) => p[v] === q[v]); };
  if (a.baslangicTuru !== 'otomatik' || same(a.baslangic, computed) || (a.tasindi && onceki && same(onceki, computed))) {
    return { alignment: a, changed: false, suggested: computed };
  }
  const { tasindi: _t, ...rest } = a;
  const next = recompute({ ...rest, baslangic: { ...computed },
    gunluk: [...a.gunluk, { id: entryId(zaman), tur: 'altSinif', kim, duzen: 0, iyilik: 0, gerekce: `${a.baslangic.duzen}/${a.baslangic.iyilik} → ${computed.duzen}/${computed.iyilik}`, zaman }] });
  return { alignment: next, changed: true, suggested: computed };
}
