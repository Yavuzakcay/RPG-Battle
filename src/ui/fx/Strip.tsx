/** Sprite şeridinin tek karesi (Görev E1); `FxLayer`'dan ayrıldı (DONUSUM-ANIM): dönüşüm çizimi de kullanır, döngüsel içe aktarma olmasın. */
import type { CSSProperties } from 'react';
import { stillFrame, type FxSprite } from './fxPlan';

const BASE = import.meta.env.BASE_URL;

/**
 * Sırası gelene dek görünmez (ilk kare beklerken durmasın). `Strip` gecikmesi olan her şeritte kendisi uygular; şerit olmayan sabit parça
 * da bunu kullanır. Yalnız görünürlük değişir: saydamlık ve karışım kipi aynı kalır. Kendi `animation`'ı olan öğede ikisi birbirini ezer.
 */
export const gelinceGor = (delay: number): CSSProperties | undefined => (delay > 0 ? { animation: `fx-appear 1ms step-end ${delay}ms backwards` } : undefined);

/** Tek şerit karesi: animasyonlu (`fx-play`, steps) ya da statik tek kare. Görsel galerisi (`src/ui/galeri/`) de kullanır. */
export function Strip({ s, x, y, w, h, animated, delay = 0, loop, hold, rotate, cx, cy, tint, outline, className, hue, style, inset = 0 }: {
  s: FxSprite; x: number; y: number; w: number; h: number; animated: boolean; delay?: number; loop?: boolean;
  /** Kuyruk E4c: tek seferlik ama kalıcı doku: kareler sırayla oynar, son karede kalır (normal tek seferlik animasyon sonunda boşa kayardı). */
  hold?: boolean;
  /** EFEKT-KESIM-2: kare iki yandan bu kadar kaynak piksel içeriden (uç uca parçada kenar saydamla karışıp çizgi bırakmaz). */
  inset?: number; rotate?: number; cx?: number; cy?: number;
  tint?: string; outline?: string; className?: string; hue?: number; style?: CSSProperties;
}) {
  const frame = stillFrame(s);
  const img: CSSProperties = animated && hold && s.frames > 1
    ? ({ '--shift': `${-s.w * (s.frames - 1)}px`, animation: `fx-play ${s.ms}ms steps(${s.frames - 1}) ${delay}ms both` } as CSSProperties)
    : animated
    ? ({ '--shift': `${-s.w * s.frames}px`, animation: `fx-play ${s.ms}ms steps(${s.frames}) ${delay}ms ${loop ? 'infinite' : 'both'}` } as CSSProperties)
    : { transform: `translateX(${-s.w * frame}px)` };
  // Animasyonlu ya da sabit: sırası gelene dek gizli.
  const box0 = gelinceGor(delay);
  // Kuyruk A2: konturlu şerit (Çizili Duvar): normal karışım + koyu gölge; açık ve koyu haritada okunur.
  const box1: CSSProperties | undefined = outline ? { ...box0, mixBlendMode: 'normal', filter: `drop-shadow(0 0 1px ${outline}) drop-shadow(0 0 2px ${outline}) drop-shadow(1px 1px 0 ${outline})` } : box0;
  // Kuyruk E2: simge sayfaları (macenta anahtarlı, saydam) normal karışımla; hue-rotate renk satırı türetir.
  const box: CSSProperties | undefined = (s.blend === 'normal' || hue || style) ? { ...box1, ...(s.blend === 'normal' ? { mixBlendMode: 'normal' } : {}), ...(hue ? { filter: `hue-rotate(${hue}deg)` } : {}), ...style } : box1;
  return (
    <svg className={`fx-e1${className ? ` ${className}` : ''}`} x={x} y={y} width={w} height={h} viewBox={`${inset} 0 ${s.w - 2 * inset} ${s.h}`} overflow="hidden" preserveAspectRatio="none"
      style={box} data-fx={s.id} data-animated={animated ? '1' : '0'}
      {...(rotate ? { transform: `rotate(${rotate} ${cx ?? x + w / 2} ${cy ?? y + h / 2})` } : {})}>
      <image href={`${BASE}${s.file}`} width={s.w * s.frames} height={s.h} preserveAspectRatio="none" style={img} filter={tint ? `url(#fx-tint-${tint.slice(1)})` : undefined} />
    </svg>
  );
}
