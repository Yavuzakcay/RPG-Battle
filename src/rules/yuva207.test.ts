/** Görev KUSANMA PR 2 (kural sürümü 207): Mühür Taşı yuvası yalnız giyilen gövde zırhında ve tutulan kalkanda; açıkta kalan taş çantaya döner. */
import { describe, expect, it } from 'vitest';
import kagitlar from '../../data/kagit-dusmanlar.json';
import simPartiler from '../../data/sim-partiler.json';
import { combatantFromSheet, setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { items } from '../data';
import { newCharacter } from './builder';
import { cikar, esyaSil, kusan, kusanmaGecisi, kusanmaSatirlari, yuvaDuzelt } from './kusanma';
import { socketedStones, socketHosts, socketParts } from './sockets';
import type { CharacterSheet } from './stats';

const ATES = 'cracked-elemental-stone-fire', BUZ = 'cracked-elemental-stone-cold';
const ad = (id: string) => items.find((i) => i.id === id)!.name;
const kisi = (p: Partial<CharacterSheet>): CharacterSheet => ({ ...newCharacter('y').sheet, name: 'Yuvalı', classId: 'fighter', raceId: 'human', lineageId: undefined, level: 9, armorName: 'Plate Armor', shield: false, weapons: [{ name: 'Longsword' }], itemNames: [], ...p });
const withRuleVersion = <T>(v: number, f: () => T): T => { setDefaultRuleVersion(v); try { return f(); } finally { setDefaultRuleVersion(CURRENT_RULES); } };
/** Zırh ve kalkan konakları (silahınki `yuvaHer217.test.ts`). */
const anahtar = (s: CharacterSheet) => socketHosts(s).filter((h) => !h.weapon).map((h) => h.key);

describe('yuva yalnız giyilende', () => {
  it('büyülü zırh ve kalkan giyiliyorsa tabanınki sayılmaz; SRD zırhında yuva eskisi gibi; zırhsızken kıyafette', () => {
    expect(anahtar(kisi({}))).toEqual(['$armor']);
    expect(anahtar(kisi({ shield: true }))).toEqual(['$armor', '$shield']);
    expect(anahtar(kusan(kisi({}), 'Shadowknight Half Plate'))).toEqual(['shadowknight-half-plate']);
    expect(anahtar(kusan(kisi({ shield: true }), 'Deflector Knight Shield'))).toEqual(['$armor', 'deflector-knight-shield']);
    expect(anahtar(kusan(kisi({}), 'Armor, +1'))).toEqual(['$armor']);
    // TAS-VE-DORT-YER: zırhsızın kıyafetinin yuvası 1. seviyeden.
    expect([1, 9].map((level) => anahtar(kisi({ armorName: 'Zırhsız', level })))).toEqual([['$armor'], ['$armor']]);
  });
  it('çantadaki büyülü zırhın yuvası yok', () => {
    const s = cikar(kusan(kisi({}), 'Shadowknight Half Plate', { duzSakla: true }), 'Shadowknight Half Plate');
    expect(anahtar(kusan(s, 'Plate Armor'))).toEqual(['$armor']);
  });
});

describe('açıkta kalan taş çantaya döner', () => {
  it('zırh değişince: taş silinmez, etkisi biter; geri giyince taş çantada bekler', () => {
    const once = kisi({ yuvalar: { $armor: [ATES] } });
    expect(socketParts(once).effects).toHaveLength(1);
    const s = kusan(once, 'Shadowknight Half Plate', { duzSakla: true });
    expect(s.yuvalar).toBeUndefined();
    expect(s.canta).toEqual(['Plate Armor', ad(ATES)]);
    expect(socketParts(s).effects).toEqual([]);
    expect(kusanmaSatirlari(s).canta.map((x) => [x.id, x.tur])).toEqual([['plate-armor', 'zirh'], [ATES, 'tas']]);
    // Büyülü zırhtaki taş da: çıkarılınca ve silinince.
    const takili: CharacterSheet = { ...s, canta: ['Plate Armor'], yuvalar: { 'shadowknight-half-plate': [BUZ] } };
    for (const f of [cikar, esyaSil]) expect(f(takili, 'Shadowknight Half Plate').canta, f.name).toContain(ad(BUZ));
  });
  it('kalkan bırakılınca da; düz zırhtan düz zırha geçince taş yerinde', () => {
    expect(cikar(kisi({ shield: true, yuvalar: { $shield: [BUZ] } }), 'Shield').canta).toEqual(['Shield', ad(BUZ)]);
    expect(kusan(kisi({ yuvalar: { $armor: [ATES] } }), 'Chain Mail').yuvalar).toEqual({ $armor: [ATES] });
  });
  it('eski karakter: taş çantaya döner, not bir kez çıkar; ikinci geçiş aynı liste', () => {
    const eski = kisi({ itemNames: ['Shadowknight Half Plate'], armorName: 'Half Plate Armor', yuvalar: { $armor: [ATES], 'shadowknight-half-plate': [BUZ] } });
    const a = kusanmaGecisi([{ sheet: eski }]);
    expect(a.notlar).toHaveLength(1);
    expect(a.notlar[0]!.not.taslar).toEqual([ad(ATES)]);
    expect(a.list[0]!.sheet.canta).toContain(ad(ATES));
    expect(a.list[0]!.sheet.yuvalar).toEqual({ 'shadowknight-half-plate': [BUZ] });
    const b = kusanmaGecisi(a.list);
    expect(b.list).toBe(a.list); expect(b.notlar).toEqual([]);
    // Zırhsızın kıyafetindeki taş yerinde (217+).
    expect(kusanmaGecisi([{ sheet: kisi({ armorName: 'Zırhsız', level: 4, yuvalar: { $armor: [ATES] } }) }]).notlar).toEqual([]);
  });
  it('kopya olmaz; kaynaşmış taş zırhıyla, aile taşı ailesiyle kalır', () => {
    expect(yuvaDuzelt(kisi({ armorName: 'Zırhsız', itemNames: [ad(ATES)], yuvalar: { $armor: [ATES] } })).sheet).toMatchObject({ itemNames: [ad(ATES)] });
    expect(yuvaDuzelt(kisi({ armorName: 'Zırhsız', itemNames: [ad(ATES)], yuvalar: { $armor: [ATES] } })).sheet.canta).toBeUndefined();
    const hex = kisi({ yuvalar: { 'kaltakkirans-paladin-armor': ['ember-core'], boomerang: [ATES] } });
    expect(yuvaDuzelt(hex).sheet).toBe(hex);
  });
});

describe('savaşta', () => {
  const etki = (s: CharacterSheet, v: number) => withRuleVersion(v, () => (combatantFromSheet(s, { id: 'A', ownerId: 'p1' }).effects ?? []).filter((e) => e.id.startsWith('yuva:')).map((e) => e.id));
  it('207: taban zırhın yuvası işlemez; 206 ve altı eskisi gibi ikisi de', () => {
    const s = { ...kusan(kisi({}), 'Shadowknight Half Plate'), yuvalar: { $armor: [ATES], 'shadowknight-half-plate': [BUZ] } };
    expect(etki(s, 207)).toEqual([`yuva:shadowknight-half-plate:${BUZ}`]);
    expect(etki(s, 206)).toEqual([`yuva:$armor:${ATES}`, `yuva:shadowknight-half-plate:${BUZ}`]);
  });
  it('kâğıt düşmanlar ve sim partileri 206 ile aynı', () => {
    const sayfalar: CharacterSheet[] = [];
    const topla = (o: unknown): void => {
      if (Array.isArray(o)) o.forEach(topla);
      else if (o && typeof o === 'object') { if ('baseScores' in o && 'classId' in o && 'itemNames' in o) sayfalar.push(o as CharacterSheet); else Object.values(o).forEach(topla); }
    };
    topla(kagitlar); topla(simPartiler);
    expect(sayfalar.length).toBeGreaterThan(30);
    for (const s of sayfalar) {
      const [a, b] = [206, 207].map((v) => withRuleVersion(v, () => combatantFromSheet(s, { id: 'A', ownerId: 'p1' })));
      expect(b, s.name).toEqual(a);
      expect(yuvaDuzelt(s).sheet, s.name).toBe(s);
    }
    expect(sayfalar.flatMap((s) => socketedStones(s).flatMap((x) => x.stones)).length).toBeGreaterThanOrEqual(10);
  });
});
