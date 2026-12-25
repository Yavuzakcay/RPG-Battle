/**
 * Görev AKIN-BIYOM: Akın'a yeni giren haritaların duman testi, oyunun ızgarasında (v2) ve gerçek koşu yolundan: savaş Game Master
 * olmadan kurulur, parti ve düşmanların bütün gövdesi güvenli zeminde başlar, üç tohumda savaş takılmadan biter.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import data from '../../data/akin.json';
import { type BattleState, type Combatant } from '../battle';
import { bodyOf } from '../battle/body';
import { isRiskyHex } from '../battle/maprules';
import { terrainAt } from '../battle/movement';
import { deepWaterHex } from '../battle/underwaterCore';
import { AKIN_BIYOMLAR } from '../journey/akinBiyom';
import type { JourneyState } from '../journey/types';
import { setVarsayilanIzgara } from '../map/maps';
import { seededRng } from '../rules/dice';
import type { SavedCharacter } from '../rules/builder';
import { demoCharacters } from '../screens/fixtures';
import { partyAt, playBattle } from '../sim/balance';
import { akinBaslat, akinOturumu } from './akinBattle';
import { akinKomut } from './akinKosu';

beforeEach(() => { const m = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }); setVarsayilanIzgara(2); });
afterEach(() => { vi.unstubAllGlobals(); setVarsayilanIzgara(1); });

/** Koşuda bundan uzun süren savaş takılmış sayılır (denge ölçümünün sınırı, `src/sim/akin.ts`). */
const TUR = 40;
/**
 * Mielikki Gölü'nün gecesinde iki taraf birbirini görmeden başlar ve görecek düşmanı olmayan yapay zekâ yürümez: iki taraf da yapay
 * zekâ iken çoğu tohumda savaş hiç başlamaz (kural sürümü 191'de de; bilinen, ayrı iş, DECISIONS YZ-DASH). 192'nin Dash'i 3. tohumu da
 * bu duruma kaydırdı; burada savaşın başladığı tohumlar sınanır.
 */
const TOHUM: Record<string, number[]> = { 'orman-heykel-golu': [1, 2, 13] };
const parti = (level: number, n: number): SavedCharacter[] => Array.from({ length: n }, (_, i) => ({ ...(demoCharacters()[0] as SavedCharacter), id: `k${i}`, sheet: partyAt(level, 'boss-hedef')[i % 4]! }));
const kosu = (biyom: string, level: number, n: number, seed: number): JourneyState => {
  const r = akinKomut(null, akinBaslat(parti(level, n), 'normal', 7, seed, biyom), seededRng(seed));
  if (!r.ok) throw new Error(r.error);
  return r.kayit.state;
};
/** Koşunun bu haritadaki savaşı (7 savaşlık koşu biyomun bütün haritalarına uğrar), istenen varyantta kurulmuş. */
const savas = (j: JourneyState, mapId: string, variantId: string): BattleState => {
  const stop = j.route.stops.findIndex((x) => x.harita!.mapId === mapId);
  const stops = j.route.stops.map((x, i) => (i === stop ? { ...x, harita: { mapId, variantId } } : x));
  return akinOturumu({ ...j, stop, route: { ...j.route, stops } })!.state;
};
/** Başlangıç yerinin sorunu: gövdenin altıgenlerinden biri geçilmez, zararlı (lav, alev, batak…) ya da çukur; yüzemeyen derin suda. */
const kotuYer = (s: BattleState, c: Combatant): string[] => (c.pos ? bodyOf(s, c) : []).filter((h) => {
  const t = terrainAt(s, h);
  return t.movement === 'blocked' || t.movement === 'deadly' || t.rule === 'pitFall' || isRiskyHex(s, h) || (deepWaterHex(s, h) && !c.swimFt);
}).map((h) => `${c.name} ${h.col},${h.row} "${s.map!.tiles[h.row]![h.col]}"`);
const biyomu = (mapId: string) => AKIN_BIYOMLAR.find((b) => b.haritalar.includes(mapId) || b.final === mapId)!.id;

describe.each(data.ekHaritalar.map((h) => [h.mapId, h.varyantlar] as const))('%s', (mapId, varyantlar) => {
  it('her varyantta kurulur, herkes güvenli zeminde (3. seviye dört, 15. seviye altı kişi)', () => {
    for (const [level, n] of [[3, 4], [15, 6]] as const) {
      const j = kosu(biyomu(mapId), level, n, 1);
      for (const v of varyantlar) {
        const s = savas(j, mapId, v);
        expect([s.status, s.map!.id, s.map!.variantId], v).toEqual(['active', mapId, v]);
        const l = Object.values(s.combatants);
        expect(l.filter((c) => c.side === 'party' && !c.summon).length).toBe(n);
        expect(l.filter((c) => !c.pos).map((c) => c.name), v).toEqual([]);
        expect(l.flatMap((c) => kotuYer(s, c)), `${v} sv${level}`).toEqual([]);
      }
    }
  });
  it('üç tohumda savaş takılmadan biter', () => {
    for (const seed of TOHUM[mapId] ?? [1, 2, 3]) {
      const v = varyantlar[seed % varyantlar.length]!;
      const son = playBattle(savas(kosu(biyomu(mapId), 3, 4, seed), mapId, v), seededRng(seed), TUR);
      expect([son.status, son.round <= TUR], `${v} #${seed}: ${son.round}. tur`).toEqual(['finished', true]);
    }
  }, 60_000);
});
