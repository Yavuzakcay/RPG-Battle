/**
 * Görev ODA-8f (8f-2; ODA-TASARIM §11.4): kampanya notları ve oturum sonu özeti, saf çekirdek. Notlar kampanyada (Game
 * Master cihazı) durur; oyuncuya yalnız `herkes` notları gider. `gm` notu yalnız Game Master'da; `kendime` notu yazarın
 * cihazından hiç çıkmaz (Game Master'ınki kampanyada, oyuncununki kendi cihazında). Savaşa, olaylara ve kayda girmez;
 * savaş motoru bu modülü içe aktarmaz. React, DOM, i18n yok; saat ve kimlik çağırandan.
 */
import type { ZarKaydi } from './zar';
import { zarIfadesiCoz } from './zar';

export const NOT_BASLIK_AZAMI = 120;
export const NOT_METIN_AZAMI = 10_000;
/** Kampanya başına not sayısı ve bütün notların toplam metni (yerel depo payı: `localStorage` ≈5 MB). */
export const NOT_AZAMI = 200;
export const NOT_TOPLAM_AZAMI = 400_000;
/** Oyuncu başına dakikada en çok not yazma/silme (§11.0 hız kovası). */
export const NOT_DAKIKADA = 10;

export type NotGorunurluk = 'herkes' | 'gm' | 'kendime';
export const NOT_GORUNURLUKLER: readonly NotGorunurluk[] = ['herkes', 'gm', 'kendime'];
export type NotRedNedeni = 'eski_rev' | 'yetki' | 'boyut' | 'hiz' | 'gecersiz' | 'yok';
export const NOT_REDLER: readonly NotRedNedeni[] = ['eski_rev', 'yetki', 'boyut', 'hiz', 'gecersiz', 'yok'];

export interface Not {
  id: string;
  /** Yazar: oyuncu kimliği (kampanya sırrının özeti) ya da null (Game Master). */
  yazar: { oyuncuId: string | null; ad: string };
  gorunurluk: NotGorunurluk;
  baslik: string;
  metin: string;
  olusturma: string;
  guncelleme: string;
  /** Her değişiklikte +1 (1'den). Oyuncunun eski tabandan düzenlemesi reddedilir. */
  rev: number;
  /** Oturum sonu özeti: hangi oturumun. */
  oturumId?: string;
}

/** Yazılan notun girdisi (kimlik yoksa yeni not; zaman, yazar ve rev'i host/kampanya verir). */
export interface NotGirdisi { id?: string; baslik: string; metin: string; gorunurluk: NotGorunurluk; oturumId?: string }

const str = (v: unknown): v is string => typeof v === 'string';
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const NOT_ID = /^[a-z0-9-]{1,40}$/;
export const notIdMi = (v: unknown): v is string => str(v) && NOT_ID.test(v);

export const notGirdisiMi = (v: unknown): v is NotGirdisi => obj(v)
  && (v.id === undefined || notIdMi(v.id)) && str(v.baslik) && v.baslik.length <= NOT_BASLIK_AZAMI
  && str(v.metin) && v.metin.length <= NOT_METIN_AZAMI && NOT_GORUNURLUKLER.includes(v.gorunurluk as NotGorunurluk)
  && (v.oturumId === undefined || (str(v.oturumId) && v.oturumId.length <= 64));

export const notMu = (v: unknown): v is Not => obj(v) && notIdMi(v.id) && obj(v.yazar)
  && (v.yazar.oyuncuId === null || str(v.yazar.oyuncuId)) && str(v.yazar.ad) && (v.yazar.ad as string).length <= 40
  && NOT_GORUNURLUKLER.includes(v.gorunurluk as NotGorunurluk) && str(v.baslik) && v.baslik.length <= NOT_BASLIK_AZAMI
  && str(v.metin) && v.metin.length <= NOT_METIN_AZAMI && str(v.olusturma) && str(v.guncelleme)
  && Number.isInteger(v.rev) && (v.rev as number) >= 1 && (v.oturumId === undefined || (str(v.oturumId) && v.oturumId.length <= 64));

/** Boş başlıklı not boş sayılmaz; başlık ve metin ikisi de boşsa geçersiz. */
const bosMu = (g: NotGirdisi): boolean => !g.baslik.trim() && !g.metin.trim();
const toplam = (notlar: readonly Not[]): number => notlar.reduce((a, n) => a + n.baslik.length + n.metin.length, 0);

/** Oyuncuya giden notlar: yalnız `herkes`. */
export const oyuncuNotlari = (notlar: readonly Not[]): Not[] => notlar.filter((n) => n.gorunurluk === 'herkes');

/** Yazanın yetkisi: Game Master her notu; oyuncu yalnız kendi `herkes` notunu (ve yalnız `herkes` yazabilir). */
export interface NotYazan { oyuncuId: string | null; ad: string; gm: boolean }

/**
 * Notu listeye yazar (yeni ya da güncelleme). `tabanRev`: oyuncunun düzenlediği sürüm (Game Master kazanır: onda
 * denetlenmez). `yeniId`: yeni notun kimliği (çağıran üretir). Sonuç yeni liste ve yazılan not, ya da red nedeni.
 */
export function notYaz(notlar: readonly Not[], girdi: NotGirdisi, yazan: NotYazan, simdi: string, yeniId: string, tabanRev?: number):
  { notlar: Not[]; not: Not; eski?: Not } | { hata: NotRedNedeni } {
  if (!notGirdisiMi(girdi) || bosMu(girdi)) return { hata: 'gecersiz' };
  if (!yazan.gm && (girdi.gorunurluk !== 'herkes' || girdi.oturumId !== undefined || !yazan.oyuncuId)) return { hata: 'yetki' };
  const baslik = girdi.baslik.trim(), metin = girdi.metin.replace(/\s+$/, '');
  const eski = girdi.id ? notlar.find((n) => n.id === girdi.id) : undefined;
  if (girdi.id && !eski) return { hata: 'yok' };
  if (eski && !yazan.gm) {
    if (eski.gorunurluk !== 'herkes' || eski.yazar.oyuncuId !== yazan.oyuncuId) return { hata: 'yetki' };
    if (tabanRev !== eski.rev) return { hata: 'eski_rev' };
  }
  const not: Not = eski
    ? { ...eski, baslik, metin, gorunurluk: girdi.gorunurluk, guncelleme: simdi, rev: eski.rev + 1 }
    : { id: yeniId, yazar: { oyuncuId: yazan.gm ? null : yazan.oyuncuId, ad: yazan.ad.trim().slice(0, 40) }, gorunurluk: girdi.gorunurluk, baslik, metin, olusturma: simdi, guncelleme: simdi, rev: 1, ...(girdi.oturumId ? { oturumId: girdi.oturumId } : {}) };
  const yeni = eski ? notlar.map((n) => (n === eski ? not : n)) : [...notlar, not];
  if (!eski && notlar.length >= NOT_AZAMI) return { hata: 'boyut' };
  if (toplam(yeni) > NOT_TOPLAM_AZAMI && toplam(yeni) > toplam(notlar)) return { hata: 'boyut' };
  return { notlar: yeni, not, ...(eski ? { eski } : {}) };
}

/** Notu siler (Game Master her notu; oyuncu yalnız kendi `herkes` notunu). */
export function notSil(notlar: readonly Not[], id: string, yazan: NotYazan): { notlar: Not[]; not: Not } | { hata: NotRedNedeni } {
  const n = notlar.find((x) => x.id === id);
  if (!n) return { hata: 'yok' };
  if (!yazan.gm && (n.gorunurluk !== 'herkes' || n.yazar.oyuncuId !== yazan.oyuncuId)) return { hata: 'yetki' };
  return { notlar: notlar.filter((x) => x !== n), not: n };
}

/** Bozuk not listesini onarır (geçersiz ve yinelenen kimlik atılır, sınırlar uygulanır). */
export function notlarNormal(v: unknown): Not[] {
  const out: Not[] = [];
  for (const n of Array.isArray(v) ? v : []) if (notMu(n) && !out.some((x) => x.id === n.id)) out.push(n);
  const kirp = out.slice(-NOT_AZAMI);
  while (kirp.length && toplam(kirp) > NOT_TOPLAM_AZAMI) kirp.shift();
  return kirp;
}

/** Hız kovası: son bir dakikadaki zamanlar; yer varsa yeni liste, yoksa null. */
export function notHizi(zamanlar: readonly number[], simdi: number): number[] | null {
  const son = zamanlar.filter((z) => simdi - z < 60_000);
  return son.length >= NOT_DAKIKADA ? null : [...son, simdi];
}

// ---- Oturum sonu özeti ----

export interface OturumSavasi { harita: string; sonuc: 'zafer' | 'yenilgi'; tur: number; dusenler?: string[] }
export interface SeviyeAtlama { karakterId: string; ad: string; eski: number; yeni: number }

/** Oturum özetinin taslak verisi (metne arayüz çevirir; dil burada yok). */
export interface OturumOzetVerisi {
  katilanlar: string[];
  savaslar: OturumSavasi[];
  seviyeler: SeviyeAtlama[];
  /** Herkese açık d20 zarlarında doğal 20 ve doğal 1 sayısı (yalnız sayılan zarlar). */
  zar: { d20: number; yirmi: number; bir: number };
}

/**
 * Oturumun taslak özeti. `katilanlar`: oturumda görülen oyuncuların adları (Game Master hariç). `zarlar`: odanın masa
 * zarları; yalnız herkese açık ve oturum başladıktan sonra atılanlar sayılır. Savaş kaydı okunmaz, değiştirilmez.
 */
export function oturumOzetVerisi(o: { basla: string; savaslar: readonly OturumSavasi[]; seviyeler?: readonly SeviyeAtlama[] }, katilanlar: readonly string[], zarlar: readonly ZarKaydi[]): OturumOzetVerisi {
  const zar = { d20: 0, yirmi: 0, bir: 0 };
  for (const k of zarlar) {
    if (k.gorunurluk !== 'herkes' || k.zaman < o.basla) continue;
    const ifade = zarIfadesiCoz(k.ifade);
    if ('hata' in ifade || ifade.yuz !== 20) continue;
    k.zarlar.forEach((v, i) => {
      if (k.atilan?.includes(i)) return;
      zar.d20++;
      if (v === 20) zar.yirmi++;
      if (v === 1) zar.bir++;
    });
  }
  return {
    katilanlar: [...new Set(katilanlar.map((a) => a.trim()).filter(Boolean))],
    savaslar: o.savaslar.map((s) => ({ harita: s.harita, sonuc: s.sonuc, tur: s.tur, ...(s.dusenler?.length ? { dusenler: [...s.dusenler] } : {}) })),
    seviyeler: [...(o.seviyeler ?? [])],
    zar,
  };
}
