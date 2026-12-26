/**
 * HIZALANMA-DUZENLE: oda üyeliği defteri (saf). Karakter odaya girince host ona bir üyelik numarası verir; numara karakterin kaydında
 * (`SavedCharacter.uyelikler`, oyuncunun cihazı; oda başına bir) ve Game Master'ın defterinde (kampanyada `Kampanya.uyelikler`, kampanyasız odada
 * `Oda.uyelikler`) durur. Oyuncu bağlantıyı kesse, uygulamayı kapatsa ya da oda kapansa da üyelik sürer; yalnız Game Master'ın
 * "Odadan at"ı bitirir (`atildi`). Kopuk oyuncu bunu sonraki bağlantısında öğrenir (`red{atildi, bitenler}`).
 */
import type { Alignment } from '../../rules/alignment';
import type { SavedCharacter } from '../../rules/builder';
import { currentStatus, type OlumKaydi } from '../../rules/characterRest';
import { KADRO_DURUMLARI, kadroOf, kadroYaz, oldur, type KadroDurumu } from '../../rules/kadro';
import { DUDUKLER, dudukDefteri, dudukGirisi, eskiIzin, izinNormal, type DudukDefteri } from '../../rules/duduk';
import { yoldasNormal } from '../../rules/yoldas';
import { sirMi } from './cihaz';

/** Alignment'ın başlangıç katkılarını belirleyen kâğıt alanları (alt sınıf değişince kural güncellemesi için). */
const KAYNAK = ['classId', 'subclassId', 'backgroundId', 'raceId', 'lineageId', 'celestialAwakening', 'level'] as const;
export type UyelikDegeri = { hizalanma: Alignment; kaynak: Partial<Pick<SavedCharacter['sheet'], (typeof KAYNAK)[number]>> };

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
  /** Süren üyelikte karakterin bu odadaki son Alignment'ı: kopya çekilip (ya da oda kapanıp) yeniden gönderilince başka yerde değişmiş değer geçmez. */
  deger?: UyelikDegeri;
  /** Görev KADRO-YEDEK: karakterin bu odadaki son kadro durumu ve (ölüyse) ölüm kaydı; aynı amaçla. */
  kadro?: KadroDurumu;
  olum?: OlumKaydi;
  /** Görev YOLDAS-DUDUK: Game Master'ın bu odada verdiği yoldaş izni ve karakterin düdükleri; aynı amaçla. */
  duduk?: DudukDefteri;
}

export const UYELIK_AZAMI = 300;
/** Bir cihazın katılırken gösterebileceği üyelik numarası sayısı (karakter başına birden çok oda). */
export const UYELIK_KANIT_AZAMI = 300;
export const uyelikNoMu = sirMi;

const s = (v: unknown): v is string => typeof v === 'string';
const nesne = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const degerMi = (v: unknown): v is UyelikDegeri => nesne(v) && nesne(v.kaynak) && nesne(v.hizalanma) && nesne(v.hizalanma.eksenler) && nesne(v.hizalanma.baslangic) && Array.isArray(v.hizalanma.gunluk);

/** Kopyanın saklanacak değeri (hizalanması yoksa yok). */
export const uyelikDegeri = (c: SavedCharacter): UyelikDegeri | undefined => c.hizalanma && {
  hizalanma: c.hizalanma, kaynak: Object.fromEntries(KAYNAK.flatMap((k) => (c.sheet[k] === undefined ? [] : [[k, c.sheet[k]]]))),
};
/** Saklı değerin karakteri: yeniden gönderilen kâğıdın, odadaki son Alignment ve onun kaynaklarıyla hâli. */
export function degerKarakteri(c: SavedCharacter, d: UyelikDegeri): SavedCharacter {
  const sheet = { ...c.sheet } as Record<string, unknown>;
  for (const k of KAYNAK) delete sheet[k];
  return { ...c, sheet: { ...sheet, ...d.kaynak } as unknown as SavedCharacter['sheet'], hizalanma: d.hizalanma };
}

/** Görev KADRO-YEDEK, YOLDAS-DUDUK: kopyanın kadro durumu, izinleri ve düdükleri deftere. */
export function kadroIsle(x: UyelikKaydi, c: SavedCharacter): UyelikKaydi {
  const { olum: _o, ...r } = x;
  return { ...r, kadro: kadroOf(c), ...(c.status?.dead && c.status.olum ? { olum: c.status.olum } : {}), duduk: dudukDefteri(c) };
}
/**
 * Yeniden gönderilen kopyanın kadro durumu, yoldaş izni ve düdükleri odadaki son değerden (başka odada ya da oda dışında değişmiş olabilir). Odada ölen
 * karakter yalnız o odanın Game Master'ıyla döner; başka yerde ölen karakter ölü kalır.
 */
export function kadroKarakteri(c0: SavedCharacter, x: UyelikKaydi | undefined, zaman: string): SavedCharacter {
  const c = dudukGirisi(c0, x?.duduk);
  if (!x?.kadro || c.status?.dead) return c;
  return x.kadro === 'olu' ? oldur(c, currentStatus(c.sheet, c.status), x.olum ?? { zaman, neden: 'savas' }) : kadroYaz(c, x.kadro === 'yedek');
}
const olumMi = (v: unknown): v is OlumKaydi => nesne(v) && s(v.zaman) && s(v.neden);

/** Eski defterdeki yoldaş listesi (`yoldaslar`) izin olur: onları Game Master vermişti. */
function defterNormal(x: { duduk?: unknown; yoldaslar?: unknown }): { duduk?: DudukDefteri } {
  const d = nesne(x.duduk) ? x.duduk : null;
  const izin = d ? izinNormal(d.yoldasIzni) : eskiIzin(yoldasNormal(x.yoldaslar));
  if (!d && !izin) return {};
  return { duduk: { ...(izin ? { yoldasIzni: izin } : {}), ...(d && Array.isArray(d.dudukler) ? { dudukler: d.dudukler.filter((id): id is string => s(id) && !!DUDUKLER[id]) } : {}) } };
}
export function uyelikNormal(v: unknown): UyelikKaydi[] {
  if (!Array.isArray(v)) return [];
  const out: UyelikKaydi[] = [];
  for (const x of v as Array<Partial<Record<keyof UyelikKaydi, unknown>> | null>) {
    if (!x || typeof x !== 'object' || !uyelikNoMu(x.no) || !s(x.karakterId) || out.some((o) => o.no === x.no)) continue;
    out.push({
      no: x.no, karakterId: x.karakterId, karakterAd: s(x.karakterAd) ? x.karakterAd.slice(0, 60) : '?', uyeId: s(x.uyeId) ? x.uyeId : '', uyeAd: s(x.uyeAd) ? x.uyeAd.slice(0, 40) : '?',
      ...(s(x.oyuncuId) ? { oyuncuId: x.oyuncuId } : {}), zaman: s(x.zaman) ? x.zaman : '', ...(s(x.atildi) ? { atildi: x.atildi } : {}), ...(x.iletildi === true ? { iletildi: true as const } : {}),
      ...(!s(x.atildi) && degerMi(x.deger) ? { deger: x.deger } : {}),
      ...(!s(x.atildi) && KADRO_DURUMLARI.includes(x.kadro as KadroDurumu) ? { kadro: x.kadro as KadroDurumu, ...(olumMi(x.olum) ? { olum: x.olum } : {}) } : {}),
      ...(!s(x.atildi) ? defterNormal(x) : {}),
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
    const { deger, kadro: _k, olum: _o, duduk, ...r } = { ...o, ...x }, kad = x.kadro ? x : o;
    const surer = { ...(deger ? { deger } : {}), ...(duduk ? { duduk } : {}), ...(kad?.kadro ? { kadro: kad.kadro, ...(kad.olum ? { olum: kad.olum } : {}) } : {}) };
    m.set(x.no, { ...r, ...(atildi ? { atildi } : surer), ...(o?.iletildi || x.iletildi ? { iletildi: true as const } : {}) });
  }
  return uyelikKirp([...m.values()]);
}

export const surenUyelikler = (d: readonly UyelikKaydi[]): UyelikKaydi[] => d.filter((x) => !x.atildi);
/** Atıldı ama oyuncunun cihazı henüz öğrenmedi. */
export const bekleyenAtilanlar = (d: readonly UyelikKaydi[]): UyelikKaydi[] => d.filter((x) => x.atildi && !x.iletildi);

/** Verilen numaraların üyeliği biter. */
export const uyelikBitir = (d: readonly UyelikKaydi[], nolar: ReadonlySet<string>, zaman: string, iletildi = false): UyelikKaydi[] =>
  d.map((x) => { if (!nolar.has(x.no)) return x; const { deger: _d, kadro: _k, olum: _o, duduk: _y, ...r } = x; return { ...r, atildi: x.atildi ?? zaman, ...(iletildi ? { iletildi: true as const } : {}) }; });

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
