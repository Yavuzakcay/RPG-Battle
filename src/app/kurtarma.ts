/**
 * Görev SAGLAMLIK: sayfa yenilenince (yeni sürüm, inmeyen parça, çöken ekran) kaldığı yere dönüş. Süren savaş kayıt yuvasına
 * yazılır, dönülecek ekran sekmede (`sessionStorage`) bir kez okunmak üzere saklanır. Kendiliğinden yenileme sınırlıdır
 * (`yenilemeIzni`): aynı neden için bir kez, 10 dakikada en çok üç; sonrası kullanıcının dokunuşuyla.
 */
import { surumDurumu } from './surumDenetimi';

/** `ekran`: App'in ekran kaydı (oturumsuz); `savas`: savaşın kayıt yuvası (varsa ekran o kayıtla açılır). */
export interface Donus { ekran: { name: string; [k: string]: unknown }; savas?: string; /** Savaş kaydı yazılamadı. */ kayitsiz?: true }

/** Kurulumu bitmemiş savaşın geçici yuvası: sıradan kaydı ezmez, dönünce silinir. */
export const DONUS_SAVAS_KEY = 'rpg-battle-donus-savas';
const DONUS_KEY = 'rpg-battle-donus';
const YENILEME_KEY = 'rpg-battle-yenileme';
const DONUS_OMRU_MS = 10 * 60_000;

const oku = <T>(k: string): T | null => { try { return JSON.parse(sessionStorage.getItem(k) ?? 'null') as T | null; } catch { return null; } };
const yaz = (k: string, v: unknown): boolean => { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

// ---- kaynaklar: açık ekranlar kendi durumunu bildirir ----
const kaynaklar = new Map<string, () => unknown>();
/** `ekran` (App: nereye dönülecek), `savas` (savaş ekranı: kaydeder, yuvasını verir), `taslak` (sihirbaz), `oda` (Oda kur: açık oda), `katil` (oyuncunun bağlı olduğu oda). */
export type Kaynak = 'ekran' | 'savas' | 'taslak' | 'oda' | 'katil';
export function kurtarmaKaynagi(ad: Kaynak, fn: () => unknown): () => void {
  kaynaklar.set(ad, fn);
  return () => { if (kaynaklar.get(ad) === fn) kaynaklar.delete(ad); };
}
/** Açık ekranın bildirdiği durum; o ekran açık değilse undefined, okunurken hata verirse null. */
export function kaynakOku<T>(ad: Kaynak): T | null | undefined {
  const fn = kaynaklar.get(ad);
  if (!fn) return undefined;
  try { return fn() as T; } catch { return null; }
}

let son: Donus | null = null;
/** Savaşı kaydeder ve dönülecek yeri verir. Ekranlar çökmüşse son bilinen yer. */
export function donusHazirla(): Donus | null {
  const d = kaynakOku<Donus>('ekran');
  if (d) son = d;
  return son;
}

// ---- dönüş kaydı ----
let bekleyen: Donus | null | undefined;
export function donusYaz(d: Donus | null): void { bekleyen = d; yaz(DONUS_KEY, d && { ...d, z: Date.now() }); }
/** Bu açılışta dönülecek yer; `donusTuket` çağrılana dek aynı değer. */
export function bekleyenDonus(): Donus | null {
  if (bekleyen === undefined) {
    const d = oku<Donus & { z?: number }>(DONUS_KEY);
    bekleyen = d && typeof d.ekran?.name === 'string' && Date.now() - (d.z ?? 0) < DONUS_OMRU_MS ? d : null;
  }
  return bekleyen;
}
export function donusTuket(): void { if (bekleyen !== null) donusYaz(null); }

// ---- yenileme ----
/** Kendiliğinden yenileme izni: aynı neden bir kez, 10 dakikada en çok üç; sekme deposu yoksa hiç (sayılamaz, döngü olabilir). */
export function yenilemeIzni(neden: string, simdi = Date.now()): boolean {
  const l = (oku<Array<{ n: string; z: number }>>(YENILEME_KEY) ?? []).filter((x) => simdi - x.z < DONUS_OMRU_MS);
  if (l.length >= 3 || l.some((x) => x.n === neden)) return false;
  return yaz(YENILEME_KEY, [...l, { n: neden, z: simdi }]);
}

/** Sayfa yenilenemiyorsa (ağ yok) uygulama aynı sayfada baştan çizilir (`KokSinir`). */
export const YERINDE = 'rpg-yerinde-basla';
/** Sayfa zaten kapanıyor: aynı anda düşen parçalar ikinci kez yenilemesin. */
let gidiyor = false;
const git = () => { if (!gidiyor) { gidiyor = true; location.reload(); } };
/** `history.state` korunur: geri tuşunun sıra numarası orada (`geriTusu.ts`). */
const adresiTemizle = () => { try { history.replaceState(history.state, '', location.pathname); } catch { /* adres kalır */ } };

/**
 * Uygulamayı baştan başlatır: `d` verilen yere, null ana ekrana. Sunucuya ulaşılıyorsa sayfa yenilenir (yeni sürüm de iner), yoksa
 * çevrimdışı sayfa beyaz kalmasın diye aynı sayfada.
 */
export async function yenidenBasla(d: Donus | null): Promise<void> {
  donusYaz(d);
  if (!d) adresiTemizle();
  if (await surumDurumu(4000) === 'ulasilamadi') window.dispatchEvent(new Event(YERINDE));
  else git();
}

/** İnmeyen parça için kendiliğinden ya da `elle` yenileme; yapılmadıysa false. */
export async function yenileVeDon(dosya: string, elle = false): Promise<boolean> {
  if (gidiyor) return true;
  if (elle && await surumDurumu(4000) === 'ulasilamadi') return false;
  const d = donusHazirla();
  // Kaydı yazılamayan savaşı kendiliğinden kapatma: kullanıcı karar versin.
  if (!elle && (d?.kayitsiz || !yenilemeIzni(dosya))) return false;
  donusYaz(d);
  // Sayfa kapanana dek dokunulabilir (başka ekrana geçti, savaş ilerledi): dönüş yeri kapanırken tazelenir.
  addEventListener('pagehide', () => { donusYaz(donusHazirla()); }, { once: true });
  git();
  return true;
}

// ---- parça dosyaları ----
const BETIK = /javascript|text\/css/i;
/**
 * Dosyalar gerçekten betik/stil olarak geliyor mu; geliyorsa yarım kalan stil bağlantıları yeniden kurulur. Dosya tam indirilir:
 * WebKit yanlış yanıtı (HTML) bellekte tutar ve sayfa yenilense de yeniden istemez, `cache: 'reload'` onu tazeler.
 */
export async function parcaYokla(dosyalar: readonly string[]): Promise<boolean> {
  const sonuc = await Promise.all(dosyalar.map(async (u) => {
    try {
      const r = await fetch(u, { cache: 'reload' });
      if (!r.ok || !BETIK.test(r.headers.get('content-type') ?? '')) return false;
      await r.arrayBuffer();
      return true;
    } catch { return false; }
  }));
  if (sonuc.includes(false)) return false;
  await Promise.all(dosyalar.filter((u) => u.endsWith('.css')).map(stilTamamla));
  return true;
}

/** Vite bir stili yalnız bir kez ister; düşen bağlantı kaldırılıp yenisi eklenir. */
function stilTamamla(u: string): Promise<void> {
  const eski = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].find((l) => l.getAttribute('href') === u);
  if (!eski || eski.sheet) return Promise.resolve();
  return new Promise((bitti) => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.crossOrigin = '';
    l.href = u;
    l.onload = () => { eski.remove(); bitti(); };
    l.onerror = () => { l.remove(); bitti(); };
    document.head.append(l);
  });
}
