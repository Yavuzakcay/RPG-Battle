/**
 * Görev HAFIF-ACILIS: menü müziğinin döngüsü, parça parça (`mp3Akis.ts`). `Looper` ile aynı davranış: açılış ve kapanış
 * kısması `out` üzerinde, döngü dikişi `crossfade` sn eşit güçlü çapraz geçiş. Fark: sıradaki parça çalmadan `ONDEN_SN` önce
 * hazırlanır, bütün dosya beklenmez. Parça eki `EK_SN`'lik eşit kazançlı geçiş (iki yanı aynı ses, toplam değişmez).
 */
import { curveAt, rampTo, setAt } from './automation';
import type { Mp3Akisi, Parca } from './mp3Akis';
import { effectiveCrossfade, fadeCurve } from './soundPlan';

export const ONDEN_SN = 16;
const EK_SN = 0.02;
const AC = new Float32Array([0, 1]);
const KAPA = new Float32Array([1, 0]);

export class AkisDongu {
  readonly out: GainNode;
  private nodes: AudioBufferSourceNode[] = [];
  private timer: number | null = null;
  private stopped = false;
  /** Süren geçiş (şarkının bir kez baştan sona çalışı): kendi kazancı ve başlangıcı. */
  private gecis: GainNode;
  private gecisBasi = 0;

  constructor(private ctx: AudioContext, private akis: Mp3Akisi, private ilk: Parca, dest: AudioNode, private crossfade: number) {
    this.out = ctx.createGain();
    this.out.connect(dest);
    this.gecis = this.yeniGecis();
  }

  private yeniGecis(): GainNode {
    const g = this.ctx.createGain();
    g.connect(this.out);
    return g;
  }

  start(fadeIn: number, _kayma = 0): void {
    const now = this.ctx.currentTime;
    curveAt(this.out.gain, fadeCurve('in'), now, Math.max(0.05, fadeIn));
    setAt(this.gecis.gain, 1, now);
    this.gecisBasi = now;
    this.koy(0, this.ilk, now, true);
  }

  /** `n`. parçayı `at` anına koyar ve sıradakini hazırlar. `kesik`: öncesinde ses yok (şarkı başı ya da geç inen parça). */
  private koy(n: number, p: Parca, at: number, kesik: boolean): void {
    const src = this.ctx.createBufferSource();
    src.buffer = p.ses;
    const g = this.ctx.createGain();
    src.connect(g).connect(this.gecis);
    const son = at + p.sure;
    // Ek geçişi parça sınırının iki yanına yarım yarım; fazladan çözülen kareler bu payı karşılar.
    const yarim = EK_SN / 2;
    const bas = kesik ? at : at - yarim;
    // Eğriden önce kazanç 0: ses eğriyle aynı anda başlar, yuvarlamada bir örnek öne düşerse tam sesle tık yapmasın.
    if (kesik) setAt(g.gain, 1, bas); else { setAt(g.gain, 0, this.ctx.currentTime); curveAt(g.gain, AC, bas, EK_SN); }
    if (!p.son) curveAt(g.gain, KAPA, son - yarim, EK_SN, false);
    const kayma = p.bas - (at - bas);
    src.start(bas + Math.max(0, -kayma), Math.max(0, kayma));
    src.stop(son + (p.son ? 0.05 : yarim));
    this.nodes.push(src);
    this.akis.birak(n);
    let kapanan: GainNode | null = null;
    let sonraki = son;
    if (p.son) {
      const xf = effectiveCrossfade(son - this.gecisBasi, this.crossfade);
      kapanan = this.gecis;
      if (xf > 0) curveAt(kapanan.gain, fadeCurve('out'), son - xf, xf, false);
      sonraki = son - xf;
      this.gecis = this.yeniGecis();
      this.gecisBasi = sonraki;
      if (xf > 0) { setAt(this.gecis.gain, 0, this.ctx.currentTime); curveAt(this.gecis.gain, fadeCurve('in'), sonraki, xf); } else setAt(this.gecis.gain, 1, sonraki);
    }
    src.onended = () => {
      this.nodes = this.nodes.filter((x) => x !== src);
      try { g.disconnect(); kapanan?.disconnect(); } catch { /* yok */ }
    };
    this.bekle(p.son ? 0 : n + 1, sonraki, p.son);
  }

  /** Parça sırası gelene dek bekler (sekme gizliyken bağlamın saati durur; uyanınca yeniden bakar), sonra indirip koyar. */
  private bekle(n: number, at: number, kesik: boolean): void {
    if (this.stopped) return;
    const erken = at - this.ctx.currentTime - ONDEN_SN;
    if (erken > 0) { this.sonra(erken * 1000 + 50, () => this.bekle(n, at, kesik)); return; }
    void this.akis.parca(n).then((p) => {
      if (this.stopped) return;
      if (!p) { this.sonra(2000, () => this.bekle(n, at, kesik)); return; }
      // Geç indiyse kaldığı yerden, inince.
      const enErken = this.ctx.currentTime + 0.05;
      if (at < enErken) this.koy(n, p, enErken, true); else this.koy(n, p, at, kesik);
    });
  }

  private sonra(ms: number, is: () => void): void { this.timer = window.setTimeout(is, ms); }

  /** `fade` sn içinde kapanır ve durur (`Looper.stop` ile aynı). */
  stop(fade: number): void {
    this.stopped = true;
    if (this.timer !== null) window.clearTimeout(this.timer);
    const now = this.ctx.currentTime;
    rampTo(this.out.gain, 0, now, Math.max(0.05, fade));
    const end = now + fade + 0.1;
    for (const x of this.nodes) { try { x.stop(end); } catch { /* yok */ } }
    window.setTimeout(() => { try { this.out.disconnect(); } catch { /* yok */ } }, (fade + 0.2) * 1000);
  }
}
