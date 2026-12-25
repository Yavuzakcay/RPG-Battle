/** Görev DONUSUM-ANIM PR-2: art arda gelen olaylarda her efekt kendi süresi dolunca kalkar (tarayıcıda: `scripts/donusum-e2e.mjs` `hizliOlay`). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { efektDefteri, efektSonu } from './efektOmru';
import { FX, SCREEN_BUDGET, type FxShot } from './fxPlan';

const vurus = (ek: Partial<FxShot> = {}): FxShot => ({ sprite: FX['iyilestir-kucuk']!, scale: 1, delay: 0, targetId: 'A', ...ek }) as FxShot;
/** `FxShots`'ın listesi: yeni efekt eklenir, süresi dolan kalkar. */
function liste() {
  let live: FxShot[] = [];
  const defter = efektDefteri<FxShot>((biten) => { live = live.filter((s) => !biten.has(s)); });
  return { defter, olay: (...s: FxShot[]) => { live = [...live, ...s]; defter.ekle(s); }, kalan: () => live };
}

describe('efektlerin ömrü', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('20 hızlı olay: biten kalkar, ekran bütçesi dolmaz, sonunda liste boş', () => {
    const l = liste();
    const omur = efektSonu(vurus());
    let enCok = 0;
    for (let n = 0; n < 20; n++) { l.olay(vurus()); enCok = Math.max(enCok, l.kalan().length); vi.advanceTimersByTime(100); }
    expect(enCok).toBeLessThanOrEqual(Math.ceil((omur + 80) / 100));
    expect(enCok).toBeLessThan(SCREEN_BUDGET);
    vi.advanceTimersByTime(omur + 80);
    expect(l.kalan()).toEqual([]);
  });
  it('aynı anda gelenlerde de her efekt kendi süresinde: kısa olan uzun olanı beklemez', () => {
    const l = liste();
    const kisa = vurus(), gec = vurus({ delay: 900 });
    l.olay(kisa, gec);
    vi.advanceTimersByTime(efektSonu(kisa) + 80);
    expect(l.kalan()).toEqual([gec]);
    vi.advanceTimersByTime(900);
    expect(l.kalan()).toEqual([]);
  });
  it('süre: bekleme, parçaların en geç başlayanı ve döngünün iki turu', () => {
    const at = { col: 1, row: 1 }, ms = vurus().sprite.ms;
    expect(efektSonu(vurus({ delay: 200, points: [{ at, delay: 0 }, { at, delay: 150 }] }))).toBe(350 + ms);
    expect(efektSonu(vurus({ sprite: { ...vurus().sprite, loop: true } }))).toBe(2 * ms);
  });
  it('ekran kapanınca bekleyen zamanlayıcı kalmaz', () => {
    const l = liste();
    l.olay(vurus()); l.olay(vurus({ delay: 500 }));
    l.defter.kapat();
    expect(vi.getTimerCount()).toBe(0);
  });
});
