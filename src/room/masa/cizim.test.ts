/**
 * Görev ODA-8e: işaret ve çizim. Saf çekirdek (nicemleme, doğrulama, kova, ekle/sil, silgi uzaklığı) ve bellek
 * hub'ında host + iki oyuncu: işaret herkese gider, kaydedilmez; çizgi tek mesaj, kimliği host verir; oyuncu yalnız
 * kendininkini siler, `hepsi` yalnız Game Master; "Oyuncular çizebilir" kapalıyken ve susturulan üyeden hiçbir şey
 * alınmaz; `tur` çizgileri sıra değişince, hepsi yeni savaşta silinir; dönen üye çizgileri geri alır.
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
import { dispatch } from '../../ui/session';
import { demoCharacters } from '../../screens/fixtures';
import {
  CIZGI_NOKTA_AZAMI, cizgiEkle, cizgiGirdisiMi, cizgiSil, cizgiyeUzaklik, enYakinCizgi, kovaGec, nicemle, type Cizgi,
  type CizgiGirdisi,
} from './cizim';

const SURUM: SurumBilgisi = { protokol: ODA_PROTOKOL, uygulama: 'o8e-test', kuralSurumu: 158 };
const ODA = { ad: 'C', gmAdi: 'Usta', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] };
const girdi = (x = 10, omur: 'tur' | 'savas' = 'savas'): CizgiGirdisi => ({ noktalar: [x, 10, x + 50, 40, x + 90, 10], renk: 2, kalinlik: 1, omur });
const cizgi = (id: string, kimden: string, x = 0): Cizgi => ({ ...girdi(x), id, kimden, haritaAnahtari: 'h' });

function savas(mapId = 'buzul-acik') {
  const party = demoCharacters().slice(0, 2).map((ch, i) => combatantFromSheet(ch.sheet, { id: `pc${i}`, ownerId: ch.id }));
  const foe = combatantFromMonster(getMonster('goblin-warrior'), { id: 'g0' });
  return createMapBattle([...party, foe], { mapId, variantId: 'gunduz' }, seeded(1));
}

describe('ODA-8e: çizim (saf)', () => {
  it('protokol 5+', () => expect(ODA_PROTOKOL).toBeGreaterThanOrEqual(5));

  it('nicemleme: yuvarlar, yineleneni atar, 200 noktaya seyreltir (ilk ve son kalır)', () => {
    expect(nicemle([{ x: 1.4, y: 2.6 }, { x: 1.2, y: 3.1 }, { x: 5, y: 5 }, { x: NaN, y: 1 }])).toEqual([1, 3, 5, 5]);
    const uzun = Array.from({ length: 1000 }, (_, i) => ({ x: i, y: i * 2 }));
    const n = nicemle(uzun);
    expect(n.length).toBe(CIZGI_NOKTA_AZAMI * 2);
    expect(n.slice(0, 2)).toEqual([0, 0]);
    expect(n.slice(-2)).toEqual([999, 1998]);
  });

  it('doğrulama: nokta sayısı, tamsayı, renk/kalınlık/ömür aralığı', () => {
    expect(cizgiGirdisiMi(girdi())).toBe(true);
    expect(cizgiGirdisiMi({ ...girdi(), noktalar: [1, 2, 3] })).toBe(false);
    expect(cizgiGirdisiMi({ ...girdi(), noktalar: [1.5, 2] })).toBe(false);
    expect(cizgiGirdisiMi({ ...girdi(), noktalar: new Array(402).fill(1) })).toBe(false);
    expect(cizgiGirdisiMi({ ...girdi(), renk: 8 })).toBe(false);
    expect(cizgiGirdisiMi({ ...girdi(), kalinlik: 3 })).toBe(false);
    expect(cizgiGirdisiMi({ ...girdi(), omur: 'sonsuz' })).toBe(false);
  });

  it('kova, ekle (en eskisi düşer), sil (yetki), silgi uzaklığı', () => {
    let z: number[] | null = [];
    for (let i = 0; i < 2; i++) z = kovaGec(z!, 1000 + i, 1000, 2);
    expect(kovaGec(z!, 1500, 1000, 2)).toBeNull();
    expect(kovaGec(z!, 2001, 1000, 2)).not.toBeNull();
    const r = cizgiEkle([cizgi('a', 'A'), cizgi('b', 'B')], cizgi('c', 'A'), 2);
    expect(r.liste.map((c) => c.id)).toEqual(['b', 'c']);
    expect(r.dusen).toEqual(['a']);
    const l = [cizgi('a', 'A'), cizgi('b', 'B'), cizgi('c', 'A')];
    expect(cizgiSil(l, 'b', 'A', false).silinen).toEqual([]);
    expect(cizgiSil(l, 'b', 'gm', true).silinen).toEqual(['b']);
    expect(cizgiSil(l, 'benimkiler', 'A', false).silinen).toEqual(['a', 'c']);
    expect(cizgiSil(l, 'hepsi', 'A', false).silinen).toEqual([]);
    expect(cizgiSil(l, 'hepsi', 'gm', true).silinen).toEqual(['a', 'b', 'c']);
    expect(cizgiyeUzaklik(girdi(0), 50, 40)).toBe(0);
    expect(Math.round(cizgiyeUzaklik({ ...girdi(), noktalar: [0, 0] }, 3, 4))).toBe(5);
    expect(enYakinCizgi([cizgi('a', 'A')], 0, 10, 5, 'B')).toBeNull();
    expect(enYakinCizgi([cizgi('a', 'A'), cizgi('b', 'B', 200)], 205, 15, 10, null)?.id).toBe('b');
  });
});

describe('ODA-8e: işaret ve çizim (host + oyuncular)', () => {
  async function kur() {
    const hub = bellekHub();
    let ms = Date.parse('2026-12-19T10:00:00Z');
    const host = new OdaHost({ transport: hub.baglanti(), kod: '838383', hostId: 'gm', surum: SURUM, rng: seeded(3), oda: ODA, simdi: () => (ms += 10) });
    await host.baslat();
    const alinan: Record<string, HostMesaji[]> = { A: [], B: [] };
    const oyuncu = async (id: 'A' | 'B') => {
      const t = hub.baglanti();
      const dinle = t.dinle.bind(t);
      t.dinle = (fn: (z: Zarf) => void) => dinle((z) => { if (mesajMi(z.m)) alinan[id]!.push(z.m as HostMesaji); fn(z); });
      const c = new OdaIstemci({ transport: t, kod: '838383', istemciId: id, ad: id, surum: SURUM });
      await c.baglan(); hub.bosalt();
      return c;
    };
    const a = await oyuncu('A'), b = await oyuncu('B');
    const isaretler: Record<string, unknown[]> = { A: [], B: [] };
    a.abone((o) => { if (o.tur === 'isaret') isaretler.A!.push(o.isaret); });
    b.abone((o) => { if (o.tur === 'isaret') isaretler.B!.push(o.isaret); });
    const s = savas();
    host.yayinla(s.events); hub.bosalt();
    return { hub, host, a, b, alinan, isaretler, s, ileri: (n: number) => { ms += n; } };
  }

  it('işaret herkese gider, kaydedilmez; saniyede 2 sınırı', async () => {
    const { hub, host, a, b, isaretler } = await kur();
    a.isaretKoy(120.4, 80, 3); hub.bosalt();
    expect(isaretler.B).toEqual([{ kimden: 'A', ad: 'A', x: 120, y: 80, renk: 3 }]);
    expect(isaretler.A).toHaveLength(1);
    host.isaretKoy(5, 6, 0); hub.bosalt();
    expect(isaretler.B).toHaveLength(2);
    for (let i = 0; i < 5; i++) a.isaretKoy(i, i, 1);
    hub.bosalt();
    expect(isaretler.B!.length).toBeLessThan(7);
    expect(b.cizgiler).toEqual([]);
  });

  it('çizgi: kimliği host verir, herkese gider; oyuncu yalnız kendininkini siler, hepsi yalnız Game Master', async () => {
    const { hub, host, a, b, alinan } = await kur();
    expect(a.cizimHaritasi).toBe(host.haritaAnahtari);
    expect(a.cizimEkle(girdi())).toBe(true);
    b.cizimEkle(girdi(300)); hub.bosalt();
    expect(host.cizimler().map((c) => c.kimden)).toEqual(['A', 'B']);
    expect(b.cizgiler.map((c) => c.id)).toEqual(host.cizimler().map((c) => c.id));
    // Tek çizgi tek mesaj.
    expect(alinan.B!.filter((m) => m.t === 'cizim_eklendi')).toHaveLength(2);
    const bunun = b.cizgiler.find((c) => c.kimden === 'B')!;
    a.cizimSil(bunun.id); a.cizimSil('hepsi'); hub.bosalt();
    expect(host.cizimler()).toHaveLength(2);
    b.cizimSil('benimkiler'); hub.bosalt();
    expect(a.cizgiler.map((c) => c.kimden)).toEqual(['A']);
    host.cizimEkle(girdi(500)); hub.bosalt();
    expect(host.cizimSil('hepsi')).toHaveLength(2);
    hub.bosalt();
    expect(a.cizgiler).toEqual([]);
    expect(b.cizgiler).toEqual([]);
  });

  it('"Oyuncular çizebilir" kapalı ve susturulan üye: işaret ve çizgi alınmaz; susturulanın çizgileri silinir', async () => {
    const { hub, host, a, b, isaretler } = await kur();
    a.cizimEkle(girdi()); hub.bosalt();
    host.cizimOyuncularAyarla(false); hub.bosalt();
    expect(a.cizimAcik).toBe(false);
    b.cizimEkle(girdi(300)); b.isaretKoy(1, 1, 1); hub.bosalt();
    expect(host.cizimler()).toHaveLength(1);
    expect(isaretler.A).toHaveLength(0);
    // Kendi çizgisini anahtar kapalıyken de siler.
    host.cizimOyuncularAyarla(true); hub.bosalt();
    expect(b.cizimAcik).toBe(true);
    host.sustur('A', true); hub.bosalt();
    expect(b.cizgiler).toEqual([]);
    a.cizimEkle(girdi()); a.isaretKoy(2, 2, 2); hub.bosalt();
    expect(host.cizimler()).toEqual([]);
    expect(isaretler.B).toHaveLength(0);
  });

  it('tur çizgileri sıra değişince, hepsi yeni savaşta silinir; dönen üye çizgileri alır', async () => {
    const { hub, host, a, b, s } = await kur();
    let st = dispatch(s, { type: 'start_battle' }, seeded(2));
    host.yayinla(st.events); hub.bosalt();
    a.cizimEkle(girdi(0, 'tur')); a.cizimEkle(girdi(200, 'savas')); hub.bosalt();
    expect(b.cizgiler).toHaveLength(2);
    const aktor = st.state.order[st.state.turnIndex]!;
    st = dispatch(st, { type: 'end_turn', actorId: aktor }, seeded(2));
    host.yayinla(st.events); hub.bosalt();
    expect(b.cizgiler.map((c) => c.omur)).toEqual(['savas']);
    // Kopukken Game Master siler; dönen üye host'un listesini alır.
    hub.kopar('B'); hub.bosalt();
    host.cizimSil('hepsi');
    host.cizimEkle(girdi(400)); hub.bosalt();
    hub.bagla('B'); b.katilGonder(); hub.bosalt();
    expect(b.cizgiler.map((c) => c.id)).toEqual(host.cizimler().map((c) => c.id));
    // Yeni savaş (başka günlük): çizgiler gider.
    host.yayinla(savas('col').events); hub.bosalt();
    expect(host.cizimler()).toEqual([]);
    expect(a.cizgiler).toEqual([]);
  });
});
