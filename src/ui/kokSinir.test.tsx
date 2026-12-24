/** Görev SAGLAMLIK: kök hata sınırı, sayfa hatalarının günlüğü, süs katmanı, "Yeni sürüm hazır" (tıklamalar tarayıcıda: scripts/yayin-dayanikli-e2e.mjs). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToPipeableStream, renderToStaticMarkup } from 'react-dom/server';
import { Suspense } from 'react';
import { Writable } from 'node:stream';
import { setLang } from '../i18n';
import { YAPI } from '../app/yapi';
import { kurtarmaKaynagi } from '../app/kurtarma';
import { KokHata, KokSinir, hataMetni } from './KokSinir';
import { hatalariDinle } from './kurtarmaKur';
import { sus } from './sus';
import { YeniSurum } from './YeniSurum';

afterEach(async () => { vi.useRealTimers(); await setLang('tr'); });
const bos = () => { /* boş */ };

describe('SAGLAMLIK: kök hata sınırı', () => {
  it('üç düğme; dönülecek yer yoksa "devam" yok; kaydedilemeyen savaş söylenir', async () => {
    const h = renderToStaticMarkup(<KokHata ekran="battle" mesaj="x" devam={bos} ana={bos} />);
    for (const s of ['Kaldığın yerden devam et', 'Ana ekran', 'Hatayı kopyala', 'son hâliyle kaydedildi']) expect(h).toContain(s);
    expect(renderToStaticMarkup(<KokHata ekran="home" mesaj="x" ana={bos} />)).not.toContain('kok-devam');
    expect(renderToStaticMarkup(<KokHata ekran="battle" mesaj="x" devam={bos} ana={bos} kayitsiz />)).toContain('kaydedilemedi');
    await setLang('en');
    expect(renderToStaticMarkup(<KokHata ekran="battle" mesaj="x" devam={bos} ana={bos} />)).toContain('latest state was saved');
  });

  it('çökünce ekranlar sökülmeden savaş kaydedilir, dönüş yeri tutulur; kopyada yalnız sürüm, ekran, mesaj', () => {
    const kaydet = vi.fn(() => ({ ekran: { name: 'battle', characters: [{ name: 'Gizli Ad' }] }, savas: 'rpg-battle-save' }));
    const kaldir = kurtarmaKaynagi('ekran', kaydet);
    const d = KokSinir.getDerivedStateFromError(new Error('çöktü'));
    kaldir();
    expect(kaydet).toHaveBeenCalledTimes(1);
    expect(d.donus?.savas).toBe('rpg-battle-save');
    const m = hataMetni(d.donus!.ekran.name, d.hata!.message);
    expect(m.split('\n')).toEqual([`Dice & Hex ${YAPI}`, 'battle', 'çöktü']);
  });
});

describe('SAGLAMLIK: sayfa hataları günlüğe', () => {
  it('error ve unhandledrejection yazılır; ölçüm uyarısı ve 5 sn içindeki yineleme yazılmaz', () => {
    vi.useFakeTimers();
    const d: Record<string, (e: unknown) => void> = {}, yaz = vi.fn();
    vi.stubGlobal('ErrorEvent', class {});
    hatalariDinle({ addEventListener: ((t: string, f: never) => { d[t] = f; }) as never }, yaz);
    d.error!({ message: 'Uncaught Error: a', error: new Error('a') });
    d.error!({ message: 'Uncaught Error: a', error: new Error('a') });
    d.error!({ message: 'ResizeObserver loop limit exceeded' });
    d.unhandledrejection!({ reason: 'b' });
    vi.setSystemTime(Date.now() + 6000);
    d.error!({ message: 'Uncaught Error: a', error: new Error('a') });
    vi.unstubAllGlobals();
    expect(yaz.mock.calls.map(([e]) => [e.where, e.message])).toEqual([['pencere', 'a'], ['promise', 'b'], ['pencere', 'a']]);
  });
});

const ciz = (el: React.ReactElement) => new Promise<string>((ok, hata) => {
  let m = '';
  const { pipe } = renderToPipeableStream(el, { onAllReady: () => pipe(new Writable({ write(c, _k, cb) { m += c; cb(); }, final(cb) { ok(m); cb(); } })), onError: hata });
});
describe('SAGLAMLIK: süs katmanı', () => {
  it('parçası inmezse boş çizilir, ekran çökmez', async () => {
    const Inmeyen = sus<() => React.ReactElement>(async () => { throw new TypeError('Failed to fetch dynamically imported module: x'); });
    const Inen = sus(async () => ({ default: () => <i>video</i> }));
    const h = await ciz(<Suspense fallback={null}><b>savaş</b><Inmeyen /><Inen /></Suspense>);
    expect(h).toContain('<b>savaş</b>');
    expect(h).toContain('<i>video</i>');
  });
});

it('SAGLAMLIK: "Yeni sürüm hazır" denetim bitmeden çizilmez', () => {
  expect(renderToStaticMarkup(<YeniSurum denetle={async () => 'yeni'} />)).toBe('');
});
