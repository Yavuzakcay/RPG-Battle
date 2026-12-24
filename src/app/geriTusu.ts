/**
 * Görev DOKUNMA (yalnız arayüz): geri tuşu (Android ve tarayıcı). Açık olan her şey (kutu, çekmece, kip, alt ekran) kendini
 * buraya kaydeder; geri tuşu en üsttekini kapatır. Hiçbir şey açık değilse (ana ekran) tarayıcının kendi davranışı kalır.
 *
 * `geri()` tek giriştir: tarayıcıda `popstate`, ileride APK kabuğunda donanım tuşu (`window.diceHexGeri`) çağırır; `false` dönerse
 * kapatılacak bir şey yoktur, kabuk uygulamadan çıkar.
 *
 * Tarayıcı tarafı: geri tuşu ancak geçmişte girdi varsa sayfada kalır. Kapatılacak bir şey varken aynı adresle nöbetçi girdiler
 * (`history.state.geri` = sıra numarası) eklenir, her geri birini harcar. Chrome dokunuş olmadan eklenen girdiyi atladığından
 * nöbetçiler tek tek değil dokunuşta `NOBETCI` kadar eklenir. Ana ekrana dönünce hepsi geri sarılır: orada geri tuşu bir kez
 * basınca çıkar.
 */
import { useEffect, useRef } from 'react';

/** Kapanma sırası: büyük katman önce; aynı katmanda son açılan önce. */
export const GERI = { ekran: 0, alt: 1, pencere: 2, ust: 3 } as const;
export type GeriKatman = (typeof GERI)[keyof typeof GERI];
/** Geri işlevi: `false` dönerse "bende kapatılacak bir şey yok", sıradakine geçilir. */
export type GeriIsi = () => unknown;

/** Dokunuşta hazır tutulan nöbetçi sayısı (araya dokunuş girmeden art arda bu kadar geri basılabilir). */
export const NOBETCI = 8;

let kayitlar: Array<{ is: GeriIsi; katman: GeriKatman }> = [];
let degisti: () => void = () => { /* tarayıcı bağlanmadı (test, sunucu çizimi) */ };

/** Kapatılabilir bir şeyi kaydeder; dönen işlev kaydı siler. */
export function geriKaydet(is: GeriIsi, katman: GeriKatman = GERI.alt): () => void {
  const k = { is, katman };
  kayitlar = [...kayitlar, k];
  degisti();
  return () => { kayitlar = kayitlar.filter((x) => x !== k); degisti(); };
}

export const geriVar = (): boolean => kayitlar.length > 0;

/** Geri tuşu: en üstteki açık şeyi kapatır. `false`: kapatılacak bir şey yok (kabuk çıksın). */
export function geri(): boolean {
  const sira = kayitlar.map((k, i) => ({ k, i })).sort((a, b) => b.k.katman - a.k.katman || b.i - a.i);
  for (const { k } of sira) if (k.is() !== false) return true;
  return false;
}

/** Bileşen kancası: `etkin` olduğu sürece geri tuşu `is`'i çağırır (işlevin son hâli kullanılır). */
export function useGeri(etkin: boolean, is: GeriIsi, katman: GeriKatman = GERI.alt): void {
  const son = useRef(is);
  son.current = is;
  useEffect(() => (etkin ? geriKaydet(() => son.current(), katman) : undefined), [etkin, katman]);
}

/** Tarayıcının bu modülün kullandığı kısmı (testte taklidi verilir). */
export interface GeriPencere {
  history: { readonly state: unknown; pushState(s: unknown, t: string): void; replaceState(s: unknown, t: string): void; go(n: number): void };
  location: { readonly hash: string };
  addEventListener(tur: string, fn: (e: never) => void, yakala?: boolean): void;
  removeEventListener(tur: string, fn: (e: never) => void, yakala?: boolean): void;
  setTimeout(fn: () => void, ms: number): number;
  clearTimeout(id: number): void;
  diceHexGeri?: () => boolean;
}

const sayi = (s: unknown): number | null => {
  const n = (s as { geri?: unknown } | null)?.geri;
  return typeof n === 'number' ? n : null;
};

/** Geri tuşunu tarayıcıya bağlar (uygulama açılırken bir kez); dönen işlev çözer. */
export function geriBaslat(w: GeriPencere): () => void {
  /** Bulunulan girdinin sıra numarası (0: uygulamaya girilen girdi). */
  let konum = sayi(w.history.state) ?? 0;
  let hash = w.location.hash;
  let dokunuldu = false;
  let sariliyor = false;
  let bekleyen: number | null = null;
  if (sayi(w.history.state) === null) w.history.replaceState({ geri: konum }, '');

  const esitle = () => {
    bekleyen = null;
    hash = w.location.hash;
    if (sariliyor) return;
    if (!geriVar()) {
      if (konum > 0) { sariliyor = true; w.history.go(-konum); }
      return;
    }
    // Geliştirici sayfaları (`#galeri`, `#dunya`) kendi girdileriyle kapanır; üstlerine nöbetçi eklenmez.
    if (w.location.hash || (konum > 0 && !dokunuldu)) return;
    dokunuldu = false;
    while (konum < NOBETCI) { konum += 1; w.history.pushState({ geri: konum }, ''); }
  };
  const planla = () => { if (bekleyen === null) bekleyen = w.setTimeout(esitle, 0); };

  const gecmis = (e: { state: unknown }) => {
    const n = sayi(e.state);
    const once = konum;
    const adres = w.location.hash !== hash;
    hash = w.location.hash;
    // Adres çubuğundan ya da `#` bağlantısıyla yeni girdi: sıradaki numarayı alır.
    if (n === null) { konum = once + 1; w.history.replaceState({ geri: konum }, ''); planla(); return; }
    konum = n;
    if (sariliyor) { sariliyor = false; planla(); return; }
    // Geri gidildi (adres değişmediyse; değiştiyse o sayfa kendi `hashchange`'iyle kapanır).
    if (n < once && !adres) geri();
    planla();
  };
  const dokunus = () => { dokunuldu = true; planla(); };

  w.addEventListener('popstate', gecmis);
  w.addEventListener('pointerup', dokunus, true);
  w.addEventListener('keydown', dokunus, true);
  degisti = planla;
  w.diceHexGeri = geri;
  planla();
  return () => {
    w.removeEventListener('popstate', gecmis);
    w.removeEventListener('pointerup', dokunus, true);
    w.removeEventListener('keydown', dokunus, true);
    if (bekleyen !== null) w.clearTimeout(bekleyen);
    degisti = () => { /* bağlı değil */ };
    delete w.diceHexGeri;
  };
}
