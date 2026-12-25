/**
 * CANAVAR-GORSEL (yalnız görünüm): piksel sanatı olmayan canavar jetonları. Liste kesim verisinden okunur
 * (`data/canavar-sayfalar.json` `sayfalar[].kimlik`): yeni sayfa eklenince burada değişiklik gerekmez.
 * Uyku görselleri (`<kimlik>-uyku`) eski piksel çizimdir, listeye girmez.
 */
import type { CSSProperties } from 'react';
import { sayfalar } from '../../data/canavar-sayfalar.json';

const SOFT = new Set<string | null>(sayfalar.flatMap((s) => s.kimlik as Array<string | null>));

/** `monsters/<kimlik>.webp` yeni (yumuşak) çizim mi. */
export function isSoftToken(src: string | null | undefined): boolean {
  const m = src ? /(?:^|\/)monsters\/([^/]+)\.webp$/.exec(src) : null;
  return !!m && SOFT.has(m[1] as string);
}

/** Yumuşak çizimde satır içi `image-rendering: auto` (vitrinin piksel kuralını ezer); eski jetonda undefined. */
export const softStyle = (src: string | null | undefined): CSSProperties | undefined => (isSoftToken(src) ? { imageRendering: 'auto' } : undefined);
