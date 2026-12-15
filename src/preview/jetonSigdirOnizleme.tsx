/**
 * JETON-SIGDIRMA kontrol sayfası (yalnız geliştirme; `npm run dev` → /onizleme-jeton.html; build girdisi değil). `data/jeton-figur.json`
 * jetonları savaş çizim yoluyla (`AvatarCircle`): solda eski kare kırpma (`figure` yok), sağda yeni (`bossFigure`). Kesik çizgi jeton
 * kutusu (tokenScale'in belirlediği, değişmeyen kare); sağ altta dar ekranın en küçük jetonu (18 px). Bölümler: füzyon, öbür düşmanlar,
 * ek (yoldaş, durum ve faz görselleri). `?bolum=1|2|3` tek bölüm.
 */
import { createRoot } from 'react-dom/client';
import '../styles.css';
import { ensureLang } from '../i18n';
import figurler from '../../data/jeton-figur.json';
import sizes from '../../data/token-sizes.json';
import { removeStaticSplash } from '../ui/splashBoot';
import { AvatarCircle } from '../ui/Avatar';
import { bossFigure } from '../ui/tokenSize';

const HAM = import.meta.glob('../../data/{canavar*,kagit*,boss-gorsel,summons}.json', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const avatarlar = (f: (yol: string) => boolean) => new Set(Object.entries(HAM).filter(([y]) => f(y)).flatMap(([, t]) => [...t.matchAll(/"avatar": ?"(boss\/[^"]+)"/g)].map((m) => m[1] as string)));
const FUZYON = avatarlar((y) => y.endsWith('canavarlar-fuzyon.json')), DUSMAN = avatarlar(() => true);
const HEPSI = Object.keys(figurler.jeton);
const BOLUM = [
  { ad: 'Füzyonlar', l: HEPSI.filter((a) => FUZYON.has(a)) },
  { ad: 'Boss ve öbür düşmanlar', l: HEPSI.filter((a) => DUSMAN.has(a) && !FUZYON.has(a)) },
  { ad: 'Ek: yoldaş, durum, faz ve Dungeondex görselleri', l: HEPSI.filter((a) => !DUSMAN.has(a)) },
];
const R = 56, KUTU = R * 2, HW = 160, HH = 160, MIN = sizes.okunabilirlik.minJetonPx;

function Cift({ src }: { src: string }) {
  const f = bossFigure(src), s = f?.sigdir;
  const avatar = { src, bg: '#555', label: '?' };
  const kare = (cx: number) => <rect x={cx - R} y={HH / 2 - R} width={KUTU} height={KUTU} fill="none" stroke="#fff" strokeOpacity={0.35} strokeDasharray="4 4" />;
  return (
    <figure style={{ margin: 0, background: '#4b5a48', borderRadius: 6, overflow: 'hidden' }}>
      <figcaption style={{ background: '#15181e', padding: '4px 8px', fontSize: 13 }}><b>{src.slice(5, -5)}</b> <span style={{ opacity: 0.7 }}>{s ? `${s.en.toFixed(2)} × ${s.boy.toFixed(2)}` : ''}</span></figcaption>
      <svg width={HW * 2} height={HH} viewBox={`0 0 ${HW * 2} ${HH}`} className="token enemies" style={{ display: 'block' }}>
        <rect x={0} width={HW} height={HH} fill="#5a4b48" />
        {kare(HW / 2)}{kare(HW * 1.5)}
        {/* Eski çizim kare kırpar: `slice` + svg kırpması. */}
        <AvatarCircle avatar={avatar} cx={HW / 2} cy={HH / 2} r={R} eager />
        <AvatarCircle avatar={avatar} cx={HW * 1.5} cy={HH / 2} r={R} figure={f} eager />
        <AvatarCircle avatar={avatar} cx={HW * 2 - 14} cy={HH - 14} r={MIN / 2} figure={f} eager />
      </svg>
    </figure>
  );
}

function Sayfa() {
  const b = Number(new URLSearchParams(location.search).get('bolum')) || 0;
  return (
    <div data-testid="jeton" style={{ background: '#1c1f26', color: '#ddd', padding: 12, fontFamily: 'sans-serif', width: 'max-content' }}>
      {BOLUM.filter((_, i) => !b || i === b - 1).map((x) => (
        <section key={x.ad}>
          <h1 style={{ fontSize: 18, margin: '4px 0 10px' }}>{`${x.ad} (${x.l.length}): solda önce, sağda sonra; kesik çizgi jeton kutusu (aynı), sağ altta en küçük hâli (${MIN} px)`}</h1>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(5, ${HW * 2}px)`, gap: 8, marginBottom: 16 }}>{x.l.map((a) => <Cift key={a} src={a} />)}</div>
        </section>
      ))}
    </div>
  );
}

await ensureLang();
removeStaticSplash();
createRoot(document.getElementById('root')!).render(<Sayfa />);
