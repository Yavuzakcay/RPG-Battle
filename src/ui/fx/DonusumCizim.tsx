/**
 * Görev DONUSUM-ANIM: biçim değişimi ve diriltmenin çizimi (tembel efekt parçası; `JetonFigur` jetonun yerinde çizer). Hareket CSS'te
 * (fx.css `don-…`): süre `--sure`, bekleme `--bekle`; anlar yüzdeyle yazılı olduğundan kısa ve hızlı hâl aynı kareleri kullanır.
 * - Dönüşüm: eski figür ışıklı silüete döner, iki biçimin silüeti gittikçe hızlanarak yer değiştirir, bu sırada boy ve merkez eskiden
 *   yeniye kayar, flaş parlar, yeni biçim silüetten çıkar.
 * - Diriltme: yerde yatan karanlık figürün altından ışık yükselir, figür aydınlanır ve doğrulur (Prone kaldıysa yarı doğrulup yerde kalır).
 * - Faz geçişi: dönüşümün uzun hâli, silüet bossun renginde; flaş yerine genel efektin kendi patlaması (`donusumSuz`).
 * - Boyut: figür silüete dönmeden büyür/küçülür. Göksel Uyanış: ışık iner, figür o renkte parlar. Uyuyan ejderha: yatan figür titrer,
 *   uyanık figür basıktan doğrulur.
 */
import type { CSSProperties, ReactNode } from 'react';
import { AvatarCircle } from '../Avatar';
import { isAirborne } from '../../battle/flight';
import { filterStyle, tokenFilters } from '../statusFx';
import { ayakY, bossFigure, uzunOf } from '../tokenSize';
import type { CizimProps, FigurProps } from '../donusumDepo';
import { B, FX, type FxSprite } from './fxPlan';
import { FLAS, FLAS_AN, ISIK, VERI } from './donusum';
import { Strip, gelinceGor } from './Strip';
import { kadinOrani } from '../kadinJeton';

/** Yükselen ışığın süresi (diriltmenin oranı). */
const ISIK_SURE = 0.86;

const px = (n: number) => `${n.toFixed(2)}px`;
/** Merkez etrafında dönüşüm (tarayıcıdan bağımsız: `transform-origin` yok). */
const Merkez = ({ x, y, cls, children }: { x: number; y: number; cls: string; children: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}><g className={cls}><g transform={`translate(${-x} ${-y})`}>{children}</g></g></g>
);

/** Figür ve üstünde aynı figürün ışıklı silüeti (saydamlığı CSS'te). `renk`: silüet bu renkte (yoksa sıcak beyaz). */
function Siluetli({ figur, cls, renk }: { figur: FigurProps; cls: string; renk?: string }) {
  if (!renk) return (
    <>
      <AvatarCircle {...figur} />
      <g className={`don-isik ${cls}`} aria-hidden="true"><AvatarCircle {...figur} /></g>
    </>
  );
  const n = parseInt(renk.slice(1), 16), id = `don-renk-${renk.slice(1)}`;
  const kat = [n >> 16, (n >> 8) & 255, n & 255].map((v) => `0 0 0 0 ${(v / 255).toFixed(3)}`).join('  ');
  return (
    <>
      <AvatarCircle {...figur} />
      <g className={`don-isik renkli ${cls}`} style={{ '--renk': renk } as CSSProperties} aria-hidden="true">
        <defs><filter id={id} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`${kat}  0 0 0 1 0`} /></filter></defs>
        <g filter={`url(#${id})`}><AvatarCircle {...figur} /></g>
      </g>
    </>
  );
}

const Parca = ({ s, d, cx, y, sure, bekle, hue, cls, filtre }: { s: FxSprite; d: number; cx: number; y: number; sure: number; bekle: number; hue?: number; cls?: string; filtre?: string }) => (
  <Strip s={{ ...s, ms: sure }} x={cx - d / 2} y={y} w={d} h={(d * s.h) / s.w} animated delay={bekle} hue={hue} className={cls} style={{ ...(bekle > 0 ? gelinceGor(bekle) : {}), ...(filtre ? { filter: filtre } : {}) }} />
);

export function DonusumCizim(p: CizimProps) {
  const { kayit: k, c, figur } = p;
  const zaman = { '--sure': `${k.sure}ms`, '--bekle': `${k.gecikme}ms` } as CSSProperties;
  switch (k.tur) {
    case 'diriltme': return <Dirilt {...p} zaman={zaman} />;
    case 'boy': return <Boyut {...p} zaman={zaman} />;
    case 'uyanis': return <Uyanis {...p} zaman={zaman} />;
    case 'uyanma': return <Uyanma {...p} zaman={zaman} />;
    default: return <Degisim {...p} zaman={zaman} key={c.id} figur={figur} />;
  }
}

function Degisim({ kayit: k, c, figur, boy, zaman }: CizimProps & { zaman: CSSProperties }) {
  const { cx, cy, r } = figur;
  const yeniBoy = figur.scale ?? 1;
  // KADIN-JETON: jetonun çizimi güncel hâlin çarpanının içinde (kadın karakter hayvan biçimine geçince 1); eski figür kendi boyunda.
  const eskiBoy = (yeniBoy * boy(k.once) * kadinOrani(k.once)) / (boy(c) * kadinOrani(c));
  const eski: FigurProps = { ...figur, avatar: k.once.avatar, scale: eskiBoy, asleep: false, asleepFigure: null, figure: bossFigure(k.once.avatar.src), flying: isAirborne(k.once) };
  // Yatık jetonda (Prone) grup zaten dönük: merkez kayması atlanır.
  const kay = filterStyle(tokenFilters(c)).tilt ? { x: 0, y: 0 } : k.kay;
  // Flaş anında silüet yeni boya yakındır: iki boyun ortası (küçülen yaratıkta komşu altıgenleri kaplamaz).
  const d = r * (eskiBoy + yeniBoy) * VERI.flas.olcek;
  const flas = k.tur === 'donusum' || k.tur === 'donus' ? FLAS : null;
  const [an, sure] = FLAS_AN[k.tur as keyof typeof FLAS_AN];
  return (
    <g className={`don don-${k.tur === 'faz' ? 'donusum' : k.tur}`} data-donusum={k.tur} data-eski={eskiBoy.toFixed(3)} data-yeni={yeniBoy.toFixed(3)}
      style={{ ...zaman, '--kx': px(kay.x), '--ky': px(kay.y), '--buyu': yeniBoy / eskiBoy, '--kucul': eskiBoy / yeniBoy } as CSSProperties}>
      <g className="don-eski"><Merkez x={cx} y={cy} cls="don-boy-eski"><Siluetli figur={eski} cls="ac" renk={k.renk} /></Merkez></g>
      <g className="don-yeni"><Merkez x={cx} y={cy} cls="don-boy-yeni"><Siluetli figur={figur} cls="kapa" renk={k.renk} /></Merkez></g>
      {flas && <Parca s={flas} d={d} cx={cx} y={cy - d / 2} sure={k.sure * sure} bekle={k.gecikme + k.sure * an} />}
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

/**
 * Boyut değişimi: figür eski boyundan (ve gövde kaydıysa eski merkezinden) yenisine yumuşakça. Uzayan kılık ayak çizgisinden uzar; bu çizim
 * onun içindedir (`JetonFigur`), eski hâl o yüzden uzamaya bölünerek yazılır.
 */
function Boyut({ kayit: k, c, figur, boy, uzama, zaman }: CizimProps & { zaman: CSSProperties }) {
  const oran = boy(k.once) / boy(c), bir = { en: 1, boy: 1 };
  const yeni = uzama ?? bir, eski = uzunOf(k.once) ?? bir;
  const r1 = figur.r * (figur.scale ?? 1), fy1 = ayakY(figur.cy, r1), fy0 = ayakY(figur.cy, r1 * oran);
  const eskiMerkez = fy0 + (figur.cy - fy0) * eski.boy + k.kay.y;
  return (
    <g className="don don-boy" data-donusum={k.tur} data-oran={oran.toFixed(3)} style={{ ...zaman, '--kx': px(k.kay.x / yeni.en), '--ky': px(fy1 + (eskiMerkez - fy1) / yeni.boy - figur.cy),
      '--kucul': (oran * eski.en) / yeni.en, '--kucul-y': (oran * eski.boy) / yeni.boy } as CSSProperties}>
      <Merkez x={figur.cx} y={figur.cy} cls="don-buyu"><AvatarCircle {...figur} /></Merkez>
    </g>
  );
}

/** Göksel Uyanış: seçilen uyanışın ışığı figürün arkasında ve (soluk) önünde, figür aynı renkte bir kez parlar. */
function Uyanis({ kayit: k, figur, zaman }: CizimProps & { zaman: CSSProperties }) {
  const { cx, cy, r } = figur;
  const v = VERI.uyanis[k.uyanis ?? ''], s = v && FX[v.sprite];
  const boy = Math.max(1, figur.scale ?? 1), d = v ? 2 * r * boy * v.olcek : 0;
  const y = v?.taban !== undefined ? cy + r * boy * 0.72 - d * v.taban : cy - d / 2;
  const isik = (cls: string) => s && <Parca s={s} d={d} cx={cx} y={y} sure={k.sure} bekle={k.gecikme} filtre={v.filtre} cls={cls} />;
  return (
    <g className="don don-uyanis" data-donusum={k.tur} data-uyanis={k.uyanis} style={zaman}>
      {isik('don-arka')}
      <Siluetli figur={figur} cls="nabiz" renk={k.renk} />
      {isik('don-on')}
    </g>
  );
}

/** Uyuyan ejderha uyandı: yatan figür titrer, uyanık figür ayak çizgisinden basık başlar ve doğrulur. */
function Uyanma({ kayit: k, figur, zaman }: CizimProps & { zaman: CSSProperties }) {
  const { cx, cy, r } = figur;
  const uyku: FigurProps = { ...figur, avatar: k.once.avatar, asleep: true, asleepFigure: bossFigure(k.once.avatar.asleepSrc) };
  const ayak = cy + r * (figur.scale ?? 1) * (2 * (figur.figure?.alt ?? 1) - 1);
  return (
    <g className="don don-uyanma" data-donusum={k.tur} style={zaman}>
      <g className="don-uyku"><Merkez x={cx} y={ayak} cls="don-titre"><AvatarCircle {...uyku} /></Merkez></g>
      <g className="don-uyanik"><Merkez x={cx} y={ayak} cls="don-dogrul"><AvatarCircle {...figur} /></Merkez></g>
    </g>
  );
}
