/**
 * Görev ODA-8c (ODA-TASARIM §11.2): ortak zar günlüğü, saf çekirdek. Oda düzeyinde serbest zar ("1d20+5", "4d6kh3",
 * "1d20+3 adv"); herkese açık ya da yalnız Game Master. Zarı host atar (rastgelelik enjekte; uygulamada
 * `crypto.getRandomValues`), kayıt herkese aynı gider. Savaşa, olaylara, replay'e ve savaş kaydına girmez; savaş
 * motoru bu modülü içe aktarmaz. React, DOM, i18n yok.
 */
import { parseDice, rollDie, type Rng } from '../../rules/dice';

/** Tek atışta en çok zar, en çok yüz, ifade/etiket uzunluğu, sabit ekin sınırı. */
export const ZAR_ZAR_AZAMI = 20, ZAR_YUZ_AZAMI = 100, ZAR_IFADE_AZAMI = 40, ZAR_ETIKET_AZAMI = 60, ZAR_EK_AZAMI = 1000;
/** Host'un bellekte tuttuğu kayıt; Game Master'ın canlı kaydına (diriltme) yazılan kayıt. */
export const ZAR_GUNLUK_AZAMI = 100, ZAR_CANLI_AZAMI = 50;
/** Üye başına saniyede en çok zar (§11.0 hız kovası). */
export const ZAR_SANIYEDE = 5;

export type ZarGorunurluk = 'herkes' | 'gm';
export const ZAR_GORUNURLUKLER: readonly ZarGorunurluk[] = ['herkes', 'gm'];
export type ZarRedNedeni = 'gecersiz' | 'cok_zar' | 'yuz' | 'etiket' | 'hiz';
export const ZAR_REDLER: readonly ZarRedNedeni[] = ['gecersiz', 'cok_zar', 'yuz', 'etiket', 'hiz'];

/** Ayrıştırılmış ifade: `sayi` zar `yuz` yüzlü, `tut` en yüksek/düşük N, sabit `ek`. `metin`: düzgün yazım. */
export interface ZarIfadesi {
  sayi: number;
  yuz: number;
  ek: number;
  tut?: { tur: 'kh' | 'kl'; n: number };
  /** Avantaj/dezavantaj ile yazıldı (`2d20kh1` olarak atılır; gösterimde korunur). */
  mod?: 'adv' | 'dis';
  metin: string;
}

/**
 * Masa zarı kaydı. `atilan`: sayılmayan zarların sırası (`kh`/`kl`, avantaj/dezavantaj; yalnız gösterim).
 * `kimden.istemciId`: atan üye (Game Master'ın kendi zarında host kimliği).
 */
export interface ZarKaydi {
  id: string;
  zaman: string;
  kimden: { istemciId: string; ad: string };
  ifade: string;
  zarlar: number[];
  atilan?: number[];
  toplam: number;
  gorunurluk: ZarGorunurluk;
  etiket?: string;
}

const IFADE = /^(\d*)d(\d+)(?:(kh|kl)(\d*))?([+-]\d+)?(adv|dis)?$/;
/** Uzun yazım önce ("dezavantaj" "avantaj" ile biter). */
const MOD: ReadonlyArray<[string, 'adv' | 'dis']> = [['dezavantaj', 'dis'], ['avantaj', 'adv'], ['adv', 'adv'], ['dis', 'dis']];

/**
 * İfadeyi ayrıştırır: `NdM±K`, `NdMkhX`/`NdMklX` (X yoksa 1), sonda `adv`/`dis` (ya da avantaj/dezavantaj; yalnız tek
 * zarda: `1d20+3 adv` = `2d20kh1+3`). `NdM±K` kısmı `rules/dice.ts` `parseDice` ile denetlenir. Sınırlar: en çok
 * {@link ZAR_ZAR_AZAMI} zar (avantajda iki katı sayılır), yüz 2–{@link ZAR_YUZ_AZAMI}, ek ±{@link ZAR_EK_AZAMI}.
 */
export function zarIfadesiCoz(ham: string): ZarIfadesi | { hata: ZarRedNedeni } {
  if (typeof ham !== 'string' || ham.length > ZAR_IFADE_AZAMI) return { hata: 'gecersiz' };
  let s = ham.toLowerCase().replace(/\s+/g, '');
  let mod: 'adv' | 'dis' | undefined;
  for (const [k, v] of MOD) if (s.endsWith(k) && s.length > k.length) { mod = v; s = `${s.slice(0, -k.length)}${v}`; break; }
  const m = IFADE.exec(s);
  if (!m) return { hata: 'gecersiz' };
  let spec;
  try { spec = parseDice(`${m[1] ?? ''}d${m[2]}${m[5] ?? ''}`); } catch { return { hata: 'gecersiz' }; }
  if (spec.count < 1) return { hata: 'gecersiz' };
  if (spec.sides > ZAR_YUZ_AZAMI) return { hata: 'yuz' };
  if (Math.abs(spec.bonus) > ZAR_EK_AZAMI) return { hata: 'gecersiz' };
  let tut: ZarIfadesi['tut'];
  if (m[3]) {
    const n = m[4] ? Number(m[4]) : 1;
    if (n < 1 || n > spec.count) return { hata: 'gecersiz' };
    tut = { tur: m[3] as 'kh' | 'kl', n };
  }
  if (mod) {
    if (tut || spec.count !== 1) return { hata: 'gecersiz' };
    tut = { tur: mod === 'adv' ? 'kh' : 'kl', n: 1 };
  }
  const sayi = mod ? 2 : spec.count;
  if (sayi > ZAR_ZAR_AZAMI || spec.count > ZAR_ZAR_AZAMI) return { hata: 'cok_zar' };
  const ekMetni = spec.bonus ? (spec.bonus > 0 ? `+${spec.bonus}` : String(spec.bonus)) : '';
  const metin = mod
    ? `1d${spec.sides}${ekMetni} ${mod}`
    : `${spec.count}d${spec.sides}${tut ? `${tut.tur}${tut.n}` : ''}${ekMetni}`;
  return { sayi, yuz: spec.sides, ek: spec.bonus, ...(tut ? { tut } : {}), ...(mod ? { mod } : {}), metin };
}

/** Sayılmayan zarların sırası (`kh`: en düşükler, `kl`: en yüksekler; eşitlikte önce atılan sayılır). */
export function atilanlar(zarlar: readonly number[], tut: ZarIfadesi['tut']): number[] {
  if (!tut || tut.n >= zarlar.length) return [];
  const sira = zarlar.map((v, i) => ({ v, i })).sort((a, b) => (tut.tur === 'kh' ? b.v - a.v : a.v - b.v) || a.i - b.i);
  return sira.slice(tut.n).map((x) => x.i).sort((a, b) => a - b);
}

/** İfadeyi atar: bütün zarlar, sayılmayanlar ve toplam. */
export function zarAt(z: ZarIfadesi, rng: Rng): { zarlar: number[]; atilan: number[]; toplam: number } {
  const zarlar = Array.from({ length: z.sayi }, () => rollDie(z.yuz, rng));
  const atilan = atilanlar(zarlar, z.tut);
  const toplam = zarlar.reduce((n, v, i) => (atilan.includes(i) ? n : n + v), 0) + z.ek;
  return { zarlar, atilan, toplam };
}

/** Etiketi düzler (boşsa yok); uzunsa hata. */
export function etiketDuz(etiket: string | undefined): string | undefined | { hata: 'etiket' } {
  if (etiket === undefined) return undefined;
  const e = etiket.trim();
  if (!e) return undefined;
  return e.length > ZAR_ETIKET_AZAMI ? { hata: 'etiket' } : e;
}

/** Kayıt kurar (ifade ve etiket denetimiyle); host bunu çağırır. */
export function zarKaydiOlustur(
  p: { id: string; zaman: string; kimden: { istemciId: string; ad: string }; ifade: string; gorunurluk: ZarGorunurluk; etiket?: string },
  rng: Rng,
): ZarKaydi | { hata: ZarRedNedeni } {
  const z = zarIfadesiCoz(p.ifade);
  if ('hata' in z) return z;
  const etiket = etiketDuz(p.etiket);
  if (typeof etiket === 'object') return etiket;
  if (!ZAR_GORUNURLUKLER.includes(p.gorunurluk)) return { hata: 'gecersiz' };
  const a = zarAt(z, rng);
  return {
    id: p.id, zaman: p.zaman, kimden: { ...p.kimden }, ifade: z.metin, zarlar: a.zarlar, ...(a.atilan.length ? { atilan: a.atilan } : {}),
    toplam: a.toplam, gorunurluk: p.gorunurluk, ...(etiket ? { etiket } : {}),
  };
}

/** Bu üye kaydı görür mü: herkese açık olan herkese; `gm` yalnız Game Master'a ve atana. */
export const zarGorur = (k: ZarKaydi, istemciId: string, gm: boolean): boolean =>
  k.gorunurluk === 'herkes' || gm || k.kimden.istemciId === istemciId;

/** Günlüğe ekler (aynı kimlik yoksa); en çok `azami` son kayıt. */
export function gunlugeEkle(liste: readonly ZarKaydi[], k: ZarKaydi, azami = ZAR_GUNLUK_AZAMI): ZarKaydi[] {
  if (liste.some((x) => x.id === k.id)) return [...liste];
  return [...liste, k].slice(-azami);
}

/** Hız kovası: son bir saniyedeki atış zamanları; doluysa null, değilse yeni zamanlar. */
export function zarHizi(zamanlar: readonly number[], simdi: number, saniyede = ZAR_SANIYEDE): number[] | null {
  const son = zamanlar.filter((x) => simdi - x < 1000);
  return son.length >= saniyede ? null : [...son, simdi];
}

const str = (v: unknown): v is string => typeof v === 'string';
const intArr = (v: unknown): v is number[] => Array.isArray(v) && v.every((x) => Number.isInteger(x));

/** Ağdan gelen kayıt biçimce geçerli mi (protokol doğrulayıcısı). */
export function zarKaydiMi(x: unknown): x is ZarKaydi {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return false;
  const k = x as Record<string, unknown>;
  const kim = k.kimden as Record<string, unknown> | undefined;
  return str(k.id) && k.id.length <= 120 && str(k.zaman) && !!kim && typeof kim === 'object' && str(kim.istemciId) && str(kim.ad)
    && str(k.ifade) && k.ifade.length <= ZAR_IFADE_AZAMI + 8 && intArr(k.zarlar) && k.zarlar.length >= 1 && k.zarlar.length <= ZAR_ZAR_AZAMI
    && (k.atilan === undefined || intArr(k.atilan)) && Number.isInteger(k.toplam)
    && ZAR_GORUNURLUKLER.includes(k.gorunurluk as ZarGorunurluk)
    && (k.etiket === undefined || (str(k.etiket) && k.etiket.length <= ZAR_ETIKET_AZAMI));
}
