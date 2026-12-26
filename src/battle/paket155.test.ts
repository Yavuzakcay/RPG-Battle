/**
 * Görev PAKET-DUZELT-155 (kural sürümü 155; DECISIONS.md PAKET-DUZELT-155): Wizard–Paradoks çoklu sınıf raporundaki paket
 * hataları. Paketler depodaki `icerik/` dosyalarından (Kehanet Öğretisi, Paradoks); 154 ve altı eski davranış. Replay aynı.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import wizard from '../../icerik/ek-wizard.json';
import warlock from '../../icerik/ek-warlock.json';
import { validatePack } from '../content/schema';
import { applyPackSubclasses } from '../content/paket';
import { classData } from '../data';
import { kitArena } from './k54bKit';
import { applyEvents, replay } from './reduce';
import { execute } from './commands';
import { GM } from './fixtures';
import { resolveSave } from '../rules/attack';
import { saveDice } from './effectDice';
import { PAKET155_VERSION } from './paket155Surum';
import kural from '../../data/kural-surumu.json';
import type { BattleEvent, Combatant } from './types';

const USED = ['kehanet-ogretisi', 'siginak-ogretisi', 'paradoks'];
beforeEach(() => {
  const subs = [];
  // Test kurulumunun SRD fikstürüyle (evoker…) çakışmasın: yalnız bu görevin alt sınıfları.
  for (const pack of [wizard, warlock]) {
    const only = { ...pack, subclasses: pack.subclasses.filter((s) => USED.includes(s.id)) };
    const r = validatePack(only, { taken: classData.subclasses.map((s) => s.id), packs: [] });
    if (!r.ok) throw new Error(JSON.stringify(r.errors));
    subs.push(...r.pack.subclasses);
  }
  applyPackSubclasses(subs);
});
afterEach(() => applyPackSubclasses([]));

type Run = ReturnType<typeof kitArena>;
const patch = (r: Run, id: string, p: Partial<Combatant>) => { r.state = { ...r.state, combatants: { ...r.state.combatants, [id]: { ...(r.state.combatants[id] as Combatant), ...p } } }; };
const rebase = (r: Run) => { r.events = [{ type: 'battle_started', state: r.state } as BattleEvent]; };
const same = (r: Run) => expect(JSON.stringify(replay(r.events).combatants)).toBe(JSON.stringify(r.state.combatants));
const created = (evs: BattleEvent[]) => evs.filter((e): e is Extract<BattleEvent, { type: 'slot_created' }> => e.type === 'slot_created').map((e) => e.level);

describe('PAKET-DUZELT-155', () => {
  it('güncel kural sürümü 155', () => {
    expect(PAKET155_VERSION).toBe(155);
    expect(kural.surum).toBeGreaterThanOrEqual(PAKET155_VERSION);
  });
});

describe('Kehanet Öğretisi: Uzman Kahin (yuvaGeriKazan)', () => {
  /** METIN-SON (213+): yalnız harcanmış yuva geri gelir (dolusu 4/3/3); 1. ve 2. seviyeden birer yuva harcanmış başlar. */
  const seer = (kuralSurumu?: number, harcanan = [3, 2, 3, 0, 0, 0, 0, 0, 0]) => {
    const r = kitArena({ cls: 'wizard', sub: 'kehanet-ogretisi', level: 6, ...(kuralSurumu ? { kuralSurumu } : {}) });
    patch(r, 'A', { spellNames: ['Magic Missile', 'See Invisibility', 'Mind Spike'], spellSlots: harcanan });
    rebase(r);
    return r;
  };
  const cast = (r: Run, spellName: string, slotLevel: number, targetId?: string) =>
    r.do({ type: 'cast_spell', actorId: 'A', spellName, slotLevel, ...(targetId ? { targetId } : {}) });

  it('155: savaş başında sürüm katmanı ilkele yazılır', () => {
    const p = seer().c('A').paket?.ozellikler.find((f) => f.key.endsWith('/uzman-kahin'))?.ilkeller[0];
    expect(p).toMatchObject({ tur: 'yuvaGeriKazan', okul: 'Divination', dusukSeviye: true, turdaBir: true });
    expect(p?.s155).toBeUndefined();
  });
  it('155: Divination olmayan büyü yuva vermez', () => {
    const r = seer();
    expect(created(cast(r, 'Magic Missile', 1, 'B'))).toEqual([]);
    same(r);
  });
  it('155: Divination büyüsü harcanandan bir düşük yuva verir, turda bir kez', () => {
    const r = seer();
    expect(created(cast(r, 'See Invisibility', 2, 'A'))).toEqual([1]);
    r.fresh();
    expect(created(cast(r, 'Mind Spike', 2, 'B'))).toEqual([]);
    same(r);
  });
  it('155: 1. seviye slotla Divination büyüsü yuva vermez ve turda bir hakkını yakmaz', () => {
    const r = seer();
    patch(r, 'A', { spellNames: ['Detect Magic', 'See Invisibility'] });
    rebase(r);
    expect(created(cast(r, 'Detect Magic', 1))).toEqual([]);
    r.fresh();
    expect(created(cast(r, 'See Invisibility', 3, 'A'))).toEqual([2]);
    same(r);
  });
  it('154: eski davranış (her slotlu büyüde 5. seviye yuva)', () => {
    const r = seer(154);
    const p = r.c('A').paket?.ozellikler.find((f) => f.key.endsWith('/uzman-kahin'))?.ilkeller[0];
    expect(p?.okul).toBeUndefined();
    expect(p?.s155).toBeUndefined();
    expect(created(cast(r, 'Magic Missile', 1, 'B'))).toEqual([5]);
    same(r);
  });
});

describe('Paradoks: Zaman Durgunluğu (zamanDurdur) zincirlenemez', () => {
  const key = 'pk:paradoks/zaman-durgunlugu:eylem';
  const stop = (kuralSurumu?: number) => {
    const r = kitArena({ cls: 'warlock', sub: 'paradoks', level: 14, ...(kuralSurumu ? { kuralSurumu } : {}) });
    r.do({ type: 'use_feature', actorId: 'A', feature: key });
    expect(r.state.timeStop).toEqual({ actorId: 'A', left: 1 });
    r.do({ type: 'end_turn', actorId: 'A' });
    // Ek tur: sıra yine A'da.
    expect(r.state.order[r.state.turnIndex]).toBe('A');
    expect(r.state.timeStopTurn).toBe(1);
    return r;
  };
  it('155: ek turdaki eylemle yeniden kullanılamaz; ek tur bitince sıra ötekilere geçer', () => {
    const r = stop();
    const again = r.try({ type: 'use_feature', actorId: 'A', feature: key });
    expect(again.ok).toBe(false);
    r.do({ type: 'end_turn', actorId: 'A' });
    expect(r.state.order[r.state.turnIndex]).not.toBe('A');
    expect(r.state.timeStop).toBeUndefined();
    same(r);
  });
  it('155: sonraki gerçek turunda yeniden kullanılır', () => {
    const r = stop();
    r.do({ type: 'end_turn', actorId: 'A' });
    for (let id = r.state.order[r.state.turnIndex] as string; id !== 'A'; id = r.state.order[r.state.turnIndex] as string) {
      if (r.c(id).ownerId === 'p1') r.do({ type: 'end_turn', actorId: id }); else r.gm({ type: 'end_turn', actorId: id });
    }
    r.do({ type: 'use_feature', actorId: 'A', feature: key });
    expect(r.state.timeStop).toEqual({ actorId: 'A', left: 1 });
    same(r);
  });
  it('154: eski davranış (ek turda yeniden kullanılır, zincir sürer)', () => {
    const r = stop(154);
    r.do({ type: 'use_feature', actorId: 'A', feature: key });
    expect(r.state.timeStop).toEqual({ actorId: 'A', left: 1 });
    r.do({ type: 'end_turn', actorId: 'A' });
    expect(r.state.order[r.state.turnIndex]).toBe('A');
    same(r);
  });
});

describe('Kehanet Öğretisi: Kader Mührü uzun dinlenme kaynağı', () => {
  const RES = 'pk-kehanet-ogretisi-kader-muhru';
  const begin = (level: number, opts: { kuralSurumu?: number; left?: number } = {}) => {
    const r = kitArena({ cls: 'wizard', sub: 'kehanet-ogretisi', level, ...(opts.kuralSurumu ? { kuralSurumu: opts.kuralSurumu } : {}) });
    if (opts.left !== undefined) patch(r, 'A', { resources: { ...r.c('A').resources, [RES]: opts.left } });
    r.state = { ...r.state, status: 'setup' as const };
    const res = execute(r.state, { type: 'start_battle' }, GM, () => 0.99);
    if (!res.ok) throw new Error(res.error);
    r.state = res.state; r.events.push(...res.events);
    return r;
  };
  const stored = (r: Run) => (r.c('A').effects ?? []).filter((e) => e.pkMuhur !== undefined);

  it('kaynak tanımı: Wizard 6\'da 2, 14\'te 3 kullanım', () => {
    expect(begin(6).c('A').resources[RES]).toBe(2);
    expect(begin(14).c('A').resources[RES]).toBe(3);
  });
  it('155: 14. seviyede 3 ayrı saklı zar (154\'te ikinci ilkel ilk zarın kimliğini ezerdi: 2)', () => {
    const r = begin(14);
    expect(stored(r).map((e) => e.id)).toEqual(['pk-muhur:A:1', 'pk-muhur:A:2', 'pk-muhur:A:3']);
    same(r);
    expect(stored(begin(14, { kuralSurumu: 154 }))).toHaveLength(2);
  });
  it('155: savaş başında kalan kullanım kadar zar; harcanan zar kaynağı düşürür', () => {
    expect(stored(begin(14, { left: 1 }))).toHaveLength(1);
    expect(stored(begin(6, { left: 0 }))).toHaveLength(0);
    const r = begin(6);
    const c = r.c('C');
    const sv = resolveSave({ extra: saveDice(c, 'dex'), modifier: 0, dc: 15, mode: 'normal' }, () => 0.1);
    expect(sv.success).toBe(true);
    const after = applyEvents(r.state, [{ type: 'save_resolved', actorId: 'B', targetId: 'C', label: 'x', ability: 'dex', dc: 15, mode: 'normal', reasons: [], d20: [3], natural: 3, total: 20, success: true,
      damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null, targetHpAfter: c.hp, conditionsAdded: [], effects: [], bonusDice: sv.extra } as BattleEvent]);
    expect(after.combatants.A!.resources[RES]).toBe(1);
  });
  it('154: kaynak harcanmaz, her savaş dolu (eski davranış)', () => {
    expect(stored(begin(6, { kuralSurumu: 154, left: 0 }))).toHaveLength(2);
    const p = begin(6, { kuralSurumu: 154 }).c('A').paket?.ozellikler.find((f) => f.key.endsWith('/kader-muhru'))?.ilkeller.find((x) => x.tur === 'zarMuhru');
    expect(p?.kaynak).toBeUndefined();
  });
});

describe('Çoklu sınıf: $lvl her özelliğin kendi sınıfının seviyesi', () => {
  type Entry = { classId: string; level: number; subclassId: string };
  const WL: Entry = { classId: 'warlock', level: 14, subclassId: 'paradoks' };
  const WZ: Entry = { classId: 'wizard', level: 6, subclassId: 'siginak-ogretisi' };
  const begin = (classes: Entry[], kuralSurumu?: number) => {
    const first = classes[0] as Entry;
    const r = kitArena({ cls: first.classId, sub: first.subclassId, level: 20, scores: { int: 14, cha: 14 }, sheet: { classes }, ...(kuralSurumu ? { kuralSurumu } : {}) });
    r.state = { ...r.state, status: 'setup' as const };
    const res = execute(r.state, { type: 'start_battle' }, GM, () => 0.5);
    if (!res.ok) throw new Error(res.error);
    r.state = res.state; r.events.push(...res.events);
    return r;
  };
  const shelter = (r: Run) => r.c('A').paket?.ozellikler.find((f) => f.key.endsWith('/kalkan-aktarimi'))?.ilkeller[0];

  it('155: Warlock ilk sınıfken Sığınak (Wizard 6) 2×6+INT geçici can ve tepki azaltması', () => {
    // PAKET-DUZELT-156: 156+ Sihir Zırhı savaş başında değil Abjuration büyüsüyle; geçici can ölçümü 155'te.
    const r = begin([WL, WZ], 155);
    expect(r.c('A').classLevels).toMatchObject({ paradoks: 14, 'siginak-ogretisi': 6 });
    expect(r.c('A').tempHp).toBe(2 * 6 + 2);
    expect(shelter(r)?.miktar).toBe('6+6+$int');
    same(r);
  });
  it('154: eski davranış (birleşen torbanın ilk alt sınıfı: 2×14+INT)', () => {
    const r = begin([WL, WZ], 154);
    expect(r.c('A').tempHp).toBe(2 * 14 + 2);
    expect(shelter(r)?.miktar).toBe('$lvl+$lvl+$int');
    same(r);
  });
  it('Wizard ilk sınıfken iki sürümde de 2×6+INT; tek sınıflı karakter değişmez', () => {
    expect(begin([WZ, WL], 155).c('A').tempHp).toBe(2 * 6 + 2);
    expect(begin([WZ, WL], 154).c('A').tempHp).toBe(2 * 6 + 2);
    const solo = kitArena({ cls: 'wizard', sub: 'siginak-ogretisi', level: 6, scores: { int: 14 } });
    expect(solo.c('A').paket?.ozellikler.find((f) => f.key.endsWith('/kalkan-aktarimi'))?.ilkeller[0]?.miktar).toBe('$lvl+$lvl+$int');
  });
});
