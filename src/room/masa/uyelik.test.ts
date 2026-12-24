/**
 * HIZALANMA-DUZENLE: oda üyeliği (bellek hub'ı). Üyelik bağlantıya değil odaya bağlı: kopma, "ayrıl", geri alma ve oda kapanışı
 * bitirmez; yalnız "Odadan at" bitirir. Kopuk oyuncu sonraki bağlantısında (oda yeniden açılmış olsa da) öğrenir. Üyenin gönderdiği
 * hizalanma değişikliği odada geçmez, Game Master'ınki geçer. "Kampanyayı bitir" herkesi atar.
 */
import { describe, expect, it } from 'vitest';
import { seeded } from '../../sim/balance';
import { bellekHub } from '../adapters/memory';
import { OdaHost, type HostOlayi, type KayitliUye } from '../host';
import { OdaIstemci, type IstemciOlayi } from '../client';
import { mesajMi, ODA_PROTOKOL, type SurumBilgisi } from '../protocol';
import type { OdaUyeligi, SavedCharacter } from '../../rules/builder';
import { uyelikCikar, uyelikGoc, uyelikKat, uyelikleriOf, uyelikYaz } from '../../rules/odaUyeligi';
import { demoCharacters } from '../../screens/fixtures';
import { axesOf, newAlignmentAt } from '../../rules/alignment';
import { manualEdit, roomLocked, setAxis, withCounters } from '../../rules/alignmentShift';
import { hostKampanyasi, kampanyaNormal, kampanyaUyelikleri, oyuncuGordu, oyuncuKopyalari, yeniKampanya, type Kampanya } from './kampanya';
import { kampanyaSirri, oyuncuKimligi } from './cihaz';
import { bekleyenAtilanlar, surenUyelikler, uyelikBirlestir, uyelikNormal, UYELIK_AZAMI, type UyelikKaydi } from './uyelik';

const SURUM: SurumBilgisi = { protokol: ODA_PROTOKOL, uygulama: 'uyelik-test', kuralSurumu: 175 };
const ODA = { ad: 'Masa', gmAdi: 'Usta', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] };
const T = '2026-12-24T10:00:00.000Z';
const ham = demoCharacters()[0] as SavedCharacter;
const CH: SavedCharacter = { ...ham, hizalanma: newAlignmentAt('pos', 'pos') };

function kur() {
  const hub = bellekHub();
  let tohum = 1;
  const host = async (p: { uyelikler?: readonly UyelikKaydi[]; oncekiUyeler?: readonly KayitliUye[]; kampanya?: Kampanya; katilimOnayi?: boolean } = {}) => {
    const olaylar: HostOlayi[] = [];
    const h: OdaHost = new OdaHost({
      transport: hub.baglanti(), kod: '123456', hostId: `gm${tohum}`, surum: SURUM, rng: seeded(tohum++), oda: ODA, odaId: 'oda1',
      ...(p.uyelikler ? { uyelikler: p.uyelikler } : {}), ...(p.oncekiUyeler ? { oncekiUyeler: p.oncekiUyeler } : {}), katilimOnayi: !!p.katilimOnayi,
      ...(p.kampanya ? { kampanya: hostKampanyasi(p.kampanya) } : {}),
      hizalanmaKilidi: (a, b) => roomLocked(a, b, true, T), olay: (e) => olaylar.push(e),
    });
    await h.baslat();
    return Object.assign(h, { olaylarim: olaylar });
  };
  /** Oyuncu cihazı: karakter deposu bağlantılar arası sürer (uygulama kapanıp açılsa da). */
  const cihaz = { karakter: CH };
  const oyuncu = async (id: string, sir?: string) => {
    const olay: IstemciOlayi[] = [];
    const c = new OdaIstemci({ transport: hub.baglanti(), kod: '123456', istemciId: id, ad: 'Ada', surum: SURUM, uyelikler: () => uyelikleriOf(cihaz.karakter).map((u) => u.no),
      ...(sir ? { kampanyaKaniti: () => sir } : {}) });
    c.abone((o) => {
      olay.push(o);
      if (o.tur === 'karakter_degisti') cihaz.karakter = uyelikYaz(o.kopya, uyelikleriOf(o.kopya).reduce<OdaUyeligi[]>(uyelikKat, [...uyelikleriOf(cihaz.karakter)]));
      if (o.tur === 'red' && o.neden === 'atildi') cihaz.karakter = uyelikYaz(cihaz.karakter, uyelikCikar(uyelikleriOf(cihaz.karakter), o.bitenler ?? []));
    });
    await c.baglan();
    hub.bosalt();
    return Object.assign(c, { olay });
  };
  return { hub, host, oyuncu, cihaz };
}

describe('HIZALANMA-DUZENLE: üyelik', () => {
  it('gönderilen karakter üye olur; "ayrıl", kopma, geri alma ve oda kapanışı kilidi açmaz', async () => {
    const { hub, host, oyuncu, cihaz } = kur();
    const h = await host();
    const c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    const no = cihaz.karakter.uyelikler?.[0]?.no;
    expect(cihaz.karakter.uyelikler).toEqual([{ oda: 'oda1', no: expect.stringMatching(/^[0-9a-f]{32}$/), ad: 'Masa' }]);
    c.karakterGeriAl(CH.id); hub.bosalt();
    expect(surenUyelikler(h.uyelikler()).map((x) => x.no)).toEqual([no]);
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    expect(cihaz.karakter.uyelikler?.[0]?.no).toBe(no);
    await c.ayril(); hub.bosalt();
    expect(h.uyeler.get('p1')?.bagli).toBe(false);
    await h.kapat(); hub.bosalt();
    // Oda yeniden açılır (üyeler boş, defter durur); uygulama kapanmış: yeni istemci kimliği. Onay açıkken de üyeliğiyle girer.
    const h2 = await host({ uyelikler: h.uyelikler(), katilimOnayi: true });
    const c2 = await oyuncu('p2');
    expect(c2.rol).toBe('oyuncu');
    expect(cihaz.karakter.uyelikler?.[0]?.no).toBe(no);
    expect(surenUyelikler(h2.uyelikler())).toMatchObject([{ no, uyeId: 'p2' }]);
  });

  it('kampanyasız odada uygulaması kapanan oyuncu kopuk üyeliğini numarasıyla devralır', async () => {
    const { hub, host, oyuncu, cihaz } = kur();
    const h = await host({ katilimOnayi: false });
    const c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    await c.ayril(); hub.bosalt();
    await oyuncu('p9');
    expect([...h.uyeler.keys()]).toEqual(['p9']);
    expect(h.uyeler.get('p9')?.kopyalar.has(CH.id)).toBe(true);
  });

  it('bağlı oyuncu atılınca kilit hemen açılır; yeniden girip gönderince yeni numarayla kilitlenir, Game Master güncel değeri görür', async () => {
    const { hub, host, oyuncu, cihaz } = kur();
    const h = await host();
    const c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    const no = cihaz.karakter.uyelikler![0]!.no;
    expect(h.at('p1')).toBe(true); hub.bosalt();
    expect(cihaz.karakter.uyelikler).toBeUndefined();
    expect(h.uyeler.size).toBe(0);
    expect(h.olaylarim.some((e) => e.tur === 'karakter_gitti')).toBe(true);
    expect(bekleyenAtilanlar(h.uyelikler())).toEqual([]);
    cihaz.karakter = { ...cihaz.karakter, hizalanma: manualEdit(cihaz.karakter.hizalanma!, setAxis(axesOf(cihaz.karakter.hizalanma!), 'cesaret', -80), 'oyuncu', T) };
    const c2 = await oyuncu('p1');
    c2.karakterGonder(cihaz.karakter); hub.bosalt();
    expect(cihaz.karakter.uyelikler![0]!.no).not.toBe(no);
    expect(axesOf(h.uyeler.get('p1')!.kopyalar.get(CH.id)!.hizalanma!).cesaret).toBe(-80);
  });

  it('kopukken atılan oyuncu sonraki bağlantısında öğrenir, oda kapanıp yeniden açılsa da', async () => {
    const { hub, host, oyuncu, cihaz } = kur();
    const h = await host();
    const c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    await c.ayril(); hub.bosalt();
    h.at('p1'); hub.bosalt();
    expect(cihaz.karakter.uyelikler).toBeDefined();
    expect(bekleyenAtilanlar(h.uyelikler())).toHaveLength(1);
    await h.kapat(); hub.bosalt();
    const h2 = await host({ uyelikler: uyelikNormal(JSON.parse(JSON.stringify(h.uyelikler()))) });
    const c2 = await oyuncu('p2');
    expect(c2.olay.some((o) => o.tur === 'red' && o.neden === 'atildi')).toBe(true);
    expect(h2.uyeler.size).toBe(0);
    expect(cihaz.karakter.uyelikler).toBeUndefined();
    expect(bekleyenAtilanlar(h2.uyelikler())).toEqual([]);
    expect((await oyuncu('p2')).rol).toBe('oyuncu');
  });

  it('üyenin hizalanma değişikliği odada geçmez (öteki alanlar geçer, sayaçlar geçer); Game Master değiştirir, üyelik silinemez', async () => {
    const { hub, host, oyuncu, cihaz } = kur();
    const h = await host();
    const c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    const once = cihaz.karakter;
    const uyeliksiz = uyelikYaz(once, []);
    c.karakterDegistir({ ...uyeliksiz, zar: 'klasik', hizalanma: withCounters(manualEdit(once.hizalanma!, setAxis(axesOf(once.hizalanma!), 'cesaret', -80), 'oyuncu', T), { ...once.hizalanma!, pencereBas: 3 }) });
    hub.bosalt();
    const odada = () => h.uyeler.get('p1')!.kopyalar.get(CH.id)!;
    expect(odada().zar).toBe('klasik');
    expect(odada().uyelikler).toEqual(once.uyelikler);
    expect(odada().hizalanma).toEqual({ ...once.hizalanma, pencereBas: 3 });
    expect(cihaz.karakter).toEqual(odada());
    const gm = manualEdit(odada().hizalanma!, setAxis(axesOf(odada().hizalanma!), 'cesaret', 40), 'gm', T);
    expect(h.karakterDuzenle(CH.id, { ...uyeliksiz, hizalanma: gm })).toBe('tamam'); hub.bosalt();
    expect(axesOf(cihaz.karakter.hizalanma!).cesaret).toBe(40);
    expect(cihaz.karakter.uyelikler).toEqual(once.uyelikler);
  });

  it('kampanya: atılanın saklı kopyası düşer, yeniden giren karaktersiz başlar; "hepsini at" kopukları da bitirir', async () => {
    const { hub, host, oyuncu, cihaz } = kur();
    const KID = 'a'.repeat(32), sir = kampanyaSirri('1'.repeat(32), KID), X = oyuncuKimligi(sir);
    let k = oyuncuGordu(yeniKampanya(KID, 'K', 'oda1', { cihazId: '', ad: 'Usta' }, T), X, 'Ada', T);
    k = oyuncuKopyalari(k, X, [CH], T);
    const h = await host({ kampanya: k });
    await oyuncu('p1', sir);
    expect(cihaz.karakter.uyelikler).toBeDefined(); // saklı kopya kaldığı yerden sürdü ve üye oldu
    k = oyuncuKopyalari(k, X, [...h.uyeler.get('p1')!.kopyalar.values()], T);
    h.hepsiniAt(); hub.bosalt();
    expect(surenUyelikler(h.uyelikler())).toEqual([]);
    k = kampanyaUyelikleri(k, h.uyelikler(), T);
    expect(k.oyuncular[0]!.kopyalar).toEqual([]);
    expect(kampanyaNormal(JSON.parse(JSON.stringify(k)))!.uyelikler).toEqual(k.uyelikler);
    expect(cihaz.karakter.uyelikler).toBeUndefined();
    h.kampanyaAyarla(hostKampanyasi(k));
    await oyuncu('p3', sir);
    expect(h.uyeler.get('p3')?.kopyalar.size).toBe(0);
    expect(cihaz.karakter.uyelikler).toBeUndefined();
    // Yalnız defterde kalan (odada üyesi olmayan) kayıt da biter.
    h.uyelikEkle([{ no: 'c'.repeat(32), karakterId: 'x', karakterAd: 'X', uyeId: 'yok', uyeAd: 'Y', zaman: T }]);
    h.hepsiniAt();
    expect(bekleyenAtilanlar(h.uyelikler()).map((x) => x.karakterAd)).toEqual(['X']);
  });

  it('birden çok oda: öbür odaların üyeliği bu odaya gitmez; atılınca yalnız bu odanınki düşer', async () => {
    const { hub, host, oyuncu, cihaz } = kur();
    const baska: OdaUyeligi = { oda: 'oda9', no: '9'.repeat(32), ad: 'Gizli Masa' };
    cihaz.karakter = uyelikYaz(cihaz.karakter, [baska]);
    const h = await host();
    const c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    const odada = () => h.uyeler.get('p1')!.kopyalar.get(CH.id)!;
    expect(uyelikleriOf(cihaz.karakter).map((u) => u.oda)).toEqual(['oda9', 'oda1']);
    expect(uyelikleriOf(odada()).map((u) => u.oda)).toEqual(['oda1']);
    // Üyelikler değişiklik sayılmaz: öbür odaların üyeliği yamayla da gitmez.
    expect(c.karakterDegistir(cihaz.karakter)).toBe(false);
    c.karakterDegistir({ ...cihaz.karakter, zar: 'klasik' }); hub.bosalt();
    expect(odada().zar).toBe('klasik');
    expect(JSON.stringify([...h.uyeler.values()].map((u) => [...u.kopyalar.values()]))).not.toContain('Gizli Masa');
    h.at('p1'); hub.bosalt();
    expect(uyelikleriOf(cihaz.karakter)).toEqual([baska]);
  });

  it('karakter geri çekilip başka yerde değişse de odaya son değeriyle döner (oda yeniden açılınca da); atılınca yeni değer geçer', async () => {
    const { hub, host, oyuncu, cihaz } = kur();
    const h = await host();
    const c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    const odada = (x: OdaHost, id = 'p1') => x.uyeler.get(id)!.kopyalar.get(CH.id)!;
    const degis = (a: SavedCharacter, v: number) => ({ ...a, hizalanma: manualEdit(a.hizalanma!, setAxis(axesOf(a.hizalanma!), 'cesaret', v), 'gm', T) });
    expect(h.karakterDuzenle(CH.id, degis(odada(h), 40))).toBe('tamam'); hub.bosalt();
    c.karakterGeriAl(CH.id); hub.bosalt();
    cihaz.karakter = { ...degis(cihaz.karakter, -90), zar: 'klasik' };
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    expect(axesOf(odada(h).hizalanma!).cesaret).toBe(40);
    expect(odada(h).zar).toBe('klasik');
    expect(axesOf(cihaz.karakter.hizalanma!).cesaret).toBe(40);
    await c.ayril(); hub.bosalt();
    await h.kapat(); hub.bosalt();
    // Kopyalar kapanışta silinir; defter (kayıttan okunmuş) değeri taşır. Alt sınıf değişince kuralın kendi güncellemesi geçer.
    const h2 = await host({ uyelikler: uyelikNormal(JSON.parse(JSON.stringify(h.uyelikler()))) });
    const alt = { ...degis(cihaz.karakter, -90), sheet: { ...cihaz.karakter.sheet, backgroundId: 'criminal' } } as SavedCharacter;
    const c2 = await oyuncu('p2');
    c2.karakterGonder(alt); hub.bosalt();
    expect(odada(h2, 'p2').hizalanma).toEqual(roomLocked(degis(cihaz.karakter, 40), alt, true, T));
    expect(axesOf(odada(h2, 'p2').hizalanma!).cesaret).not.toBe(-90);
    h2.at('p2'); hub.bosalt();
    expect(h2.uyelikler().every((x) => !x.deger)).toBe(true);
    const c3 = await oyuncu('p2');
    c3.karakterGonder(degis(cihaz.karakter, -90)); hub.bosalt();
    expect(axesOf(odada(h2, 'p2').hizalanma!).cesaret).toBe(-90);
  });

  it('üyelik listesi: eski tek üyelik listeye döner, aynı oda yenilenir, bozuk öğe düşer; kampanya kopyası da göçer', () => {
    const u = (oda: string, h: string): OdaUyeligi => ({ oda, no: h.repeat(32), ad: `Masa ${oda}` });
    const eski = { ...CH, uyelik: u('a', '1') } as SavedCharacter;
    const yeni = uyelikGoc(eski);
    expect(yeni).not.toHaveProperty('uyelik');
    expect(yeni.uyelikler).toEqual([u('a', '1')]);
    expect(uyelikGoc(yeni)).toEqual(yeni);
    expect(uyelikGoc(CH)).toBe(CH);
    expect(uyelikGoc({ ...eski, uyelikler: [u('b', '2'), null, { oda: 3 }] } as never)).toMatchObject({ uyelikler: [u('a', '1'), u('b', '2')] });
    expect(uyelikGoc({ ...CH, uyelikler: 'x' } as never)).not.toHaveProperty('uyelikler');
    expect(uyelikKat([u('a', '1'), u('b', '2')], u('a', '3'))).toEqual([u('b', '2'), u('a', '3')]);
    const X = oyuncuKimligi(kampanyaSirri('1'.repeat(32), 'a'.repeat(32)));
    const k = oyuncuKopyalari(oyuncuGordu(yeniKampanya('a'.repeat(32), 'K', 'oda1', { cihazId: '', ad: 'U' }, T), X, 'Ada', T), X, [eski], T);
    expect(kampanyaNormal(JSON.parse(JSON.stringify(k)))!.oyuncular[0]!.kopyalar[0]!.uyelikler).toEqual([u('a', '1')]);
  });

  it('defter: birleştirmede atılmışlık kalıcı, sınırda süren üyelik korunur; protokol alanları denetlenir', () => {
    const e = (i: number, p: Partial<UyelikKaydi> = {}): UyelikKaydi => ({ no: i.toString(16).padStart(32, '0'), karakterId: `k${i}`, karakterAd: 'A', uyeId: 'p', uyeAd: 'B', zaman: T, ...p });
    expect(uyelikBirlestir([e(1, { atildi: T })], [e(1)])).toMatchObject([{ atildi: T }]);
    const cok = uyelikBirlestir([e(1), ...Array.from({ length: UYELIK_AZAMI + 5 }, (_, i) => e(i + 2, { atildi: T, iletildi: true }))]);
    expect(cok).toHaveLength(UYELIK_AZAMI);
    expect(cok[0]!.karakterId).toBe('k1');
    const katil = { t: 'katil', istemciId: 'a', ad: 'A', ...SURUM };
    expect(mesajMi({ ...katil, uyelikler: ['a'.repeat(32)] })).toBe(true);
    expect(mesajMi({ ...katil, uyelikler: ['kısa'] })).toBe(false);
    expect(mesajMi({ t: 'red', neden: 'atildi', bitenler: ['a'.repeat(32)] })).toBe(true);
  });
});
