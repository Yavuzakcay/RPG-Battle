/**
 * Görev KADRO-YEDEK: odadayken kadro durumu yalnız Game Master'da (bellek hub'ı). Üyenin gönderdiği durum odada geçmez, ölü kâğıdı
 * salt okunur; Game Master'ınki sahibine gider; durum odanın defterinde durduğundan oda kapanıp açılsa ya da kopya geri çekilse de sürer.
 */
import { describe, expect, it } from 'vitest';
import { seeded } from '../../sim/balance';
import { bellekHub } from '../adapters/memory';
import { OdaHost } from '../host';
import { OdaIstemci } from '../client';
import { ODA_PROTOKOL, type SurumBilgisi } from '../protocol';
import type { SavedCharacter } from '../../rules/builder';
import { fullStatus } from '../../rules/characterRest';
import { geriGetir, kadroIslemi, kadroOf, kadroYaz, oldur } from '../../rules/kadro';
import { uyelikleriOf } from '../../rules/odaUyeligi';
import { addOnlineCopy, partiAktif, updateOnlineCopy } from '../../oda/store';
import { newRoom, normalizeRoom } from '../../oda/model';
import { MAX_PARTY } from '../../app/limits';
import { demoCharacters } from '../../screens/fixtures';
import { uyelikBirlestir, uyelikNormal, type UyelikKaydi } from './uyelik';

const SURUM: SurumBilgisi = { protokol: ODA_PROTOKOL, uygulama: 'kadro-test', kuralSurumu: 175 };
const ODA = { ad: 'Masa', gmAdi: 'Usta', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] };
const T = '2026-12-24T10:00:00.000Z';
const CH = demoCharacters()[1] as SavedCharacter;
const olu = (c: SavedCharacter) => oldur(c, c.status ?? fullStatus(c.sheet), { zaman: T, neden: 'savas', harita: 'col', tur: 2, kim: 'Ork' });

function kur() {
  const hub = bellekHub();
  let tohum = 1;
  const host = async (uyelikler: readonly UyelikKaydi[] = []) => {
    const h = new OdaHost({ transport: hub.baglanti(), kod: '123456', hostId: `gm${tohum}`, surum: SURUM, rng: seeded(tohum++), oda: ODA, odaId: 'oda1', uyelikler });
    await h.baslat();
    return h;
  };
  const cihaz = { karakter: CH };
  const oyuncu = async (id: string) => {
    const c = new OdaIstemci({ transport: hub.baglanti(), kod: '123456', istemciId: id, ad: 'Ada', surum: SURUM, uyelikler: () => uyelikleriOf(cihaz.karakter).map((u) => u.no) });
    c.abone((o) => { if (o.tur === 'karakter_degisti') cihaz.karakter = o.kopya; });
    await c.baglan();
    hub.bosalt();
    return c;
  };
  return { hub, host, oyuncu, cihaz };
}
const kopya = (h: OdaHost) => [...h.uyeler.values()].flatMap((u) => [...u.kopyalar.values()])[0] as SavedCharacter;

describe('KADRO-YEDEK oda', () => {
  it('Game Master Yedeğe alır, sahibine gider; üyenin gönderdiği kadro değişikliği geçmez', async () => {
    const { hub, host, oyuncu, cihaz } = kur();
    const h = await host();
    const c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    expect(h.karakterDuzenle(CH.id, kadroIslemi(kopya(h), 'ver'))).toBe('tamam'); hub.bosalt();
    expect(kadroOf(cihaz.karakter)).toBe('yedek');
    // Yalnız kadrosu değişen kayıt odaya yama göndermez; başka değişiklikle birlikte de Yedek kalır.
    expect(c.karakterDegistir(kadroYaz(cihaz.karakter, false))).toBe(false);
    const { kadro: _k, ...aktif } = cihaz.karakter;
    c.karakterDegistir({ ...aktif, status: { ...fullStatus(CH.sheet), hp: 5 } }); hub.bosalt();
    expect(kopya(h)).toMatchObject({ kadro: 'yedek', status: { hp: 5 } });
    expect(kadroOf(cihaz.karakter)).toBe('yedek');
  });
  it('ölü kâğıt odada salt okunur; yalnız Game Master geri getirir (Yedek, 1 HP)', async () => {
    const { hub, host, oyuncu, cihaz } = kur();
    const h = await host();
    const c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    h.karakterDuzenle(CH.id, olu(kopya(h))); hub.bosalt();
    expect(cihaz.karakter.status).toMatchObject({ dead: true, olum: { kim: 'Ork' } });
    c.karakterDegistir(geriGetir(cihaz.karakter)); hub.bosalt();
    expect(kopya(h).status?.dead).toBe(true);
    expect(cihaz.karakter.status?.dead).toBe(true);
    h.karakterDuzenle(CH.id, geriGetir(kopya(h))); hub.bosalt();
    expect(kadroOf(cihaz.karakter)).toBe('yedek');
    expect(cihaz.karakter.status).toMatchObject({ hp: 1 });
    expect(cihaz.karakter.status).not.toHaveProperty('olum');
  });
  it('durum odanın defterinde: oda dışında diriltilen ya da kadroya alınan karakter odaya eski durumuyla döner', async () => {
    const { hub, host, oyuncu, cihaz } = kur();
    const h = await host();
    const c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    h.karakterDuzenle(CH.id, olu(kopya(h))); hub.bosalt();
    await c.ayril(); await h.kapat(); hub.bosalt();
    // Kendi açtığı odada Game Master olarak geri getirdi ve kadroya aldı.
    cihaz.karakter = kadroIslemi(geriGetir(cihaz.karakter), 'al');
    expect(kadroOf(cihaz.karakter)).toBe('aktif');
    const h2 = await host(uyelikNormal(JSON.parse(JSON.stringify(h.uyelikler()))));
    const c2 = await oyuncu('p1');
    c2.karakterGonder(cihaz.karakter); hub.bosalt();
    expect(cihaz.karakter.status).toMatchObject({ dead: true, olum: { zaman: T, kim: 'Ork' } });
    h2.karakterDuzenle(CH.id, kadroIslemi(geriGetir(kopya(h2)), 'al')); hub.bosalt();
    expect(kadroOf(cihaz.karakter)).toBe('aktif');
    expect(h2.uyelikler()[0]).toMatchObject({ kadro: 'aktif' });
    expect(h2.uyelikler()[0]).not.toHaveProperty('olum');
    // Defter birleştirmede sonraki kaydın durumu geçerli; atılınca silinir.
    expect(uyelikBirlestir(h.uyelikler(), h2.uyelikler())[0]).toMatchObject({ kadro: 'aktif' });
    expect(uyelikBirlestir(h.uyelikler(), h2.uyelikler())[0]).not.toHaveProperty('olum');
    h2.at('p1');
    expect(h2.uyelikler()[0]).not.toHaveProperty('kadro');
  });
  it('oda partisi: Yedek/Ölü kopya yer tutmaz, ölenin yerine yenisi girer, kadroya alınan partiye döner', () => {
    const g = (k: SavedCharacter) => ({ karakterId: k.id, istemciId: 'p1', kopya: k, kopyaZamani: T });
    const ch = (i: number, y = false): SavedCharacter => ({ ...CH, id: `c${i}`, ...(y ? { kadro: 'yedek' as const } : {}) });
    let o = newRoom('o', 'Masa', T);
    for (let i = 0; i < MAX_PARTY; i++) o = addOnlineCopy(o, g(ch(i)));
    expect(addOnlineCopy(o, g(ch(7)))).toBe(o);
    o = addOnlineCopy(o, g(ch(8, true)));
    expect(o.parti).toHaveLength(MAX_PARTY);
    expect(o.cevrimici).toHaveLength(MAX_PARTY + 1);
    o = updateOnlineCopy(o, olu(ch(0)), 1);
    expect(o.parti).not.toContain('c0');
    expect(updateOnlineCopy(o, ch(8), 1).parti).toContain('c8');
    expect(addOnlineCopy(o, g(ch(7))).parti).toContain('c7');
    expect(normalizeRoom(JSON.parse(JSON.stringify(o)))?.cevrimici).toHaveLength(MAX_PARTY + 1);
    // Tek cihazlı oda: partide kalmış ölü/yedek/silinmiş kimlik ayıklanır.
    const yerel = { ...newRoom('y', 'Yerel', T), parti: ['c1', 'c2', 'yok'] };
    expect(partiAktif(yerel, [ch(1), ch(2, true)]).parti).toEqual(['c1']);
    const temiz = { ...yerel, parti: ['c1'] };
    expect(partiAktif(temiz, [ch(1)])).toBe(temiz);
  });
});
