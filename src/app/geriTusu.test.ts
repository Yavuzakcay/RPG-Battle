/**
 * Görev DOKUNMA (madde 4): geri tuşu. Kapanma sırası (katman, sonra son açılan), savaşın kendi sırası ve tarayıcı geçmişi (taklit):
 * açık bir şey varken geri sayfada kalır, ana ekranda ilk geri çıkarır.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { GERI, NOBETCI, geri, geriBaslat, geriKaydet, geriVar, type GeriPencere } from './geriTusu';
import { SAVAS_GERI_SIRASI, savasGeriAdimi } from '../ui/savasGeri';

let temizle: Array<() => void> = [];
afterEach(() => { for (const f of temizle.reverse()) f(); temizle = []; expect(geriVar()).toBe(false); });
const kaydet = (is: () => unknown, k?: Parameters<typeof geriKaydet>[1]) => { const f = geriKaydet(is, k); temizle.push(f); return f; };

describe('kapanma sırası', () => {
  it('üst katman önce, aynı katmanda son açılan önce; hiçbiri yoksa false (kabuk çıkar)', () => {
    const iz: string[] = [];
    expect(geri()).toBe(false);
    const ekran = kaydet(() => iz.push('ekran'), GERI.ekran);
    const kutu = kaydet(() => iz.push('kutu'), GERI.ust);
    const alt1 = kaydet(() => iz.push('alt1')), alt2 = kaydet(() => iz.push('alt2'));
    const pencere = kaydet(() => iz.push('pencere'), GERI.pencere);
    for (const f of [kutu, pencere, alt2, alt1, ekran]) { expect(geri()).toBe(true); f(); }
    expect(iz).toEqual(['kutu', 'pencere', 'alt2', 'alt1', 'ekran']);
    expect(geri()).toBe(false);
  });
  it('işlemeyen (false) kayıt atlanır', () => {
    const iz: string[] = [];
    kaydet(() => iz.push('alt'));
    kaydet(() => false, GERI.pencere);
    expect(geri()).toBe(true);
    expect(iz).toEqual(['alt']);
  });
});

describe('savaşta sıra', () => {
  it('açık olanlar tek tek, listedeki sırayla kapanır; sonra çıkış sorulur', () => {
    const acik = Object.fromEntries(SAVAS_GERI_SIRASI.map((x) => [x, true])) as Record<string, boolean>;
    const iz: string[] = [];
    for (let i = 0; i <= SAVAS_GERI_SIRASI.length; i++) { const a = savasGeriAdimi(acik, false); iz.push(a); acik[a] = false; }
    expect(iz).toEqual([...SAVAS_GERI_SIRASI, 'sor']);
  });
  it('yaratık çekmecesi > ≡ > hedef balonu > kip > alt menü > alt çekmece > soru; biten savaşta soru yok', () => {
    expect(savasGeriAdimi({ cekmece: true, kip: true, altCekmece: true }, false)).toBe('cekmece');
    expect(savasGeriAdimi({ hedef: true, kip: true, altCekmece: true }, false)).toBe('hedef');
    expect(savasGeriAdimi({ kip: true, altCekmece: true }, false)).toBe('kip');
    expect(savasGeriAdimi({ altMenu: true, altCekmece: true }, false)).toBe('altMenu');
    expect(savasGeriAdimi({ altCekmece: true }, false)).toBe('altCekmece');
    expect(savasGeriAdimi({}, false)).toBe('sor');
    expect(savasGeriAdimi({}, true)).toBe('cik');
    expect(savasGeriAdimi({ kesif: true }, true)).toBe('kesif');
  });
});

/** Tarayıcı geçmişi taklidi: girdiler, `go`, geri tuşu; `cikti` uygulamadan çıkıldığını söyler. Zamanlayıcılar elle akar. */
function tarayici(hash = '') {
  type G = { state: unknown; hash: string };
  const dinleyen = new Map<string, Set<(e: never) => void>>();
  const isler: Array<() => void> = [];
  let g: G[] = [{ state: null, hash }], i = 0, cikti = false;
  const pop = () => { for (const f of [...(dinleyen.get('popstate') ?? [])]) f({ state: g[i]!.state } as never); };
  const git = (n: number) => { if (i + n < 0) { cikti = true; return; } if (i + n >= g.length || n === 0) return; i += n; pop(); };
  const w = {
    history: {
      get state() { return g[i]!.state; },
      pushState: (s: unknown) => { g = [...g.slice(0, i + 1), { state: s, hash: g[i]!.hash }]; i += 1; },
      replaceState: (s: unknown) => { g[i] = { ...g[i]!, state: s }; },
      go: (n: number) => { isler.push(() => git(n)); },
    },
    location: { get hash() { return g[i]!.hash; } },
    addEventListener: (t: string, f: (e: never) => void) => { dinleyen.set(t, (dinleyen.get(t) ?? new Set()).add(f)); },
    removeEventListener: (t: string, f: (e: never) => void) => { dinleyen.get(t)?.delete(f); },
    setTimeout: (f: () => void) => isler.push(f), clearTimeout: () => undefined,
  } as unknown as GeriPencere;
  const ak = () => { while (isler.length) isler.shift()!(); };
  return { w, ak, boy: () => g.length, sira: () => i, cikti: () => cikti,
    geriTusu: () => { git(-1); ak(); }, ileriTusu: () => { git(1); ak(); },
    dokun: () => { for (const f of dinleyen.get('pointerup') ?? []) f({} as never); ak(); },
    hashGit: (h: string) => { g = [...g.slice(0, i + 1), { state: null, hash: h }]; i += 1; pop(); ak(); } };
}

describe('tarayıcı geçmişi', () => {
  it('ana ekranda ilk geri çıkarır; alt ekranda önceki ekrana döner, sonra çıkarır', () => {
    const b = tarayici();
    temizle.push(geriBaslat(b.w)); b.ak();
    expect(b.boy()).toBe(1);
    let ekran = 'liste';
    const sil = kaydet(() => { ekran = 'ana'; sil(); }, GERI.ekran);
    b.ak();
    expect(b.sira()).toBe(NOBETCI);
    b.geriTusu();
    expect(ekran).toBe('ana');
    expect(b.sira()).toBe(0);
    expect(b.cikti()).toBe(false);
    b.geriTusu();
    expect(b.cikti()).toBe(true);
  });
  it('araya dokunuş girmeden art arda geri: her biri bir şey kapatır; dokunuş nöbetçileri tamamlar', () => {
    const b = tarayici();
    temizle.push(geriBaslat(b.w));
    let n = 0;
    kaydet(() => { n += 1; }, GERI.ekran);
    b.ak();
    for (let k = 1; k <= NOBETCI - 1; k++) { b.geriTusu(); expect(n).toBe(k); expect(b.sira()).toBe(NOBETCI - k); }
    b.dokun();
    expect(b.sira()).toBe(NOBETCI);
    // Hepsi harcansa da kapatılacak bir şey varken sayfada kalınır.
    for (let k = 0; k < NOBETCI * 2; k++) b.geriTusu();
    expect(b.cikti()).toBe(false);
  });
  it('ileri tuşu bir şey kapatmaz; adresle açılan geliştirici sayfasından geri onu kapatır, alttakini değil', () => {
    const b = tarayici();
    temizle.push(geriBaslat(b.w));
    let n = 0;
    kaydet(() => { n += 1; }, GERI.ekran);
    b.ak();
    b.geriTusu(); b.ileriTusu();
    expect(n).toBe(1);
    b.hashGit('#galeri');
    b.geriTusu();
    expect(b.w.location.hash).toBe('');
    expect(n).toBe(1);
    b.geriTusu();
    expect(n).toBe(2);
  });
  it('yenilenen sayfada kalan nöbetçiler geri sarılır; kabuk işlevi pencerede', () => {
    const b = tarayici();
    b.w.history.replaceState({ geri: 0 }, ''); b.w.history.pushState({ geri: 1 }, ''); b.w.history.pushState({ geri: 2 }, '');
    const coz = geriBaslat(b.w); b.ak();
    expect(b.sira()).toBe(0);
    expect(b.w.diceHexGeri?.()).toBe(false);
    coz();
    expect(b.w.diceHexGeri).toBeUndefined();
  });
});
