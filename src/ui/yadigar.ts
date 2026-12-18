/**
 * Görev YADIGAR-IKON (yalnız görünüm ve bilgi; mekanik yok): alt sınıf yadigârı. Veri `data/alt-sinif-yadigar.json`
 * (sınıf → alt sınıf → `subclassRelic` {ikon, ad, metin}, `ek` ikinci eşyalar, `asa` Wizard'ın 7. evre asası; `yadigar` bir
 * nadirlik adı olduğu için alan adı `subclassRelic`). Görseller `public/` altında, 96 px kopyaları aynı klasörün `kucuk/` altında.
 * Savaşa, kurala ve kayda dokunmaz; yalnız tembel parçalar (Dungeondex, oluşturucu) içe aktarır.
 */
import data from '../../data/alt-sinif-yadigar.json';

/** Yadigâr: ikon yolu (`public/`), Türkçe ad, Türkçe tema cümlesi. */
export interface SubclassRelic { ikon: string; ad: string; metin: string }
export interface YadigarKaydi { subclassRelic: SubclassRelic; ek?: SubclassRelic[]; asa?: { ikon: string; ad: string } }

const SINIFLAR = data.siniflar as Record<string, Record<string, YadigarKaydi>>;

/** Alt sınıfın yadigâr kaydı; alt sınıf seçilmemişse ya da kaydı yoksa (içe aktarılan paket) `null`. */
export function yadigarOf(classId: string, subclassId: string | undefined): YadigarKaydi | null {
  return (subclassId && SINIFLAR[classId]?.[subclassId]) || null;
}

/** 96 px kopyanın yolu (`esya/yadigar/x.webp` → `esya/yadigar/kucuk/x.webp`). */
export function yadigarKucuk(yol: string): string {
  return yol.replace(/([^/]+)$/, 'kucuk/$1');
}
