/**
 * ALT-SINIF-KAPI-2: Serüven'de alt sınıfa geçiş kapıları (veri `data/alt-sinif-kapilari.json`, şema
 * `harita/belgeler/ALT-SINIF-KAPI-SEMA.md`). Saf modül: React, DOM ve `localStorage` yok.
 *
 * Kural (kullanıcı kararı 2026-12-05): alt sınıf zorunlu değil; Serüven'de boş alt sınıftan seçime geçiş yalnız kapıyla
 * (eşya ya da mentor). Kapısı yazılmamış alt sınıf Serüven'de kapalıdır (hata değil, sayım); tanımı yüklenmemiş (paket
 * yok: mobil/APK) alt sınıfın kapısı görünmez ve açılmaz ("yok"). Kapı sayısı veriden sayılır, kodda sabit sayı yok.
 */
import veri from '../../data/alt-sinif-kapilari.json';
import seruvenVeri from '../../data/seruven.json';
import { findSubclass, visibleSubclasses } from '../rules/subclasses';

export type KapiTuru = 'esya' | 'mentor' | 'olay';
export interface AltSinifKapisi {
  /** Alt sınıf kimliği (görünen kimlik; `eskiKimlik` değil). */
  altSinif: string;
  /** Sınıf kimliği. */
  sinif: string;
  tur: KapiTuru;
  /** Eşyanın ya da mentorun adı. */
  ad: { tr: string; en: string };
  /** Bulunduğu Serüven sayfası (`data/seruven.json` `pages[].id`). */
  nerede: string;
  /** Tek cümle. */
  aciklama: { tr: string; en: string };
}
export interface KapiVerisi { surum: number; kapilar: AltSinifKapisi[] }

export const KAPI_VERISI = veri as unknown as KapiVerisi;
/** Geçerli `nerede` değerleri: sayfa sırasındaki (gizli olmayan) Serüven sayfaları. */
export const KAPI_YERLERI: readonly string[] = (seruvenVeri as unknown as { pages: Array<{ id: string; gizli?: boolean }> }).pages
  .filter((p) => !p.gizli).map((p) => p.id);
export const KAPI_TURLERI: readonly KapiTuru[] = ['esya', 'mentor', 'olay'];

/** Kapının Serüven anahtarı: eşya kapısında envanterdeki eşya kimliği, mentor kapısında bayrak. */
export const kapiAnahtari = (altSinif: string): string => `kapi:${altSinif}`;

/**
 * Şema doğrulaması (yapı; kimliklerin varlığına bakmaz, o `kapiKimlikSorunlari`). Hata metinleri (geliştirici/test için,
 * arayüzde gösterilmez): eksik alan, geçersiz tür/yer, TR/EN simetrisi, yinelenen alt sınıf ve yinelenen ad.
 */
export function kapiSemaSorunlari(v: unknown, yerler: readonly string[] = KAPI_YERLERI): string[] {
  const out: string[] = [];
  const d = v as Partial<KapiVerisi> | null;
  if (!d || typeof d !== 'object') return ['veri nesne değil'];
  if (typeof d.surum !== 'number') out.push('surum sayı değil');
  if (!Array.isArray(d.kapilar)) return [...out, 'kapilar dizi değil'];
  const goren = new Set<string>();
  const adlar = new Map<string, string>();
  const yazi = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
  d.kapilar.forEach((k0, i) => {
    const k = k0 as Partial<AltSinifKapisi>;
    const at = `kapilar[${i}]${yazi(k?.altSinif) ? ` (${k.altSinif})` : ''}`;
    if (!k || typeof k !== 'object') { out.push(`${at}: nesne değil`); return; }
    if (!yazi(k.altSinif)) out.push(`${at}: altSinif boş`);
    if (!yazi(k.sinif)) out.push(`${at}: sinif boş`);
    if (!KAPI_TURLERI.includes(k.tur as KapiTuru)) out.push(`${at}: tur esya | mentor | olay değil (${String(k.tur)})`);
    if (!yazi(k.nerede) || !yerler.includes(k.nerede)) out.push(`${at}: nerede geçersiz (${String(k.nerede)})`);
    for (const alan of ['ad', 'aciklama'] as const) {
      const t = k[alan];
      if (!t || typeof t !== 'object') { out.push(`${at}: ${alan} yok`); continue; }
      if (!yazi(t.tr) || !yazi(t.en)) out.push(`${at}: ${alan} TR/EN simetrik değil`);
    }
    for (const anahtar of Object.keys(k)) {
      if (!['altSinif', 'sinif', 'tur', 'ad', 'nerede', 'aciklama'].includes(anahtar)) out.push(`${at}: bilinmeyen alan ${anahtar}`);
    }
    if (yazi(k.altSinif)) {
      if (goren.has(k.altSinif)) out.push(`${at}: yinelenen alt sınıf`);
      goren.add(k.altSinif);
    }
    for (const dil of ['tr', 'en'] as const) {
      const ad = k.ad?.[dil];
      if (!yazi(ad)) continue;
      const key = `${dil}:${ad.trim().toLocaleLowerCase('tr')}`;
      const once = adlar.get(key);
      if (once) out.push(`${at}: ad yineleniyor (${ad}; ${once} ile)`);
      else adlar.set(key, k.altSinif ?? `#${i}`);
    }
  });
  return out;
}

/**
 * Kimlik doğrulaması: kapının alt sınıfı o sınıfta tanımlı mı. `bilinen` sınıf → kimlik listesi verir ya da null (o sınıfın
 * listesi bilinmiyor: paket yüklenmemiş; denetlenmez). Test, depodaki kimlikleri her zaman, paket kimliklerini yerel
 * `icerik/` varken denetler.
 */
export function kapiKimlikSorunlari(kapilar: readonly AltSinifKapisi[], bilinen: (sinif: string, altSinif: string) => boolean | null): string[] {
  const out: string[] = [];
  for (const k of kapilar) {
    const ok = bilinen(k.sinif, k.altSinif);
    if (ok === false) out.push(`${k.sinif}/${k.altSinif}: alt sınıf bu sınıfta yok`);
  }
  return out;
}

/** Alt sınıfın kapısı (veride yoksa undefined). */
export const kapiOf = (altSinif: string, kapilar: readonly AltSinifKapisi[] = KAPI_VERISI.kapilar): AltSinifKapisi | undefined =>
  kapilar.find((k) => k.altSinif === altSinif);

/**
 * Kapının Serüven'deki durumu: `yok` alt sınıfın tanımı yüklenmemiş (kapı görünmez, açılmaz); `yazilmamis` alt sınıf yüklü
 * ama kapısı yazılmamış (Serüven'de kapalı); `var` kapı yazılmış.
 */
export type KapiDurumu = 'yok' | 'yazilmamis' | 'var';
export function kapiDurumu(sinif: string, altSinif: string, kapilar: readonly AltSinifKapisi[] = KAPI_VERISI.kapilar): KapiDurumu {
  const def = findSubclass(sinif, altSinif);
  if (!def || def.id !== altSinif || def.class !== sinif) return 'yok';
  return kapiOf(altSinif, kapilar)?.sinif === sinif ? 'var' : 'yazilmamis';
}

/** Sayım (veriden): sınıf başına yüklü alt sınıf, kapısı yazılmış, kapalı; ayrıca yüklü olmayan alt sınıfa yazılmış kapılar. */
export interface KapiSayimi {
  siniflar: Record<string, { yuklu: number; kapili: number; kapali: number }>;
  toplam: { yuklu: number; kapili: number; kapali: number };
  /** Veride olup tanımı yüklenmemiş alt sınıfın kapıları (paket yok: "yok"; hata değil). */
  yuklenmemis: number;
}
export function kapiSayimi(siniflar: readonly string[], kapilar: readonly AltSinifKapisi[] = KAPI_VERISI.kapilar): KapiSayimi {
  const out: KapiSayimi = { siniflar: {}, toplam: { yuklu: 0, kapili: 0, kapali: 0 }, yuklenmemis: 0 };
  const yukluIdler = new Set<string>();
  for (const c of siniflar) {
    const subs = visibleSubclasses(c);
    const kapili = subs.filter((s) => kapiDurumu(c, s.id, kapilar) === 'var').length;
    out.siniflar[c] = { yuklu: subs.length, kapili, kapali: subs.length - kapili };
    out.toplam.yuklu += subs.length; out.toplam.kapili += kapili; out.toplam.kapali += subs.length - kapili;
    subs.forEach((s) => yukluIdler.add(`${c}/${s.id}`));
  }
  out.yuklenmemis = kapilar.filter((k) => !yukluIdler.has(`${k.sinif}/${k.altSinif}`)).length;
  return out;
}
