/**
 * Görev DELTA-GORSEL kontrol sayfası (yalnız geliştirme; `npm run dev` → /onizleme-delta.html; build girdisi değil).
 * Dört Delta jetonu (Yavru, Genç, Yetişkin, Kadim) savaştaki çizim yoluyla (`AvatarCircle`, `TOKEN_R`, `tokenScale` + `figurOlcek`,
 * `bossFigure`): üstte 5 ft ızgara (varsayılan tek altıgen), altta 3 ft ızgara (çok altıgen varsayılan açık; kesik gövde ayak izi,
 * jeton gövdenin merkezinde). Karşılaştırma için parti jetonu Bor (Medium) ve kare görselli Omega Yetişkin (Huge).
 */
import { createRoot } from 'react-dom/client';
import '../styles.css';
import { ensureLang } from '../i18n';
import { getMonster, loadClassData, loadMonsters } from '../data';
import { removeStaticSplash } from '../ui/splashBoot';
import { AvatarCircle } from '../ui/Avatar';
import { hexCenter, hexPoints, VIEW } from '../ui/mapView';
import { bossFigure, tokenScale } from '../ui/tokenSize';
import { monsterAvatar, sheetAvatar } from '../battle/avatar';
import { footprint, type FootprintSize } from '../rules/footprint';
import { DEMO_SHEETS } from '../demo';
import type { Offset } from '../rules/hex';
import type { Avatar } from '../battle/types';

const TOKEN_R = (VIEW.h / 7.5) * 0.36;
const PX = 0.62;
const TEMA = { bg: '#1c1f26', fg: '#ddd', hex: '#3a4250', cizgi: '#5b6577' };

interface Jeton { ad: string; col: number; avatar: Avatar; scale: number; size: FootprintSize; side: 'party' | 'enemies' }

function Izgara(props: { baslik: string; ft: 5 | 3; cols: number; rows: number; row: number; jetonlar: Jeton[] }) {
  const hexler: Offset[] = [];
  for (let col = 0; col < props.cols; col++) for (let row = 0; row < props.rows; row++) hexler.push({ col, row });
  const son = hexCenter({ col: props.cols - 1, row: props.rows - 1 });
  const W = son.x + 70, H = son.y + 60;
  const govdeli = props.ft === 3;
  const yer = props.jetonlar.map((j) => {
    const at = { col: j.col, row: props.row };
    const govde = govdeli ? footprint(at, j.size, props.ft) : [at];
    const ps = govde.map(hexCenter);
    return { j, govde, p: { x: ps.reduce((n, q) => n + q.x, 0) / ps.length, y: ps.reduce((n, q) => n + q.y, 0) / ps.length } };
  });
  return (
    <section style={{ marginBottom: 14 }}>
      <h2 style={{ margin: '0 0 6px', fontSize: 15 }}>{props.baslik}</h2>
      <svg width={W * PX} height={H * PX} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
        {hexler.map((h) => <polygon key={`${h.col},${h.row}`} points={hexPoints(h)} fill={TEMA.hex} stroke={TEMA.cizgi} strokeWidth={1.5} />)}
        {govdeli && yer.map(({ j, govde }) => <g key={`b${j.ad}`} className={`body-base ${j.side}`}>{govde.map((h) => <polygon key={`${h.col},${h.row}`} points={hexPoints(h, 0.94)} fill="none" stroke={j.side === 'party' ? '#6fb0ff' : '#ff7b6b'} strokeDasharray="6 5" strokeWidth={2} />)}</g>)}
        {[...yer].sort((a, b) => a.p.y - b.p.y).map(({ j, p }) => (
          <g key={j.ad} className={`token ${j.side}${j.scale > 1 ? ' big' : ''}`}>
            <AvatarCircle avatar={j.avatar} cx={p.x} cy={p.y} r={TOKEN_R} scale={j.scale} flip={j.side === 'enemies'} figure={bossFigure(j.avatar.src)} eager />
          </g>
        ))}
        {yer.map(({ j, p }) => <text key={`t${j.ad}`} x={p.x} y={H - 12} textAnchor="middle" fontSize={17} fill={TEMA.fg} fontFamily="sans-serif">{j.ad}</text>)}
      </svg>
    </section>
  );
}

function Sayfa() {
  const bor = DEMO_SHEETS.BOR;
  const mon = (id: string): Omit<Jeton, 'col'> => {
    const m = getMonster(id); const avatar = monsterAvatar(m); const size = (m.size ?? 'M') as FootprintSize;
    return { ad: `${m.name} (${size}, ×${tokenScale({ side: 'enemies', size, avatar }).toFixed(2)})`, avatar, size, side: 'enemies', scale: tokenScale({ side: 'enemies', size, avatar }) };
  };
  const parti: Omit<Jeton, 'col'> = { ad: 'Bor (M)', avatar: sheetAvatar(bor), size: 'M', side: 'party', scale: tokenScale({ side: 'party', size: 'M', raceId: bor.raceId }) };
  const dizi = (cols: number[]): Jeton[] => [parti, mon('deltlet'), mon('deltyr'), mon('deltadrake'), mon('omegadrake'), mon('deltawyrm')].map((j, i) => ({ ...j, col: cols[i] as number }));
  return (
    <div data-testid="delta" style={{ background: TEMA.bg, color: TEMA.fg, minHeight: '100vh', width: 'max-content', minWidth: '100%', padding: 12, boxSizing: 'border-box', fontFamily: 'sans-serif' }}>
      <h1 style={{ margin: '0 0 10px', fontSize: 18 }}>DELTA-GORSEL: Delta jetonları savaş ölçüsünde (karşılaştırma: Bor ve Omega Yetişkin)</h1>
      <Izgara baslik="5 ft ızgara (varsayılan: tek altıgen)" ft={5} cols={24} rows={6} row={3} jetonlar={dizi([1, 4, 7, 11, 15, 20])} />
      <Izgara baslik="3 ft ızgara (çok altıgen: kesik çizgi gövde; M 3, L 7, H 19, G 37 altıgen)" ft={3} cols={32} rows={9} row={4} jetonlar={dizi([1, 4, 8, 13, 19, 26])} />
    </div>
  );
}

await Promise.all([ensureLang(), loadMonsters(), loadClassData()]);
removeStaticSplash();
createRoot(document.getElementById('root')!).render(<Sayfa />);
