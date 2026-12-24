/** Görev SAGLAMLIK: inmeyen parça (HTML yanıtı), sürüm denetimi, yenileme sınırı ve dönüş kaydı, ana betik koruması. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANA_DENEME_KEY, acilisKorumasi, anaEtiketle } from '../../scripts/lib/acilis-korumasi.mjs';
import { ARALAR_MS, TAKILMA_KUTU_MS, TAKILMA_MS, parcaHatasiMi, parcaOrtamiAyarla, parcaYukle, sessizce, type ParcaOrtami } from './parcaYukle';
import { anaDosya, calisanDosya, surumDurumu } from './surumDenetimi';

/** Üç tarayıcının HTML yanıtında verdiği hatalar ve Vite'ın stil hatası. */
const HATALAR = [
  'Failed to fetch dynamically imported module: http://x/assets/K-11111111.js', 'error loading dynamically imported module: http://x/assets/K-11111111.js',
  "'text/html' is not a valid JavaScript MIME type.", 'Importing a module script failed.', 'Unable to preload CSS for /assets/K-11111111.css',
];
const DOSYALAR = ['/assets/K-11111111.css', '/assets/K-11111111.js'];
const hata = () => new TypeError(HATALAR[0]);

function kur(o: Partial<ParcaOrtami> = {}) {
  const gunluk: string[] = [];
  const beklemeler: number[] = [];
  let tekrar: (() => void) | undefined;
  parcaOrtamiAyarla({
    surum: async () => 'ayni', yokla: async () => true, yenile: async () => false,
    bekle: async (ms) => { beklemeler.push(ms); },
    goster: (_id, d, t) => { gunluk.push(d ?? 'kapat'); tekrar = t; },
    ...o,
  });
  return { gunluk, beklemeler, tekrar: () => tekrar?.() };
}
/** İlk `n` çağrıda düşen parça. */
const dusen = (n: number) => { let i = 0; return vi.fn(async () => { if (i++ < n) throw hata(); return 'modül'; }); };
const sonsuz = <T,>() => new Promise<T>(() => { /* hiç bitmez */ });

afterEach(() => { parcaOrtamiAyarla(null); vi.useRealTimers(); });

describe('SAGLAMLIK: inmeyen parça', () => {
  it('üç tarayıcının hatasını tanır, modülün kendi hatasını tanımaz ve yeniden denemez', async () => {
    for (const m of HATALAR) expect(parcaHatasiMi(new TypeError(m)), m).toBe(true);
    const o = kur(), f = vi.fn(async () => { throw new Error('x is not a function'); });
    await expect(parcaYukle(f, () => DOSYALAR)).rejects.toThrow('x is not a function');
    expect([f.mock.calls.length, o.gunluk]).toEqual([1, []]);
  });

  it('sürüm aynıysa birkaç saniye arayla kendiliğinden dener, gelince bildirim kapanır', async () => {
    const o = kur(), f = dusen(2);
    await expect(parcaYukle(f, () => DOSYALAR)).resolves.toBe('modül');
    expect(f).toHaveBeenCalledTimes(3);
    expect(o.gunluk).toEqual(['bekleniyor', 'bekleniyor', 'kapat']);
    expect(o.beklemeler).toEqual(ARALAR_MS.slice(0, 2));
  });

  it('dosya hâlâ HTML ise import çağrılmaz; denemeler bitince "açılamadı", "Yeniden dene" beklemeden açar', async () => {
    let geliyor = false, bekleme = 0;
    const f = dusen(1);
    const o = kur({ yokla: async () => geliyor, bekle: () => (++bekleme > ARALAR_MS.length ? sonsuz() : Promise.resolve()) });
    const p = parcaYukle(f, () => DOSYALAR);
    await vi.waitFor(() => expect(o.gunluk.at(-1)).toBe('acilamadi'));
    expect(f).toHaveBeenCalledTimes(1);
    geliyor = true;
    o.tekrar();
    await expect(p).resolves.toBe('modül');
    expect(o.gunluk.at(-1)).toBe('kapat');
  });

  it('yeni sürümde sayfa yenilenir, çağrı askıda kalır; koruma izin vermezse denemeler sürer', async () => {
    const yenile = vi.fn(async () => true);
    const o = kur({ surum: async () => 'yeni', yenile });
    const bitti = vi.fn();
    void parcaYukle(dusen(9), () => DOSYALAR).then(bitti, bitti);
    await vi.waitFor(() => expect(yenile).toHaveBeenCalledWith('/assets/K-11111111.js', false));
    await new Promise((r) => { setTimeout(r, 5); });
    expect([bitti.mock.calls.length, o.gunluk]).toEqual([0, []]);
    kur({ surum: async () => 'yeni' });
    await expect(parcaYukle(dusen(1), () => DOSYALAR)).resolves.toBe('modül');
  });

  it('WebKit: dosya geliyor ama import düşmeyi sürdürüyor: sayfa yenilenir (sürüm aynı)', async () => {
    const yenile = vi.fn(async () => true);
    kur({ yenile });
    void parcaYukle(dusen(99), () => DOSYALAR);
    await vi.waitFor(() => expect(yenile).toHaveBeenCalledTimes(1));
  });

  it('sessiz parça: bildirim ve yenileme yok; sürüm aynıysa dener, yeniyse hatayı hemen verir', async () => {
    const yenile = vi.fn(async () => true);
    const o = kur({ yenile });
    await expect(sessizce(() => parcaYukle(dusen(2), () => DOSYALAR))).resolves.toBe('modül');
    kur({ yenile, surum: async () => 'yeni' });
    const f = dusen(9);
    await expect(sessizce(() => parcaYukle(f, () => DOSYALAR))).rejects.toThrow(/dynamically imported/);
    expect([f.mock.calls.length, yenile.mock.calls.length, o.gunluk]).toEqual([1, 0, []]);
  });

  it('hiç yanıt gelmeyen parça: önce "geç iniyor", sonra "açılamadı"; "Yeniden dene" yeniler', () => {
    vi.useFakeTimers();
    const yenile = vi.fn(async () => true);
    const o = kur({ yenile });
    void parcaYukle(() => sonsuz<string>(), () => DOSYALAR);
    vi.advanceTimersByTime(TAKILMA_MS);
    expect(o.gunluk).toEqual(['bekleniyor']);
    vi.advanceTimersByTime(TAKILMA_KUTU_MS);
    expect(o.gunluk).toEqual(['bekleniyor', 'acilamadi']);
    expect(yenile).not.toHaveBeenCalled();
    o.tekrar();
    expect(yenile).toHaveBeenCalledWith('/assets/K-11111111.js', true);
  });
});

describe('SAGLAMLIK: sürüm denetimi', () => {
  const HTML = (ad: string) => `<script>1</script><script type="module" crossorigin src="/assets/${ad}"></script>`;
  it('ana dosyayı bulur (derlemenin etiketiyle de), yabancı sayfada null', () => {
    expect(anaDosya(anaEtiketle(HTML('index-abc.js')))).toBe('/assets/index-abc.js');
    expect(anaDosya('<html><body>Ağa giriş yapın</body></html>')).toBeNull();
    expect(calisanDosya({ querySelector: () => ({ getAttribute: () => '/assets/index-abc.js?x=1' }) } as never)).toBe('index-abc.js');
  });
  it('aynı, yeni, ulaşılamadı', async () => {
    vi.stubGlobal('document', { querySelector: () => ({ getAttribute: () => '/assets/index-abc.js' }) });
    let z = 1e6;
    const saat = vi.spyOn(Date, 'now').mockImplementation(() => (z += 10_000));
    const sor = (yanit: () => Promise<Response>) => surumDurumu(100, yanit as never);
    expect(await sor(async () => new Response(HTML('index-abc.js')))).toBe('ayni');
    expect(await sor(async () => new Response(HTML('index-def.js')))).toBe('yeni');
    expect(await sor(async () => new Response('<p>otel wifi</p>'))).toBe('ulasilamadi');
    expect(await sor(async () => { throw new TypeError('ağ yok'); })).toBe('ulasilamadi');
    saat.mockRestore();
    vi.unstubAllGlobals();
  });
});

const depo = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }; };

describe('SAGLAMLIK: yenileme ve dönüş', () => {
  const reload = vi.fn();
  let kapan: () => void = () => {};
  const taze = async () => { vi.resetModules(); return import('./kurtarma'); };
  beforeEach(() => { reload.mockClear(); vi.stubGlobal('sessionStorage', depo()); vi.stubGlobal('location', { reload, pathname: '/' }); vi.stubGlobal('addEventListener', (t: string, f: () => void) => { if (t === 'pagehide') kapan = f; }); });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('kendiliğinden yenileme: aynı neden bir kez, 10 dakikada en çok üç; sekme deposu yoksa hiç', async () => {
    const { yenilemeIzni } = await taze();
    expect(['a', 'a', 'b', 'c', 'd'].map((n) => yenilemeIzni(n, 1000))).toEqual([true, false, true, true, false]);
    expect(yenilemeIzni('a', 1000 + 11 * 60_000)).toBe(true);
    vi.stubGlobal('sessionStorage', undefined);
    expect(yenilemeIzni('z')).toBe(false);
  });

  it('savaş kaydedilip dönüş yeri yazılır, yeni sayfa onu bir kez okur; ikinci parça aynı anda yeniden yenilemez', async () => {
    const k = await taze();
    k.kurtarmaKaynagi('ekran', () => ({ ekran: { name: 'battle' }, savas: 'rpg-battle-save' }));
    expect(await k.yenileVeDon('/assets/K.js')).toBe(true);
    expect(await k.yenileVeDon('/assets/L.js')).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    const yeni = await taze();
    expect(yeni.bekleyenDonus()).toMatchObject({ ekran: { name: 'battle' }, savas: 'rpg-battle-save' });
    yeni.donusTuket();
    expect((await taze()).bekleyenDonus()).toBeNull();
  });

  it('yenileme başlamışken başka ekrana geçen oyuncu o ekrana döner', async () => {
    const k = await taze();
    let ekran = 'home';
    k.kurtarmaKaynagi('ekran', () => ({ ekran: { name: ekran } }));
    await k.yenileVeDon('/assets/K.js');
    ekran = 'dex';
    kapan();
    expect((await taze()).bekleyenDonus()).toMatchObject({ ekran: { name: 'dex' } });
  });

  it('kaydı yazılamayan savaş kendiliğinden kapatılmaz', async () => {
    const k = await taze();
    k.kurtarmaKaynagi('ekran', () => ({ ekran: { name: 'battle' }, savas: 'rpg-battle-save', kayitsiz: true }));
    expect(await k.yenileVeDon('/assets/K.js')).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('çöken ekranın durumu okunamazsa son bilinen yere dönülür', async () => {
    const k = await taze();
    let coktu = false;
    k.kurtarmaKaynagi('ekran', () => { if (coktu) throw new Error('çöktü'); return { ekran: { name: 'status' } }; });
    k.donusHazirla();
    coktu = true;
    expect(k.donusHazirla()).toEqual({ ekran: { name: 'status' } });
  });

  it('parça yoklaması: HTML yanıtı parça sayılmaz', async () => {
    const { parcaYokla } = await taze();
    let tip = 'text/html; charset=utf-8';
    vi.stubGlobal('fetch', async () => new Response('x', { headers: { 'content-type': tip } }));
    expect(await parcaYokla(['/assets/K.js'])).toBe(false);
    tip = 'application/javascript';
    expect(await parcaYokla(['/assets/K.js'])).toBe(true);
  });
});

describe('SAGLAMLIK: ana betik koruması (index.html içinde)', () => {
  it('2, 4, 8 sn sonra yeniler, sonra düğme gösterir; başka öğenin hatasına karışmaz', () => {
    const s = depo(), beklemeler: number[] = [];
    let kutu: Array<{ textContent?: string }> = [];
    const ac = (etiket: boolean) => {
      let dinle: (e: unknown) => void = () => {};
      const el = (ad: string) => ({ ad, style: {}, setAttribute: () => {}, appendChild: (x: never) => { kutu.push(x); } });
      new Function('addEventListener', 'sessionStorage', 'localStorage', 'setTimeout', 'location', 'document', acilisKorumasi)(
        (tur: string, fn: typeof dinle) => { if (tur === 'error') dinle = fn; }, s, depo(), (_: unknown, ms: number) => beklemeler.push(ms), { reload: () => {} }, { body: el('body'), createElement: el },
      );
      dinle({ target: { hasAttribute: (a: string) => etiket && a === 'data-ana' } });
    };
    ac(false);
    expect(s.getItem(ANA_DENEME_KEY)).toBeNull();
    for (let i = 0; i < 3; i++) ac(true);
    expect([beklemeler, kutu.length]).toEqual([[2000, 4000, 8000], 0]);
    ac(true);
    expect(beklemeler.length).toBe(3);
    expect(kutu.map((x) => x.textContent)).toEqual(expect.arrayContaining(['Oyun açılamadı', 'Yeniden dene']));
    kutu = [];
  });
});
