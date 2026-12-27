/**
 * Görev BOSS-ATOLYESI (B3): Game Master'ın kayıtlı canavarları ("Kayıtlı canavarlarım"). Kayıtlar localStorage
 * `rpg-battle-canavarlarim` (`{ surum, kayitlar }`), görseller tarayıcıda varsa IndexedDB'de (`rpg-battle-canavar-gorsel`; kayıtta
 * `idb:<anahtar>` başvurusu), yoksa kaydın içinde gömülü data URL. Bir kez kaydedilen canavar silinene dek kalır (kullanıcı kararı
 * 2026-12-04). Depolama dolarsa (QuotaExceededError) kayıt yazılmaz ve `dolu` hatası döner. Savaş kaydı kendi kopyasını taşır
 * (`kayittanCanavar` → savaşçı), burada silinen canavar süren savaşı bozmaz.
 */
import { kayitSorunlari, type KayitliCanavar } from './bossAtolye';
import { yeniEjderAdi } from './ejderAdlari';
import { listeOku, listeYaz, nesneMi, type ListeTuru } from './depo';

export const CANAVARLARIM_KEY = 'rpg-battle-canavarlarim';
export const CANAVARLARIM_SURUM = 1;
/** En çok kayıtlı canavar. */
export const CANAVARLARIM_MAX = 100;
const REF = 'idb:';

/** Görsel deposu (IndexedDB ya da testte bellek). */
export interface GorselDeposu {
  al(keys: string[]): Promise<Record<string, string>>;
  yaz(entries: Record<string, string>): Promise<void>;
  sil(keys: string[]): Promise<void>;
}

export type DepoHata = 'dolu' | 'gecersiz' | 'sinir' | 'yok';

/** Görev EJDER-ADLARI: taş ejderha şablonunun değiştirilmemiş eski adı yeni adıyla okunur. */
const ejderAdi = (k: KayitliCanavar): KayitliCanavar => (k.sablon && typeof k.ad === 'string' ? { ...k, ad: yeniEjderAdi(k.ad, k.sablon) } : k);

/** Görev SAGLAMLIK: okunamayan canavar silinmez, ayrılır (`depo.ts`). */
const TUR: ListeTuru<KayitliCanavar> = {
  anahtar: CANAVARLARIM_KEY, alan: 'kayitlar', depodan: true, ad: (k) => k.ad ?? k.id,
  oku: (k) => (nesneMi(k) && typeof k.id === 'string' && Array.isArray(k.fazlar) ? ejderAdi(k as unknown as KayitliCanavar) : null),
};
const okuHam = (): KayitliCanavar[] => listeOku(TUR);

/** Yazılamazsa (QuotaExceededError ya da depolama kapalı) `dolu`. */
const yazHam = (list: KayitliCanavar[]): DepoHata | null => (listeYaz(CANAVARLARIM_KEY, list, (kayitlar) => ({ surum: CANAVARLARIM_SURUM, kayitlar })) ? null : 'dolu');

/** Kaydın görsel alanları: anahtar → değer (ana görsel `ana`, faz görselleri `faz<i>`). */
function gorselleri(k: KayitliCanavar): Record<string, string> {
  const out: Record<string, string> = {};
  if (k.gorsel) out.ana = k.gorsel;
  k.fazlar.forEach((f, i) => { if (f.gorsel) out[`faz${i}`] = f.gorsel; });
  return out;
}
function gorselKoy(k: KayitliCanavar, map: (slot: string, v: string) => string | undefined): KayitliCanavar {
  const ana = k.gorsel ? map('ana', k.gorsel) : undefined;
  const { gorsel: _g, ...rest } = k;
  return {
    ...rest, ...(ana ? { gorsel: ana } : {}),
    fazlar: k.fazlar.map((f, i) => { const { gorsel: fg, ...fr } = f; const v = fg ? map(`faz${i}`, fg) : undefined; return { ...fr, ...(v ? { gorsel: v } : {}) }; }),
  };
}
const refKey = (id: string, slot: string) => `${id}:${slot}`;

let deposu: GorselDeposu | null | undefined;

/** Tarayıcının IndexedDB'si (yoksa ya da açılmazsa null: görseller kayıtta gömülü). */
export function idbGorselDeposu(): GorselDeposu | null {
  if (typeof indexedDB === 'undefined') return null;
  let db: Promise<IDBDatabase> | null = null;
  const open = () => (db ??= new Promise<IDBDatabase>((res, rej) => {
    const r = indexedDB.open('rpg-battle-canavar-gorsel', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('gorsel'); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const tx = async <T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => Promise<T>): Promise<T> => {
    const d = await open();
    const t = d.transaction('gorsel', mode);
    const done = new Promise<void>((res, rej) => { t.oncomplete = () => res(); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
    const out = await fn(t.objectStore('gorsel'));
    await done;
    return out;
  };
  const req = <T>(r: IDBRequest<T>) => new Promise<T>((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  return {
    al: (keys) => tx('readonly', async (s) => Object.fromEntries((await Promise.all(keys.map(async (k) => [k, await req(s.get(k))] as const))).filter((e): e is [string, string] => typeof e[1] === 'string'))),
    yaz: (entries) => tx('readwrite', async (s) => { for (const [k, v] of Object.entries(entries)) s.put(v, k); }),
    sil: (keys) => tx('readwrite', async (s) => { for (const k of keys) s.delete(k); }),
  };
}

/** Görsel deposunu seçer (testler bellek deposu verir; `null`: gömülü). İlk kullanımda tarayıcınınki. */
export function setGorselDeposu(d: GorselDeposu | null | undefined): void { deposu = d; }
const depo = (): GorselDeposu | null => (deposu === undefined ? (deposu = idbGorselDeposu()) : deposu);
/** Yedek için (`yedek.ts`). */
export { depo as gorselDeposu };

/** Kayıtlı canavarlar (görseller çözülmüş; IndexedDB'de bulunamayan görsel düşer). */
export async function canavarlarimYukle(): Promise<KayitliCanavar[]> {
  const list = okuHam();
  const keys = list.flatMap((k) => Object.values(gorselleri(k)).filter((v) => v.startsWith(REF)).map((v) => v.slice(REF.length)));
  let got: Record<string, string> = {};
  const d = depo();
  if (keys.length && d) { try { got = await d.al(keys); } catch { got = {}; } }
  return list.map((k) => gorselKoy(k, (_s, v) => (v.startsWith(REF) ? got[v.slice(REF.length)] : v)));
}

/** Kaydeder (yeni ya da aynı kimlikliyi günceller). Sorunlu kayıt `gecersiz`, sınır aşımı `sinir`, depolama dolu `dolu`. */
export async function canavarKaydet(k: KayitliCanavar, simdi = new Date().toISOString()): Promise<DepoHata | null> {
  if (kayitSorunlari(k).length) return 'gecersiz';
  const list = okuHam();
  const i = list.findIndex((x) => x.id === k.id);
  if (i < 0 && list.length >= CANAVARLARIM_MAX) return 'sinir';
  const d = depo();
  let kayit: KayitliCanavar = { ...k, kaydedildi: simdi };
  const eski = i >= 0 ? Object.values(gorselleri(list[i] as KayitliCanavar)).filter((v) => v.startsWith(REF)).map((v) => v.slice(REF.length)) : [];
  if (d) {
    const imgs: Record<string, string> = {};
    kayit = gorselKoy(kayit, (slot, v) => { if (v.startsWith(REF)) return v; imgs[refKey(k.id, slot)] = v; return `${REF}${refKey(k.id, slot)}`; });
    try { if (Object.keys(imgs).length) await d.yaz(imgs); } catch { return 'dolu'; }
  }
  const next = i >= 0 ? list.map((x, j) => (j === i ? kayit : x)) : [...list, kayit];
  const err = yazHam(next);
  if (err) return err;
  // Artık kullanılmayan eski görseller (faz silindi, görsel kaldırıldı).
  const now = new Set(Object.values(gorselleri(kayit)).filter((v) => v.startsWith(REF)).map((v) => v.slice(REF.length)));
  const drop = eski.filter((x) => !now.has(x));
  if (d && drop.length) { try { await d.sil(drop); } catch { /* yetim görsel zararsız */ } }
  return null;
}

/** Siler (görselleri de). */
export async function canavarSil(id: string): Promise<DepoHata | null> {
  const list = okuHam();
  const k = list.find((x) => x.id === id);
  if (!k) return 'yok';
  const err = yazHam(list.filter((x) => x.id !== id));
  if (err) return err;
  const refs = Object.values(gorselleri(k)).filter((v) => v.startsWith(REF)).map((v) => v.slice(REF.length));
  const d = depo();
  if (d && refs.length) { try { await d.sil(refs); } catch { /* yetim görsel zararsız */ } }
  return null;
}

/** Kayıtlı kimlikler (eşzamanlı; içe aktarmada çakışma denetimi için). */
export const canavarlarimKimlikleri = (): Set<string> => new Set(okuHam().map((k) => k.id));

/** Testler için bellek deposu. */
export function bellekGorselDeposu(): GorselDeposu & { veri: Map<string, string> } {
  const veri = new Map<string, string>();
  return {
    veri,
    al: async (keys) => Object.fromEntries(keys.filter((k) => veri.has(k)).map((k) => [k, veri.get(k) as string])),
    yaz: async (e) => { for (const [k, v] of Object.entries(e)) veri.set(k, v); },
    sil: async (keys) => { for (const k of keys) veri.delete(k); },
  };
}
