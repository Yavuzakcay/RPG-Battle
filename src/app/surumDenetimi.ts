/**
 * Görev SAGLAMLIK: açık sayfa yayındaki sürüm mü? Ana dosyanın adı içeriğinden türediği için (tembel parçaların adları da
 * içine yazılı) yayındaki index.html'in ana dosyası açık sayfanınkiyle aynıysa sürüm aynıdır. Hafif: ana parçada, içe aktarması yok.
 */
import type { SurumDurumu } from './parcaYukle';
export type { SurumDurumu };

/** index.html metnindeki ana modülün yolu (`/assets/index-….js`); bizim sayfamız değilse null (ör. kablosuz ağ giriş sayfası). */
export function anaDosya(html: string): string | null {
  for (const [etiket] of html.matchAll(/<script\b[^>]*>/g)) {
    const src = /\btype="module"/.test(etiket) ? /\bsrc="([^"]+)"/.exec(etiket)?.[1] : undefined;
    if (src) return src;
  }
  return null;
}

const dosyaAdi = (yol: string): string => yol.replace(/[?#].*$/, '').split('/').pop() ?? yol;

/** Açık sayfanın ana dosyası (yalnız adı); geliştirme sunucusunda `main.tsx`. */
export function calisanDosya(doc: Pick<Document, 'querySelector'> = document): string | null {
  const src = doc.querySelector('script[type="module"][src]')?.getAttribute('src');
  return src ? dosyaAdi(src) : null;
}

const ZAMAN_ASIMI_MS = 8000;
/** Art arda düşen parçalar tek denetimi paylaşır. */
const TAZE_MS = 1500;
let son: { z: number; p: Promise<SurumDurumu> } | null = null;

async function sor(fetchFn: typeof fetch, calisan: string | null, sureMs: number): Promise<SurumDurumu> {
  const kes = new AbortController();
  const zaman = setTimeout(() => kes.abort(), sureMs);
  try {
    const r = await fetchFn(import.meta.env.BASE_URL, { cache: 'no-store', signal: kes.signal });
    const yayin = r.ok ? anaDosya(await r.text()) : null;
    if (!yayin || !calisan) return 'ulasilamadi';
    return dosyaAdi(yayin) === calisan ? 'ayni' : 'yeni';
  } catch {
    return 'ulasilamadi';
  } finally {
    clearTimeout(zaman);
  }
}

export function surumDurumu(sureMs = ZAMAN_ASIMI_MS, fetchFn: typeof fetch = fetch): Promise<SurumDurumu> {
  if (!son || Date.now() - son.z > TAZE_MS) son = { z: Date.now(), p: sor(fetchFn, calisanDosya(), sureMs) };
  return son.p;
}
