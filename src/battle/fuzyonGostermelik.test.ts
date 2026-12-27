/**
 * Görev FUZYON-GOSTERMELIK: FUZYON-50'nin 20 ve FUZYON-56'nın 6 füzyonunda, BINEK-DENIZ-HAVA'nın beş kaydında kartta yazan her etki motorda çalışır. Göstermelik kilidi
 * (`src/data/gostermelikYok.test.ts`) yalnız saldırı ekini görür; motorun canavar kimliğiyle okuduğu diğer ebeveyn verileri
 * (süreli durum, pasif, atlama) burada taranır ve düzeltilen davranışlar gerçek savaşta sınanır.
 */
import { describe, expect, it } from 'vitest';
import { combatantFromMonster, execute, startBattle } from './index';
import type { BattleState, Combatant, Command } from './index';
import type { Offset } from '../rules/hex';
import type { Rng } from '../rules/dice';
import { fuzyonMonsters, getMonster } from '../data';
import { GM, P1, mk, scripted, zero } from './fixtures';
import { FRESH_ECONOMY } from './types';
import { A2_RIDERS } from './ridersA2';
import { allRiders } from './riders';
import { attackEffect } from './durations';
import { jumpRangeFeet } from './movement';
import { breathesWater } from './underwaterCore';
import { traitSources } from './classTraits';
import { gucOf } from './katalog109Data';
import { CURRENT_RULES } from './ruleVersion';
import fuzyonJson from '../../data/canavarlar-fuzyon.json';
import tr from '../../data/aciklamalar-tr-canavar.json';
import { lavKaydi } from './lavCore';
import en from '../../data/aciklamalar-en-canavar.json';

const F = fuzyonJson as unknown as { kaynak: Record<string, [string, string]>; canavarlar: Array<{ id: string; name: string }> };
const TR = (tr as unknown as { canavar: Record<string, string> }).canavar;
const EN = (en as unknown as { canavar: Record<string, string> }).canavar;
const YENI = F.canavarlar.slice(26).map((m) => m.id);
const o = (col: number, row: number): Offset => ({ col, row });
const HIGH: Rng = () => 0.9;

/** Gerçek savaş başı kurulumu (pasifler, özellikler), sonra düz zeminde verilen konumlar. */
function field(parts: Combatant[], positions: Record<string, Offset>): BattleState {
  const { state } = startBattle('fz', 'd-z-zemin', parts.map((c) => ({ ...c, initiativeBonus: 0 })),
    scripted(...parts.map((_, i) => [20, 20 - i] as [number, number])), { map: { id: 'kale' } });
  const combatants = { ...state.combatants };
  for (const [id, pos] of Object.entries(positions)) combatants[id] = { ...(combatants[id] as Combatant), pos };
  return { ...state, status: 'active', combatants, map: { ...(state.map as NonNullable<BattleState['map']>), tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) } } as BattleState;
}
const monster = (id: string, cid: string): Combatant => ({ ...combatantFromMonster(getMonster(id), { id: cid }), side: 'enemies' });
const hero = (id = 'A', p: Partial<Combatant> = {}) => mk(id, { ownerId: 'p1', hp: 60, maxHp: 60, ac: 10, modifiers: { ...zero }, ...p });
function run(state: BattleState, cmd: Command, rng: Rng = HIGH) {
  const r = execute(state, cmd, (cmd as { actorId?: string }).actorId === 'A' ? P1 : GM, rng);
  if (!r.ok) throw new Error(r.error);
  return r;
}
const vur = (s: BattleState, actorId: string, name: string, targetId = 'A') =>
  run(s, { type: 'monster_attack', actorId, targetId, attackIndex: s.combatants[actorId]!.attacks.findIndex((a) => a.name === name) });
const saldiri = (r: ReturnType<typeof run>) => r.events.find((e) => e.type === 'attack_resolved') as Extract<(typeof r.events)[number], { type: 'attack_resolved' }>;

describe('36 füzyonun taraması', () => {
  it('seçilen saldırının ebeveyndeki motor etkisi (A2 eki, süreli durum) füzyonda da var', () => {
    expect(YENI).toHaveLength(36);
    let bagli = 0;
    for (const id of YENI) for (const a of getMonster(id).attacks) {
      const ad = a.name.replace(/ \(.*\)$/, '');
      for (const e of F.kaynak[id]!) {
        if (!getMonster(e).attacks.some((x) => x.name === ad)) continue;
        // Aynı adlı iki saldırıda ("Bite (Olm)") hangi ebeveynin olduğu eki belirler; ek yoksa aranacak bir şey de yok.
        if (A2_RIDERS[`${e}:${ad}`]) { bagli += 1; expect(A2_RIDERS[`${id}:${a.name}`], `${id}:${a.name} A2`).toBeDefined(); }
        if (attackEffect(e, ad)) { bagli += 1; expect(attackEffect(id, a.name), `${id}:${a.name} süreli durum`).toEqual(attackEffect(e, ad)); }
      }
      if (allRiders()[`${id}:${a.name}`]?.status === 'yok') expect(A2_RIDERS[`${id}:${a.name}`], `${id}:${a.name}`).toBeDefined();
    }
    expect(bagli).toBe(3); // worg Bite, stirge Proboscis, giant-vulture Gouge
  });

  it('her özellik motorda karşılık bulur ya da açıklamasında savaş dışı yazar; yeni özellik burada kırmızı yanar', () => {
    const s = (id: string) => field([monster(id, 'M'), hero()], { M: o(3, 3), A: o(4, 3) }).combatants.M!;
    const denetim: Record<string, (c: Combatant, id: string) => boolean> = {
      'Pack Tactics': (c) => !!c.packTactics,
      'Spider Climb': (c) => !!c.effects?.some((e) => e.climb),
      'Hold Breath': (c) => breathesWater(c),
      'Water Breathing': (c) => breathesWater(c),
      Amphibious: (c) => breathesWater(c),
      Agile: (c) => !!c.traits?.includes('agile'),
      Jumper: (c) => !!c.effects?.some((e) => e.leap?.dex),
      Flyby: (c) => !!c.traits?.includes('flyby'),
      'Running Leap': (c) => !!c.effects?.some((e) => e.leap),
      // Bağın kendisi `src/battle/binekDenizHava.test.ts`'te; burada kuralının veride olduğu.
      'Coral Shell': (_c, id) => !!gucOf({ kuralSurumu: CURRENT_RULES }, id)?.ozel?.binekBag,
      // Lav kuralı `lav224.test.ts`'te; burada işaretinin veride olduğu.
      Lavaproof: (_c, id) => lavKaydi({ kuralSurumu: CURRENT_RULES }, { monsterId: id })?.tur === 'dayanir',
      'Beast of Burden': (_c, id) => /Savaş dışı/.test(TR[`${id}/trait:beast-of-burden`]!) && /Out of combat/.test(EN[`${id}/trait:beast-of-burden`]!),
    };
    const oz = (fuzyonJson as unknown as { ozellikler: Record<string, Array<{ ad: string; tur: string }>> }).ozellikler;
    for (const id of YENI) for (const f of oz[id]!.filter((x) => x.tur === 'trait')) {
      expect(denetim[f.ad], `${id}: ${f.ad} (denetimi yok)`).toBeDefined();
      expect(denetim[f.ad]!(s(id), id), `${id}: ${f.ad}`).toBe(true);
    }
  });

  it('motordaki ek hasar zarı kartta da yazar (TR ve EN); Compression ve Mimicry savaş dışı notlu', () => {
    let n = 0;
    for (const { id } of F.canavarlar) for (const a of getMonster(id).attacks) for (const x of allRiders()[`${id}:${a.name}`]?.extra ?? []) {
      n += 1;
      const k = `${id}/action:${a.name.toLowerCase().replace(/[()]/g, '').replace(/ /g, '-')}`;
      expect(TR[k], k).toContain(` ve ${x.dice} `);
      expect(EN[k]?.toLowerCase(), k).toContain(`(${x.dice}) ${x.type} damage`);
      expect(a.damage, k).toContain(`(${x.dice})`);
    }
    expect(n).toBe(12); // FUZYON-50'nin 8'i, Uğursuz Arı + Akrep Porsuk, Kor Akrep, İp Yarasası
    for (const k of ['reachhorse/trait:compression', 'ravenbaboon/trait:mimicry']) {
      expect(TR[k], k).toMatch(/Savaş dışı/);
      expect(EN[k], k).toMatch(/Out of combat/);
    }
  });

  it('koşullu hasar (hedef Bloodied, hücum) kartın hasar satırında da yazar (TR ve EN), kartta yazan zar motordakiyle aynı', () => {
    const bosluklu = (d: string) => d.replace(/([+-])/, ' $1 ');
    const TUR: Record<string, string> = { bludgeoning: 'ezici', piercing: 'delici', slashing: 'kesici' };
    const KOSUL: Record<string, [RegExp, RegExp]> = {
      targetBloodied: [/, hedef Bloodied ise /, / if the target is Bloodied\.$/],
      charge: [/, yaratık hemen önce hedefe doğru düz 20\+ ft ilerlediyse /, / moved 20\+ feet straight toward the target immediately before the hit\.$/],
    };
    const bulunan: string[] = [];
    for (const { id, name } of F.canavarlar) for (const a of getMonster(id).attacks) {
      const x = allRiders()[`${id}:${a.name}`]?.replace;
      if (!x) continue;
      const k = `${id}/action:${a.name.toLowerCase().replace(/[()]/g, '').replace(/ /g, '-')}`;
      bulunan.push(k);
      const [tr, en] = KOSUL[x.when]!;
      expect(TR[k], k).toMatch(tr);
      expect(TR[k], k).toContain(` ${bosluklu(x.dice)} ${TUR[x.type!]} hasar.`);
      for (const metin of [EN[k]!, a.damage]) {
        expect(metin, k).toMatch(en);
        expect(metin.toLowerCase(), k).toContain(`(${bosluklu(x.dice)}) ${x.type} damage if the`);
      }
      if (x.when === 'charge') expect(EN[k], k).toContain(`if the ${name.toLowerCase()} moved`);
    }
    expect(bulunan.sort()).toEqual(['hornfang/action:ram', 'reachhorse/action:ram', 'sky-jackal/action:beak']);
  });

  it('açıklamada ebeveynin adı kalmaz', () => {
    for (const id of YENI) for (const [k, v] of Object.entries(TR)) if (k.startsWith(`${id}/`)) expect(v, k).not.toMatch(/worg|stirge|kırkaya/i);
    for (const m of fuzyonMonsters()) expect(TR[`${m.id}/action:bite`] ?? '', m.id).not.toMatch(/Worg/);
  });
});

describe('düzeltilen etkiler gerçek savaşta', () => {
  it('Koyun Kurt Bite: hedefe sonraki ilk saldırı avantajlı, ikincisi değil', () => {
    let s = field([monster('wolf-sheep', 'W'), monster('ant-zebra', 'Z'), hero()], { W: o(3, 3), Z: o(5, 3), A: o(4, 3) });
    s = vur(s, 'W', 'Bite').state;
    expect(s.combatants.A!.effects?.some((e) => e.attackedAdv && e.name.endsWith('Sheep Wolf Bite'))).toBe(true);
    s = run(s, { type: 'end_turn', actorId: 'W' }).state;
    const ilk = vur(s, 'Z', 'Hooves');
    expect(saldiri(ilk).mode).toBe('advantage');
    const sonra: BattleState = { ...ilk.state, combatants: { ...ilk.state.combatants, Z: { ...ilk.state.combatants.Z!, economy: { ...FRESH_ECONOMY } } } };
    expect(saldiri(vur(sonra, 'Z', 'Hooves')).mode).toBe('normal');
  });

  it('Agile: Koyun Kurt ve Angora Muhabbet erişimden çıkınca fırsat saldırısı yemez (Karınca Zebra yer)', () => {
    const kac = (id: string) => run(field([monster(id, 'M'), { ...monster('ogre', 'B'), side: 'party' }], { M: o(4, 3), B: o(3, 3) }), { type: 'move', actorId: 'M', to: o(6, 3) })
      .events.some((e) => e.type === 'attack_resolved');
    expect(kac('ant-zebra')).toBe(true);
    expect(kac('wolf-sheep')).toBe(false);
    expect(kac('angora-budgie')).toBe(false);
  });

  it('Çita Kâtip Gouge: Poisoned, hedefin sonraki turunun sonunda biter', () => {
    let s = field([monster('cheetah-secretary', 'C'), hero()], { C: o(3, 3), A: o(4, 3) });
    s = vur(s, 'C', 'Gouge').state;
    expect(s.combatants.A!.conditions).toContain('Poisoned');
    s = run(s, { type: 'end_turn', actorId: 'C' }).state;
    expect(s.combatants.A!.conditions).toContain('Poisoned');
    s = run(s, { type: 'end_turn', actorId: 'A' }).state;
    expect(s.combatants.A!.conditions).not.toContain('Poisoned');
  });

  it('Papağan Müren Bite: hedefin canı tam değilse avantajlı', () => {
    const s = (hp: number) => field([monster('parrot-moray', 'P'), hero('A', { hp })], { P: o(3, 3), A: o(4, 3) });
    const avantaj = (x: BattleState) => traitSources(x, x.combatants.P!, x.combatants.A!).some((k) => k.effect === 'advantage');
    expect([avantaj(s(60)), avantaj(s(59))]).toEqual([false, true]);
    expect(saldiri(vur(s(59), 'P', 'Bite')).mode).toBe('advantage');
  });

  it('Ahtapot Kedi Jumper: koşarak atlama DEX puanı kadar', () => {
    const s = field([monster('tentacle-cat', 'T'), hero()], { T: o(3, 3), A: o(5, 3) });
    const { dex, str } = getMonster('tentacle-cat').abilities;
    expect(dex).not.toBe(str);
    expect(jumpRangeFeet(s.combatants.T!, true, s)).toBe(dex);
  });
});
