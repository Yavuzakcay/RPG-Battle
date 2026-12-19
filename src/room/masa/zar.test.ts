/**
 * Görev ODA-8c: ortak zar günlüğü. Saf çekirdek (ifade, sınırlar, kh/kl/avantaj, görünürlük, hız) ve bellek hub'ında
 * host + iki istemci: host atar, herkese açık zar herkese, gizli zar yalnız atana ve Game Master'a; dönen üye görebildiği
 * geçmişi alır; hatalı ifade `zar_red`; diriltilen host eski zarlarla başlar.
 */
import { describe, it, expect } from 'vitest';
import { seeded } from '../../sim/balance';
import { bellekHub } from '../adapters/memory';
import { OdaHost, type HostOlayi } from '../host';
import { OdaIstemci, type IstemciOlayi } from '../client';
import { mesajMi, ODA_PROTOKOL, type SurumBilgisi } from '../protocol';
import { atilanlar, gunlugeEkle, zarAt, zarGorur, zarHizi, zarIfadesiCoz, zarKaydiMi, zarKaydiOlustur, type ZarKaydi } from './zar';

const SURUM: SurumBilgisi = { protokol: ODA_PROTOKOL, uygulama: 'o8c-test', kuralSurumu: 157 };
const ODA = { ad: 'M', gmAdi: 'Usta', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] };

describe('ODA-8c: zar ifadesi (saf)', () => {
  it('NdM±K, kh/kl, avantaj/dezavantaj; düzgün yazım', () => {
    expect(zarIfadesiCoz('1d20+5')).toMatchObject({ sayi: 1, yuz: 20, ek: 5, metin: '1d20+5' });
    expect(zarIfadesiCoz(' d20 ')).toMatchObject({ sayi: 1, yuz: 20, ek: 0, metin: '1d20' });
    expect(zarIfadesiCoz('4d6kh3')).toMatchObject({ sayi: 4, yuz: 6, tut: { tur: 'kh', n: 3 }, metin: '4d6kh3' });
    expect(zarIfadesiCoz('2d20kl')).toMatchObject({ sayi: 2, tut: { tur: 'kl', n: 1 }, metin: '2d20kl1' });
    expect(zarIfadesiCoz('1d20+3 adv')).toMatchObject({ sayi: 2, yuz: 20, ek: 3, tut: { tur: 'kh', n: 1 }, mod: 'adv', metin: '1d20+3 adv' });
    expect(zarIfadesiCoz('d20 dezavantaj')).toMatchObject({ sayi: 2, tut: { tur: 'kl', n: 1 }, mod: 'dis', metin: '1d20 dis' });
    expect(zarIfadesiCoz('1D100-2')).toMatchObject({ yuz: 100, ek: -2, metin: '1d100-2' });
  });
  it('sınırlar: en çok 20 zar, d100, geçersiz biçimler', () => {
    expect(zarIfadesiCoz('20d6')).toMatchObject({ sayi: 20 });
    expect(zarIfadesiCoz('21d6')).toEqual({ hata: 'cok_zar' });
    expect(zarIfadesiCoz('1d101')).toEqual({ hata: 'yuz' });
    for (const x of ['', '5', 'd1', '0d6', 'abc', '2d6 adv', '1d20kh1 adv', '4d6kh5', '4d6kh0', '1d6+5000', 'x'.repeat(41)]) {
      expect(zarIfadesiCoz(x), x).toHaveProperty('hata');
    }
  });
  it('kh/kl sayılmayanları ayırır; toplam yalnız sayılanlar + ek', () => {
    expect(atilanlar([3, 6, 1, 4], { tur: 'kh', n: 3 })).toEqual([2]);
    expect(atilanlar([5, 5, 2], { tur: 'kl', n: 1 })).toEqual([0, 1]);
    expect(atilanlar([2, 2], { tur: 'kh', n: 1 })).toEqual([1]);
    const z = zarIfadesiCoz('4d6kh3+1');
    if ('hata' in z) throw new Error('ifade');
    // Sıralı Rng: d6'da 0,5 → 4, 0,99 → 6, 0 → 1, 0,4 → 3.
    const sira = [0.5, 0.99, 0, 0.4];
    const r = zarAt(z, () => sira.shift() ?? 0);
    expect(r).toEqual({ zarlar: [4, 6, 1, 3], atilan: [2], toplam: 14 });
  });
  it('kayıt: etiket sınırı, görünürlük, biçim denetimi, günlük ve hız kovası', () => {
    const kim = { istemciId: 'A', ad: 'Ada' };
    const k = zarKaydiOlustur({ id: 'k1', zaman: 'z', kimden: kim, ifade: '2d8', gorunurluk: 'gm', etiket: '  Kılıç  ' }, seeded(5)) as ZarKaydi;
    expect(k).toMatchObject({ ifade: '2d8', gorunurluk: 'gm', etiket: 'Kılıç' });
    expect(k.zarlar).toHaveLength(2);
    expect(zarKaydiMi(k)).toBe(true);
    expect(zarKaydiOlustur({ id: 'k2', zaman: 'z', kimden: kim, ifade: '1d4', gorunurluk: 'herkes', etiket: 'x'.repeat(61) }, seeded(5))).toEqual({ hata: 'etiket' });
    expect(zarGorur(k, 'A', false)).toBe(true);
    expect(zarGorur(k, 'B', false)).toBe(false);
    expect(zarGorur(k, 'B', true)).toBe(true);
    expect(zarKaydiMi({ ...k, zarlar: [] })).toBe(false);
    expect(zarKaydiMi({ ...k, gorunurluk: 'gizli' })).toBe(false);
    let g: ZarKaydi[] = [];
    for (let i = 0; i < 105; i++) g = gunlugeEkle(g, { ...k, id: `k${i}` });
    expect(g).toHaveLength(100);
    expect(g[0]?.id).toBe('k5');
    expect(gunlugeEkle(g, { ...k, id: 'k104' })).toHaveLength(100);
    let z: number[] = [];
    for (let i = 0; i < 5; i++) z = zarHizi(z, 1000 + i) as number[];
    expect(zarHizi(z, 1100)).toBeNull();
    expect(zarHizi(z, 2010)).not.toBeNull();
  });
});

async function masa(oncekiZarlar?: ZarKaydi[]) {
  const hub = bellekHub();
  const oh: HostOlayi[] = [];
  const saat = { ms: Date.parse('2026-12-19T10:00:00Z') };
  const host = new OdaHost({ transport: hub.baglanti(), kod: '555555', hostId: 'gm', surum: SURUM, rng: seeded(1), zarRng: seeded(9), oda: ODA, olay: (e) => oh.push(e), simdi: () => saat.ms, ...(oncekiZarlar ? { oncekiZarlar } : {}) });
  await host.baslat();
  const a = new OdaIstemci({ transport: hub.baglanti(), kod: '555555', istemciId: 'A', ad: 'Ada', surum: SURUM });
  const b = new OdaIstemci({ transport: hub.baglanti(), kod: '555555', istemciId: 'B', ad: 'Bora', surum: SURUM });
  const oa: IstemciOlayi[] = [], ob: IstemciOlayi[] = [];
  a.abone((o) => oa.push(o)); b.abone((o) => ob.push(o));
  await a.baglan(); await b.baglan(); hub.bosalt();
  return { hub, host, a, b, oa, ob, oh, saat };
}

describe('ODA-8c: zar günlüğü odada', () => {
  it('protokol 3; zar mesajları doğrulanır ve istemciden gidebilenler ayrı', () => {
    expect(ODA_PROTOKOL).toBeGreaterThanOrEqual(3);
    expect(mesajMi({ t: 'zar_at', istekId: 'q', ifade: '1d20', gorunurluk: 'herkes' })).toBe(true);
    expect(mesajMi({ t: 'zar_at', istekId: 'q', ifade: '1d20', gorunurluk: 'gizli' })).toBe(false);
    expect(mesajMi({ t: 'zar_at', istekId: 'q', ifade: '1d20', gorunurluk: 'gm', etiket: 'x'.repeat(61) })).toBe(false);
    expect(mesajMi({ t: 'zar_red', istekId: 'q', neden: 'hiz' })).toBe(true);
    expect(mesajMi({ t: 'zar_gecmisi', kayitlar: [{ id: 1 }] })).toBe(false);
  });

  it('host atar; açık zar herkese aynı sonuçla gider, Game Master günlüğünde de', async () => {
    const m = await masa();
    expect('istekId' in m.a.zarAt('4d6kh3', 'herkes', 'Güç')).toBe(true);
    m.hub.bosalt();
    const k = m.host.zarGunlugu()[0] as ZarKaydi;
    expect(k).toMatchObject({ kimden: { istemciId: 'A', ad: 'Ada' }, ifade: '4d6kh3', gorunurluk: 'herkes', etiket: 'Güç' });
    expect(m.a.zarGunlugu).toEqual([k]);
    expect(m.b.zarGunlugu).toEqual([k]);
    expect(m.oh.some((e) => e.tur === 'zar')).toBe(true);
    expect(m.oa.some((e) => e.tur === 'zar' && e.yeni?.id === k.id)).toBe(true);
  });

  it('gizli zar yalnız atana ve Game Master\'a; Game Master\'ın gizlisi kimseye gitmez', async () => {
    const m = await masa();
    m.a.zarAt('1d20+2', 'gm'); m.hub.bosalt();
    expect(m.a.zarGunlugu).toHaveLength(1);
    expect(m.b.zarGunlugu).toEqual([]);
    expect(m.host.zarGunlugu()).toHaveLength(1);
    const g = m.host.zarAt('1d100', 'gm', 'Rastgele karşılaşma');
    expect(g).toMatchObject({ kimden: { istemciId: 'gm', ad: 'Usta' } });
    m.hub.bosalt();
    expect(m.a.zarGunlugu).toHaveLength(1);
    expect(m.b.zarGunlugu).toEqual([]);
    m.host.zarAt('1d20 adv', 'herkes'); m.hub.bosalt();
    expect(m.b.zarGunlugu.map((x) => x.ifade)).toEqual(['1d20 adv']);
    expect(m.b.zarGunlugu[0]?.zarlar).toHaveLength(2);
  });

  it('hatalı ifade istemcide durur; elle gönderilen bozuk istek zar_red alır; hız kovası saniyede 5', async () => {
    const m = await masa();
    expect(m.a.zarAt('99d6', 'herkes')).toEqual({ hata: 'cok_zar' });
    // Doğrulayıcıyı geçen ama ifadesi bozuk istek (eski/kurcalanmış istemci).
    (m.a as unknown as { gonder: (x: unknown) => void }).gonder({ t: 'zar_at', istekId: 'elle', ifade: '1d7000', gorunurluk: 'herkes' });
    m.hub.bosalt();
    expect(m.oa).toContainEqual({ tur: 'zar_red', istekId: 'elle', neden: 'yuz' });
    for (let i = 0; i < 6; i++) m.a.zarAt('1d6', 'herkes');
    m.hub.bosalt();
    expect(m.host.zarGunlugu()).toHaveLength(5);
    expect(m.oa.filter((e) => e.tur === 'zar_red' && e.neden === 'hiz')).toHaveLength(1);
    m.saat.ms += 1500;
    m.a.zarAt('1d6', 'herkes'); m.hub.bosalt();
    expect(m.host.zarGunlugu()).toHaveLength(6);
  });

  it('dönen üye görebildiği geçmişi alır (gizli başkasının zarı yok); diriltilen host eski zarlarla başlar', async () => {
    const m = await masa();
    m.a.zarAt('1d8', 'herkes'); m.a.zarAt('1d4', 'gm'); m.hub.bosalt();
    m.host.zarAt('1d12', 'gm'); m.hub.bosalt();
    m.hub.kopar('B'); m.hub.bosalt();
    m.host.zarAt('2d6', 'herkes'); m.hub.bosalt();
    expect(m.b.zarGunlugu.map((x) => x.ifade)).toEqual(['1d8']);
    m.hub.bagla('B'); m.b.katilGonder(); m.hub.bosalt();
    expect(m.b.zarGunlugu.map((x) => x.ifade)).toEqual(['1d8', '2d6']);
    m.hub.bagla('A'); m.a.katilGonder(); m.hub.bosalt();
    expect(m.a.zarGunlugu.map((x) => x.ifade)).toEqual(['1d8', '1d4', '2d6']);
    const eski = m.host.zarKayitlari();
    expect(eski).toHaveLength(4);
    const d = await masa(eski);
    expect(d.host.zarGunlugu()).toEqual(eski);
    expect(d.b.zarGunlugu.map((x) => x.ifade)).toEqual(['1d8', '2d6']);
  });
});
