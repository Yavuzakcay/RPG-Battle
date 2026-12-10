/**
 * ARENA-SEYIRCI: tribün seyircisi katmanı kontrol sayfası (yalnız geliştirme; `npm run dev` → /onizleme-seyirci.html; build girdisi
 * değil). Arena kaynak görseli (depo dışı, `data/seyirci.json` `tribunler.dag-arena.gorsel`) harita oranına (varsayılan 31×17 =
 * 2616×1668) ortadan kırpılır, üstünde gerçek `SeyirciLayer`. `?anim=0` statik, `?poligon=1` tribün poligonları (bakış rengiyle),
 * `?oran=1.5` başka harita oranı.
 */
import { createRoot } from 'react-dom/client';
import '../styles.css';
import { removeStaticSplash } from '../ui/splashBoot';
import veri from '../../data/seyirci.json';
import SeyirciLayer from '../ui/arena/SeyirciLayer';
import { kirpmaEslemesi, type SeyirciAlani } from '../ui/arena/seyirciPlan';

const q = new URLSearchParams(location.search);
const animate = q.get('anim') !== '0';
const oran = Number(q.get('oran')) || 2616 / 1668;
const alan = veri.tribunler['dag-arena'] as unknown as SeyirciAlani;
const RENK: Record<string, string> = { on: 'rgba(0,255,0,0.25)', arka: 'rgba(0,120,255,0.3)', sol: 'rgba(255,200,0,0.32)', sag: 'rgba(255,0,255,0.28)' };

function Sayfa() {
  const es = kirpmaEslemesi(alan.boyut, oran);
  const nk = (ps: Array<[number, number]>) => ps.map(([x, y]) => es(x, y).map((v) => v * 1000).join(',')).join(' ');
  return (
    <div style={{ position: 'relative', width: 'min(100vw, calc(100vh * ' + oran + '))', aspectRatio: String(oran), margin: '0 auto', overflow: 'hidden' }}>
      <img src={`/${alan.gorsel}`} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      <SeyirciLayer seyirci="dag-arena" oran={oran} animate={animate} base="/" />
      {q.get('poligon') === '1' && (
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          {alan.poligonlar.map((p) => <polygon key={p.id} points={nk(p.noktalar)} fill={RENK[p.bakis]} stroke="#f00" strokeWidth={1} vectorEffect="non-scaling-stroke" />)}
        </svg>
      )}
    </div>
  );
}

removeStaticSplash();
createRoot(document.getElementById('root')!).render(<Sayfa />);
