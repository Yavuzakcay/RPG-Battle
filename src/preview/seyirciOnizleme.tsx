/**
 * ARENA-SEYIRCI: tribün seyircisi katmanı kontrol sayfası (yalnız geliştirme; `npm run dev` → /onizleme-seyirci.html; build girdisi
 * değil). Arena kaynak görseli (depo dışı, `data/seyirci.json` `tribunler.dag-arena.gorsel`) harita oranına (varsayılan 31×17 =
 * 2616×1668) ortadan kırpılır, üstünde gerçek `SeyirciLayer`. `?anim=0` statik, `?poligon=1` tribün poligonları (bakış rengiyle),
 * `?oran=1.5` başka harita oranı. ARENA-SEYIRCI-DUZELT: sol üstte denetim paneli: ayak noktası çokgen dışında / dış kenar payında /
 * başı dış kenarı aşan seyirci sayısı (hepsi 0 olmalı) ve poligon başına ön/arka kare dağılımı (alt tribünde ön 0, üstte arka 0).
 */
import { createRoot } from 'react-dom/client';
import '../styles.css';
import { removeStaticSplash } from '../ui/splashBoot';
import veri from '../../data/seyirci.json';
import SeyirciLayer, { SEYIRCI_ATLASLARI, SEYIRCI_AYAR } from '../ui/arena/SeyirciLayer';
import { kirpmaEslemesi, merkezOf, seyirciDenetimi, seyirciPlani, type SeyirciAlani } from '../ui/arena/seyirciPlan';

const q = new URLSearchParams(location.search);
const animate = q.get('anim') !== '0';
const oran = Number(q.get('oran')) || 2616 / 1668;
const alan = veri.tribunler['dag-arena'] as unknown as SeyirciAlani;
const RENK: Record<string, string> = { on: 'rgba(0,255,0,0.25)', arka: 'rgba(0,120,255,0.3)', sol: 'rgba(255,200,0,0.32)', sag: 'rgba(255,0,255,0.28)' };

function Denetim() {
  const plan = seyirciPlani(alan, SEYIRCI_AYAR, SEYIRCI_ATLASLARI, 'dag-arena');
  const d = seyirciDenetimi(alan, SEYIRCI_AYAR, plan);
  const my = merkezOf(alan)[1];
  const satirlar = alan.poligonlar.map((p) => {
    const ort = p.noktalar.reduce((t, n) => t + n[1], 0) / p.noktalar.length;
    const bolge = ort > my ? 'alt' : 'üst';
    const g = d.dagilim[p.id] ?? { on: 0, arka: 0 };
    const hata = bolge === 'alt' ? g.on > 0 : g.arka > 0;
    return { id: p.id, bolge, ...g, hata };
  });
  const tamam = d.disarida === 0 && d.disKenar === 0 && d.bas === 0 && satirlar.every((s) => !s.hata);
  return (
    <pre data-testid="seyirci-denetim" data-tamam={tamam} style={{ position: 'absolute', left: 8, top: 8, margin: 0, padding: '6px 8px', font: '12px/1.35 monospace', color: '#fff', background: tamam ? 'rgba(0,80,0,0.8)' : 'rgba(140,0,0,0.85)', borderRadius: 4, zIndex: 5 }}>
      {`seyirci ${plan.length}\nayak çokgen dışında: ${d.disarida}\ndış kenar payında: ${d.disKenar}\nbaşı dış kenarı aşan: ${d.bas}\n`}
      {satirlar.map((s) => `${s.hata ? '✗' : '✓'} ${s.bolge.padEnd(3)} ${s.id.padEnd(15)} ön ${String(s.on).padStart(3)}  arka ${String(s.arka).padStart(3)}`).join('\n')}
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
      {q.get('denetim') !== '0' && <Denetim />}
    </div>
  );
}

removeStaticSplash();
createRoot(document.getElementById('root')!).render(<Sayfa />);
