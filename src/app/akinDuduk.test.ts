/**
 * Görev YOLDAS-DUDUK: düdük Akın'da: izin aranmaz, dinlenmiş kopya; özel düdüğün canı durakta kalır, asıl karakter değişmez; ölçek, ödül ve
 * derece kuralları; eski koşu kaydı düdüğe çevrilir. Yalnız v2 haritalar.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyEvents, execute, type BattleState, type Combatant } from '../battle';
import { winnerOf } from '../battle/common';
import { cagriSigar, savastakiYoldas } from '../battle/duduk';
import { eskiYoldas } from '../battle/fixtures/eskiYoldas';
import { AKIN_BUTUN_HARITALAR } from '../journey/akin';
import { replayJourney } from '../journey/engine';
import type { JourneyCommand, JourneyState } from '../journey/types';
import { setVarsayilanIzgara } from '../map/maps';
import type { SavedCharacter } from '../rules/builder';
import { seededRng } from '../rules/dice';
import { dudukDurumYaz, dudukVer, izinYaz } from '../rules/duduk';
import { demoCharacters } from '../screens/fixtures';
import { partyAt } from '../sim/balance';
import { contextFor } from '../ui/session';
import { akinBaslat, akinOturumu, akinSonucu, yoldasCevir, type KosuSecimi } from './akinBattle';
import { akinDereceleri } from './akinDerece';
import { akinKomut, savasSonu } from './akinKosu';
import { loadAkin, saveAkin, type AkinKayit } from './akinSave';

beforeEach(() => { const m = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }); setVarsayilanIzgara(2); });
afterEach(() => { vi.unstubAllGlobals(); setVarsayilanIzgara(1); });

const kadro = (seviye = 5): SavedCharacter[] => partyAt(seviye, seviye > 9 ? 'boss-hedef' : 'a2-klasik').map((sheet, i) => ({ ...(demoCharacters()[0] as SavedCharacter), id: `kar${i + 1}`, sheet }));
const KADRO = kadro();
const ile = (d: string, l = KADRO) => l.map((c, k) => (k ? c : { ...c, sheet: dudukVer(c.sheet, d) }));
const TABLO: KosuSecimi = { tur: 'tablo', biyom: 'col', bant: 2, zorluk: 'normal' };
const komut = (k: AkinKayit | null, c: JourneyCommand): AkinKayit => { const r = akinKomut(k, c, seededRng(5)); if (!r.ok) throw new Error(r.error); return r.kayit; };
const basla = (chars: SavedCharacter[], secim: KosuSecimi = TABLO) => komut(null, akinBaslat(chars, secim, 42));
const sahip = (s: BattleState) => Object.values(s.combatants).find((c) => c.ownerId === 'akin:kar1' && !c.yoldas)!;
/** Sahibin sırasında çağırır. */
const cagir = (s0: BattleState, duduk: string, canavar: string): BattleState => {
  const a = sahip(s0), s = { ...s0, turnIndex: s0.order.indexOf(a.id) };
  const r = execute(s, { type: 'call_companion', actorId: a.id, duduk, canavar, targetHex: cagriSigar(s, a, canavar)!.yerler[0]! }, contextFor(s, a.id), seededRng(1));
  if (!r.ok) throw new Error(r.error);
  return r.state;
};
const yol = (s: BattleState): Combatant => savastakiYoldas(s, sahip(s).id)!;
/** Durağın savaşının bitmiş hâli: karşı taraf ölü; `f` araya girer. */
const bitir = (j: JourneyState, f: (s: BattleState) => BattleState = (s) => s): BattleState => {
  const s = structuredClone(f(akinOturumu(j)!.state));
  for (const c of Object.values(s.combatants)) if (c.side === 'enemies') { c.hp = 0; c.life = 'dead'; }
  return { ...s, status: 'finished', winner: 'party' };
};
const kazan = (k: AkinKayit, f?: (s: BattleState) => BattleState) => komut(k, akinSonucu(k.state, bitir(k.state, f)));

describe('YOLDAS-DUDUK Akın', () => {
  it('izin aranmaz: Game Master\'ın iznine bakmadan çağrılır; düşmanlar ve haritalar düdüksüz koşuyla aynı; yoldaş baştan savaşta değil', () => {
    const c = ile('silver-whistle').map((x) => izinYaz(x, { canavarlar: ['wolf'] })), a = basla(KADRO).state, b = basla(c).state;
    expect(b.route).toEqual(a.route);
    const s = akinOturumu(b)!.state, foe = (x: BattleState) => Object.values(x.combatants).filter((y) => y.side === 'enemies').map((y) => [y.name, y.maxHp, y.pos]);
    expect(foe(s)).toEqual(foe(akinOturumu(a)!.state));
    expect(Object.values(s.combatants).some((y) => y.yoldas)).toBe(false);
    expect(sahip(s).duduk?.izin).toBeUndefined();
    expect(yol(cagir(s, 'silver-whistle', 'polar-bear'))).toMatchObject({ name: 'Polar Bear', side: 'party', ownerId: 'akin:kar1' });
  });
  it('düdüksüz koşuda hiçbir düdük alanı yazılmaz', () => {
    let k = kazan(basla(KADRO));
    k = komut(komut(k, { type: 'pick_prize', index: 2 }), { type: 'long_rest' });
    expect(JSON.stringify(k.events)).not.toMatch(/yoldas|duduk/);
  });
  it('özel düdük dinlenmiş kopyayla girer; canı savaştan savaşa kalır, kısa dinlenme vermez, uzun doldurur; asıl karakter aynı', () => {
    const c = ile('ruby-whistle').map((x, i) => (i ? x : dudukDurumYaz(x, 'ruby-whistle', { canavar: 'omeglet', hp: 3, tam: 30 }))), once = structuredClone(c);
    let k = basla(c);
    expect(k.state.party[0]!.dudukDurum).toBeUndefined();
    k = kazan(k, (s) => { const n = cagir(s, 'ruby-whistle', 'omeglet'); return applyEvents(n, [{ type: 'hp_adjusted', targetId: yol(n).id, hpAfter: 7, life: 'alive' }]); });
    expect(k.state.party[0]!.dudukDurum!['ruby-whistle']).toMatchObject({ canavar: 'omeglet', hp: 7 });
    k = komut(komut(k, { type: 'pick_prize', index: 2 }), { type: 'short_rest', dice: {} });
    expect(k.state.party[0]!.dudukDurum!['ruby-whistle']!.hp).toBe(7);
    expect(yol(cagir(akinOturumu(komut(k, { type: 'advance' }).state)!.state, 'ruby-whistle', 'omeglet')).hp).toBe(7);
    k = komut(k, { type: 'long_rest' });
    expect(k.state.party[0]!.dudukDurum).toBeUndefined();
    expect(replayJourney(k.events)).toEqual(k.state);
    expect(c).toEqual(once);
  });
  it('düşen özel yaratık uzun dinlenmeye kadar çağrılamaz; Diriltme ödülünden yoldaş çıkmaz; hayvan sonraki savaşa dinlenmiş gelir', () => {
    const dusur = (d: string, id: string) => (s: BattleState) => { const n = cagir(s, d, id); return applyEvents(n, [{ type: 'hp_adjusted', targetId: yol(n).id, hpAfter: 0, life: 'dying' }]); };
    const k = kazan(basla(ile('ruby-whistle')), dusur('ruby-whistle', 'omeglet'));
    expect(k.state.party[0]!.dudukDurum).toEqual({ 'ruby-whistle': { canavar: 'omeglet', dustu: true } });
    expect(k.state.kosu!.oduller!.some((p) => p.tur === 'diriltme')).toBe(false);
    const j = komut(komut(k, { type: 'pick_prize', index: 2 }), { type: 'advance' }).state;
    expect(() => cagir(akinOturumu(j)!.state, 'ruby-whistle', 'omeglet')).toThrow(/Uzun dinlenme/);
    const h = kazan(basla(ile('wooden-whistle')), dusur('wooden-whistle', 'wolf'));
    expect(h.state.party[0]!.dudukDurum).toBeUndefined();
  });
  it('partiyi ayakta tutmaz', () => {
    const s = structuredClone(cagir(akinOturumu(basla(ile('steel-whistle')).state)!.state, 'steel-whistle', 'giant-boar'));
    expect(winnerOf(s)).toBeNull();
    for (const c of Object.values(s.combatants)) if (c.side === 'party' && !c.yoldas) c.hp = 0;
    expect(winnerOf(s)).toBe('enemies');
  });
  it('güçlü yoldaş çağrılan koşu en iyi dereceye yazılmaz; düdüğü taşımak ve zayıf yoldaş yazdırır', () => {
    const son = (f?: (s: BattleState) => BattleState) => { const k = basla(ile('diamond-whistle')); return savasSonu({ ...k, ek: { savas: 0 } }, bitir(k.state, f), seededRng(1)); };
    const g = son((s) => cagir(s, 'diamond-whistle', 'tyrannosaurus-rex'));
    expect([g.ek.guclu, g.state.stopDone, akinDereceleri()]).toEqual([true, true, {}]);
    expect(son((s) => cagir(s, 'diamond-whistle', 'wolf')).ek.guclu).toBeUndefined();
    expect(akinDereceleri()).toEqual({ 'col:2:normal': 1 });
  });
  it('eski koşu kaydı: yoldaş düdüğe çevrilir (canı, ölümü, evresi), bir kez; olaylar yeniden oynar', () => {
    const k0 = basla(KADRO), bas = k0.events[0] as Extract<(typeof k0.events)[number], { type: 'journey_started' }>;
    const eski = (y: object): AkinKayit => { const e = structuredClone(bas); Object.assign(e.state.party[0]!, { yoldas: y }); return { ...k0, events: [e], state: replayJourney([e])! }; };
    const cevir = (k: AkinKayit) => komut(k, yoldasCevir(k.state)!);
    const w = cevir(eski({ no: 'y1', canavar: 'wolf', ad: 'Boz', hp: 4 }));
    expect(w.state.party[0]).toMatchObject({ sikYoldas: [{ canavar: 'wolf', ad: 'Boz' }] });
    expect([w.state.party[0]!.yoldas, w.state.party[0]!.sheet.itemNames.includes('Wooden Whistle')]).toEqual([undefined, true]);
    const g = cevir(eski({ no: 'y1', canavar: 'gammawyrm', hp: 0, olu: true }));
    expect(g.state.party[0]!.dudukDurum).toEqual({ 'amethyst-whistle': { canavar: 'gammawyrm', dustu: true } });
    expect(g.state.party[0]!.evreMuaf).toEqual(['gammawyrm']);
    expect(yoldasCevir(g.state)).toBeNull();
    expect(replayJourney(g.events)).toEqual(g.state);
    saveAkin(g);
    expect(loadAkin()).toEqual(g);
    // Karakter kaydındaki eski yoldaş çevrilmeden koşuya taşınmaz.
    expect(basla(KADRO.map((c, i) => (i ? c : eskiYoldas(c, 'wolf')))).state.party[0]!.yoldas).toBeUndefined();
  });
});

describe('dar haritalar', () => {
  it('Dragon of Hexonia her Akın haritasında çağrılır, dar yerde küçülerek; boyu değişmeyen Gammawyrm sığmadığı yerde çağrılmaz', () => {
    const j = basla(ile('whistle-of-hexonia', kadro(20))).state;
    const boylar: string[] = []; let sigmayan = 0;
    for (const h of AKIN_BUTUN_HARITALAR) {
      const s = akinOturumu({ ...j, route: { ...j.route, stops: j.route.stops.map((x, i) => (i ? x : { ...x, harita: { mapId: h.mapId, variantId: h.varyantlar[0]! }, enemies: { ogre: 4 } })) } })!.state;
      const d = cagriSigar(s, sahip(s), 'dragon-of-hexonia-a');
      expect(d?.yerler.length, h.mapId).toBeGreaterThan(0);
      boylar.push(d!.boy);
      if (!cagriSigar(s, sahip(s), 'gammawyrm')) sigmayan++;
    }
    expect(new Set(boylar).size).toBeGreaterThan(1);
    expect(sigmayan).toBeGreaterThan(0);
  }, 120_000);
});
