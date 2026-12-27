/**
 * Görev SAGLAMLIK PR-2: cihazdaki kayıtların güvenli okunması ve yazılması (ana parçada, yaprak: motor, i18n ve arayüz yok).
 *
 * - Okuma: liste öğe öğe okunur (`listeOku`), tek nesne bütün olarak (`jsonOku`). Okunamayan parça silinmez: kendi anahtarına taşınır
 *   (`rpg-battle-bozuk-…`: ilk satır başlık, kalanı ham metin). Taşınamazsa yerinde kalır; bütünü okunamayan kayıt o zaman
 *   yazmaya kilitlenir (yedek alınana dek üstüne yazılmaz).
 * - Yazma: `yaz`. Yazılamayan değer bellekte tutulur ("Yedek al" dosyasına girer) ve bildirilir (`depoDinle` → `ui/kayitUyarisi.ts`).
 */
import { kimlikleriYenile } from './eskiKimlik';

export type Depo = Pick<Storage, 'getItem' | 'setItem'> & Partial<Pick<Storage, 'removeItem'>>;
export const yerelDepo = (): Storage | null => { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; } };
export const nesneMi = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Yazılamayan son değerler (anahtar → metin). */
export const yazilamayan = new Map<string, string>();
/** Okunamadığı ve ayrılamadığı için üstüne yazılmayan anahtarlar. */
export const kilitli = new Set<string>();
/** Okunamayan ve ayrılamayan liste öğeleri: her yazışta listenin sonuna geri konur. */
const tutulan = new Map<string, unknown[]>();

let haber: () => void = () => { /* arayüz yok (test) */ };
/** Kayıt sorunu olunca ya da düzelince çağrılır. */
export function depoDinle(fn: () => void): void { haber = fn; }

export function yaz(anahtar: string, deger: string, d: Depo | null = yerelDepo()): boolean {
  if (!kilitli.has(anahtar)) {
    try {
      if (d) { d.setItem(anahtar, deger); if (yazilamayan.delete(anahtar)) haber(); return true; }
    } catch { /* dolu ya da kapalı */ }
  }
  yazilamayan.set(anahtar, deger);
  haber();
  return false;
}

// ---- okunamayanlar ----
export const BOZUK = 'rpg-battle-bozuk-';
/** `ad` boş: kaydın bütünü okunamadı. */
export interface BozukBaslik { anahtar: string; ad: string; zaman: string }

/** Ham metni ayrı anahtara yazar (aynı metin bir kez). */
function ayir(anahtar: string, ad: string, ham: string, d: Depo): boolean {
  let h = 5381;
  for (let i = 0; i < ham.length; i++) h = ((h * 33) ^ ham.charCodeAt(i)) >>> 0;
  const k = `${BOZUK}${anahtar.replace('rpg-battle-', '')}-${ham.length.toString(36)}${h.toString(36)}`;
  try {
    if (!d.getItem(k)) d.setItem(k, `${JSON.stringify({ anahtar, ad, zaman: new Date().toISOString() } satisfies BozukBaslik)}\n${ham}`);
  } catch { return false; }
  haber();
  return true;
}

/** Bütünü okunamayan kaydı ayırır. Depo doluysa yer açmak için önce eskisi kalkar, olmazsa geri konur. */
export function tasi(anahtar: string, ham: string, d: Depo | null = yerelDepo()): boolean {
  if (!d) return false;
  try { d.removeItem?.(anahtar); } catch { return false; }
  if (ayir(anahtar, '', ham, d)) return true;
  try { d.setItem(anahtar, ham); } catch { yazilamayan.set(anahtar, ham); }
  kilitli.add(anahtar);
  haber();
  return false;
}

/** Kaydın ham hâlini ayırır, yerindekine dokunmaz (içinden bir parça okunamadı; sonraki yazış onu siler). */
export function kopyaAyir(anahtar: string, d: Depo | null = yerelDepo()): void {
  try { const ham = d?.getItem(anahtar); if (d && ham) ayir(anahtar, '', ham, d); } catch { /* depo kapalı */ }
}

/**
 * Anahtardaki JSON; yoksa null. Okunamıyorsa ya da `uygun` değilse ham metin ayrılır, null döner. Yazılamamış son hâl varsa o okunur
 * (oku-değiştir-yaz zinciri depo doluyken önceki değişikliği düşürmesin); `depodan`: yalnız depodaki.
 */
export function jsonOku<T>(anahtar: string, d: Depo | null = yerelDepo(), uygun: (v: unknown) => boolean = nesneMi, depodan = false): T | null {
  let ham: string | null = null;
  const bekleyen = !depodan && d === yerelDepo() ? yazilamayan.get(anahtar) : undefined;
  if (bekleyen) try { const v: unknown = JSON.parse(kimlikleriYenile(bekleyen)); if (uygun(v)) return v as T; } catch { /* depodaki okunur */ }
  try { ham = d?.getItem(anahtar) ?? null; } catch { /* depo kapalı */ }
  if (!ham) return null;
  try { const v: unknown = JSON.parse(kimlikleriYenile(ham)); if (uygun(v)) return v as T; } catch { /* aşağıda ayrılır */ }
  tasi(anahtar, ham, d);
  return null;
}

export interface ListeTuru<T> {
  anahtar: string;
  /** Öğeyi okur; okunamıyorsa null (ya da hata). */
  oku: (ham: unknown) => T | null;
  /** Bildirimde görünen ad. */
  ad: (ham: Record<string, unknown>) => unknown;
  /** Liste dosyada bir nesnenin alanıysa o alan (`{ surum, odalar }`). */
  alan?: string;
  /** Yazılamamış hâl değil hep depodaki okunur (listeyi uygulama bellekte tutuyor ya da kullanıcıya "kaydedilmedi" dendi). */
  depodan?: true;
  /** Okundu ama içinden kayıt düştü: ham hâli de ayrılır. */
  eksik?: (ham: Record<string, unknown>, yeni: T) => boolean;
}

/** Liste kaydını öğe öğe okur; okunamayanlar ayrılır, ötekiler etkilenmez. */
export function listeOku<T>(t: ListeTuru<T>, d: Depo | null = yerelDepo()): T[] {
  const { anahtar, alan } = t;
  const dosya = jsonOku<unknown>(anahtar, d, (v) => Array.isArray(alan ? nesneMi(v) && (v[alan] ?? []) : v), t.depodan);
  tutulan.delete(anahtar);
  if (!dosya || !d) return [];
  const ham = (alan ? (dosya as Record<string, unknown>)[alan] ?? [] : dosya) as unknown[];
  const iyi: T[] = [], bozuk: unknown[] = [], eksik: unknown[] = [];
  const kalan = ham.flatMap((x) => {
    let v: T | null = null;
    try { v = t.oku(x); } catch { /* okunamıyor */ }
    if (v === null) { bozuk.push(x); return []; }
    iyi.push(v);
    if (!nesneMi(x) || !t.eksik?.(x, v)) return [x];
    eksik.push(x);
    return [v];
  });
  if (!bozuk.length && !eksik.length) return iyi;
  // Önce okunamayanlar listeden çıkar (yer açılır), sonra ayrılır; ayrılamazsa liste eski hâline döner.
  let eski: string | null = null;
  try {
    eski = d.getItem(anahtar);
    d.setItem(anahtar, JSON.stringify(alan ? { ...(dosya as object), [alan]: kalan } : kalan));
  } catch { /* yazılamıyor: aşağıda denenir */ }
  const olmaz = (x: unknown) => !ayir(anahtar, String((nesneMi(x) && t.ad(x)) || '?').slice(0, 80), JSON.stringify(x), d);
  const kalanBozuk = bozuk.filter(olmaz);
  if (eksik.filter(olmaz).length + kalanBozuk.length) {
    tutulan.set(anahtar, kalanBozuk);
    try { if (eski !== null) d.setItem(anahtar, eski); } catch { /* tutulanlar sonraki yazışta geri konur */ }
  }
  return iyi;
}

/** Listeyi yazar; ayrılamayan okunamaz öğeler sona geri konur. */
export function listeYaz(anahtar: string, liste: readonly unknown[], sar: (l: unknown[]) => unknown = (l) => l, d: Depo | null = yerelDepo()): boolean {
  return yaz(anahtar, JSON.stringify(sar([...liste, ...(tutulan.get(anahtar) ?? [])])), d);
}

/** Sayfa gizlenince ya da kapanınca (telefonda sekme değişince de) son kayıt fırsatı. */
export function sayfaGizlenince(fn: () => void): () => void {
  if (typeof document === 'undefined') return () => { /* arayüz yok */ };
  const gorunurluk = () => { if (document.visibilityState === 'hidden') fn(); };
  document.addEventListener('visibilitychange', gorunurluk);
  addEventListener('pagehide', fn);
  return () => { document.removeEventListener('visibilitychange', gorunurluk); removeEventListener('pagehide', fn); };
}
