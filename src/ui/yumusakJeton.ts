/**
 * CANAVAR-GORSEL (yalnız görünüm): canavar jetonları (`monsters/<kimlik>.webp`, uyuyan `-uyku` jetonları dahil) piksel sanatı değil,
 * yumuşak çizimdir. Piksel kalan dosya yok (HEX-TAKIM): kesim verisinin `eski` listesi boş (`data/canavar-sayfalar.json`; test
 * diskle karşılaştırır). Ana parçaya yalnız bu liste girer.
 */
import type { CSSProperties } from 'react';
import { eski } from '../../data/canavar-sayfalar.json';

const PIXEL = new Set<string>(eski as string[]);

/** `monsters/<kimlik>.webp` (ve Karadul'un `karadul/` biçimleri) yumuşak çizim mi. */
export function isSoftToken(src: string | null | undefined): boolean {
  const m = src ? /(?:^|\/)monsters\/([^/]+)\.webp$/.exec(src) : null;
  return /(?:^|\/)karadul\/[^/]+\.webp$/.test(src ?? '') || !!m && !PIXEL.has(m[1]!);
}

/** Yumuşak çizimde satır içi `image-rendering: auto` (vitrinin piksel kuralını ezer); eski jetonda undefined. */
export const softStyle = (src: string | null | undefined): CSSProperties | undefined => (isSoftToken(src) ? { imageRendering: 'auto' } : undefined);
