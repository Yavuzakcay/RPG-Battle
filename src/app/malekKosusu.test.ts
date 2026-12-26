/**
 * AKIN-BIYOM PR-2: Malek Koşusu, gerçek koşu yolundan: sıra ve haritalar, kademe ayarı (ölçüm aracındakiyle aynı), dinlenmesiz ve
 * ödülsüz altı savaş, herkesi kaldıran uzun dinlenme, teklif (kabul / ret), Kara Malek'e yenilince dönüş ve deneme sayısı, kayıt, derece.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import kademeJson from '../../data/boss-kademe.json';
import kagitJson from '../../data/kagit-dusmanlar.json';
import type { BattleState, Combatant } from '../battle';
import { replayJourney } from '../journey/engine';
import { deneme, kazanilan, savasSayisi } from '../journey/kosu';
import type { JourneyCommand, JourneyState } from '../journey/types';
import { setVarsayilanIzgara } from '../map/maps';
import type { SavedCharacter } from '../rules/builder';
import { fullStatus } from '../rules/characterRest';
import { seededRng } from '../rules/dice';
import { demoCharacters } from '../screens/fixtures';
import { partyAt, playBattle } from '../sim/balance';
import { akinBaslat, akinOturumu, akinSonucu } from './akinBattle';
import { akinDereceleri, dereceYaz, malekDereceYaz, malekDerecesi } from './akinDerece';
import { akinOzeti } from './akinKayit';
import { akinKomut, ekOdulEsyalari, esyaAdaylari, esyaVer, kazanilanEsyalar, savasSonu } from './akinKosu';
import { loadAkin, loadAkinSavas, saveAkin, saveAkinSavas, type AkinKayit } from './akinSave';
import { kademeSavasci, kademeSheet, type KademeZinciri } from './kademe';
import { MALEK, MALEK_SIRA, malekDusmanlari } from './malekKosusu';
import { sheetFoeCombatant } from './sheetFoe';

beforeEach(() => { const m = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }); setVarsayilanIzgara(2); });
afterEach(() => { vi.unstubAllGlobals(); setVarsayilanIzgara(1); });

const parti = (level = 20): SavedCharacter[] => partyAt(level, 'boss-hedef-buyulu').map((sheet, i) => ({ ...(demoCharacters()[0] as SavedCharacter), id: `kar${i + 1}`, sheet }));
const KADRO = parti();
const rng = () => seededRng(5);
const komut = (k: AkinKayit | null, c: JourneyCommand): AkinKayit => { const r = akinKomut(k, c, rng()); if (!r.ok) throw new Error(r.error); return r.kayit; };
const hata = (k: AkinKayit, c: JourneyCommand): boolean => !akinKomut(k, c, rng()).ok;
const basla = (chars = KADRO): AkinKayit => komut(null, akinBaslat(chars, { tur: 'malek' }, 42));
/** Durağın savaşı bitmiş hâli; `degis` savaşçıları (parti sırasıyla) elle değiştirir. */
const savas = (k: AkinKayit, winner: 'party' | 'enemies' = 'party', degis: (c: Combatant[]) => void = () => {}): AkinKayit => {
  const s = structuredClone(akinOturumu(k.state)!.state) as BattleState;
  degis(k.state.party.flatMap((m) => Object.values(s.combatants).filter((c) => c.ownerId === m.id && !c.summon)));
  return savasSonu({ ...k, ek: { ...k.ek, savas: k.state.stop } }, { ...s, status: 'finished', winner }, rng());
};
/** Teklif sahnesine dek: altı zafer, sonuncusunda bir ölü ve bir düşen, uzun dinlenme. */
const teklife = (chars = KADRO): AkinKayit => {
  let k = basla(chars);
  for (let i = 0; i < 6; i++) {
    k = savas(k, 'party', (l) => { l[0]!.hp = 11; l[0]!.spellSlots = l[0]!.spellSlots.map(() => 0); if (i === 5) { Object.assign(l[1]!, { hp: 0, life: 'dead' }); l[2]!.hp = 0; } });
    k = komut(k, { type: 'advance' });
  }
  return k;
};
const Z = kademeJson.zincirler['malek-dinlenmesiz'] as KademeZinciri;

describe('güzergâh ve savaşlar', () => {
  it('altı renkli Malek kataloğun sırasıyla kendi haritalarında, sonra teklif, sonra Kara Malek; zorluk ve uzunluk yok sayılır', () => {
    const { route, difficulty } = basla().state;
    expect(MALEK_SIRA).toEqual(kademeJson.zincirler.malek.sira);
    expect(route.stops.map((s) => [s.kind, s.harita!.mapId])).toEqual([...MALEK_SIRA.slice(0, 6).map((h) => ['battle', h]), ['event', 'malek-teklif'], ['battle', 'malek-kara']]);
    expect([difficulty, route.kosu]).toEqual(['normal', { kisa: 0, uzun: 0, ozel: 'malek', odulsuz: true }]);
    expect([savasSayisi(basla().state), route.stops.map((s) => !!s.boss).indexOf(true)]).toEqual([7, 7]);
  });
  it('yedi savaş da kurulur ve başlar: herkes yerleşik, düşman yalnız durağın Malek\'i; düşük seviyeli parti engellenmez', () => {
    for (const chars of [KADRO, parti(5)]) {
      const j = basla(chars).state;
      j.route.stops.forEach((s, stop) => {
        const o = akinOturumu({ ...j, stop, stopDone: false });
        if (s.kind !== 'battle') { expect(o).toBeNull(); return; }
        const l = Object.values(o!.state.combatants);
        expect([o!.state.status, o!.state.map!.id, o!.state.hexFeet], s.id).toEqual(['active', s.id, 3]);
        expect(l.filter((c) => c.side === 'party' && !c.summon)).toHaveLength(4);
        expect(l.filter((c) => c.side === 'enemies' && !c.summon).map((c) => c.name), s.id).toEqual([s.name.tr]);
        expect(l.every((c) => !!c.pos), s.id).toBe(true);
      });
    }
  });
  it('Malek\'ler dinlenmesiz zincirin kademesiyle, ölçüm aracının kurduğu savaşçıyla birebir; kâğıtlar değişmez', () => {
    const once = JSON.stringify(kagitJson);
    MALEK_SIRA.forEach((hal, i) => {
      const k = Z.kademeler[i]!;
      const sheet = (kagitJson.kagitlar as unknown as Record<string, { sheet: Parameters<typeof kademeSheet>[0] }>)[hal]!.sheet;
      const [m] = malekDusmanlari({ [`kagit:${hal}`]: 1 });
      expect(m).toEqual(kademeSavasci(sheetFoeCombatant(kademeSheet(sheet, k), { id: `${hal}-1`, name: sheet.name }), k));
      const ham = sheetFoeCombatant(sheet, { id: 'x' });
      expect(m!.maxHp - ham.maxHp, hal).toBe(k.canEk - (sheet.bossProfili!.canEk ?? 0));
      if (k.enYuksekBuyu) expect(m!.spellSlots.slice(k.enYuksekBuyu).every((n) => n === 0), hal).toBe(true);
      else expect(m!.spellSlots).toEqual(ham.spellSlots);
    });
    expect(JSON.stringify(kagitJson)).toBe(once);
  });
  it('ilk ve son savaş yapay zekâyla birkaç tur hatasız oynanır', () => {
    const j = basla().state;
    for (const stop of [0, 7]) expect(playBattle(akinOturumu({ ...j, stop, stopDone: false })!.state, seededRng(1), 2).round).toBeGreaterThanOrEqual(2);
  }, 60_000);
});

describe('savaş arası', () => {
  it('ödül ve dinlenme yok; can ve büyü hakkı taşınır; büyüyle diriltme var, slotu harcar', () => {
    const iCleric = KADRO.findIndex((c) => c.sheet.classId === 'cleric');
    const iOlu = KADRO.findIndex((_, i) => i > 0 && i !== iCleric);
    expect(iCleric).toBeGreaterThan(0);
    const chars = KADRO.map((c, i) => (i === iCleric ? { ...c, sheet: { ...c.sheet, spellNames: [...new Set([...(c.sheet.spellNames ?? []), 'Raise Dead'])] } } : c));
    const bas = basla(chars);
    let k = savas(bas, 'party', (l) => { l[0]!.hp = 7; Object.assign(l[iOlu]!, { hp: 0, life: 'dead' }); });
    expect([k.state.stopDone, k.state.kosu!.oduller, k.state.party[0]!.status.hp, k.state.party[iOlu]!.status.dead]).toEqual([true, undefined, 7, true]);
    expect(akinSonucu(bas.state, { ...akinOturumu(bas.state)!.state, status: 'finished', winner: 'party' })).not.toHaveProperty('oduller');
    expect([hata(k, { type: 'short_rest', dice: {} }), hata(k, { type: 'long_rest' }), hata(k, { type: 'pick_prize', index: 0 }), hata(k, { type: 'answer_offer', kabul: true }), hata(k, { type: 'finish_run' })]).toEqual([true, true, true, true, true]);
    const besli = k.state.party[iCleric]!.status.slots[4]!;
    k = komut(k, { type: 'revive_spell', casterId: k.state.party[iCleric]!.id, memberId: k.state.party[iOlu]!.id, spell: 'Raise Dead' });
    expect([k.state.party[iOlu]!.status.hp, k.state.party[iOlu]!.status.dead, k.state.party[iCleric]!.status.slots[4]]).toEqual([1, undefined, besli - 1]);
    k = komut(k, { type: 'advance' });
    expect([k.state.stop, k.state.party[0]!.status.hp]).toEqual([1, 7]);
  });
  it('ilk altıdan birinde yenilen koşuyu bitirir', () => {
    const k = savas(komut(savas(basla()), { type: 'advance' }), 'enemies');
    expect([k.state.result, kazanilan(k.state)]).toEqual(['lost', 1]);
    expect(malekDerecesi()).toEqual({ kazanilan: 1, deneme: 1 });
  });
});

describe('uzun dinlenme ve teklif', () => {
  it('altıncıdan sonra ölenler dirilir, herkes tam can ve dolu kaynakla kalkar; teklif yanıtlanmadan savaş yok', () => {
    const k = teklife();
    expect([k.state.stop, k.state.stopDone, k.state.result, kazanilan(k.state)]).toEqual([6, false, null, 6]);
    for (const m of k.state.party) {
      const tam = fullStatus(m.sheet);
      expect([m.status.hp, m.status.slots, m.status.dead], m.name).toEqual([tam.hp, tam.slots, undefined]);
    }
    expect(k.events.find((e) => e.type === 'long_rested')).toMatchObject({ dirilen: [k.state.party[1]!.id] });
    expect([hata(k, { type: 'advance' }), hata(k, { type: 'finish_run' }), akinOturumu(k.state)]).toEqual([true, true, null]);
  });
  it('yarım kalan koşu teklif sahnesinde kaydedilip açılır; ana menü 7/7. savaşı yazar', () => {
    const k = teklife();
    saveAkin(k);
    expect(loadAkin()).toEqual(k);
    expect(replayJourney(k.events)).toEqual(k.state);
    expect(akinOzeti()).toEqual({ durak: 7, uzunluk: 7, zorluk: 'malek', bitti: false });
    expect(komut(loadAkin() as AkinKayit, { type: 'answer_offer', kabul: false }).state.stop).toBe(7);
  });
  it('kabul: savaşsız biter, kazanılmış sayılmaz; zar ve eşya yok, derece 6/7', () => {
    const k = komut(teklife(), { type: 'answer_offer', kabul: true });
    expect([k.state.result, k.state.kosu!.teklif, kazanilan(k.state), k.ek.zar]).toEqual(['lost', 'kabul', 6, undefined]);
    expect([kazanilanEsyalar(k.state), ekOdulEsyalari(k.state)]).toEqual([[], []]);
    expect(malekDerecesi()).toEqual({ kazanilan: 6, deneme: 1 });
    expect(akinOturumu(k.state)).toBeNull();
  });
  it('ret: Çekirdek Taht\'ta Kara Malek; yenen koşuyu kazanır, zar açılır, asıl karaktere bir yeni eşya', () => {
    const k = savas(komut(teklife(), { type: 'answer_offer', kabul: false }));
    expect([k.state.result, kazanilan(k.state), deneme(k.state)]).toEqual(['won', 7, 1]);
    expect(k.ek.zar).toBeTruthy();
    expect(malekDerecesi()).toEqual({ kazanilan: 7, deneme: 1 });
    const ek = ekOdulEsyalari(k.state);
    expect(ek).toHaveLength(3);
    const r = esyaVer(k, KADRO, ek[0]!.id, esyaAdaylari(k.state, KADRO, ek[0]!)[0]!.id)!;
    expect(r.characters.flatMap((c) => c.sheet.itemNames)).toHaveLength(KADRO.flatMap((c) => c.sheet.itemNames).length + 1);
  });
});

describe('Kara Malek\'e yenilince', () => {
  it('dinlenmenin sonuna döner: aynı parti (harcanan iksirle), teklif yeniden, deneme sayısı artar; kayıttan da aynı', () => {
    const iksir = 'Potion of Supreme Healing';
    const chars = KADRO.map((c, i) => (i ? c : { ...c, sheet: { ...c.sheet, itemNames: [...c.sheet.itemNames, iksir] } }));
    const once = teklife(chars);
    let k = komut(once, { type: 'answer_offer', kabul: false });
    k = savas(k, 'enemies', (l) => { for (const c of l) { Object.assign(c, { hp: 0, life: 'dead' }); if (c.consumables) c.consumables = Object.fromEntries(Object.keys(c.consumables).map((x) => [x, 0])); } });
    expect([k.state.stop, k.state.stopDone, k.state.result, deneme(k.state), kazanilan(k.state), k.ek.savas]).toEqual([6, false, null, 2, 6, undefined]);
    expect(k.state.party).toEqual(once.state.party);
    expect(k.state.party[0]!.sheet.itemNames).toContain(iksir);
    saveAkin(k);
    expect(loadAkin()).toEqual(k);
    k = savas(komut(k, { type: 'answer_offer', kabul: false }), 'enemies');
    expect(deneme(k.state)).toBe(3);
    k = savas(komut(k, { type: 'answer_offer', kabul: false }));
    expect([k.state.result, deneme(k.state), kazanilan(k.state)]).toEqual(['won', 3, 7]);
    expect(malekDerecesi()).toEqual({ kazanilan: 7, deneme: 3 });
  });
  it('yeni denemenin savaşı baştan kurulur (eski savaş kaydı yeni denemeye karışmaz), dizilişi farklı', () => {
    let k = komut(teklife(), { type: 'answer_offer', kabul: false });
    const ilk = akinOturumu(k.state)!;
    saveAkinSavas(ilk);
    expect(loadAkinSavas()!.state.status).toBe('active');
    k = komut(savas(k, 'enemies'), { type: 'answer_offer', kabul: false });
    const iki = akinOturumu(k.state)!;
    expect([iki.state.status, k.ek.savas]).toEqual(['active', undefined]);
    expect(JSON.stringify(iki.state)).not.toBe(JSON.stringify(ilk.state));
  });
  it('istenirse koşu 6/7 ile bitirilir', () => {
    const k = komut(savas(komut(teklife(), { type: 'answer_offer', kabul: false }), 'enemies'), { type: 'finish_run' });
    expect([k.state.result, kazanilan(k.state), k.state.kosu!.teklif]).toEqual(['lost', 6, undefined]);
    expect(malekDerecesi()).toEqual({ kazanilan: 6, deneme: 1 });
  });
});

describe('derece', () => {
  it('ayrı tutulur; çok savaş, sonra az deneme iyidir', () => {
    dereceYaz('normal:7', 4);
    expect(malekDerecesi()).toBeNull();
    expect([malekDereceYaz({ kazanilan: 3, deneme: 1 }), malekDereceYaz({ kazanilan: 2, deneme: 1 }), malekDereceYaz({ kazanilan: 6, deneme: 2 })]).toEqual([true, false, true]);
    expect([malekDereceYaz({ kazanilan: 7, deneme: 4 }), malekDereceYaz({ kazanilan: 7, deneme: 4 }), malekDereceYaz({ kazanilan: 6, deneme: 1 })]).toEqual([true, false, false]);
    expect(malekDereceYaz({ kazanilan: 7, deneme: 2 })).toBe(true);
    expect(malekDerecesi()).toEqual({ kazanilan: 7, deneme: 2 });
    expect(akinDereceleri()['normal:7']).toBe(4);
  });
  it('normal Akın\'ın yenilgisi eskisi gibi koşuyu bitirir (dönüş yalnız Malek\'te)', () => {
    const k = savas(komut(null, akinBaslat(KADRO, { tur: 'karisik', zorluk: 'normal', uzunluk: 5 }, 42)), 'enemies');
    const j: JourneyState = k.state;
    expect([j.result, j.kosu]).toEqual(['lost', { kisaEk: 0, uzun: 0 }]);
  });
});
