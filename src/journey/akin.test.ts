/**
 * Görev AKIN: yolculuk motorunun koşu kipi (dinlenme hakları, ödül, diriltme) ve güzergâh üreteci (harita tekrarı, artan bütçe,
 * boss, tohum). Motorun eski güzergâhları `engine.test.ts`'te aynen.
 */
import { describe, expect, it } from 'vitest';
import data from '../../data/akin.json';
import { getMonster } from '../data';
import { RAW_MAPS } from '../map/maps';
import { blankCharacter, suggestedScores } from '../rules/builder';
import { encounterBudget } from '../rules/budget';
import { fullStatus, type CharacterStatus } from '../rules/characterRest';
import type { CharacterSheet } from '../rules/stats';
import { AKIN_BOSSLAR, AKIN_HARITALAR, AKIN_UZUNLUKLAR, AKIN_ZORLUKLAR, akinCarpani, akinSeviyeCarpani, akinRotasi, uygunBosslar } from './akin';
import { crXp } from './encounter';
import { executeJourney, longRestBlock, replayJourney, shortRestsLeft } from './engine';
import { diriltenler, kosuOdulleri, kosuUzunKalan } from './kosu';
import type { JourneyCommand, JourneyEvent, JourneyPrize, JourneyState } from './types';

const sheet = (classId: string, name: string, level: number, x: Partial<CharacterSheet> = {}): CharacterSheet => ({ ...blankCharacter(name).sheet, name, classId, level, baseScores: suggestedScores(classId), weapons: [{ name: 'Mace' }], ...x });
const UYE = (level: number) => [
  { id: 'akin:a', name: 'Bor', sheet: sheet('fighter', 'Bor', level) },
  { id: 'akin:b', name: 'Mira', sheet: sheet('cleric', 'Mira', level, { spellNames: ['Raise Dead'] }) },
];
const mid = () => 0.5;
const ODUL: JourneyPrize[] = [{ tur: 'esya', id: 'ring-of-protection', ad: 'Ring of Protection' }, { tur: 'iksir', id: 'potion-of-healing', ad: 'Potion of Healing' }, { tur: 'kisa' }];

/** Komut zinciri; her adımda replay aynı durumu verir. */
function kosu(level = 9, uzunluk: 5 | 7 = 5) {
  let s: JourneyState | null = null;
  const events: JourneyEvent[] = [];
  const run = (c: JourneyCommand): string | null => {
    const r = executeJourney(s, c, mid);
    if (!r.ok) return r.error;
    s = r.state; events.push(...r.events);
    expect(replayJourney(events)).toEqual(s);
    return null;
  };
  expect(run({ type: 'start', id: 'k', route: akinRotasi({ uzunluk, zorluk: 'normal', levels: [level, level] }, 11), seed: 11, difficulty: 'normal', progression: 'milestone', party: UYE(level) })).toBeNull();
  const st = () => s as unknown as JourneyState;
  const durum = (d: Record<string, Partial<CharacterStatus>>) => Object.fromEntries(st().party.map((m) => [m.id, { ...m.status, ...(d[m.id] ?? {}) }]));
  const kazan = (d: Record<string, Partial<CharacterStatus>> = {}, oduller: JourneyPrize[] = ODUL) => run({ type: 'battle_result', outcome: 'won', statuses: durum(d), xp: 0, oduller });
  return { run, st, durum, kazan };
}

describe('koşu kipi (yolculuk motoru)', () => {
  it('ödül seçilmeden ilerlenmez; eşya kopyaya ve koşu listesine geçer; ikinci ödül alınamaz', () => {
    const k = kosu();
    expect(k.kazan()).toBeNull();
    expect(k.run({ type: 'advance' })).not.toBeNull();
    expect(k.run({ type: 'pick_prize', index: 0, memberId: 'akin:a' })).toBeNull();
    expect(k.st().party[0]!.sheet.itemNames).toContain('Ring of Protection');
    expect(k.st().items).toEqual(['ring-of-protection']);
    expect(k.run({ type: 'pick_prize', index: 1, memberId: 'akin:a' })).not.toBeNull();
    expect(k.run({ type: 'advance' })).toBeNull();
    expect(k.st().stop).toBe(1);
  });
  it('iksir üyenin çantasına girer, koşu sonu listesine girmez; savaş arasında içilir ve biter', () => {
    const k = kosu();
    k.kazan({ 'akin:a': { hp: 5 } });
    expect(k.run({ type: 'pick_prize', index: 1, memberId: 'akin:a' })).toBeNull();
    expect(k.st().items ?? []).toEqual([]);
    expect(k.run({ type: 'drink_potion', memberId: 'akin:a', item: 'Potion of Healing' })).toBeNull();
    expect(k.st().party[0]!.status.hp).toBeGreaterThan(5);
    expect(k.st().party[0]!.sheet.itemNames).not.toContain('Potion of Healing');
    expect(k.run({ type: 'drink_potion', memberId: 'akin:a', item: 'Potion of Healing' })).not.toBeNull();
  });
  it('koşu boyunca 2 kısa, 1 uzun dinlenme; uzun dinlenme kısaları yenilemez; ödül bir kısa ekler', () => {
    const k = kosu();
    k.kazan({ 'akin:a': { hp: 3 } });
    expect(shortRestsLeft(k.st())).toBe(2);
    expect(k.run({ type: 'short_rest', dice: { 'akin:a': 2 } })).toBeNull();
    expect(k.run({ type: 'long_rest' })).toBeNull();
    expect(kosuUzunKalan(k.st())).toBe(0);
    expect(longRestBlock(k.st())).toBe('spent');
    expect(k.run({ type: 'long_rest' })).not.toBeNull();
    expect(shortRestsLeft(k.st())).toBe(1);
    expect(k.run({ type: 'pick_prize', index: 2 })).toBeNull();
    expect(shortRestsLeft(k.st())).toBe(2);
    k.run({ type: 'short_rest', dice: {} }); k.run({ type: 'short_rest', dice: {} });
    expect(k.run({ type: 'short_rest', dice: {} })).not.toBeNull();
  });
  it('ölü savaştan savaşa ölü kalır; ne uzun dinlenme ne ilerlemek diriltir', () => {
    const k = kosu(3);
    k.kazan({ 'akin:a': { hp: 0, dead: true } });
    expect(k.st().kosu?.oduller?.some((p) => p.tur === 'diriltme')).toBe(true);
    k.run({ type: 'long_rest' });
    expect(k.st().party[0]!.status.dead).toBe(true);
    const kisa = k.st().kosu!.oduller!.findIndex((p) => p.tur !== 'diriltme');
    k.run({ type: 'pick_prize', index: kisa, memberId: 'akin:b' });
    expect(k.run({ type: 'advance' })).toBeNull();
    expect(k.st().party[0]!.status.dead).toBe(true);
  });
  it('Diriltme ödülü seçilen ölüyü 1 HP ile döndürür; canlı seçilemez', () => {
    const k = kosu(3);
    k.kazan({ 'akin:a': { hp: 0, dead: true } });
    const i = k.st().kosu!.oduller!.findIndex((p) => p.tur === 'diriltme');
    expect(k.run({ type: 'pick_prize', index: i, memberId: 'akin:b' })).not.toBeNull();
    expect(k.run({ type: 'pick_prize', index: i, memberId: 'akin:a' })).toBeNull();
    expect(k.st().party[0]!.status.dead ?? false).toBe(false);
    expect(k.st().party[0]!.status.hp).toBe(1);
  });
  it('partide ölü yokken Diriltme sunulmaz; ölü varken teklifte olmasa da eklenir', () => {
    const party = kosu().st().party;
    expect(kosuOdulleri([{ tur: 'diriltme' }, { tur: 'kisa' }], party)).toEqual([{ tur: 'kisa' }]);
    const olu = party.map((m, i) => (i ? m : { ...m, status: { ...m.status, dead: true } }));
    expect(kosuOdulleri(ODUL, olu).map((p) => p.tur)).toEqual(['esya', 'iksir', 'diriltme']);
  });
  it('Raise Dead hazırlamış ve hakkı olan üye savaş arasında diriltir: hak düşer, ölü 1 HP; hak yoksa olmaz', () => {
    const k = kosu(9);
    k.kazan({ 'akin:a': { hp: 0, dead: true } });
    const once = k.st().party[1]!.status.slots;
    const d = diriltenler(k.st().party);
    expect(d).toEqual([{ casterId: 'akin:b', name: 'Mira', spell: 'Raise Dead', slot: 5 }]);
    expect(k.run({ type: 'revive_spell', casterId: 'akin:b', memberId: 'akin:a', spell: 'Raise Dead' })).toBeNull();
    expect(k.st().party[0]!.status).toMatchObject({ hp: 1 });
    expect(k.st().party[1]!.status.slots[4]).toBe(once[4]! - 1);
    const bos = kosu(9);
    bos.kazan({ 'akin:a': { hp: 0, dead: true }, 'akin:b': { slots: once.map((n, i) => (i === 4 ? 0 : n)) } });
    expect(diriltenler(bos.st().party)).toEqual([]);
    expect(bos.run({ type: 'revive_spell', casterId: 'akin:b', memberId: 'akin:a', spell: 'Raise Dead' })).not.toBeNull();
  });
  it('kazanılan savaşta baygın kalan 1 HP ile ayılır; kaynaklar ve büyü hakkı taşınır', () => {
    const k = kosu();
    const slots = fullStatus(UYE(9)[1]!.sheet).slots.map((n, i) => (i === 0 ? 1 : n));
    k.kazan({ 'akin:a': { hp: 0 }, 'akin:b': { hp: 7, slots } });
    k.run({ type: 'pick_prize', index: 2 }); k.run({ type: 'advance' });
    expect(k.st().party[0]!.status.hp).toBe(1);
    expect(k.st().party[1]!.status).toMatchObject({ hp: 7, slots });
  });
  it('yenilgi koşuyu bitirir; son durak kazanılınca koşu kazanılır ve ödül sorulmaz', () => {
    const y = kosu();
    y.run({ type: 'battle_result', outcome: 'lost', statuses: y.durum({ 'akin:a': { hp: 0, dead: true }, 'akin:b': { hp: 0, dead: true } }), xp: 0 });
    expect(y.st().result).toBe('lost');
    const k = kosu();
    for (let i = 0; i < 4; i++) { expect(k.kazan()).toBeNull(); k.run({ type: 'pick_prize', index: 2 }); k.run({ type: 'advance' }); }
    expect(k.kazan({}, [])).toBeNull();
    expect(k.st().result).toBe('won');
  });
});

describe('güzergâh üreteci', () => {
  const xp = (e?: Record<string, number>) => Object.entries(e ?? {}).reduce((n, [id, c]) => n + c * crXp(getMonster(id).cr), 0);
  it('uzunluk kadar savaş, art arda aynı harita yok, son durak boss; bütçe durak durak artar', () => {
    for (const zorluk of AKIN_ZORLUKLAR) for (const uzunluk of AKIN_UZUNLUKLAR) for (const lv of [1, 5, 9, 17]) for (let seed = 1; seed <= 4; seed++) {
      const r = akinRotasi({ zorluk, uzunluk, levels: [lv, lv, lv, lv] }, seed);
      expect(r.stops.length).toBe(uzunluk);
      r.stops.forEach((s, i) => {
        expect(s.kind).toBe('battle');
        expect(Object.keys(s.enemies ?? {}).length).toBeGreaterThan(0);
        for (const id of Object.keys(s.enemies ?? {})) expect(getMonster(id).id).toBe(id);
        if (i) expect(s.harita!.mapId).not.toBe(r.stops[i - 1]!.harita!.mapId);
        expect(!!s.boss).toBe(i === uzunluk - 1);
      });
      expect(Object.keys(r.stops[uzunluk - 1]!.enemies!).some((id) => AKIN_BOSSLAR.includes(id))).toBe(true);
      for (let i = 1; i < uzunluk; i++) expect(akinCarpani(zorluk, uzunluk, i)).toBeGreaterThan(akinCarpani(zorluk, uzunluk, i - 1));
      if (lv === 5) expect(xp(r.stops[uzunluk - 1]!.enemies)).toBeGreaterThan(xp(r.stops[0]!.enemies));
    }
  });
  it('aynı tohum aynı güzergâh, başka tohum başka', () => {
    const f = (seed: number) => JSON.stringify(akinRotasi({ zorluk: 'normal', uzunluk: 7, levels: [5, 5, 5, 5] }, seed));
    expect(f(3)).toBe(f(3));
    expect(new Set([1, 2, 3, 4, 5].map(f)).size).toBe(5);
  });
  it('seviye çarpanı zorluk başına, doğrusal ara değer, tablo dışında uç değer; bütçe her seviyede artar, sıçramaz', () => {
    for (const z of AKIN_ZORLUKLAR) {
      const c = data.seviyeCarpani[z];
      expect([1, 3, 5, 9, 13, 17, 20].map((lv) => akinSeviyeCarpani(lv, z))).toEqual([c['3'], c['3'], c['5'], c['9'], c['13'], c['17'], c['20']]);
      expect(akinSeviyeCarpani(7, z)).toBeCloseTo((c['5'] + c['9']) / 2);
      for (let lv = 2; lv <= 20; lv++) {
        const butce = (x: number) => encounterBudget([x], 'moderate') * akinSeviyeCarpani(x, z);
        expect(butce(lv), `${z} ${lv}`).toBeGreaterThan(butce(lv - 1));
        expect(Math.abs(akinSeviyeCarpani(lv, z) - akinSeviyeCarpani(lv - 1, z)), `${z} ${lv}`).toBeLessThan(0.1);
      }
    }
  });
  it('zorluk sırası her durakta korunur; boss partinin seviyesine göre', () => {
    for (let lv = 1; lv <= 20; lv++) for (let i = 0; i < 5; i++) {
      const [kolay, normal, zor] = AKIN_ZORLUKLAR.map((z) => akinCarpani(z, 5, i) * akinSeviyeCarpani(lv, z)) as [number, number, number];
      expect(kolay, `${lv}. seviye, ${i + 1}. savaş`).toBeLessThan(normal);
      expect(normal, `${lv}. seviye, ${i + 1}. savaş`).toBeLessThan(zor);
    }
    const cr = (lv: number) => uygunBosslar(akinCarpani('normal', 5, 4) * lv * 1000, lv).map((id) => crXp(getMonster(id).cr));
    expect(Math.max(...cr(3))).toBeLessThan(Math.max(...cr(15)));
  });
  it('veri: haritalar ve varyantları var, bosslar kayıtlı ve yinelenmiyor, gövdesi sığmayan süzülür', () => {
    for (const h of AKIN_HARITALAR) {
      const m = RAW_MAPS.find((x) => x.id === h.mapId);
      expect(m, h.mapId).toBeTruthy();
      for (const v of h.varyantlar) expect(m!.variants.map((x) => x.id), `${h.mapId} ${v}`).toContain(v);
    }
    expect(new Set(AKIN_BOSSLAR).size).toBe(AKIN_BOSSLAR.length);
    for (const id of AKIN_BOSSLAR) expect(getMonster(id).id).toBe(id);
    expect(data.dinlenme).toEqual({ kisa: 2, uzun: 1 });
    const r = akinRotasi({ zorluk: 'normal', uzunluk: 5, levels: [5, 5, 5, 5], uygun: () => (id) => getMonster(id).size !== 'L' }, 2);
    for (const s of r.stops) for (const id of Object.keys(s.enemies!)) expect(getMonster(id).size).not.toBe('L');
  });
});
