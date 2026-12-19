/**
 * Görev ODA-1 (O1): oda kodu (yerel 6 hane; ODA-7 internet 8 karakter) ve oturum anahtarı (ODA-TASARIM.md §0). Saf; Rng enjekte (testte tohumlu,
 * uygulamada `crypto` tabanlı `guvenliRng`).
 */
import type { Rng } from '../rules/dice';

/** 100000–999999: baştaki sıfır yazarken kaybolmasın diye `0` ile başlamaz. */
export const kodUret = (rng: Rng): string => String(100000 + Math.floor(rng() * 900000)).slice(0, 6);
/** Yerel ağ / sekme odası kodu (6 hane). */
export const yerelKodMu = (s: string): boolean => /^[1-9]\d{5}$/.test(s);

/**
 * Görev ODA-7: internet odası kodu. 8 karakter, karışmayan 31 harf (`0/O`, `1/I/L` yok): 31⁸ ≈ 8,5 × 10¹¹ olasılık;
 * `guvenliRng` (`crypto.getRandomValues`) ile. Gösterimde `ABCD-EFGH`.
 */
export const INTERNET_ALFABE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const internetKodUret = (rng: Rng): string => Array.from({ length: 8 }, () => INTERNET_ALFABE[Math.floor(rng() * INTERNET_ALFABE.length)]).join('');
export const internetKodMu = (s: string): boolean => /^[A-HJKMNP-Z2-9]{8}$/.test(s);
/** Yerel (6 hane) ya da internet (8 karakter) kodu. */
export const kodGecerli = (s: string): boolean => yerelKodMu(s) || internetKodMu(s);
/** Kullanıcının yazdığını temizler (boşluk, tire; internet kodu büyük harfe). */
export const kodTemizle = (s: string): string => s.replace(/[\s-]/g, '').toUpperCase();
/** Gösterim: internet kodu `ABCD-EFGH`, yerel kod olduğu gibi. */
export const kodGoster = (s: string): string => (internetKodMu(s) ? `${s.slice(0, 4)}-${s.slice(4)}` : s);

const HEX = '0123456789abcdef';
/** Oturum anahtarı (32 onaltılık hane): host katılımda verir, yeniden girişte `istemciId` ile birlikte istenir. */
export const anahtarUret = (rng: Rng): string => Array.from({ length: 32 }, () => HEX[Math.floor(rng() * 16)]).join('');
/** Görev ODA-7: Game Master anahtarı (128 bit; yalnız GM cihazında, internet aktarıcısı yalnız SHA-256 özetini saklar). */
export const gmAnahtariUret = (rng: Rng): string => anahtarUret(rng);
/** Anonim istemci kimliği (sekmede saklanır). */
export const istemciIdUret = (rng: Rng): string => `i-${anahtarUret(rng).slice(0, 12)}`;

/** Tarayıcıda/node'da `crypto.getRandomValues` tabanlı Rng (yoksa Math.random). */
export function guvenliRng(): Rng {
  const c = (globalThis as { crypto?: { getRandomValues?: (a: Uint32Array) => Uint32Array } }).crypto;
  if (!c?.getRandomValues) return Math.random;
  const buf = new Uint32Array(1);
  return () => { c.getRandomValues!(buf); return (buf[0] as number) / 4294967296; };
}
