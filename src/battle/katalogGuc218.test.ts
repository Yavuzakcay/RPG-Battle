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
import { itmeyeDirencli } from './itmeKoruma';
import { olumDez218, savasDurusu218 } from './etki218';
import type { DiceHook, Rng } from '../rules/dice';
import type { ReactionRequest } from '../rules/reactionChoice';
import type { BattleEvent, Command } from './types';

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

it('savaş duruşu: Rage değil, sınıfın kendi süreli biçimi', () => {
  const r = S([], V); expect(savasDurusu218(r.c('A'))).toBe(false);
});
