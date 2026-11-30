/**
 * Görev SES-EGRI-HATA: AudioParam eğri çakışması. Sahte AudioParam, Web Audio kurallarını katı uygular (eğri aralığında
 * başka olay ya da sürmekte olan eğrinin içine olay → NotSupportedError) ve Chrome gibi `value =` atamasını bir render
 * kuantumu sonrasına olay olarak yazar. Eski dizi hatayı tekrarlar; yardımcılar (`automation.ts`) ve motor, hızlı art arda
 * sahne geçişinde (menü → savaş → savaş sonu kısması → savaş → menü) ve ezgi erken kısıldığında hata fırlatmaz.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { curveAt, rampTo, setAt } from './automation';
import { SoundEngine, type Scene } from './engine';
import { endSilenceScene } from './battleEnd';
import { fadeCurve } from './soundPlan';

const Q = 128 / 48000;
const errors: string[] = [];
type Ev = { kind: 'set' | 'ramp' | 'curve' | 'target'; time: number; dur: number; value: number };

class FakeParam {
  events: Ev[] = [];
  private cur = 1;
  constructor(private clock: { currentTime: number }) {}
  private fail(msg: string): never {
    errors.push(msg);
    throw new DOMException(msg, 'NotSupportedError');
  }
  /** Sürmekte olan bir eğrinin içine düşen zaman (uçlar hariç). */
  private insideCurve(t: number) { return this.events.find((e) => e.kind === 'curve' && t > e.time && t < e.time + e.dur); }
  private add(e: Ev) {
    const c = this.insideCurve(e.time);
    if (c) this.fail(`${e.kind}(${e.value}, ${e.time}) overlaps setValueCurveAtTime(${c.time}, ${c.dur})`);
    this.events.push(e);
    this.events.sort((a, b) => a.time - b.time);
    this.cur = e.value;
  }
  get value() { return this.cur; }
  /** Chrome: atama bir kuantum sonrasına setValueAtTime olarak yazılır. */
  set value(v: number) { this.add({ kind: 'set', time: this.clock.currentTime + Q, dur: 0, value: v }); }
  setValueAtTime(v: number, t: number) { this.add({ kind: 'set', time: t, dur: 0, value: v }); }
  linearRampToValueAtTime(v: number, t: number) { this.add({ kind: 'ramp', time: t, dur: 0, value: v }); }
  setTargetAtTime(v: number, t: number) { this.add({ kind: 'target', time: t, dur: 0, value: v }); }
  setValueCurveAtTime(c: Float32Array | number[], t: number, d: number) {
    if (!(d > 0)) throw new RangeError('duration');
    const hit = this.events.find((e) => (e.time > t && e.time < t + d) || (e.kind === 'curve' && t < e.time + e.dur && t + d > e.time && e.time !== t));
    if (hit) this.fail(`setValueCurveAtTime(${t}, ${d}) overlaps ${hit.kind}(${hit.value}, ${hit.time})`);
    this.add({ kind: 'curve', time: t, dur: d, value: c[c.length - 1]! });
  }
  cancelScheduledValues(t: number) { this.events = this.events.filter((e) => e.time < t); }
  cancelAndHoldAtTime(t: number) {
    const c = this.insideCurve(t);
    this.events = this.events.filter((e) => e.time < t);
    if (c) c.dur = t - c.time;
  }
}

class FakeNode {
  gain: FakeParam;
  constructor(clock: { currentTime: number }) { this.gain = new FakeParam(clock); }
  connect<T>(n: T) { return n; }
  disconnect() { /* yok */ }
}
class FakeSource {
  buffer: unknown = null;
  onended: (() => void) | null = null;
  connect<T>(n: T) { return n; }
  start() { /* yok */ }
  stop() { /* yok */ }
}
let ctx: FakeCtx;
class FakeCtx {
  currentTime = 4.0293;
  destination = {};
  state = 'running';
  constructor() { ctx = this; } // eslint-disable-line @typescript-eslint/no-this-alias
  createGain() { return new FakeNode(this); }
  createBufferSource() { return new FakeSource(); }
  resume() { return Promise.resolve(); }
  suspend() { return Promise.resolve(); }
  decodeAudioData() { return Promise.resolve({ duration: 9 }); }
}

describe('SES-EGRI-HATA: eğri çakışması', () => {
  beforeEach(() => { errors.length = 0; });

  it('eski dizi hatayı tekrarlar: `value = 0` sonrası şimdiden başlayan eğri çakışır; curveAt çakışmaz', () => {
    const clock = { currentTime: 4.0293 };
    const old = new FakeParam(clock);
    old.value = 0;
    old.setValueAtTime(0, clock.currentTime);
    expect(() => old.setValueCurveAtTime(fadeCurve('in'), clock.currentTime, 1.5)).toThrow(/overlaps set\(0, 4\.03/);
    errors.length = 0;
    const p = new FakeParam(clock);
    p.value = 0;
    expect(() => curveAt(p, fadeCurve('in'), clock.currentTime, 1.5)).not.toThrow();
    expect(p.events.map((e) => e.kind)).toEqual(['curve']);
    expect(errors).toEqual([]);
  });

  it('eğri sürerken kısma (savaş sonu, ezgi erken kapanır): eski cancel + setValueAtTime fırlatır, rampTo tutar ve kısar', () => {
    const clock = { currentTime: 10 };
    const old = new FakeParam(clock);
    old.setValueCurveAtTime(fadeCurve('in'), 10, 6);
    old.cancelScheduledValues(11);
    expect(() => old.setValueAtTime(0.5, 11)).toThrow(/overlaps/);
    errors.length = 0;
    const p = new FakeParam(clock);
    curveAt(p, fadeCurve('in'), 10, 6);
    for (const t of [11, 11.001, 11.002]) rampTo(p, 0, t, 0.05); // art arda kısma
    curveAt(p, fadeCurve('in'), 11.003, 1.5); // hemen yeniden açılış
    expect(errors).toEqual([]);
    expect(p.events.at(-1)).toMatchObject({ kind: 'curve', time: 11.003 });
  });

  it('geçersiz süre ve zaman: hata yok, yeni değer atanır; ardışık giriş/çıkış eğrisi silinmez', () => {
    const p = new FakeParam({ currentTime: 0 });
    for (const d of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) expect(() => curveAt(p, fadeCurve('out'), 1, d)).not.toThrow();
    expect(p.value).toBeCloseTo(0);
    expect(() => rampTo(p, 0.7, Number.NaN, 0)).not.toThrow();
    expect(p.value).toBeCloseTo(0.7);
    expect(() => setAt(p, 0.2, -5)).not.toThrow();
    const q = new FakeParam({ currentTime: 0 });
    curveAt(q, fadeCurve('in'), 2, 1.5);
    curveAt(q, fadeCurve('out'), 3.5, 1.5, false); // giriş bitince çıkış (uç uca): iki eğri de durur
    expect(q.events.map((e) => [e.kind, e.time])).toEqual([['curve', 2], ['curve', 3.5]]);
    // Yuvarlama çakışması (çıkış girişin bitişinden azıcık önce): eğri yerine bitişe doğrusal geçiş; giriş eğrisi korunur.
    const r = new FakeParam({ currentTime: 0 });
    curveAt(r, fadeCurve('in'), 2, 1.5);
    curveAt(r, fadeCurve('out'), 3.4999999999, 1.5, false);
    expect(r.events.map((e) => e.kind)).toEqual(['curve', 'ramp']);
    expect(r.value).toBeCloseTo(0);
    errors.length = 0; // sahte parametrenin kaydettiği yakalanmış çakışma beklenen (yedek yol sınanıyor)
    expect(() => curveAt(r, fadeCurve('in'), 6, 1)).not.toThrow();
  });

  describe('motor: hızlı art arda sahne geçişi ve kısma', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.stubGlobal('window', globalThis);
      vi.stubGlobal('AudioContext', FakeCtx);
      vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) })));
    });
    afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

    it('menü → savaş → savaş sonu → savaş → menü, her adım bir kuantum arayla; ezgi açılırken kısılır: hiçbir AudioParam hatası yok', async () => {
      const engine = new SoundEngine('/');
      const menu: Scene = { key: 'menu:light', ambient: [], music: 'menu-light', musicLevel: 'menu', musicFadeIn: 1.5 };
      const battle: Scene = { key: 'battle:x', ambient: ['ortam-a', 'ortam-b'], music: 'savas-1', musicLevel: 'battle', musicFadeIn: 6 };
      const battle2: Scene = { ...battle, key: 'battle:y', ambient: ['ortam-c'] };
      engine.unlock();
      const step = async () => { ctx.currentTime += Q; await vi.advanceTimersByTimeAsync(3); };
      for (let round = 0; round < 3; round++) {
        for (const s of [menu, battle, endSilenceScene(), battle2, menu, battle]) {
          engine.setScene(s);
          await step();
        }
        engine.playEffect('son-zafer');
        await step();
        engine.stopEffect('son-zafer', 0.3);
        engine.stopEffect('son-zafer', 0); // sıfır süre: doğrudan atama
        await step();
      }
      // Döngülerin yeniden zamanlanması (çapraz geçiş eğrileri) de çakışmasız.
      for (let i = 0; i < 40; i++) { ctx.currentTime += 0.5; await vi.advanceTimersByTimeAsync(500); }
      expect(errors).toEqual([]);
    });
  });
});
