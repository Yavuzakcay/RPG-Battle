/**
 * Görev HEDEF-SOR (kural sürümü 187; DECISIONS.md HEDEF-SOR): Power Word Stun, Kill, Heal hedefsiz, Prismatic Spray ve Reverse Gravity
 * nişansız yapılamaz ve yuva harcanmaz; menzil, görüş ve ölü olmama tek ortak denetimden (`hedefSor.ts`). 186 ve altı aynen.
 */
import { describe, expect, it } from 'vitest';
import { spells } from '../data';
import type { Rng } from '../rules/dice';
import type { Offset } from '../rules/hex';
import type { ReactionRequest } from '../rules/reactionChoice';
import { areaActCommand, areaActPreview, effectTargets, spellMenu, spellTargets, type AreaAct } from '../ui/hud';
import { attackChoices } from '../ui/mapView';
import { chooseCommand } from './ai';
import { arena, caster, type Run } from './b93fixtures';
import { GM, P1 } from './fixtures';
import { HEDEF_SOR_VERSION as YENI } from './hedefSorSurum';
import type { Combatant, Command } from './types';

const ESKI = YENI - 1;
const SOZ = ['Power Word Stun', 'Power Word Kill', 'Power Word Heal'];
const NISAN = ['Prismatic Spray', 'Reverse Gravity'];
const BES = [...SOZ, ...NISAN];
const o = (col: number, row: number): Offset => ({ col, row });
const sp = (ad: string) => spells.find((s) => s.name === ad)!;
type Yer = [string, Partial<Combatant>, Offset];

/** 40 sütunlu düz alan; A (3,3) beş büyüyü ve Wish'i bilir. */
function sahne(rules: number, foes: Yer[], dost?: [Partial<Combatant>, Offset], a: Partial<Combatant> = {}): Run {
  const r = arena(caster({ hp: 100, maxHp: 100, spellNames: [...BES, 'Wish'], spellSlots: [4, 3, 3, 3, 3, 1, 1, 1, 1], ...a }), foes, { rules, ...(dost ? { ally: dost } : {}) });
  r.state = { ...r.state, map: { ...r.state.map!, tiles: Array.from({ length: 11 }, () => '.'.repeat(40)) } };
  r.events = [{ type: 'battle_started', state: r.state }];
  return r;
}
const yap = (spellName: string, x: Partial<Extract<Command, { type: 'cast_spell' }>> = {}): Command => ({ type: 'cast_spell', actorId: 'A', spellName, ...x });
const ret = (r: Run, c: Command, rng?: Rng) => { const x = r.try(c, P1, rng); return x.ok ? null : x.error; };
const yuva = (r: Run) => r.c('A').spellSlots.slice(6).join('');

describe('HEDEF-SOR: hedefsiz ya da nişansız komut', () => {
  it('beş büyü de reddedilir, yuva ve eylem harcanmaz (186: yuva gider, etki yok)', () => {
    for (const ad of BES) {
      const r = sahne(YENI, [['B', {}, o(6, 3)]]);
      expect([ad, ret(r, yap(ad))]).toEqual([ad, SOZ.includes(ad) ? 'Hedef seçmelisin.' : 'Hedef altıgen seçmelisin.']);
      const e = sahne(ESKI, [['B', {}, o(6, 3)]]);
      e.do(yap(ad));
      expect([ad, yuva(e) === '111', e.c('B').hp, e.c('B').conditions]).toEqual([ad, false, 60, []]);
    }
  });
  it('geçersiz komutta Counterspell sorulmaz, Slow\'un başarısızlık zarı yuvayı götürmez', () => {
    const karsi = [{ id: 'mage:counterspell', name: 'Counterspell', kind: 'counterspell', save: 'con', dc: 30, rangeFt: 60 }] as unknown as Combatant['reactions'];
    const r = sahne(YENI, [['B', { reactions: karsi }, o(6, 3)]]);
    const soru: ReactionRequest[] = [];
    const rng = Object.assign(() => 0.5, { react: (q: ReactionRequest) => { soru.push(q); return q.suggested; } }) as Rng;
    for (const ad of BES) expect(ret(r, yap(ad), rng)).not.toBeNull();
    expect(soru).toEqual([]);
    const yavas = sahne(YENI, [['B', {}, o(6, 3)]], undefined, { effects: [{ id: 'spells:slow', name: 'Slow', sourceId: 'B', slowed: true }] as Combatant['effects'] });
    expect(ret(yavas, yap('Reverse Gravity'), () => 0)).toBe('Hedef altıgen seçmelisin.');
  });
});

describe('HEDEF-SOR: Power Word', () => {
  it('Stun ve Kill: 60 ft içinde, görülen, ölü olmayan bir yaratığa; kendine değil (186: denetim yok)', () => {
    for (const ad of ['Power Word Stun', 'Power Word Kill']) {
      const r = sahne(YENI, [['B', {}, o(15, 3)], ['E', {}, o(16, 3)]]);
      expect([ad, ret(r, yap(ad, { targetId: 'E' }))]).toEqual([ad, expect.stringContaining('menzil dışında')]);
      expect(ret(r, yap(ad, { targetId: 'A' }))).toBe('Kendini hedefleyemezsin.');
      const olaylar = r.do(yap(ad, { targetId: 'B' }));
      expect(JSON.stringify(olaylar)).not.toContain('elle uygulanır');
      expect(ad === 'Power Word Kill' ? r.c('B').hp : r.c('B').conditions).toEqual(ad === 'Power Word Kill' ? 0 : ['Stunned']);
      r.replays();
      expect(sahne(ESKI, [['B', {}, o(15, 3)], ['E', {}, o(16, 3)]]).try(yap(ad, { targetId: 'E' })).ok).toBe(true);
      expect(ret(sahne(YENI, [['B', { hp: 0, life: 'dead' }, o(6, 3)]]), yap(ad, { targetId: 'B' }))).toBe('Hedef ayakta değil.');
      const duvar = sahne(YENI, [['B', {}, o(8, 3)]]);
      duvar.state = { ...duvar.state, map: { ...duvar.state.map!, tiles: duvar.state.map!.tiles.map((x) => `${x.slice(0, 5)}s${x.slice(6)}`) } };
      expect([ad, ret(duvar, yap(ad, { targetId: 'B' }))]).toEqual([ad, expect.stringContaining('görülemiyor')]);
    }
  });
  it('Distant Spell menzili 120 ft yapar', () => {
    const r = sahne(YENI, [['B', {}, o(20, 3)]], undefined, { metamagic: { distant: 1 }, resources: { sorceryPoints: 5 } } as Partial<Combatant>);
    expect(ret(r, yap('Power Word Kill', { targetId: 'B' }))).toContain('menzil dışında');
    const uzak = r.try(yap('Power Word Kill', { targetId: 'B', metamagic: ['distant'] }));
    expect(uzak.ok ? uzak.state.combatants.B!.hp : uzak.error).toBe(0);
    expect([spellTargets(r.state, 'A', 'Power Word Kill'), spellTargets(r.state, 'A', 'Power Word Kill', ['distant'])]).toEqual([[], ['B']]);
  });
  it('Heal: kendine ve 0 HP\'deki, ölmemiş dosta; ölüye değil', () => {
    const olen = { hp: 0, life: 'dying', conditions: ['Unconscious', 'Prone'], deathSaves: { successes: 0, failures: 1 } } as Partial<Combatant>;
    const r = sahne(YENI, [['B', {}, o(6, 3)]], [olen, o(10, 3)]);
    r.do(yap('Power Word Heal', { targetId: 'C' }));
    expect([r.c('C').hp, r.c('C').life]).toEqual([30, 'alive']);
    r.replays();
    const k = sahne(YENI, [['B', {}, o(6, 3)]], undefined, { hp: 12 });
    k.do(yap('Power Word Heal', { targetId: 'A' }));
    expect(k.c('A').hp).toBe(100);
    expect(ret(sahne(YENI, [['B', {}, o(6, 3)]], [{ hp: 0, life: 'dead' }, o(4, 3)]), yap('Power Word Heal', { targetId: 'C' }))).toBe('Hedef ayakta değil.');
  });
});

describe('HEDEF-SOR: nişan', () => {
  it('Prismatic Spray seçilen yöndeki 60 ft koniye; kendi altıgeni yön değil', () => {
    const r = sahne(YENI, [['B', {}, o(6, 3)], ['E', {}, o(0, 3)]]);
    expect(ret(r, yap('Prismatic Spray', { targetHex: o(3, 3) }))).toBe('Yön için başka bir altıgen seçmelisin.');
    r.do(yap('Prismatic Spray', { targetHex: o(9, 3) }));
    expect([r.c('B').hp < 60, r.c('E').hp]).toEqual([true, 60]);
    r.replays();
  });
  it('Reverse Gravity 100 ft içindeki noktaya, 50 ft çevresindekilere (186: menzil denetlenmez)', () => {
    const yer: Yer[] = [['B', {}, o(23, 3)], ['E', {}, o(34, 3)]];
    const r = sahne(YENI, yer);
    expect(ret(r, yap('Reverse Gravity', { targetHex: o(24, 3) }))).toContain('menzil dışında');
    r.do(yap('Reverse Gravity', { targetHex: o(23, 3) }));
    expect([r.c('B').hp < 60, r.c('E').hp, r.c('A').concentration?.spell]).toEqual([true, 60, 'Reverse Gravity']);
    r.replays();
    expect(sahne(ESKI, yer).try(yap('Reverse Gravity', { targetHex: o(24, 3) })).ok).toBe(true);
  });
  it('Gaze of Two Minds: koni bağlı dostun yerinden geçerliyse etkisi de oradan çıkar, yuva boşa gitmez', () => {
    const bag = { effects: [{ id: 'gaze-of-two-minds', name: 'Gaze', sourceId: 'A', gazeAt: 'C', until: 99 }] as Combatant['effects'] };
    // Nişan büyücünün kendi altıgeni: kendi yerinden yön değil, dostun (9,3) yerinden batıya doğru: B arada.
    const r = sahne(YENI, [['B', {}, o(6, 3)]], [{}, o(9, 3)], bag);
    r.do(yap('Prismatic Spray', { targetHex: o(3, 3) }));
    expect([r.c('B').hp < 60, r.c('A').hp, r.c('C').hp, yuva(r)]).toEqual([true, 100, 30, '011']);
  });
});

describe('HEDEF-SOR: Wish ile kopyalanan', () => {
  it('Power Word Stun, Prismatic Spray ve Reverse Gravity aynı denetimden geçer ve işler (186: 9. seviye yuva boşa gider)', () => {
    for (const ad of ['Power Word Stun', ...NISAN]) {
      const r = sahne(YENI, [['B', {}, o(8, 3)]]);
      expect([ad, ret(r, yap('Wish', { choice: ad })) !== null]).toEqual([ad, true]);
      r.do(yap('Wish', { choice: ad, targetIds: ['B'] }));
      expect([ad, ad === 'Power Word Stun' ? r.c('B').conditions.includes('Stunned') : r.c('B').hp < 60, yuva(r)]).toEqual([ad, true, '110']);
      r.replays();
      const e = sahne(ESKI, [['B', {}, o(8, 3)]]);
      e.do(yap('Wish', { choice: ad, targetIds: ['B'] }));
      expect([ad, e.c('B').hp, e.c('B').conditions]).toEqual([ad, 60, []]);
    }
    const uzak = sahne(YENI, [['B', {}, o(16, 3)], ['E', {}, o(24, 3)]]);
    expect(ret(uzak, yap('Wish', { choice: 'Power Word Stun', targetIds: ['B'] }))).toContain('menzil dışında');
    expect(ret(uzak, yap('Wish', { choice: 'Reverse Gravity', targetIds: ['E'] }))).toContain('menzil dışında');
    expect(ret(uzak, yap('Wish', { choice: 'Prismatic Spray', targetIds: ['E'] }))).toContain('alanın dışında');
  });
});

describe('HEDEF-SOR: Hazırla ile tutulan Prismatic Spray ve Reverse Gravity', () => {
  /** A büyüyü tutar, B yürür ve tetikler; motorun önerisi uygulanır. */
  const sal = (rules: number, ad: string, foes: Yer[], to: Offset, dost?: [Partial<Combatant>, Offset]) => {
    const r = sahne(rules, foes, dost);
    r.do({ type: 'ready', actorId: 'A', trigger: 'yakina-gelir', response: { kind: 'spell', spellName: ad, slotLevel: 7 } } as Command, P1);
    r.do({ type: 'end_turn', actorId: 'A' }, P1);
    let istem: ReactionRequest | undefined;
    r.do({ type: 'move', actorId: 'B', to } as Command, GM, Object.assign(() => 0.5, { react: (q: ReactionRequest) => { if (q.trigger === 'ready') istem = q; return q.suggested; } }) as Rng);
    r.replays();
    return { r, sira: istem?.options[0]?.choices?.map((c) => c.id).join(''), oneri: istem?.suggested?.choice ?? null, sor: !!istem?.sor };
  };
  it('Prismatic Spray hedef sorar; öneri tetikleyen düşmana, dostu koniye almaz (186: hedefsiz, boşa gider)', () => {
    const y = sal(YENI, 'Prismatic Spray', [['B', {}, o(11, 3)], ['E', {}, o(3, 9)]], o(9, 3), [{}, o(1, 1)]);
    expect([y.sira, y.oneri]).toEqual(['BEC', 'B']);
    expect([y.r.c('B').hp < 60, y.r.c('C').hp, y.r.c('E').hp]).toEqual([true, 30, 60]);
    // Kurtulan dost da değilen sayılır: dost düşmanın yolunda, öneri öbür düşman.
    const yolda = sal(YENI, 'Prismatic Spray', [['B', {}, o(11, 3)], ['E', {}, o(3, 9)]], o(9, 3), [{ saves: { str: 30, dex: 30, con: 30, int: 30, wis: 30, cha: 30 }, immunities: ['cold', 'poison', 'fire', 'acid', 'lightning'] }, o(7, 3)]);
    expect(yolda.oneri).toBe('E');
    const e = sal(ESKI, 'Prismatic Spray', [['B', {}, o(11, 3)]], o(9, 3));
    expect([e.sira, e.r.c('B').hp]).toEqual(['-', 60]);
  });
  it('Reverse Gravity seçilen yaratığın üstüne; büyücü alanda kalacaksa öneri boş, "Her zaman" da sorar', () => {
    const y = sal(YENI, 'Reverse Gravity', [['B', {}, o(11, 3)]], o(9, 3));
    expect([y.sira, y.oneri, y.sor, y.r.c('B').hp]).toEqual(['BA', null, true, 60]);
    const temiz = sal(YENI, 'Reverse Gravity', [['B', {}, o(11, 3)], ['E', {}, o(20, 3)]], o(9, 3));
    expect([temiz.sira, temiz.oneri, temiz.r.c('E').hp < 60, temiz.r.c('A').hp]).toEqual(['BEA', 'E', true, 100]);
    expect(sal(ESKI, 'Reverse Gravity', [['B', {}, o(11, 3)]], o(9, 3)).sira).toBe('-');
  });
});

describe('HEDEF-SOR: yapay zekâ', () => {
  it('Power Word Kill ve Stun yalnız menzildeki hedefe (186: 100 ft ötedekine)', () => {
    for (const ad of ['Power Word Kill', 'Power Word Stun']) {
      const sec = (rules: number, col: number) => {
        const r = sahne(rules, [['B', { hp: 90, maxHp: 90 }, o(col, 3)]], undefined, { spellNames: [ad], ownerId: 'p1' });
        const c = chooseCommand(r.state);
        return c.type === 'cast_spell' ? c.targetId : null;
      };
      expect([ad, sec(YENI, 10), sec(YENI, 23), sec(ESKI, 23)]).toEqual([ad, 'B', null, 'B']);
    }
  });
});

describe('HEDEF-SOR: savaş menüsü', () => {
  it('Power Word hedef kipinde, Prismatic Spray ve Reverse Gravity alan nişanında', () => {
    const r = sahne(YENI, [['B', {}, o(6, 3)]]);
    expect(Object.fromEntries(spellMenu(r.c('A')).map((x) => [x.spell.name, x.kind]))).toMatchObject({
      'Power Word Stun': 'target', 'Power Word Kill': 'target', 'Power Word Heal': 'target', 'Prismatic Spray': 'area', 'Reverse Gravity': 'area' });
  });
  it('parlayan hedefler motorun kabul ettikleri; dosta Kill ve düşmana Heal onay ister', () => {
    const r = sahne(YENI, [['B', {}, o(8, 3)], ['E', {}, o(20, 3)], ['F', { conditions: ['Invisible'] }, o(7, 5)]], [{ hp: 0, life: 'dying' }, o(4, 4)]);
    for (const ad of SOZ) {
      const hedef = spellTargets(r.state, 'A', ad);
      expect([ad, hedef]).toEqual([ad, ['B', 'C']]);
      for (const id of ['B', 'C', 'E', 'F']) expect([ad, id, r.try(yap(ad, { targetId: id })).ok]).toEqual([ad, id, hedef.includes(id)]);
    }
    const onay = (ad: string, id: string) => attackChoices(r.state, 'A', id).find((c) => c.id === `s-${ad}`)?.cross;
    expect([onay('Power Word Kill', 'B'), onay('Power Word Kill', 'C'), onay('Power Word Heal', 'C'), onay('Power Word Heal', 'B')]).toEqual([undefined, 'ally', undefined, 'foe']);
  });
  it('nişan önizlemesi motorla aynı: değecekler, menzil, ve aynı komut geçerli', () => {
    const r = sahne(YENI, [['B', {}, o(8, 3)], ['E', {}, o(26, 3)]], [{}, o(7, 4)]);
    const act = (ad: string): AreaAct => ({ kind: 'spell', spell: { ...sp(ad), area: sp(ad).mechanics.aimArea } });
    for (const [ad, nisan] of [['Prismatic Spray', o(9, 3)], ['Reverse Gravity', o(10, 3)]] as const) {
      const p = areaActPreview(r.state, r.c('A'), act(ad), nisan);
      const x = r.try(areaActCommand('A', act(ad), nisan), P1);
      const degen = x.ok ? new Set(x.events.flatMap((e) => (e.type === 'map_effect' && e.targetId ? [e.targetId] : []))) : null;
      expect([ad, p.error, new Set([...p.foes, ...p.friends].map((c) => c.id))]).toEqual([ad, null, degen]);
      expect([ad, p.friends.map((c) => c.id).includes('A')]).toEqual([ad, ad === 'Reverse Gravity']);
    }
    expect(areaActPreview(r.state, r.c('A'), act('Reverse Gravity'), o(30, 3)).error).toContain('menzil dışında');
  });
  it('Wish seçicisi kopyalanan büyünün hedeflerini gösterir', () => {
    const r = sahne(YENI, [['B', {}, o(8, 3)], ['E', {}, o(20, 3)]]);
    const wish = { ...sp('Wish'), mechanics: { ...sp('Wish').mechanics, effect: { targets: 1, side: 'any', choices: ['Fireball', 'Power Word Stun'] } } } as unknown as ReturnType<typeof sp>;
    expect(effectTargets(r.state, 'A', wish, 'Power Word Stun')).toEqual(['B']);
    expect(effectTargets(r.state, 'A', wish, 'Reverse Gravity')).toEqual(['A', 'B', 'E']);
  });
});
