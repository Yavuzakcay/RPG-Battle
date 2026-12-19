/**
 * Görev ODA-8d: savaş sisi. Saf çekirdek (bit dizisi, fırça, dikdörtgen, fark) ve bellek hub'ında host + iki istemci:
 * sis kapalıyken hiç ileti yok; açınca oyunculara yalnız oynanan haritanın açık altıgenleri gider; aç/kapat yalnız fark;
 * öbür haritanın sisi hiç gönderilmez; dönen üye ve diriltilen host sisi geri alır. Oyuncu iletisi kapalı bölgeye dair
 * yalnız "kapalı" bitini taşır (zemin, nesne, yaratık yok).
 */
import { describe, it, expect } from 'vitest';
import { seeded } from '../../sim/balance';
import { bellekHub } from '../adapters/memory';
import { OdaHost } from '../host';
import { OdaIstemci } from '../client';
import { mesajMi, ODA_PROTOKOL, type HostMesaji, type SurumBilgisi } from '../protocol';
import type { Zarf } from '../transport';
import { createMapBattle } from '../../app/setup';
import { combatantFromMonster, combatantFromSheet } from '../../battle';
import { getMonster } from '../../data';
import { demoCharacters } from '../../screens/fixtures';
import {
  acikDizinler, dikdortgenDizinleri, farkiUygula, fircaDizinleri, haritaAnahtari, haritaBoyutu, sisDegistir, sisGorunumu,
  sisGorunumuMu, sisliAltigenler, yeniSis,
} from './sis';

const SURUM: SurumBilgisi = { protokol: ODA_PROTOKOL, uygulama: 'o8d-test', kuralSurumu: 157 };
const ODA = { ad: 'S', gmAdi: 'Usta', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] };

function savas(mapId: string, variantId: string, mirrored = false) {
  const party = demoCharacters().slice(0, 2).map((ch, i) => combatantFromSheet(ch.sheet, { id: `pc${i}`, ownerId: ch.id }));
  const foe = combatantFromMonster(getMonster('goblin-warrior'), { id: 'g0' });
  return createMapBattle([...party, foe], { mapId, variantId, mirrored }, seeded(1));
}

describe('ODA-8d: sis (saf)', () => {
  it('protokol 4 ya da üstü', () => expect(ODA_PROTOKOL).toBeGreaterThanOrEqual(4));

  it('anahtar ve boyut savaşın haritasından; aynalı ayrı anahtar', () => {
    const s = savas('buzul-acik', 'gunduz').state;
    expect(haritaAnahtari(s)).toMatch(/^buzul-acik:gunduz:\d$/);
    expect(haritaBoyutu(s)).toEqual({ sutun: s.map!.tiles[0]!.length, satir: s.map!.tiles.length });
    expect(haritaAnahtari({ map: { ...s.map!, mirrored: true } })).toBe(`${haritaAnahtari(s)}:m`);
    expect(haritaAnahtari(null)).toBeNull();
  });

  it('bit dizisi: yeni hepsi kapalı/açık, aç/kapat yalnız değişeni döner, kapatma kazanır', () => {
    const k = yeniSis('h:v:1', 15, 7);
    expect(acikDizinler(k)).toEqual([]);
    expect(sisliAltigenler(k).size).toBe(105);
    expect(acikDizinler(yeniSis('h:v:1', 15, 7, true, true))).toHaveLength(105);
    const r = sisDegistir(k, [0, 1, 104, 1, 200, -1, 2.5], [1]);
    expect(r.ac).toEqual([0, 104]);
    expect(r.kapa).toEqual([]);
    expect(acikDizinler(r.kayit)).toEqual([0, 104]);
    expect(sisliAltigenler(r.kayit).has('0,0')).toBe(false);
    expect(sisliAltigenler(r.kayit).has('14,6')).toBe(false);
    const r2 = sisDegistir(r.kayit, [0], [104, 50]);
    expect(r2).toMatchObject({ ac: [], kapa: [104] });
    expect(sisDegistir(r2.kayit, [0], []).kayit).toBe(r2.kayit);
    // 62×31 en büyük harita: ≈240 bayt.
    expect(yeniSis('x', 62, 31).acik.length).toBeLessThanOrEqual(324);
    expect(sisGorunumuMu(sisGorunumu(yeniSis('x', 62, 31)))).toBe(true);
  });

  it('fırça (odd-q yarıçap) ve dikdörtgen', () => {
    const k = { sutun: 15, satir: 7 };
    expect(fircaDizinleri(k, { col: 5, row: 3 }, 0)).toEqual([3 * 15 + 5]);
    expect(fircaDizinleri(k, { col: 5, row: 3 }, 1)).toHaveLength(7);
    expect(fircaDizinleri(k, { col: 4, row: 3 }, 1)).toHaveLength(7);
    expect(fircaDizinleri(k, { col: 5, row: 3 }, 2)).toHaveLength(19);
    expect(fircaDizinleri(k, { col: 0, row: 0 }, 1).length).toBeLessThan(7);
    expect(dikdortgenDizinleri(k, { col: 3, row: 4 }, { col: 1, row: 2 })).toHaveLength(9);
    expect(dikdortgenDizinleri(k, { col: 14, row: 6 }, { col: 20, row: 9 })).toEqual([104]);
  });

  it('kapalı sis görünüm vermez; fark başka haritaya uygulanmaz', () => {
    expect(sisGorunumu({ ...yeniSis('a', 3, 3), etkin: false })).toBeNull();
    const g = sisGorunumu(yeniSis('a', 3, 3))!;
    expect(farkiUygula(g, 'b', [0], [])).toBe(g);
    expect(acikDizinler(farkiUygula(g, 'a', [0, 4], [])!)).toEqual([0, 4]);
  });
});

describe('ODA-8d: sis (host + oyuncular)', () => {
  async function kur(oncekiSisler?: ReturnType<OdaHost['sisKayitlari']>) {
    const hub = bellekHub();
    const host = new OdaHost({ transport: hub.baglanti(), kod: '828282', hostId: 'gm', surum: SURUM, rng: seeded(3), oda: ODA, ...(oncekiSisler ? { oncekiSisler } : {}) });
    await host.baslat();
    const alinan: Record<string, HostMesaji[]> = { A: [], B: [] };
    const oyuncu = async (id: 'A' | 'B') => {
      const t = hub.baglanti();
      const dinle = t.dinle.bind(t);
      t.dinle = (fn: (z: Zarf) => void) => dinle((z) => { if (mesajMi(z.m)) alinan[id]!.push(z.m as HostMesaji); fn(z); });
      const c = new OdaIstemci({ transport: t, kod: '828282', istemciId: id, ad: id, surum: SURUM });
      await c.baglan(); hub.bosalt();
      return c;
    };
    const a = await oyuncu('A'), b = await oyuncu('B');
    const sisIletileri = (id: 'A' | 'B') => alinan[id]!.filter((m) => m.t === 'sis_durum' || m.t === 'sis_fark');
    return { hub, host, a, b, alinan, sisIletileri };
  }

  it('sis kapalıyken ileti yok; açınca yalnız açık altıgenler; aç/kapat fark olarak', async () => {
    const { hub, host, a, b, sisIletileri } = await kur();
    const s = savas('buzul-acik', 'gunduz');
    host.yayinla(s.events); hub.bosalt();
    expect(sisIletileri('A')).toEqual([]);
    expect(host.sisAltigen([1], [])).toBeNull(); // kayıt yokken değişmez

    const k = host.sisEtkin(true)!; hub.bosalt();
    expect(k.etkin).toBe(true);
    expect(a.sis).not.toBeNull();
    expect(acikDizinler(a.sis!)).toEqual([]);
    const durum = sisIletileri('A')[0] as Extract<HostMesaji, { t: 'sis_durum' }>;
    // Oyuncu iletisi yalnız anahtar, boyut ve açık bit dizisi taşır.
    expect(Object.keys(durum.sis!).sort()).toEqual(['acik', 'haritaAnahtari', 'satir', 'sutun']);

    host.sisAltigen(fircaDizinleri(k, { col: 3, row: 3 }, 1), []); hub.bosalt();
    host.sisAltigen([], [3 * k.sutun + 3]); hub.bosalt();
    host.sisAltigen([0], [0]); hub.bosalt(); // değişmez → ileti yok
    const beklenen = acikDizinler(host.sisOf(k.haritaAnahtari)!);
    expect(beklenen).toHaveLength(6);
    for (const c of [a, b]) expect(acikDizinler(c.sis!)).toEqual(beklenen);
    expect(sisIletileri('A').map((m) => m.t)).toEqual(['sis_durum', 'sis_fark', 'sis_fark']);

    host.sisHepsi(true); hub.bosalt();
    expect(acikDizinler(a.sis!)).toHaveLength(k.sutun * k.satir);
    host.sisEtkin(false); hub.bosalt();
    expect(a.sis).toBeNull();
    // Kapatınca kayıt kalır; yeniden açınca açılmış yerler aynen.
    host.sisEtkin(true); hub.bosalt();
    expect(acikDizinler(b.sis!)).toHaveLength(k.sutun * k.satir);
  });

  it('öbür haritanın sisi hiç gönderilmez; harita değişince sis_durum', async () => {
    const { hub, host, a, alinan } = await kur();
    const s1 = savas('buzul-acik', 'gunduz');
    host.yayinla(s1.events);
    const k1 = host.sisEtkin(true)!;
    host.sisAltigen([0, 1, 2], []);
    hub.bosalt();
    const s2 = savas('col', 'gunduz');
    host.yayinla(s2.events); hub.bosalt();
    expect(a.sis).toBeNull();
    expect(host.sisOf(k1.haritaAnahtari)).not.toBeNull();
    // Yeni haritada sis açıkken bile ilk haritanın anahtarı/biti gitmez.
    host.sisEtkin(true); hub.bosalt();
    expect(a.sis!.haritaAnahtari).toBe(haritaAnahtari(s2.state));
    const sonra = alinan.A!.slice(alinan.A!.findIndex((m) => m.t === 'sis_durum' && m.sis === null));
    expect(JSON.stringify(sonra)).not.toContain(k1.haritaAnahtari);
    // İlk haritaya dönülünce onun sisi geri gelir.
    host.yayinla(s1.events); hub.bosalt();
    expect(acikDizinler(a.sis!)).toEqual([0, 1, 2]);
  });

  it('dönen üye sisi alır, kopukken kaldırılan sis temizlenir; diriltilen host eski sislerle başlar', async () => {
    const { hub, host, a } = await kur();
    const s = savas('buzul-acik', 'gunduz');
    host.yayinla(s.events);
    host.sisEtkin(true); host.sisAltigen([5, 6], []); hub.bosalt();
    hub.kopar('A'); hub.bosalt();
    host.sisAltigen([7], []); hub.bosalt();
    expect(acikDizinler(a.sis!)).toEqual([5, 6]);
    hub.bagla('A');
    a.katilGonder(); hub.bosalt();
    expect(acikDizinler(a.sis!)).toEqual([5, 6, 7]);
    hub.kopar('A'); hub.bosalt();
    host.sisEtkin(false); hub.bosalt();
    expect(a.sis).not.toBeNull();
    hub.bagla('A');
    a.katilGonder(); hub.bosalt();
    expect(a.sis).toBeNull();
    host.sisEtkin(true); hub.bosalt();

    const kayitlar = host.sisKayitlari();
    const yeni = await kur(kayitlar);
    yeni.host.yayinla(s.events); yeni.hub.bosalt();
    expect(acikDizinler(yeni.a.sis!)).toEqual([5, 6, 7]);
  });
});
