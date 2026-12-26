/**
 * Görev METIN-DUZELT PR D (kural sürümü 204): raporda kalan eşya güçleri var olan kancalarla (`harita/belgeler/METIN-DENETIM-2.md`).
 * Her güç 203'te eskisi gibi, 204'te kartındaki gibi.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { DEMO_SHEETS } from '../demo';
import { itemResources, rechargeItems } from '../rules/itemCharges';
import type { CharacterSheet } from '../rules/stats';
import { setDefaultRuleVersion } from './create';
import { effectiveAc } from './divine';
import { fall } from './fall';
import { METIN_DUZELT4_VERSION } from './metinDuzelt4Surum';
import { esyaAdi, esyaSahnesi, guc, hasarlar, isabet, o, olay, opsiyon, vur, zar, type Kahraman, type Kur, type Sahne, type Zarlar } from './metinKit';
import { forcedMove } from './motion';
import { jumpRangeFeet, moveCostFn } from './movement';
import { CURRENT_RULES } from './ruleVersion';
import type { ActiveEffect, AttackOption } from './types';

const V = METIN_DUZELT4_VERSION, ONCE = V - 1;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
const iki = <T>(f: (surum: number) => T): [T, T] => [f(ONCE), f(V)];
const S = (id: string | string[], surum: number, k: Kahraman = {}, x: Partial<Kur> = {}) => esyaSahnesi(id, { cls: 'fighter', ...k }, { surum, ...x });
const PALA = { label: 'Scimitar', weaponId: 'scimitar', attackBonus: 8, damage: '1d6+3', damageType: 'slashing', ranged: false, spell: false, tag: 'scimitar', ability: 'dex' } as unknown as AttackOption;
/** B, A'ya vurur (19 isabet, 2 ıska). */
const bVurur = (r: Sahne, z: Zarlar = { saldiri: 19 }) => {
  if (r.sira() !== 'B') r.turaGel('B');
  r.taze('B');
  return r.yap({ type: 'attack', actorId: 'B', targetId: 'A', option: PALA }, zar(z));
};
const buyu = (r: Sahne, spellName: string, x: Record<string, unknown> = {}, hedef = 'B') => {
  const s = r.yap({ type: 'cast_spell', actorId: 'A', spellName, targetId: hedef, ...x } as never, zar());
  if (s.hata) throw new Error(s.hata);
  return s;
};
const ALAN = { slotLevel: 1, targetId: undefined, targetHex: o(4, 3) };
const dcOf = (r: Sahne) => olay(buyu(r, 'Burning Hands', ALAN), 'save_resolved')[0]?.dc;
const zeminler = (r: Sahne) => (r.state.map?.zones ?? []).map((z) => z.surface).filter(Boolean).sort();
const yuzey = (r: Sahne, kind: string, hexes = [o(4, 3)]) => r.yap({ type: 'place_surface', kind, hexes } as never);
/** Bütün haritayı tek zemin harfi yapar. */
const zemin = (r: Sahne, harf: string) => { r.state = { ...r.state, map: { ...r.state.map!, tiles: r.state.map!.tiles.map((t) => harf.repeat(t.length)) } }; };
const etki = (r: Sahne, id: string, ad: RegExp) => (r.c(id).effects ?? []).filter((e) => ad.test(e.name) || ad.test(e.id));
/** Beceri eki: [sayı, avantaj]; koşullu pasifler ilk komutla yerleşir. */
const beceri = (r: Sahne, b: string) => { r.yap({ type: 'dodge', actorId: 'A' }); const fx = r.c('A').effects ?? [];
  return [fx.reduce((n, e) => n + (e.skillPlus136?.[b] ?? 0), 0), fx.some((e) => e.checkAdvSkill?.some((q) => q.skill === b))]; };

describe('silahlar', () => {
  const at = (r: Sahne, wid: string, z: Zarlar = {}) => { const s = vur(r, wid, z); if (s.hata) throw new Error(s.hata); return s; };

  it('Dev Kıran: Large ve üstü hedefi turda bir devirmeye zorlar, Medium hedefi devirmez', () => {
    const dene = (v: number, size: 'M' | 'L') => { const r = S('giantbreaker-blade', v, { silah: 'Greatsword', B: { size } }); at(r, 'greatsword'); return r.c('B').conditions.includes('Prone'); };
    expect(iki((v) => [dene(v, 'L'), dene(v, 'M')])).toEqual([[false, false], [true, false]]);
  });
  it('Fırtına Damgası INT ile de vurur; Kızıl Fısıltı yarı canda avantaj aramaz; Ölüm Perisi Yayı korkana +2', () => {
    expect(iki((v) => opsiyon(S('stormbrand', v, { silah: 'Longsword', scores: { str: 10, dex: 10, int: 18 } }), 'longsword').attackBonus)).toEqual([6, 10]);
    const fisilti = (v: number, hp: number) => hasarlar(at(S('crimson-whisper', v, { cls: 'rogue', silah: 'Shortsword', B: { hp } }), 'shortsword'), /Crimson Whisper/);
    expect(iki((v) => [fisilti(v, 100), fisilti(v, 290)])).toEqual([[[], []], [['piercing:2'], []]]);
    const yay = (v: number, conditions: string[]) => isabet(at(S('banshees-wail-shortbow', v, { silah: 'Shortbow', B: { conditions } }, { place: { B: o(8, 3) } }), 'shortbow'))[0]?.total;
    expect(iki((v) => (yay(v, ['Frightened']) ?? 0) - (yay(v, []) ?? 0))).toEqual([0, 2]);
  });
  it('beceri ekleri: pusu kılıcı, gece hançeri, zırhlar, başlık, kalkan ve Gölge taşı (tılsım)', () => {
    const KART: Array<[string, Kahraman, string, [number, boolean]]> = [
      ['ambushers-shortsword', { silah: 'Shortsword' }, 'perception', [0, true]], ['nightscout-dagger', { silah: 'Dagger' }, 'stealth', [0, true]],
      ['ravenwing-leather', { sheet: { armorName: 'Studded Leather Armor' } }, 'stealth', [0, true]], ['spidersilk-armor', { sheet: { armorName: 'Studded Leather Armor' } }, 'stealth', [1, false]],
      ['scarlet-scout-leather', { sheet: { armorName: 'Studded Leather Armor' } }, 'stealth', [1, false]], ['briarwander-hide', { sheet: { armorName: 'Chain Shirt' } }, 'nature', [1, false]],
      ['shadowtracker-hood', {}, 'perception', [2, false]], ['shadecloak-greatshield', { sheet: { shield: true } }, 'perception', [0, true]], ['umbral-sigil-stone', {}, 'stealth', [2, false]]];
    for (const [id, k, b, son] of KART) expect(iki((v) => beceri(S(id, v, k), b)), id).toEqual([[0, false], son]);
  });
  it('Akkor Asa: sınırsız Fire Bolt ve büyü saldırısına +1; Uyumlu Meç: CHA 10 olanda da en az +1', () => {
    expect(iki((v) => { const c = S('incandescent-ember-staff', v, { cls: 'wizard', silah: 'Quarterstaff' }).c('A'); return [c.spellNames.includes('Fire Bolt'), c.spellAttack]; })).toEqual([[false, 6], [true, 7]]);
    const mec = (v: number, cha: number) => { const r = S('harmonic-rapier', v, { silah: 'Rapier', scores: { cha } }); guc(r, 'harmonic-rapier/o2'); return hasarlar(at(r, 'rapier'), /Uyumlu Tını/); };
    expect(iki((v) => [mec(v, 10), mec(v, 16)])).toEqual([[['piercing:0'], ['piercing:3']], [['piercing:1'], ['piercing:3']]]);
  });
  it('Ayaz Hilali Attack eyleminin saldırıları yerine; Tirbuşon üç vuruşta delici + 1d4 kuvvet', () => {
    const hilal = (v: number) => { const r = S('frostcrescent-greatsword', v, { silah: 'Greatsword' }, { place: { B: o(8, 3) } }); guc(r, 'frostcrescent-greatsword/o2', { tetik: 'bonus' });
      return [1, 2, 3].filter(() => !guc(r, 'frostcrescent-greatsword/o2', { tetik: 'eylem' }).hata).length; };
    expect(iki(hilal)).toEqual([1, 2]);
    const infaz = (v: number) => { const r = S('corkscrew-executioner-sword', v, { silah: 'Greatsword' }, { place: { B: o(6, 3) } }); const s = guc(r, 'corkscrew-executioner-sword/o1');
      const ozet = isabet(s).map((e) => [e.damageType, (e.extra ?? []).map((x) => x.type).join()].join('+')); r.son(); return [ozet, etki(r, 'A', /Dönen/).length]; };
    expect(iki(infaz)).toEqual([[Array(3).fill('slashing+'), 0], [Array(3).fill('piercing+force'), 0]]);
  });
  it('Altın Duruş Prone olmaz; Kurdele Kırbaç tek saldırıda 15 ft uzar', () => {
    const durus = (v: number) => { const r = S('golden-poise-greatsword', v, { silah: 'Greatsword', B: { modifiers: { str: 9, dex: 0, con: 0, int: 0, wis: 0, cha: 0 } } }); guc(r, 'golden-poise-greatsword/o1'); r.turaGel('B');
      r.yap({ type: 'shove', actorId: 'B', targetId: 'A', effect: 'prone' }, zar({ kurtulma: 1 })); return r.c('A').conditions.includes('Prone'); };
    expect(iki(durus)).toEqual([true, false]);
    const kirbac = (v: number) => { const r = S('ribbon-whip-blade', v, { silah: 'Whip' }, { place: { B: o(6, 3) } }); guc(r, 'ribbon-whip-blade/o1'); const ilk = !vur(r, 'whip').hata; r.taze('A'); return [ilk, !vur(r, 'whip').hata]; };
    expect(iki(kirbac)).toEqual([[false, false], [true, false]]);
  });
  it('Fırtına Üç Dişlisi ve Fırtına Kanat Pelerini: düşme hasarı yarı', () => {
    for (const id of ['tempest-trident', 'stormwing-cloak']) expect(iki((v) => [10, 30].map((ft) => fall(S(id, v).state, 'A', ft, 'push' as never, zar()).flatMap((e) => (e.type === 'map_effect' && e.damage ? [e.damage.applied] : []))[0])), id).toEqual([[3, 9], [1, 4]]);
  });
  it('Gök Işığı Yayı: işaretlenen hedefe yalnız sonraki saldırı avantajlı', () => {
    const at2 = (v: number) => { const r = S('skylight-longbow', v, { silah: 'Longbow' }, { place: { B: o(9, 3) } }); r.yama('A', { resources: { ...r.c('A').resources, 'pk-esya-skylight-longbow-skylight-longbow': 1 } });
      return [1, 2, 3].map(() => { r.taze('A'); return isabet(vur(r, 'longbow'))[0]?.mode; }); };
    expect(iki(at2)).toEqual([['normal', 'normal', 'normal'], ['normal', 'advantage', 'normal']]);
  });
});

describe('zırhlar, cübbeler, kalkanlar', () => {
  it('Yosun Zırhı ve Spor Bekçisi: büyü DC +1; Örs Zırhı: azami can +10; Kaptan Ceketi: 8 geçici can; Kedi Tuniği: uzun atlama +5 ft', () => {
    for (const id of ['mossmantle-armor', 'sporewarden-leather']) expect(iki((v) => S(id, v, { cls: 'druid', sheet: { armorName: 'Studded Leather Armor' } }).c('A').spellSaveDc), id).toEqual([14, 15]);
    expect(iki((v) => S('dwarven-anvil-splint', v, { sheet: { armorName: 'Plate Armor' } }).c('A').maxHp)).toEqual([76, 86]);
    expect(iki((v) => { const r = S('corsair-captains-coat', v, { sheet: { armorName: 'Studded Leather Armor' } }); r.yama('A', { hp: 1 }); bVurur(r); return [r.c('A').hp, r.c('A').tempHp ?? 0]; })).toEqual([[1, 0], [1, 8]]);
    expect(iki((v) => { const r = S('nimble-cat-tunic', v); return jumpRangeFeet(r.c('A'), true, r.state); })).toEqual([18, 23]);
  });
  it('Kavrulmuş Demir ve Kor Siperi: saldırganın altındaki yağ tutuşur (siper ıskada da), yüzey yoksa alev çıkmaz', () => {
    const kos = (v: number, id: string, k: Kahraman, yag: boolean, saldiri: number) => { const r = S(id, v, k); if (id === 'cinderback-shield') guc(r, 'cinderback-shield/o1'); if (yag) yuzey(r, 'oil'); bVurur(r, { saldiri }); return zeminler(r).includes('fire'); };
    const PLAKA: Kahraman = { sheet: { armorName: 'Splint Armor' } }, SIPER: Kahraman = { sheet: { shield: true } };
    expect(iki((v) => [kos(v, 'scorched-iron-plate', PLAKA, true, 19), kos(v, 'scorched-iron-plate', PLAKA, false, 19), kos(v, 'cinderback-shield', SIPER, true, 2), kos(v, 'cinderback-shield', SIPER, false, 2)]))
      .toEqual([[false, false, false, false], [true, false, true, false]]);
  });
  it('AC veren cübbeler ve Kaya Koşumu kalkanla da işler, zırhla işlemez', () => {
    const KART: Array<[string, string, number]> = [['weavewoven-robe', 'wizard', 2], ['resonant-caster-robe', 'bard', 1], ['soulmender-monk-vest', 'monk', 2], ['tidecaller-robe', 'wizard', 1], ['vigil-shroud-robe', 'cleric', 1], ['champions-crag-harness', 'barbarian', 3]];
    for (const [id, cls, n] of KART) {
      const ac = (v: number, sheet: Kahraman['sheet']) => { const r = S(id, v, { cls, sheet }); r.yap({ type: 'dodge', actorId: 'A' }); return effectiveAc(r.state, r.c('A')); };
      const [e, y] = iki((v) => [ac(v, { shield: true }), ac(v, {}), ac(v, { shield: true, armorName: 'Leather Armor' })]);
      expect(y!.map((x, i) => x - e![i]!), id).toEqual([n, 0, 0]);
    }
  });
  it('Dikenli Demir Zırh: Shove ve Grapple da deler; Yalnız Şövalye: kalkanına vurulunca da karşılık verir ve devirir', () => {
    const diken = (v: number) => [{ type: 'shove', effect: 'push' }, { type: 'shove', effect: 'prone' }, { type: 'grapple' }].map((c) => hasarlar(S('bramble-iron-plate', v, { sheet: { armorName: 'Half Plate Armor' } }).yap({ ...c, actorId: 'A', targetId: 'B' } as never), /Dikenli/).join());
    expect(iki(diken)).toEqual([['', '', ''], ['piercing:3', 'piercing:3', 'piercing:3']]);
    const siper = (v: number, shield: boolean, saldiri: number) => { const r = S('solitude-knight-plate', v, { sheet: { shield, armorName: 'Plate Armor', weapons: [{ name: 'Longsword' }] } }); bVurur(r, { saldiri }); r.turaGel('A'); return [hasarlar(vur(r, 'longsword'), /Siper/).length, r.c('B').conditions.includes('Prone')]; };
    expect(iki((v) => [siper(v, false, 2), siper(v, false, 20), siper(v, true, 20)])).toEqual([[[1, false], [0, false], [0, false]], [[1, true], [0, false], [1, true]]]);
  });
  it('Dikenli Dikilitaş Kalkanı ve Boyun Eğmez Çizmeler: zorla itilmeye avantajlı STR kurtarması; çizmeler doğal zorlu arazide yavaşlamaz', () => {
    const iter = (r: Sahne) => { r.yap({ type: 'dodge', actorId: 'A' }); return forcedMove(r.state, 'A', 'push', 10, 'B', zar({ kurtulma: 20 }), { origin: r.c('B').pos! }).filter((e) => e.type === 'pushed').length; };
    for (const [id, k] of [['barbed-monolith-shield', { sheet: { shield: true } }], ['boots-of-unyielding', {}]] as Array<[string, Kahraman]>) expect(iki((v) => iter(S(id, v, k))), id).toEqual([2, 0]);
    const maliyet = (v: number, harf: string) => { const r = S('boots-of-unyielding', v); zemin(r, harf); return moveCostFn(r.state, r.c('A'))(o(3, 4), o(3, 3)); };
    expect(iki((v) => ['t', 'q', 'g', 'n'].map((h) => maliyet(v, h)))).toEqual([[2, 2, 2, 2], [1, 1, 1, 1]]);
  });
  it('Kıvılcım Örgüsü: hasar ve tepki kaybı tek DEX zarıyla; Güneş Göğüslüğü: dezavantaj ilk saldırıda biter', () => {
    const halka = (v: number, kurtulma: number) => { const r = S('sparkmesh-chain-shirt', v, { sheet: { armorName: 'Chain Shirt' } }); const s = bVurur(r, { saldiri: 19, kurtulma }); return [olay(s, 'save_resolved').length, etki(r, 'B', /Çarpan/).some((e) => e.noReactions)]; };
    expect(iki((v) => [halka(v, 1), halka(v, 20)])).toEqual([[[2, true], [2, false]], [[1, true], [1, false]]]);
    const hare = (v: number) => { const r = S('sunburst-breastplate', v, { cls: 'cleric', level: 11, sheet: { armorName: 'Breastplate', spellNames: ['Guiding Bolt'] } }); buyu(r, 'Guiding Bolt', { slotLevel: 1 }); return [bVurur(r), bVurur(r)].map((s) => isabet(s)[0]?.mode); };
    expect(iki(hare)).toEqual([['disadvantage', 'disadvantage'], ['disadvantage', 'normal']]);
  });
  it('Yankı Cübbesi: cantrip eki cantrip\'in türünde', () => {
    expect(iki((v) => { const r = S('resonant-caster-robe', v, { cls: 'bard', level: 9, sheet: { spellNames: ['Vicious Mockery'] } }); return hasarlar(buyu(r, 'Vicious Mockery'), /Gür/); })).toEqual([['force:2'], ['psychic:2']]);
  });
});

describe('aksesuarlar', () => {
  const WZ: Kahraman = { cls: 'wizard', level: 11, silah: 'Quarterstaff', sheet: { spellNames: ['Fire Bolt', 'Burning Hands', 'Shocking Grasp', 'Ray of Frost'] } };
  it('Odak Miğferi, Kor Taç, Fırtına Ezgisi Şapkası: sonraki turun sonuna dek büyü DC\'si artar (miğferde saldırı da)', () => {
    const kos = (v: number, id: string, ac: (r: Sahne) => void) => { const r = S(id, v, WZ); ac(r); r.turaGel('A'); const dc = dcOf(r); r.turaGel('A'); return [dc, dcOf(r)]; };
    expect(iki((v) => kos(v, 'focus-surge-helm', (r) => vur(r, 'quarterstaff')))).toEqual([[14, 14], [16, 14]]);
    expect(iki((v) => { const r = S('focus-surge-helm', v, WZ); vur(r, 'quarterstaff'); r.taze('A'); return isabet(buyu(r, 'Fire Bolt'))[0]?.total; })).toEqual([20, 22]);
    // Kor Taç: ateşli büyü bonusu tazeler.
    expect(iki((v) => kos(v, 'embercrown-hood', (r) => buyu(r, 'Fire Bolt')))).toEqual([[14, 14], [16, 16]]);
    expect(iki((v) => kos(v, 'stormsong-hat', (r) => buyu(r, 'Shocking Grasp')))).toEqual([[14, 14], [15, 14]]);
    const ezgi = (v: number, ilk: string) => { const r = S('stormsong-hat', v, WZ); buyu(r, ilk); r.taze('A'); return hasarlar(buyu(r, 'Burning Hands', ALAN), /Fırtına/); };
    expect(iki((v) => [ezgi(v, 'Shocking Grasp'), ezgi(v, 'Ray of Frost')])).toEqual([[[], []], [['thunder:2'], []]]);
  });
  it('Kızıl Öfke Halkası: yaralıyken yakın saldırıya +1; İpek Eldiven: silah saldırısına +1; Ruh Yakalayan: CON +2', () => {
    const halka = (v: number, hp: number) => { const r = S('crimson-fury-circlet', v, { silah: 'Longsword' }); r.yama('A', { hp }); return isabet(vur(r, 'longsword'))[0]?.total ?? 0; };
    expect(iki((v) => halka(v, 20) - halka(v, 76))).toEqual([0, 1]);
    expect(iki((v) => isabet(vur(S('dexterous-silk-gloves', v, { silah: 'Longsword' }), 'longsword'))[0]?.total)).toEqual([22, 23]);
    // Kâğıtta, sürümsüz: skor eki ve seviye başına +1 can.
    expect([S('soulcatcher-gauntlets', V, { scores: { con: 14 } }), S([], V, { scores: { con: 14 } })].map((r) => [r.c('A').modifiers.con, r.c('A').maxHp])).toEqual([[3, 85], [2, 76]]);
  });
  it('Kızgın Yumruk: silah isabeti +1d4, yumruk +1d6 ateş (ikisi birden değil)', () => {
    expect(iki((v) => ['longsword', 'unarmed-strike'].map((w) => hasarlar(vur(S('blazing-fist-gauntlets', v, { silah: 'Longsword' }), w), /Temel etki/)))).toEqual([[[], []], [['fire:2'], ['fire:3']]]);
  });
  it('Ayaz Pelerini: saldırgan yavaşlar, altındaki su donar; Gök Gürültüsü Pelerini: sonraki turunun sonuna dek Deafened', () => {
    const ayaz = (v: number, su: boolean) => { const r = S('frostmist-cloak', v); if (su) yuzey(r, 'water'); bVurur(r); return [etki(r, 'B', /Ayaz/).some((e) => e.speedFt === -10), zeminler(r).includes('ice')]; };
    expect(iki((v) => [ayaz(v, true), ayaz(v, false)])).toEqual([[[false, false], [false, false]], [[true, true], [true, false]]]);
    const r = S('thunderskin-cloak', V); const sagir = () => r.c('B').conditions.includes('Deafened');
    bVurur(r); const simdi = sagir(); r.son(); const tur1 = sagir(); r.turaGel('B'); const tur2 = sagir(); r.son();
    expect([simdi, tur1, tur2, sagir()]).toEqual([true, true, true, false]);
    const e = S('thunderskin-cloak', ONCE); bVurur(e); expect(e.c('B').conditions).toEqual([]);
  });
  it('Su Sekici Sandalet: çok derin suda da yürür; Parlayan İz: tek saldırı dezavantajlı, ışıkta görünmezlik işe yaramaz', () => {
    // Kıyısı olmayan derin su; SRD Ring of Water Walking da aynı kurala takılıyordu.
    for (const id of ['waterskipper-sandals', 'ring-of-water-walking']) expect(iki((v) => { const r = S(id, v); zemin(r, 'w'); return moveCostFn(r.state, r.c('A'))(o(3, 4), o(3, 3)); }), id).toEqual([null, 1]);
    const bos = S([], V); zemin(bos, 'w'); expect(moveCostFn(bos.state, bos.c('A'))(o(3, 4), o(3, 3))).toBeNull();
    const iz = (v: number) => { const r = S('luminous-gauntlets', v, { cls: 'cleric', level: 11, sheet: { spellNames: ['Guiding Bolt'] } }); buyu(r, 'Guiding Bolt', { slotLevel: 1 }); const m = [bVurur(r), bVurur(r)].map((s) => isabet(s)[0]?.mode);
      return [m, etki(r, 'B', /Parlayan/).map((e) => [e.light, !!e.revealed])]; };
    expect(iki(iz)).toEqual([[['disadvantage', 'disadvantage'], [[1, false]]], [['disadvantage', 'normal'], [[1, true]]]]);
  });
  it('Gümüş İplik Madalyonu: eylemle en yakın üç dost (sen hariç); Zayıf Damga ilk isabette biter; Kırağı Halkası yavaşlatır', () => {
    const dost = (id: string, col: number, row: number) => ({ ...S([], V).c('C'), id, name: id, pos: o(col, row), hp: 20 });
    const madalyon = (v: number) => { const r = S('silverthread-locket', v, {}, { extra: [dost('E', 3, 4), dost('F', 3, 2), dost('G', 1, 3)], place: { C: o(2, 3), E: o(3, 4), F: o(3, 2), G: o(3, 6) } }); r.yama('A', { hp: 30 });
      const s = guc(r, 'silverthread-locket', { hedef: null, tetik: 'eylem' }); return s.hata ?? [olay(s, 'healed').map((e) => e.targetId).sort().join(''), r.c('A').hp, r.c('A').resources['pk-esya-silverthread-locket-silverthread-locket']]; };
    expect(iki(madalyon)).toEqual(['dugme-yok', ['CEF', 30, 0]]);
    const damga = (v: number) => { const r = S('brandbreaker-amulet', v, { silah: 'Longsword' }); guc(r, 'brandbreaker-amulet/o0-3'); return [1, 2].map(() => { r.taze('A'); return isabet(vur(r, 'longsword'))[0]?.appliedDamage; }); };
    expect(iki(damga)).toEqual([[18, 18], [18, 9]]);
    expect(iki((v) => { const r = S('snowburst-ring', v, WZ); buyu(r, 'Ray of Frost'); return moveCostFn(r.state, r.c('D'))(o(5, 3), o(5, 4)); })).toEqual([1, 2]);
  });
  it('Karanlık Adım Çizmeleri ve Sis Adımı Kolyesi: yük kısa dinlenmede dolar; kural başka eşyada değişmez', () => {
    const kisa = (id: string) => { const sheet = { ...DEMO_SHEETS.BOR, itemNames: [esyaAdi(id)] } as CharacterSheet; return Object.values(rechargeItems(sheet, Object.fromEntries(Object.keys(itemResources(sheet)).map((k) => [k, 0])), 'short')); };
    expect(['darkstep-boots', 'miststep-pendant', 'frostspike-boots', 'cape-of-the-mountebank'].map(kisa)).toEqual([[1], [1], [0], [0]]);
  });
});

describe('boss taşları ve boss eşyaları', () => {
  const ZIRH = 'kaltakkirans-paladin-armor';
  const tasli = (v: number, tas: string) => S(ZIRH, v, { cls: 'paladin', sheet: { yuvalar: { [ZIRH]: [tas] } } as never });
  it('zırha kaynaşmış taşların durum ve itilme bağışıklığı; Buz Kalbi karda yavaşlatmaz', () => {
    const bagisik = (v: number) => ['resonance-seal', 'venom-essence', 'blinding-sun-shard', 'whisper-crystal'].map((t) => (tasli(v, t).c('A').effects ?? []).flatMap((e) => e.immune ?? []).join());
    expect(iki(bagisik)).toEqual([['', '', '', ''], ['Deafened', 'Poisoned', 'Blinded', 'Charmed,Frightened']]);
    expect(iki((v) => { const r = tasli(v, 'void-fracture'); return forcedMove(r.state, 'A', 'push', 10, 'B', zar(), { origin: r.c('B').pos! }).filter((e) => e.type === 'pushed').length; })).toEqual([2, 0]);
    expect(iki((v) => { const r = tasli(v, 'frost-heart'); zemin(r, 'q'); return moveCostFn(r.state, r.c('A'))(o(3, 4), o(3, 3)); })).toEqual([2, 1]);
  });
  it('Güneş Kırığı\'nın ışığı bonus eylemle açılır ve kapanır', () => {
    const r = tasli(V, 'blinding-sun-shard'); const isik = () => Math.max(0, ...(r.c('A').effects ?? []).map((e) => e.light ?? 0));
    const once = isik(); guc(r, 'blinding-sun-shard/isik-ac'); const acik = isik(); r.turaGel('A'); const tur = isik(); guc(r, 'blinding-sun-shard/isik-kapat');
    expect([once, acik, tur, isik()]).toEqual([0, 4, 4, 0]);
    expect(guc(tasli(ONCE, 'blinding-sun-shard'), 'blinding-sun-shard/isik-ac').hata).toBe('dugme-yok');
  });
  it('Filakteri Sarkacı: isabette 10 ft iter; korkan hedefe psişik ve nekrotik büyü +1d8', () => {
    const P = 'abandoned-phylactery-pendulum', NEC: Kahraman = { cls: 'wizard', level: 11, silah: 'Quarterstaff', sheet: { spellNames: ['Chill Touch', 'Fire Bolt'] } };
    expect(iki((v) => olay(vur(S(P, v, NEC), 'quarterstaff'), 'pushed').length)).toEqual([0, 2]);
    const besle = (v: number, spell: string, conditions: string[]) => hasarlar(buyu(S(P, v, { ...NEC, B: { conditions } }), spell), /Korku Beslemesi/);
    expect(iki((v) => [besle(v, 'Chill Touch', ['Frightened']), besle(v, 'Chill Touch', []), besle(v, 'Fire Bolt', ['Frightened'])])).toEqual([[[], [], []], [['necrotic:4'], [], []]]);
  });
  it('Zincirli Dikilitaş: devirdiği hedefin altı çatlar (Shove ve ustalık), devirmeyen isabet çatlatmaz; Kaya Koşumu itilmez ve devrilmez', () => {
    const catlak = (v: number, f: (r: Sahne) => unknown) => { const r = S('mountain-crushers-chained-monolith', v, { cls: 'barbarian', silah: 'Maul', sheet: { weaponMasteries: ['maul'] } as never, B: { saves: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 } } }); f(r); return (r.state.map?.zones ?? []).map((z) => z.hexes.length); };
    expect(iki((v) => [catlak(v, (r) => r.yap({ type: 'shove', actorId: 'A', targetId: 'B', effect: 'prone' })), catlak(v, (r) => vur(r, 'maul')), catlak(v, (r) => vur(r, 'maul', { kurtulma: 20 }))])).toEqual([[[], [], []], [[7], [7], []]]);
    const kosum = (v: number) => { const r = S('champions-crag-harness', v, { cls: 'barbarian', B: { modifiers: { str: 9, dex: 0, con: 0, int: 0, wis: 0, cha: 0 } } });
      const itis = forcedMove(r.state, 'A', 'push', 10, 'B', zar({ kurtulma: 1 }), { origin: r.c('B').pos! }).filter((e) => e.type === 'pushed').length;
      r.turaGel('B'); r.yap({ type: 'shove', actorId: 'B', targetId: 'A', effect: 'prone' }, zar({ kurtulma: 1 })); return [itis, r.c('A').conditions.includes('Prone')]; };
    expect(iki(kosum)).toEqual([[2, true], [0, false]]);
  });
});

describe('sarf eşyaları', () => {
  const ic = (v: number, id: string, once: (r: Sahne) => void = () => {}) => { const r = S([], v); once(r); r.yama('A', { consumables: { [id]: 1 } }); const s = r.yap({ type: 'use_item', actorId: 'A', itemId: id, targetId: 'A' } as never); expect(s.hata).toBeUndefined(); return r; };
  it('Demir Deri: fiziksel hasar 2 azalır; Büyü Kalkanı: büyülere karşı avantaj; Güçlü İrade: süren durumlar kalkar', () => {
    expect(iki((v) => { const r = ic(v, 'ironhide-armour-potion'); bVurur(r); return r.c('A').tempHp; })).toEqual([6, 8]);
    expect(iki((v) => (ic(v, 'spellward-armour-potion').c('A').effects ?? []).flatMap((e: ActiveEffect) => e.saveAdvAgainst ?? []))).toEqual([[], ['spell']]);
    expect(iki((v) => ic(v, 'strong-will-draught', (r) => r.yama('A', { conditions: ['Frightened', 'Blinded', 'Prone'] })).c('A').conditions)).toEqual([['Frightened', 'Blinded', 'Prone'], ['Prone']]);
  });
  it('Kutsanmış Onarım Oku: bir saldırı yerine; yanmayı söndürür, altıgende 1 tur su kalır', () => {
    const ok = (v: number) => { const r = S('blessed-mending-arrow', v, { silah: 'Longbow' }); r.yama('C', { effects: [{ id: 'yanma', name: 'Burning', sourceId: 'B', ongoing: { dice: '1d4', type: 'fire', extinguish: true } } as never] });
      const s = guc(r, 'blessed-mending-arrow/o0', { hedef: 'C' }); return [olay(s, 'healed').length, etki(r, 'C', /Burning/).length, zeminler(r), r.c('A').economy.attacksLeft]; };
    expect(iki(ok)).toEqual([[1, 1, [], 0], [1, 0, ['water'], 1]]);
  });
});
