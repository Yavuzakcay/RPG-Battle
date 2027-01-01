/**
 * Görev BAGISIK-TEPKI: çalışan büyü komutunun kapsamı (yaprak modül). Bağışık yaratığın hasarı komutun sonunda silinir
 * (`bossSavunma.ts` `spellImmuneFilter`); büyünün içinde hasara verilen tepki bağışıklığı buradan sorar. Seviye süzgeçle aynı
 * sırayla: ilk harcanan slotun (slotsuz ve yinelenen büyüde yapımın) seviyesi, yoksa komutun kendi seviyesi.
 */
interface Kapsam { /** METIN-DUZELT PR G (212): büyücünün o anki yeri. */ yer?: { col: number; row: number }; hexFt?: number; yapan: string; yedek: number | null; seviye: number | null; /** GLARGIN-MIDE (229+) */ ad?: string; secim?: string; dezler?: string[]; dez?: boolean }
let kapsam: Kapsam | null = null;

/** Kapsamı açar; dönen önceki değer `buyuKapsamiKapat` ile geri yüklenir (iç komutlar). */
export const buyuKapsamiAc = (yapan: string, yedek: number | null, /** KUCUK-MOTOR 2 (199+): bu büyünün hedefleri kurtulmayı dezavantajlı atar (turun ilk büyüsü; paket `turIlkBuyu`). */ dez = false, /** KATALOG-GUC (218+): kurtulmayı dezavantajlı atan yaratıklar (Çürütme). */ dezler?: string[]): Kapsam | null => { const once = kapsam; kapsam = { yapan, yedek, seviye: null, ...(dez ? { dez } : {}), ...(dezler?.length ? { dezler } : {}) }; return once; };
export const buyuKapsamiKapat = (once: Kapsam | null): void => { kapsam = once; };
/** Slot harcanınca (`slots.ts`): kapsamdaki ilk seviye geçerli. */
export const buyuSeviyesiYaz = (yapan: string, seviye: number): void => { if (kapsam?.yapan === yapan) kapsam.seviye ??= seviye; };
/** Bu yaratığın şu an yaptığı büyünün seviyesi (cantrip 0); büyü komutu değilse null. */
export const buyuSeviyesi = (yapan: string): number | null => (kapsam?.yapan === yapan ? kapsam.seviye ?? kapsam.yedek : null);
/** KUCUK-MOTOR 2 (199+): çalışan büyünün, yapandan başkasının attığı kurtulmaya dezavantajı var mı (kaynak biliniyorsa yapanın kendisi olmalı). */
export const buyuDezavantaji = (atan: string | undefined, kaynak: string | undefined): boolean => !!kapsam && (!!kapsam.dez || (atan !== undefined && !!kapsam.dezler?.includes(atan))) && atan !== undefined && atan !== kapsam.yapan && (kaynak === undefined || kaynak === kapsam.yapan);
/** GLARGIN-MIDE (229+): kapsamdaki büyünün adı ve seçimi (`commands.ts` yazar; hasar tepkisi Glargin'in midesine sorar). */
export const buyuAdiYaz = (ad: string | undefined, secim: string | undefined): void => { if (kapsam) { kapsam.ad = ad; kapsam.secim = secim; } };
/** METIN-DUZELT PR G (212+): büyücünün yeri (`commands.ts` yazar; durumu görmeyen hasar tepkisi okur). */
export const buyuYeriYaz = (yer: { col: number; row: number } | undefined, hexFt: number): void => { if (kapsam && yer) { kapsam.yer = yer; kapsam.hexFt = hexFt; } };
export const suregidenBuyu = (): { yapan: string; ad?: string; secim?: string; yer?: { col: number; row: number }; hexFt?: number } | null => kapsam;
