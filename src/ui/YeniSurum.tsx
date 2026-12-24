/** Görev SAGLAMLIK: ana ekranda "Yeni sürüm hazır, yenile" satırı (savaşta ve öbür ekranlarda yok). */
import { useEffect, useState } from 'react';
import { t } from '../i18n';
import { APK_BUILD } from '../app/apk';
import { yenidenBasla } from '../app/kurtarma';
import { surumDurumu } from '../app/surumDenetimi';

const ARALIK_MS = 5 * 60_000;

/** `denetle`: testler için; geliştirme sunucusunda ve APK'da denetim yok. */
export function YeniSurum({ denetle = import.meta.env.DEV || APK_BUILD ? null : surumDurumu }: { denetle?: (() => Promise<string>) | null }) {
  const [yeni, setYeni] = useState(false);
  useEffect(() => {
    if (!denetle || yeni) return undefined;
    let acik = true;
    const bak = () => { if (!document.hidden) void denetle().then((d) => { if (acik && d === 'yeni') setYeni(true); }); };
    bak();
    const z = setInterval(bak, ARALIK_MS);
    document.addEventListener('visibilitychange', bak);
    return () => { acik = false; clearInterval(z); document.removeEventListener('visibilitychange', bak); };
  }, [denetle, yeni]);
  if (!yeni) return null;
  const K = t().kurtarma;
  return <p className="home2-yeni" role="status" data-testid="yeni-surum">{K.newVersion} <button type="button" onClick={() => { void yenidenBasla(null); }}>{K.refresh}</button></p>;
}
