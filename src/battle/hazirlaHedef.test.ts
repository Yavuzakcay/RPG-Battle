/**
 * Görev HAZIRLA-HEDEF (kural sürümü 186; DECISIONS.md HAZIRLA-HEDEF): tutulan büyünün hedef sırası ve önerisi, güvenli hedef yokken
 * "Her zaman" ayarının sorması, Fire Shield karşılığının büyü seviyesine bağışıklığı. 185 ve altı aynen.
 */
import { describe, expect, it } from 'vitest';
import { kagitSheet, sheetFoeCombatant } from '../app/sheetFoe';
import { spells } from '../data';
import type { Rng } from '../rules/dice';
import type { Offset } from '../rules/hex';
import { newBook, runStep } from '../rules/manualDice';
import { decideBy, type ReactionPolicy, type ReactionRequest } from '../rules/reactionChoice';
import { arena, caster, type Run } from './b93fixtures';
import { cagirmaTurBasi } from './cagirma';
import { execute } from './commands';
import { GM, P1 } from './fixtures';
import { HAZIRLA186_VERSION as YENI } from './hazirla186Surum';
import { applyEvents } from './reduce';
import type { AttackOption, BattleEvent, Combatant, Command } from './types';

const ESKI = YENI - 1;
const o = (col: number, row: number): Offset => ({ col, row });
const yuva = (...x: number[]) => [...x, ...Array.from({ length: 9 - x.length }, () => 0)];
type Yer = [string, Partial<Combatant>, Offset];

/** A (listede ilk) büyüyü tutar, B yürür ve tetikler. `dost`: C. Dönen: hazır savaş, B'nin hamlesi. */
function kur(rules: number, spellName: string, foes: Yer[], to: Offset, dost?: [Partial<Combatant>, Offset], a: Partial<Combatant> = {}, sahne?: (r: Run) => void) {
  const sp = spells.find((s) => s.name === spellName)!;
  const yakin = Math.abs(to.col - 3) <= 1;
  const r = arena(caster({ hp: 100, maxHp: 100, spellNames: [spellName], spellSlots: yuva(4, 3, 3, 3, 3, 1, 1, 1, 1), ...a }), foes, { rules, ...(dost ? { ally: dost } : {}) });
  r.events = [{ type: 'battle_started', state: r.state }];
  sahne?.(r);
  r.do({ type: 'ready', actorId: 'A', trigger: yakin ? 'erisime-girer' : 'yakina-gelir', response: { kind: 'spell', spellName, ...(sp.level ? { slotLevel: sp.level } : {}) } } as Command, P1);
  r.do({ type: 'end_turn', actorId: 'A' }, P1);
  return { r, hamle: { type: 'move', actorId: 'B', to } as Command };
}
/** Hamleyi motorun önerisiyle yapar; Hazırla istemini ve olayları döndürür. */
function sal(...x: Parameters<typeof kur>) {
  const { r, hamle } = kur(...x);
  const istemler: ReactionRequest[] = [];
  const rng = Object.assign(() => 0.5, { react: (q: ReactionRequest) => { istemler.push(q); return q.suggested; } }) as Rng;
  const evs = r.do(hamle, GM, rng);
  r.replays();
  const istem = istemler.find((q) => q.trigger === 'ready');
  return { r, evs, istem, sira: istem?.options[0]?.choices?.map((c) => c.id).join(''), oneri: istem?.suggested?.choice ?? null, salindi: evs.some((e) => e.type === 'ready_released') };
}

describe('HAZIRLA-HEDEF: tutulan Fireball', () => {
  it('büyücü listede ilk sıradayken öneri tetikleyen düşman; sonra öbür düşmanlar, en sonda dost ve büyücü (185: büyücünün kendisi)', () => {
    const y = sal(YENI, 'Fireball', [['B', {}, o(11, 3)], ['E', {}, o(13, 5)]], o(8, 3), [{}, o(2, 3)]);
    expect([y.sira, y.oneri, y.salindi]).toEqual(['BECA', 'B', true]);
    expect(y.r.c('B').hp).toBeLessThan(60);
    expect([y.r.c('A').hp, y.r.c('C').hp]).toEqual([100, 30]);
    const e = sal(ESKI, 'Fireball', [['B', {}, o(11, 3)], ['E', {}, o(13, 5)]], o(8, 3), [{}, o(2, 3)]);
    expect([e.sira, e.oneri]).toEqual(['ABEC', 'A']);
    expect(e.r.c('A').hp).toBeLessThan(100);
  });
  it('düşman büyücünün dibindeyse öneri boş: büyü salınmaz, tepki ve hazırlık kalır', () => {
    const y = sal(YENI, 'Fireball', [['B', {}, o(8, 3)]], o(4, 3));
    expect([y.sira, y.istem?.suggested, y.istem?.sor, y.salindi]).toEqual(['BA', null, true, false]);
    expect(y.r.c('A')).toMatchObject({ hp: 100, economy: { reaction: false } });
    expect(y.r.c('A').readied).toBeTruthy();
  });
  it('tetikleyen dipte ama uzakta temiz bir düşman varsa öneri o', () => {
    const y = sal(YENI, 'Fireball', [['B', {}, o(8, 3)], ['E', {}, o(12, 3)]], o(4, 3));
    expect([y.sira, y.oneri]).toEqual(['BEA', 'E']);
    expect(y.r.c('A').hp).toBe(100);
  });
  it('aynı kademede kendi tarafına en az değen önce (D dostun yanında, E temiz); masum da kendi tarafından sayılır', () => {
    const y = sal(YENI, 'Fireball', [['B', {}, o(11, 3)], ['D', {}, o(8, 6)], ['E', {}, o(13, 1)]], o(9, 2), [{}, o(7, 6)]);
    expect([y.sira, y.oneri]).toEqual(['BEDCA', 'B']);
    const m = sal(YENI, 'Fireball', [['B', {}, o(11, 3)]], o(9, 3), [{ side: 'enemies', civilian: true } as Partial<Combatant>, o(9, 4)]);
    expect([m.istem?.suggested, m.istem?.sor]).toEqual([null, true]);
  });
  it('düşmanın Counterspell\'i ölçümü yanıltmaz: dipteki düşmanda öneri yine boş', () => {
    const karsi = [{ id: 'mage:counterspell', name: 'Counterspell', kind: 'counterspell', save: 'con', dc: 30, rangeFt: 60 }] as unknown as Combatant['reactions'];
    expect(sal(YENI, 'Fireball', [['B', { reactions: karsi }, o(8, 3)]], o(4, 3)).istem).toMatchObject({ suggested: null, sor: true });
  });
  it('zincirleme etki de sayılır: büyücüye uzanan yağı tutuşturan ya da dostun yanındaki barutu patlatan Fireball önerilmez', () => {
    const yag = Array.from({ length: 9 }, (_, i) => o(3 + i, 3));
    const y = sal(YENI, 'Fireball', [['B', {}, o(11, 4)]], o(9, 4), undefined, {}, (r) => { r.do({ type: 'place_surface', kind: 'oil', hexes: yag }, GM); });
    expect([y.sira, y.istem?.suggested, y.istem?.sor]).toEqual(['BA', null, true]);
    const barut = sal(YENI, 'Fireball', [['B', {}, o(12, 3)]], o(9, 3), [{}, o(4, 5)], {}, (r) => {
      r.state = { ...r.state, houseRules: { ...r.state.houseRules, barutPatlama: true } as typeof r.state.houseRules };
      r.events = [{ type: 'battle_started', state: r.state }];
      r.do({ type: 'place_object', kind: 'powderKeg', at: o(5, 4) }, GM);
    });
    expect([barut.istem?.suggested, barut.istem?.sor]).toEqual([null, true]);
    // Aynı yerlerde yağ ve fıçı yokken önerilir.
    expect(sal(YENI, 'Fireball', [['B', {}, o(11, 4)]], o(9, 4)).oneri).toBe('B');
    expect(sal(YENI, 'Fireball', [['B', {}, o(12, 3)]], o(9, 3), [{}, o(4, 5)]).oneri).toBe('B');
  });
  it('Sculpt Spells dostu ve büyücüyü koruyorsa dipteki düşman önerilir', () => {
    const y = sal(YENI, 'Fireball', [['B', {}, o(8, 3)]], o(4, 3), [{}, o(3, 4)], { traits: ['sculpt-spells'] });
    expect(y.oneri).toBe('B');
    expect([y.r.c('A').hp, y.r.c('C').hp]).toEqual([100, 30]);
  });
});

describe('HAZIRLA-HEDEF: tutulan Power Word Stun ve Kill', () => {
  it('hedef sorar: tetikleyen, öbür düşmanlar, en sonda dost; büyücü yok; öneri uygulanır (185: hedefsiz, boşa gider)', () => {
    for (const ad of ['Power Word Stun', 'Power Word Kill']) {
      const kisi: Parameters<typeof kur>[2] = [['B', {}, o(11, 3)], ['E', {}, o(12, 5)]];
      const y = sal(YENI, ad, kisi, o(8, 3), [{}, o(3, 4)]);
      expect([ad, y.sira, y.oneri]).toEqual([ad, 'BEC', 'B']);
      expect(ad === 'Power Word Kill' ? y.r.c('B').hp : y.r.c('B').conditions).toEqual(ad === 'Power Word Kill' ? 0 : ['Stunned']);
      expect([y.r.c('A').hp, y.r.c('C').hp, y.r.c('E').hp]).toEqual([100, 30, 60]);
      const e = sal(ESKI, ad, kisi, o(8, 3), [{}, o(3, 4)]);
      expect([ad, e.sira, e.r.c('B').hp, e.r.c('B').conditions]).toEqual([ad, '-', 60, []]);
    }
  });
  it('yalnız 60 ft içindekiler listede (Power Word Heal de)', () => {
    const kose = (r: Run) => { r.state = { ...r.state, combatants: { ...r.state.combatants, A: { ...r.c('A'), pos: o(0, 0) } } }; r.events = [{ type: 'battle_started', state: r.state }]; };
    const dene = (ad: string) => sal(YENI, ad, [['B', {}, o(9, 1)], ['E', {}, o(14, 6)]], o(5, 1), [{ hp: 0, life: 'dying', conditions: ['Unconscious'], deathSaves: { successes: 0, failures: 0 } }, o(14, 4)], {}, kose);
    expect([dene('Power Word Kill').sira, dene('Power Word Stun').sira]).toEqual(['B', 'B']);
    const h = dene('Power Word Heal');
    expect([h.sira, h.oneri]).toEqual(['AB', 'A']);
  });
});

describe('HAZIRLA-HEDEF: uygun düşman yokken', () => {
  it('menzilde yalnız dost varsa ona saldırı önerilmez (185: önerilir)', () => {
    const y = sal(YENI, 'Shocking Grasp', [['B', {}, o(11, 3)]], o(8, 3), [{}, o(3, 4)]);
    expect([y.sira, y.istem?.suggested, y.istem?.sor, y.r.c('C').hp]).toEqual(['C', null, true, 30]);
    expect(sal(ESKI, 'Shocking Grasp', [['B', {}, o(11, 3)]], o(8, 3), [{}, o(3, 4)]).oneri).toBe('C');
  });
  it('hiç geçerli hedef yoksa istem çıkmaz', () => {
    expect(sal(YENI, 'Shocking Grasp', [['B', {}, o(11, 3)]], o(8, 3)).istem).toBeUndefined();
  });
});

describe('HAZIRLA-HEDEF: tutulan iyileştirme', () => {
  it('önce canı en çok eksilen dost ya da büyücü, düşman en sonda', () => {
    const y = sal(YENI, 'Cure Wounds', [['B', { hp: 5 }, o(8, 3)]], o(4, 3), [{ hp: 10 }, o(3, 4)]);
    expect([y.sira, y.oneri]).toEqual(['CAB', 'C']);
    expect(y.r.c('C').hp).toBeGreaterThan(10);
    expect(y.r.c('B').hp).toBe(5);
    expect(sal(YENI, 'Cure Wounds', [['B', {}, o(8, 3)]], o(4, 3), [{}, o(3, 4)], { hp: 20 }).oneri).toBe('A');
    expect(sal(ESKI, 'Cure Wounds', [['B', { hp: 5 }, o(8, 3)]], o(4, 3), [{ hp: 10 }, o(3, 4)]).oneri).toBe('A');
  });
});

describe('HAZIRLA-HEDEF: tutulan iyileştirme 0 HP\'deki dosta', () => {
  const yerde = (life: 'dying' | 'stable' | 'dead'): Partial<Combatant> => ({ hp: 0, life, conditions: ['Unconscious', 'Prone'], deathSaves: { successes: 0, failures: life === 'dead' ? 3 : 1 } } as Partial<Combatant>);
  const dene = (rules: number, life: 'dying' | 'stable' | 'dead', spell = 'Cure Wounds', b: Partial<Combatant> = {}) =>
    sal(rules, spell, [['B', b, o(8, 3)]], o(4, 3), [yerde(life), o(3, 4)], { hp: 40 });
  it('ölmeyen dost listede ve önerilen o (büyücünün canı daha çok eksik olsa da); büyüyle kalkar', () => {
    for (const life of ['dying', 'stable'] as const) {
      const y = dene(YENI, life);
      expect([y.sira, y.oneri, y.salindi]).toEqual(['CAB', 'C', true]);
      expect(y.r.c('C').hp).toBeGreaterThan(0);
      expect(y.r.c('C').life).not.toBe(life);
      expect(y.r.c('C').conditions).not.toContain('Unconscious');
      expect(y.r.c('A').hp).toBe(40);
    }
  });
  it('Mass Cure Wounds, Heal ve Power Word Heal de onu önerir', () => {
    for (const ad of ['Mass Cure Wounds', 'Heal', 'Power Word Heal']) { const y = dene(YENI, 'dying', ad); expect([ad, y.oneri, y.r.c('C').hp > 0]).toEqual([ad, 'C', true]); }
    expect(dene(ESKI, 'dying', 'Power Word Heal').sira).toBe('-');
  });
  it('Spare the Dying: ölmekte olan dost listede ve önerilen o, stabil olur; ölü ya da zaten stabil olan yok (185: hiç sorulmaz)', () => {
    const y = dene(YENI, 'dying', 'Spare the Dying');
    expect([y.sira, y.oneri, y.salindi, y.r.c('C').life, y.r.c('C').hp]).toEqual(['C', 'C', true, 'stable', 0]);
    for (const life of ['dead', 'stable'] as const) expect(dene(YENI, life, 'Spare the Dying').istem).toBeUndefined();
    expect(dene(ESKI, 'dying', 'Spare the Dying').istem).toBeUndefined();
  });
  it('ölü dost listede yok; 0 HP\'deki düşman da yok', () => {
    const y = dene(YENI, 'dead');
    expect([y.sira, y.oneri, y.r.c('C').hp]).toEqual(['AB', 'A', 0]);
    const { r, hamle } = kur(YENI, 'Cure Wounds', [['B', {}, o(8, 3)], ['E', { ...yerde('dying') }, o(3, 2)]], o(4, 3));
    let sira: string | undefined;
    r.do(hamle, GM, Object.assign(() => 0.5, { react: (q: ReactionRequest) => { if (q.trigger === 'ready') sira = q.options[0]?.choices?.map((c) => c.id).join(''); return null; } }) as Rng);
    expect(sira).toBe('AB');
  });
  it('185\'te eski davranış: 0 HP\'deki dost seçilemez', () => {
    const e = dene(ESKI, 'dying');
    expect([e.sira, e.oneri, e.r.c('C').hp]).toEqual(['AB', 'A', 0]);
  });
  it('zararlı büyünün listesi değişmez: 0 HP\'deki dost yok', () => {
    expect(dene(YENI, 'dying', 'Fireball').sira).toBe('BA');
  });
});

describe('HAZIRLA-HEDEF: "Her zaman" ayarı', () => {
  const oyna = (ayar: ReactionPolicy, foes: Yer[], to: Offset, rules = YENI) => {
    const { r, hamle } = kur(rules, 'Fireball', foes, to);
    return runStep((rng) => execute(r.state, hamle, GM, rng), newBook(), { ask: () => false, auto: () => 0.5, reaction: (q) => decideBy(ayar, q) });
  };
  const cani = (x: ReturnType<typeof oyna>, id: string) => (x.ok && x.value.ok ? x.value.state.combatants[id]!.hp : null);
  it('güvenli hedef varsa kendiliğinden salınır, yoksa oyuncuya sorulur (185: büyücü kendini yakar)', () => {
    const temiz = oyna('always', [['B', {}, o(11, 3)]], o(8, 3));
    expect(cani(temiz, 'A')).toBe(100);
    expect(cani(temiz, 'B')).toBeLessThan(60);
    const dip = oyna('always', [['B', {}, o(8, 3)]], o(4, 3));
    expect('reaction' in dip && dip.reaction).toMatchObject({ reactorId: 'A', trigger: 'ready', suggested: null, sor: true });
    expect(cani(oyna('always', [['B', {}, o(8, 3)]], o(4, 3), ESKI), 'A')).toBeLessThan(100);
  });
  it('"Asla" ve yapay zekâ kararı kullanmaz; "Sor" hep sorar', () => {
    for (const ayar of ['never', 'ai'] as const) { const x = oyna(ayar, [['B', {}, o(8, 3)]], o(4, 3)); expect([cani(x, 'A'), cani(x, 'B')]).toEqual([100, 60]); }
    expect('reaction' in oyna('ask', [['B', {}, o(11, 3)]], o(8, 3))).toBe(true);
  });
});

describe('HAZIRLA-HEDEF: bütün hazırlanabilir büyüler', () => {
  it('öneriyle salınan büyü büyücüye ve dosta zarar vermez (uzaktan ve dipten tetiklenince)', () => {
    let salinan = 0;
    const kotu: string[] = [];
    for (const sp of spells.filter((s) => s.castingTime === 'action' && !s.mechanics.offCombat)) for (const [bas, son] of [[o(11, 3), o(8, 3)], [o(9, 3), o(4, 3)]] as const) {
      const { r, hamle } = kur(YENI, sp.name, [['B', {}, bas], ['E', {}, o(12, 5)]], son, [{ hp: 10 }, o(3, 4)]);
      const once = [r.c('A'), r.c('C')];
      const evs = r.do(hamle, GM);
      if (!evs.some((e) => e.type === 'ready_released')) continue;
      salinan++;
      for (const c of once) {
        const x = r.c(c.id);
        const kurtarma = evs.some((e: BattleEvent) => (e.type === 'save_resolved' || e.type === 'attack_resolved') && e.actorId === 'A' && e.targetId === c.id);
        const alanda = /^(Web|Grease|Silence|Spike Growth|Stinking Cloud|Cloudkill|Darkness|Fog Cloud|Entangle|Sleet Storm)$/.test(sp.name)
          && evs.some((e: BattleEvent) => e.type === 'zone_created' && e.zone.hexes.some((h) => h.col === c.pos!.col && h.row === c.pos!.row));
        if (kurtarma || alanda || x.hp < c.hp || x.conditions.some((k) => !c.conditions.includes(k) && !/Invisible/.test(k))) kotu.push(`${sp.name} → ${c.id}`);
      }
    }
    expect(kotu).toEqual([]);
    expect(salinan).toBeGreaterThan(250);
  });
});

describe('HAZIRLA-HEDEF: Fire Shield ve büyü seviyesine bağışıklık', () => {
  /** Kara Malek (6. seviye ve altına bağışık), büyüyü `slot` yuvasıyla yapmış A'ya yakın dövüşte vurur. */
  const kara = (rules: number, slot: number, boss: Partial<Combatant> = {}) => {
    const k = sheetFoeCombatant(kagitSheet('kagit:malek-kara')!, { id: 'B' });
    const kilic: AttackOption = { label: 'Longsword', attackBonus: 30, damage: '1d8+3', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword', weaponId: 'longsword' };
    const r = arena(caster({ hp: 300, maxHp: 300, spellNames: ['Fire Shield'], spellSlots: yuva(4, 3, 3, 3, 3, 1, 1) }), [['B', { ...k, side: 'enemies', weaponOptions: [kilic], ...boss }, o(4, 3)]], { rules });
    r.events = [{ type: 'battle_started', state: r.state }];
    r.do({ type: 'cast_spell', actorId: 'A', spellName: 'Fire Shield', slotLevel: slot, choice: 'cold' } as Command, P1, Object.assign(() => 0.5, { react: () => null }) as Rng); // Kara Counterspell yapmasın
    // Sıra doğrudan Kara'ya (tur sonundaki efsanevi eylem araya girmesin).
    r.state = { ...r.state, turnIndex: 1 };
    r.events = [{ type: 'battle_started', state: r.state }];
    const once = r.c('B').hp;
    const evs = r.do({ type: 'attack', actorId: 'B', targetId: 'A', option: kilic }, GM);
    r.replays();
    expect(evs.some((e) => e.type === 'attack_resolved' && e.hit)).toBe(true);
    return { evs, kayip: once - r.c('B').hp, bagisik: evs.find((e) => e.type === 'spell_immune') };
  };
  it('Kara Malek Fire Shield\'lıya vurunca karşılık hasarı almaz, günlükte bağışıklık yazar (185: alır)', () => {
    const y = kara(YENI, 4);
    expect([y.kayip, y.evs.some((e) => e.type === 'effect_tick')]).toEqual([0, false]);
    expect(y.bagisik).toMatchObject({ actorId: 'A', targetId: 'B', label: 'Fire Shield', level: 4, immuneTo: 6 });
    expect(kara(ESKI, 4).kayip).toBeGreaterThan(0);
  });
  it('7. seviye yuvayla yapılmış Fire Shield işler; bağışık olmayan saldıranda sonuç 185 ile aynı', () => {
    expect(kara(YENI, 7).kayip).toBeGreaterThan(0);
    const acik = { buyuSeviyeBagisik: undefined };
    expect(kara(YENI, 4, acik).evs).toEqual(kara(ESKI, 4, acik).evs);
  });
  it('Ak Malek\'in çağırdığı Kul bağışık değil: Fire Shield\'lıya vurunca karşılık hasarını alır', () => {
    const malek = sheetFoeCombatant(kagitSheet('kagit:malek-ak')!, { id: 'B' });
    const r = arena(caster({ hp: 300, maxHp: 300, spellNames: ['Fire Shield'], spellSlots: yuva(4, 3, 3, 3) }), [['B', { ...malek, side: 'enemies' }, o(6, 3)]], { rules: YENI });
    r.events = [{ type: 'battle_started', state: r.state }];
    r.do({ type: 'cast_spell', actorId: 'A', spellName: 'Fire Shield', slotLevel: 4, choice: 'cold' } as Command, P1, Object.assign(() => 0.5, { react: () => null }) as Rng);
    // Kul gerçek dalgayla gelir (1. tur), sonra A'nın yanında kendi sırası.
    r.state = applyEvents(r.state, cagirmaTurBasi(r.state, 'B', () => 0.5));
    const kul = Object.values(r.state.combatants).find((c) => c.summon?.by === 'B')!;
    expect([kul.monsterId, kul.buyuSeviyeBagisik]).toEqual(['cekirdek-kulu', undefined]);
    r.state = { ...r.state, round: 2, turnIndex: r.state.order.indexOf(kul.id), combatants: { ...r.state.combatants, [kul.id]: { ...kul, pos: o(4, 3) } } };
    r.events = [{ type: 'battle_started', state: r.state }];
    const evs = r.do({ type: 'monster_attack', actorId: kul.id, targetId: 'A', attackIndex: 0 } as Command, GM);
    r.replays();
    expect(evs.some((e) => e.type === 'attack_resolved' && e.hit)).toBe(true);
    expect(evs.some((e) => e.type === 'spell_immune')).toBe(false);
    expect(evs.find((e) => e.type === 'effect_tick')).toMatchObject({ targetId: kul.id, name: 'Fire Shield', damageType: 'fire' });
    expect(r.c(kul.id).hp).toBeLessThan(kul.hp);
  });
});
