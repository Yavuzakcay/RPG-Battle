/**
 * ARENA-SEYIRCI: tribün seyircisi katmanı kontrol sayfası (yalnız geliştirme; `npm run dev` → /onizleme-seyirci.html; build girdisi
 * değil). Arena kaynak görseli (depo dışı, `data/seyirci.json` `tribunler.dag-arena.gorsel`) harita oranına (varsayılan 31×17 =
 * 2616×1668) ortadan kırpılır, üstünde gerçek `SeyirciLayer`. `?anim=0` statik, `?poligon=1` tribün poligonları (bakış rengiyle),
 * `?oran=1.5` başka harita oranı. ARENA-SEYIRCI-SIRA: seyirci sıraları kalın renkli kavis (tribün başına renk; `?sira=0`
 * gizler) ve üstünde seyirci ayak noktaları; sol üstte denetim paneli: çizgi dışında seyirci (0 olmalı), tribün başına sıra ve
 * seyirci sayısı, ön/arka kare dağılımı (alt tribünde ön 0, üstte arka 0; `?denetim=0` gizler).
 */
import { createRoot } from 'react-dom/client';
import '../styles.css';
import { removeStaticSplash } from '../ui/splashBoot';
import veri from '../../data/seyirci.json';
import SeyirciLayer, { SEYIRCI_ATLASLARI, SEYIRCI_AYAR } from '../ui/arena/SeyirciLayer';
import { egri, kirpmaEslemesi, merkezOf, seyirciDenetimi, seyirciPlani, type SeyirciAlani } from '../ui/arena/seyirciPlan';

const q = new URLSearchParams(location.search);
const animate = q.get('anim') !== '0';
const oran = Number(q.get('oran')) || 2616 / 1668;
const alan = veri.tribunler['dag-arena'] as unknown as SeyirciAlani;
const RENK: Record<string, string> = { on: 'rgba(0,255,0,0.25)', arka: 'rgba(0,120,255,0.3)', sol: 'rgba(255,200,0,0.32)', sag: 'rgba(255,0,255,0.28)' };

const SIRA_RENK = ['#00e5ff', '#ffd400', '#ff4fd8', '#7cff4f', '#ff8a00', '#4f8bff', '#ff4f4f'];
const plan = seyirciPlani(alan, SEYIRCI_AYAR, SEYIRCI_ATLASLARI, 'dag-arena');

function Denetim() {
  const d = seyirciDenetimi(alan, SEYIRCI_AYAR, plan);
  const my = merkezOf(alan)[1];
  const satirlar = alan.poligonlar.map((p) => {
    const ort = p.noktalar.reduce((t, n) => t + n[1], 0) / p.noktalar.length;
    const bolge = ort > my ? 'alt' : 'üst';
    const g = d.bolgeler[p.id] ?? { sira: 0, seyirci: 0, on: 0, arka: 0 };
    const hata = (bolge === 'alt' ? g.on > 0 : g.arka > 0) || g.sira === 0 || g.seyirci === 0;
    return { id: p.id, bolge, ...g, hata };
  });
  const tamam = d.cizgiDisi === 0 && satirlar.every((s) => !s.hata);
  return (
    <pre data-testid="seyirci-denetim" data-tamam={tamam} style={{ position: 'absolute', left: 8, top: 8, margin: 0, padding: '6px 8px', font: '12px/1.35 monospace', color: '#fff', background: tamam ? 'rgba(0,80,0,0.8)' : 'rgba(140,0,0,0.85)', borderRadius: 4, zIndex: 5 }}>
      {`seyirci ${plan.length}\nçizgi dışında seyirci: ${d.cizgiDisi}\n`}
      {satirlar.map((s) => `${s.hata ? '✗' : '✓'} ${s.bolge.padEnd(3)} ${s.id.padEnd(15)} sıra ${s.sira}  seyirci ${String(s.seyirci).padStart(3)}  ön ${String(s.on).padStart(3)}  arka ${String(s.arka).padStart(3)}`).join('\n')}
    </pre>
  );
}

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
      {q.get('sira') !== '0' && (
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          {(alan.siralar ?? []).map((s) => {
            const renk = SIRA_RENK[alan.poligonlar.findIndex((p) => p.id === s.tribun) % SIRA_RENK.length];
            return <polyline key={s.id} points={nk(egri(s.noktalar, SEYIRCI_AYAR.egriAdim))} fill="none" stroke={renk} strokeOpacity={0.6} strokeWidth={4} strokeLinecap="round" vectorEffect="non-scaling-stroke" />;
          })}
          {plan.map((s, i) => { const [x, y] = es(s.x + s.kaydirPx, s.y); return <circle key={i} cx={x * 1000} cy={y * 1000} r={1.6} fill="#fff" stroke="#000" strokeWidth={1} vectorEffect="non-scaling-stroke" />; })}
        </svg>
      )}
      {q.get('denetim') !== '0' && <Denetim />}
    </div>
  );
}

removeStaticSplash();
createRoot(document.getElementById('root')!).render(<Sayfa />);
