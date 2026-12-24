/**
 * Görev DONUSUM-ANIM: canlı olaylardan animasyon kaydı (`FxShots` çağırır; tembel efekt parçası). Yeni hâl ekrana çizilmeden önce
 * çalışır (`useLayoutEffect`): jeton bir kare bile yeni biçimiyle görünüp geri dönmez. Kimseyi bekletmez: komutlar ve yapay zekâ
 * bu kayıtlardan habersizdir.
 */
import { useEffect, useLayoutEffect, useRef, type ComponentType, type MutableRefObject } from 'react';
import type { BattleEvent, BattleState, Combatant } from '../../battle/types';
import { storedDiceAnim } from '../diceAnim';
import { donusumAdimi, type DonusumAdimi } from './donusum';
import { donusumBitti, donusumKayitlari, donusumTemizle, donusumYaz, type CizimProps, type DonusumKaydi } from '../donusumDepo';

let sayac = 0;

export function useDonusum(p: {
  state: BattleState; events: BattleEvent[]; gecmisSonu?: number; acik: boolean; Ciz: ComponentType<CizimProps>;
  merkez: (c: Combatant) => { x: number; y: number }; lead: (fresh: BattleEvent[]) => number;
}): MutableRefObject<DonusumAdimi> {
  const { state, events } = p;
  const onceki = useRef({ state, events });
  // Bu çizimdeki yeni olaylar ve oynayan plan: aynı çizimin sonraki etkisi (`FxShots`) okur.
  const ani = useRef<DonusumAdimi>({ canli: true, taze: [], before: state, plan: [], yaz: [] });
  const zaman = useRef(new Set<number>());
  useLayoutEffect(() => {
    const adim = donusumAdimi({ onceki: onceki.current, state, events, gecmisSonu: p.gecmisSonu, acik: p.acik, an: Date.now(), hiz: storedDiceAnim(), suren: donusumKayitlari(), merkez: p.merkez, lead: p.lead });
    onceki.current = { state, events };
    ani.current = adim;
    if (!adim.canli) { donusumTemizle(); return; }
    donusumYaz(adim.yaz.map(([id, x]): readonly [string, DonusumKaydi | null] => {
      if (!x) return [id, null];
      const no = ++sayac;
      const t = window.setTimeout(() => { zaman.current.delete(t); donusumBitti(id, no); }, x.gecikme + x.sure + 40);
      zaman.current.add(t);
      return [id, { ...x, no, Ciz: p.Ciz }];
    }));
  }, [events, state]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { for (const t of zaman.current) window.clearTimeout(t); donusumTemizle(); }, []);
  return ani;
}
