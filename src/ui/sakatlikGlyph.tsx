/**
 * KUCUK-ARTIKLAR-2 B2 (yalnız görünüm): kalıcı sakatlık simgesi (glif sayfası `glif-sakatlik`, `data/glif-esleme.json`:
 * `sakatlik-<kimlik>`, tanınmayan kimlikte genel `sakatlik`). Küçük boy (48 px) dosyası; büyük için `big`.
 */
import { glyphPath, hasGlyph } from './glyph/glyphs';

const BASE = import.meta.env.BASE_URL;

/** Sakatlığın glif adı (yoksa genel sakatlık; o da kesilmemişse null). */
export function sakatlikGlyphName(id: string): string | null {
  const ad = `sakatlik-${id}`;
  return hasGlyph(ad) ? ad : hasGlyph('sakatlik') ? 'sakatlik' : null;
}

/** public/ altındaki yol (BASE'siz; jeton rozeti `img` alanı bu biçimi bekler). */
export function sakatlikGlyphPath(id: string, big = false): string | undefined {
  const ad = sakatlikGlyphName(id);
  return ad ? glyphPath(ad, big) : undefined;
}

export function SakatlikGlyph({ id, size = 18, title }: { id: string; size?: number; title?: string }) {
  const p = sakatlikGlyphPath(id, size > 48);
  if (!p) return null;
  return <img className="sakatlik-glif" src={`${BASE}${p}`} width={size} height={size} alt="" title={title} aria-hidden={title ? undefined : true} draggable={false} />;
}
