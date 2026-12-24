/**
 * Görev BAGISIK-TEPKI: çalışan büyü komutunun kapsamı (yaprak modül). Bağışık yaratığın hasarı komutun sonunda silinir
 * (`bossSavunma.ts` `spellImmuneFilter`); büyünün içinde hasara verilen tepki bağışıklığı buradan sorar. Seviye süzgeçle aynı
 * sırayla: ilk harcanan slotun (slotsuz ve yinelenen büyüde yapımın) seviyesi, yoksa komutun kendi seviyesi.
 */
interface Kapsam { yapan: string; yedek: number | null; seviye: number | null }
let kapsam: Kapsam | null = null;

/** Kapsamı açar; dönen önceki değer `buyuKapsamiKapat` ile geri yüklenir (iç komutlar). */
export const buyuKapsamiAc = (yapan: string, yedek: number | null): Kapsam | null => { const once = kapsam; kapsam = { yapan, yedek, seviye: null }; return once; };
export const buyuKapsamiKapat = (once: Kapsam | null): void => { kapsam = once; };
/** Slot harcanınca (`slots.ts`): kapsamdaki ilk seviye geçerli. */
export const buyuSeviyesiYaz = (yapan: string, seviye: number): void => { if (kapsam?.yapan === yapan) kapsam.seviye ??= seviye; };
/** Bu yaratığın şu an yaptığı büyünün seviyesi (cantrip 0); büyü komutu değilse null. */
export const buyuSeviyesi = (yapan: string): number | null => (kapsam?.yapan === yapan ? kapsam.seviye ?? kapsam.yedek : null);
