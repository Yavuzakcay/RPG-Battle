/**
 * Görev YOLDAS-SAVAS: odadayken yoldaşı yalnız Game Master verir, alır ve geri getirir (bellek hub'ı); savaş sonunda yoldaşın canı ve ölümü
 * sahibine gider (kopuksa döndüğünde); liste odanın defterindedir.
 */
import { describe, expect, it } from 'vitest';
import { applyBattleResult } from '../../app/partyStatus';
import { createMapBattle, planParticipants } from '../../app/setup';
import { yoldasSonucu } from '../../app/yoldasSonuc';
import type { BattleEvent } from '../../battle';
import { getMonster } from '../../data';
import type { SavedCharacter } from '../../rules/builder';
import { uyelikleriOf } from '../../rules/odaUyeligi';
import { yoldasAdla, yoldasCikar, yoldasDurumYaz, yoldasEkle, yoldasGetir, yoldaslarOf, yoldasSec } from '../../rules/yoldas';
import { demoCharacters } from '../../screens/fixtures';
import { seeded } from '../../sim/balance';
import { dispatch } from '../../ui/session';
import { bellekHub } from '../adapters/memory';
import { OdaIstemci } from '../client';
import { OdaHost } from '../host';
import { ODA_PROTOKOL, type SurumBilgisi } from '../protocol';
import { karakterSavascisi } from './ozet';
import { uyelikBirlestir, uyelikNormal, type UyelikKaydi } from './uyelik';

const SURUM: SurumBilgisi = { protokol: ODA_PROTOKOL, uygulama: 'yoldas-test', kuralSurumu: 179 };
const ODA = { ad: 'Masa', gmAdi: 'Usta', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] };
const T = '2026-12-24T10:00:00.000Z';
const CH = demoCharacters()[1] as SavedCharacter;

function kur(ilk: SavedCharacter = CH) {
  const hub = bellekHub();
  let tohum = 1;
  const host = async (uyelikler: readonly UyelikKaydi[] = []) => {
    const h = new OdaHost({ transport: hub.baglanti(), kod: '123456', hostId: `gm${tohum}`, surum: SURUM, rng: seeded(tohum++), oda: ODA, odaId: 'oda1', uyelikler,
      sonuc: (k, st, olaylar) => applyBattleResult([k], st, { olaylar })[0]?.status ?? null, yoldasSonucu: (k, st, olaylar) => yoldasSonucu(k, st, { olaylar }) });
    await h.baslat();
    return h;
  };
  const cihaz = { karakter: ilk, sonuc: 0 };
  const oyuncu = async (id: string) => {
    const c = new OdaIstemci({ transport: hub.baglanti(), kod: '123456', istemciId: id, ad: 'Ada', surum: SURUM, uyelikler: () => uyelikleriOf(cihaz.karakter).map((u) => u.no) });
    c.abone((o) => { if (o.tur === 'karakter_degisti') cihaz.karakter = o.kopya; if (o.tur === 'karakter_sonuc') cihaz.sonuc++; });
    await c.baglan();
    hub.bosalt();
    return c;
  };
  return { hub, host, oyuncu, cihaz };
}
const kopya = (h: OdaHost) => [...h.uyeler.values()].flatMap((u) => [...u.kopyalar.values()])[0] as SavedCharacter;

describe('YOLDAS-SAVAS oda', () => {
  it('Game Master verir ve alır; oyuncu ekleyemez, çıkaramaz, geri getiremez; ad ve seçim geçer', async () => {
    const { hub, host, oyuncu, cihaz } = kur();
    const h = await host(), c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    expect(h.karakterDuzenle(CH.id, yoldasEkle(yoldasEkle(kopya(h), 'wolf'), 'gamlet'))).toBe('tamam'); hub.bosalt();
    expect(yoldaslarOf(cihaz.karakter).map((y) => y.canavar)).toEqual(['wolf', 'gamlet']);
    c.karakterDegistir(yoldasEkle(yoldasCikar(cihaz.karakter, 'y1'), 'gammawyrm')); hub.bosalt();
    expect(yoldaslarOf(kopya(h)).map((y) => y.canavar)).toEqual(['wolf', 'gamlet']);
    expect(yoldaslarOf(cihaz.karakter).map((y) => y.canavar)).toEqual(['wolf', 'gamlet']);
    c.karakterDegistir(yoldasSec(yoldasAdla(cihaz.karakter, 'y2', 'Mor'), 'y2')); hub.bosalt();
    expect(kopya(h)).toMatchObject({ yoldasSecili: 'y2', yoldaslar: [{ no: 'y1' }, { no: 'y2', ad: 'Mor' }] });
    h.karakterDuzenle(CH.id, yoldasDurumYaz(kopya(h), 'y2', { hp: 0, olu: true, olum: { zaman: T, neden: 'savas' } })); hub.bosalt();
    c.karakterDegistir(yoldasGetir(cihaz.karakter, 'y2')); hub.bosalt();
    expect(yoldaslarOf(kopya(h))[1]).toMatchObject({ olu: true });
    h.karakterDuzenle(CH.id, yoldasGetir(kopya(h), 'y2')); hub.bosalt();
    expect(yoldaslarOf(cihaz.karakter)[1]).toEqual({ no: 'y2', canavar: 'gamlet', ad: 'Mor', hp: 1 });
  });

  it('liste odanın defterinde: başka yerde eklenen yoldaş bu odaya geçmez; atılınca defterden silinir', async () => {
    const { hub, host, oyuncu, cihaz } = kur(yoldasEkle(CH, 'wolf'));
    const h = await host(), c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    expect(h.uyelikler()[0]).toMatchObject({ yoldaslar: [{ no: 'y1', canavar: 'wolf' }] });
    await c.ayril(); await h.kapat(); hub.bosalt();
    cihaz.karakter = yoldasEkle(cihaz.karakter, 'gammawyrm');
    const h2 = await host(uyelikNormal(JSON.parse(JSON.stringify(h.uyelikler())))), c2 = await oyuncu('p1');
    c2.karakterGonder(cihaz.karakter); hub.bosalt();
    expect(yoldaslarOf(kopya(h2)).map((y) => y.canavar)).toEqual(['wolf']);
    // Boşaltılan liste de defterde kalır (eski yoldaş geri gelmez); birleştirmede sonraki kayıt geçerli.
    h2.karakterDuzenle(CH.id, yoldasCikar(kopya(h2), 'y1')); hub.bosalt();
    expect(h2.uyelikler()[0]?.yoldaslar).toEqual([]);
    expect(uyelikBirlestir(h.uyelikler(), h2.uyelikler())[0]?.yoldaslar).toEqual([]);
    h2.at('p1');
    expect(h2.uyelikler()[0]).not.toHaveProperty('yoldaslar');
  });

  for (const kopuk of [false, true]) it(`savaş sonu: yoldaşın canı ve ölümü sahibine${kopuk ? ' (kopuk oyuncuya döndüğünde)' : ''}; özet karakteri gösterir`, async () => {
    const { hub, host, oyuncu, cihaz } = kur(yoldasEkle(CH, 'wolf', 'Boz'));
    const h = await host(), c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    const plan = { party: [kopya(h)], enemies: [{ monster: getMonster('ogre'), count: 1 }], mapId: 'col', variantId: 'gunduz' };
    const s = dispatch(createMapBattle(planParticipants(plan), plan, seeded(2)), { type: 'start_battle' }, seeded(3));
    expect(s.error).toBeNull();
    expect(karakterSavascisi(s.state, CH.id)?.id).toBe('pc1');
    h.yayinla(s.events); hub.bosalt();
    if (kopuk) { hub.kopar('p1'); hub.bosalt(); }
    const son: BattleEvent[] = [{ type: 'hp_adjusted', targetId: 'yol1', hpAfter: 0, life: 'dead' }, { type: 'battle_finished', winner: 'party' }];
    h.yayinla([...s.events, ...son]); hub.bosalt();
    if (kopuk) { expect(yoldaslarOf(cihaz.karakter)[0]).not.toHaveProperty('olu'); hub.bagla('p1'); c.katilGonder(); hub.bosalt(); }
    for (const k of [kopya(h), cihaz.karakter]) expect(yoldaslarOf(k)[0]).toMatchObject({ no: 'y1', ad: 'Boz', olu: true, olum: { harita: 'col', tur: 1 } });
    expect(kopya(h).status?.dead).toBeUndefined();
    expect(cihaz.sonuc).toBe(1);
  });
});
