/**
 * Görev ALTSINIF-GOVDE-IKON + GOVDE-IKON-GENEL (yalnız görünüm): gövde (zırh/cüppe) ikonları. L1–L7 karakter seviyesi değil,
 * gövde eşyasının evresi (eşya evre sistemi gelince bağlanır). Alt sınıfın kendi L6/L7'si, yoksa sınıfın genel L6/L7'si (yedek).
 * Veri `data/govde-ikon.json` (üretilir: `python -X utf8 scripts/altsinif-govde-ikon.py`; düzen `data/silah-govde-ikon-esleme.json`):
 * `ikonlar` sınıf → alt sınıf → {l6, l7}, `genel` sınıf → {l1..l7}, `ekler` alt sınıf olmayan sahipler (Kanarya yoldaşı).
 * Dosyalar `public/esya/govde/` (256 px) ve `public/esya/govde/kucuk/` (96 px). Kurallara ve kayda dokunmaz.
 */
import data from '../../data/govde-ikon.json';

export type GovdeKademe = 'l6' | 'l7';
export const GOVDE_KADEMELERI: readonly GovdeKademe[] = ['l6', 'l7'];
export type GovdeEvre = 'l1' | 'l2' | 'l3' | 'l4' | 'l5' | 'l6' | 'l7';
export const GOVDE_EVRELERI: readonly GovdeEvre[] = ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7'];

type Kayit = Partial<Record<GovdeEvre, string | null>>;
const VERI = data as { ikonlar: Record<string, Record<string, Kayit>>; genel?: Record<string, Kayit>; ekler?: Record<string, Record<string, Kayit>> };
const IKONLAR = VERI.ikonlar;
const GENEL = VERI.genel ?? {};
const EKLER = VERI.ekler ?? {};

/**
 * Alt sınıfın L6/L7 gövde ikonları (`public/` yolu, 256 px): kendi çizimi, yoksa sınıfın genel L6/L7'si.
 * Alt sınıfsız istek, alt sınıf olmayan sahip (`ekler`) ya da genel ikonu olmayan sınıf `null`.
 */
export function govdeIkonlari(classId: string, subclassId: string | undefined): Record<GovdeKademe, string> | null {
  if (!subclassId) return null;
  const k = IKONLAR[classId]?.[subclassId];
  if (k?.l6 && k.l7) return { l6: k.l6, l7: k.l7 };
  if (EKLER[classId]?.[subclassId]) return null;
  const g = GENEL[classId];
  return g?.l6 && g.l7 ? { l6: g.l6, l7: g.l7 } : null;
}

/** Sınıfın genel gövde ikonları L1–L7 (eşya evreleri); yoksa `null`. */
export function govdeGenel(classId: string): Record<GovdeEvre, string> | null {
  const g = GENEL[classId];
  if (!g || GOVDE_EVRELERI.some((e) => !g[e])) return null;
  return Object.fromEntries(GOVDE_EVRELERI.map((e) => [e, g[e]!])) as Record<GovdeEvre, string>;
}

/** 96 px kopyanın yolu (`esya/govde/x.webp` → `esya/govde/kucuk/x.webp`). */
export function govdeKucuk(yol: string): string {
  return yol.replace(/^esya\/govde\//, 'esya/govde/kucuk/');
}

/** Kendi gövde ikonu olan bütün alt sınıflar (sınıf → alt sınıf kimlikleri). */
export function govdeIkonluAltSiniflar(): Record<string, string[]> {
  return Object.fromEntries(Object.entries(IKONLAR).map(([c, m]) => [c, Object.keys(m)]));
}
