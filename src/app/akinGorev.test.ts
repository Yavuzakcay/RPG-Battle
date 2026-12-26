/**
 * Görev AKIN-20: tablo akınının savaşı oyunun yolundan (v2 ızgara): görev haritanın kaydından bağlanır, sonucu ve ödülü; masum ve su
 * yerleşimi; Mahşer kadrosunun hayvanı; partiye göre can; 1. seviye parti.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { BattleState } from '../battle';
import { deepWaterHex } from '../battle/underwaterCore';
import { AKINLAR, akinBul, oynananSavaslar, referansSeviyesi, type AkinTanimi, type TabloZorluk } from '../journey/akinTablo';
import { savasSayisi } from '../journey/kosu';
import type { JourneyState } from '../journey/types';
import { getMap, setVarsayilanIzgara } from '../map/maps';
import { getMonster } from '../data';
import { seededRng } from '../rules/dice';
import type { SavedCharacter } from '../rules/builder';
import { demoCharacters } from '../screens/fixtures';
import { partyAt } from '../sim/balance';
import { akinBaslat, akinOturumu } from './akinBattle';
import { yalnizYuzer } from './durakSavasi';
import { durakGorevi, gorevKurulumu } from './akinGorev';
import { gorevHali, gorevKaldi, gorevSecenekleri, gorevSonucu } from './gorevDurumu';
import { akinKomut, savasSonu } from './akinKosu';
import type { AkinKayit } from './akinSave';

beforeEach(() => { const m = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }); setVarsayilanIzgara(2); });
afterEach(() => { vi.unstubAllGlobals(); setVarsayilanIzgara(1); });

const parti = (level: number, n = 4): SavedCharacter[] => Array.from({ length: n }, (_, i) => ({ ...(demoCharacters()[0] as SavedCharacter), id: `k${i}`, sheet: partyAt(level, 'boss-hedef')[i % 4]! }));
const basla = (a: AkinTanimi, level = referansSeviyesi(a.bant, a.zorluk), n = 4): AkinKayit => {
  const r = akinKomut(null, akinBaslat(parti(level, n), { tur: 'tablo', biyom: a.biyom, bant: a.bant, zorluk: a.zorluk }, 11), seededRng(1));
  if (!r.ok) throw new Error(r.error);
  return r.kayit;
};
const bul = (biyom: string, bant: number, z: TabloZorluk) => akinBul(biyom, bant, z)!;
/** Bu görevi taşıyan ilk akın ve savaşın sırası. */
const gorevli = (harita: string, gorev: string): [AkinTanimi, number] => {
  for (const a of AKINLAR) { const i = oynananSavaslar(a).findIndex((s) => s.harita === harita && s.gorev === gorev); if (i >= 0) return [a, i]; }
  throw new Error(`Görev yok: ${harita} ${gorev}`);
};
/** Masum koruyan görevli savaşlar (akın, savaşın sırası, savaş). */
const masumlu = () => AKINLAR.flatMap((a) => oynananSavaslar(a).map((s, i) => [a, i, s] as const))
  .filter(([, , s]) => gorevKurulumu(durakGorevi({ harita: { mapId: s.harita, variantId: getMap(s.harita).variants[0]!.id }, ...(s.gorev ? { gorev: s.gorev } : {}) })).goals?.fail?.some((f) => f.kind === 'civilians'));
const duraktaki = (k: AkinKayit, stop: number): AkinKayit => ({ ...k, state: { ...k.state, stop } as JourneyState });
const savas = (k: AkinKayit): BattleState => akinOturumu(k.state)!.state;
const bitmis = (s: BattleState, winner: 'party' | 'enemies', degis: (s: BattleState) => void = () => {}): BattleState => {
  const son = structuredClone(s);
  for (const c of Object.values(son.combatants)) if (winner === 'party' && c.side === 'enemies') { c.hp = 0; c.life = 'dead'; }
  degis(son);
  return { ...son, status: 'finished', winner };
};

describe('görev sonucu', () => {
  it('düşmanların hepsi ölünce dayanma görevi tamam; teklifte ikinci eşya (görev payı)', () => {
    const [a, i] = gorevli('col-vaha', 'dayan');
    const k = duraktaki(basla(a), i);
    const son = bitmis(savas(k), 'party');
    expect(son.goals!.list.length).toBeGreaterThan(0);
    expect(gorevSonucu(son)).toBe('tamam');
    const s = savasSonu(k, son, seededRng(2)).state;
    expect(s.kosu!.oduller!.filter((p) => p.tur === 'esya')).toHaveLength(2);
    expect(s.kosu!.gorevler).toEqual({ [k.state.route.stops[i]!.id]: 'tamam' });
  });
  it('taşıma görevi yapılmadan düşmanlar ölürse savaş kazanılır, yalnız görev payı yok', () => {
    const [a, i] = gorevli('col-sutun-harabesi', 'sandik');
    const k = duraktaki(basla(a), i);
    const son = bitmis(savas(k), 'party');
    expect(gorevSonucu(son)).toBe('yapilmadi');
    const s = savasSonu(k, son, seededRng(2)).state;
    expect(s.kosu!.oduller!.map((p) => p.tur)).toEqual(['esya', 'iksir', 'kisa']);
  });
  it('görev başarısız, parti ayakta: koşu sürer, o savaşın ödülü yok; parti yenilirse koşu biter', () => {
    const [a, i] = masumlu()[0]!;
    const k = duraktaki(basla(a), i);
    const s0 = savas(k);
    const son = bitmis(s0, 'enemies', (s) => {
      for (const c of Object.values(s.combatants)) if (c.civilian) { c.hp = 0; c.life = 'dead'; }
    });
    expect(gorevSonucu(son)).toBe('basarisiz');
    const s = savasSonu(k, son, seededRng(2)).state;
    expect([s.result ?? null, s.kosu!.oduller ?? null]).toEqual([null, null]);
    expect(s.kosu!.gorevler).toEqual({ [k.state.route.stops[i]!.id]: 'basarisiz' });
    const yenik = bitmis(s0, 'enemies', (x) => { for (const c of Object.values(x.combatants)) if (c.side === 'party') { c.hp = 0; c.life = 'dead'; } });
    expect(gorevSonucu(yenik)).toBeUndefined();
    expect(savasSonu(k, yenik, seededRng(2)).state.result).toBe('lost');
  });
});

describe('görevin ekrandaki hâli', () => {
  it('ada göre: dayanma sürer ve biter; taşınacak eşya kırılınca "artık yapılamaz"; biten savaşta sonuç; parti düşerse yapılmadı', () => {
    const [a, i] = gorevli('col-vaha', 'dayan');
    const s = savas(duraktaki(basla(a), i));
    expect(s.goals!.ad!.tr).toBe('Suyun başını 6 tur tut');
    expect(gorevSecenekleri(s).flat().map((g) => g.kind)).toEqual(['survive']);
    expect([gorevHali(s), gorevHali({ ...s, round: 7 }), gorevHali(bitmis(s, 'party'))]).toEqual(['suruyor', 'tamam', 'tamam']);
    expect(gorevHali(bitmis(s, 'enemies', (x) => { for (const c of Object.values(x.combatants)) if (c.side === 'party') c.hp = 0; }))).toBe('yapilmadi');
    const [b, n] = gorevli('col-sutun-harabesi', 'sandik');
    const x = savas(duraktaki(basla(b), n));
    // "Düşmanı yen" seçeneği görevden sayılmaz.
    expect(gorevSecenekleri(x).flat().map((g) => g.kind)).toEqual(['retrieve']);
    expect([gorevHali(x), gorevHali({ ...x, map: { ...x.map!, objects: [] } })]).toEqual(['suruyor', 'kacti']);
  });
  it('görevi kaybeden ayaktaki parti: bozgun sayılmaz; adı olmayan hedefte (Game Master savaşı) eski hâl', () => {
    const [a, i] = masumlu()[0]!;
    const son = bitmis(savas(duraktaki(basla(a), i)), 'enemies', (s) => { for (const c of Object.values(s.combatants)) if (c.civilian) c.hp = 0; });
    expect([gorevKaldi(son), gorevHali(son)]).toEqual([true, 'basarisiz']);
    const { ad: _ad, ...adsiz } = son.goals!;
    expect(gorevKaldi({ ...son, goals: adsiz })).toBe(false);
  });
});

describe('yerleşim', () => {
  it('masum koruma görevinde masumlar haritada', () => {
    // Her haritadan bir savaş.
    const l = [...new Map(masumlu().map((x) => [x[2].harita, x])).values()];
    expect(l.length).toBeGreaterThan(1);
    for (const [a, i, x] of l) {
      const m = Object.values(savas(duraktaki(basla(a), i)).combatants).filter((c) => c.civilian);
      expect(m.length, x.harita).toBeGreaterThan(0);
      expect(m.every((c) => !!c.pos), x.harita).toBe(true);
    }
  }, 60_000);
  it('yalnız yüzen canavar derin suda başlar; Ocean-Nightmare gemide', () => {
    let n = 0;
    for (const a of AKINLAR) for (const [i, x] of oynananSavaslar(a).entries()) {
      if (!Object.keys(x.dusmanlar).some(yalnizYuzer)) continue;
      const s = savas(duraktaki(basla(a), i));
      for (const c of Object.values(s.combatants).filter((y) => y.monsterId && yalnizYuzer(y.monsterId))) { n++; expect(deepWaterHex(s, c.pos!), `${a.biyom} ${a.bant} ${a.zorluk} ${c.name}`).toBe(true); }
    }
    expect(n).toBeGreaterThan(0);
    const s = savas(basla(bul('deniz', 5, 'kabus')));
    expect(s.map!.id).toBe('gemi');
    expect(Object.values(s.combatants).some((c) => c.monsterId?.includes('ocean-nightmare') && c.pos)).toBe(true);
  }, 60_000);
  it('Mahşer kadrosunun hayvanı kendi adı ve jetonuyla', () => {
    const a = bul('yeralti', 5, 'zor');
    expect(a.final).toEqual(['kagit:haris']);
    const k = basla(a);
    const s = savas(duraktaki(k, savasSayisi(k.state) - 1));
    const kuzgun = Object.values(s.combatants).find((c) => c.monsterId === 'griffon')!;
    expect(kuzgun.name).toBe("Haris'in Kuzgunu");
    expect(kuzgun.avatar).not.toBe(getMonster('griffon').avatar);
  });
  it('1. seviye parti 1–4 bandının bütün akınlarını kurup başlatır; can partiye göre', () => {
    let canli = 0;
    for (const a of AKINLAR.filter((x) => x.bant === 1)) {
      const k = basla(a, 1);
      expect(k.state.route.stops.length).toBe(oynananSavaslar(a).length);
      k.state.route.stops.forEach((x, stop) => {
        const s = savas(duraktaki(k, stop));
        expect(s.status, `${a.biyom} ${a.zorluk} ${stop + 1}`).toBe('active');
        expect(Object.values(s.combatants).every((c) => !!c.pos)).toBe(true);
        if (x.can) { canli++; const c = Object.values(s.combatants).find((y) => y.monsterId)!; expect(c.maxHp).toBeLessThan(getMonster(c.monsterId!).hp * 1.51); }
      });
    }
    expect(canli).toBeGreaterThan(0);
  }, 120_000);
});
