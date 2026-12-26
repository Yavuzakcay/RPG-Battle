/** Görev HAFIF-ACILIS: menü müziği parça parça. Kare tarama gerçek dosyada; sıra, ek payları ve inen bayt sahte çözücüyle. */
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AkisDongu, ONDEN_SN } from './akisDongu';
import { ISTEK_BAYT, Mp3Akisi, PARCA_KARE, SON_KARE, kareOku, sesBasi, type AralikOku, type Parca } from './mp3Akis';

const DOSYA = new Uint8Array(readFileSync('public/ses/menu-light.mp3'));
const KARE = 1152 / 44100;
const oku = (b: Uint8Array, istekler: number[] = []): AralikOku => async (x, y) => { istekler.push(x); return { a: x, veri: b.slice(x, Math.min(y, b.length)), toplam: b.length }; };
const kareSay = (v: ArrayBuffer) => { const b = new Uint8Array(v); let n = 0; for (let i = 0; i < b.length; n++) i += kareOku(b, i)!.boy; return n; };
/** Sahte çözücü: her kare 1152 örnek. */
const coz = async (v: ArrayBuffer) => ({ duration: kareSay(v) * KARE }) as AudioBuffer;

describe('MP3 akışı', () => {
  it('ID3 ve Info karesi atlanır, ses karesi bulunur', () => {
    const s = sesBasi(DOSYA)!;
    expect(kareOku(DOSYA, s.yer)).toMatchObject({ hiz: 44100, ornek: 1152 });
    expect(s.bosluk).toBeGreaterThan(0);
    expect(s.bosluk).toBeLessThan(4096);
  });
  it('ilk parça için tek istek; sonuna dek parçalar uç uca, toplam süre dosyanınki', async () => {
    const istekler: number[] = [];
    const a = new Mp3Akisi(oku(DOSYA, istekler), coz);
    const ilk = (await a.parca(0))!;
    expect(istekler).toEqual([0]);
    expect(a.baytlar).toBe(ISTEK_BAYT);
    let toplam = 0, n = 0;
    for (let p: Parca = ilk; ; p = (await a.parca(n))!) {
      toplam += p.sure;
      expect(p.bas, `parça ${n} baş payı`).toBeGreaterThanOrEqual(n ? 0.2 : 0);
      if (!p.son) expect(p.ses.duration - p.bas - p.sure).toBeCloseTo(SON_KARE * KARE, 6);
      n++;
      if (p.son) { expect(p.sure).toBeGreaterThan(PARCA_KARE * KARE * 0.45); break; }
    }
    expect(a.baytlar).toBe(DOSYA.length);
    expect(toplam).toBeGreaterThan(189.8);
    expect(toplam).toBeLessThan(190.1);
    const once = istekler.length;
    expect(await a.parca(0)).not.toBeNull(); // döngü: yeniden inmez
    expect(istekler.length).toBe(once);
  });
  it('sunucu bütün dosyayı dönerse de çalışır; inmeyen parça null döner ve yeniden denenir', async () => {
    const a = new Mp3Akisi(async () => ({ a: 0, veri: DOSYA, toplam: DOSYA.length }), coz);
    expect((await a.parca(3))!.son).toBe(false);
    let acik = false;
    const b = new Mp3Akisi(async (x, y) => (acik ? oku(DOSYA)(x, y) : null), coz);
    expect(await b.parca(0)).toBeNull();
    acik = true;
    expect(await b.parca(0)).not.toBeNull();
  });
});

describe('menü müziği döngüsü', () => {
  interface Cagri { at: number; kayma: number; dur?: number }
  let kayit: Cagri[], egriler: Array<{ at: number; dur: number; n: number; son: number }>;
  const param = () => ({ value: 1, setValueAtTime() { /* */ }, linearRampToValueAtTime() { /* */ }, cancelScheduledValues() { /* */ }, cancelAndHoldAtTime() { /* */ },
    setValueCurveAtTime(c: Float32Array, at: number, dur: number) { egriler.push({ at, dur, n: c.length, son: c[c.length - 1]! }); } });
  const ctx = { currentTime: 100,
    createGain: () => ({ gain: param(), connect: (x: unknown) => x, disconnect() { /* */ } }),
    createBufferSource: () => { const c = {} as Cagri; kayit.push(c); return { buffer: null, onended: null, connect: (x: unknown) => x, start(at: number, k: number) { c.at = at; c.kayma = k; }, stop(t: number) { c.dur = t; } }; } };
  beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('window', globalThis); kayit = []; egriler = []; ctx.currentTime = 100; });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('sıradaki parça önden konur, hepsi inmez; sonda 4 sn eşit güçlü geçişle baştan', async () => {
    const akis = new Mp3Akisi(oku(DOSYA), coz);
    const d = new AkisDongu(ctx as unknown as AudioContext, akis, (await akis.parca(0))!, {} as AudioNode, 4);
    d.start(2);
    await vi.advanceTimersByTimeAsync(10);
    expect(kayit.length).toBeLessThanOrEqual(Math.ceil(ONDEN_SN / 7.9) + 2);
    expect(akis.baytlar).toBeLessThan(DOSYA.length / 4);
    for (let i = 0; i < 200; i++) { ctx.currentTime += 1; await vi.advanceTimersByTimeAsync(1000); }
    // Ardışık parçalar yalnız ek payı (20 ms) kadar üst üste; dikişte 4 sn.
    const bindirme = kayit.slice(1).map((c, i) => kayit[i]!.dur! - c.at);
    const dikis = bindirme.filter((x) => x > 1);
    expect(dikis).toHaveLength(1);
    expect(dikis[0]).toBeCloseTo(4.05, 1);
    for (const x of bindirme.filter((y) => y <= 1)) expect(x).toBeCloseTo(0.02, 3);
    expect(egriler.filter((e) => Math.abs(e.dur - 4) < 1e-6).map((e) => Math.round(e.son))).toEqual([0, 1]);
    d.stop(1);
    const n = kayit.length;
    ctx.currentTime += 60; await vi.advanceTimersByTimeAsync(60000);
    expect(kayit.length).toBe(n);
  });
});
