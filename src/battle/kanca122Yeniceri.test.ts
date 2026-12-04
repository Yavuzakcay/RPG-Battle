/**
 * Görev KANCA-122 B2: Yeniçeri (`samuray`, eski Ronin) için gelen ek paket alanları, kurgusal fikstürle (`tests/fixtures/paket-122.json`
 * `ocak-bekcisi`; paket metni depoda yok): `ekSaldiri.silah` (Tek Atım: bonus eylemle menzilli atış, yanında düşman varken
 * dezavantajsız), `ekSaldiri.avantajTakasi` (Yaylım: avantajdan vazgeç, aynı eylemde ek saldırı), `olumdenDon.avantajTur`
 * (Serdengeçti), `kaynakYenile` savaş başı `enCok` (Ulufe), `gecicCan` dostlar + seviye tablosu (Gülbank), `zarEtkisi` + `dostBitisik`
 * (Saf Tutmak). 121 ve altında yeni alanlar etkisiz; eski kayıt savaşçıdaki paket kopyasıyla eski mekaniği korur; replay aynı.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import k122 from '../../tests/fixtures/paket-122.json';
import { validatePack } from '../content/schema';
import { applyPackSubclasses } from '../content/paket';
import { classData } from '../data';
import { kitArena, kitHero, o } from './k54bKit';
import { replay } from './reduce';
import { setDefaultRuleVersion, startBattle } from './create';
import { execute } from './commands';
import { GM } from './fixtures';
import { CURRENT_RULES } from './ruleVersion';
import { KANCA122_VERSION } from './kanca122Surum';
import { FRESH_ECONOMY, type AttackOption, type BattleEvent, type Combatant } from './types';
import type { Ilkel } from './paket/core';
import type { Rng } from '../rules/dice';

const OLD = KANCA122_VERSION - 1;
beforeEach(() => {
  const r = validatePack(k122, { taken: classData.subclasses.map((s) => s.id), packs: [] });
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  applyPackSubclasses(r.pack.subclasses);
});
afterEach(() => { applyPackSubclasses([]); setDefaultRuleVersion(CURRENT_RULES); });

type Run = ReturnType<typeof kitArena>;
const club: AttackOption = { label: 'Sopa', attackBonus: 7, damage: '1d6+2', damageType: 'bludgeoning', ranged: false, spell: false, tag: 'y' };
const patch = (r: Run, id: string, p: Partial<Combatant>) => { r.state = { ...r.state, combatants: { ...r.state.combatants, [id]: { ...r.c(id), ...p } } }; };
const rebase = (r: Run) => { r.events = [{ type: 'battle_started', state: r.state } as BattleEvent]; };
const same = (r: Run) => expect(JSON.stringify(replay(r.events).combatants)).toBe(JSON.stringify(r.state.combatants));
const fixed = (v: number): Rng => () => v;
const btn = (f: string, t: string) => `pk:ocak-bekcisi/${f}:${t}`;
const res = (c: Combatant, id: string) => c.resources[c.paket?.kaynaklar?.[id] ?? id] ?? 0;
const atk = (evs: BattleEvent[]) => evs.find((e) => e.type === 'attack_resolved' && e.actorId === 'A') as Extract<BattleEvent, { type: 'attack_resolved' }>;

function arena(v = KANCA122_VERSION, level = 5, place: Record<string, { col: number; row: number }> = {}): Run {
  setDefaultRuleVersion(v);
  const r = kitArena({ cls: 'fighter', sub: 'ocak-bekcisi', level, kuralSurumu: v, place, scores: { dex: 16 } });
  patch(r, 'A', { weaponOptions: [club] });
  patch(r, 'B', { weaponOptions: [club], hp: 200, maxHp: 200 });
  rebase(r);
  return r;
}

describe('KANCA-122 B2: ekSaldiri.silah (Tek Atım)', () => {
  it('122: bonus eylemle menzilli atış; yanında düşman varken dezavantaj yok; 1 kullanım (10. seviyede 2)', () => {
    const r = arena();
    expect(res(r.c('A'), 'tek-ok')).toBe(1);
    const ev = r.do({ type: 'use_feature', actorId: 'A', feature: btn('tek-ok', 'bonus'), targetId: 'B' }, fixed(0.6));
    const a = atk(ev);
    expect(a.label).toBe('Tek Ok');
    expect(a.damageType).toBe('piercing');
    expect(a.reasons.some((x) => x.startsWith('Yanında düşman'))).toBe(false);
    expect(a.mode).toBe('normal');
    expect(res(r.c('A'), 'tek-ok')).toBe(0);
    expect(r.c('A').economy.bonus).toBe(true);
    expect(arena(KANCA122_VERSION, 10).c('A').resources[arena(KANCA122_VERSION, 10).c('A').paket?.kaynaklar?.['tek-ok'] as string]).toBe(2);
    same(r);
  });
  it('121: Tek Atım yok (yeni alan)', () => {
    const r = arena(OLD);
    expect(r.try({ type: 'use_feature', actorId: 'A', feature: btn('tek-ok', 'bonus'), targetId: 'B' }).ok).toBe(false);
  });
});

describe('KANCA-122 B2: ekSaldiri.avantajTakasi (Yaylım)', () => {
  const adv = (r: Run) => { patch(r, 'A', { effects: [...(r.c('A').effects ?? []), { id: 'test-adv', name: 'Avantaj', sourceId: 'A', attackAdv: true }] }); rebase(r); };
  it('122: avantajlı ilk saldırıda avantaj bırakılır, aynı eylemde ek saldırı; turda bir; replay aynı', () => {
    const r = arena();
    adv(r);
    const e1 = r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.4));
    expect(atk(e1).mode).toBe('normal');
    expect(r.c('A').economy.attacksLeft).toBe(2);
    const e2 = r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.4));
    expect(atk(e2).mode).toBe('advantage');
    expect(r.c('A').economy.attacksLeft).toBe(1);
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.4));
    expect(r.c('A').economy.attacksLeft).toBe(0);
    expect(r.try({ type: 'attack', actorId: 'A', targetId: 'B', option: club }).ok).toBe(false);
    same(r);
  });
  it('avantajsız saldırıda takas yok', () => {
    const r = arena();
    const e1 = r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.4));
    expect(atk(e1).mode).toBe('normal');
    expect(r.c('A').economy.attacksLeft).toBe(1);
  });
  it('121: avantaj kalır, ek saldırı yok', () => {
    const r = arena(OLD);
    adv(r);
    const e1 = r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: club }, fixed(0.4));
    expect(atk(e1).mode).toBe('advantage');
    expect(r.c('A').economy.attacksLeft).toBe(1);
  });
});

describe('KANCA-122 B2: Gülbank, Saf Tutmak, Ulufe, Serdengeçti alanları', () => {
  it('gecicCan dostlar 10 ft + seviye tablosu; bu tur saldırılar avantajlı (sure "tur")', () => {
    const r = arena(KANCA122_VERSION, 5, { C: o(3, 4) });
    r.do({ type: 'use_feature', actorId: 'A', feature: btn('haykiris', 'bonus') });
    expect(r.c('A').tempHp).toBe(5);
    expect(r.c('C').tempHp).toBe(5);
    expect(r.c('A').effects?.some((e) => e.attackAdv)).toBe(true);
    const r10 = arena(KANCA122_VERSION, 10, { C: o(3, 4) });
    r10.do({ type: 'use_feature', actorId: 'A', feature: btn('haykiris', 'bonus') });
    expect(r10.c('C').tempHp).toBe(10);
    same(r);
  });
  it('Saf Tutmak: bitişik bilinci açık dostla AC +1', () => {
    const near = arena(KANCA122_VERSION, 5, { C: o(3, 4) });
    const far = arena(KANCA122_VERSION, 5);
    near.do({ type: 'end_turn', actorId: 'A' });
    far.do({ type: 'end_turn', actorId: 'A' });
    const ac = (r: Run) => (r.c('A').effects ?? []).filter((e) => e.id.startsWith('pk:ocak-bekcisi/yan-yana')).reduce((n, e) => n + (e.ac ?? 0), 0);
    expect(ac(near)).toBe(1);
    expect(ac(far)).toBe(0);
  });
  it('Ulufe: savaş başında havuz 0 ise 1, değilse değişmez', () => {
    const start = (n: number) => {
      const h = kitHero({ cls: 'fighter', sub: 'ocak-bekcisi', level: 5 });
      const key = h.paket?.kaynaklar?.haykiris as string;
      const s0 = startBattle('ulufe', 'ulufe', [{ ...h, pos: o(3, 3), resources: { ...h.resources, [key]: n } }, { ...kitArena({ cls: 'fighter', sub: 'ocak-bekcisi', level: 5 }).c('B'), pos: o(6, 3) }], () => 0.5, { map: { id: 'col' } }).state;
      const r = execute(s0, { type: 'start_battle' }, GM, () => 0.5);
      if (!r.ok) throw new Error(r.error);
      return (r.state.combatants.A as Combatant).resources[key];
    };
    expect(start(0)).toBe(1);
    expect(start(2)).toBe(2);
  });
  it('Serdengeçti (122): 0 cana düşecekken 1 can + sonraki turunun sonuna dek saldırı avantajı; 121: yalnız 1 can', () => {
    for (const [v, want] of [[KANCA122_VERSION, true], [OLD, false]] as const) {
      const r = arena(v);
      patch(r, 'A', { hp: 1 });
      // Komut sonu eşitlemesi ölümden dönüş korumasını takar; sonra sıra B'de.
      r.do({ type: 'end_turn', actorId: 'A' });
      r.state = { ...r.state, turnIndex: r.state.order.indexOf('B'), combatants: { ...r.state.combatants, B: { ...r.c('B'), economy: FRESH_ECONOMY } } };
      rebase(r);
      r.gm({ type: 'attack', actorId: 'B', targetId: 'A', option: club }, fixed(0.95));
      expect(r.c('A').hp).toBe(1);
      expect(r.c('A').effects?.some((e) => e.attackAdv && e.id.startsWith('pk-avantajTur:')) ?? false).toBe(want);
      same(r);
    }
  });
});

describe('KANCA-122 B2: 121 kaydı eski mekaniği korur', () => {
  it('savaşçıdaki eski paket kopyası (yalnız kendine geçici can) çalışır; kayıt yeniden oynatılınca aynı', () => {
    const r = arena(OLD, 5, { C: o(3, 4) });
    const old: Ilkel[] = [
      { tur: 'kaynak', id: 'haykiris', sayi: 3, yenilenme: 'uzun' },
      { tur: 'zarEtkisi', tetik: 'bonus', hedef: 'kendi', avantaj: ['saldiri'], sure: 1, kaynak: { id: 'haykiris', maliyet: 1 } },
      { tur: 'gecicCan', tetik: 'bonus', hedef: 'kendi', miktar: '5' },
    ];
    const bag = r.c('A').paket as NonNullable<Combatant['paket']>;
    patch(r, 'A', { paket: { ...bag, ozellikler: bag.ozellikler.map((f) => (f.key.endsWith('/haykiris') ? { ...f, ilkeller: old } : f)) } });
    rebase(r);
    r.do({ type: 'use_feature', actorId: 'A', feature: btn('haykiris', 'bonus') });
    expect(r.c('A').tempHp).toBe(5);
    expect(r.c('C').tempHp ?? 0).toBe(0);
    same(r);
  });
});
