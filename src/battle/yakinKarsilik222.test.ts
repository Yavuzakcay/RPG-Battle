/**
 * Görev YAKIN-KARSILIK (kural sürümü 222): vurulunca verilen karşılıklar ve Ayaz Hilali kartındaki gibi; 221 ve altı aynen. Kilit:
 * kartı "5 ft içinden" yazan alt sınıf gücünde `besFt`, "yakın dövüş" yazan eşya gücünde `yakinDovus`, `saldiriAdi` gerçek bir atış.
 */
import { afterEach, describe, expect, it } from 'vitest';
import monk from '../../icerik/ek-monk.json';
import paladin from '../../icerik/ek-paladin.json';
import { applyPackSubclasses } from '../content/paket';
import { validatePack } from '../content/schema';
import { classData, items } from '../data';
import { tabanAdaylari } from '../rules/kusanma';
import { setDefaultRuleVersion } from './create';
import { kitArena, mid } from './k54bKit';
import { buyucu, esyaSahnesi, guc, o, opsiyon, zar, type Kahraman } from './metinKit';
import { replay } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import type { AttackOption, BattleEvent } from './types';
import { YAKIN_KARSILIK_VERSION } from './yakinKarsilikSurum';

const V = YAKIN_KARSILIK_VERSION, ONCE = V - 1;
afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); applyPackSubclasses([]); });
type P = Record<string, unknown> & { tur: string; tetik?: string; surumMax?: number; s218?: { kapali?: boolean }; s220?: Record<string, unknown>; s222?: Record<string, unknown> };
type Feat = { id: string; description?: { tr: string }; ilkeller?: P[] };

describe('alt sınıf: "5 ft içinden sana vuran"', () => {
  const GUC = [['paladin', 'fetih-yemini', paladin, 'psychic'], ['monk', 'isik-disiplini', monk, 'radiant']] as const;
  const club = (x: Partial<AttackOption> = {}): AttackOption => ({ label: 'Club', attackBonus: 40, damage: '10', damageType: 'bludgeoning', ranged: false, spell: false, tag: 'club', ...x });
  for (const [cls, sub, pack, tur] of GUC) {
    it(sub, () => {
      const karsilik = (surum: number, ft: 5 | 10, x: Partial<AttackOption> = {}) => {
        const p = validatePack({ ...pack, subclasses: (pack.subclasses as { id: string }[]).filter((s) => s.id === sub) }, { taken: classData.subclasses.map((s) => s.id).filter((q) => q !== sub), packs: [] });
        if (!p.ok) throw new Error(JSON.stringify(p.errors));
        applyPackSubclasses(p.pack.subclasses);
        const op = club({ ...(ft === 10 ? { reachFt: 10 } : {}), ...x });
        const r = kitArena({ cls, sub, level: 17, kuralSurumu: surum, enemy: { hp: 300, maxHp: 300, weaponOptions: [op] }, place: { B: o(ft === 5 ? 4 : 5, 3) } });
        r.state = { ...r.state, turnIndex: r.state.order.indexOf('B') };
        const e = r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option: op }, mid);
        expect(e.some((q) => q.type === 'attack_resolved' && q.hit)).toBe(true);
        return e.some((q) => 'targetId' in q && q.targetId === 'B' && JSON.stringify(q).includes(tur));
      };
      expect([karsilik(V, 5), karsilik(V, 10)]).toEqual([true, false]);
      expect([karsilik(ONCE, 5), karsilik(ONCE, 10)]).toEqual([true, true]);
      // Kart yakın dövüş demiyor: bitişikten atılan ok da karşılık görür.
      expect(karsilik(V, 5, { label: 'Bow', ranged: true, range: [80, 320] })).toBe(true);
    });
  }
  it('kilit: kartı "5 ft içinden" yazan karşılıkta `besFt` var', () => {
    const packs = Object.values(import.meta.glob('../../icerik/ek-*.json', { eager: true, import: 'default' })) as Array<{ subclasses: Array<{ features: Feat[] }> }>;
    const l = packs.flatMap((p) => p.subclasses).flatMap((s) => s.features).filter((f) => /5 ft içinden/.test(f.description?.tr ?? ''))
      .flatMap((f) => (f.ilkeller ?? []).filter((p) => ['yakinVuruldum', 'iskalandim'].includes(p.tetik ?? '')).map((p) => [f.id, p.s222?.besFt]));
    expect(l.sort()).toEqual([['gunes-kalkani', true], ['yenilmez-azap', true]]);
  });
});

/** Eşyaların (açık) karşılık ilkelleri, kart metniyle. */
const karsiliklar = () => items.flatMap((e) => {
  const x = e as unknown as { id: string; katalog?: { ozellikler?: Array<{ ad: string; metin: string }> }; paket?: Record<string, { ozellikler?: Array<{ ad: string; ilkeller: P[] }> }> };
  return Object.values(x.paket ?? {}).flatMap((v) => (v.ozellikler ?? []).flatMap((f) => f.ilkeller.filter((p) => ['yakinVuruldum', 'iskalandim'].includes(p.tetik ?? '') && (p.surumMax ?? 999) >= V && !p.s218?.kapali)
    .map((p) => ({ id: x.id, yakin: /yakın dövüş/.test(x.katalog?.ozellikler?.find((q) => q.ad === f.ad)?.metin ?? ''), var: p.s222?.yakinDovus === true }))));
});

describe('eşya: "yakın dövüş" isteyen karşılık', () => {
  const gmYag = (r: ReturnType<typeof esyaSahnesi>): string | undefined => r.yap({ type: 'place_surface', kind: 'oil', hexes: [o(4, 3)] }).hata;
  type Tur = 'kilic' | 'ok' | 'isin' | 'dokunus' | 'mm';
  const silah = (ad: string, uzak: boolean): AttackOption => ({ ...opsiyon(esyaSahnesi([], { sheet: { weapons: [{ name: ad }] } } as Kahraman, { surum: V }), ad.toLowerCase(), uzak), mastery: undefined });
  /** Bitişikteki B saldırır (19 isabet, 2 ıska); eşyanın karşılığı geldi mi. */
  const calisti = (id: string, surum: number, tur: Tur, saldiri: number) => {
    const e = items.find((i) => i.id === id)!, t = tabanAdaylari(e)[0], op = silah(tur === 'ok' ? 'Longbow' : 'Longsword', tur === 'ok');
    const r = esyaSahnesi(id, { level: 9, B: { ...buyucu(['Fire Bolt', 'Shocking Grasp', 'Magic Missile']), weaponOptions: [op], creatureType: 'undead' }, sheet: { itemNames: [e.name], weapons: t && e.bonus && 'weapon' in e.bonus ? [{ name: t, esya: e.name }] : [], ...(t ? { esyaTaban: { [e.name]: t } } : {}), kusanma: 1 } } as Kahraman, { surum });
    r.yama('A', { hp: 200, maxHp: 200 });
    if (id === 'cinderback-shield') { const s = guc(r, 'cinderback-shield/o1', { tetik: 'bonus' }); if (s.hata) throw new Error(s.hata); }
    // Sıcak Zırh yağ üstündeki saldırganı tutuşturur.
    if (id === 'scorched-iron-plate') { const y = gmYag(r); if (y) throw new Error(y); }
    r.state = { ...r.state, turnIndex: r.state.order.indexOf('B') };
    const rng = zar({ saldiri, kurtulma: 1, tepki: (q) => (q.reactorId === 'A' && q.options[0] ? { option: q.options[0].id } as never : null) });
    const buyu = { isin: 'Fire Bolt', dokunus: 'Shocking Grasp', mm: 'Magic Missile' }[tur as 'isin'];
    const s = r.yap(buyu ? { type: 'cast_spell', actorId: 'B', spellName: buyu, slotLevel: tur === 'mm' ? 1 : 0, targetId: 'A' } : { type: 'attack', actorId: 'B', targetId: 'A', option: op }, rng);
    if (s.hata) throw new Error(`${id} ${tur}: ${s.hata}`);
    const ad = JSON.stringify(s.events);
    const guclar = (e as unknown as { paket?: Record<string, { ozellikler: Array<{ ad: string; ilkeller: P[] }> }> }).paket;
    const adlar = Object.values(guclar ?? {}).flatMap((v) => v.ozellikler).filter((f) => f.ilkeller.some((p) => p.s222)).map((f) => f.ad);
    // Fire Bolt yağı kendisi tutuşturur: Sıcak Zırh'ın işareti sayılmaz.
    return s.events.some((q) => (id === 'soulmender-monk-vest' ? q.type === 'attack_resolved' && q.actorId === 'A' : false))
      || (id === 'scorched-iron-plate' ? (r.state.map!.zones ?? []).some((z) => z.surface === 'fire') && tur !== 'isin' : adlar.some((g) => ad.includes(g)) || ad.includes(`esya:${id}`) || ad.includes(`/${id}/`));
  };
  const liste = [...new Set(karsiliklar().filter((x) => x.var).map((x) => x.id))];
  it('bitişikten atılan ok, büyü ışını ve Magic Missile karşılık görmez; kılıç ve dokunuş büyüsü görür', () => {
    expect(liste).toHaveLength(13);
    for (const id of liste) {
      const bak = (surum: number, tur: Tur) => [19, 2].some((z) => calisti(id, surum, tur, z));
      expect([id, bak(V, 'kilic'), bak(V, 'dokunus'), bak(V, 'ok'), bak(V, 'isin'), bak(V, 'mm')]).toEqual([id, true, true, false, false, false]);
      expect([id, bak(ONCE, 'kilic'), bak(ONCE, 'ok')]).toEqual([id, true, true]);
    }
  });
  it('canavarın bitişikten attığı ok da karşılık görmez', () => {
    const dene = (surum: number, ranged: boolean) => {
      const r = esyaSahnesi('venomcarapace-scale', { level: 9 } as Kahraman, { surum });
      r.yama('A', { hp: 200, maxHp: 200 });
      r.yama('B', { attacks: [{ name: 'X', bonus: 40, damage: '1d6', damageDice: '1d6', damageType: 'piercing', ranged, ...(ranged ? { range: [80, 320] } : { reach: 5 }) }] as never });
      r.state = { ...r.state, turnIndex: r.state.order.indexOf('B') };
      const s = r.yap({ type: 'monster_attack', actorId: 'B', targetId: 'A', attackIndex: 0 }, zar({ saldiri: 19, tepki: (q) => (q.options[0] ? { option: q.options[0].id } as never : null) }));
      if (s.hata) throw new Error(s.hata);
      return s.events.some((e) => e.type === 'reaction_used' && e.actorId === 'A');
    };
    expect([dene(V, false), dene(V, true), dene(ONCE, false), dene(ONCE, true)]).toEqual([true, false, true, true]);
  });
  it('kilit: kartı "yakın dövüş" yazan her karşılıkta alan var, yazmayanda yok', () => {
    expect(karsiliklar().filter((x) => x.yakin !== x.var).map((x) => x.id)).toEqual([]);
  });
});

describe('Frostcrescent Greatsword', () => {
  const SU = Array.from({ length: 9 }, () => `...${'w'.repeat(8)}....`);
  const kur = (surum: number) => {
    const r = esyaSahnesi('frostcrescent-greatsword', { sheet: { itemNames: ['Frostcrescent Greatsword'], weapons: [{ name: 'Greatsword', esya: 'Frostcrescent Greatsword' }, { name: 'Longbow' }], kusanma: 1 } } as Kahraman, { surum, tiles: SU, place: { D: o(12, 8) } });
    const s = guc(r, 'frostcrescent-greatsword/o2', { tetik: 'bonus' });
    if (s.hata) throw new Error(s.hata);
    return r;
  };
  const dondu = (surum: number, f: 'hilal' | 'kilic' | 'yay') => {
    const r = kur(surum), bas = r.state;
    const s = f === 'hilal' ? guc(r, 'frostcrescent-greatsword/o2', { tetik: 'eylem' })
      : r.yap({ type: 'attack', actorId: 'A', targetId: 'B', option: opsiyon(r, f === 'yay' ? 'longbow' : 'greatsword', f === 'yay') }, zar({ saldiri: 19 }));
    if (s.hata) throw new Error(s.hata);
    expect(s.events.some((e) => e.type === 'attack_resolved' && e.hit)).toBe(true);
    expect(replay([{ type: 'battle_started', state: bas } as BattleEvent, ...s.events])).toEqual(r.state);
    return (r.state.map!.zones ?? []).filter((z) => z.surface === 'ice').length;
  };
  it('suyu yalnız hilal atışı dondurur; yüklüyken düz kılıç vuruşu ve başka silah değil', () => {
    expect([dondu(V, 'hilal'), dondu(V, 'kilic'), dondu(V, 'yay')]).toEqual([1, 0, 0]);
    expect([dondu(ONCE, 'hilal'), dondu(ONCE, 'kilic'), dondu(ONCE, 'yay')]).toEqual([1, 1, 1]);
  });
  it('10 ft yavaşlatma 228+ yalnız hilal atışında; 227 ve altında yüklüyken atılan her menzilli saldırıda', () => {
    const yavas = (surum: number, f: 'hilal' | 'yay') => {
      const r = kur(surum), bas = r.state;
      const s = f === 'hilal' ? guc(r, 'frostcrescent-greatsword/o2', { tetik: 'eylem' }) : r.yap({ type: 'attack', actorId: 'A', targetId: 'B', option: opsiyon(r, 'longbow', true) }, zar({ saldiri: 19, kurtulma: 1 }));
      if (s.hata) throw new Error(s.hata);
      expect(replay([{ type: 'battle_started', state: bas } as BattleEvent, ...s.events])).toEqual(r.state);
      return s.events.some((e) => e.type === 'effect_added' && e.targetId === 'B' && e.effect.speedFt === -10);
    };
    expect([yavas(228, 'hilal'), yavas(228, 'yay')]).toEqual([true, false]);
    expect([yavas(227, 'hilal'), yavas(227, 'yay')]).toEqual([true, true]);
  });
  it('kilit: `saldiriAdi` aynı özelliğin bir atışının adıdır', () => {
    const bag = items.flatMap((e) => Object.values((e as unknown as { paket?: Record<string, { ozellikler?: Array<{ ilkeller: P[] }> }> }).paket ?? {}).flatMap((v) => v.ozellikler ?? []));
    const l = bag.flatMap((f) => f.ilkeller.flatMap((p) => [p.s222, p.s228 as P['s222']]).filter((k) => k?.saldiriAdi).map((k) => f.ilkeller.some((q) => q.tur === 'ekSaldiri' && (q.silah as { ad?: string }).ad === k!.saldiriAdi)));
    expect(l).toEqual([true, true]);
  });
});
