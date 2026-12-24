/**
 * Görev YZ-HIZ: savaş açılınca yapay zekânın karar kodunu boş anlarda ısıtır (`battle/ai.ts` `yzIsitma`): ilk düşman turu soğuk
 * başlamasın. Dilimler kısa: tarayıcı boş süre veriyorsa o kadar, vermiyorsa (Safari) çerçeve arasında tek adım.
 */
import type { BattleState } from '../battle';
import { yzIsitma } from '../battle/ai';

interface Bosluk { timeRemaining(): number }
type Bos = { requestIdleCallback?: (cb: (b: Bosluk) => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };

/** Savaş ekranı çizilip yerleşsin diye beklenen süre (ms) ve boş süre vermeyen tarayıcıda adımlar arası. */
const BASLA_MS = 400;
const ARA_MS = 16;

/** Isıtmayı başlatır; dönen işlev durdurur (düşman turu başlayınca, savaş bitince, ekran kapanınca). */
export function isit(state: BattleState): () => void {
  const w = window as unknown as Bos;
  const adimlar = yzIsitma(state);
  let bitti = false;
  let zaman = 0, bos = 0;
  const adim = (): boolean => { try { return !adimlar.next().done; } catch { return false; } };
  const dilim = (b?: Bosluk) => {
    if (bitti) return;
    do { if (!adim()) { bitti = true; return; } } while (b && b.timeRemaining() > 5);
    sirala();
  };
  const sirala = () => {
    if (w.requestIdleCallback) bos = w.requestIdleCallback(dilim, { timeout: 500 });
    else zaman = window.setTimeout(() => dilim(), ARA_MS);
  };
  zaman = window.setTimeout(sirala, BASLA_MS);
  return () => { bitti = true; window.clearTimeout(zaman); w.cancelIdleCallback?.(bos); };
}
