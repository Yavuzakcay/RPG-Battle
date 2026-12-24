/**
 * Görev KESIM-VE-EKLEME D: boss giriş kartı (tembel parça; savaş sonu videosu `EndVideo` düzeninde). Tam ekran görsel + boss adı;
 * `holdMs` sonra ya da dokununca (Enter/Boşluk/Esc) bir kez geçer, geçişte yumuşak çıkış (`fadeMs`). Görsel açılamazsa hemen geçer.
 * Hareketi azalt: hareketsiz kare. Yalnız görünüm.
 */
import { useEffect, useRef, useState } from 'react';
import { GERI, useGeri } from '../app/geriTusu';
import type { BossIntroPlan } from './bossIntroPlan';

const BASE = import.meta.env.BASE_URL;

export default function BossIntro(props: { plan: BossIntroPlan; label: string; onDone: () => void }) {
  const { plan, onDone } = props;
  const [leaving, setLeaving] = useState(false);
  const done = useRef(false);
  const timers = useRef<number[]>([]);
  const finish = (soft: boolean) => {
    if (done.current) return;
    done.current = true;
    if (!soft || plan.fadeMs <= 0) { onDone(); return; }
    setLeaving(true);
    timers.current.push(window.setTimeout(onDone, plan.fadeMs));
  };
  useGeri(true, () => finish(true), GERI.ust);
  useEffect(() => {
    timers.current.push(window.setTimeout(() => finish(true), plan.holdMs));
    return () => { for (const x of timers.current) window.clearTimeout(x); };
  }, [plan]);
  return (
    <div className={`boss-intro${plan.still ? ' still' : ''}${leaving ? ' leaving' : ''}`} data-testid="boss-intro" role="button" tabIndex={0} autoFocus
      aria-label={props.label} style={{ '--boss-intro-fade': `${plan.fadeMs}ms`, '--boss-intro-hold': `${plan.holdMs}ms` } as React.CSSProperties}
      onClick={() => finish(true)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') finish(true); }}>
      <img className="boss-intro-img" src={`${BASE}${plan.img}`} alt="" onError={() => finish(false)} />
      <div className="boss-intro-name">{plan.name}</div>
    </div>
  );
}
