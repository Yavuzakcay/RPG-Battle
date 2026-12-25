/**
 * Görev DONUSUM-ANIM: canlı olaylardan animasyon kaydı (`FxShots` çağırır; tembel efekt parçası). Yeni hâl ekrana çizilmeden önce
 * çalışır (`useLayoutEffect`): jeton bir kare bile yeni biçimiyle görünüp geri dönmez. Kimseyi bekletmez: komutlar ve yapay zekâ
 * bu kayıtlardan habersizdir.
 */
import { useEffect, useLayoutEffect, useRef, type ComponentType, type MutableRefObject } from 'react';
import type { BattleEvent, BattleState, Combatant } from '../../battle/types';
import { storedDiceAnim } from '../diceAnim';
import { donusumAdimi, type DonusumAdimi, type YeniKayit } from './donusum';
import { donusumBitti, donusumKayitlari, donusumTemizle, donusumYaz, type CizimProps, type DonusumKaydi } from '../donusumDepo';

let sayac = 0;

export function useDonusum(p: {
  state: BattleState; events: BattleEvent[]; gecmisSonu?: number; acik: boolean; Ciz: ComponentType<CizimProps>;
  merkez: (c: Combatant) => { x: number; y: number }; lead: (fresh: BattleEvent[]) => number;
  /** GORUNUM-SIRASI-2: artınca zarı bekleyen kayıtlar hemen başlar. */
  oneCek?: number;
}): MutableRefObject<DonusumAdimi> {
  const { state, events } = p;
  const onceki = useRef({ state, events });
  // Bu çizimdeki yeni olaylar ve oynayan plan: aynı çizimin sonraki etkisi (`FxShots`) okur.
  const ani = useRef<DonusumAdimi>({ canli: true, taze: [], before: state, plan: [], yaz: [] });
  const zaman = useRef(new Set<number>());
  const yaz = (id: string, x: YeniKayit): readonly [string, DonusumKaydi] => {
    const no = ++sayac;
    const t = window.setTimeout(() => { zaman.current.delete(t); donusumBitti(id, no); }, x.gecikme + x.sure + 40);
    zaman.current.add(t);
    return [id, { ...x, no, Ciz: p.Ciz }];
  };
  useLayoutEffect(() => {
    const an = Date.now();
    donusumYaz([...donusumKayitlari()].filter(([, k]) => k.an + k.gecikme > an).map(([id, k]) => yaz(id, { ...k, gecikme: 0, an })));
  }, [p.oneCek]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const adim = donusumAdimi({ onceki: onceki.current, state, events, gecmisSonu: p.gecmisSonu, acik: p.acik, an: Date.now(), hiz: storedDiceAnim(), suren: donusumKayitlari(), merkez: p.merkez, lead: p.lead });
    onceki.current = { state, events };
    ani.current = adim;
    if (!adim.canli) { donusumTemizle(); return; }
    donusumYaz(adim.yaz.map(([id, x]) => (x ? yaz(id, x) : [id, null] as const)));
  }, [events, state]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { for (const t of zaman.current) window.clearTimeout(t); donusumTemizle(); }, []);
  return ani;
}
