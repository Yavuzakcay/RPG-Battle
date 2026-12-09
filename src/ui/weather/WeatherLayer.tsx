/**
 * HAVA-H1 (sürümsüz, yalnız görsel): Game Master'ın seçtiği hava (`map.weather`). Harita efekt tuvalinin hemen üstünde,
 * ızgaranın ve jetonların altında; dokunmayı engellemez. Kesintisiz döşenen dokunun 2–3 katmanı CSS transform ile kayar
 * (React yeniden çizimi yok), katman yalnız kamera penceresi kadar (+ bir karo). Doku `public/hava/` (HAVA-H2: siyah zeminli
 * webp, screen karışımı; karo oranı dokudan); yüklenemezse katman çizilmez. Fırtınada şimşek (HAVA-H3) motorun şimşek
 * olaylarından (`strikes`): kısa beyaz parlama + sırayla dönen şimşek görseli. Animasyon kapalıyken (ayar, hareketi azalt,
 * sekme gizli) tek sabit kare, şimşek yok. Savaş parçasından ayrı, tembel yüklenen parça; sprite'lar public/'ten tembel.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { layerPlans, lightningSprite, weatherDef, weatherOpacity, weatherSprite, type WeatherDef } from '../../map/weather';
import './weather.css';

export interface WeatherWindow { x: number; y: number; w: number; h: number }

/** Doku: hazır sprite yüklenince adresi; yüklenemezse null (katman yok). */
function useTexture(def: WeatherDef | null, base: string): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    setUrl(null);
    const file = def ? weatherSprite(def) : null;
    if (!file) return;
    let live = true;
    const img = new Image();
    img.onload = () => { if (live) setUrl(`${base}${file}`); };
    img.src = `${base}${file}`;
    return () => { live = false; };
  }, [def, base]);
  return url;
}

/**
 * Görev HAVA-H3: şimşek parlaması motorun şimşek olaylarından (`strikes`: savaş günlüğündeki şimşek sayısı). Katman açıldığında
 * var olan sayı parlatmaz (kayıt yükleme); yalnız sonradan gelen çakış. Tarayıcı zamanlayıcısı yok.
 */
function useFlash(strikes: number, animate: boolean): number {
  const seen = useRef(strikes);
  return animate && strikes > seen.current ? strikes : 0;
}

/** HAVA-H3-EK: tavan altı maskesi (`weatherMask.ts`): CSS `mask-image`; `size` dünya katmanının piksel boyu (kamera), yoksa kutu. */
export interface WeatherMask { image: string; size: { w: number; h: number } | null }

export default function WeatherLayer(props: { weather?: string | null; win: WeatherWindow | null; animate: boolean; base: string; strikes?: number; mask?: WeatherMask | null }) {
  const def = weatherDef(props.weather);
  const tex = useTexture(def, props.base);
  const flashes = useFlash(props.strikes ?? 0, props.animate);
  if (!def) return null;
  const blend = def.karisim;
  const box: CSSProperties = props.win
    ? { left: props.win.x, top: props.win.y, width: props.win.w, height: props.win.h }
    : { left: 0, top: 0, width: '100%', height: '100%' };
  if (props.mask) {
    const size = props.mask.size ? `${props.mask.size.w}px ${props.mask.size.h}px` : '100% 100%';
    const pos = props.win && props.mask.size ? `${-props.win.x}px ${-props.win.y}px` : '0 0';
    Object.assign(box, { maskImage: props.mask.image, WebkitMaskImage: props.mask.image, maskSize: size, WebkitMaskSize: size,
      maskPosition: pos, WebkitMaskPosition: pos, maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat' });
  }
  const bolt = def.simsek && flashes > 0 ? lightningSprite(def, flashes) : null;
  return (
    <div className="weather-box" style={box} aria-hidden="true" data-weather={props.weather ?? ''}>
      <div className={`weather-group blend-${blend}`} style={{ opacity: weatherOpacity(def) }}>
        {tex && layerPlans(def).map((p, i) => {
          const still = !props.animate;
          const x = {
            left: -p.tile, top: -p.tileH, right: 0, bottom: 0,
            '--wtile': `${p.tile}px`,
            ...(p.xSec && !still ? { animation: `weather-x${p.xDir < 0 ? '-neg' : ''} ${p.xSec}s linear infinite` } : {}),
          };
          const y = {
            backgroundImage: `url(${tex})`, backgroundSize: `${p.tile}px ${p.tileH}px`,
            '--wtile': `${p.tileH}px`,
            ...(p.ySec && !still ? { animation: `weather-y${p.yDir < 0 ? '-neg' : ''} ${p.ySec}s linear infinite` } : {}),
          };
          return <div key={i} className="weather-slide" style={x as CSSProperties}><div className="weather-tile" style={y as CSSProperties} /></div>;
        })}
      </div>
      {def.simsek && flashes > 0 && (
        <div key={flashes} className="weather-strike"
          style={{ '--wflash': String(def.simsek.parlama), '--wbolt': String(def.simsek.opaklik), '--wms': `${def.simsek.sureMs}ms` } as CSSProperties}>
          <div className="weather-flash" />
          {bolt && <div className={`weather-bolt at-${(flashes - 1) % 3}`} style={{ backgroundImage: `url(${props.base}${bolt})` }} />}
        </div>
      )}
    </div>
  );
}
