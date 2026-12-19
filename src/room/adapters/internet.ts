/**
 * Görev ODA-7: internet bağdaştırıcısı (ODA-TASARIM.md §10). Barındırılan aktarıcı `oda-sunucu-cf/` (Cloudflare Worker +
 * oda başına bir Durable Object; çekirdek `src/room/aktarici.ts` aynen). `RoomTransport` arayüzü değişmez: yerel ağ
 * bağdaştırıcısının (`websocket.ts`) aynısı, şu farklarla:
 * - Adres yalnız `wss://` (geliştirmede `localhost`/`127.0.0.1` için `ws://` da olur); oda kodu adrese `?kod=` olarak
 *   eklenir (Worker odayı adresten seçer).
 * - Host katılımında Game Master anahtarı gider (aktarıcı yalnız SHA-256 özetini saklar; kod 24 saat ayrılı kalır).
 * - Büyük mesaj parçalanır (Workers WebSocket ileti sınırı), 25 sn'de bir uygulama nabzı.
 */
import type { RoomTransport } from '../transport';
import { BaglantiHatasi } from '../transport';
import { agBaglantisi, type AgSecenek } from './websocket';

/** Tek parçanın azami boyutu (karakter; UTF-8'de en kötü 3 bayt → 1 MiB'ın altında). */
export const INTERNET_PARCA = 300_000;
export const INTERNET_NABIZ_MS = 25_000;

const yerelMakine = (host: string): boolean => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);

/**
 * Aktarıcı adresini doğrular ve `/oda` yolunu tamamlar. `wss` değilse (ve yerel makine değilse) null: şifresiz internet
 * bağlantısı kurulmaz.
 */
export function internetAdresi(ham: string | null | undefined): string | null {
  if (!ham) return null;
  let u: URL;
  try { u = new URL(ham.trim().replace(/^https:/, 'wss:').replace(/^http:/, 'ws:')); } catch { return null; }
  if (u.protocol !== 'wss:' && !(u.protocol === 'ws:' && yerelMakine(u.host))) return null;
  if (!u.pathname || u.pathname === '/') u.pathname = '/oda';
  u.search = ''; u.hash = '';
  return u.toString();
}

export function internetBaglantisi(o: { url: string; gmAnahtari?: string; baglanmaMs?: number; soket?: AgSecenek['soket']; /** Test: parça boyu. */ parcaAzami?: number }): RoomTransport {
  const temel = internetAdresi(o.url);
  if (!temel) throw new BaglantiHatasi('kapali');
  return agBaglantisi({
    tur: 'internet',
    url: (kod) => `${temel}?kod=${encodeURIComponent(kod)}`,
    baglanmaMs: o.baglanmaMs ?? 8000,
    parcaAzami: o.parcaAzami ?? INTERNET_PARCA,
    nabizMs: INTERNET_NABIZ_MS,
    ...(o.gmAnahtari ? { gmAnahtari: o.gmAnahtari } : {}),
    ...(o.soket ? { soket: o.soket } : {}),
  });
}
