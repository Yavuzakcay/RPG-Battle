/**
 * Görev AKIN: koşunun uygulama tarafı. Savaş kopyalarla kurulur ve sonucu yalnız koşuya yazılır; ödül havuzu yalnız çalışan ve
 * partinin kullanabildiği eşyalar; kayıt ve sürdürme; en iyi derece; boss zarı; koşu sonu eşyası (odaya üye karaktere yazılmaz).
 */
import { esyaKazan, esyasiVar } from '../rules/kusanma';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { currentActorId, type BattleState } from '../battle';
import { items } from '../data';
import { AKIN_HARITALAR } from '../journey/akin';
import type { JourneyState } from '../journey/types';
import { setVarsayilanIzgara } from '../map/maps';
import { itemTone } from '../rules/itemWorks';
import { isStone } from '../rules/sockets';
import { seededRng } from '../rules/dice';
import type { SavedCharacter } from '../rules/builder';
import { fullStatus } from '../rules/characterRest';
import { demoCharacters } from '../screens/fixtures';
import { partyAt } from '../sim/balance';
import { SAVE_KEY } from './saveKey';
import { akinBaslat, akinOturumu, akinSonucu } from './akinBattle';
import { hazirParti, HAZIR_SEVIYELER } from './akinHazir';
import { AKIN_DERECE_KEY, akinDereceleri, dereceAnahtari, dereceYaz, tabloDereceAnahtari } from './akinDerece';
import { AKIN_KEY, AKIN_SAVAS_KEY, akinOzeti } from './akinKayit';
import { akinKomut, ekOdulEsyalari, esyaAdaylari, esyaHakki, esyaVer, kapaliZarlar, kazanilanEsyalar, savasSonu } from './akinKosu';
import { akinEkOdulleri, akinOdulleri, alabilenler, esyaUygun, odulHavuzu, tekKullanimlik } from './akinOdul';
import { clearAkin, loadAkin, loadAkinSavas, saveAkin, saveAkinSavas, type AkinKayit } from './akinSave';
import { isUnlocked, loadDiceStore } from './diceUnlock';
import { characterIssues } from '../rules/builder';

let m = new Map<string, string>();
beforeEach(() => { m = new Map(); vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }); });
afterEach(() => { vi.unstubAllGlobals(); setVarsayilanIzgara(1); });

const KADRO: SavedCharacter[] = partyAt(5, 'a2-klasik').map((sheet, i) => ({ ...(demoCharacters()[0] as SavedCharacter), id: `kar${i + 1}`, sheet }));
const rng = () => seededRng(5);
const basla = (chars = KADRO, uzunluk: 5 | 7 = 5, biyom?: string): AkinKayit => { const r = akinKomut(null, akinBaslat(chars, biyom ? { tur: 'tablo', biyom, bant: 2, zorluk: 'normal' } : { tur: 'karisik', zorluk: 'normal', uzunluk }, 42), rng()); if (!r.ok) throw new Error(r.error); return r.kayit; };
/** Savaşın bitmiş hâli: kazanan taraf ve elle değiştirilen savaşçılar. */
const bitir = (j: JourneyState, winner: 'party' | 'enemies' = 'party', degis: (s: BattleState) => void = () => {}): BattleState => {
  const s = structuredClone(akinOturumu(j)!.state);
  for (const c of Object.values(s.combatants)) if (c.side !== winner && !c.civilian) { c.hp = 0; c.life = 'dead'; }
  degis(s);
  return { ...s, status: 'finished', winner };
};
const pc = (s: BattleState, ad: string) => Object.values(s.combatants).find((c) => c.name === ad)!;

describe('durağın savaşı', () => {
  it('Game Master kurulumu olmadan başlar: kopya parti ve düşmanlar yerleşik, sıra kurulu, kapalı mekanik kapalı', () => {
    const k = basla();
    const s = akinOturumu(k.state)!.state;
    expect(s.status).toBe('active');
    expect(s.map!.id).toBe(k.state.route.stops[0]!.harita!.mapId);
    const parti = Object.values(s.combatants).filter((c) => c.side === 'party' && !c.summon);
    expect(parti.map((c) => c.ownerId).sort()).toEqual(KADRO.map((c) => `akin:${c.id}`));
    expect(Object.values(s.combatants).every((c) => !!c.pos)).toBe(true);
    expect(s.goals ?? null).toBeNull();
  });
  it('her havuz haritasında 6 kişilik parti ve 6 düşman yerleşip başlar', () => {
    const alti = [...KADRO, ...KADRO.slice(0, 2).map((c, i) => ({ ...c, id: `ek${i}` }))];
    const k = basla(alti);
    for (const h of AKIN_HARITALAR) for (const variantId of h.varyantlar) {
      const stops = k.state.route.stops.map((s, i) => (i ? s : { ...s, harita: { mapId: h.mapId, variantId }, enemies: { goblin: 0, wolf: 6 } }));
      const o = akinOturumu({ ...k.state, route: { ...k.state.route, stops } });
      expect(o?.error ?? null, h.mapId).toBeNull();
      expect(o?.state.status, h.mapId).toBe('active');
      const l = Object.values(o!.state.combatants);
      expect(l.length, h.mapId).toBeGreaterThanOrEqual(12);
      expect(l.every((c) => !!c.pos), h.mapId).toBe(true);
    }
  });
  it('iri gövdeler haritaya yerleşemezse savaş kurulumda kalmaz: başka haritada kurulur, güzergâh o haritayı yazar', () => {
    // Testler v1 ızgarada; oyunun haritaları v2 (3 ft, iri gövde 7–37 altıgen).
    setVarsayilanIzgara(2);
    const j = basla().state;
    // Purple Worm Kanyon Nehri'nde, beş T-Rex Patika'da otomatik yerleşemiyordu (koşu orada tıkanıyordu); başlamış koşuda da kurtarılır.
    for (const [mapId, variantId, enemies] of [['col-kanyon-nehri', 'gunduz', { 'purple-worm': 1 }], ['orman', 'orman', { treant: 1, 'tyrannosaurus-rex': 5 }]] as const) {
      const stops = j.route.stops.map((s, i) => (i ? s : { ...s, harita: { mapId, variantId }, enemies }));
      const s = akinOturumu({ ...j, route: { ...j.route, stops } })!.state;
      expect(s.status, mapId).toBe('active');
      expect(s.map!.id).not.toBe(mapId);
      expect(Object.values(s.combatants).every((c) => !!c.pos)).toBe(true);
      expect(Object.values(s.combatants).filter((c) => c.side === 'enemies').length).toBe(Object.values(enemies).reduce((a, b) => a + b, 0));
    }
    const ust = partyAt(17, 'boss-hedef').map((sheet, i) => ({ ...KADRO[0]!, id: `u${i}`, sheet }));
    for (const seed of [9, 27, 35]) {
      const r = akinKomut(null, akinBaslat(ust, { tur: 'karisik', zorluk: 'zor', uzunluk: 5 }, seed), rng()); if (!r.ok) throw new Error(r.error);
      const k = r.kayit.state;
      expect(new Set(k.route.stops.map((x) => x.harita!.mapId)).size).toBe(5);
      k.route.stops.forEach((x, stop) => { const o = akinOturumu({ ...k, stop })!.state; expect([o.status, o.map!.id], `#${seed}/${stop + 1}`).toEqual(['active', x.harita!.mapId]); });
    }
  });
  it('sonuç koşuya: can, büyü hakkı ve ölüm taşınır, biten iksir kopyadan düşer; asıl karakter değişmez', () => {
    const chars = structuredClone(KADRO);
    chars[0]!.sheet.itemNames = [...chars[0]!.sheet.itemNames, 'Potion of Greater Healing'];
    const once = JSON.stringify(chars);
    let k = basla(chars);
    const [a, b, c] = k.state.party;
    k = savasSonu({ ...k, ek: { savas: 0 } }, bitir(k.state, 'party', (s) => {
      pc(s, a!.name).hp = 9;
      const id = items.find((i) => i.name === 'Potion of Greater Healing')!.id;
      expect(pc(s, a!.name).consumables?.[id]).toBe(1);
      pc(s, a!.name).consumables = { ...pc(s, a!.name).consumables, [id]: 0 };
      Object.assign(pc(s, b!.name), { hp: 0, life: 'dead' });
    }), rng());
    expect(k.state.party[0]!.status.hp).toBe(9);
    expect(k.state.party[0]!.sheet.itemNames).not.toContain('Potion of Greater Healing');
    expect(k.state.party[1]!.status.dead).toBe(true);
    expect(k.state.party[2]!.status.hp).toBe(fullStatus(c!.sheet).hp);
    expect(k.state.kosu!.oduller!.map((p) => p.tur)).toEqual(['esya', 'diriltme', 'kisa']);
    expect(JSON.stringify(chars)).toBe(once);
    // Ölü sonraki savaşa girmez.
    const s1 = akinKomut(k, { type: 'pick_prize', index: 2 }, rng()); if (!s1.ok) throw new Error(s1.error);
    const s2 = akinKomut(s1.kayit, { type: 'advance' }, rng()); if (!s2.ok) throw new Error(s2.error);
    const l = Object.values(akinOturumu(s2.kayit.state)!.state.combatants).filter((x) => x.side === 'party' && !x.summon);
    expect(l.map((x) => x.ownerId)).not.toContain(b!.id);
    expect(l.find((x) => x.ownerId === a!.id)!.hp).toBe(9);
  });
  it('aynı savaş iki kez işlenmez; bitmemiş savaş işlenmez', () => {
    const k = basla();
    const son = bitir(k.state);
    const bir = savasSonu(k, son, rng());
    expect(savasSonu(bir, son, rng())).toBe(bir);
    expect(savasSonu(k, akinOturumu(k.state)!.state, rng())).toBe(k);
  });
});

describe('ödüller', () => {
  it('havuzda "Kısmen çalışır" ve savaş dışı eşya, mühür taşı, sarf eşyası yok', () => {
    const h = odulHavuzu();
    expect(h.length).toBeGreaterThan(200);
    for (const it of h) { expect(itemTone(it), it.name).toBe('ok'); expect(isStone(it.id), it.name).toBe(false); expect(tekKullanimlik(it), it.name).toBe(false); }
    expect(items.some((it) => itemTone(it) === 'part')).toBe(true);
  });
  it('üç teklif: eşya, iksir, ek kısa dinlenme; partide ölü varsa biri Diriltme; tohumla aynı; eşyayı alabilen üye var', () => {
    for (const lv of [1, 5, 9, 17]) {
      const chars = (lv === 5 || lv === 9 ? partyAt(lv, 'a2-klasik') : hazirParti(lv).map((c) => c.sheet)).map((sheet, i) => ({ ...KADRO[0]!, id: `k${i}`, sheet }));
      const j = basla(chars).state;
      for (let seed = 1; seed <= 12; seed++) {
        const s = { ...j, seed };
        const l = akinOdulleri(s, s.party);
        expect(l).toEqual(akinOdulleri(s, s.party));
        expect(l.map((p) => p.tur)).toEqual(['esya', 'iksir', 'kisa']);
        const p = l[0]!;
        const it = p.tur === 'esya' ? items.find((x) => x.id === p.id)! : undefined;
        expect(alabilenler(s.party, it!).length).toBeGreaterThan(0);
        expect(odulHavuzu()).toContain(it);
        const olu = s.party.map((m2, i) => (i ? m2 : { ...m2, status: { ...m2.status, dead: true } }));
        expect(akinOdulleri(s, olu).map((x) => x.tur)).toEqual(['esya', 'diriltme', 'kisa']);
      }
    }
  });
  it('yenilen canavarın eşyası önce teklif edilir; seviye sınırı, havuz ve kullanabilme aynı; eşyasız canavarda teklif değişmez', () => {
    const j = basla().state; // 5. seviye: olağandışı ve nadir
    const uygun = (id: string) => { const it = items.find((x) => x.id === id)!; return odulHavuzu().includes(it) && alabilenler(j.party, it).length > 0; };
    const oni = ['kanabo', 'samurai-armor', 'horned-helm', 'frost-giants-axe'].filter(uygun);
    expect(oni.length).toBeGreaterThan(0);
    for (let seed = 1; seed <= 4; seed++) {
      const s = { ...j, seed };
      const l = akinOdulleri(s, s.party, true, ['oni', 'frost-giant']);
      expect(oni).toContain((l[0] as { id: string }).id);
      expect(akinOdulleri(s, s.party, true, ['oni', 'frost-giant'])).toEqual(l);
      // Çok nadir ve efsanevi eşya bu seviyede önerilmez; eşyası olmayan canavar bir şey değiştirmez.
      expect(akinOdulleri(s, s.party, true, ['mummy-lord', 'lich', 'wolf'])).toEqual(akinOdulleri(s, s.party, true));
      // Alınmış eşya yeniden önerilmez.
      expect(oni).not.toContain((akinOdulleri({ ...s, items: oni }, s.party, false, ['oni', 'frost-giant'])[0] as { id: string }).id);
    }
  });
  it('savaş sonucu yenilen düşmanın eşyasını teklife geçirir', () => {
    const j = basla().state;
    const stops = j.route.stops.map((s, i) => (i ? s : { ...s, enemies: { oni: 1 } }));
    const s = { ...j, route: { ...j.route, stops } };
    const son = bitir(s);
    const c = akinSonucu(s, son) as { oduller?: Array<{ id?: string }> };
    expect(c.oduller).toEqual(akinOdulleri(s, s.party, false, ['oni']));
  });
  it('sahip olunan, sınıfı tutmayan ve uyum hakkı dolu olana eşya verilmez', () => {
    const [bor] = KADRO;
    const it = items.find((i) => i.name === 'Ring of Protection')!;
    expect(esyaUygun({ ...bor!.sheet, itemNames: [] }, it)).toBe(true);
    expect(esyaUygun({ ...bor!.sheet, itemNames: [it.name] }, it)).toBe(false);
    expect(esyaUygun({ ...bor!.sheet, itemNames: ['Cloak of Protection', 'Ring of Evasion', 'Ring of Regeneration'] }, it)).toBe(false);
    const asa = items.find((i) => i.aile && i.uyumSinif && !(Array.isArray(i.uyumSinif) ? i.uyumSinif : [i.uyumSinif]).includes('fighter'))!;
    expect(esyaUygun({ ...bor!.sheet, itemNames: [] }, asa)).toBe(false);
  });
});

describe('kayıt, derece ve koşu sonu', () => {
  it('koşu ve savaşı kendi anahtarlarında; sıradan savaş kaydına dokunmaz; ana menü özeti', () => {
    m.set(SAVE_KEY, 'sıradan savaş');
    const k = { ...basla(), ek: { savas: 0 } };
    expect(akinOzeti()).toBeNull();
    saveAkin(k);
    const s = akinOturumu(k.state)!;
    saveAkinSavas(s);
    expect(loadAkin()).toEqual(k);
    expect(loadAkinSavas()!.state).toEqual(s.state);
    expect(akinOzeti()).toEqual({ durak: 1, uzunluk: 5, zorluk: 'normal', bitti: false });
    expect(m.get(SAVE_KEY)).toBe('sıradan savaş');
    clearAkin();
    expect([...m.keys()]).toEqual([SAVE_KEY]);
    m.set(AKIN_KEY, '{bozuk');
    expect(loadAkin()).toBe('bozuk');
    m.set(AKIN_SAVAS_KEY, '{bozuk');
    expect(loadAkinSavas()).toBeNull();
  });
  it('en iyi derece zorluk ve uzunluk başına; yalnız iyileşince yazılır', () => {
    expect(dereceYaz('zor:5', 2)).toBe(true);
    expect(dereceYaz('zor:5', 1)).toBe(false);
    expect(dereceYaz('zor:7', 1)).toBe(true);
    expect(akinDereceleri()).toEqual({ 'zor:5': 2, 'zor:7': 1 });
  });
  it('dereceler tablo akını başına; eski biyom ve Karışık dereceleri durur; koşu biyomu, bandı ve zorluğuyla açılır', () => {
    m.set(AKIN_DERECE_KEY, '{"normal:5":4,"zor:5:orman":3}');
    const k = basla(KADRO, 5, 'orman');
    expect(k.state.route.kosu).toMatchObject({ biyom: 'orman', bant: 2, zorluk: 'normal' });
    expect(basla().state.route.kosu).not.toHaveProperty('biyom');
    saveAkin(k);
    expect(loadAkin()).toEqual({ ...k, ek: {} });
    const son = tamamla(KADRO, {}, 5, 2, 'orman');
    expect([son.state.result, son.ek.rekor]).toEqual(['lost', true]);
    expect(akinDereceleri()).toEqual({ 'normal:5': 4, 'zor:5:orman': 3, [tabloDereceAnahtari('orman', 2, 'normal')]: 2 });
    expect(akinDereceleri()[dereceAnahtari('zor', 5, 'orman')]).toBe(3);
  });
  it('tablodan önceki biyom koşusu (gerçek eski dosya, Yerleşimler, 7 savaş): koşu ve yarım savaşı açılır, kendi güzergâhıyla biter, derecesi eski anahtara', () => {
    const eski = JSON.parse(gunzipSync(readFileSync(new URL('../../tests/fixtures/akin-biyomlu.json.gz', import.meta.url))).toString('utf8')) as Record<string, string>;
    for (const [k, v] of Object.entries(eski)) m.set(k, v);
    setVarsayilanIzgara(2);
    expect(akinOzeti()).toEqual({ durak: 2, uzunluk: 7, zorluk: 'normal', bitti: false });
    let k = loadAkin() as AkinKayit;
    expect(k.state.route.kosu).toEqual({ kisa: 2, uzun: 1, biyom: 'yerlesim' });
    const s = loadAkinSavas()!.state;
    expect([s.status, s.map!.id]).toEqual(['active', k.state.route.stops[1]!.harita!.mapId]);
    k = savasSonu(k, { ...s, status: 'finished', winner: 'party' }, rng());
    k = surdur(k);
    expect(k.state.result).toBe('won');
    expect(ekOdulEsyalari(k.state)).toHaveLength(3);
    expect(akinDereceleri()).toEqual({ 'normal:7:yerlesim': 7, 'zor:5:orman': 4, 'kolay:7:yerlesim': 7, 'zor:7': 2 });
  });
  it('biyomlardan önceki koşu kaydı (gerçek eski dosya): koşu ve yarım savaşı açılır, sonuna dek sürer, derecesi Karışık\'a', () => {
    const eski = JSON.parse(gunzipSync(readFileSync(new URL('../../tests/fixtures/akin-biyomsuz.json.gz', import.meta.url))).toString('utf8')) as Record<string, string>;
    for (const [k, v] of Object.entries(eski)) m.set(k, v);
    setVarsayilanIzgara(2);
    expect(akinOzeti()).toEqual({ durak: 2, uzunluk: 5, zorluk: 'normal', bitti: false });
    let k = loadAkin() as AkinKayit;
    expect(k.state.route.kosu!.biyom).toBeUndefined();
    const s = loadAkinSavas()!.state;
    expect([s.status, s.map!.id, k.ek.savas]).toEqual(['active', k.state.route.stops[1]!.harita!.mapId, 1]);
    expect(currentActorId(s)).toBeTruthy();
    k = savasSonu(k, { ...s, status: 'finished', winner: 'party' }, rng());
    k = surdur(k);
    expect(k.state.result).toBe('won');
    expect(akinDereceleri()).toEqual({ 'normal:5': 5, 'zor:7': 2 });
  });
  /** Koşuyu sonuna dek oynar: her zaferde eşya ödülü; `zafer`: bu kadar savaştan sonra yenilir. */
  const tamamla = (chars = KADRO, ek = {}, uzunluk: 5 | 7 = 5, zafer = 99, biyom?: string) => surdur({ ...basla(chars, uzunluk, biyom), ek }, zafer);
  function surdur(k: AkinKayit, zafer = 99): AkinKayit {
    while (!k.state.result) {
      if (!k.state.stopDone) k = savasSonu({ ...k, ek: { ...k.ek, savas: k.state.stop } }, bitir(k.state, k.state.stop < zafer ? 'party' : 'enemies'), rng());
      const p = k.state.kosu?.oduller?.[0];
      if (!p) break;
      const it = p.tur === 'esya' ? items.find((x) => x.id === p.id)! : undefined;
      for (const c of [{ type: 'pick_prize', index: 0, memberId: it ? alabilenler(k.state.party, it)[0]!.id : k.state.party[0]!.id } as const, { type: 'advance' } as const]) { const r = akinKomut(k, c, rng()); if (!r.ok) throw new Error(r.error); k = r.kayit; }
    }
    return k;
  }
  it('boss yenilince kapalı bir zar teması açılır, derece yazılır', () => {
    const kapali = kapaliZarlar();
    const k = tamamla();
    expect(k.state.result).toBe('won');
    expect(kapali).toContain(k.ek.zar);
    expect(isUnlocked(loadDiceStore(), k.ek.zar!)).toBe(true);
    expect(k.ek.rekor).toBe(true);
    expect(k.ek.savas).toBeUndefined();
    expect(akinDereceleri()).toEqual({ 'normal:5': 5 });
  });
  it('koşu bitince bir eşya asıl karaktere; ikinci eşya, hazır parti ve süren koşu olmaz; başka hiçbir şey değişmez', () => {
    const k = tamamla();
    const it = kazanilanEsyalar(k.state)[0]!;
    const aday = esyaAdaylari(k.state, KADRO, it)[0]!;
    const r = esyaVer(k, KADRO, it.id, aday.id)!;
    const yeni = r.characters.find((c) => c.id === aday.id)!;
    expect(yeni).toEqual({ ...aday, sheet: esyaKazan(aday.sheet, it.name) });
    expect(esyasiVar(yeni.sheet, it.name)).toBe(true);
    expect(r.characters.filter((c) => c.id !== aday.id)).toEqual(KADRO.filter((c) => c.id !== aday.id));
    expect(esyaVer(r.kayit, r.characters, kazanilanEsyalar(k.state)[1]?.id ?? it.id, aday.id)).toBeNull();
    expect(esyaVer({ ...k, ek: { hazir: true } }, KADRO, it.id, aday.id)).toBeNull();
    expect(esyaVer({ ...k, state: { ...k.state, result: null } }, KADRO, it.id, aday.id)).toBeNull();
    expect(esyaVer(k, KADRO, 'vorpal-sword-yok', aday.id)).toBeNull();
  });
  it('odaya üye karaktere eşya yazılmaz', () => {
    const k = tamamla();
    const uyeler = KADRO.map((c) => ({ ...c, uyelikler: [{ oda: 'o1', no: 'a'.repeat(32), ad: 'Masa' }] }));
    for (const it of kazanilanEsyalar(k.state)) {
      expect(esyaAdaylari(k.state, uyeler, it)).toEqual([]);
      for (const c of uyeler) expect(esyaVer(k, uyeler, it.id, c.id)).toBeNull();
    }
  });
  it('yenilgide eşya yalnız en az 3 savaş kazanıldıysa', () => {
    for (const [zafer, hak] of [[1, false], [2, false], [3, true], [4, true]] as const) {
      const k = tamamla(KADRO, {}, 5, zafer);
      expect([k.state.result, k.state.stop]).toEqual(['lost', zafer]);
      expect(esyaHakki(k.state)).toBe(hak);
      const it = kazanilanEsyalar(k.state)[0]!;
      const r = esyaVer(k, KADRO, it.id, esyaAdaylari(k.state, KADRO, it)[0]!.id);
      expect(r !== null, `${zafer} zafer`).toBe(hak);
      expect(ekOdulEsyalari(k.state)).toEqual([]);
    }
    expect(esyaHakki(basla().state)).toBe(false);
  });
  it('TAS-VE-DORT-YER: 17. seviyeden başlayarak tekliflerden biri 7. evre aile eşyası, partiden biri kullanabilir; altında ve dükkânda yok', () => {
    const j = tamamla(KADRO, {}, 7).state, son = (level: number, seed: number) => akinEkOdulleri({ ...j, level, seed }).map((id) => items.find((i) => i.id === id)!).filter((i) => i.evre === 7);
    const gelen = Array.from({ length: 12 }, (_, seed) => son(17, seed));
    for (const l of gelen) { expect(l).toHaveLength(1); expect([!!l[0]!.yer, l[0]!.katalog!.fiyatGp, alabilenler(j.party, l[0]!).length > 0]).toEqual([true, null, true]); }
    expect(new Set(gelen.map((l) => l[0]!.id)).size).toBeGreaterThan(3);
    for (const L of [5, 16]) expect(son(L, 1)).toEqual([]);
    expect(odulHavuzu().filter((i) => i.evre === 7)).toEqual([]);
  });
  it('7 savaşı bitiren üç yeni eşyadan birini daha seçer: teklif sabit, kazanılanlardan ayrı, her seçim bir kez; 5 savaşta yok', () => {
    expect(ekOdulEsyalari(tamamla().state)).toEqual([]);
    expect(ekOdulEsyalari(tamamla(KADRO, {}, 7, 6).state)).toEqual([]);
    const k = tamamla(KADRO, {}, 7);
    expect(k.state.result).toBe('won');
    const ek = ekOdulEsyalari(k.state);
    const kazanilanlar = kazanilanEsyalar(k.state);
    expect(ek.map((x) => x.id)).toEqual(ekOdulEsyalari(structuredClone(k.state)).map((x) => x.id));
    expect(new Set(ek.map((x) => x.id)).size).toBe(3);
    for (const it of ek) { expect(odulHavuzu()).toContain(it); expect(kazanilanlar).not.toContain(it); expect(esyaAdaylari(k.state, KADRO, it).length, it.name).toBeGreaterThan(0); }
    const a = esyaVer(k, KADRO, ek[0]!.id, esyaAdaylari(k.state, KADRO, ek[0]!)[0]!.id)!;
    // Eşya yazılınca teklif değişmez; ikinci ek seçim yok, koşuda kazanılanlardan biri hâlâ seçilir.
    expect(ekOdulEsyalari(a.kayit.state)).toEqual(ek);
    const alir = (l: SavedCharacter[], it: (typeof ek)[number]) => esyaAdaylari(k.state, l, it)[0]?.id ?? '';
    expect(esyaVer(a.kayit, a.characters, ek[1]!.id, alir(a.characters, ek[1]!))).toBeNull();
    const it = kazanilanlar.find((x) => alir(a.characters, x))!;
    const b = esyaVer(a.kayit, a.characters, it.id, alir(a.characters, it))!;
    expect([b.kayit.ek.ekVerildi?.esya, b.kayit.ek.verildi?.esya]).toEqual([ek[0]!.id, it.id]);
    // Büyülü zırh ya da silah çantaya geçebilir; hiçbir eşya kaybolmaz.
    const buyulu = (l: SavedCharacter[]) => l.flatMap((c) => [...c.sheet.itemNames, ...(c.sheet.canta ?? [])]).filter((n) => items.some((x) => x.name === n)).length;
    expect(buyulu(b.characters)).toBe(buyulu(KADRO) + 2);
    expect(esyaVer({ ...k, ek: { hazir: true } }, KADRO, ek[0]!.id, alir(KADRO, ek[0]!))).toBeNull();
  });
  it('yenilgi: kazanılan savaş sayısı ve eşyalar kalır, zar açılmaz', () => {
    let k = basla();
    k = savasSonu(k, bitir(k.state), rng());
    const p = k.state.kosu!.oduller![0]!;
    const it = items.find((x) => p.tur === 'esya' && x.id === p.id)!;
    for (const c of [{ type: 'pick_prize', index: 0, memberId: alabilenler(k.state.party, it)[0]!.id } as const, { type: 'advance' } as const]) { const r = akinKomut(k, c, rng()); if (!r.ok) throw new Error(r.error); k = r.kayit; }
    k = savasSonu(k, bitir(k.state, 'enemies'), rng());
    expect(k.state.result).toBe('lost');
    expect(k.ek.zar).toBeUndefined();
    expect(akinDereceleri()).toEqual({ 'normal:5': 1 });
    expect(kazanilanEsyalar(k.state).map((x) => x.id)).toEqual([it.id]);
  });
});

describe('hazır parti', () => {
  it('her seviyede dört ayrı sınıf, adları farklı, eksiksiz ve savaşa hazır', () => {
    for (const lv of HAZIR_SEVIYELER) {
      const p = hazirParti(lv);
      expect(new Set(p.map((c) => c.sheet.classId)).size).toBe(4);
      expect(new Set(p.map((c) => c.sheet.name)).size).toBe(4);
      for (const c of p) { expect(c.sheet.level).toBe(lv); expect(characterIssues(c).map((x) => x.text), `${lv} ${c.sheet.classId}`).toEqual([]); }
      expect(akinOturumu(basla(p).state)!.state.status).toBe('active');
    }
  });
});
