/**
 * HIZALANMA-DUZENLE: oda üyeliği defteri (saf). Karakter odaya girince host ona bir üyelik numarası verir; numara karakterin kaydında
 * (`SavedCharacter.uyelik`, oyuncunun cihazı) ve Game Master'ın defterinde (kampanyada `Kampanya.uyelikler`, kampanyasız odada
 * `Oda.uyelikler`) durur. Oyuncu bağlantıyı kesse, uygulamayı kapatsa ya da oda kapansa da üyelik sürer; yalnız Game Master'ın
 * "Odadan at"ı bitirir (`atildi`). Kopuk oyuncu bunu sonraki bağlantısında öğrenir (`red{atildi, bitenler}`).
 */
import { sirMi } from './cihaz';

export interface UyelikKaydi {
  /** Rastgele 128 bit (32 onaltılık hane). */
  no: string;
  karakterId: string;
  karakterAd: string;
  /** Son görülen istemci kimliği ve adı. */
  uyeId: string;
  uyeAd: string;
  /** Kampanyalı odada oyuncu kimliği. */
  oyuncuId?: string;
  zaman: string;
  /** Game Master odadan attı. */
  atildi?: string;
  /** Oyuncunun cihazına bildirildi. */
  iletildi?: true;
}

export const UYELIK_AZAMI = 300;
/** Bir cihazın katılırken gösterebileceği üyelik numarası sayısı. */
export const UYELIK_KANIT_AZAMI = 60;
export const uyelikNoMu = sirMi;

const s = (v: unknown): v is string => typeof v === 'string';
export function uyelikNormal(v: unknown): UyelikKaydi[] {
  if (!Array.isArray(v)) return [];
  const out: UyelikKaydi[] = [];
  for (const x of v as Array<Partial<Record<keyof UyelikKaydi, unknown>> | null>) {
    if (!x || typeof x !== 'object' || !uyelikNoMu(x.no) || !s(x.karakterId) || out.some((o) => o.no === x.no)) continue;
    out.push({
      no: x.no, karakterId: x.karakterId, karakterAd: s(x.karakterAd) ? x.karakterAd.slice(0, 60) : '?', uyeId: s(x.uyeId) ? x.uyeId : '', uyeAd: s(x.uyeAd) ? x.uyeAd.slice(0, 40) : '?',
      ...(s(x.oyuncuId) ? { oyuncuId: x.oyuncuId } : {}), zaman: s(x.zaman) ? x.zaman : '', ...(s(x.atildi) ? { atildi: x.atildi } : {}), ...(x.iletildi === true ? { iletildi: true as const } : {}),
    });
  }
  return uyelikKirp(out);
}

/** Sınır aşılınca önce öğrenilmiş, sonra öteki atılmışlar düşer; süren üyelik en son. */
export function uyelikKirp(d: UyelikKaydi[]): UyelikKaydi[] {
  if (d.length <= UYELIK_AZAMI) return d;
  const sira = (x: UyelikKaydi) => (x.iletildi ? 0 : x.atildi ? 1 : 2);
  const at = new Set([...d].sort((a, b) => sira(a) - sira(b)).slice(0, d.length - UYELIK_AZAMI));
  return d.filter((x) => !at.has(x));
}

/** Defterleri birleştirir (aynı numara: atılmışlık ve bildirim kalıcıdır, öteki alanlar sonrakinden). */
export function uyelikBirlestir(...defterler: Array<readonly UyelikKaydi[] | undefined>): UyelikKaydi[] {
  const m = new Map<string, UyelikKaydi>();
  for (const x of defterler.flatMap((d) => d ?? [])) {
    const o = m.get(x.no), atildi = o?.atildi ?? x.atildi;
    m.set(x.no, { ...o, ...x, ...(atildi ? { atildi } : {}), ...(o?.iletildi || x.iletildi ? { iletildi: true as const } : {}) });
  }
  return uyelikKirp([...m.values()]);
}

export const surenUyelikler = (d: readonly UyelikKaydi[]): UyelikKaydi[] => d.filter((x) => !x.atildi);
/** Atıldı ama oyuncunun cihazı henüz öğrenmedi. */
export const bekleyenAtilanlar = (d: readonly UyelikKaydi[]): UyelikKaydi[] => d.filter((x) => x.atildi && !x.iletildi);

/** Verilen numaraların üyeliği biter. */
export const uyelikBitir = (d: readonly UyelikKaydi[], nolar: ReadonlySet<string>, zaman: string, iletildi = false): UyelikKaydi[] =>
  d.map((x) => (nolar.has(x.no) ? { ...x, atildi: x.atildi ?? zaman, ...(iletildi ? { iletildi: true as const } : {}) } : x));

/** Süren üyelikler oyuncu başına (kampanya kimliği, yoksa istemci kimliği). */
export function uyelikGruplari(d: readonly UyelikKaydi[]): Array<{ anahtar: string; ad: string; kayitlar: UyelikKaydi[] }> {
  const m = new Map<string, { anahtar: string; ad: string; kayitlar: UyelikKaydi[] }>();
  for (const x of surenUyelikler(d)) {
    const k = x.oyuncuId ?? x.uyeId;
    const g = m.get(k) ?? { anahtar: k, ad: x.uyeAd, kayitlar: [] };
    g.ad = x.uyeAd;
    g.kayitlar.push(x);
    m.set(k, g);
  }
  return [...m.values()];
}
