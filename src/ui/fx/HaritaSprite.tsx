/**
 * Görev UNUTULANLAR-1 PR 2 (yalnız görünüm): harita görseline çizilmiş şeyin (Sütun Harabesi gecesinin portalı) üstünde dönen sprite.
 * Yer ve ölçü harita görselinin yüzdesiyle `data/efekt-baglama.json` `haritaSprite`ta. Dönüş bozulmamış karede olur, sonra elipse
 * esnetilir (`preserveAspectRatio="none"`), bu yüzden eğik portalın içinde akar. Tembel parça; savaş ekranı efektler açıkken yükler.
 */
import type { CSSProperties } from 'react';
import veri from '../../../data/efekt-baglama.json';
import { FX } from './fxPlan';

export interface HaritaSpriteSatiri { sprite: string; kare: number; merkez: [number, number]; en: number; boy: number; egim: number; kirp: number; /** Rengi görseldeki şeye uyduran CSS filtresi. */ filtre: string; karisim: string; opaklik: number; sureMs: number }
export const haritaSpritelari = (image: string): HaritaSpriteSatiri[] => {
  const x = (veri.haritaSprite as unknown as Record<string, HaritaSpriteSatiri[] | string>)[image];
  return Array.isArray(x) ? x : [];
};

export function HaritaSprite({ image, base, mirrored, running }: { image: string; base: string; mirrored: boolean; running: boolean }) {
  return (
    <>
      {haritaSpritelari(image).map((k, i) => {
        const s = FX[k.sprite];
        if (!s) return null;
        const kenar = s.w * k.kirp, bas = k.kare * s.w + (s.w - kenar) / 2, x = mirrored ? 100 - k.merkez[0] : k.merkez[0];
        const kutu: CSSProperties = { left: `${x - k.en / 2}%`, top: `${k.merkez[1] - k.boy / 2}%`, width: `${k.en}%`, height: `${k.boy}%`, opacity: k.opaklik,
          transform: `skewY(${mirrored ? -k.egim : k.egim}deg)`, filter: k.filtre, mixBlendMode: k.karisim as CSSProperties['mixBlendMode'] };
        return (
          <svg key={i} className="harita-sprite" data-harita-sprite={k.sprite} aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" style={kutu}>
            <g className="don" style={{ animationDuration: `${k.sureMs}ms`, animationPlayState: running ? 'running' : 'paused' }}>
              <svg x="0" y="0" width="100" height="100" viewBox={`${bas} ${(s.h - kenar) / 2} ${kenar} ${kenar}`} overflow="hidden">
                <image href={`${base}${s.file}`} width={s.w * s.frames} height={s.h} preserveAspectRatio="none" />
              </svg>
            </g>
          </svg>
        );
      })}
    </>
  );
}
