/**
 * ALT-SINIF-KAPI-6: Serüven'de karakter başına alt sınıf yuvaları (DECISIONS.md ALT-SINIF-KAPI-6). Saf modül.
 *
 * - Her sınıfın bir alt sınıf yuvası var; ana (ilk) sınıfın yuvası hep açık.
 * - En çok 2 ek yuva (ana dahil en çok `MAX_CLASSES` sınıf); ek yuva bir "yuva açma yeri"nde (`data/alt-sinif-yuva-yerleri.json`)
 *   bir kez açılır ve kalıcıdır (ölüm, mentorun/eşyanın gitmesi kapatmaz). X sınıfının yuvası yalnız X'in alt sınıfını tutar.
 * - Açılan alt sınıflar (kapıdan geçilen ya da oluşturucuda seçilen) karakterde kalıcıdır; yuvaya atama savaş dışında serbest.
 * - Kayıt `SeruvenState.altSinifYuva` (üye → kayıt). Etkin durum = kayıt ∪ sayfadan türetilen (oluşturucudan gelen alt sınıflar
 *   açık, alt sınıfı dolu ek sınıfın yuvası açık): eski Serüven kayıtları göçsüz açılır.
 */
import veri from '../../data/alt-sinif-yuva-yerleri.json';
import { MAX_CLASSES } from '../app/limits';
import { classesOf } from '../rules/mcHook';
import type { CharacterSheet } from '../rules/stats';

export interface YuvaYeri {
  id: string; ad: { tr: string; en: string };
  /** Koşullar (hepsi isteğe bağlı): parti bu sayfada / düğümde, bayrak açık. */
  sayfa?: string; dugum?: string; bayrak?: string;
}
export const YUVA_VERISI = veri as unknown as { surum: number; yerler: YuvaYeri[] };
/** Ana sınıf dışında en çok açılabilecek yuva sayısı (çoklu sınıf sınırıyla aynı). */
export const EK_YUVA_EN_COK = MAX_CLASSES - 1;
/** Oluşturucudan gelen ek yuvanın yer işareti. */
export const OLUSTURUCU_YERI = 'olusturucu';

/** Üyenin kalıcı yuva kaydı. `acik`: açılmış alt sınıflar (`sınıf/alt sınıf`); `ek`: açılmış ek yuvalar (sınıf + açıldığı yer). */
export interface UyeYuva { acik: string[]; ek: Array<{ sinif: string; yer: string }> }

export const acikAnahtar = (sinif: string, altSinif: string): string => `${sinif}/${altSinif}`;

/** Etkin kayıt: saklanan ∪ sayfadan türetilen (oluşturucudan gelen ya da kapıdan yazılmış alt sınıflar). */
export function etkinYuva(kayit: UyeYuva | undefined, sheet: CharacterSheet): UyeYuva {
  const acik = new Set(kayit?.acik ?? []);
  const ek = [...(kayit?.ek ?? [])];
  classesOf(sheet).forEach((c, i) => {
    if (!c.subclassId) return;
    acik.add(acikAnahtar(c.classId, c.subclassId));
    if (i > 0 && !ek.some((x) => x.sinif === c.classId)) ek.push({ sinif: c.classId, yer: OLUSTURUCU_YERI });
  });
  return { acik: [...acik], ek };
}

/** Sınıfın yuvası açık mı (ana sınıf hep). */
export function yuvaAcik(y: UyeYuva, sheet: CharacterSheet, sinif: string): boolean {
  const list = classesOf(sheet);
  if (list[0]?.classId === sinif) return true;
  return y.ek.some((x) => x.sinif === sinif);
}

/** Sınıfın açılmış alt sınıfları. */
export const acikAltSiniflar = (y: UyeYuva, sinif: string): string[] =>
  y.acik.filter((k) => k.startsWith(`${sinif}/`)).map((k) => k.slice(sinif.length + 1));

/** Sayfada sınıfın şimdiki alt sınıfı. */
export const yuvadaki = (sheet: CharacterSheet, sinif: string): string | undefined =>
  classesOf(sheet).find((c) => c.classId === sinif)?.subclassId;

/** Sınıfın alt sınıfını yazar (tek sınıfta `subclassId`; çoklu sınıfta `classes[i]`, ilk sınıfta aynası `subclassId`). */
export function withClassSubclass(sheet: CharacterSheet, sinif: string, altSinif: string | undefined): CharacterSheet {
  const list = sheet.classes;
  if (!list || list.length < 2) {
    if (sheet.classId !== sinif) return sheet;
    const next = { ...sheet, subclassId: altSinif };
    if (altSinif === undefined) delete next.subclassId;
    return next;
  }
  const classes = list.map((x) => {
    if (x.classId !== sinif) return x;
    const y = { ...x, subclassId: altSinif };
    if (altSinif === undefined) delete y.subclassId;
    return y;
  });
  const next = { ...sheet, classes, subclassId: classes[0]!.subclassId };
  if (next.subclassId === undefined) delete next.subclassId;
  return next;
}

/** Yuva açma yerinin koşulları şimdi tutuyor mu. */
export function yerUygun(state: { page: string; at: string; flags: string[] }, yer: YuvaYeri): boolean {
  if (yer.sayfa && state.page !== yer.sayfa) return false;
  if (yer.dugum && state.at !== yer.dugum) return false;
  if (yer.bayrak && !state.flags.includes(yer.bayrak)) return false;
  return true;
}

/** Ek yuva açmanın engeli (yoksa null). */
export function yuvaAcmaSorunu(state: { page: string; at: string; flags: string[] }, y: UyeYuva, sheet: CharacterSheet, sinif: string, yerId: string,
  yerler: readonly YuvaYeri[] = YUVA_VERISI.yerler): string | null {
  const list = classesOf(sheet);
  const i = list.findIndex((c) => c.classId === sinif);
  if (i < 0) return 'Karakterin bu sınıfı yok.';
  if (i === 0) return 'Ana sınıfın yuvası her zaman açık.';
  if (y.ek.some((x) => x.sinif === sinif)) return 'Bu sınıfın yuvası zaten açık.';
  if (y.ek.length >= EK_YUVA_EN_COK) return `En çok ${EK_YUVA_EN_COK} ek yuva açılır.`;
  const yer = yerler.find((x) => x.id === yerId);
  if (!yer) return 'Yuva açma yeri yok.';
  if (y.ek.some((x) => x.yer === yerId)) return 'Bu yerde bu karakter için yuva zaten açıldı.';
  if (!yerUygun(state, yer)) return 'Parti yuva açma yerinde değil.';
  return null;
}

/** Şimdi kullanılabilir yuva açma yerleri (arayüz). */
export const uygunYerler = (state: { page: string; at: string; flags: string[] }, y: UyeYuva, yerler: readonly YuvaYeri[] = YUVA_VERISI.yerler): YuvaYeri[] =>
  yerler.filter((x) => yerUygun(state, x) && !y.ek.some((e) => e.yer === x.id));
