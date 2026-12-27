/**
 * Jeton figür kutusu (yalnız görünüm): tip ve çizim dikdörtgeni. Yaprak modül: `Avatar` ana parçada, ölçü tabloları
 * (`data/jeton-figur.json`, `tokenSize.ts`) yalnız savaş parçasında kalsın diye ayrı.
 */
/** Görev MORA-DENGE-VE-AD (3. iş): kırpılmış boss görselinin jeton kutusundaki figür ölçüsü (`data/token-sizes.json` `bossFigur`). */
export interface BossFigure {
  ust: number; alt: number; oran: number; rozetBosluk: number;
  /** JETON-SIGDIRMA: figürün alfa sınırı (görsel oranı: sol, üst, sağ, alt) ve jeton kutusunun katı olarak çizim eni/boyu. */
  sigdir?: { kutu: readonly [number, number, number, number]; en: number; boy: number; /** KARADUL-BICIM: jeton merkezine gelen nokta (figürün eninin oranı; yoksa ortası). */ orta?: number };
  /** KARADUL-BICIM: can çubuğu figürün ayağının hemen altında, durum rozetleri başının üstünde (`ust`/`alt` figürün gerçek sınırı). */
  ayakta?: true;
}

/** Sığdırılmış figürün görsel dikdörtgeni (SVG `image`; saydam kenar kutunun dışına taşar, figür ayak çizgisinde ve yatayda ortalı). */
export function figureRect(f: BossFigure, cx: number, cy: number, w: number): { x: number; y: number; width: number; height: number } | null {
  if (!f.sigdir) return null;
  const { kutu: [x0, y0, x1, y1], en, boy, orta = 0.5 } = f.sigdir;
  const width = (w * en) / (x1 - x0), height = (w * boy) / (y1 - y0);
  return { x: cx - w * en * orta - x0 * width, y: cy - w / 2 + w * f.ust - y0 * height, width, height };
}
