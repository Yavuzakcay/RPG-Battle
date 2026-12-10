// Görev LAV-ANIM-1: /onizleme-lav.html giriş noktası (yalnız geliştirme; build girdisi değil).
import { createRoot } from 'react-dom/client';
import LavaLayer from './LavaLayer';

const q = new URLSearchParams(location.search);
const ADLAR = ['volkan-boss', 'volkan-hazine', 'volkan-demirhane', 'volkan-kopru', 'volkan-tapinak', 'volkan-portal-salonu'];
const ad = q.get('harita') ?? 'volkan-boss';
const oyun = q.get('oyun');
const image = oyun ?? `_onizleme-lav/${ad}.webp`;
const maske = oyun ? undefined : `_onizleme-lav/${ad}-lav.webp`;
const anim = q.get('anim') !== '0';
const num = (k: string, d: number) => (q.get(k) === null ? d : Number(q.get(k)));

const bar = document.getElementById('bar')!;
bar.innerHTML = ADLAR.map((a) => `<a href="?harita=${a}">${a}</a>`).join(' ')
  + ` · <a href="?harita=${ad}&anim=0">animasyonsuz</a> · <a href="?harita=${ad}&maske=1">maske</a>`;
const sahne = document.getElementById('sahne')!;
if (oyun) sahne.style.aspectRatio = '1280 / 715';

function App() {
  return (
    <>
      <img src={`/${image}`} alt="" />
      {anim && <LavaLayer effect={{ kind: 'lav', intensity: num('yogunluk', 0.8), speed: num('hiz', 1), ember: num('ember', 40), smoke: num('smoke', 0.06), maske }}
        image={image} base="/" mirrored={false} running />}
      {q.get('maske') === '1' && (
        <div style={{ position: 'absolute', inset: 0, background: '#2f2', opacity: 0.45, maskImage: `url(/${maske ?? image})`, maskSize: '100% 100%', WebkitMaskImage: `url(/${maske ?? image})`, WebkitMaskSize: '100% 100%' }} />
      )}
    </>
  );
}
createRoot(sahne).render(<App />);
