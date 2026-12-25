/**
 * CANAVAR-GORSEL (yalnız görünüm): canavar jetonları (`monsters/<kimlik>.webp`, uyuyan `-uyku` jetonları dahil) piksel sanatı değil,
 * yumuşak çizimdir. Piksel kalan dosyalar kesim verisinin kısa `eski` listesinde (`data/canavar-sayfalar.json`; test diskle
 * karşılaştırır): ana parçaya yalnız bu liste girer, yeni sayfa eklenince burada değişiklik gerekmez.
 */
import type { CSSProperties } from 'react';
import { eski } from '../../data/canavar-sayfalar.json';

const PIXEL = new Set<string>(eski);

/** `monsters/<kimlik>.webp` yumuşak çizim mi. */
export function isSoftToken(src: string | null | undefined): boolean {
  const m = src ? /(?:^|\/)monsters\/([^/]+)\.webp$/.exec(src) : null;
  return !!m && !PIXEL.has(m[1]!);
}

/** Yumuşak çizimde satır içi `image-rendering: auto` (vitrinin piksel kuralını ezer); eski jetonda undefined. */
export const softStyle = (src: string | null | undefined): CSSProperties | undefined => (isSoftToken(src) ? { imageRendering: 'auto' } : undefined);
