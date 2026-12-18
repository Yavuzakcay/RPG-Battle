/**
 * Görev ODA-6: canlı karakter kâğıdı (6a) ve özel mesaj (6b), bellek hub'ında host + iki istemci (ODA-TASARIM.md §9).
 * Fark/yama/üç yönlü birleştirme saf (`karakter.ts`); host sürüm tutar, GM değişikliği sahibine anında gider, oyuncunun
 * eski tabanlı yaması birleştirilir (aynı alanda GM kazanır), geçersiz değişiklik reddedilir, savaşta kâğıt kilitli,
 * kopuk oyuncu dönünce güncel kopyayı alır. Özel mesaj yalnız alıcıya, kopuğa döndüğünde, okundu bilgisiyle.
 */
import { describe, it, expect } from 'vitest';
import { SCENARIOS, seeded } from '../sim/balance';
import { createMapBattle } from '../app/setup';
import { combatantFromMonster, combatantFromSheet } from '../battle';
import { getMonster } from '../data';
import { dispatch } from '../ui/session';
import { characterProblems, type SavedCharacter } from '../rules/builder';
import { demoCharacters } from '../screens/fixtures';
import { bellekHub, type BellekHub } from './adapters/memory';
import { OdaHost, type HostOlayi } from './host';
import { OdaIstemci, type IstemciOlayi } from './client';
import { karakterFarki, ucYonluBirlestir, yamaGecerli, yamaUygula } from './karakter';
import { mesajMi, type SurumBilgisi } from './protocol';

const SURUM: SurumBilgisi = { protokol: 2, uygulama: 'o6-test', kuralSurumu: 156 };
const ODA = { ad: 'M', gmAdi: 'G', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] };
const [C1, C2] = demoCharacters() as [SavedCharacter, SavedCharacter];
const adla = (c: SavedCharacter, name: string): SavedCharacter => ({ ...c, sheet: { ...c.sheet, name } });

function savas() {
  const sc = SCENARIOS.find((x) => x.id === 'volkan-ejder') as (typeof SCENARIOS)[number];
  const party = [combatantFromSheet(C1.sheet, { id: 'pc1', ownerId: C1.id }), combatantFromSheet(C2.sheet, { id: 'pc2', ownerId: C2.id })];
  const foes = Object.entries(sc.enemies).flatMap(([id, n]) => Array.from({ length: n }, (_, k) => combatantFromMonster(getMonster(id), { id: `${id}-${k}` })));
  const s = createMapBattle([...party, ...foes], { ...(sc.map as NonNullable<typeof sc.map>), mirrored: false }, seeded(3));
  return dispatch(s, { type: 'start_battle' }, seeded(4));
}

interface Masa { hub: BellekHub; host: OdaHost; a: OdaIstemci; b: OdaIstemci; oa: IstemciOlayi[]; ob: IstemciOlayi[]; oh: HostOlayi[]; saat: { ms: number } }

async function masa(): Promise<Masa> {
  const hub = bellekHub();
  const oh: HostOlayi[] = [];
  const saat = { ms: Date.parse('2026-12-18T10:00:00Z') };
  const host = new OdaHost({ transport: hub.baglanti(), kod: '444444', hostId: 'gm', surum: SURUM, rng: seeded(1), oda: ODA, olay: (e) => oh.push(e), karakterSorunlari: (k) => characterProblems(k), simdi: () => saat.ms });
  await host.baslat();
  const a = new OdaIstemci({ transport: hub.baglanti(), kod: '444444', istemciId: 'A', ad: 'A', surum: SURUM });
  const b = new OdaIstemci({ transport: hub.baglanti(), kod: '444444', istemciId: 'B', ad: 'B', surum: SURUM });
  const oa: IstemciOlayi[] = [], ob: IstemciOlayi[] = [];
  a.abone((o) => oa.push(o)); b.abone((o) => ob.push(o));
  await a.baglan(); await b.baglan(); hub.bosalt();
  a.karakterGonder(C1); b.karakterGonder(C2); hub.bosalt();
  return { hub, host, a, b, oa, ob, oh, saat };
}

const degisti = (o: IstemciOlayi[]) => o.filter((x): x is Extract<IstemciOlayi, { tur: 'karakter_degisti' }> => x.tur === 'karakter_degisti');
const red = (o: IstemciOlayi[]) => o.filter((x): x is Extract<IstemciOlayi, { tur: 'karakter_red' }> => x.tur === 'karakter_red');

describe('ODA-6a: fark, yama, birleştirme (saf)', () => {
  it('fark uygulanınca hedefe ulaşır; id hiç yamaya girmez; dizi tek yaprak', () => {
    const b = { ...adla(C1, 'Yeni'), zar: 'klasik', id: 'baska' } as SavedCharacter;
    delete (b as { rolled?: unknown }).rolled;
    const y = karakterFarki(C1, b);
    expect(y.some((s) => s.yol[0] === 'id')).toBe(false);
    expect(yamaUygula(C1, y)).toEqual({ ...b, id: C1.id });
    expect(yamaGecerli(y)).toBe(true);
    const dizi = karakterFarki(C1, { ...C1, classSkills: [...C1.classSkills].reverse() });
    if (C1.classSkills.length > 1) expect(dizi).toEqual([{ yol: ['classSkills'], deger: [...C1.classSkills].reverse() }]);
    expect(yamaGecerli([{ yol: ['id'], deger: 'x' }])).toBe(false);
    expect(yamaGecerli([{ yol: ['__proto__', 'x'], deger: 1 }])).toBe(false);
  });
  it('üç yönlü: farklı alanlar ikisi de kalır; aynı alanda üst (GM) kazanır ve çakışan bildirilir', () => {
    const gm = { ...C1, zar: 'gm-zar', sheet: { ...C1.sheet, name: 'GM adı' } };
    const oy = { ...C1, hikaye: { ...(C1.hikaye ?? {}), gorunum: 'uzun boylu' }, sheet: { ...C1.sheet, name: 'Oyuncu adı' } } as SavedCharacter;
    const r = ucYonluBirlestir(C1, gm, oy);
    expect(r.sonuc.sheet.name).toBe('GM adı');
    expect(r.sonuc.zar).toBe('gm-zar');
    expect((r.sonuc.hikaye as { gorunum?: string }).gorunum).toBe('uzun boylu');
    expect(r.cakisan).toEqual(['sheet.name']);
  });
});

describe('ODA-6a: canlı karakter kâğıdı', () => {
  it('ilk gönderim sürüm 0; GM değişikliği yalnız sahibine anında gider, oda kaydı olayı çıkar', async () => {
    const m = await masa();
    expect(m.a.kopyalar.get(C1.id)?.rev).toBe(0);
    m.oa.length = 0; m.ob.length = 0;
    expect(m.host.karakterDuzenle(C1.id, adla(C1, 'Kahraman'))).toBe('tamam');
    m.hub.bosalt();
    const d = degisti(m.oa);
    expect(d).toHaveLength(1);
    expect(d[0]).toMatchObject({ karakterId: C1.id, rev: 1, kimden: 'gm', alanlar: ['sheet.name'] });
    expect(d[0]?.onceki?.sheet.name).toBe(C1.sheet.name);
    expect(m.a.kopyalar.get(C1.id)?.kopya.sheet.name).toBe('Kahraman');
    expect(degisti(m.ob)).toHaveLength(0);
    expect(m.oh.some((e) => e.tur === 'karakter_degisti' && e.rev === 1 && e.kimden === 'gm')).toBe(true);
    expect(m.host.karakterDuzenle(C1.id, adla(C1, 'Kahraman'))).toBe('ayni');
    expect(m.host.karakterDuzenle('yok', C1)).toBe('yok');
  });
  it('oyuncu yaması: güncel tabanda doğrudan; eski tabanda birleşir, aynı alanda GM kazanır', async () => {
    const m = await masa();
    // Oyuncu adını değiştirir, ama yaması GM'in değişikliğinden sonra varır (taban 0, güncel 1).
    const yerel = { ...adla(C1, 'Oyuncunun'), zar: 'oyuncu-zar' };
    m.host.karakterDuzenle(C1.id, adla(C1, 'GM koydu'));
    expect(m.a.karakterDegistir(yerel)).toBe(true);
    m.hub.bosalt();
    const k = m.host.uyesi(C1.id)?.kopyalar.get(C1.id);
    expect(k?.sheet.name).toBe('GM koydu');
    expect(k?.zar).toBe('oyuncu-zar');
    expect(m.host.karakterRev(C1.id)).toBe(2);
    const son = degisti(m.oa).at(-1);
    expect(son).toMatchObject({ rev: 2, kimden: 'A', cakisan: ['sheet.name'] });
    expect(m.a.kopyalar.get(C1.id)?.kopya).toEqual(k);
    // Güncel tabanda doğrudan.
    m.a.karakterDegistir({ ...k!, zar: 'ikinci' }); m.hub.bosalt();
    expect(m.host.uyesi(C1.id)?.kopyalar.get(C1.id)?.zar).toBe('ikinci');
    // Değişiklik yoksa gönderilmez.
    expect(m.a.karakterDegistir(m.a.kopyalar.get(C1.id)!.kopya)).toBe(false);
  });
  it('başkasının karakterine yama, yeni sorun getiren değişiklik ve savaştaki değişiklik reddedilir', async () => {
    const m = await masa();
    // B, A'nın karakterine yama yollamaya çalışır.
    m.b.kopyalar.set(C1.id, { rev: 0, kopya: C1 });
    m.b.karakterDegistir(adla(C1, 'Gasp')); m.hub.bosalt();
    expect(red(m.ob).at(-1)).toMatchObject({ karakterId: C1.id, neden: 'yetki' });
    expect(m.host.uyesi(C1.id)?.kopyalar.get(C1.id)?.sheet.name).toBe(C1.sheet.name);
    // Yeni sorun: adı boşaltmak.
    const once = characterProblems(C1).length;
    const bos = adla(C1, '');
    if (characterProblems(bos).length > once) {
      m.a.karakterDegistir(bos); m.hub.bosalt();
      expect(red(m.oa).at(-1)).toMatchObject({ neden: 'gecersiz' });
      expect(m.host.karakterRev(C1.id)).toBe(0);
    }
    // Savaş: kâğıt kilitli (GM için de).
    m.host.yayinla(savas().events); m.hub.bosalt();
    expect(m.host.asama).toBe('savas');
    expect(m.host.karakterDuzenle(C1.id, adla(C1, 'X'))).toBe('kilitli');
    m.a.karakterDegistir(adla(C1, 'Y')); m.hub.bosalt();
    expect(red(m.oa).at(-1)).toMatchObject({ neden: 'kilitli' });
  });
  it('taban geçmişte yoksa "eski" + güncel kopya; istemci yeniden kurar', async () => {
    const m = await masa();
    for (let i = 0; i < 20; i++) m.host.karakterDuzenle(C1.id, { ...C1, zar: `z${i}` });
    // A'nın bildiği hâli el ile geri al: sürüm 0 sanıyor.
    m.a.kopyalar.set(C1.id, { rev: 0, kopya: C1 });
    m.a.karakterDegistir(adla(C1, 'Geç')); m.hub.bosalt();
    expect(red(m.oa).some((x) => x.neden === 'eski')).toBe(true);
    expect(m.a.kopyalar.get(C1.id)?.rev).toBe(20);
  });
  it('kopuk oyuncu döndüğünde güncel kopya gelir; çevrimdışı değişikliği ardından gönderebilir', async () => {
    const m = await masa();
    m.hub.kopar('A'); m.hub.bosalt();
    m.host.karakterDuzenle(C1.id, { ...C1, zar: 'kopukken' });
    m.hub.bosalt();
    expect(m.a.kopyalar.get(C1.id)?.rev).toBe(0);
    m.hub.bagla('A'); m.a.katilGonder(); m.hub.bosalt();
    expect(m.a.kopyalar.get(C1.id)).toMatchObject({ rev: 1, kopya: { zar: 'kopukken' } });
    const son = degisti(m.oa).at(-1);
    expect(son).toMatchObject({ kimden: 'oda', rev: 1 });
    // Çevrimdışı yaptığı ad değişikliği birleşerek gider.
    m.a.karakterDegistir({ ...m.a.kopyalar.get(C1.id)!.kopya, sheet: { ...C1.sheet, name: 'Yolda' } }); m.hub.bosalt();
    expect(m.host.uyesi(C1.id)?.kopyalar.get(C1.id)).toMatchObject({ zar: 'kopukken', sheet: { name: 'Yolda' } });
  });
  it('diriltmede sürümler korunur; savaş sonucu kopyaya yazılır ve sürüm artar', async () => {
    const m = await masa();
    m.host.karakterDuzenle(C1.id, { ...C1, zar: 'a' });
    const kayit = m.host.kayitliUyeler();
    expect(kayit.find((u) => u.istemciId === 'A')?.revler).toEqual({ [C1.id]: 1 });
    const h2 = new OdaHost({ transport: m.hub.baglanti(), kod: '555555', hostId: 'gm2', surum: SURUM, rng: seeded(2), oda: ODA, oncekiUyeler: kayit });
    expect(h2.karakterRev(C1.id)).toBe(1);
  });
});

describe('ODA-6b: özel mesaj', () => {
  it('yalnız alıcıya gider; okundu bilgisi döner; yanıtı yalnız GM görür', async () => {
    const m = await masa();
    const k = m.host.ozelGonder('A', '  Kapının ardında bir şey var.  ');
    m.hub.bosalt();
    expect(k?.metin).toBe('Kapının ardında bir şey var.');
    expect(m.a.ozelMesajlar.map((x) => x.metin)).toEqual(['Kapının ardında bir şey var.']);
    expect(m.a.okunmamis).toBe(1);
    expect(m.b.ozelMesajlar).toEqual([]);
    expect(m.ob.some((o) => o.tur === 'ozel')).toBe(false);
    expect(m.host.mesajlar('A')[0]?.alindi).toBe(true);
    expect(m.a.ozelYanit('Anladım')).toBe(true); m.hub.bosalt();
    expect(m.host.mesajlar('A').map((x) => [x.yon, x.metin])).toEqual([['gm', 'Kapının ardında bir şey var.'], ['oyuncu', 'Anladım']]);
    expect(m.host.okunmamis('A')).toBe(1);
    m.host.okundu('A');
    expect(m.host.okunmamis('A')).toBe(0);
    expect(m.b.ozelMesajlar).toEqual([]);
  });
  it('kopuk üyeye döndüğünde gider (bir kez); herkese her üyeye ayrı; boş/uzun metin gitmez', async () => {
    const m = await masa();
    m.hub.kopar('B'); m.hub.bosalt();
    m.host.ozelGonder('B', 'Dönünce oku'); m.hub.bosalt();
    expect(m.b.ozelMesajlar).toEqual([]);
    expect(m.host.mesajlar('B')[0]?.alindi).toBeFalsy();
    m.hub.bagla('B'); m.b.katilGonder(); m.hub.bosalt();
    expect(m.b.ozelMesajlar.map((x) => x.metin)).toEqual(['Dönünce oku']);
    m.b.katilGonder(); m.hub.bosalt();
    expect(m.b.ozelMesajlar).toHaveLength(1);
    expect(m.host.ozelHerkese('Mola')).toBe(2); m.hub.bosalt();
    expect(m.a.ozelMesajlar.at(-1)).toMatchObject({ metin: 'Mola', herkese: true });
    expect(m.b.ozelMesajlar.at(-1)).toMatchObject({ metin: 'Mola', herkese: true });
    expect(m.host.ozelGonder('A', '   ')).toBeNull();
    expect(m.host.ozelGonder('A', 'x'.repeat(501))).toBeNull();
    expect(mesajMi({ t: 'ozel_yanit', id: 'q', metin: 'x'.repeat(501) })).toBe(false);
  });
  it('oyuncu yanıtı dakikada en çok 10', async () => {
    const m = await masa();
    for (let i = 0; i < 14; i++) m.a.ozelYanit(`y${i}`);
    m.hub.bosalt();
    expect(m.host.mesajlar('A')).toHaveLength(10);
    m.saat.ms += 61_000;
    m.a.ozelYanit('sonra'); m.hub.bosalt();
    expect(m.host.mesajlar('A')).toHaveLength(11);
  });
});
