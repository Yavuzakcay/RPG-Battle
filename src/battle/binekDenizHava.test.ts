/**
 * Görev BINEK-DENIZ-HAVA (kural sürümü 218): deniz ve hava binekleri. Binme, tam hareket (havalanma, inme, dalma, su yüzü), inme, havadan
 * düşme, düdükle çağrılan kontrollü binek, Mercan Kabuğu bağı ve bonus eylemle Tazyikli Su; 217'de eski davranış.
 */
import { describe, expect, it } from 'vitest';
import binek from '../../data/binek.json';
import fuzyon from '../../data/canavarlar-fuzyon.json';
import { fuzyonAdlari, getMonster, isFusionMonster } from '../data';
import { cagriKartlari } from '../app/duduk';
import { DUDUKLER } from '../rules/duduk';
import { estimateCr } from '../rules/crEstimate';
import { polymorphForms } from './polymorph';
import type { Offset } from '../rules/hex';
import type { Rng } from '../rules/dice';
import { chooseCommand } from './ai';
import { binekEylemSirasi, egitimliBinek, mountControlled } from './binekMb2';
import { execute } from './commands';
import { currentActorId } from './common';
import { combatantFromMonster, startBattle } from './create';
import { effectiveAc } from './divine';
import { dudukYaratiklari } from './duduk';
import { GM, P1, mk } from './fixtures';
import { replay } from './reduce';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from './types';
import { breathesWater, inWater, submerged } from './underwaterCore';

const o = (col: number, row = 3): Offset => ({ col, row });
const lo: Rng = () => 0.5;
const kara = (): string[] => Array.from({ length: 7 }, () => '.'.repeat(15));
/** 6. sütundan sağı derin su (kıyıdan 9 altıgen: "çok derin" de var). */
const kiyi = (): string[] => Array.from({ length: 7 }, () => '.'.repeat(6) + 'w'.repeat(9));
const sword: AttackOption = { label: 'Longsword', attackBonus: 9, damage: '1d8+3', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword' };

/** A yürüyen binici (4,3), H binek (5,3), B düşman (13,3). Sıra A, H, B. */
function sahne(id: string, op: { v?: number; tiles?: string[]; b?: Offset; h?: Partial<Combatant> } = {}): BattleState {
  const v = op.v ?? 218;
  const parts = [
    mk('A', { ownerId: 'p1', size: 'M', speed: 30, hp: 60, maxHp: 60, initiative: 15, weaponOptions: [sword] }),
    { ...combatantFromMonster(getMonster(id), { id: 'H', kuralSurumu: v }), side: 'party' as const, ownerId: 'p1', initiative: 5 } as Combatant,
    mk('B', { side: 'enemies', hp: 90, maxHp: 90, initiative: 3, weaponOptions: [sword] }),
  ];
  const s0 = startBattle('b', 'd-z-zemin', parts, lo, { kuralSurumu: v, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } } } as never).state;
  const cs = { ...s0.combatants };
  for (const [k, p] of [['A', o(4)], ['H', o(5)], ['B', op.b ?? o(13)]] as const) cs[k] = { ...(cs[k] as Combatant), pos: p };
  cs.H = { ...(cs.H as Combatant), ...op.h };
  return { ...s0, kuralSurumu: v, status: 'active', round: 1, order: ['A', 'H', 'B'], turnIndex: 0, combatants: cs, map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: op.tiles ?? kara(), objects: [] } };
}
const C = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const dene = (s: BattleState, cmd: Command, rng: Rng = lo) => execute(s, cmd, 'actorId' in cmd && C(s, cmd.actorId as string)?.ownerId === 'p1' ? P1 : GM, rng);
function yap(s: BattleState, cmd: Command, rng: Rng = lo): { state: BattleState; events: BattleEvent[] } {
  const r = dene(s, cmd, rng);
  if (!r.ok) throw new Error(`${cmd.type}: ${r.error}`);
  return r;
}
const hata = (s: BattleState, cmd: Command) => { const r = dene(s, cmd); return r.ok ? null : r.error; };
const bin = (s: BattleState) => yap(s, { type: 'mount', actorId: 'A', mountId: 'H' }).state;
/** Bütün sıra bir kez döner, yine A. */
const tur = (s: BattleState): BattleState => { let x = yap(s, { type: 'end_turn', actorId: 'A' }).state; while (currentActorId(x) !== 'A') x = yap(x, { type: 'end_turn', actorId: currentActorId(x) }).state; return x; };
const ust = (s: BattleState) => { expect(C(s, 'A').riding).toBe('H'); expect(C(s, 'A').pos).toEqual(C(s, 'H').pos); expect(C(s, 'A').altitudeFt ?? 0).toBe(C(s, 'H').altitudeFt ?? 0); };

const HEPSI = binek.egitimli218;
const EJDER = ['coral-seadragon-young', 'coral-seadragon', 'coral-seadragon-elder'];
const YUZEN = ['manta-otter', 'coral-tortoise', ...EJDER], UCAN = HEPSI.filter((x) => !YUZEN.includes(x));

describe('eğitimli liste', () => {
  it('218 listesi kontrollü, 217 ve altı eski liste; eski liste aynen', () => {
    expect(HEPSI).toHaveLength(11);
    for (const id of HEPSI) {
      expect(mountControlled({ monsterId: id }, { kuralSurumu: 218 }), id).toBe(true);
      expect(mountControlled({ monsterId: id }, { kuralSurumu: 217 }), id).toBe(false);
      expect(egitimliBinek({ id }), id).toBe(true);
    }
    for (const id of binek.egitimli) expect(mountControlled({ monsterId: id }, { kuralSurumu: 80 }), id).toBe(true);
    expect(egitimliBinek({ id: 'wolf' })).toBe(false);
    expect(egitimliBinek({ id: 'alphawyrm' })).toBe(true); // binek bağı
  });
});

describe('her binekle binme, hareket, inme', () => {
  it.each(HEPSI)('%s: biner, binicinin turunda yürür, iner; olaylar yeniden oynatılınca aynı', (id) => {
    const s0 = sahne(id);
    let s = s0; const ev: BattleEvent[] = [];
    const ad = (cmd: Command) => { const r = yap(s, cmd); s = r.state; ev.push(...r.events); };
    ad({ type: 'mount', actorId: 'A', mountId: 'H' });
    expect(C(s, 'H').controlledBy).toBe('A');
    ad({ type: 'move', actorId: 'A', to: o(6) });
    ust(s); expect(C(s, 'H').pos).toEqual(o(6));
    // Kontrollü bineğin saldırısı yok; kendi turu atlanır.
    expect(hata(s, { type: 'monster_attack', actorId: 'H', targetId: 'B', attackIndex: 0 })).toMatch(/kontrollü binek/);
    ad({ type: 'end_turn', actorId: 'A' });
    expect(currentActorId(s)).toBe('B');
    ad({ type: 'end_turn', actorId: 'B' });
    ad({ type: 'dismount', actorId: 'A' });
    expect(C(s, 'A').riding).toBeUndefined();
    expect(replay([{ type: 'battle_started', state: s0 }, ...ev])).toEqual(s);
  });
  it('217: aynı yaratığa binilir ama kontrollü olmaz', () => {
    expect(C(bin(sahne('griffon', { v: 217 })), 'H').controlledBy).toBeUndefined();
  });
});

describe('uçan binek', () => {
  it.each(UCAN)('%s: binicinin turunda havalanır, havada ilerler, iner', (id) => {
    let s = bin(sahne(id));
    s = yap(s, { type: 'vertical_move', actorId: 'A', toFt: 10 }).state; // binicinin komutu bineğe gider
    ust(s); expect(C(s, 'H').altitudeFt).toBe(10);
    s = yap(s, { type: 'move', actorId: 'A', to: o(7), toFt: 15 }).state;
    ust(s); expect(C(s, 'H')).toMatchObject({ pos: o(7), altitudeFt: 15 });
    s = tur(s); ust(s);
    s = yap(s, { type: 'vertical_move', actorId: 'A', toFt: 0 }).state;
    ust(s); expect(C(s, 'H').altitudeFt ?? 0).toBe(0);
  });
  it('havada inen (uçamayan) binici düşer ve hasar alır', () => {
    let s = bin(sahne('hippogriff'));
    s = yap(s, { type: 'vertical_move', actorId: 'A', toFt: 20 }).state;
    s = tur(s);
    const r = yap(s, { type: 'dismount', actorId: 'A' });
    expect(C(r.state, 'A')).toMatchObject({ altitudeFt: 0 });
    expect(C(r.state, 'A').hp).toBeLessThan(60);
    expect(C(r.state, 'H').altitudeFt).toBe(20);
  });
  it('217: binicinin dikey komutu eskisi gibi reddedilir', () => {
    const s = bin(sahne('warhorse', { v: 217 }));
    expect(hata(s, { type: 'vertical_move', actorId: 'A', toFt: 5 })).toMatch(/önce in/);
  });
});

describe('yüzen binek', () => {
  it.each(YUZEN)('%s: derin suda yüzer, dalar, çıkar; yürüyen binici üstünde kalır; karada da yürür', (id) => {
    let s = bin(sahne(id, { tiles: kiyi() }));
    s = yap(s, { type: 'move', actorId: 'A', to: o(6) }).state; // suya girince yüzme hızı işler
    s = yap(s, { type: 'move', actorId: 'A', to: o(8) }).state;
    ust(s); expect(inWater(s, C(s, 'H'))).toBe(true);
    s = tur(s); ust(s);
    s = yap(s, { type: 'move', actorId: 'A', to: o(11) }).state; // çok derin su: tek başına giremezdi
    ust(s);
    s = yap(s, { type: 'vertical_move', actorId: 'A', toFt: -5 }).state;
    ust(s); expect(submerged(s, C(s, 'A'))).toBe(true);
    s = tur(s); ust(s);
    // Nefes kuralı aynen: Mercan Kabuğu yoksa binici nefesini tutar.
    expect(breathesWater(C(s, 'A'))).toBe(EJDER.includes(id));
    expect(C(s, 'A').mapStatus.breath ?? 0).toBe(EJDER.includes(id) ? 0 : 1);
    s = yap(s, { type: 'vertical_move', actorId: 'A', toFt: 0 }).state;
    expect(submerged(s, C(s, 'A'))).toBe(false);
  });
});

describe('Mercan Ejderi', () => {
  it('üç evrenin değeri ve CR tahmini', () => {
    const cr = (fuzyon as unknown as { cr: Record<string, { etiket: string; tahmin: string }> }).cr;
    expect(EJDER.map((id) => { const m = getMonster(id); return [m.size, m.cr, m.hp, m.ac, m.swim, m.speed, m.attacks.find((a) => a.name === 'Bite')?.reachFt]; })).toEqual([
      ['L', '2', 60, 14, 40, 30, 10], ['H', '6', 125, 16, 60, 30, 10], ['H', '12', 200, 18, 80, 30, 10]]);
    expect(EJDER.map((id) => { const a = getMonster(id).attacks.find((x) => x.name === 'Water Jet')!; return [a.damageDice, a.save?.dc, a.area?.sizeFt, a.area?.widthFt, a.recharge, a.save?.halfOnSave]; })).toEqual([
      ['3d8', 12, 30, 5, 5, true], ['6d8', 15, 60, 5, 5, true], ['10d8', 18, 90, 5, 5, true]]);
    for (const id of [...YUZEN]) expect(cr[id]!.tahmin, id).toBe(cr[id]!.etiket);
  });
  it.each(EJDER)('%s: binince +2 AC, soğuk direnci ve su altında nefes; inince gider', (id) => {
    const s0 = sahne(id);
    const ac0 = effectiveAc(s0, C(s0, 'A'));
    let s = bin(s0);
    const bag = C(s, 'A').effects?.find((e) => e.sourceId === 'H');
    expect(bag).toMatchObject({ name: 'Mercan Kabuğu', resist: ['cold'], waterBreathing: true });
    expect(effectiveAc(s, C(s, 'A'))).toBe(ac0 + 2);
    s = tur(s);
    s = yap(s, { type: 'dismount', actorId: 'A' }).state;
    expect(C(s, 'A').effects?.some((e) => e.sourceId === 'H') ?? false).toBe(false);
    expect(effectiveAc(s, C(s, 'A'))).toBe(ac0);
  });
  it('binicinin turunda bonus eylemle Tazyikli Su: düşman hasar alır, binici almaz, şarj ve bonus eylem harcanır', () => {
    const s = bin(sahne('coral-seadragon', { b: o(9) }));
    const i = binekEylemSirasi(s, C(s, 'H'));
    expect(C(s, 'H').attacks[i]?.name).toBe('Water Jet');
    const su: Command = { type: 'monster_attack', actorId: 'H', targetId: '', attackIndex: i, targetHex: o(9) };
    const r = yap(s, su);
    expect(C(r.state, 'B').hp).toBeLessThan(90);
    expect(C(r.state, 'A').hp).toBe(60);
    expect(C(r.state, 'H')).toMatchObject({ rechargeUsed: [i] });
    expect(C(r.state, 'H').economy).toMatchObject({ bonus: true, action: false });
    expect(hata(r.state, su)).not.toBeNull();
    // Binekliyken öbür saldırılar yok; binici inince eskisi gibi eylemle.
    expect(hata(s, { type: 'monster_attack', actorId: 'H', targetId: 'B', attackIndex: 0 })).toMatch(/kontrollü binek/);
    const bos: BattleState = { ...sahne('coral-seadragon', { b: o(9) }), turnIndex: 1 };
    expect(C(yap(bos, su).state, 'H').economy).toMatchObject({ action: true, bonus: false });
  });
  it('şarj binicinin turunun başında 5–6 ile yenilenir', () => {
    let s = bin(sahne('coral-seadragon', { b: o(9) }));
    const i = binekEylemSirasi(s, C(s, 'H'));
    s = yap(s, { type: 'monster_attack', actorId: 'H', targetId: '', attackIndex: i, targetHex: o(9) }).state;
    const son = (rng: Rng) => { const b = yap(s, { type: 'end_turn', actorId: 'A' }, rng).state; return C(yap(b, { type: 'end_turn', actorId: 'B' }, rng).state, 'H').rechargeUsed; };
    expect(son(() => 0.1)).toEqual([i]);
    expect(son(() => 0.99)).toEqual([]);
  });
  it('yapay zekâ binici Tazyikli Su\'yu kullanır', () => {
    let s = bin(sahne('coral-seadragon', { b: o(9) }));
    const yapilan: string[] = [];
    for (let k = 0; k < 20 && currentActorId(s) === 'A'; k++) {
      const c = chooseCommand(s);
      if (c.type === 'monster_attack') yapilan.push(C(s, c.actorId).attacks[c.attackIndex]!.name);
      s = yap(s, c).state;
    }
    expect(yapilan).toEqual(['Water Jet']);
  });
});

describe('kuşlar', () => {
  it('CR tahmini etiketle aynı; füzyon değil, biçim havuzunda yok', () => {
    const havuz = new Set(polymorphForms(mk('T', { level: 30 }), 218).map((m) => m.id));
    for (const id of ['night-raven', 'white-eagle']) {
      const m = getMonster(id);
      expect(estimateCr({ hp: m.hp, ac: m.ac, attackBonus: m.attacks[0]!.bonus, damage: '2d8+8' }).cr, id).toBe(m.cr);
      expect(m.attacks.map((a) => a.damageDice), id).toEqual(['1d8+4', '1d8+4']);
      expect([m.creatureType, isFusionMonster(m), havuz.has(id)], id).toEqual(['beast', false, false]);
    }
  });
  it('Gece Kuzgunu Flyby; Ak Kartal 20 ft düz uçuştan sonra Talons\'a 1d8 ekler', () => {
    expect(C(sahne('night-raven'), 'H').traits).toContain('flyby');
    const vur = (s: BattleState) => yap(s, { type: 'monster_attack', actorId: 'H', targetId: 'B', attackIndex: C(s, 'H').attacks.findIndex((a) => a.name === 'Talons') }, () => 0.9)
      .events.find((e) => e.type === 'attack_resolved')!;
    const konumla = (row: number): BattleState => { const s = sahne('white-eagle', { b: o(8, 1) }); return { ...s, turnIndex: 1, combatants: { ...s.combatants, H: { ...C(s, 'H'), pos: o(8, row) } } }; };
    const yakin = vur(konumla(2)), uzak = vur(yap(konumla(6), { type: 'move', actorId: 'H', to: o(8, 2) }).state);
    const h = (e: BattleEvent) => (e.type === 'attack_resolved' ? e.appliedDamage : 0);
    expect(h(uzak)).toBeGreaterThan(h(yakin));
  });
});

describe('düdük', () => {
  const durumla = (d: string) => cagriKartlari({ dudukler: [d], seviye: 20 }, d, []);
  it('genel düdükler CR sınırıyla çağırır: Hippogriff, Griffon, Pegasus, kuşlar ve Mercan Ejderi evreleri', () => {
    const olur = (d: string) => new Set(durumla(d).filter((k) => !k.engel).map((k) => k.m.id));
    const beklenen: Record<string, string[]> = {
      'wooden-whistle': ['skyelk'], 'steel-whistle': ['hippogriff', 'griffon', 'pegasus', 'night-raven', 'white-eagle', 'manta-otter', 'coral-seadragon-young'],
      'silver-whistle': [], 'golden-whistle': ['coral-tortoise', 'coral-seadragon'], 'diamond-whistle': ['coral-seadragon-elder'],
    };
    let yigin: string[] = [];
    for (const [d, ids] of Object.entries(beklenen)) {
      yigin = [...yigin, ...ids];
      expect(DUDUKLER[d]?.tur, d).toBe('genel');
      expect(HEPSI.filter((id) => olur(d).has(id)).sort(), d).toEqual([...yigin].sort());
    }
  });
  it('pencere: Mercan Ejderi evreleri yan yana ve sırayla, çağrılamayan evre nedeniyle; "Binek" süzgeci yalnız eğitimli binekler', () => {
    const l = durumla('steel-whistle'), i = l.findIndex((k) => k.aile === 'coral-seadragon');
    expect(l.slice(i, i + 3).map((k) => [k.m.id, k.engel?.kod ?? null])).toEqual([['coral-seadragon-young', null], ['coral-seadragon', 'cr'], ['coral-seadragon-elder', 'cr']]);
    const b = cagriKartlari({ dudukler: ['diamond-whistle'], seviye: 20 }, 'diamond-whistle', [], { binek: true }).map((k) => k.m.id);
    expect(b).toEqual(expect.arrayContaining([...HEPSI, 'warhorse']));
    expect(b).not.toContain('wolf');
    expect(cagriKartlari({ dudukler: ['diamond-whistle'], seviye: 20 }, 'diamond-whistle', [], { ara: 'samur' }).map((k) => k.m.id)).toEqual(['manta-otter']);
    expect(fuzyonAdlari.get('coral-seadragon')?.tr).toBe('Mercan Ejderi');
  });
});
