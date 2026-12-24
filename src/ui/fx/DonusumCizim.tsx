/**
 * Görev DONUSUM-ANIM: biçim değişimi ve diriltmenin çizimi (tembel efekt parçası; `JetonFigur` jetonun yerinde çizer). Hareket CSS'te
 * (fx.css `don-…`): süre `--sure`, bekleme `--bekle`; anlar yüzdeyle yazılı olduğundan kısa ve hızlı hâl aynı kareleri kullanır.
 * - Dönüşüm: eski figür ışıklı silüete döner, iki biçimin silüeti gittikçe hızlanarak yer değiştirir, bu sırada boy ve merkez eskiden
 *   yeniye kayar, flaş parlar, yeni biçim silüetten çıkar.
 * - Diriltme: yerde yatan karanlık figürün altından ışık yükselir, figür aydınlanır ve doğrulur (Prone kaldıysa yarı doğrulup yerde kalır).
 */
import type { CSSProperties, ReactNode } from 'react';
import { AvatarCircle } from '../Avatar';
import { isAirborne } from '../../battle/flight';
import { filterStyle, tokenFilters } from '../statusFx';
import { bossFigure } from '../tokenSize';
import type { CizimProps, FigurProps } from '../donusumDepo';
import { B, type FxSprite } from './fxPlan';
import { FLAS, ISIK, VERI } from './donusum';
import { Strip, gelinceGor } from './Strip';

/** Flaşın anı: animasyonun bu oranında başlar, bu oranı kadar sürer (en parlak karesi yeni biçimin belirdiği an). */
const FLAS_AN = { donusum: [0.6, 0.4], donus: [0.48, 0.46] } as const;
/** Yükselen ışığın süresi (diriltmenin oranı). */
const ISIK_SURE = 0.86;

const px = (n: number) => `${n.toFixed(2)}px`;
/** Merkez etrafında dönüşüm (tarayıcıdan bağımsız: `transform-origin` yok). */
const Merkez = ({ x, y, cls, children }: { x: number; y: number; cls: string; children: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}><g className={cls}><g transform={`translate(${-x} ${-y})`}>{children}</g></g></g>
);

/** Figür ve üstünde aynı figürün ışıklı silüeti (saydamlığı CSS'te). */
function Siluetli({ figur, cls }: { figur: FigurProps; cls: string }) {
  return (
    <>
      <AvatarCircle {...figur} />
      <g className={`don-isik ${cls}`} aria-hidden="true"><AvatarCircle {...figur} /></g>
    </>
  );
}

const Parca = ({ s, d, cx, y, sure, bekle, hue, cls }: { s: FxSprite; d: number; cx: number; y: number; sure: number; bekle: number; hue?: number; cls?: string }) => (
  <Strip s={{ ...s, ms: sure }} x={cx - d / 2} y={y} w={d} h={(d * s.h) / s.w} animated delay={bekle} hue={hue} className={cls} style={bekle > 0 ? gelinceGor(bekle) : undefined} />
);

export function DonusumCizim(p: CizimProps) {
  const { kayit: k, c, figur } = p;
  const zaman = { '--sure': `${k.sure}ms`, '--bekle': `${k.gecikme}ms` } as CSSProperties;
  return k.tur === 'diriltme' ? <Dirilt {...p} zaman={zaman} /> : <Degisim {...p} zaman={zaman} key={c.id} figur={figur} />;
}

function Degisim({ kayit: k, c, figur, boy, zaman }: CizimProps & { zaman: CSSProperties }) {
  const { cx, cy, r } = figur;
  const yeniBoy = figur.scale ?? 1;
  const eskiBoy = (yeniBoy * boy(k.once)) / boy(c);
  const eski: FigurProps = { ...figur, avatar: k.once.avatar, scale: eskiBoy, asleep: false, asleepFigure: null, figure: bossFigure(k.once.avatar.src), flying: isAirborne(k.once) };
  // Yatık jetonda (Prone) grup zaten dönük: merkez kayması atlanır.
  const kay = filterStyle(tokenFilters(c)).tilt ? { x: 0, y: 0 } : k.kay;
  // Flaş anında silüet yeni boya yakındır: iki boyun ortası (küçülen yaratıkta komşu altıgenleri kaplamaz).
  const d = r * (eskiBoy + yeniBoy) * VERI.flas.olcek;
  const [an, sure] = FLAS_AN[k.tur as 'donusum' | 'donus'];
  return (
    <g className={`don don-${k.tur}`} data-donusum={k.tur} data-eski={eskiBoy.toFixed(3)} data-yeni={yeniBoy.toFixed(3)}
      style={{ ...zaman, '--kx': px(kay.x), '--ky': px(kay.y), '--buyu': yeniBoy / eskiBoy, '--kucul': eskiBoy / yeniBoy } as CSSProperties}>
      <g className="don-eski"><Merkez x={cx} y={cy} cls="don-boy-eski"><Siluetli figur={eski} cls="ac" /></Merkez></g>
      <g className="don-yeni"><Merkez x={cx} y={cy} cls="don-boy-yeni"><Siluetli figur={figur} cls="kapa" /></Merkez></g>
      {FLAS && <Parca s={FLAS} d={d} cx={cx} y={cy - d / 2} sure={k.sure * sure} bekle={k.gecikme + k.sure * an} />}
    </g>
  );
}

function Dirilt({ kayit: k, c, figur, zaman }: CizimProps & { zaman: CSSProperties }) {
  const { cx, cy, r } = figur;
  const boy = figur.scale ?? 1;
  // Jetonun grubu Prone iken dönük ve küçük: ışık dik dursun diye geri alınır, son duruş (`--son…`) animasyonun içinde verilir.
  const { tilt = 0, shrink } = filterStyle(tokenFilters(c));
  const yatik = (B.jeton as { yatikDerece: number }).yatikDerece;
  const d = 2 * r * Math.max(1, boy) * VERI.isik.olcek;
  // Işığın halkası şeridin altında (karenin ≈ %84'ü): jetonun tabanına oturur.
  const y = cy + r * Math.max(1, boy) * 0.72 - d * 0.84;
  const isik = (cls: string) => ISIK && <Parca s={ISIK} d={d} cx={cx} y={y} sure={k.sure * ISIK_SURE} bekle={k.gecikme} hue={VERI.isik.hue} cls={cls} />;
  return (
    <g className="don don-diriltme" data-donusum={k.tur} data-yatik={tilt ? '1' : '0'} transform={tilt || shrink < 1 ? `translate(${cx} ${cy}) scale(${1 / shrink}) rotate(${-tilt}) translate(${-cx} ${-cy})` : undefined}
      style={{ ...zaman, '--yat': `${yatik}deg`, '--ara': tilt ? `${tilt * 0.35}deg` : '5deg', '--ara-boy': tilt ? 0.94 : 1.05, '--son': `${tilt}deg`, '--son-boy': shrink } as CSSProperties}>
      {isik('don-arka')}
      <Merkez x={cx} y={cy} cls="don-kalk"><Siluetli figur={figur} cls="nabiz" /></Merkez>
      {isik('don-on')}
    </g>
  );
}
