/**
 * Görev YOLDAS-DUDUK: odada düdük ve izin yalnız Game Master'dan (bellek hub'ı, iki cihaz): oyuncu kendi cihazından izinli yoldaşı çağırır,
 * bütün cihazlar aynı durumu görür; izinsiz çağrı ve oyuncunun izin komutu reddedilir; savaş sonu ve defter.
 */
import { describe, expect, it } from 'vitest';
import { yoldasGecisi } from '../../app/duduk';
import { applyBattleResult } from '../../app/partyStatus';
import { createMapBattle, planParticipants } from '../../app/setup';
import { dudukSonucu } from '../../app/yoldasSonuc';
import { applyEvents, combatantFromMonster, type BattleEvent, type BattleState, type Command } from '../../battle';
import { cagriSigar, savastakiYoldas } from '../../battle/duduk';
import { eskiYoldas } from '../../battle/fixtures/eskiYoldas';
import { getMonster } from '../../data';
import type { SavedCharacter } from '../../rules/builder';
import { dudukVer, izinHepsi, izinYaz, sikEkle, tasidigiDudukler } from '../../rules/duduk';
import { uyelikleriOf } from '../../rules/odaUyeligi';
import { distance } from '../../rules/hex';
import { demoCharacters } from '../../screens/fixtures';
import { partyAt, seeded } from '../../sim/balance';
import { dispatch, GM_CONTEXT, type Session } from '../../ui/session';
import { bellekHub } from '../adapters/memory';
import { OdaIstemci } from '../client';
import { OdaHost } from '../host';
import { ODA_PROTOKOL, type SurumBilgisi } from '../protocol';
import { karakterSavascisi } from './ozet';
import { uyelikBirlestir, uyelikNormal, type UyelikKaydi } from './uyelik';

const SURUM: SurumBilgisi = { protokol: ODA_PROTOKOL, uygulama: 'duduk-test', kuralSurumu: 215 };
const ODA = { ad: 'Masa', gmAdi: 'Usta', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] };
const TABAN = demoCharacters()[1] as SavedCharacter;
const CH = { ...TABAN, id: 'ada', sheet: partyAt(9, 'boss-hedef')[0]! } as SavedCharacter;
const C2 = { ...TABAN, id: 'can', sheet: partyAt(9, 'boss-hedef')[1]! } as SavedCharacter;

function kur(ilk: SavedCharacter = CH) {
  const hub = bellekHub();
  let tohum = 1;
  const host = async (uyelikler: readonly UyelikKaydi[] = []) => {
    const h = new OdaHost({ transport: hub.baglanti(), kod: '123456', hostId: `gm${tohum}`, surum: SURUM, rng: seeded(tohum++), oda: ODA, odaId: 'oda1', uyelikler, kopyaGecisi: yoldasGecisi, dudukSonucu,
      sonuc: (k, st, olaylar) => applyBattleResult([k], st, { olaylar })[0]?.status ?? null });
    await h.baslat();
    return h;
  };
  const cihaz = { karakter: ilk };
  const oyuncu = async (id: string) => {
    const c = new OdaIstemci({ transport: hub.baglanti(), kod: '123456', istemciId: id, ad: id, surum: SURUM, uyelikler: () => (id === 'p1' ? uyelikleriOf(cihaz.karakter).map((u) => u.no) : []) });
    if (id === 'p1') c.abone((o) => { if (o.tur === 'karakter_degisti') cihaz.karakter = o.kopya; });
    await c.baglan();
    hub.bosalt();
    return c;
  };
  return { hub, host, oyuncu, cihaz };
}
const kopya = (h: OdaHost, id = 'ada') => [...h.uyeler.values()].flatMap((u) => [...u.kopyalar.values()]).find((k) => k.id === id) as SavedCharacter;

describe('YOLDAS-DUDUK oda', () => {
  it('Game Master verir ve alır; oyuncunun eklediği düdük, izin ve muafiyet geçmez; sık listesi geçer', async () => {
    const { hub, host, oyuncu, cihaz } = kur(izinYaz(CH, { hepsi: true }));
    const h = await host(), c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    // Başka yerde verilmiş izin bu odada geçmez.
    expect(kopya(h).yoldasIzni).toBeUndefined();
    const v = kopya(h);
    expect(h.karakterDuzenle('ada', izinYaz({ ...v, sheet: dudukVer(v.sheet, 'silver-whistle') }, { canavarlar: ['wolf'] }))).toBe('tamam'); hub.bosalt();
    expect([tasidigiDudukler(cihaz.karakter.sheet), cihaz.karakter.yoldasIzni]).toEqual([['silver-whistle'], { canavarlar: ['wolf'] }]);
    const hile = { ...cihaz.karakter, sheet: dudukVer(cihaz.karakter.sheet, 'tarrasque-whistle'), yoldasIzni: izinHepsi(undefined, true), evreMuaf: ['tarrasque'] };
    c.karakterDegistir(sikEkle(hile, 'wolf', 'Boz')); hub.bosalt();
    for (const k of [kopya(h), cihaz.karakter]) expect([tasidigiDudukler(k.sheet), k.yoldasIzni, k.evreMuaf, k.sikYoldas]).toEqual([['silver-whistle'], { canavarlar: ['wolf'] }, undefined, [{ canavar: 'wolf', ad: 'Boz' }]]);
    h.karakterDuzenle('ada', izinYaz(kopya(h), undefined)); hub.bosalt();
    expect(cihaz.karakter.yoldasIzni).toBeUndefined();
  });

  it('defter: yeniden katılınca izin ve düdükler odadaki son hâliyle; eski defterdeki yoldaşlar izinli sayılır; atılınca silinir', async () => {
    const { hub, host, oyuncu, cihaz } = kur({ ...CH, sheet: dudukVer(CH.sheet, 'steel-whistle') });
    const h = await host(), c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    h.karakterDuzenle('ada', izinYaz(kopya(h), { hatlar: ['alpha'] })); hub.bosalt();
    expect(h.uyelikler()[0]!.duduk).toEqual({ yoldasIzni: { hatlar: ['alpha'] }, dudukler: ['steel-whistle'] });
    await c.ayril(); await h.kapat(); hub.bosalt();
    cihaz.karakter = izinYaz({ ...cihaz.karakter, sheet: dudukVer(cihaz.karakter.sheet, 'tarrasque-whistle') }, { hepsi: true });
    const h2 = await host(uyelikNormal(JSON.parse(JSON.stringify(h.uyelikler())))), c2 = await oyuncu('p1');
    c2.karakterGonder(cihaz.karakter); hub.bosalt();
    expect([kopya(h2).yoldasIzni, tasidigiDudukler(kopya(h2).sheet)]).toEqual([{ hatlar: ['alpha'] }, ['steel-whistle']]);
    h2.karakterDuzenle('ada', izinYaz(kopya(h2), undefined)); hub.bosalt();
    expect(uyelikBirlestir(h.uyelikler(), h2.uyelikler())[0]!.duduk).toEqual({ dudukler: ['steel-whistle'] });
    const { duduk: _d, ...r } = h.uyelikler()[0]!;
    expect(uyelikNormal([{ ...r, yoldaslar: [{ no: 'y1', canavar: 'wolf' }, { no: 'y2', canavar: 'gamlet' }] }])[0]!.duduk).toEqual({ yoldasIzni: { canavarlar: ['wolf', 'gamlet'] } });
    h2.at('p1');
    expect(h2.uyelikler()[0]).not.toHaveProperty('duduk');
  });

  it('eski sayfadan gelen kopyanın yoldaşı düdüğe çevrilir', async () => {
    const { hub, host, oyuncu, cihaz } = kur(eskiYoldas(CH, 'wolf', 'Boz'));
    const h = await host(), c = await oyuncu('p1');
    c.karakterGonder(cihaz.karakter); hub.bosalt();
    expect(kopya(h)).not.toHaveProperty('yoldaslar');
    expect([tasidigiDudukler(kopya(h).sheet), kopya(h).sikYoldas]).toEqual([['wooden-whistle'], [{ canavar: 'wolf', ad: 'Boz' }]]);
  });

  it('iki cihaz: izinli çağrı oyuncudan, bütün cihazlarda aynı; izinsiz çağrı ve oyuncunun izin komutu işlenen yerde reddedilir; savaş sonunda düşen sahibine yazılır', async () => {
    const { hub, host, oyuncu, cihaz } = kur({ ...CH, sheet: dudukVer(dudukVer(CH.sheet, 'silver-whistle'), 'ruby-whistle') });
    const h = await host(), a = await oyuncu('p1'), b = await oyuncu('p2');
    a.karakterGonder(cihaz.karakter); b.karakterGonder(C2); hub.bosalt();
    h.karakterDuzenle('ada', izinYaz(kopya(h), { canavarlar: ['polar-bear'] })); hub.bosalt();
    const plan = { party: [kopya(h), kopya(h, 'can')], enemies: [{ monster: getMonster('ogre'), count: 1 }], mapId: 'orman', variantId: 'gunduz', yoldasIzinGerek: true };
    let s: Session = dispatch(createMapBattle(planParticipants(plan), plan, seeded(2)), { type: 'start_battle' }, seeded(3));
    expect(karakterSavascisi(s.state, 'ada')?.id).toBe('pc1');
    // Ada'nın sırası gelene dek ilerlenir.
    for (let k = 0; k < 6 && s.state.order[s.state.turnIndex] !== 'pc1'; k++) s = dispatch(s, { type: 'end_turn', actorId: s.state.order[s.state.turnIndex]! }, seeded(4), GM_CONTEXT);
    h.yayinla(s.events); hub.bosalt();
    const redler: string[] = [];
    // Game Master ekranı: gelen komutu gönderenin bağlamıyla işler ve yayar (`MapBattle` `yurutucu`).
    h.yurutucu = (k) => { const n = dispatch(s, k.cmd, seeded(5), k.ctx); if (n.error) { redler.push(n.error); return; } s = n; h.yayinla(s.events); };
    const gonder = (c: OdaIstemci, cmd: Command) => { c.komutGonder(cmd); hub.bosalt(); };
    const cagri = (st: BattleState, duduk: string, canavar: string): Command => ({ type: 'call_companion', actorId: 'pc1', duduk, canavar, targetHex: cagriSigar(st, st.combatants.pc1!, canavar)!.yerler[0]! });
    const once = s.events.length;
    gonder(a, cagri(a.durum!, 'silver-whistle', 'brown-bear'));
    gonder(a, cagri(a.durum!, 'ruby-whistle', 'omeglet'));
    expect(redler).toEqual(['Game Master bu yaratığı vermedi.', 'Game Master bu yaratığı vermedi.']);
    gonder(a, { type: 'companion_permission', targetId: 'pc1', izin: { hepsi: true } });
    gonder(b, cagri(b.durum!, 'silver-whistle', 'polar-bear'));
    expect(s.events).toHaveLength(once);
    // Game Master savaşta bir izin daha verir; oyuncu onu kendi cihazından çağırır.
    s = dispatch(s, { type: 'companion_permission', targetId: 'pc1', izin: { canavarlar: ['polar-bear'], hatlar: ['omega'] } }, seeded(6), GM_CONTEXT);
    h.yayinla(s.events); hub.bosalt();
    gonder(a, cagri(a.durum!, 'ruby-whistle', 'omeglet'));
    const y = savastakiYoldas(s.state, 'pc1')!;
    expect(y).toMatchObject({ monsterId: 'omeglet', ownerId: 'ada' });
    for (const st of [a.durum!, b.durum!]) { expect(st.combatants[y.id]).toEqual(y); expect(st.order).toEqual(s.state.order); }
    // Yoldaşı yalnız sahibinin oyuncusu yönetir.
    const n = s.events.length;
    gonder(b, { type: 'end_turn', actorId: y.id });
    expect(s.events).toHaveLength(n);
    h.yayinla([...s.events, { type: 'hp_adjusted', targetId: y.id, hpAfter: 0, life: 'dying' }, { type: 'battle_finished', winner: 'party' }]); hub.bosalt();
    for (const k of [kopya(h), cihaz.karakter]) expect([k.dudukDurum, k.yoldasIzni]).toEqual([{ 'ruby-whistle': { canavar: 'omeglet', dustu: true } }, { canavarlar: ['polar-bear'], hatlar: ['omega'] }]);
    expect(kopya(h, 'can')).not.toHaveProperty('dudukDurum');
  });

  // Görev BINEK-DENIZ-HAVA: oyuncu kendi cihazından biner, uçurur ve bineğin bonus eylemini kullanır; bütün cihazlar aynı durumu görür.
  it('odada binme: komutlar oyuncunun cihazından, öteki oyuncu bineği yönetemez', async () => {
    const { hub, host, oyuncu, cihaz } = kur();
    const h = await host(), a = await oyuncu('p1'), b = await oyuncu('p2');
    a.karakterGonder(cihaz.karakter); b.karakterGonder(C2); hub.bosalt();
    const plan = { party: [kopya(h), kopya(h, 'can')], enemies: [{ monster: getMonster('ogre'), count: 1 }], mapId: 'orman', variantId: 'gunduz' };
    let s: Session = dispatch(createMapBattle(planParticipants(plan), plan, seeded(2)), { type: 'start_battle' }, seeded(3));
    for (let k = 0; k < 6 && s.state.order[s.state.turnIndex] !== 'pc1'; k++) s = dispatch(s, { type: 'end_turn', actorId: s.state.order[s.state.turnIndex]! }, seeded(4), GM_CONTEXT);
    // Oyuncunun yanına bir Ak Kartal (partinin bineği).
    const pc = s.state.combatants.pc1!, yer = cagriSigar(s.state, pc, 'white-eagle')!.yerler.find((q) => distance(q, pc.pos!) === 1)!;
    const kartal = { ...combatantFromMonster(getMonster('white-eagle'), { id: 'kartal' }), side: 'party' as const, ownerId: pc.ownerId!, pos: yer };
    const yeni = { type: 'summoned', combatant: kartal, index: s.state.turnIndex + 1, by: 'pc1', spell: 'x' } as unknown as BattleEvent;
    s = { ...s, state: applyEvents(s.state, [yeni]), events: [...s.events, yeni] };
    h.yayinla(s.events); hub.bosalt();
    const redler: string[] = [];
    h.yurutucu = (k) => { const n = dispatch(s, k.cmd, seeded(5), k.ctx); if (n.error) { redler.push(n.error); return; } s = n; h.yayinla(s.events); };
    const gonder = (c: OdaIstemci, cmd: Command) => { c.komutGonder(cmd); hub.bosalt(); };
    gonder(a, { type: 'mount', actorId: 'pc1', mountId: 'kartal' });
    expect(redler).toEqual([]);
    gonder(a, { type: 'vertical_move', actorId: 'pc1', toFt: 10 });
    expect(redler).toEqual([]);
    for (const st of [s.state, a.durum!, b.durum!]) {
      expect(st.combatants.pc1).toMatchObject({ riding: 'kartal', altitudeFt: 10 });
      expect(st.combatants.kartal).toMatchObject({ controlledBy: 'pc1', altitudeFt: 10 });
    }
    const n = s.events.length;
    gonder(b, { type: 'dash', actorId: 'kartal' });
    expect(s.events).toHaveLength(n);
    gonder(a, { type: 'dash', actorId: 'kartal' });
    expect(s.events.length).toBeGreaterThan(n);
  });
});
