/**
 * Görev KESIM-VE-EKLEME kontrol sayfası (yalnız geliştirme; `npm run dev` → /onizleme-boss-giris.html; build girdisi değil).
 * `?v=giris` gerçek boss giriş kartı (Gonca-i Bükrek; `?kal=1` kendiliğinden geçmez, `?azalt=1` hareketi azalt kipi).
 */
import { createRoot } from 'react-dom/client';
import '../styles.css';
import { ensureLang } from '../i18n';
import { loadMonsters } from '../data';
import { removeStaticSplash } from '../ui/splashBoot';
import BossIntro from '../ui/BossIntro';
import { bossIntroPlan } from '../ui/bossIntroPlan';
import { mk } from '../battle/fixtures';

const q = new URLSearchParams(location.search);

function Giris() {
  const plan = bossIntroPlan({ status: 'active', round: 1, combatants: { A: mk('A'), B: mk('B', { side: 'enemies', monsterId: 'gonca-i-bukrek' }) } },
    { enabled: true, reducedMotion: q.get('azalt') === '1' });
  if (!plan) return <p style={{ color: '#fff' }}>Giriş görseli yok.</p>;
  return <BossIntro plan={q.get('kal') === '1' ? { ...plan, holdMs: 3_600_000 } : plan} label="Haritaya geç (dokun)" onDone={() => location.reload()} />;
}

removeStaticSplash();
void (async () => {
  await ensureLang();
  await loadMonsters();
  createRoot(document.getElementById('root')!).render(<Giris />);
})();
