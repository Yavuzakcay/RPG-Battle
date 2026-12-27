/**
 * Görev KATALOG-GUC (kural sürümü 218): katalog eşyasının gücü kartında yazdığı gibi (`harita/belgeler/KATALOG-TAM.md`). Her güç
 * kartının sayısıyla ve koşuluyla sınanır; `ONCE` (217) eski hâlidir. PR'ın ilk grubu: hasar, koşul, süre ve yüzey.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { setDefaultRuleVersion } from './create';
import { KATALOG_GUC_VERSION } from './katalogGucSurum';
import { buyucu, esyaSahnesi, guc, hasarlar, o, olay, vur, zar, type Kahraman, type Kur, type Sahne, type Zarlar } from './metinKit';
import { CURRENT_RULES } from './ruleVersion';
import { surfaceEvent, surfacesAt } from './surfaces';
import { applyEvents } from './reduce';
import { burstEvents } from './surfaces';
import { zoneAttackSources } from './zones';
import { wardSources } from './divine';
import { itmeyeDirencli } from './itmeKoruma';
import { olumDez218, savasDurusu218 } from './etki218';
import type { DiceHook, Rng } from '../rules/dice';
import registry from '../../data/kagit-dusmanlar.json';
import type { CharacterSheet } from '../rules/stats';
import { decideBy, type ReactionRequest } from '../rules/reactionChoice';
import type { BattleEvent, Command } from './types';

const MORA = (registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar.mora!.sheet;
type Kancali = Rng & { dice: DiceHook };
const V = KATALOG_GUC_VERSION, ONCE = V - 1;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
const iki = <T>(f: (surum: number) => T): [T, T] => [f(ONCE), f(V)];
const S = (id: string | string[], surum: number, k: Kahraman = {}, x: Partial<Kur> = {}) => esyaSahnesi(id, { cls: 'fighter', ...k }, { surum, ...x });
const yap = (r: Sahne, cmd: Record<string, unknown>, z: Zarlar = {}) => { const s = r.yap({ actorId: 'A', ...cmd } as unknown as Command, zar(z)); if (s.hata) throw new Error(s.hata); return s; };
const bas = (r: Sahne, key: string, x: Parameters<typeof guc>[2] = {}) => { const s = guc(r, key, x); if (s.hata) throw new Error(s.hata); return s; };
const vurdu = (r: Sahne, wid: string, z: Zarlar = {}, hedef = 'B', m?: boolean) => { const s = vur(r, wid, z, hedef, m); if (s.hata) throw new Error(s.hata); return s; };
const buyu = (r: Sahne, spellName: string, x: Record<string, unknown>, z: Zarlar = {}) => yap(r, { type: 'cast_spell', spellName, ...x }, z);
const ekler = (s: { events: BattleEvent[] }, ad?: RegExp) => olay(s, 'attack_resolved').flatMap((e) => (e.extra ?? []).filter((x) => !ad || ad.test(x.label)));
const yuzey = (r: Sahne, at = o(4, 3)) => surfacesAt(r.state, at).map((z) => z.surface);
const ekle = (r: Sahne, evs: BattleEvent[]) => { r.state = applyEvents(r.state, evs); };
const suda = (satir = 9, sutun = 15) => Array.from({ length: satir }, () => 'w'.repeat(sutun));

describe('ek hasarın kuralı', () => {
  it('Acı Yeri: kritikte tek 1d8 (iki kat değil)', () => {
    const [once, simdi] = iki((v) => ekler(vurdu(S('seeping-knife', v, { silah: 'Dagger' }), 'dagger', { saldiri: 20 }), /Seeping/).map((x) => x.rolls.length));
    expect([once, simdi]).toEqual([[2], [1]]);
  });
  it('Ağır Çekiş: STR eki en çok +5', () => {
    const at = (str: number) => iki((v) => { const r = S('giant-sinew-longbow', v, { silah: 'Longbow', scores: { str } }); r.yama('A', { modifiers: { ...r.c('A').modifiers, str: Math.floor((str - 10) / 2) } }); return ekler(vurdu(r, 'longbow'), /Ağır/).map((x) => x.raw); });
    expect(at(24)).toEqual([[7], [5]]);
    expect(at(18)).toEqual([[4], [4]]);
    expect(at(12)).toEqual([[], []]);
  });
  it('Büyüsel Ahenk ve Cantrip Ahengi: ek hasar en çok +5', () => {
    const cantrip = (v: number) => { const r = S('spellstrike-ring', v, { silah: 'Longsword', cls: 'wizard', sheet: { spellNames: ['Fire Bolt'] } }); r.yama('A', { spellMod: 7, modifiers: { ...r.c('A').modifiers, int: 7 } });
      buyu(r, 'Fire Bolt', { targetId: 'B' }); r.taze('A'); return ekler(vurdu(r, 'longsword'), /Ahen/).map((x) => x.raw); };
    expect(iki(cantrip)).toEqual([[7], [5]]);
  });
  it('Kızgın yumruk: silahtaki 1d4 ateş kritikte iki kat, Unarmed Strike yalnız kendi 1d6\'sını alır', () => {
    const ates = (v: number, wid: string, saldiri: number) => { const r = S('blazing-fist-gauntlets', v, { cls: 'monk', sheet: { weapons: [{ name: 'Longsword' }] } }); const s = vurdu(r, wid, { saldiri });
      return s.events.flatMap((e) => (e.type === 'attack_resolved' ? (e.extra ?? []).filter((x) => x.type === 'fire').map((x) => x.rolls.length) : [])); };
    expect(ates(V, 'longsword', 14)).toEqual([1]);
    expect(ates(V, 'longsword', 20)).toEqual([2]);
    expect(ates(V, 'unarmed-strike', 14)).toEqual([1]);
    expect(ates(ONCE, 'longsword', 20)).toEqual([]);
  });
  it('Korköz Büyük Kılıcı: derin suyun içindeyken 1d4 ateş yok', () => {
    const at = (v: number, su: boolean) => ekler(vurdu(S('cinderheart-greatsword', v, { silah: 'Greatsword' }, su ? { tiles: suda() } : {}), 'greatsword'), /Korköz/).length;
    expect([at(ONCE, true), at(V, true), at(V, false)]).toEqual([1, 0, 1]);
  });
  it('Karanlık Diş: yalnız temel hasar zarı bir kez yeniden atılır', () => {
    // Zar kancası hep 1 verir: 2d6 (kritik) → 217 iki zarı da, 218 yalnız ilkini yeniden atar.
    const say = (v: number) => { const r = S('gloomfang', v, { silah: 'Shortsword' }); let n = 0; const g = zar({ saldiri: 20 }) as Kancali; const dice = g.dice;
      g.dice = (q) => { if (q.sides === 6) { n += q.count; return Array.from({ length: q.count }, () => (n <= 2 ? 1 : 5)); } return dice(q); };
      const opt = r.c('A').weaponOptions.find((x) => (x.weaponId ?? '').startsWith('shortsword')); r.yap({ type: 'attack', actorId: 'A', targetId: 'B', option: opt } as unknown as Command, g); return n; };
    expect(iki(say)).toEqual([4, 3]);
  });
  it('Aydınlık Avı: alan büyüsünde parlak ışıktaki her hedefe +2, turda bir büyü', () => {
    const at = (v: number) => { const r = S('lightcall-ring', v, { cls: 'wizard', sheet: { spellNames: ['Fireball'] } }); r.yama('A', buyucu(['Fireball'])); return hasarlar(buyu(r, 'Fireball', { slotLevel: 3, targetHex: o(6, 4) }), /Aydınlık/); };
    expect(at(ONCE)).toEqual(['radiant:2']);
    expect(at(V)).toEqual(['radiant:2', 'radiant:2']);
  });
});

describe('koşullar', () => {
  const METAL = { ac: 10, metalArmor: true } as Record<string, unknown>;
  it('Metal Çekimi ve İletken Darbe: metal zırhlı hedef suyun içindeyken de tek bonus', () => {
    const bonus = (v: number) => { const r = S('sparkling-handaxe', v, { silah: 'Handaxe', B: METAL }, { tiles: suda() }); const e = olay(vurdu(r, 'handaxe', {}, 'B', false), 'attack_resolved')[0]!; return e.total - (e.natural ?? 0); };
    const [once, simdi] = iki(bonus);
    expect([once - simdi]).toEqual([1]);
    const ek = (v: number) => ekler(vurdu(S('sparkhand-gloves', v, { cls: 'monk', B: METAL }, { tiles: suda() }), 'unarmed-strike'), /İletken/).length;
    expect(iki(ek)).toEqual([2, 1]);
  });
  it('Atlayış Kesimi: atlayış ve yükseklik birlikte de turda bir 1d6', () => {
    const at = (v: number, z: boolean, y: boolean) => { const r = S('raptor-feather-coat', v, { silah: 'Longsword' }); if (y) r.yama('A', { altitudeFt: 10, effects: [...(r.c('A').effects ?? []), { id: 'u', name: 'u', sourceId: 'A', fly: 30 }], reachFt: 20 } as never);
      if (z) ekle(r, [{ type: 'trait_turn', actorId: 'A', trait: 'p136:ziplama', key: `${r.state.round}:${r.state.turnIndex}` }]);
      return ekler(vurdu(r, 'longsword'), /Atlayış/).length; };
    expect([at(V, false, false)]).toEqual([0]);
  });
  it('Uyumlu Tını: DC 15 Performance tutarsa açılır, tutmazsa hak yanar', () => {
    const at = (v: number, kontrol: number) => { const r = S('harmonic-rapier', v, { silah: 'Rapier', cls: 'bard' }); const s = bas(r, 'harmonic-rapier/o2', { z: { kontrol } }); return [olay(s, 'skill_checked').map((e) => [e.skill, e.dc, e.success]), ekler(vurdu(r, 'rapier'), /Uyumlu/).length, Object.entries(r.c('A').resources).find(([k]) => /harmonic/.test(k))?.[1]]; };
    expect(at(ONCE, 2)).toEqual([[], 1, 0]);
    expect(at(V, 2)).toEqual([[['performance', 15, false]], 0, 0]);
    expect(at(V, 19)).toEqual([[['performance', 15, true]], 1, 0]);
  });
  it('Sönmeyen Hırs: saldırıp hiç hasar vermeden biten tur da 1d4 yakar; hasar verince yakmaz', () => {
    const at = (v: number, saldiri: number | null) => { const r = S('crimson-fury-circlet', v, { silah: 'Longsword' }); if (saldiri !== null) vurdu(r, 'longsword', { saldiri }); return hasarlar(r.son(), /Sönmeyen/).length; };
    expect([at(ONCE, null), at(ONCE, 2), at(ONCE, 14)]).toEqual([1, 0, 0]);
    expect([at(V, null), at(V, 2), at(V, 14)]).toEqual([1, 1, 0]);
  });
  it('Kaya Duruşu: yalnız 10 ft ve altındaki itme', () => {
    const at = (v: number, ft: number) => { const r = S('plate-of-endurance', v); return itmeyeDirencli(r.state, r.c('A'), ft); };
    expect([at(ONCE, 15), at(V, 15), at(V, 10)]).toEqual([true, false, true]);
  });
  it('Kumar Bedeli ölüm kurtarmasını da kapsar', () => {
    expect(iki((v) => olumDez218(S('gamblers-edge-ring', v).c('A')))).toEqual([false, true]);
    // İki d20 atılırsa (15, 4) düşüğü geçer.
    const at = (v: number) => { const r = S('gamblers-edge-ring', v, { cls: 'wizard' }); r.turaGel('D'); r.yama('A', { hp: 0, life: 'dying' }); const g = zar() as Kancali; const dice = g.dice; let n = 0; g.dice = (q) => (q.kind === 'deathSave' ? Array.from({ length: q.count }, () => [15, 4][n++ % 2] as number) : dice(q)); return olay(r.turaGel('A', g), 'death_save').slice(0, 1).map((e) => [e.natural, e.outcome]); };
    expect(iki(at)).toEqual([[[15, 'success']], [[4, 'failure']]]);
  });
  it('Yalıtımlı Taban: suda yayılan yıldırıma bağışık, doğrudan yıldırıma yalnız dirençli', () => {
    const at = (v: number) => { const r = S('sparkswall-ring', v, {}, { tiles: suda() }); r.turaGel('B'); r.taze('B'); const yay = olay(burstEvents(r.state, [o(3, 3)], new Set(), 13, 8, '1d8', 'lightning', 'B', 'x', zar()), 'save_resolved').reduce((n, e) => n + (e.appliedDamage ?? 0), 0); r.yama('B', buyucu(['Lightning Bolt']));
      const s = yap(r, { type: 'cast_spell', actorId: 'B', spellName: 'Lightning Bolt', slotLevel: 3, targetHex: o(3, 3) });
      return [yay, olay(s, 'save_resolved').filter((e) => e.targetId === 'A').map((e) => e.damageNote)]; };
    expect(at(ONCE)).toEqual([0, ['immune']]);
    expect(at(V)).toEqual([0, ['resistant']]);
  });
});

describe('kurtarmaya bağlı yüzey, buhar ve zehir', () => {
  it('Donan Ayaklar: altıgen yalnız zarı geçemeyince 2 tur buz', () => {
    const at = (v: number, kurtulma: number) => { const r = S('winterclaw-gloves', v, { cls: 'wizard', sheet: { spellNames: ['Ray of Frost'] } }); buyu(r, 'Ray of Frost', { targetId: 'B' }, { kurtulma }); return [yuzey(r), r.state.map?.zones?.find((z) => z.surface === 'ice')?.until]; };
    expect(at(ONCE, 20)[0]).toEqual(['ice']);
    expect(at(V, 20)[0]).toEqual([]);
    expect(at(V, 1)).toEqual([['ice'], 2]);
  });
  it('Ayaz Tepkisi: sudaki saldırganın altıgeni yalnız zarı geçemeyince donar', () => {
    const at = (v: number, kurtulma: number, tiles?: string[]) => { const r = S('frostmist-cloak', v, {}, tiles ? { tiles } : {}); r.turaGel('B'); r.taze('B');
      yap(r, { type: 'attack', actorId: 'B', targetId: 'A', option: { label: 'Mace', attackBonus: 9, damage: '1d6', damageType: 'bludgeoning', ranged: false, spell: false, tag: 'mace', weaponId: 'mace', ability: 'str' } }, { kurtulma, saldiri: 19 }); return yuzey(r); };
    expect([at(ONCE, 20, suda()), at(V, 20, suda()), at(V, 1, suda()), at(V, 1)]).toEqual([['ice'], [], ['ice'], []]);
  });
  it('Buhar Gözü: 10 ft içindeki buhar görüşünü kesmez, uzaktaki ve başka örtü keser', () => {
    const at = (v: number, hex: { col: number; row: number }, tur: 'steam' | 'poison' = 'steam') => { const r = S('scaldstream-battleaxe', v, {}, { place: { B: o(9, 3) } }); ekle(r, [surfaceEvent(r.state, tur, [hex, { ...hex, row: hex.row + 1 }], 'B', 'enemies')]); return zoneAttackSources(r.state, r.c('A'), r.c('B'), true, false).sources.filter((x) => x.effect === 'disadvantage').length; };
    expect([at(V, o(4, 3)), at(V, o(8, 3)), at(V, o(4, 3), 'poison')]).toEqual([0, 1, 1]);
    const r = S('scaldstream-battleaxe', V); expect(r.c('A').effects?.some((e) => e.truesight)).toBeFalsy();
  });
  it('Batak Dumanı: DC 14, yalnız Poisoned, görüşü kesmez, 2 tur', () => {
    const kur = (v: number) => { const r = S('mirefang-scimitar', v, { silah: 'Scimitar', C: { hp: 60 } }); vurdu(r, 'scimitar'); return r; };
    const z = kur(V).state.map!.zones!.find((q) => q.surface === 'poison')!;
    expect([z.dc, z.spec?.conditions, z.spec?.obscured, z.until]).toEqual([14, ['Poisoned'], undefined, 2]);
    const r = kur(V); r.turaGel('B', zar({ kurtulma: 1 })); expect([r.c('B').conditions.includes('Poisoned'), r.c('B').conditions.includes('Incapacitated')]).toEqual([true, false]);
    const e = kur(ONCE).state.map!.zones!.find((q) => q.surface === 'poison')!; expect([e.dc, e.spec]).toEqual([13, undefined]);
  });
  it('Pusu Alevi: yanma söndürülene dek sürer', () => {
    const at = (v: number) => { const r = S('hellcinder-hand-crossbow', v, { silah: 'Hand crossbow' }, { place: { B: o(6, 3), D: o(12, 7) } }); r.yama('A', { conditions: ['Invisible'] }); vurdu(r, 'hand-crossbow'); return r.c('B').effects?.filter((e) => e.ongoing).map((e) => e.until); };
    expect(iki(at)).toEqual([[3], [undefined]]);
  });
});

describe('iyileşme, seçim ve konsantrasyon', () => {
  it('Kraliyet Dirilişi: canın çeyreğinde durur', () => {
    const at = (v: number, hp: number) => { const r = S('royal-remnant-plate', v); r.yama('A', { hp, maxHp: 40 }); return olay(r.turaGel('A'), 'healed').map((e) => [e.amount, e.targetHpAfter]); };
    // 1d6 + 2 (orta zar 5); çöl güneşi tur başında 2 can yakar.
    expect([at(ONCE, 11), at(V, 11), at(V, 5), at(V, 13)]).toEqual([[[5, 14]], [[1, 10]], [[5, 8]], []]);
  });
  it('Ruh Akışı: ilk isabette ikisinden biri, oyuncu seçer', () => {
    const at = (v: number, sec?: string) => { const sorulan: ReactionRequest[] = []; const r = S('soulcatcher-gauntlets', v, { cls: 'monk' }); r.yama('A', { hp: 10, maxHp: 60 });
      const z: Zarlar = { sorulan }; if (sec) z.tepki = (q) => (q.trigger === 'choice' ? { option: 'choice', choice: q.options[0]!.choices!.find((c) => c.label === sec)!.id } : null);
      vurdu(r, 'unarmed-strike', z); vur(r, 'unarmed-strike', z);
      return [r.c('A').hp > 10, !!r.c('A').effects?.some((e) => e.p136Next) || r.events.some((e) => e.type === 'effect_added' && !!e.effect.p136Next), sorulan.filter((q) => q.trigger === 'choice').length]; };
    expect(at(ONCE)).toEqual([true, true, 0]);
    expect(at(V)).toEqual([true, false, 1]);
    expect(at(V, 'Ruh Odağı')).toEqual([false, true, 1]);
  });
  it('Acil Müdahale: iyileşecek üç dostu sahibi seçer, Undead iyileşmez', () => {
    const extra = ['E', 'F', 'G'].map((id, i) => ({ ...S([], V).c('C'), id, name: id, hp: 10 + i, pos: o(2 + i, 5), ...(id === 'G' ? { creatureType: 'undead' } : {}) }));
    const at = (sec: string[]) => { const r = S('silverthread-locket', V, { C: { hp: 5 } }, { extra, place: { E: o(3, 5), F: o(4, 5), G: o(2, 4) } }); r.yama('A', { hp: 20 });
      const z: Zarlar = sec.length ? { tepki: (q) => { const c = q.options[0]!.choices!.find((x) => x.label === sec[0]); if (!c) return null; sec.shift(); return { option: 'choice', choice: c.id }; } } : {};
      return olay(bas(r, 'silverthread-locket', { tetik: 'eylem', z }), 'healed').map((e) => e.targetId).sort(); };
    expect(at([])).toEqual(['C', 'E', 'F']);
    expect(at(['F', 'A'])).toEqual(['F']);
  });
  it('Yuva Pınarı: çoklu sınıfın Pact Magic yuvası', () => {
    const at = (v: number) => { const r = S('spellwell-amulet', v, { cls: 'wizard' }); r.yama('A', { spellSlots: [1, 0, 0, 0, 0, 0, 0, 0, 0], yuvaTam: [2, 0, 0, 0, 0, 0, 0, 0, 0], pactSlots: { level: 3, max: 2, left: 0 } }); bas(r, 'spellwell-amulet'); return [r.c('A').spellSlots[0], r.c('A').pactSlots?.left]; };
    expect(iki(at)).toEqual([[2, 0], [1, 1]]);
  });
  it('Gök İvmesi ve Karanlık Kalkanı konsantrasyon ister: bozulunca biter, öncekini bitirir', () => {
    for (const [id, key, silah] of [['skylight-longbow', 'skylight-longbow/o3', 'Longbow'], ['shadowknight-half-plate', 'shadowknight-half-plate', undefined]] as const) {
      const kur = (v: number) => { const r = S(id, v, silah ? { silah } : {}); const n = r.c('A').effects?.length ?? 0; r.yama('A', { concentration: { spell: 'Bless', slotLevel: 1, turn: '' } }); bas(r, key); return { r, n }; };
      const e = kur(ONCE); expect(e.r.c('A').concentration?.spell, id).toBe('Bless');
      const { r, n } = kur(V); expect(r.c('A').concentration?.spell, id).not.toBe('Bless'); expect(r.c('A').effects!.length, id).toBeGreaterThan(n);
      ekle(r, [{ type: 'concentration_ended', actorId: 'A', label: r.c('A').concentration!.spell }]); expect(r.c('A').effects!.length, id).toBe(n);
    }
  });
});

describe('iksirler: geçici canla ve süreyle biten etki', () => {
  const ic = (v: number, id: string, x: { once?: number } = {}) => { const r = S([], v, { sheet: { consumables: [{ id, qty: 1 }], potions: [] } as never }); r.yama('A', { consumables: { [id]: 1 }, ...(x.once ? { tempHp: x.once } : {}) } as never);
    yap(r, { type: 'use_item', itemId: id, targetId: 'A' }); return r; };
  const azalt = (r: Sahne) => (r.c('A').effects ?? []).filter((e) => e.k109?.flatReduce).map((e) => e.k109!.flatReduce);
  const kir = (r: Sahne, n: number) => r.yap({ type: 'adjust_hp', targetId: 'A', delta: -n } as unknown as Command);
  it('Ironhide: 12 geçici can sürdükçe B/P/S −2; can bitince azaltma da biter', () => {
    const r = ic(V, 'ironhide-armour-potion');
    expect([r.c('A').tempHp, azalt(r)]).toEqual([12, [{ bludgeoning: 2, piercing: 2, slashing: 2 }]]);
    ekle(r, [{ type: 'temp_hp', targetId: 'A', amount: 0, label: 'x' } as BattleEvent]);
    r.yama('A', { tempHp: 3 }); r.turaGel('B'); r.taze('B');
    yap(r, { type: 'attack', actorId: 'B', targetId: 'A', option: { label: 'Mace', attackBonus: 19, damage: '3d6', damageType: 'bludgeoning', ranged: false, spell: false, tag: 'mace', weaponId: 'mace', ability: 'str' } });
    expect([r.c('A').tempHp ?? 0, azalt(r)]).toEqual([0, []]);
  });
  it('süre bitince kalan geçici can gider (Ironhide 5, Strong Will 3 tur)', () => {
    for (const [id, n, tur] of [['ironhide-armour-potion', 12, 5], ['spellward-armour-potion', 12, 5], ['strong-will-draught', 10, 3]] as const) {
      const kalan = (v: number) => { const r = ic(v, id); for (let i = 0; i < tur - 1; i++) r.turaGel('A'); const once = r.c('A').tempHp ?? 0; r.turaGel('A'); r.turaGel('A'); return [once, r.c('A').tempHp ?? 0] as const; };
      const [o217, s217] = kalan(ONCE); const [o218, s218] = kalan(V);
      expect([o217 > 0, s217 > 0, o218 > 0, s218, n >= o218], id).toEqual([true, true, true, 0, true]);
    }
  });
  it('Nimble Tumble: hız 0, Blinded ya da Incapacitated iken saldıran dezavantajsız', () => {
    const mod = (v: number, conditions: string[]) => { const r = ic(v, 'nimble-tumble-potion'); r.turaGel('B'); r.taze('B'); r.yama('A', { conditions });
      return olay(yap(r, { type: 'attack', actorId: 'B', targetId: 'A', option: { label: 'Mace', attackBonus: 9, damage: '1d6', damageType: 'bludgeoning', ranged: false, spell: false, tag: 'mace', weaponId: 'mace', ability: 'str' } }), 'attack_resolved')[0]!.mode; };
    expect([mod(V, []), mod(V, ['Grappled']), mod(V, ['Blinded']), mod(ONCE, ['Grappled']), mod(ONCE, ['Blinded'])]).toEqual(['disadvantage', 'normal', 'advantage', 'disadvantage', 'normal']);
  });
});

describe('zırh, kalkan ve sargılar', () => {
  const ac = (id: string, v: number, dex: number) => S(id, v, { scores: { dex } }).c('A').ac;
  it('Armor of Fleetness 16 + tam DEX, Serpentscale Mail 15 + tam DEX', () => {
    // 13. seviyeye dek DEX 20 → +5.
    expect(iki((v) => [ac('armor-of-fleetness', v, 20), ac('serpentscale-mail', v, 20)])).toEqual([[18, 17], [21, 20]]);
    expect(iki((v) => [ac('armor-of-fleetness', v, 12), ac('serpentscale-mail', v, 12)])).toEqual([[17, 16], [17, 16]]);
  });
  it('Dreadwall Shield: fazladan 1. seviye yuva; yuvası olmayanda yok', () => {
    const at = (v: number, cls: string) => S('dreadwall-shield', v, { cls }).c('A').spellSlots[0];
    expect([iki((v) => at(v, 'cleric')), iki((v) => at(v, 'fighter'))]).toEqual([[4, 5], [0, 0]]);
  });
  it('Shadecloak Greatshield: Perception avantajı kalkan çıkarılınca kalkar', () => {
    const at = (v: number, cikar: boolean) => { const r = S('shadecloak-greatshield', v); if (cikar) yap(r, { type: 'shield_toggle' }); else yap(r, { type: 'dodge' }); return !!r.c('A').effects?.some((e) => e.checkAdvSkill?.some((x) => x.skill === 'perception')); };
    expect([at(V, false), at(V, true), at(ONCE, true)]).toEqual([true, false, true]);
  });
  it('Dryleaf ve Gale sargıları: Unarmed Strike 1d6+1 / 1d8+2, Martial Arts zarı yüksekse o; elde silah değil', () => {
    const al = (id: string, v: number, k: Kahraman) => { const r = S(id, v, k); const a = r.c('A'); const u = a.weaponOptions.find((x) => x.weaponId === 'unarmed-strike')!; return { u, m: Math.max(a.modifiers.str, a.modifiers.dex), pb: a.proficiency, silah: a.weaponOptions.some((x) => x.weaponId?.includes('#')), bonus: a.bonusStrike }; };
    for (const [id, zarS, n] of [['dryleaf-handwraps', '1d6', 1], ['gale-footwraps', '1d8', 2]] as const) {
      const f = al(id, V, { level: 9 });
      expect([f.u.damage, f.u.attackBonus, f.u.finesse, f.u.light, f.silah], id).toEqual([`${zarS}+${f.m + n}`, f.m + f.pb + n, true, true, false]);
      const k = al(id, V, { cls: 'monk', level: 11 });
      expect([k.u.damage, k.u.martialArts, k.bonus?.damage], id).toEqual([`1d10+${k.m + n}`, true, `1d10+${k.m + n}`]);
      const e = al(id, ONCE, { level: 9 }); expect(e.silah, id).toBe(true);
    }
    expect(al('gale-footwraps', V, { cls: 'monk', level: 1 }).u.damage).toMatch(/^1d8/);
  });
  it('sargının ustalığı: Mace ustalığı seçiliyse Push, Flail seçiliyse Topple', () => {
    const at = (id: string, w: string) => S(id, V, { sheet: { weaponMasteries: [w] } }).c('A').weaponOptions.find((x) => x.weaponId === 'unarmed-strike')?.mastery;
    expect([at('dryleaf-handwraps', 'mace'), at('gale-footwraps', 'flail'), at('dryleaf-handwraps', 'flail')]).toEqual(['push', 'topple', undefined]);
  });
});

describe('silahlar ve asalar', () => {
  const MONO = 'mountain-crushers-chained-monolith';
  const usta = (w: string, x: Kahraman = {}): Kahraman => ({ ...x, sheet: { weaponMasteries: [w], ...x.sheet } });
  it('Monolith: 2d8, erişim 10 ft, 20/60 ft fırlatılıp döner; isabette Topple ya da Push', () => {
    const op = (v: number) => { const a = S(MONO, v, usta('maul')).c('A'); return a.weaponOptions.filter((x) => x.weaponId?.startsWith('maul')).map((x) => [x.damage, x.reachFt ?? 5, x.range ?? null, !!x.returns]); };
    expect(op(ONCE)).toEqual([['2d6+7', 5, null, false]]);
    expect(op(V)).toEqual([['2d8+7', 10, null, false], ['2d8+7', 5, [20, 60], true]]);
    const sec = (id: string, menzilli = false) => { const r = S(MONO, V, usta('maul')); const sorulan: ReactionRequest[] = [];
      const s = vurdu(r, 'maul', { sorulan, kurtulma: 1, tepki: (q) => (q.options[0]?.choices?.some((x) => x.id === 'push') ? { option: 'choice', choice: id } : null) as never }, 'B', menzilli);
      return [sorulan.flatMap((q) => (q.trigger === 'choice' ? [q.options[0]?.choices?.map((x) => x.label)] : [])), olay(s, 'pushed').length > 0, r.c('B').conditions.includes('Prone'), ekler(s, /Dikilita/).map((e) => e.type)]; };
    expect(sec('push')).toEqual([[['Topple', 'Push (10 ft)']], true, false, ['thunder']]);
    expect(sec('topple')).toEqual([[['Topple', 'Push (10 ft)']], false, true, ['thunder']]);
    expect(sec('push', true)[1]).toBe(true);
    // Yapay zekâ ve kancasız zar öneriyi kullanır: ayaktakini devir, yerdekini it.
    const oneri = (B: Kahraman['B']) => { const r = S(MONO, V, usta('maul', { B })); const s = vurdu(r, 'maul'); return [olay(s, 'pushed').length > 0, r.c('B').conditions.includes('Prone')]; };
    expect([oneri({}), oneri({ conditions: ['Prone'] })]).toEqual([[false, true], [true, true]]);
  });

  const KON = 'staff-of-the-confluence';
  it('Confluence: bedava 3. seviye büyü yalnız element seçince, bir kez, kendi DC\'nle', () => {
    const K: Kahraman = { cls: 'sorcerer', scores: { cha: 18 } };
    const hak = (r: Sahne) => r.c('A').resources[r.c('A').freeSpells!.Fireball as string];
    const at = (r: Sahne) => r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Fireball', targetHex: o(5, 4) } as unknown as Command, zar());
    const r = S(KON, V, K); expect(hak(r)).toBe(0); expect(at(r).hata).toBeTruthy();
    bas(r, `${KON}/o3-2`); expect(hak(r)).toBe(1);
    const s = at(r); expect(s.hata).toBeUndefined();
    expect(olay(s, 'save_resolved')[0]?.dc).toBe(r.c('A').spellSaveDc); expect(hak(r)).toBe(0);
    r.taze('A'); expect(at(r).hata).toBeTruthy();
    expect(hak(S(KON, ONCE, K))).toBe(1);
    // Yeni seçim: önceki direnç kalkar, hak birikmez.
    const q = S(KON, V, K); bas(q, `${KON}/o3-2`); q.taze('A'); q.yama('A', { resources: { ...q.c('A').resources, [`pk-esya-${KON}-uyum`]: 1 } }); bas(q, `${KON}/o3-3`);
    expect([hak(q), (q.c('A').effects ?? []).filter((e) => /konf-/.test(e.id)).map((e) => e.resist)]).toEqual([1, [['cold']]]);
  });

  it('Ashen Bone Staff: yalnız senin o tur ilk Necromancy büyüne karşı dezavantaj', () => {
    const K: Kahraman = { cls: 'wizard', level: 9, sheet: { spellNames: ['Blight', 'Shatter'] } };
    const kip = (v: number, ...adlar: string[]) => { const r = S('ashen-bone-staff', v, K, {}); bas(r, 'ashen-bone-staff/o3', { hedef: 'B' });
      return adlar.map((n) => { r.taze('A'); const s = buyu(r, n, n === 'Shatter' ? { targetHex: o(5, 4), slotLevel: 3 } : { targetId: 'B', slotLevel: n === 'Blight' ? 4 : null }); return (olay(s, 'save_resolved').find((e) => e.targetId === 'B')?.d20 ?? []).length; }); };
    expect(kip(ONCE, 'Shatter')).toEqual([2]);
    expect(kip(V, 'Shatter', 'Blight', 'Blight')).toEqual([1, 2, 1]);
  });

  it('Purging Wand-Staff: 1–2. seviye büyü zarsız kalkar, 3 ve üstüne işlemez', () => {
    const id = 'purging-wand-staff', kaynak = `item:${id}`;
    const etki = (eid: string, name: string) => ({ id: eid, name, sourceId: 'B' });
    const r = S(id, V, { B: { effects: [etki('spells:haste', 'Haste')] as never } });
    expect([r.c('A').freeSpells?.['Dispel Magic'], r.c('A').resources[kaynak]]).toEqual([undefined, 3]);
    expect(guc(r, `${id}/o1-2`).hata).toMatch(/1–2/); expect(r.c('A').resources[kaynak]).toBe(3);
    r.yama('B', { effects: [etki('spells:haste', 'Haste'), etki('spells:enlarge-reduce', 'Enlarge/Reduce')] as never });
    bas(r, `${id}/o1-2`); expect([r.c('B').effects?.map((e) => e.id), r.c('A').resources[kaynak]]).toEqual([['spells:haste'], 1]);
    // Yaratık dost da olabilir.
    const f = S(id, V, { C: { effects: [etki('spells:bane', 'Bane')] as never } }); bas(f, `${id}/o1-2`, { hedef: 'C' }); expect(f.c('C').effects ?? []).toEqual([]);
    const alan = (slotLevel: number) => { const q = S(id, V); q.state = applyEvents(q.state, [{ type: 'zone_created', zone: { id: 'z', spellId: 'spells:web', name: 'Web', casterId: 'B', slotLevel, dc: 13, hexes: [o(6, 4)], hits: {} } } as unknown as BattleEvent]);
      const h = guc(q, `${id}/o1-3`, { to: o(6, 4) }).hata; return [!!h, q.state.map?.zones?.length ?? 0]; };
    expect([alan(2), alan(3)]).toEqual([[false, 0], [true, 1]]);
    expect(guc(S(id, V), `${id}/o1-3`, { to: o(14, 4) }).hata).toMatch(/30 ft/);
    expect(S(id, ONCE).c('A').freeSpells?.['Dispel Magic']).toBe(kaynak);
  });

  it('Arcane Benediction: ek 1d4 yalnız büyü saldırısına, Bless bitince biter', () => {
    const at = (v: number) => { const r = S('staff-of-arcane-benediction', v, { cls: 'wizard', sheet: { spellNames: ['Fire Bolt'] } });
      buyu(r, 'Bless', { targetIds: ['A', 'C'], targetId: 'A' }); r.taze('A');
      const n = (s: { events: BattleEvent[] }) => (olay(s, 'attack_resolved')[0]?.bonusDice ?? []).length;
      const silah = n(vurdu(r, 'quarterstaff')); r.taze('A'); const b = n(buyu(r, 'Fire Bolt', { targetId: 'B', slotLevel: null }));
      r.state = applyEvents(r.state, [{ type: 'concentration_ended', actorId: 'A', label: 'Bless' }]);
      return [silah, b, (r.c('A').effects ?? []).filter((e) => e.dice).length]; };
    expect(iki(at)).toEqual([[2, 2, 1], [1, 2, 0]]);
  });

  it('Pactbound Warhammer: bağ yoksa yalnız +1; Pact silahıysa +2, 1d6 yıldırım, düşmez', () => {
    const ad = 'Pactbound Warhammer';
    const at = (v: number, k: Kahraman) => { const r = S('pactbound-warhammer', v, k); const s = vurdu(r, 'warhammer'); const a = r.c('A'), op = a.weaponOptions.find((x) => x.weaponId?.startsWith('warhammer'))!;
      return [olay(s, 'attack_resolved')[0]!.total - 14 - a.proficiency - (op.abilityMod ?? 0) - 1, ekler(s).filter((e) => e.type === 'lightning').length, a.bonded?.length ?? 0]; };
    expect([at(ONCE, {}), at(V, {})]).toEqual([[1, 1, 1], [0, 0, 0]]);
    expect(at(V, { cls: 'warlock', sheet: { invocations: ['pact-of-the-blade'], pactWeapon: ad } })).toEqual([1, 1, 1]);
  });

  it('Luster Twinblade: kalkanla kullanılamaz', () => {
    const at = (shield: boolean) => S('luster-twinblade', V, { sheet: { shield } }).c('A').weaponOptions.some((x) => x.weaponId?.startsWith('longsword'));
    expect([at(false), at(true)]).toEqual([true, false]);
  });

  it('Skybolt Spear: Kadim Şimşek 6d8, DEX eklenmez', () => {
    const at = (v: number) => { const r = S('skybolt-spear', v, {}, { place: { B: o(8, 3) } }); const s = bas(r, 'skybolt-spear/o1', { hedef: 'B', z: { hasar: 'min' } }); return olay(s, 'attack_resolved')[0]?.rawDamage; };
    const [once, simdi] = iki(at); expect([simdi, (once ?? 0) > 6]).toEqual([6, true]);
  });

  it('Unbound Balance Staff: +1 yalnız Unarmed Strike\'a', () => {
    const a = S('unbound-balance-staff', V, { cls: 'monk' }).c('A');
    const ek = (w: string) => { const r = S('unbound-balance-staff', V, { cls: 'monk' }); const s = vurdu(r, w); return olay(s, 'attack_resolved')[0]!.total - 14 - a.proficiency - Math.max(a.modifiers.str, a.modifiers.dex); };
    expect([ek('unarmed-strike'), ek('quarterstaff')]).toEqual([1, 0]);
  });

  it('Javelin of Lightning: 120 ft\'e dek çizgi, 4d6, DC 13 DEX, şafakta bir; hedefte biter', () => {
    const id = 'javelin-of-lightning', key = `${id}/cizgi`;
    expect(S(id, ONCE).c('A').features?.some((f) => f.key.includes(key)) ?? false).toBe(false);
    const r = S(id, V, {}, { place: { B: o(5, 3), D: o(9, 3), C: o(1, 7) } });
    const s = bas(r, key, { to: o(5, 3), z: { kurtulma: { B: 1 } } });
    expect(olay(s, 'save_resolved').map((e) => [e.targetId, e.dc, e.ability, e.damageRolls?.length, e.damageType])).toEqual([['B', 13, 'dex', 4, 'lightning']]);
    r.taze('A'); expect(guc(r, key, { to: o(5, 3) }).hata).toBeTruthy();
    const q = S(id, V, {}, { place: { B: o(5, 3), D: o(9, 3), C: o(7, 3) } });
    const t = bas(q, key, { to: o(9, 3), z: { kurtulma: { B: 30, D: 1, C: 1 } } });
    expect(olay(t, 'save_resolved').map((e) => [e.targetId, e.success, e.appliedDamage]).sort((x, y) => String(x[0]).localeCompare(String(y[0])))).toEqual([['B', true, 6], ['C', false, 12], ['D', false, 12]]);
    // Attack eyleminin bir saldırısı yerine: Fighter öbür saldırısını yapabilir.
    expect(vur(q, 'javelin', {}, 'B', true).hata).toBeUndefined();
  });
});

describe('Kozmik Alev Çatlağı, cübbe, sarkaç, koşum, kolye', () => {
  const CUBBE = 'robe-of-the-blindspot', SARKAC = 'abandoned-phylactery-pendulum';
  const W: Kahraman = { cls: 'wizard', level: 11, scores: { wis: 16, dex: 14 } };
  const alev = (extra: Array<{ dice: string; type: string }> = [{ dice: '1d4', type: 'radiant' }], attackBonus = 30) => ({ extra, option: { label: 'Kılıç', attackBonus, damage: '1d8', damageType: 'fire', ranged: false, spell: false, tag: 'mace', weaponId: 'mace', ability: 'str' } });
  /** B, A'ya ateş vurur; ek hasarı verilen türden (Anka alevi: ışıltı). */
  const alevle = (r: Sahne, tur: string | null, z: Zarlar = {}, attackBonus = 30) => { r.yama('B', { itemHits: tur ? [{ label: 'Anka', dice: '1d4', type: tur }] as never : [], traitTurns: {} }); r.taze('B');
    return yap(r, { type: 'attack', actorId: 'B', targetId: 'A', option: alev(undefined, attackBonus).option }, z); };
  const bSirasi = (r: Sahne, uzak = false) => { r.turaGel('B'); if (uzak) r.yama('B', { pos: o(14, 3) }); return r; };
  const catlak = (r: Sahne) => !!r.c('A').effects?.some((e) => e.e218?.catlak);

  it('yalnız ateş ve ışıltıyı birlikte taşıyan vuruş açar, o turun sonunda kapanır', () => {
    const at = (v: number, tur: string | null) => { const r = bSirasi(S(CUBBE, v, W)); alevle(r, tur, { tepki: () => null }); const once = catlak(r); r.son(); return [once, catlak(r)]; };
    expect([at(V, 'radiant'), at(V, 'cold'), at(V, null), at(ONCE, 'radiant')]).toEqual([[true, false], [false, false], [false, false], [false, false]]);
    // Eşyası olmayanda işaret yok.
    const r = bSirasi(S([], V, W)); alevle(r, 'radiant'); expect(catlak(r)).toBe(false);
  });

  it('Yüzyıllık Nöbet: +3 konsantrasyon, çatlağı açan vuruşta ve turun kalanında yok', () => {
    const zarlari = (v: number, tur: string | null) => { const r = bSirasi(S(CUBBE, v, W)); r.yama('A', { concentration: { spell: 'Fly', slotLevel: 3 } as never });
      const s = alevle(r, tur, { tepki: () => null, kurtulma: 12 }); const e = olay(s, 'attack_resolved')[0]!.effects.find((x) => x.kind === 'concentration') as { total: number; natural: number }; return e.total - e.natural - r.c('A').saves.con; };
    expect([zarlari(V, 'cold'), zarlari(V, 'radiant'), zarlari(ONCE, 'radiant')]).toEqual([3, 0, 3]);
  });

  it('Algıdan Silinme: 30 ft öteden dezavantaj, çatlak açıkken yok', () => {
    const uzaktan = (r: Sahne) => { r.yama('D', { pos: o(14, 3) }); return wardSources(r.state, r.c('D'), r.c('A')).filter((x) => x.effect === 'disadvantage').length; };
    const at = (v: number) => { const r = bSirasi(S(CUBBE, v, W)); const once = uzaktan(r); alevle(r, 'radiant', { tepki: () => null }); const acik = uzaktan(r); r.son(); return [once, acik, uzaktan(r)]; };
    expect(iki(at)).toEqual([[1, 1, 1], [1, 0, 1]]);
  });

  it('Zihin Perdesi: çatlakta görünür, tur bitince yine Invisible; çatlak açıkken açılamaz', () => {
    const at = (v: number) => { const r = S(CUBBE, v, W); bas(r, CUBBE, { hedef: null, tetik: ':bonus' }); const g = () => r.c('A').conditions.includes('Invisible'); const ilk = g(); bSirasi(r); alevle(r, 'radiant', { tepki: () => null }); const acik = g(); r.son(); return [ilk, acik, g()]; };
    expect(iki(at)).toEqual([[true, true, true], [true, false, true]]);
    const r = S(CUBBE, V, W); r.yama('A', { effects: [...(r.c('A').effects ?? []), { id: 'k218:catlak', name: 'x', sourceId: 'A', e218: { catlak: true } }] });
    expect(guc(r, CUBBE, { hedef: null, tetik: ':bonus' }).hata).toMatch(/koşul/);
  });

  it('Gölge Kayması: varış altıgenini oyuncu seçer; kancasız zarda öneri', () => {
    const at = (v: number, sec: boolean) => { const r = bSirasi(S(CUBBE, v, W)); const sorulan: ReactionRequest[] = [];
      alevle(r, null, { sorulan, ...(sec ? { tepki: (q: ReactionRequest) => (q.trigger !== 'choice' ? q.suggested : /yön/.test(q.info?.label ?? '') ? { option: 'choice', choice: '0' } : { option: 'choice', choice: q.options[0]!.choices!.find((x) => x.id === '3,1')!.id }) as never } : {}) });
      return [r.c('A').pos, sorulan.filter((q) => q.trigger === 'choice').length] as const; };
    const [once] = at(ONCE, false), [oneri, soru] = at(V, false), [secilen] = at(V, true);
    expect([oneri, soru, secilen]).toEqual([once, 2, o(3, 1)]);
    expect(at(ONCE, false)[1]).toBe(0);
  });

  it('Silik Varlık: Stealth ve Intimidation avantajı', () => {
    const at = (v: number) => { const r = S(CUBBE, v, W); return ['stealth', 'intimidation', 'persuasion'].map((k) => !!r.c('A').effects?.some((e) => e.checkAdvSkill?.some((x) => x.skill === k))); };
    expect(iki(at)).toEqual([[false, false, false], [true, true, false]]);
  });

  it('Filakteri Sarkacı: çatlakta Kör Nokta Perdesi ve 0 HP kurtuluşu kilitli', () => {
    const olur = (v: number, tur: string) => { const r = bSirasi(S(SARKAC, v, W)); r.yama('A', { hp: 1 }); alevle(r, tur, { tepki: () => null }); return r.c('A').hp > 0; };
    expect([olur(ONCE, 'radiant'), olur(V, 'cold'), olur(V, 'radiant')]).toEqual([true, true, false]);
    const perde = (v: number) => { const r = bSirasi(S(SARKAC, v, { ...W, A: undefined } as Kahraman)); r.yama('A', { hp: 200, maxHp: 200 }); alevle(r, 'radiant', { tepki: () => null }); r.yama('A', { economy: { ...r.c('A').economy, reaction: false } });
      const sorulan: ReactionRequest[] = []; alevle(r, null, { sorulan }); return sorulan.some((q) => q.options.some((x) => /Kör Nokta/.test(x.name))); };
    expect(iki(perde)).toEqual([true, false]);
  });

  it('Mora: çatlak karakterdeki gibi (cübbesi ve sarkacı aynı veriyle)', () => {
    const r = bSirasi(S([], V, { cls: 'wizard', sheet: MORA })); alevle(r, 'cold', { tepki: () => null }); const once = catlak(r); alevle(r, 'radiant', { tepki: () => null });
    expect([once, catlak(r), wardSources(r.state, { ...r.c('D'), pos: o(14, 3) }, r.c('A')).length]).toEqual([false, true, 0]);
    r.son(); expect([catlak(r), wardSources(r.state, { ...r.c('D'), pos: o(14, 3) }, r.c('A')).length]).toEqual([false, 1]);
  });

  it("Champion's Crag Harness: Rage ya da sınıfın kendi savaş duruşunda direnç", () => {
    const at = (rage: boolean | 'durus') => { const r = S('champions-crag-harness', V, { cls: 'barbarian' }); if (rage === true) r.yama('A', { rage: { damage: 2 } as never });
      if (rage === 'durus') { const a = r.c('A'); r.yama('A', { paket: { ...a.paket!, ozellikler: [...a.paket!.ozellikler, { key: 'ezgi/durus', ad: 'Ezgi', ilkeller: [{ tur: 'bicim', id: 'ezgi', sure: 10, acBonusu: 2 }] }] }, effects: [...(a.effects ?? []), { id: 'pk-bicim:ezgi:A', name: 'Ezgi', sourceId: 'A', ac: 2 }] }); }
      yap(r, { type: 'dodge' }); return r.c('A').effects?.some((e) => e.resist?.includes('force')) ?? false; };
    expect([at(false), at(true), at('durus')]).toEqual([false, true, true]);
  });

  it('Spellspark Pendant: ek okun hedefini büyücü seçer', () => {
    const at = (v: number, sec: string | null) => { const r = S('spellspark-pendant', v, { cls: 'wizard', sheet: { spellNames: ['Magic Missile'] } });
      const s = buyu(r, 'Magic Missile', { targetId: 'B', slotLevel: 1 }, sec ? { tepki: (q) => (q.trigger === 'choice' ? { option: 'choice', choice: sec } : null) as never } : {});
      return s.events.flatMap((e) => (e.type === 'save_resolved' || e.type === 'map_effect' ? [e.targetId] : [])); };
    expect([at(ONCE, null), at(V, null), at(V, 'D')]).toEqual([['B'], ['B'], ['D']]);
  });
});

it('savaş duruşu: Rage değil, sınıfın kendi süreli biçimi', () => {
  const r = S([], V); expect(savasDurusu218(r.c('A'))).toBe(false);
});

describe('özel oklar: yay ya da arbalet atışında seçilir', () => {
  const OKLAR = ['steamveil-arrow', 'hoarfrost-arrow', 'roaring-knockback-arrow', 'blightbone-arrow', 'arcing-bolt-arrow', 'shadowpierce-arrow'];
  const YER = { A: o(1, 3), B: o(8, 3), C: o(1, 1), D: o(9, 3) };
  const yayla = (id: string | string[], v: number, x: Partial<Kur> = {}, silah = 'Longbow') => S(id, v, { sheet: { weapons: [{ name: silah }] } } as Kahraman, { place: YER, ...x });
  /** İlk seçeneği (ya da adı uyanı) kullanır; başka istemde öneri. */
  const sec = (ad?: RegExp, sorulan: ReactionRequest[] = []): Zarlar => ({ sorulan, tepki: ((q: ReactionRequest) => (q.trigger === 'ammo' ? { option: (q.options.find((x) => !ad || ad.test(x.name)) ?? q.options[0]!).id } : q.suggested)) as never });
  const hak = (r: Sahne, id: string) => Object.entries(r.c('A').resources).find(([k]) => k.includes(id))?.[1];
  const alanlar = (r: Sahne) => (r.state.map!.zones ?? []).map((z) => [z.surface ?? z.spellId, z.hexes.length]);

  it('düğme yok, atışta sorulur; ıskada da harcanır, düz okta kalır', () => {
    for (const id of OKLAR) {
      const dugme = (v: number) => (yayla(id, v).c('A').features ?? []).some((f) => f.key.includes(`${id}/o0`));
      expect([id, dugme(ONCE), dugme(V)]).toEqual([id, true, false]);
      const r = yayla(id, V), sorulan: ReactionRequest[] = []; vurdu(r, 'longbow', { ...sec(undefined, sorulan), saldiri: 1 });
      expect([id, sorulan.filter((q) => q.trigger === 'ammo').length, hak(r, id)]).toEqual([id, 1, 0]);
      expect(r.c('A').effects?.some((e) => e.endsOnAttack136)).toBe(false);
      const d = yayla(id, V); vurdu(d, 'longbow', { tepki: () => null }); expect([id, hak(d, id)]).toEqual([id, 1]);
      // İkinci atışta ok bitti: sorulmaz.
      r.taze('A'); const s2: ReactionRequest[] = []; vurdu(r, 'longbow', sec(undefined, s2)); expect(s2.filter((q) => q.trigger === 'ammo')).toEqual([]);
    }
  });

  it('yalnız yay ve arbalet: arbaletle sorulur, sapan ve fırlatılan silahla sorulmaz', () => {
    const sorar = (silah: string, wid: string) => { const r = yayla('blightbone-arrow', V, { place: { ...YER, B: o(4, 3) } }, silah), q: ReactionRequest[] = []; vurdu(r, wid, sec(undefined, q), 'B', true); return q.some((x) => x.trigger === 'ammo'); };
    expect([sorar('Light crossbow', 'light-crossbow'), sorar('Sling', 'sling'), sorar('Dart', 'dart')]).toEqual([true, false, false]);
  });

  it('ok seçimi tepki değil: tepki ayarı "Asla" ya da "Her zaman" iken de sorulur, yapay zekâ öneriyi kullanır', () => {
    const q: ReactionRequest = { reactorId: 'A', trigger: 'ammo', options: [{ id: 'x', name: 'x' }], suggested: { option: 'x' } };
    expect((['ask', 'never', 'always', 'ai'] as const).map((p) => decideBy(p, q))).toEqual(['ask', 'ask', 'ask', { option: 'x' }]);
  });

  it('birden çok ok: seçilen işler, bir atışta tek ok', () => {
    const r = yayla(['blightbone-arrow', 'shadowpierce-arrow'], V); const s = vurdu(r, 'longbow', sec(/Shadowpierce/));
    expect([ekler(s).map((x) => x.type), hak(r, 'blightbone'), hak(r, 'shadowpierce')]).toEqual([['necrotic'], 1, 0]);
  });

  it('Steamveil: 30 ft ötede de 10 ft yarıçaplı buhar, 2 tur', () => {
    const at = (v: number) => { const r = yayla('steamveil-arrow', v); if (v === ONCE) bas(r, 'steamveil-arrow/o0', { hedef: null }); vurdu(r, 'longbow', sec()); return alanlar(r); };
    expect(iki(at)).toEqual([[], [['steam', 19]]]);
  });

  it('Hoarfrost: isabette 1d6 soğuk, 5 ft buz ve hemen DC 13 DEX; ıskada yalnız hedefin altıgeninde buz', () => {
    const at = (saldiri: number, kurtulma: number) => { const r = yayla('hoarfrost-arrow', V); const s = vurdu(r, 'longbow', { ...sec(), saldiri, kurtulma });
      return [ekler(s).map((x) => x.type), alanlar(r), (r.state.map!.zones ?? []).map((z) => z.dc), r.c('B').conditions.includes('Prone'), r.c('D').conditions.includes('Prone')]; };
    expect(at(14, 1)).toEqual([['cold'], [['ice', 7]], [13], true, true]);
    expect(at(14, 18)).toEqual([['cold'], [['ice', 7]], [13], false, false]);
    expect(at(1, 1)).toEqual([[], [['ice', 1]], [13], false, false]);
  });

  it('Roaring: çevredeki herkes (dost dahil) patlama merkezinden uzağa, Large üstü itilmez; 100 ft gürültü uyuyanları uyandırır', () => {
    const it = (kurtulma: number, x: Partial<Kahraman> = {}) => { const r = S('roaring-knockback-arrow', V, { sheet: { weapons: [{ name: 'Longbow' }] }, ...x } as Kahraman, { place: { ...YER, C: o(7, 3) } }); const s = vurdu(r, 'longbow', { ...sec(), kurtulma });
      return [ekler(s).map((q) => q.type), ...['B', 'C', 'D'].map((c) => r.c(c).pos!.col)]; };
    expect(it(1)).toEqual([['thunder'], 10, 5, 11]);
    expect(it(18)).toEqual([['thunder'], 8, 7, 9]);
    expect(it(1, { D: { size: 'H' } })[3]).toBe(9);
    const uyan = (saldiri: number) => { const r = yayla('roaring-knockback-arrow', V, { state: { groups: [{ id: 'g', name: 'g', state: 'asleep', members: ['D'], hexes: [], neighbors: [] }] as never } }); r.yama('D', { pos: o(14, 8) });
      vurdu(r, 'longbow', { ...sec(), saldiri }); return r.state.groups![0]!.state; };
    expect([uyan(14), uyan(1)]).toEqual(['alarmed', 'asleep']);
  });

  it('Blightbone: 1d6 nekrotik, 2 tur iyileşme yok', () => {
    const r = yayla('blightbone-arrow', V); const s = vurdu(r, 'longbow', sec());
    expect([ekler(s).map((x) => [x.type, x.rolls.length]), r.c('B').effects?.filter((e) => e.noHeal).length]).toEqual([[['necrotic', 1]], 1]);
  });

  it('Arcing Bolt: sıçrayacağı en çok 2 düşmanı atan seçer, DC 14 DEX yarı', () => {
    const E = ['E1', 'E2'].map((id, i) => ({ ...yayla([], V).c('D'), id, name: id, pos: o(8, 1 + i) }));
    const r = yayla('arcing-bolt-arrow', V, { extra: E, place: { ...YER, E1: o(8, 1), E2: o(8, 2) } });
    const s = vurdu(r, 'longbow', { tepki: ((q: ReactionRequest) => { if (q.trigger === 'ammo') return { option: q.options[0]!.id }; const c = q.options[0]!.choices ?? []; const x = c.find((y) => y.id === 'E1') ?? c.find((y) => y.id === 'D'); return x ? { option: 'choice', choice: x.id } : null; }) as never });
    expect(olay(s, 'save_resolved').map((e) => [e.targetId, e.dc, e.ability]).sort()).toEqual([['D', 14, 'dex'], ['E1', 14, 'dex']]);
  });

  it('Shadowpierce: 2d6 nekrotik, DC 15 CON ya da Blinded, 5 ft büyülü karanlık', () => {
    const r = yayla('shadowpierce-arrow', V); const s = vurdu(r, 'longbow', sec());
    expect([ekler(s).map((x) => [x.type, x.rolls.length]), olay(s, 'save_resolved').map((e) => e.dc), r.c('B').conditions.includes('Blinded'), alanlar(r)]).toEqual([[['necrotic', 2]], [15], true, [['darkness', 7]]]);
  });

  describe('düğmeyle takılan oklar', () => {
    /** Oku takar, B'ye `yer`den isabet ettirir (kurtulma 1; B Haste altında). */
    const at = (id: string, v: number, B: { col: number; row: number }) => {
      const r = yayla(id, v, { place: { ...YER, B, D: o(B.col + 1, 3) } });
      r.yama('B', { effects: [{ id: 'spells:haste', name: 'Haste', sourceId: 'D', until: 99 }] as never });
      yap(r, { type: 'use_feature', feature: (r.c('A').features ?? []).find((f) => f.key.endsWith(':serbest'))!.key });
      return { r, s: vurdu(r, 'longbow', { kurtulma: 1 }) };
    };
    const YAKIN = o(4, 3), UZAK = o(8, 3), EN_UZAK = o(13, 3);

    it('Watersplash: 30 ft\'ten uzakta da 5 ft su, 3 tur; 217 ve altında yalnız 30 ft içinde', () => {
      const su = (v: number, B: { col: number; row: number }) => { const { r } = at('watersplash-arrow', v, B); return (r.state.map!.zones ?? []).map((z) => [z.surface, z.hexes.length, z.until]); };
      const acik = [['water', 7, 3]];
      expect([YAKIN, UZAK, EN_UZAK].map((B) => su(V, B))).toEqual([acik, acik, acik]);
      expect([YAKIN, UZAK, EN_UZAK].map((B) => su(ONCE, B))).toEqual([acik, [], []]);
    });
    it('Splitflight, Transposition, Spellsever, Knockdown: uzakta da yakındaki gibi, 218 = 217', () => {
      for (const id of ['splitflight-arrow', 'transposition-arrow', 'spellsever-arrow', 'knockdown-blunt-arrow']) {
        const iz = (v: number, B: { col: number; row: number }) => { const { r, s } = at(id, v, B); return JSON.stringify([s.events.map((e) => [e.type, 'targetId' in e ? e.targetId : null]), ekler(s).map((x) => x.type), r.c('B').conditions, (r.c('B').effects ?? []).map((e) => e.name)]); };
        expect([id, iz(V, UZAK)]).toEqual([id, iz(V, YAKIN)]);
        expect([id, iz(ONCE, UZAK)]).toEqual([id, iz(V, UZAK)]);
      }
    });
  });

  it('yapay zekânın önerisi: sağlam düşmana ek hasarlı ok; ölecek hedefe ve dostun yanına atmaz', () => {
    const on = (id: string, hp: number, c = YER.C) => { const r = yayla(id, V, { place: { ...YER, C: c } }); r.yama('B', { hp }); const q: ReactionRequest[] = []; vurdu(r, 'longbow', { sorulan: q, tepki: () => null }); return !!q.find((x) => x.trigger === 'ammo')?.suggested; };
    expect([on('blightbone-arrow', 300), on('blightbone-arrow', 2), on('hoarfrost-arrow', 300), on('hoarfrost-arrow', 300, o(7, 3)), on('steamveil-arrow', 300)]).toEqual([true, false, true, false, false]);
  });
});
