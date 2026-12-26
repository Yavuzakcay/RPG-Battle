/**
 * Görev METIN-DUZELT PR F (kural sürümü 208): raporda kalan küçük eşya güçleri (`harita/belgeler/METIN-DENETIM-2.md` 2. bölümün sonu).
 * Her güç 207'de eskisi gibi, 208'de kartındaki gibi.
 */
import { afterEach, describe, expect, it } from 'vitest';
import type { CharacterSheet } from '../rules/stats';
import { setDefaultRuleVersion } from './create';
import { METIN_DUZELT5_VERSION } from './metinDuzelt5Surum';
import { buyucu, esyaSahnesi, guc, hasarlar, isabet, o, olay, vur, zar, type Kahraman, type Kur, type Sahne, type Zarlar } from './metinKit';
import { darkvisionOf } from './maprules';
import { forcedMove } from './motion';
import { moveCostFn } from './movement';
import { wardTeleportEvents } from './possession';
import { CURRENT_RULES } from './ruleVersion';
import { applyEvents } from './reduce';
import type { ActiveEffect, AttackOption, BattleEvent } from './types';

const V = METIN_DUZELT5_VERSION, ONCE = V - 1;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
const iki = <T>(f: (surum: number) => T): [T, T] => [f(ONCE), f(V)];
const S = (id: string | string[], surum: number, k: Kahraman = {}, x: Partial<Kur> = {}) => esyaSahnesi(id, { cls: 'fighter', ...k }, { surum, ...x });
const ZIRH = 'kaltakkirans-paladin-armor';
/** Hex'in zırhına kaynaşmış taş(lar). */
const tasli = (v: number, taslar: string[], k: Kahraman = {}) => S(ZIRH, v, { cls: 'paladin', ...k, sheet: { armorName: 'Plate Armor', yuvalar: { [ZIRH]: taslar }, ...k.sheet } as Partial<CharacterSheet> });
const PALA = { label: 'Scimitar', weaponId: 'scimitar', attackBonus: 8, damage: '1d6+3', damageType: 'slashing', ranged: false, spell: false, tag: 'scimitar', ability: 'dex' } as unknown as AttackOption;
const YAY = { ...PALA, label: 'Shortbow', weaponId: 'shortbow', tag: 'shortbow', ranged: true, normalRange: 80, longRange: 320, damageType: 'piercing' } as unknown as AttackOption;
const dusmanVurur = (r: Sahne, option = PALA, id = 'B', z: Zarlar = { saldiri: 19 }) => { if (r.sira() !== id) r.turaGel(id); r.taze(id); const s = r.yap({ type: 'attack', actorId: id, targetId: 'A', option }, zar(z)); if (s.hata) throw new Error(s.hata); return s; };
const at = (r: Sahne, wid: string, z: Zarlar = {}, hedef = 'B') => { const s = vur(r, wid, z, hedef); if (s.hata) throw new Error(s.hata); return s; };
const buyu = (r: Sahne, spellName: string, x: Record<string, unknown> = {}, hedef = 'B', z: Zarlar = {}) => { const s = r.yap({ type: 'cast_spell', actorId: 'A', spellName, targetId: hedef, ...x } as never, zar(z)); if (s.hata) throw new Error(s.hata); return s; };
const ALAN = { slotLevel: 1, targetId: undefined, targetHex: o(4, 3) };
const etki = (r: Sahne, id: string, ad: RegExp) => (r.c(id).effects ?? []).filter((e) => ad.test(e.name) || ad.test(e.id));
const zemin = (r: Sahne, harf: string) => { r.state = { ...r.state, map: { ...r.state.map!, tiles: r.state.map!.tiles.map((t) => harf.repeat(t.length)) } }; };
const ver = (r: Sahne, ...ev: BattleEvent[]) => { r.state = applyEvents(r.state, ev); };
const yanma = (id: string): BattleEvent => ({ type: 'effect_added', targetId: id, effect: { id: 'yanma', name: 'Burning', sourceId: 'B', ongoing: { dice: '1d4', type: 'fire', extinguish: true } } as never });
const icer = (r: Sahne, id: string) => { r.yama('A', { consumables: { [id]: 1 } }); const s = r.yap({ type: 'use_item', actorId: 'A', itemId: id, targetId: 'A' } as never); if (s.hata) throw new Error(s.hata); return s; };

describe('kaygan zemin', () => {
  const kaydir = (r: Sahne) => { r.yap({ type: 'place_surface', kind: 'ice', hexes: [o(3, 4)] } as never); const s = r.yap({ type: 'move', actorId: 'A', to: o(3, 4) } as never, zar({ kurtulma: 1, kontrol: 1 })); return [s.hata, r.c('A').conditions.includes('Prone')]; };
  it('çiviler, Ayaz taşı (tılsım) ve Buz Kalbi: buzda kaymaz; oluşan buz yavaşlatmaz', () => {
    for (const kur of [(v: number) => S('frostspike-boots', v, { cls: 'wizard' }), (v: number) => S('frost-sigil-stone', v, { cls: 'wizard' }), (v: number) => tasli(v, ['frost-heart'])]) expect(iki((v) => kaydir(kur(v)))).toEqual([[undefined, true], [undefined, false]]);
    expect(iki((v) => { const r = tasli(v, ['frost-heart']); r.yap({ type: 'place_surface', kind: 'ice', hexes: [o(3, 4)] } as never); return moveCostFn(r.state, r.c('A'))(o(3, 4), o(3, 3)); })).toEqual([2, 1]);
  });
  it('Karanlık Denge: buz, yağ, gres, ağ ve Entangle ne yavaşlatır ne devirir', () => {
    const adim = (v: number, kind: string) => { const r = S('darkstep-boots', v, { cls: 'wizard' }); r.yap({ type: 'place_surface', kind, hexes: [o(3, 4)] } as never); const m = moveCostFn(r.state, r.c('A'))(o(3, 4), o(3, 3)); r.yap({ type: 'move', actorId: 'A', to: o(3, 4) } as never, zar({ kurtulma: 1, kontrol: 1 })); return [m, r.c('A').conditions.includes('Prone')]; };
    for (const k of ['ice', 'oil', 'slick']) expect(adim(V, k), k).toEqual([1, false]);
    expect(adim(ONCE, 'oil')[1]).toBe(true);
    const alan = (v: number, spell: string) => { const r = S('darkstep-boots', v, { cls: 'wizard' }); r.yama('B', { spellNames: [spell], spellSlots: [4, 4, 4], spellSaveDc: 16, spellMod: 4, level: 9 } as never); r.turaGel('B');
      const s = r.yap({ type: 'cast_spell', actorId: 'B', spellName: spell, slotLevel: spell === 'Web' ? 2 : 1, targetHex: o(3, 3) } as never, zar({ kurtulma: 1 })); if (s.hata) throw new Error(s.hata); r.turaGel('A', zar({ kurtulma: 1 }));
      return r.c('A').conditions.some((c) => c === 'Prone' || c === 'Restrained') || (r.c('A').effects ?? []).some((e) => e.grants?.includes('Restrained')); };
    for (const s of ['Grease', 'Entangle']) expect(iki((v) => alan(v, s)), s).toEqual([true, false]);
    expect(alan(V, 'Web')).toBe(false);
  });
});

describe('sana işlemez', () => {
  it('Burning bağışıklığı: Cehennem Plakası, Kor Çekirdeği, Taş Deri İksiri', () => {
    const yanar = (r: Sahne) => { ver(r, yanma('A')); return etki(r, 'A', /Burning/).length; };
    expect(iki((v) => yanar(S('hellforge-plate', v, { sheet: { armorName: 'Plate Armor' } })))).toEqual([1, 0]);
    expect(iki((v) => yanar(tasli(v, ['ember-core'])))).toEqual([1, 0]);
    expect(iki((v) => { const r = S([], v); icer(r, 'stoneskin-draught'); return yanar(r); })).toEqual([1, 0]);
  });
  it('Taş Deri İksiri: kalan geçici can etkiyle biter; araya daha büyüğü girerse o kalır', () => {
    const son = (v: number, araya = 0) => { const r = S([], v); icer(r, 'stoneskin-draught'); const ilk = r.c('A').tempHp; if (araya) ver(r, { type: 'temp_hp', targetId: 'A', amount: araya, label: 'x' }); for (let i = 0; i < 4; i++) r.turaGel('A'); return [ilk, r.c('A').tempHp ?? 0]; };
    expect(iki((v) => son(v))).toEqual([[20, 20], [20, 0]]);
    expect(son(V, 30)).toEqual([20, 30]);
  });
  it('Mezar Küresi: en yüksek can düşmez, iyileşme engellenmez', () => {
    const dene = (v: number) => { const r = tasli(v, ['sepulcher-orb']); const tam = r.c('A').maxHp; ver(r, { type: 'max_hp_drained', targetId: 'A', amount: 10, label: 'x' }, { type: 'effect_added', targetId: 'A', effect: { id: 'nh', name: 'Chill', sourceId: 'B', noHeal: true } as never }); return [tam - r.c('A').maxHp, etki(r, 'A', /Chill/).length]; };
    expect(iki(dene)).toEqual([[10, 1], [0, 0]]);
  });
  it('Çözünme Damlası: aşındırma AC düşürmez; Slow (büyü) işler', () => {
    const dene = (v: number) => { const r = tasli(v, ['dissolution-drop']); ver(r, { type: 'effect_added', targetId: 'A', effect: { id: 'as', name: 'Aşındı', sourceId: 'B', ac: -2 } as never }, { type: 'effect_added', targetId: 'A', effect: { id: 'sl', name: 'Slow', sourceId: 'B', ac: -2, slowed: true } as never }); return [etki(r, 'A', /Aşındı/).length, etki(r, 'A', /Slow/).length]; };
    expect(iki(dene)).toEqual([[1, 1], [0, 1]]);
  });
  it('Rezonans Mührü: Thunderwave itmez, Shove iter', () => {
    const dene = (v: number) => { const r = tasli(v, ['resonance-seal']); r.yama('B', { spellNames: ['Thunderwave'], spellSlots: [4], spellSaveDc: 25, spellMod: 4, level: 9 } as never); r.turaGel('B'); const s = r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Thunderwave', slotLevel: 1, targetHex: o(3, 3) } as never, zar({ kurtulma: 1 })); if (s.hata) throw new Error(s.hata);
      return [olay(s, 'pushed').filter((e) => e.targetId === 'A').length > 0, forcedMove(r.state, 'A', 'push', 10, 'B', zar(), { origin: r.c('B').pos! }).length > 0]; };
    expect(iki(dene)).toEqual([[true, true], [false, true]]);
  });
  it('Boşluk Kırığı: isteği dışında ışınlanmaz (Magic Circle ışınlanmayı geri çeviremez)', () => {
    const dene = (v: number) => { const r = tasli(v, ['void-fracture']); r.yama('A', { creatureType: 'fey', saves: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: -10 } });
      r.state = { ...r.state, map: { ...r.state.map!, zones: [{ id: 'z', spellId: 'magic-circle', name: 'Magic Circle', casterId: 'B', side: 'enemies', dc: 15, slotLevel: 3, hexes: [o(3, 3)], ward: { kind: 'circle', types: ['fey'] } } as never] } };
      return wardTeleportEvents(r.state, [{ type: 'teleported', actorId: 'A', from: o(7, 7), to: o(3, 3), label: 'x' }], zar({ kurtulma: 1 })).filter((e) => e.type === 'teleported').length; };
    expect(iki(dene)).toEqual([1, 0]);
  });
  it('Kale Plakası: uzun atlama yok, yürüme serbest', () => {
    expect(iki((v) => { const r = S('verdigris-bastion-plate', v, { sheet: { armorName: 'Plate Armor' } }); return [r.yap({ type: 'jump', actorId: 'A', to: o(3, 5) } as never).hata, r.yap({ type: 'move', actorId: 'A', to: o(3, 4) } as never).hata]; }))
      .toEqual([[undefined, undefined], ['Bu zırhla uzun atlama yapılamaz.', undefined]]);
  });
});

describe('sonraki ilk büyü', () => {
  const ESYA: Array<[string, Kahraman, (r: Sahne) => unknown]> = [
    ['focus-surge-helm', { cls: 'wizard', silah: 'Quarterstaff' }, (r) => at(r, 'quarterstaff')],
    ['embercrown-hood', { cls: 'wizard' }, (r) => buyu(r, 'Fire Bolt')],
    ['stormsong-hat', { cls: 'wizard' }, (r) => buyu(r, 'Shocking Grasp')]];
  it.each(ESYA)('%s: ek ilk büyüden sonra biter', (id, k, tetik) => {
    const dc = (v: number) => { const r = S(id, v, { level: 9, ...k, sheet: { spellNames: ['Fire Bolt', 'Shocking Grasp', 'Ice Knife', 'Poison Spray', 'Burning Hands', 'Grease'], ...k.sheet } as never });
      const taban = r.c('A').spellSaveDc!; tetik(r); r.turaGel('A');
      return [1, 2].map(() => { r.taze('A'); r.yama('A', { traitTurns: { x: 'x' } as never }); return (olay(buyu(r, 'Grease', ALAN), 'save_resolved')[0]?.dc ?? 0) - taban; }); };
    const [eski, yeni] = iki(dc);
    expect(eski![0]).toBeGreaterThan(0); expect(eski![1]).toBe(eski![0]);
    expect(yeni).toEqual([eski![0], 0]);
  });
  it('cantrip de ilk büyüdür', () => {
    const r = S('focus-surge-helm', V, { cls: 'wizard', silah: 'Quarterstaff', sheet: { spellNames: ['Fire Bolt'] } as never });
    at(r, 'quarterstaff'); r.turaGel('A'); expect(etki(r, 'A', /Odak/)).toHaveLength(1); buyu(r, 'Fire Bolt'); expect(etki(r, 'A', /Odak/)).toHaveLength(0);
    // Silahla vurmak ek bitirmez, yeniden kazandırır.
    r.turaGel('A'); at(r, 'quarterstaff'); expect(etki(r, 'A', /Odak/)).toHaveLength(1);
  });
});

describe('vuruşlar', () => {
  it('Kara Alev Yargısı ve Kara Alev Kesiği: en yüksek can düşer', () => {
    const yargi = (v: number) => { const r = S('blackflame-oathblade', v, { silah: 'Greatsword' }); const s = guc(r, 'blackflame-oathblade/o1'); if (s.hata) throw new Error(s.hata); const nek = isabet(s).flatMap((e) => (e.type === 'attack_resolved' ? e.extra ?? [] : [])).filter((x) => x.type === 'necrotic').reduce((a, x) => a + x.applied, 0); return [nek, 300 - r.c('B').maxHp]; };
    const [e, y] = iki(yargi); expect(e![1]).toBe(0); expect(y![0]).toBeGreaterThan(0); expect(y![1]).toBe(y![0]);
    const kesik = (v: number, kurtulma: number) => { const r = tasli(v, ['sepulcher-orb'], { B: { saves: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 } } }); const s = guc(r, 'sepulcher-orb/o1', { hedef: null, to: o(4, 3), z: { kurtulma } }); if (s.hata) throw new Error(s.hata); const d = olay(s, 'save_resolved').find((x) => x.targetId === 'B')!.appliedDamage; return [Math.floor(d / 2), 300 - r.c('B').maxHp]; };
    expect(kesik(ONCE, 1)[1]).toBe(0); const k = kesik(V, 1); expect(k[1]).toBe(k[0]); expect(k[1]).toBeGreaterThan(0); expect(kesik(V, 20)[1]).toBe(0);
  });
  it('Dönen İnfaz: üç isabette 10 ft iter, biri ıskalarsa itmez', () => {
    const dene = (v: number, saldiri: number) => { const r = S('corkscrew-executioner-sword', v, { silah: 'Greatsword' }); const s = guc(r, 'corkscrew-executioner-sword/o1', { z: { saldiri } }); if (s.hata) throw new Error(s.hata); return olay(s, 'pushed').length > 0; };
    expect(iki((v) => [dene(v, 15), dene(v, 2)])).toEqual([[false, false], [true, false]]);
  });
  it('Işık İşareti: hedefe ilk saldırı, dostun saldırısı da olsa, avantajlı; sonra biter', () => {
    const dene = (v: number) => { const r = S('skylight-longbow', v, { silah: 'Longbow' }, { place: { B: o(9, 3), C: o(9, 4) } }); at(r, 'longbow'); r.yama('C', { weaponOptions: [PALA] }); r.turaGel('C');
      return [1, 2].map(() => { r.taze('C'); return isabet(r.yap({ type: 'attack', actorId: 'C', targetId: 'B', option: PALA }))[0]?.mode; }); };
    expect(iki(dene)).toEqual([['normal', 'normal'], ['advantage', 'normal']]);
  });
  it('Odak Yıkan: konsantrasyon DC +2, zar aynı', () => {
    const dc = (v: number) => { const r = S('spellbreaker-battleaxe', v, { silah: 'Battleaxe', B: { concentration: { spellName: 'Bless' } as never } }); const s = at(r, 'battleaxe'); return isabet(s).flatMap((e) => (e.type === 'attack_resolved' ? e.effects ?? [] : [])).flatMap((x) => (x.kind === 'concentration' ? [x.dc] : []))[0]; };
    const [e, y] = iki(dc); expect(y).toBe(e! + 2);
  });
  it('Sağlam Oyuncak: ok da sayılır, geçici can 30\'a dek birikir', () => {
    const dene = (v: number, option: AttackOption) => { const r = S('champions-crag-harness', v, { cls: 'barbarian', level: 11 }, option.ranged ? { place: { B: o(8, 3) } } : {}); const s = guc(r, 'champions-crag-harness/o5'); if (s.hata) throw new Error(s.hata); r.turaGel('B');
      let t = 0;
      return Array.from({ length: 9 }, () => { const e = olay(dusmanVurur(r, option, 'B', { saldiri: 19, hasar: 'min' }), 'attack_resolved')[0]!; t = Math.max(0, t - e.appliedDamage); const y = r.c('A').tempHp ?? 0, ek = y - t; t = y; return ek; }).slice(0, 2).concat(t); };
    expect(dene(ONCE, YAY)).toEqual([0, 0, 0]);
    for (const w of [YAY, PALA]) { const [a, b, son] = dene(V, w); expect([a, b]).toEqual([10, 10]); expect(son).toBe(30); }
  });
  it('10 taşlı Hükümdar Vuruşu direnci yok sayar', () => {
    const TASLAR = ['ember-core', 'frost-heart', 'storm-spire', 'blinding-sun-shard', 'whisper-crystal', 'void-fracture', 'venom-essence', 'sepulcher-orb', 'dissolution-drop', 'resonance-seal'];
    const dene = (v: number, taslar: string[]) => { const r = tasli(v, taslar, { level: 20, sheet: { weapons: [{ name: 'Longsword' }] } as never, B: { resistances: ['fire', 'cold', 'lightning', 'thunder', 'radiant', 'psychic', 'force', 'poison', 'necrotic', 'acid'] } }); return hasarlar(at(r, 'longsword'), /Hükümdar/).join(); };
    const [e, y] = iki((v) => dene(v, TASLAR)); expect(Number(y!.split(':')[1])).toBe(2 * Number(e!.split(':')[1]));
    const bes = iki((v) => dene(v, TASLAR.slice(0, 5))); expect(bes[0]).toBe(bes[1]);
  });
  it('Buzul Kaplama Yağı: ilk silaha bağlanır, her isabette işler, yavaşlatır, suyu dondurur', () => {
    const dene = (v: number, su = false) => { const r = S([], v, { cls: 'fighter', level: 11, sheet: { weapons: [{ name: 'Longsword' }, { name: 'Dagger' }] } as never }); if (su) r.yap({ type: 'place_surface', kind: 'water', hexes: [o(4, 3)] } as never); icer(r, 'hoarfrost-coating'); r.taze('A');
      const ilk = hasarlar(at(r, 'longsword'), /Hoarfrost/).length, yavas = etki(r, 'B', /Hoarfrost/).map((e: ActiveEffect) => e.speedFt)[0]; const ikinci = hasarlar(at(r, 'longsword'), /Hoarfrost/).length; r.taze('A'); const baska = hasarlar(at(r, 'dagger'), /Hoarfrost/).length;
      return [ilk, yavas, ikinci, baska, (r.state.map?.zones ?? []).filter((z) => z.surface === 'ice').length]; };
    expect(iki((v) => dene(v))).toEqual([[1, undefined, 0, 0, 0], [1, -10, 1, 0, 0]]);
    expect(dene(V, true)[4]).toBe(1);
  });
  it('Zehir Özü: Veba Bulutu zehir direncini yok sayar; bağışıklık kalır', () => {
    const dene = (v: number, B: Kahraman['B']) => { const r = tasli(v, ['venom-essence'], { B }); const s = guc(r, 'venom-essence/o1', { hedef: null, to: o(4, 3) }); if (s.hata) throw new Error(s.hata); return olay(s, 'save_resolved').find((x) => x.targetId === 'B')?.appliedDamage; };
    const [e, y] = iki((v) => dene(v, { resistances: ['poison'] })); expect(y).toBe(dene(V, {})); expect(e).toBe(Math.floor(y! / 2)); expect(dene(V, { immunities: ['poison'] })).toBe(0);
  });
  it('Kızıl Bedel: alan büyüsünde hedef başına +2', () => {
    const dene = (v: number, kurtulma: number) => { const r = S('crimson-fiend-plate', v, { cls: 'paladin', sheet: { armorName: 'Plate Armor' } }); r.yama('A', buyucu(['Burning Hands'])); return olay(buyu(r, 'Burning Hands', ALAN, 'B', { kurtulma }), 'save_resolved').find((x) => x.targetId === 'B')?.appliedDamage ?? 0; };
    const [e, y] = iki((v) => dene(v, 1)); expect(y).toBe(e! + 2);
  });
});

describe('destek ve kaynak', () => {
  it('Kanat Muskası: karanlık görüş kendi menziline +30 ft', () => {
    expect(iki((v) => ['human', 'dwarf'].map((raceId) => { const r = S('dreadwing-charm', v, { sheet: { raceId } }); return darkvisionOf(r.c('A')); }))).toEqual([[30, 120], [30, 150]]);
  });
  it('Paylaşılan Moral: Bardic Inspiration ya da dosta iyileştirme büyüsü; kendini iyileştirmek saymaz', () => {
    const dene = (v: number, f: (r: Sahne) => void) => { const r = S('minstrels-favor-jerkin', v, { cls: 'bard', sheet: { armorName: 'Leather Armor', spellNames: ['Healing Word', 'Cure Wounds'] } as never }); r.yama('A', { hp: 5 }); f(r); return r.c('A').tempHp ?? 0; };
    const ilham = (r: Sahne) => { const f = (r.c('A').features ?? []).find((q) => /inspiration/i.test(q.key)); const s = r.yap({ type: 'use_feature', actorId: 'A', feature: f!.key, targetId: 'C' }); if (s.hata) throw new Error(s.hata); };
    expect(iki((v) => [dene(v, ilham), dene(v, (r) => buyu(r, 'Cure Wounds', { slotLevel: 1 }, 'C')), dene(v, (r) => buyu(r, 'Cure Wounds', { slotLevel: 1 }, 'A'))])[1]).toEqual([5, 5, 0]);
    expect(dene(ONCE, ilham)).toBe(0);
  });
  it('Zümrüt Çay: eylem de bonus eylem de harcamaz', () => {
    expect(iki((v) => { const r = S([], v); r.taze('A'); icer(r, 'emerald-tea-brew'); const e = r.c('A').economy; return [e.action, e.bonus]; })).toEqual([[false, true], [false, false]]);
  });
});
