/**
 * Görev ODA-8f-2: kampanya notları ve oturum özeti. Saf çekirdek (yetki, eski sürüm, boyut, göç, özet verisi), kampanya
 * alanları (katılanlar, seviye atlama, özet notu) ve bellek hub'ında host + iki oyuncu: oyuncuya yalnız `herkes` notları
 * gider, `gm` notu hiçbir zarfta Game Master dışına çıkmaz, oyuncu yalnız kendi notunu düzenler, eski sürüm reddedilir,
 * Game Master kazanır, kampanyasız odada notlar kapalı.
 */
import { describe, it, expect } from 'vitest';
import { seeded } from '../../sim/balance';
import { bellekHub } from '../adapters/memory';
import { OdaHost, type HostOlayi } from '../host';
import { OdaIstemci, type IstemciOlayi } from '../client';
import { mesajMi, ODA_PROTOKOL, type SurumBilgisi } from '../protocol';
import type { Zarf } from '../transport';
import { demoCharacters } from '../../screens/fixtures';
import { kampanyaSirri, oyuncuKimligi } from './cihaz';
import {
  acikOturum, hostKampanyasi, kampanyaDosyasi, kampanyaDosyasiOku, kampanyaNormal, kampanyaNotlari, oturumBaslat, oturumOzetiBagla, oyuncuGordu,
  oyuncuKopyalari, savasEkle, yeniKampanya,
} from './kampanya';
import { NOT_AZAMI, NOT_DAKIKADA, NOT_METIN_AZAMI, notHizi, notlarNormal, notSil, notYaz, oturumOzetVerisi, oyuncuNotlari, type Not } from './notlar';
import type { ZarKaydi } from './zar';

const SURUM: SurumBilgisi = { protokol: ODA_PROTOKOL, uygulama: 'o8f2-test', kuralSurumu: 158 };
const ODA = { ad: 'K', gmAdi: 'Usta', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] };
const KID = 'c'.repeat(32);
const T = '2026-12-20T10:00:00.000Z';
const GM = { oyuncuId: null, ad: 'Usta', gm: true };
const ADA = { oyuncuId: 'adaadaadaadaadaa', ad: 'Ada', gm: false };
const BORA = { oyuncuId: 'boraboraboraborb', ad: 'Bora', gm: false };

const yaz = (l: readonly Not[], g: Parameters<typeof notYaz>[1], y: Parameters<typeof notYaz>[2], id = 'n1', rev?: number) => notYaz(l, g, y, T, id, rev);
function ok<T extends object>(r: T): Exclude<T, { hata: unknown }> { if ('hata' in r) throw new Error(String(r.hata)); return r as Exclude<T, { hata: unknown }>; }

describe('ODA-8f-2: notlar (saf)', () => {
  it('protokol 7+', () => expect(ODA_PROTOKOL).toBeGreaterThanOrEqual(7));

  it('yeni not, güncelleme, rev; oyuncu yalnız kendi herkes notunu, eski sürümden değil', () => {
    const a = ok(yaz([], { baslik: ' Harita ', metin: 'Kuzeyde mağara', gorunurluk: 'herkes' }, ADA));
    expect(a.not).toMatchObject({ id: 'n1', baslik: 'Harita', rev: 1, yazar: { oyuncuId: ADA.oyuncuId, ad: 'Ada' } });
    const b = ok(yaz(a.notlar, { id: 'n1', baslik: 'Harita', metin: 'Güneyde', gorunurluk: 'herkes' }, ADA, 'x', 1));
    expect(b.not.rev).toBe(2);
    expect(b.notlar).toHaveLength(1);
    expect(yaz(b.notlar, { id: 'n1', baslik: 'H', metin: '', gorunurluk: 'herkes' }, ADA, 'x', 1)).toEqual({ hata: 'eski_rev' });
    expect(yaz(b.notlar, { id: 'n1', baslik: 'H', metin: '', gorunurluk: 'herkes' }, BORA, 'x', 2)).toEqual({ hata: 'yetki' });
    // Game Master her notu düzenler, eski sürüm denetimi yok.
    expect(ok(yaz(b.notlar, { id: 'n1', baslik: 'GM', metin: '', gorunurluk: 'gm' }, GM, 'x', 1)).not).toMatchObject({ rev: 3, gorunurluk: 'gm', yazar: { oyuncuId: ADA.oyuncuId } });
    // Oyuncu herkes dışı yazamaz, oturum özeti yazamaz, kimliksiz yazamaz; boş not ve yok olan not.
    expect(yaz([], { baslik: 'x', metin: '', gorunurluk: 'gm' }, ADA)).toEqual({ hata: 'yetki' });
    expect(yaz([], { baslik: 'x', metin: '', gorunurluk: 'herkes', oturumId: 's' }, ADA)).toEqual({ hata: 'yetki' });
    expect(yaz([], { baslik: 'x', metin: '', gorunurluk: 'herkes' }, { ...ADA, oyuncuId: null })).toEqual({ hata: 'yetki' });
    expect(yaz([], { baslik: ' ', metin: '\n', gorunurluk: 'herkes' }, ADA)).toEqual({ hata: 'gecersiz' });
    expect(yaz([], { id: 'yok', baslik: 'x', metin: '', gorunurluk: 'herkes' }, GM)).toEqual({ hata: 'yok' });
    expect(yaz([], { baslik: 'x', metin: 'a'.repeat(NOT_METIN_AZAMI + 1), gorunurluk: 'herkes' }, GM)).toEqual({ hata: 'gecersiz' });
  });

  it('silme yetkisi, sınırlar, göç, hız kovası, oyuncu görünümü', () => {
    let l = ok(yaz([], { baslik: 'a', metin: '', gorunurluk: 'herkes' }, ADA, 'a')).notlar;
    l = ok(yaz(l, { baslik: 'g', metin: '', gorunurluk: 'gm' }, GM, 'g')).notlar;
    l = ok(yaz(l, { baslik: 'k', metin: '', gorunurluk: 'kendime' }, GM, 'k')).notlar;
    expect(oyuncuNotlari(l).map((n) => n.id)).toEqual(['a']);
    expect(notSil(l, 'a', BORA)).toEqual({ hata: 'yetki' });
    expect(notSil(l, 'g', ADA)).toEqual({ hata: 'yetki' });
    expect(ok(notSil(l, 'a', ADA)).notlar.map((n) => n.id)).toEqual(['g', 'k']);
    expect(ok(notSil(l, 'k', GM)).notlar.map((n) => n.id)).toEqual(['a', 'g']);
    // Sayı sınırı ve toplam metin sınırı.
    let dolu: Not[] = [];
    for (let i = 0; i < NOT_AZAMI; i++) dolu = ok(yaz(dolu, { baslik: `n${i}`, metin: '', gorunurluk: 'gm' }, GM, `n${i}`)).notlar;
    expect(yaz(dolu, { baslik: 'fazla', metin: '', gorunurluk: 'gm' }, GM, 'fazla')).toEqual({ hata: 'boyut' });
    let buyuk: Not[] = [];
    for (let i = 0; i < 39; i++) buyuk = ok(yaz(buyuk, { baslik: 'b', metin: 'x'.repeat(NOT_METIN_AZAMI), gorunurluk: 'gm' }, GM, `b${i}`)).notlar;
    expect(yaz(buyuk, { baslik: 'b', metin: 'x'.repeat(NOT_METIN_AZAMI), gorunurluk: 'gm' }, GM, 'b99')).toEqual({ hata: 'boyut' });
    // Göç: bozuk ve yinelenen atılır.
    expect(notlarNormal([l[0], l[0], { id: 'BOZUK' }, null]).map((n) => n.id)).toEqual(['a']);
    // Hız kovası: dakikada en çok NOT_DAKIKADA.
    let kova: number[] = [];
    for (let i = 0; i < NOT_DAKIKADA; i++) kova = notHizi(kova, 1000 + i)!;
    expect(notHizi(kova, 2000)).toBeNull();
    expect(notHizi(kova, 62_000)).not.toBeNull();
  });

  it('oturum özeti verisi: katılanlar, savaşlar, seviyeler, açık d20 zarları (oturumdan önceki ve gizli sayılmaz)', () => {
    const z = (zaman: string, ifade: string, zarlar: number[], gorunurluk: 'herkes' | 'gm' = 'herkes', atilan?: number[]): ZarKaydi =>
      ({ id: zaman + ifade, zaman, kimden: { istemciId: 'A', ad: 'Ada' }, ifade, zarlar, toplam: 0, gorunurluk, ...(atilan ? { atilan } : {}) });
    const v = oturumOzetVerisi({ basla: T, savaslar: [{ harita: 'col', sonuc: 'zafer', tur: 4, dusenler: ['Bor'] }], seviyeler: [{ karakterId: 'c', ad: 'Mira', eski: 3, yeni: 4 }] },
      ['Ada', ' Ada', 'Bora', ''], [
        z('2026-12-20T09:00:00.000Z', '1d20', [20]),
        z('2026-12-20T10:01:00.000Z', '1d20+3', [20]),
        z('2026-12-20T10:02:00.000Z', '1d20 adv', [1, 20], 'herkes', [0]),
        z('2026-12-20T10:03:00.000Z', '2d20kl1', [1, 5], 'herkes', [1]),
        z('2026-12-20T10:04:00.000Z', '1d20', [1], 'gm'),
        z('2026-12-20T10:05:00.000Z', '4d6', [1, 6, 6, 6]),
      ]);
    expect(v.katilanlar).toEqual(['Ada', 'Bora']);
    expect(v.savaslar).toEqual([{ harita: 'col', sonuc: 'zafer', tur: 4, dusenler: ['Bor'] }]);
    expect(v.seviyeler).toEqual([{ karakterId: 'c', ad: 'Mira', eski: 3, yeni: 4 }]);
    expect(v.zar).toEqual({ d20: 3, yirmi: 2, bir: 1 });
  });
});

describe('ODA-8f-2: kampanya alanları', () => {
  const ch = demoCharacters()[0]!;
  it('açık oturuma katılanlar ve seviye atlamalar; özet notu bağı; dosya ve göç notları taşır', () => {
    let k = oturumBaslat(yeniKampanya(KID, 'K', 'o', { cihazId: '', ad: '' }, T), 's1', '111111', T);
    k = oyuncuGordu(k, ADA.oyuncuId, 'Ada', T);
    k = oyuncuGordu(k, ADA.oyuncuId, 'Ada', T);
    expect(acikOturum(k)?.katilanlar).toEqual([ADA.oyuncuId]);
    k = oyuncuKopyalari(k, ADA.oyuncuId, [ch], T);
    expect(acikOturum(k)?.seviyeler).toBeUndefined();
    const yuksek = { ...ch, sheet: { ...ch.sheet, level: ch.sheet.level + 1 } };
    k = oyuncuKopyalari(k, ADA.oyuncuId, [yuksek], T);
    k = oyuncuKopyalari(k, ADA.oyuncuId, [{ ...ch, sheet: { ...ch.sheet, level: ch.sheet.level + 2 } }], T);
    expect(acikOturum(k)?.seviyeler).toEqual([{ karakterId: ch.id, ad: ch.sheet.name, eski: ch.sheet.level, yeni: ch.sheet.level + 2 }]);
    k = savasEkle(k, { zaman: T, harita: 'col', sonuc: 'yenilgi', tur: 3, dusenler: ['Bor'] }, T);
    const n = ok(yaz([], { baslik: 'Özet', metin: '...', gorunurluk: 'herkes', oturumId: 's1' }, GM));
    k = oturumOzetiBagla(kampanyaNotlari(k, n.notlar, T), n.not.id, T);
    expect(acikOturum(k)?.ozetNotId).toBe('n1');
    const geri = kampanyaDosyasiOku(kampanyaDosyasi(k))!;
    expect(geri.notlar).toEqual(k.notlar);
    expect(geri.oturumlar).toEqual(k.oturumlar);
    // 8f-1 kaydı (notlar alanı yok) boş notla açılır.
    const { notlar: _n, ...eski } = k;
    expect(kampanyaNormal(eski)?.notlar).toEqual([]);
    expect(hostKampanyasi(k).notlar).toEqual(k.notlar);
  });
});

describe('ODA-8f-2: notlar odada (host + oyuncular)', () => {
  const sirA = '1'.repeat(32), sirB = '2'.repeat(32);
  const kimligi = (cihaz: string) => oyuncuKimligi(kampanyaSirri(cihaz, KID));

  async function kur(kampanyali = true) {
    const hub = bellekHub();
    const zarflar: Zarf[] = [];
    const olaylar: HostOlayi[] = [];
    let k = yeniKampanya(KID, 'K', 'o', { cihazId: '', ad: '' }, T);
    for (const s of [sirA, sirB]) k = oyuncuGordu(k, kimligi(s), 'x', T);
    let ms = Date.parse(T);
    const host = new OdaHost({ transport: hub.baglanti(), kod: '434343', hostId: 'gm', surum: SURUM, rng: seeded(5), oda: ODA, simdi: () => (ms += 1000),
      ...(kampanyali ? { kampanya: hostKampanyasi(k) } : {}), olay: (o) => olaylar.push(o) });
    await host.baslat();
    const katil = async (id: string, cihaz: string | null) => {
      const t = hub.baglanti();
      t.dinle((z) => zarflar.push(z));
      const c = new OdaIstemci({ transport: t, kod: '434343', istemciId: id, ad: id, surum: SURUM, ...(cihaz ? { kampanyaKaniti: (kk: string) => kampanyaSirri(cihaz, kk) } : {}) });
      const ol: IstemciOlayi[] = [];
      c.abone((o) => ol.push(o));
      await c.baglan(); hub.bosalt();
      return { c, ol };
    };
    return { hub, host, olaylar, zarflar, katil };
  }

  it('oyuncuya yalnız herkes notları; gm notu hiçbir zarfta çıkmaz; görünürlük değişince oyuncudan silinir', async () => {
    const { hub, host, olaylar, zarflar, katil } = await kur();
    ok(host.notYaz({ baslik: 'Sır', metin: 'Kral hain', gorunurluk: 'gm' }));
    const acik = ok(host.notYaz({ baslik: 'Görev', metin: 'Kervanı koru', gorunurluk: 'herkes' }));
    const a = await katil('A', sirA);
    expect(a.c.notlar?.map((n) => n.baslik)).toEqual(['Görev']);
    ok(host.notYaz({ id: acik.id, baslik: 'Görev', metin: 'Gizli artık', gorunurluk: 'gm' }));
    hub.bosalt();
    expect(a.c.notlar).toEqual([]);
    expect(zarflar.some((z) => JSON.stringify(z.m).includes('Kral hain') || JSON.stringify(z.m).includes('Gizli artık'))).toBe(false);
    expect(zarflar.every((z) => mesajMi(z.m))).toBe(true);
    // Uygulama her değişiklikte bütün listeyi alır (kampanyaya yazar).
    expect(olaylar.filter((o) => o.tur === 'not').at(-1)).toEqual({ tur: 'not', notlar: host.notListesi() });
  });

  it('oyuncu yazar ve kendi notunu düzenler/siler; başkasınınkini değil; eski sürüm reddedilir; Game Master kazanır', async () => {
    const { hub, host, katil } = await kur();
    const a = await katil('A', sirA), b = await katil('B', sirB);
    const r = a.c.notYaz({ baslik: 'Ganimet', metin: '30 altın', gorunurluk: 'herkes' });
    hub.bosalt();
    expect('istekId' in r).toBe(true);
    const not = host.notListesi()[0]!;
    expect(not.yazar).toEqual({ oyuncuId: kimligi(sirA), ad: 'A' });
    expect(a.ol.find((o) => o.tur === 'not' && o.istekId)).toMatchObject({ id: not.id });
    expect(b.c.notlar?.map((n) => n.id)).toEqual([not.id]);
    expect(b.ol.some((o) => o.tur === 'not' && o.istekId)).toBe(false);
    // B, A'nın notunu düzenleyemez ve silemez.
    b.c.notYaz({ id: not.id, baslik: 'Benim', metin: '', gorunurluk: 'herkes' }, 1);
    b.c.notSil(not.id);
    hub.bosalt();
    expect(b.ol.filter((o) => o.tur === 'not_red').map((o) => (o as { neden: string }).neden)).toEqual(['yetki', 'yetki']);
    // Game Master düzenler (rev 2); A eski sürümden düzenlerse reddedilir, güncel sürümden geçer.
    ok(host.notYaz({ id: not.id, baslik: 'Ganimet', metin: '40 altın', gorunurluk: 'herkes' }));
    hub.bosalt();
    a.c.notYaz({ id: not.id, baslik: 'Ganimet', metin: '35', gorunurluk: 'herkes' }, 1);
    hub.bosalt();
    expect(a.ol.filter((o) => o.tur === 'not_red').map((o) => (o as { neden: string }).neden)).toEqual(['eski_rev']);
    expect(a.c.notlar?.[0]?.metin).toBe('40 altın');
    a.c.notYaz({ id: not.id, baslik: 'Ganimet', metin: '45', gorunurluk: 'herkes' }, 2);
    a.c.notSil(not.id);
    hub.bosalt();
    expect(host.notListesi()).toEqual([]);
    expect(b.c.notlar).toEqual([]);
    // Oyuncu herkes dışı not göndermez (cihazda kalır).
    expect(a.c.notYaz({ baslik: 'k', metin: '', gorunurluk: 'kendime' })).toEqual({ hata: 'yetki' });
  });

  it('kimliksiz ve susturulan oyuncu yazamaz; hız kovası; kampanyasız odada notlar kapalı', async () => {
    const { hub, host, katil } = await kur();
    const z = await katil('Z', null);
    z.c.notYaz({ baslik: 'x', metin: '', gorunurluk: 'herkes' });
    const a = await katil('A', sirA);
    host.sustur('A', true);
    a.c.notYaz({ baslik: 'x', metin: '', gorunurluk: 'herkes' });
    hub.bosalt();
    expect(z.ol.filter((o) => o.tur === 'not_red').map((o) => (o as { neden: string }).neden)).toEqual(['yetki']);
    expect(a.ol.filter((o) => o.tur === 'not_red').map((o) => (o as { neden: string }).neden)).toEqual(['yetki']);
    host.sustur('A', false);
    for (let i = 0; i <= NOT_DAKIKADA; i++) a.c.notYaz({ baslik: `n${i}`, metin: '', gorunurluk: 'herkes' });
    hub.bosalt();
    expect(host.notListesi()).toHaveLength(NOT_DAKIKADA);
    expect(a.ol.filter((o) => o.tur === 'not_red').map((o) => (o as { neden: string }).neden)).toEqual(['yetki', 'hiz']);
    // Kampanya kaldırılınca notlar kapanır, geri bağlanınca o kampanyanınki gelir.
    host.kampanyaAyarla(null);
    hub.bosalt();
    expect(a.c.notlar).toBeNull();
    expect(host.notYaz({ baslik: 'x', metin: '', gorunurluk: 'gm' })).toEqual({ hata: 'yetki' });

    const yalin = await kur(false);
    const y = await yalin.katil('Y', sirA);
    expect(y.c.notlar).toBeNull();
  });
});
