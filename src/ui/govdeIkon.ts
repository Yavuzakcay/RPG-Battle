/**
 * Görev ALTSINIF-GOVDE-IKON (yalnız görünüm): alt sınıfın gövde (zırh/cüppe) ikonları, eşya evresi L6 ve L7 (karakter seviyesi değil).
 * Veri `data/govde-ikon.json` (üretilir: `python -X utf8 scripts/altsinif-govde-ikon.py`; düzen `data/silah-govde-ikon-esleme.json`),
 * dosyalar `public/esya/govde/` (256 px) ve `public/esya/govde/kucuk/` (96 px). Kaydı olmayan alt sınıf için `null`: L6–L7'de sınıfın
 * genel gövde ikonu kullanılır (L1–L7 genel ikonlar henüz kesilmedi). Kurallara ve kayda dokunmaz.
 */
import data from '../../data/govde-ikon.json';

export type GovdeKademe = 'l6' | 'l7';
export const GOVDE_KADEMELERI: readonly GovdeKademe[] = ['l6', 'l7'];

type Kayit = Partial<Record<GovdeKademe, string | null>>;
const IKONLAR = (data as { ikonlar: Record<string, Record<string, Kayit>> }).ikonlar;

/** Alt sınıfın L6/L7 gövde ikonları (`public/` yolu, 256 px); kaydı yoksa `null`. */
export function govdeIkonlari(classId: string, subclassId: string | undefined): Record<GovdeKademe, string> | null {
  const k = subclassId ? IKONLAR[classId]?.[subclassId] : undefined;
  if (!k?.l6 || !k.l7) return null;
  return { l6: k.l6, l7: k.l7 };
}

/** 96 px kopyanın yolu (`esya/govde/x.webp` → `esya/govde/kucuk/x.webp`). */
export function govdeKucuk(yol: string): string {
  return yol.replace(/^esya\/govde\//, 'esya/govde/kucuk/');
}

/** Gövde ikonu olan bütün alt sınıflar (sınıf → alt sınıf kimlikleri). */
export function govdeIkonluAltSiniflar(): Record<string, string[]> {
  return Object.fromEntries(Object.entries(IKONLAR).map(([c, m]) => [c, Object.keys(m)]));
}
