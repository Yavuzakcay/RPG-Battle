/**
 * HAVA-H1 (sürümsüz, yalnız görsel): Game Master'ın seçtiği hava (`map.weather`). Harita efekt tuvalinin hemen üstünde,
 * ızgaranın ve jetonların altında; dokunmayı engellemez. Kesintisiz döşenen dokunun 2–3 katmanı CSS transform ile kayar
 * (React yeniden çizimi yok), katman yalnız kamera penceresi kadar (+ bir karo). Doku `public/hava/` (H2); yoksa
 * çalışma anında tuvalde üretilen yer tutucu doku. Fırtınada şimşek parlaması (HAVA-H3) motorun şimşek olaylarından
 * (`strikes`). Animasyon kapalıyken (ayar, hareketi azalt, sekme gizli) tek sabit kare, şimşek yok.
 * Savaş parçasından ayrı, tembel yüklenen parça.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { WEATHER, layerPlans, placeholderParticles, weatherDef, weatherOpacity, weatherSprite, type PlaceholderSpec, type WeatherDef } from '../../map/weather';
import './weather.css';

export interface WeatherWindow { x: number; y: number; w: number; h: number }

/** Yer tutucu doku (siyah zeminli screen ya da saydam zeminli normal karışım), kenarda sarar: kesintisiz. */
function placeholderTexture(spec: PlaceholderSpec, blend: WeatherDef['karisim']): string | null {
  const px = WEATHER.yerTutucuPx;
  let ctx: CanvasRenderingContext2D | null = null;
  const canvas = document.createElement('canvas');
  canvas.width = px; canvas.height = px;
  try { ctx = canvas.getContext('2d'); } catch { return null; }
  if (!ctx) return null;
  if (blend === 'screen') { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, px, px); }
  for (const p of placeholderParticles(spec, px)) {
    for (const ox of [-px, 0, px]) for (const oy of [-px, 0, px]) {
      const x = p.x + ox, y = p.y + oy;
      if (x < -p.size * 2 || x > px + p.size * 2 || y < -p.size * 2 || y > px + p.size * 2) continue;
      if (spec.tur === 'bulut') {
        const g = ctx.createRadialGradient(x, y, 0, x, y, p.size);
        g.addColorStop(0, `${p.color}aa`);
        g.addColorStop(1, `${p.color}00`);
        ctx.fillStyle = g;
        ctx.fillRect(x - p.size, y - p.size, p.size * 2, p.size * 2);
      } else if (spec.tur === 'cizgi') {
        const a = (p.angle * Math.PI) / 180;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * p.size, y + Math.sin(a) * p.size);
        ctx.stroke();
      } else if (spec.tur === 'yaprak') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(x, y, p.size, p.size / 2, (p.angle * Math.PI) / 180, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(x, y, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  try { return canvas.toDataURL('image/png'); } catch { return null; }
}

/** Doku: hazır sprite yüklenirse o, yoksa (ya da yüklenemezse) yer tutucu. */
function useTexture(def: WeatherDef | null, base: string): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    setUrl(null);
    if (!def) return;
    let live = true;
    const fallback = () => { if (live) setUrl(placeholderTexture(def.yerTutucu, def.karisim)); };
    const file = weatherSprite(def.dosya);
    if (!file) { fallback(); return () => { live = false; }; }
    const img = new Image();
    img.onload = () => { if (live) setUrl(`${base}${file}`); };
    img.onerror = fallback;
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
  const flashFile = def.simsek ? weatherSprite(def.simsek.dosya) : null;
  return (
    <div className="weather-box" style={box} aria-hidden="true" data-weather={props.weather ?? ''}>
      <div className={`weather-group blend-${blend}`} style={{ opacity: weatherOpacity(def) }}>
        {tex && layerPlans(def).map((p, i) => {
          const still = !props.animate;
          const x = {
            left: -p.tile, top: -p.tile, right: 0, bottom: 0,
            '--wtile': `${p.tile}px`,
            ...(p.xSec && !still ? { animation: `weather-x${p.xDir < 0 ? '-neg' : ''} ${p.xSec}s linear infinite` } : {}),
          };
          const y = {
            backgroundImage: `url(${tex})`, backgroundSize: `${p.tile}px ${p.tile}px`,
            '--wtile': `${p.tile}px`,
            ...(p.ySec && !still ? { animation: `weather-y${p.yDir < 0 ? '-neg' : ''} ${p.ySec}s linear infinite` } : {}),
          };
          return <div key={i} className="weather-slide" style={x as CSSProperties}><div className="weather-tile" style={y as CSSProperties} /></div>;
        })}
      </div>
      {def.simsek && flashes > 0 && (
        <div key={flashes} className="weather-flash"
          style={{ '--wflash': String(def.simsek.opaklik), animationDuration: `${def.simsek.sureMs}ms`,
            ...(flashFile ? { backgroundImage: `url(${props.base}${flashFile})` } : {}) } as CSSProperties} />
      )}
    </div>
  );
}
