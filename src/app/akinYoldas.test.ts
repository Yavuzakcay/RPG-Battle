/**
 * Görev AKIN-YOLDAS: karakterin yoldaşı Akın'da. Dinlenmiş kopyayla girer, canı ve hakları durakta kalır, dinlenme ve Diriltme ona da
 * işler, ölçeğe ve dereceye girmez, partiyi ayakta tutmaz; asıl kayıttaki yoldaş değişmez. Yoldaşsız koşu ve eski kayıt aynı.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { BattleState } from '../battle';
import { winnerOf } from '../battle/common';
import { replayJourney } from '../journey/engine';
import type { JourneyCommand, JourneyState } from '../journey/types';
import { setVarsayilanIzgara } from '../map/maps';
import type { SavedCharacter } from '../rules/builder';
import { seededRng } from '../rules/dice';
import { yoldasDurumYaz, yoldasEkle, yoldasSec } from '../rules/yoldas';
import { demoCharacters } from '../screens/fixtures';
import { partyAt } from '../sim/balance';
import { akinBaslat, akinOturumu, akinSonucu, type KosuSecimi } from './akinBattle';
import { akinDereceleri } from './akinDerece';
import { akinKomut, esyaHakki, gucluYoldasli, savasSonu } from './akinKosu';
import { loadAkin, saveAkin, type AkinKayit } from './akinSave';
import { yoldasAdaylari, yoldasCanavari } from './yoldas';

beforeEach(() => { const m = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }); setVarsayilanIzgara(2); });
afterEach(() => { vi.unstubAllGlobals(); setVarsayilanIzgara(1); });

const KADRO: SavedCharacter[] = partyAt(5, 'a2-klasik').map((sheet, i) => ({ ...(demoCharacters()[0] as SavedCharacter), id: `kar${i + 1}`, sheet }));
const ile = (canavar: string, ad = 'Boz', i = 0) => KADRO.map((c, k) => (k === i ? yoldasEkle(c, canavar, ad) : c));
const TABLO: KosuSecimi = { tur: 'tablo', biyom: 'col', bant: 2, zorluk: 'normal' };
const KARISIK: KosuSecimi = { tur: 'karisik', zorluk: 'normal', uzunluk: 5 };
const komut = (k: AkinKayit | null, c: JourneyCommand): AkinKayit => { const r = akinKomut(k, c, seededRng(5)); if (!r.ok) throw new Error(r.error); return r.kayit; };
const basla = (chars: SavedCharacter[], secim: KosuSecimi = TABLO) => komut(null, akinBaslat(chars, secim, 42));
const yol = (s: BattleState) => Object.values(s.combatants).filter((c) => c.yoldas);
/** Durağın savaşının bitmiş hâli: karşı taraf ölü; `degis` elle değiştirir. */
const bitir = (j: JourneyState, winner: 'party' | 'enemies' = 'party', degis: (s: BattleState) => void = () => {}): BattleState => {
  const s = structuredClone(akinOturumu(j)!.state);
  for (const c of Object.values(s.combatants)) if (c.side !== winner && !c.civilian) { c.hp = 0; c.life = 'dead'; }
  degis(s);
  return { ...s, status: 'finished', winner };
};
const kazan = (k: AkinKayit, degis?: (s: BattleState) => void) => komut(k, akinSonucu(k.state, bitir(k.state, 'party', degis)));
const yoldasi = (k: AkinKayit, i = 0) => k.state.party[i]!.yoldas;

describe('AKIN-YOLDAS', () => {
  it('dinlenmiş kopyayla girer; ölü ya da seçilmemiş yoldaş gelmez; asıl karakter aynı nesne', () => {
    const c = ile('brown-bear').map((x, i) => (i ? x : yoldasDurumYaz(x, 'y1', { hp: 3, bitkinlik: 2, kaynak: { a: 0 } })));
    const once = structuredClone(c);
    const k = kazan(basla(c), (s) => { yol(s)[0]!.hp = 7; });
    expect(basla(c).state.party[0]!.yoldas).toEqual({ no: 'y1', canavar: 'brown-bear', ad: 'Boz' });
    expect(yoldasi(k)!.hp).toBe(7);
    expect(c).toEqual(once);
    expect(yoldasi(basla(ile('wolf').map((x, i) => (i ? x : yoldasDurumYaz(x, 'y1', { hp: 0, olu: true })))))).toBeUndefined();
    expect(yoldasi(basla(ile('wolf').map((x, i) => (i ? x : yoldasDurumYaz(x, 'y1', { hp: 0 })))))).toEqual({ no: 'y1', canavar: 'wolf', ad: 'Boz' });
    expect(yoldasi(basla(ile('wolf').map((x) => yoldasSec(x, null))))).toBeUndefined();
  });
  it('savaşta yerleşik ayrı savaşçı; düşmanlar, haritalar ve can çarpanı yoldaşsız koşuyla aynı', () => {
    for (const secim of [TABLO, KARISIK]) {
      const a = basla(KADRO, secim).state, b = basla(ile('gammawyrm'), secim).state;
      expect(b.route).toEqual(a.route);
      const s = akinOturumu(b)!.state, foe = (x: BattleState) => Object.values(x.combatants).filter((c) => c.side === 'enemies').map((c) => `${c.name} ${c.maxHp}`).sort();
      expect(s.status).toBe('active');
      expect(foe(s)).toEqual(foe(akinOturumu(a)!.state));
      expect(yol(s).map((c) => [c.ownerId, c.name, !!c.pos])).toEqual([['akin:kar1', 'Boz', true]]);
    }
  });
  it('yoldaşsız koşunun olayları ve savaşı eskisiyle aynı: yoldaş alanı hiç yazılmaz', () => {
    let k = kazan(basla(KADRO));
    k = komut(k, { type: 'pick_prize', index: k.state.kosu!.oduller!.findIndex((p) => p.tur === 'kisa') });
    k = komut(k, { type: 'short_rest', dice: {} });
    k = komut(k, { type: 'long_rest' });
    expect(JSON.stringify(k.events)).not.toMatch(/yoldas/);
  });
  it('partiyi ayakta tutmaz: karakterlerin hepsi düşünce savaş biter; Game Master savaşındaki yoldaş eskisi gibi tutar', () => {
    const s = structuredClone(akinOturumu(basla(ile('brown-bear')).state)!.state);
    expect(winnerOf(s)).toBeNull();
    for (const c of Object.values(s.combatants)) if (c.side === 'party' && !c.yoldas) c.hp = 0;
    expect(yol(s)[0]!.hp).toBeGreaterThan(0);
    expect(winnerOf(s)).toBe('enemies');
    delete yol(s)[0]!.yoldas!.ayaktaTutmaz;
    expect(winnerOf(s)).toBeNull();
  });
  it('can savaştan savaşa taşınır; kısa dinlenme can vermez, uzun dinlenme doldurur; baygın yoldaş kazanılan savaştan sonra 1 HP', () => {
    let k = kazan(basla(ile('brown-bear')), (s) => { yol(s)[0]!.hp = 7; });
    k = komut(k, { type: 'pick_prize', index: 2 });
    k = komut(k, { type: 'short_rest', dice: {} });
    expect(yoldasi(k)!.hp).toBe(7);
    const s = komut(k, { type: 'advance' });
    expect(yol(akinOturumu(s.state)!.state)[0]!.hp).toBe(7);
    k = komut(k, { type: 'long_rest' });
    expect(yoldasi(k)!.hp).toBeUndefined();
    expect(replayJourney(k.events)).toEqual(k.state);
    expect(yoldasi(kazan(basla(ile('wolf')), (x) => { yol(x)[0]!.hp = 0; yol(x)[0]!.life = 'stable'; }))!.hp).toBe(1);
  });
  it('dinlenme kuralı savaştakiyle aynı: Delta yoldaş uzun dinlenmede partinin Exhaustion\'ını bir fazla azaltır', () => {
    const yorgun = (chars: SavedCharacter[]) => { const k = kazan(basla(chars), (s) => { for (const c of Object.values(s.combatants)) if (c.side === 'party') c.exhaustion = 3; }); return komut(k, { type: 'long_rest' }).state; };
    expect(yorgun(ile('wolf')).party.map((m) => m.status.exhaustion)).toEqual([2, 2, 2, 2]);
    const delta = yorgun(ile('deltlet'));
    expect(delta.party.map((m) => m.status.exhaustion)).toEqual([1, 1, 1, 1]);
    expect(delta.party[0]!.yoldas!.bitkinlik).toBe(1);
  });
  it('ölürse koşuda yok; Diriltme sunulur ve yoldaş da seçilir (1 HP); üye ölü değilken üyeye verilmez', () => {
    const k = kazan(basla(ile('wolf')), (s) => { yol(s)[0]!.hp = 0; yol(s)[0]!.life = 'dead'; });
    expect(yoldasi(k)!.olu).toBe(true);
    const i = k.state.kosu!.oduller!.findIndex((p) => p.tur === 'diriltme');
    expect(i).toBeGreaterThanOrEqual(0);
    const olusuz = komut(komut(k, { type: 'pick_prize', index: 2 }), { type: 'advance' });
    expect(yol(akinOturumu(olusuz.state)!.state)).toEqual([]);
    expect(akinKomut(k, { type: 'pick_prize', index: i, memberId: 'akin:kar1' }, seededRng(1)).ok).toBe(false);
    expect(akinKomut(k, { type: 'pick_prize', index: i, memberId: 'akin:kar2', yoldas: true }, seededRng(1)).ok).toBe(false);
    const d = komut(k, { type: 'pick_prize', index: i, memberId: 'akin:kar1', yoldas: true });
    expect(yoldasi(d)).toEqual({ no: 'y1', canavar: 'wolf', ad: 'Boz', hp: 1 });
    expect(replayJourney(d.events)).toEqual(d.state);
    expect(yol(akinOturumu(komut(d, { type: 'advance' }).state)!.state)[0]!.hp).toBe(1);
  });
  it('sahibi savaşamayan yoldaş beklemede kalır', () => {
    const k = kazan(basla(ile('wolf')), (s) => { const c = Object.values(s.combatants).find((x) => x.ownerId === 'akin:kar1' && !x.yoldas)!; c.hp = 0; c.life = 'dead'; });
    const j = komut(komut(k, { type: 'pick_prize', index: 2 }), { type: 'advance' }).state;
    expect(j.party[0]!.yoldas!.olu).toBeUndefined();
    expect(yol(akinOturumu(j)!.state)).toEqual([]);
  });
  it('güçlü yoldaş: koşu oynanır ve eşya verir, en iyi dereceye yazılmaz; zayıf yoldaşla yazılır', () => {
    const bitmis = (canavar: string) => { const k = basla(ile(canavar)); return savasSonu({ ...k, ek: { savas: 0 } }, bitir(k.state), seededRng(1)); };
    const g = bitmis('gammawyrm');
    expect(gucluYoldasli(g.state)).toBe(true);
    expect(g.state.stopDone).toBe(true);
    expect(g.state.kosu!.oduller!.some((p) => p.tur === 'esya')).toBe(true);
    expect(akinDereceleri()).toEqual({});
    expect(esyaHakki({ ...g.state, result: 'won' })).toBe(true);
    const z = bitmis('wolf');
    expect(gucluYoldasli(z.state)).toBe(false);
    expect(z.ek.rekor).toBe(true);
    expect(akinDereceleri()).toEqual({ 'col:2:normal': 1 });
  });
  it('Malek Koşusu: uzun dinlenme ölen yoldaşı da tam canla kaldırır; yenilgiden dönen parti yoldaşıyla döner', () => {
    let k = basla(ile('wolf'), { tur: 'malek' });
    for (let i = 0; i < 6; i++) { k = kazan(k, (s) => { for (const y of yol(s)) { y.hp = 0; y.life = 'dead'; } }); if (i < 5) k = komut(k, { type: 'advance' }); }
    expect(yoldasi(k)!.olu).toBe(true);
    k = komut(k, { type: 'advance' });
    expect(yoldasi(k)).toEqual({ no: 'y1', canavar: 'wolf', ad: 'Boz' });
    k = komut(k, { type: 'answer_offer', kabul: false });
    k = komut(k, akinSonucu(k.state, bitir(k.state, 'enemies')));
    expect(k.state.kosu!.deneme).toBe(2);
    expect(yoldasi(k)).toEqual({ no: 'y1', canavar: 'wolf', ad: 'Boz' });
  });
  it('kayıt yoldaşla açılır; yoldaşsız eski kayıt aynen', () => {
    for (const c of [ile('wolf'), KADRO]) { const k = kazan(basla(c)); saveAkin(k); expect(loadAkin()).toEqual(k); }
  });
  it('gövdesi haritaya sığmayan Gargantuan o savaşta bekler, savaş yine başlar; öbür yoldaş gelir', () => {
    // YOLDAS-SIGMA: Dragon of Hexonia artık küçülerek girer; bekleyen, boyu değişmeyen Gammawyrm.
    const chars = ile('gammawyrm').map((c, i) => (i === 1 ? yoldasEkle(c, 'wolf', 'Kurt') : c));
    const j = basla(chars).state;
    const s = akinOturumu({ ...j, route: { ...j.route, stops: j.route.stops.map((x, i) => (i ? x : { ...x, harita: { mapId: 'orman-ork-kampi', variantId: 'gunduz' }, enemies: { wolf: 2 } })) } })!.state;
    expect(s.status).toBe('active');
    expect(yol(s).map((c) => c.name)).toEqual(['Kurt']);
    expect(yol(akinOturumu(j)!.state)).toHaveLength(2);
  });
  it('yoldaş listesinde yalnız çizimi farklı ikiz bir kez; "b" kaydı daha önce ekleyende çalışır', () => {
    const l = yoldasAdaylari(), adlar = l.map((x) => x.m.name);
    expect(new Set(adlar).size).toBe(adlar.length);
    expect(l.filter((x) => x.tur === 'dost').map((x) => x.m.id)).toEqual(['dragon-of-hexonia-a']);
    expect(yoldasCanavari({ canavar: 'dragon-of-hexonia-b' })?.name).toBe('Dragon of Hexonia');
    expect(yol(akinOturumu(basla(ile('dragon-of-hexonia-b')).state)!.state)).toHaveLength(1);
  });
});
