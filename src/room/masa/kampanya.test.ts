/**
 * Görev ODA-8f (8f-1): kampanya ve cihaz kimliği. Saf çekirdek (SHA-256/HMAC test vektörleri, base32, kampanya sırrı ve
 * oyuncu kimliği, kurtarma kodu, kampanya modeli, göç ve dosya) ve bellek hub'ında host + oyuncu: kampanyalı odada yeni
 * üye önce kimliğini kanıtlar (`kampanya_sor` → `katil` kanıtla), bilinen oyuncu katılım onayı açıkken de onaysız girer
 * ve son kopyası kaldığı yerden sürer, engelli oyuncu reddedilir, aynı oyuncunun kopuk eski üyeliği yeni bağlantıya geçer,
 * kanıtsız ya da başka kampanyanın kanıtıyla gelen "yeni" sayılır. Sır hiçbir zarfta Game Master dışına gitmez.
 */
import { describe, it, expect } from 'vitest';
import { seeded } from '../../sim/balance';
import { bellekHub } from '../adapters/memory';
import { OdaHost, type HostOlayi } from '../host';
import { OdaIstemci } from '../client';
import { mesajMi, ODA_PROTOKOL, type SurumBilgisi } from '../protocol';
import type { Zarf } from '../transport';
import { demoCharacters } from '../../screens/fixtures';
import {
  base32, cihazKimligi, cihazSirriUret, hex, hmacSha256, kampanyaSirri, kimlikMi, kurtarmaCoz, kurtarmaKodu, oyuncuKimligi, sha256, utf8,
} from './cihaz';
import {
  acikOturum, hostKampanyasi, kampanyaDosyasi, kampanyaDosyasiOku, kampanyaNormal, KAMPANYA_OYUNCU_AZAMI, oturumBaslat, oturumBitir, oyuncuEngelle,
  oyuncuGordu, oyuncuKopyalari, oyuncuSil, savasEkle, yeniKampanya, type HostKampanya,
} from './kampanya';

const SURUM: SurumBilgisi = { protokol: ODA_PROTOKOL, uygulama: 'o8f-test', kuralSurumu: 158 };
const ODA = { ad: 'K', gmAdi: 'Usta', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] };
const KID = 'a'.repeat(32);
const T = '2026-12-19T10:00:00.000Z';

describe('ODA-8f: cihaz kimliği (saf)', () => {
  it('protokol 6+', () => expect(ODA_PROTOKOL).toBeGreaterThanOrEqual(6));

  it('SHA-256, HMAC-SHA256 ve base32 test vektörleri', () => {
    expect(hex(sha256(utf8('abc')))).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(hex(sha256(utf8('')))).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    // 56 bayt: iki bloklu dolgu.
    expect(hex(sha256(utf8('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')))).toBe('248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
    // RFC 4231 test 2 ve 6 (anahtar bloktan uzun).
    expect(hex(hmacSha256(utf8('Jefe'), utf8('what do ya want for nothing?')))).toBe('5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843');
    expect(hex(hmacSha256(new Uint8Array(131).fill(0xaa), utf8('Test Using Larger Than Block-Size Key - Hash Key First')))).toBe('60e431591ee0b67f0d8a26aacbf5b77f8e0bc6213728c5140546040f0ee37f54');
    expect(base32(utf8('foobar'))).toBe('mzxw6ytboi');
  });

  it('kampanya sırrı kampanyaya özel; oyuncu ve cihaz kimliği 80 bit; kurtarma kodu gidip gelir', () => {
    const sir = cihazSirriUret(seeded(1));
    expect(sir).toMatch(/^[0-9a-f]{32}$/);
    const a = kampanyaSirri(sir, KID), b = kampanyaSirri(sir, 'b'.repeat(32));
    expect(a).toMatch(/^[0-9a-f]{32}$/);
    expect(a).not.toBe(b);
    expect(kampanyaSirri(sir, KID)).toBe(a);
    expect(kimlikMi(oyuncuKimligi(a))).toBe(true);
    expect(oyuncuKimligi(a)).not.toBe(oyuncuKimligi(b));
    expect(kimlikMi(cihazKimligi(sir))).toBe(true);
    expect(kurtarmaKodu(sir)).toMatch(/^([0-9A-F]{4}-){7}[0-9A-F]{4}$/);
    expect(kurtarmaCoz(` ${kurtarmaKodu(sir).toLowerCase()} `)).toBe(sir);
    expect(kurtarmaCoz('1234')).toBeNull();
  });
});

describe('ODA-8f: kampanya modeli (saf)', () => {
  const ch = demoCharacters()[0]!;
  const X = oyuncuKimligi(kampanyaSirri('1'.repeat(32), KID)), Y = oyuncuKimligi(kampanyaSirri('2'.repeat(32), KID));

  it('oyuncu ekle/güncelle, kopyalar, engel, sil; her değişiklik rev + 1', () => {
    let k = yeniKampanya(KID, '  Ejder Yolu  ', 'oda1', { cihazId: '', ad: 'Usta' }, T);
    expect(k.ad).toBe('Ejder Yolu');
    k = oyuncuGordu(k, X, 'Ada', T);
    k = oyuncuGordu(k, X, 'Ada Kaya', '2026-12-20T10:00:00.000Z');
    expect(k.oyuncular).toHaveLength(1);
    expect(k.oyuncular[0]).toMatchObject({ ad: 'Ada Kaya', ilkGorulme: T, sonGorulme: '2026-12-20T10:00:00.000Z' });
    expect(oyuncuGordu(k, 'gecersiz', 'Z', T)).toBe(k);
    k = oyuncuKopyalari(k, X, [ch], T);
    expect(k.oyuncular[0]!.karakterIdler).toEqual([ch.id]);
    expect(oyuncuKopyalari(k, X, [ch], T)).toBe(k);
    k = oyuncuKopyalari(k, X, [], T);
    expect(k.oyuncular[0]!.karakterIdler).toEqual([ch.id]); // geçmiş kalır
    k = oyuncuEngelle(oyuncuGordu(k, Y, 'Bora', T), Y, true, T);
    expect(hostKampanyasi(k).oyuncular.find((o) => o.oyuncuId === Y)?.engelli).toBe(true);
    k = oyuncuEngelle(k, Y, false, T);
    expect(k.oyuncular.find((o) => o.oyuncuId === Y)?.engelli).toBeUndefined();
    const rev = k.rev;
    k = oyuncuSil(k, Y, T);
    expect(k.oyuncular.map((o) => o.oyuncuId)).toEqual([X]);
    expect(k.rev).toBe(rev + 1);
    // Sınır: en çok 32 oyuncu.
    let dolu = yeniKampanya(KID, 'D', 'o', { cihazId: '', ad: '' }, T);
    for (let i = 0; i < KAMPANYA_OYUNCU_AZAMI + 3; i++) dolu = oyuncuGordu(dolu, oyuncuKimligi(kampanyaSirri(i.toString(16).padStart(32, '0'), KID)), `O${i}`, T);
    expect(dolu.oyuncular).toHaveLength(KAMPANYA_OYUNCU_AZAMI);
  });

  it('oturum: aç (yenilemede aynı oturum, kod güncellenir), savaş ekle, bitir', () => {
    let k = yeniKampanya(KID, 'K', 'o', { cihazId: '', ad: '' }, T);
    k = savasEkle(k, { zaman: T, harita: 'x', sonuc: 'zafer', tur: 3 }, T);
    expect(k.oturumlar).toHaveLength(0); // açık oturum yok
    k = oturumBaslat(k, 's1', '123456', T);
    k = oturumBaslat(k, 's2', 'ABCDEFGH', T);
    expect(k.oturumlar).toHaveLength(1);
    expect(acikOturum(k)).toMatchObject({ id: 's1', odaKodu: 'ABCDEFGH' });
    k = savasEkle(k, { zaman: T, harita: 'volkan', sonuc: 'yenilgi', tur: 7 }, T);
    k = oturumBitir(k, '2026-12-19T12:00:00.000Z');
    expect(acikOturum(k)).toBeUndefined();
    expect(k.oturumlar[0]).toMatchObject({ bitis: '2026-12-19T12:00:00.000Z', savaslar: [{ harita: 'volkan', sonuc: 'yenilgi', tur: 7 }] });
    k = oturumBaslat(k, 's3', '654321', T);
    expect(k.oturumlar.map((o) => o.id)).toEqual(['s1', 's3']);
  });

  it('göç ve dosya: bozuk alanlar onarılır, iki açık oturumdan eskisi kapanır, dosya gidip gelir', () => {
    expect(kampanyaNormal({ id: 'kisa', odaId: 'o' })).toBeNull();
    const n = kampanyaNormal({
      id: KID, odaId: 'o', ad: 5, oyuncular: [{ oyuncuId: X, ad: 'A', kopyalar: [ch, { bozuk: 1 }] }, { oyuncuId: X }, { oyuncuId: 'kotu' }],
      oturumlar: [{ id: 'a', basla: T, savaslar: [{ zaman: T, sonuc: 'zafer', tur: -1 }] }, { id: 'b', basla: T }, { bozuk: true }], fazla: 1,
    })!;
    expect(n.ad).toBe('?');
    expect(n.oyuncular).toHaveLength(1);
    expect(n.oyuncular[0]!.kopyalar).toHaveLength(1);
    expect(n.oturumlar.map((o) => [o.id, !!o.bitis])).toEqual([['a', true], ['b', false]]);
    expect(n.oturumlar[0]!.savaslar[0]!.tur).toBe(0);
    expect('fazla' in n).toBe(false);
    expect(kampanyaDosyasiOku(kampanyaDosyasi(n))).toEqual(n);
    expect(kampanyaDosyasiOku('{"tur":"baska","surum":1,"kampanya":{}}')).toBeNull();
    expect(kampanyaDosyasiOku('{bozuk')).toBeNull();
  });

  it('katil doğrulaması: kanıt biçimi denetlenir', () => {
    const katil = { t: 'katil', istemciId: 'A', ad: 'Ada', ...SURUM };
    expect(mesajMi({ ...katil, kampanyaId: KID, kampanyaSir: null })).toBe(true);
    expect(mesajMi({ ...katil, kampanyaId: KID, kampanyaSir: 'b'.repeat(32) })).toBe(true);
    expect(mesajMi({ ...katil, kampanyaId: KID, kampanyaSir: 'kisa' })).toBe(false);
    expect(mesajMi({ ...katil, kampanyaId: 'x' })).toBe(false);
    expect(mesajMi({ t: 'kampanya_sor', kampanyaId: KID })).toBe(true);
    expect(mesajMi({ t: 'kampanya_sor', kampanyaId: 'Z'.repeat(32) })).toBe(false);
  });
});

describe('ODA-8f: kampanyalı oda (host + oyuncu)', () => {
  const ch = demoCharacters()[0]!;
  const sirA = '1'.repeat(32), sirB = '2'.repeat(32);
  const kimligi = (cihaz: string) => oyuncuKimligi(kampanyaSirri(cihaz, KID));

  async function kur(kampanya: HostKampanya | null, onay = true) {
    const hub = bellekHub();
    const zarflar: Zarf[] = [];
    const olaylar: HostOlayi[] = [];
    const host = new OdaHost({ transport: hub.baglanti(), kod: '424242', hostId: 'gm', surum: SURUM, rng: seeded(4), oda: ODA, katilimOnayi: onay, kampanya, olay: (o) => olaylar.push(o) });
    await host.baslat();
    const katil = async (id: string, cihaz: string | null, ad = 'Ada') => {
      const t = hub.baglanti();
      t.dinle((z) => zarflar.push(z));
      const c = new OdaIstemci({ transport: t, kod: '424242', istemciId: id, ad, surum: SURUM, ...(cihaz ? { kampanyaKaniti: (k: string) => kampanyaSirri(cihaz, k) } : {}) });
      const ol: string[] = [];
      c.abone((o) => ol.push(o.tur));
      await c.baglan(); hub.bosalt();
      return { c, ol };
    };
    return { hub, host, olaylar, zarflar, katil };
  }

  it('yeni oyuncu kimliğini kanıtlar ama onay bekler; Game Master kabul edince oyuncu kimliği üyede', async () => {
    const { host, olaylar, zarflar, katil } = await kur(hostKampanyasi(yeniKampanya(KID, 'K', 'o', { cihazId: '', ad: '' }, T)));
    const a = await katil('A', sirA);
    expect(a.ol).toContain('onay_bekle');
    expect(a.c.kampanyaId).toBe(KID);
    expect(host.katilimIstekleri().map((x) => x.istemciId)).toEqual(['A']);
    host.katilimKarar('A', true);
    expect(host.uyeler.get('A')?.oyuncuId).toBe(kimligi(sirA));
    expect(olaylar).toContainEqual({ tur: 'kampanya_oyuncu', istemciId: 'A', oyuncuId: kimligi(sirA), bilinen: false });
    // Sır yalnız host'a giden `katil`'de; host'tan hiçbir zarfta çıkmaz.
    expect(zarflar.some((z) => JSON.stringify(z.m).includes(kampanyaSirri(sirA, KID)))).toBe(false);
  });

  it('bilinen oyuncu onaysız girer, son kopyası sürer ve oyuncuya gider', async () => {
    let k = oyuncuGordu(yeniKampanya(KID, 'K', 'o', { cihazId: '', ad: '' }, T), kimligi(sirA), 'Ada', T);
    k = oyuncuKopyalari(k, kimligi(sirA), [ch], T);
    const { hub, host, olaylar, katil } = await kur(hostKampanyasi(k));
    const a = await katil('A2', sirA);
    hub.bosalt();
    expect(a.ol).toContain('kabul');
    expect(a.ol).not.toContain('onay_bekle');
    expect([...host.uyeler.get('A2')!.kopyalar.keys()]).toEqual([ch.id]);
    expect(olaylar.some((o) => o.tur === 'karakter_geldi' && o.kopya.id === ch.id)).toBe(true);
    expect(a.ol).toContain('karakter_degisti');
    expect(a.c.kopyalar.has(ch.id)).toBe(true);
    // Başka cihaz (bilinmeyen) onay bekler; kanıtsız da.
    expect((await katil('B', sirB, 'Bora')).ol).toContain('onay_bekle');
    expect((await katil('C', null, 'Cem')).ol).toContain('onay_bekle');
    host.katilimKarar('C', true);
    expect(host.uyeler.get('C')?.oyuncuId).toBeUndefined();
  });

  it('engelli oyuncu reddedilir (onay kapalıyken de); Game Master engelleyince bekleyen reddedilir', async () => {
    let k = oyuncuGordu(yeniKampanya(KID, 'K', 'o', { cihazId: '', ad: '' }, T), kimligi(sirA), 'Ada', T);
    k = oyuncuEngelle(k, kimligi(sirA), true, T);
    const { host, katil } = await kur(hostKampanyasi(k), false);
    expect((await katil('A', sirA)).ol).toContain('red');
    expect(host.uyeler.has('A')).toBe(false);
    host.katilimOnayiAyarla(true);
    const b = await katil('B', sirB, 'Bora');
    expect(b.ol).toContain('onay_bekle');
    host.kampanyaAyarla(hostKampanyasi(oyuncuEngelle(oyuncuGordu(k, kimligi(sirB), 'Bora', T), kimligi(sirB), true, T)));
    expect(host.katilimIstekleri()).toEqual([]);
  });

  it('aynı oyuncunun kopuk eski üyeliği yeni bağlantıya geçer (kopyalar, susturma); bağlıysa geçmez', async () => {
    const k = oyuncuGordu(yeniKampanya(KID, 'K', 'o', { cihazId: '', ad: '' }, T), kimligi(sirA), 'Ada', T);
    const { hub, host, olaylar, katil } = await kur(hostKampanyasi(k), false);
    const a = await katil('A', sirA);
    a.c.karakterGonder(ch); hub.bosalt();
    expect(host.uyeler.get('A')?.kopyalar.has(ch.id)).toBe(true);
    // İkinci sekme (aynı cihaz) bağlıyken: ayrı üye.
    await katil('A-iki', sirA);
    expect(host.uyeler.has('A')).toBe(true);
    expect(host.uyeler.get('A-iki')?.kopyalar.size).toBe(0);
    // Sekme kapandı (anahtar kayboldu): yeni kimlikle gelen eski üyeliği alır.
    host.sustur('A', true);
    hub.kopar('A'); hub.bosalt();
    const a3 = await katil('A3', sirA);
    hub.bosalt();
    expect(host.uyeler.has('A')).toBe(false);
    expect([...host.uyeler.get('A3')!.kopyalar.keys()]).toEqual([ch.id]);
    expect(host.susturulan.has('A3')).toBe(true);
    expect(olaylar).toContainEqual({ tur: 'kampanya_oyuncu', istemciId: 'A3', oyuncuId: kimligi(sirA), bilinen: true, devraldi: 'A' });
    expect(a3.c.kopyalar.has(ch.id)).toBe(true);
    // Dönen üye (anahtarıyla) yeniden kanıt istemez.
    hub.kopar('A3'); hub.bosalt();
    a3.ol.length = 0;
    hub.bagla('A3'); a3.c.katilGonder(); hub.bosalt();
    expect(a3.ol).toContain('kabul');
  });

  it('kampanyasız oda kanıt istemez (eski akış)', async () => {
    const { host, katil } = await kur(null, false);
    const a = await katil('A', sirA);
    expect(a.ol).toContain('kabul');
    expect(a.c.kampanyaId).toBeNull();
    expect(host.uyeler.get('A')?.oyuncuId).toBeUndefined();
  });
});
