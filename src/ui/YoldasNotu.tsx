/**
 * Görev YOLDAS-SIGMA: savaşın başında (kurulum ve ilk tur) yoldaşın yer notu: haritaya sığmayıp bekleyen ya da dar yere küçülerek giren.
 * Dokununca kapanır; aynısı günlükte de yazar. Yalnız çizim, durumdan okunur (odada oyuncu da görür).
 */
import { useState } from 'react';
import { yoldasNotlari } from '../battle/yoldasYeri';
import type { BattleState } from '../battle/types';
import { t } from '../i18n';
import { motorText } from './reasons';

export function YoldasNotu({ state }: { state: BattleState }) {
  const [kapali, setKapali] = useState<readonly string[]>([]);
  return <>{yoldasNotlari(state).filter((n) => !kapali.includes(n)).map((n) => (
    <div key={n} className="toast yoldas-not" role="status" data-testid="yoldas-not"><span>{motorText(n)}</span>
      <button type="button" aria-label={t().yoldas.notKapat} onClick={() => setKapali((l) => [...l, n])}>✕</button></div>
  ))}</>;
}
