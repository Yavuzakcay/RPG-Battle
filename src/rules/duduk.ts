/**
 * Görev YOLDAS-DUDUK: yoldaş düdüklerinin karakterdeki kaydı (saf, yaprak: canavar ve eşya verisi okumaz).
 * - Düdük bir eşyadır; taşıyan (`itemNames` ya da `canta`) onun sahibidir. Hayvan ve füzyon düdüğünde kayıt tutulmaz: yoldaş her savaşa
 *   dinlenmiş gelir. Özel düdüğün (taş ejderha, ejder, tek yaratık) canı, hakları ve düşmüşlüğü `dudukDurum`da, düdük başına tek kayıttır:
 *   başka evre ya da renk çağrılınca yara oranıyla geçer.
 * - `sikYoldas`: sık çağrılan hayvanlar (ad verilebilir). `yoldasIzni`: Game Master'ın verdiği yaratıklar; yalnız Game Master'lı oyunda
 *   aranır, oyuncunun cihazından yazılamaz (`dudukKilidi`). `evreMuaf`: eski kayıttan gelen, seviye şartı aranmayan yaratıklar.
 * Sınırlar `data/duduk.json`; kim neyi çağırır `dudukKural.ts`.
 */
import data from '../../data/duduk.json';
import type { CharacterSheet } from './stats';

export interface DudukVerisi { ad: string; tur: 'genel' | 'tas' | 'ejder' | 'tek'; crEnCok?: string; hat?: string; renkler?: string[]; canavar?: string }
export const DUDUKLER = data.dudukler as Record<string, DudukVerisi>;
export const DUDUK_IDS = Object.keys(DUDUKLER);
/** Kaydı tutulan (canı savaşlar arasında kalan) düdük mü. */
export const ozelDuduk = (id: string): boolean => !!DUDUKLER[id] && DUDUKLER[id]!.tur !== 'genel';

/** Özel düdüğün yaratığının savaşlar arasındaki hâli (dinlenmişse kayıt yok). */
export interface DudukDurumu {
  /** Son çağrılan yaratık. */
  canavar: string;
  /** Kalan can ve o yaratığın can sınırı (yoksa tam). */
  hp?: number;
  tam?: number;
  bitkinlik?: number;
  /** Azalan günlük hakların kalanı (yaratığa özgü). */
  kaynak?: Record<string, number>;
  /** 0 HP'ye düştü: uzun dinlenmeye kadar çağrılamaz. */
  dustu?: true;
}
export interface SikYoldas { canavar: string; ad?: string }
export interface YoldasIzni {
  /** Düdüğünün yettiği bütün hayvanlar ve füzyonlar. */
  hepsi?: true;
  canavarlar?: string[];
  /** Taş ejderha hatları. */
  hatlar?: string[];
  /** Ejder renkleri. */
  renkler?: string[];
}
/** Karakter kaydının düdük alanları. */
export interface DudukAlanlari { dudukDurum?: Record<string, DudukDurumu>; sikYoldas?: SikYoldas[]; yoldasIzni?: YoldasIzni; evreMuaf?: string[] }

export const YOLDAS_AD = 40;
export const SIK_MAX = 60;
const temizAd = (ad: string | undefined): string => (ad ?? '').trim().slice(0, YOLDAS_AD);
/** Boş alanı kayıttan siler (düdüksüz karakterin kaydı eskisiyle aynı kalır). */
function yaz<T extends DudukAlanlari>(c: T, d: DudukAlanlari): T {
  const out = { ...c, ...d } as T & Record<string, unknown>;
  for (const k of ['dudukDurum', 'sikYoldas', 'yoldasIzni', 'evreMuaf'] as const) {
    const v = out[k];
    if (v === undefined || (Array.isArray(v) ? !v.length : !Object.keys(v as object).length)) delete out[k];
  }
  return out;
}

// ---------------------------------------------------------------- taşınan düdükler

type Tasiyan = Pick<CharacterSheet, 'itemNames'> & Partial<Pick<CharacterSheet, 'canta'>>;
/** Karakterin taşıdığı düdükler (çantadaki de; düdük kuşanılmaz). Sıra `data/duduk.json`. */
export const tasidigiDudukler = (s: Tasiyan): string[] => DUDUK_IDS.filter((id) => { const ad = DUDUKLER[id]!.ad; return s.itemNames.includes(ad) || !!s.canta?.includes(ad); });
export const dudukVer = <S extends Tasiyan>(s: S, id: string): S => (!DUDUKLER[id] || tasidigiDudukler(s).includes(id) ? s : { ...s, itemNames: [...s.itemNames, DUDUKLER[id]!.ad] });
export const dudukAl = <S extends Tasiyan>(s: S, id: string): S => {
  const ad = DUDUKLER[id]?.ad;
  return !tasidigiDudukler(s).includes(id) ? s : { ...s, itemNames: s.itemNames.filter((n) => n !== ad), ...(s.canta ? { canta: s.canta.filter((n) => n !== ad) } : {}) };
};

// ---------------------------------------------------------------- savaş ve dinlenme

export const dudukDurumu = (c: DudukAlanlari, id: string): DudukDurumu | undefined => c.dudukDurum?.[id];
/** Savaş sonu hâli (`null`: dinlenmiş, kayıt silinir). */
export function dudukDurumYaz<T extends DudukAlanlari>(c: T, id: string, d: DudukDurumu | null): T {
  const { [id]: _eski, ...kalan } = c.dudukDurum ?? {};
  return yaz(c, { dudukDurum: d ? { ...kalan, [id]: d } : kalan });
}
/** Yaratığın savaşa giriş canı: aynı yaratıkta kayıtlı can, başka evre ya da renkte aynı yara oranı (en az 1). */
export function girisCani(d: DudukDurumu | undefined, canavar: string, maxHp: number): number {
  if (d?.hp === undefined) return maxHp;
  const hp = d.canavar === canavar || !d.tam ? d.hp : Math.round((maxHp * d.hp) / d.tam);
  return Math.max(1, Math.min(maxHp, hp));
}
/**
 * Dinlenme. Uzun: can ve haklar dolar, düşen yeniden çağrılabilir, Exhaustion 1 azalır. Kısa: can vermez. `ek`: Delta hattının ek
 * Exhaustion azalması.
 */
export function dudukDinlen<T extends DudukAlanlari>(c: T, tur: 'kisa' | 'uzun', ek = 0): T {
  if (!c.dudukDurum) return c;
  const out: Record<string, DudukDurumu> = {};
  for (const [id, d] of Object.entries(c.dudukDurum)) {
    const b = Math.max(0, (d.bitkinlik ?? 0) - (tur === 'uzun' ? 1 : 0) - ek);
    const { bitkinlik: _b, ...r } = tur === 'uzun' ? { canavar: d.canavar } as DudukDurumu : d;
    if (tur === 'uzun' && !b) continue;
    out[id] = { ...r, ...(b ? { bitkinlik: b } : {}) };
  }
  return yaz(c, { dudukDurum: out });
}
/** Dinlenmesi gereken düdük yaratığı var mı. */
export const dudukYorgun = (c: DudukAlanlari): boolean => !!c.dudukDurum && Object.keys(c.dudukDurum).length > 0;

// ---------------------------------------------------------------- sık çağrılanlar

export const sikEkle = <T extends DudukAlanlari>(c: T, canavar: string, ad?: string): T => {
  const l = c.sikYoldas ?? [], a = temizAd(ad);
  return l.length >= SIK_MAX || l.some((x) => x.canavar === canavar && (x.ad ?? '') === a) ? c : yaz(c, { sikYoldas: [...l, { canavar, ...(a ? { ad: a } : {}) }] });
};
export const sikCikar = <T extends DudukAlanlari>(c: T, i: number): T => yaz(c, { sikYoldas: (c.sikYoldas ?? []).filter((_x, k) => k !== i) });
export const sikAdla = <T extends DudukAlanlari>(c: T, i: number, ad: string): T =>
  yaz(c, { sikYoldas: (c.sikYoldas ?? []).map((x, k) => (k === i ? { canavar: x.canavar, ...(temizAd(ad) ? { ad: temizAd(ad) } : {}) } : x)) });

// ---------------------------------------------------------------- Game Master izni

export type IzinTuru = 'canavarlar' | 'hatlar' | 'renkler';
export const izinYaz = <T extends DudukAlanlari>(c: T, izin: YoldasIzni | undefined): T => yaz(c, { yoldasIzni: izinNormal(izin) });
/** Tek izin ver ya da geri al. */
export function izinDegistir(izin: YoldasIzni | undefined, tur: IzinTuru, id: string, ver: boolean): YoldasIzni {
  const l = (izin?.[tur] ?? []).filter((x) => x !== id);
  return izinNormal({ ...izin, [tur]: ver ? [...l, id] : l }) ?? {};
}
export const izinHepsi = (izin: YoldasIzni | undefined, ver: boolean): YoldasIzni => { const { hepsi: _h, ...r } = izin ?? {}; return ver ? { ...r, hepsi: true } : r; };
export const izinBos = (izin: YoldasIzni | undefined): boolean => !izin || (!izin.hepsi && !izin.canavarlar?.length && !izin.hatlar?.length && !izin.renkler?.length);

// ---------------------------------------------------------------- oda

/**
 * Oda kilidi: odadaki karakterin izinlerini, seviye muafiyetini ve düdüklerini yalnız Game Master değiştirir. Oyuncunun kâğıdından odada
 * olmayan düdük geçmez; sık çağrılanlar ve yaratığın hâli (dinlenme, savaş) geçer.
 */
export function dudukKilidi<T extends DudukAlanlari & { sheet: CharacterSheet }>(odadaki: DudukAlanlari & { sheet: CharacterSheet }, gelen: T): T {
  const var0 = tasidigiDudukler(odadaki.sheet);
  const sheet = tasidigiDudukler(gelen.sheet).filter((id) => !var0.includes(id)).reduce((s, id) => dudukAl(s, id), gelen.sheet);
  return yaz({ ...gelen, sheet }, { yoldasIzni: odadaki.yoldasIzni, evreMuaf: odadaki.evreMuaf });
}
/** Oda defterinde karakterin son izni ve düdükleri (yeniden katılınca geri yazılır). `dudukler` yoksa eski defter: karakterinki kalır. */
export interface DudukDefteri { yoldasIzni?: YoldasIzni; dudukler?: string[] }
export const dudukDefteri = (c: DudukAlanlari & { sheet: CharacterSheet }): DudukDefteri => ({ ...(c.yoldasIzni ? { yoldasIzni: c.yoldasIzni } : {}), dudukler: tasidigiDudukler(c.sheet) });
/** Odaya katılan karakter: izin yalnız odanın defterinden (yoksa hiç), düdükler odadaki son hâliyle. */
export function dudukGirisi<T extends DudukAlanlari & { sheet: CharacterSheet }>(gelen: T, defter: DudukDefteri | undefined): T {
  const d = defter?.dudukler, eldeki = tasidigiDudukler(gelen.sheet);
  const sheet = d ? DUDUK_IDS.reduce((s, id) => (d.includes(id) === eldeki.includes(id) ? s : d.includes(id) ? dudukVer(s, id) : dudukAl(s, id)), gelen.sheet) : gelen.sheet;
  return izinYaz(sheet === gelen.sheet ? gelen : { ...gelen, sheet }, defter?.yoldasIzni);
}
/** Eski yoldaş listesinin izni: hepsini Game Master vermiş sayılır. */
export const eskiIzin = (l: readonly { canavar: string }[]): YoldasIzni | undefined => (l.length ? { canavarlar: [...new Set(l.map((y) => y.canavar))] } : undefined);

// ---------------------------------------------------------------- kayıt doğrulama

const nesne = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const sayi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const metinler = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && !!x))] : []);
/** Kayıttan ya da mesajdan okunan izin (boşsa undefined). */
export function izinNormal(v: unknown): YoldasIzni | undefined {
  if (!nesne(v)) return undefined;
  const out: YoldasIzni = { ...(v.hepsi === true ? { hepsi: true as const } : {}) };
  for (const k of ['canavarlar', 'hatlar', 'renkler'] as const) { const l = metinler(v[k]); if (l.length) out[k] = l; }
  return izinBos(out) ? undefined : out;
}
/** Karakter kaydındaki düdük alanlarını doğrular (alan yoksa aynı nesne; bozuk satır atlanır). */
export function dudukNormal<T extends DudukAlanlari>(c: T): T {
  if (c.dudukDurum === undefined && c.sikYoldas === undefined && c.yoldasIzni === undefined && c.evreMuaf === undefined) return c;
  const durum: Record<string, DudukDurumu> = {};
  for (const [id, x] of Object.entries(nesne(c.dudukDurum) ? c.dudukDurum : {}) as Array<[string, unknown]>) {
    if (!ozelDuduk(id) || !nesne(x) || typeof x.canavar !== 'string' || !x.canavar) continue;
    const kaynak = nesne(x.kaynak) ? Object.fromEntries(Object.entries(x.kaynak).filter((e): e is [string, number] => sayi(e[1]))) : {};
    durum[id] = { canavar: x.canavar, ...(sayi(x.hp) ? { hp: Math.floor(x.hp) } : {}), ...(sayi(x.tam) && x.tam > 0 ? { tam: Math.floor(x.tam) } : {}),
      ...(sayi(x.bitkinlik) && x.bitkinlik >= 1 ? { bitkinlik: Math.min(5, Math.floor(x.bitkinlik)) } : {}), ...(Object.keys(kaynak).length ? { kaynak } : {}), ...(x.dustu === true ? { dustu: true as const } : {}) };
  }
  const sik = (Array.isArray(c.sikYoldas) ? c.sikYoldas as unknown[] : []).flatMap((x): SikYoldas[] => {
    if (!nesne(x) || typeof x.canavar !== 'string' || !x.canavar) return [];
    const ad = typeof x.ad === 'string' ? temizAd(x.ad) : '';
    return [{ canavar: x.canavar, ...(ad ? { ad } : {}) }];
  }).slice(0, SIK_MAX);
  return yaz(c, { dudukDurum: durum, sikYoldas: sik, yoldasIzni: izinNormal(c.yoldasIzni), evreMuaf: metinler(c.evreMuaf) });
}
