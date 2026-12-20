/**
 * Görev ODA-8f (8f-1): cihaz kimliği ve kampanya oyuncu kimliği (ODA-TASARIM §11.3 "Kimlik modeli"). Saf: React, DOM,
 * depolama yok; rastgelelik enjekte. SHA-256 ve HMAC-SHA256 saf JS: yerel ağ odası http'den açılınca tarayıcı
 * `crypto.subtle` vermez (güvenli olmayan bağlam), aynı kod her yerde aynı sonucu verir.
 *
 * - **Cihaz sırrı:** cihaz başına bir kez üretilen 128 bit (32 onaltılık hane); yalnız oyuncunun cihazında (`rpg-battle-cihaz`).
 * - **Kampanya sırrı:** `HMAC(cihazSırrı, "dice-hex/kampanya/" + kampanyaId)`'nin ilk 128 biti. Oyuncu yalnız bunu, yalnız o
 *   kampanyanın Game Master'ına gönderir: Game Master öbür kampanyalarda oyuncuyu taklit edemez, cihaz sırrını hiç görmez.
 * - **Oyuncu kimliği:** `SHA-256(kampanyaSırrı)`'nın ilk 80 biti (16 base32 hane). Game Master yalnız bunu saklar (Game Master
 *   anahtarının sunucudaki özeti gibi, §10.2): kayıt (ve ileride bulut yedeği, 8h) sızsa da sır sızmaz.
 * - **Cihaz kimliği:** `SHA-256(cihazSırrı)`'nın ilk 80 biti (Game Master'ın kendi kampanya kaydında; 8h bulutu için).
 *
 * Plan "HMAC(sır, nonce)" diyordu: Game Master sırrı bilmeden HMAC'i doğrulayamaz, bu yüzden yerine kampanyaya özel sırrın
 * kendisi ve özeti (DECISIONS ODA-8f-1).
 */
import type { Rng } from '../../rules/dice';

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

/** SHA-256 (FIPS 180-4). */
export function sha256(veri: Uint8Array): Uint8Array {
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const n = veri.length;
  const blok = Math.ceil((n + 9) / 64) * 64;
  const m = new Uint8Array(blok);
  m.set(veri);
  m[n] = 0x80;
  const bit = n * 8;
  const dv = new DataView(m.buffer);
  dv.setUint32(blok - 8, Math.floor(bit / 0x1_0000_0000));
  dv.setUint32(blok - 4, bit >>> 0);
  const w = new Uint32Array(64);
  const rotr = (x: number, r: number) => (x >>> r) | (x << (32 - r));
  for (let o = 0; o < blok; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15] as number, b = w[i - 2] as number;
      const s0 = rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3);
      const s1 = rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10);
      w[i] = ((w[i - 16] as number) + s0 + (w[i - 7] as number) + s1) >>> 0;
    }
    let a = h[0] as number, b = h[1] as number, c = h[2] as number, d = h[3] as number;
    let e = h[4] as number, f = h[5] as number, g = h[6] as number, hh = h[7] as number;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + (K[i] as number) + (w[i] as number)) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h[0] = ((h[0] as number) + a) >>> 0; h[1] = ((h[1] as number) + b) >>> 0; h[2] = ((h[2] as number) + c) >>> 0; h[3] = ((h[3] as number) + d) >>> 0;
    h[4] = ((h[4] as number) + e) >>> 0; h[5] = ((h[5] as number) + f) >>> 0; h[6] = ((h[6] as number) + g) >>> 0; h[7] = ((h[7] as number) + hh) >>> 0;
  }
  const out = new Uint8Array(32);
  const ov = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) ov.setUint32(i * 4, h[i] as number);
  return out;
}

/** HMAC-SHA256 (RFC 2104). */
export function hmacSha256(anahtar: Uint8Array, mesaj: Uint8Array): Uint8Array {
  let k = anahtar.length > 64 ? sha256(anahtar) : anahtar;
  const kp = new Uint8Array(64);
  kp.set(k);
  k = kp;
  const ic = new Uint8Array(64 + mesaj.length), dis = new Uint8Array(64 + 32);
  for (let i = 0; i < 64; i++) { ic[i] = (k[i] as number) ^ 0x36; dis[i] = (k[i] as number) ^ 0x5c; }
  ic.set(mesaj, 64);
  dis.set(sha256(ic), 64);
  return sha256(dis);
}

export const utf8 = (s: string): Uint8Array => new TextEncoder().encode(s);
export const hex = (b: Uint8Array): string => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
export function hexCoz(s: string): Uint8Array {
  const out = new Uint8Array(s.length >> 1);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(s.slice(i * 2, i * 2 + 2), 16);
  return out;
}

/** RFC 4648 base32 alfabesi, küçük harf (kimlikler). */
const B32 = 'abcdefghijklmnopqrstuvwxyz234567';
export function base32(b: Uint8Array): string {
  let bit = 0, deger = 0, out = '';
  for (const x of b) {
    deger = (deger << 8) | x;
    bit += 8;
    while (bit >= 5) { out += B32[(deger >>> (bit - 5)) & 31]; bit -= 5; }
    deger &= (1 << bit) - 1;
  }
  if (bit > 0) out += B32[(deger << (5 - bit)) & 31];
  return out;
}

/** Cihaz sırrı ve kampanya sırrı: 32 onaltılık hane (128 bit). */
export const SIR_DESENI = /^[0-9a-f]{32}$/;
export const sirMi = (s: unknown): s is string => typeof s === 'string' && SIR_DESENI.test(s);
/** Oyuncu ve cihaz kimliği: 16 base32 hane (80 bit). */
export const KIMLIK_DESENI = /^[a-z2-7]{16}$/;
export const kimlikMi = (s: unknown): s is string => typeof s === 'string' && KIMLIK_DESENI.test(s);

/** Yeni cihaz sırrı (uygulamada `guvenliRng`). */
export const cihazSirriUret = (rng: Rng): string => Array.from({ length: 32 }, () => '0123456789abcdef'[Math.floor(rng() * 16)]).join('');

/** 80 bitlik kimlik: SHA-256'nın ilk 10 baytı, base32. */
const kimlik80 = (sir: string): string => base32(sha256(utf8(sir)).slice(0, 10));

/** Cihaz kimliği (yalnız Game Master'ın kendi kampanya kaydında). */
export const cihazKimligi = (cihazSirri: string): string => kimlik80(cihazSirri);

/** Bu cihazın bu kampanyadaki sırrı (yalnız o kampanyanın Game Master'ına gider). */
export const kampanyaSirri = (cihazSirri: string, kampanyaId: string): string =>
  hex(hmacSha256(hexCoz(cihazSirri), utf8(`dice-hex/kampanya/${kampanyaId}`)).slice(0, 16));

/** Kampanya sırrından oyuncu kimliği (Game Master yalnız bunu saklar). */
export const oyuncuKimligi = (kampanyaSirri: string): string => kimlik80(kampanyaSirri);

/** Kurtarma kodu: sırrın 4'erli gruplar hâlinde büyük harfli gösterimi (başka cihaza taşımak için). */
export const kurtarmaKodu = (sir: string): string => sir.toUpperCase().match(/.{4}/g)?.join('-') ?? sir;
/** Yazılmış kurtarma kodunu sırra çevirir (boşluk, tire, büyük harf serbest); geçersizse null. */
export function kurtarmaCoz(metin: string): string | null {
  const s = metin.replace(/[\s-]/g, '').toLowerCase();
  return sirMi(s) ? s : null;
}
