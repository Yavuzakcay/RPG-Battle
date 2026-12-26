/** Görev SRD-KALAN: SRD 5.2.1 örnek zehirleri (s. 197–198), eyerler (s. 100) ve örnek tuzaklar (s. 199–201). */
import { describe, expect, it } from 'vitest';
import srdPoisons from '../../data/srd/poisons.json';
import srdTraps from '../../data/srd/traps.json';
import { items } from '../data';
import { itemHasMechanic, itemTone } from '../rules/itemWorks';
import { itemKind, itemTier } from '../rules/itemCategory';
import { esyaSahnesi, o, vur, zar, type Sahne } from './metinKit';
import { TUZAKLAR, tuzakHexleri } from './ornekTuzak';
import { execute } from './index';
import { CURRENT_RULES } from './ruleVersion';
import { isRiskyHex } from './maprules';
import { applyEvents } from './reduce';
import type { BattleEvent, Command } from './types';

const GM_CONTEXT = { playerId: 'gm', isGm: true };
const SAVAS_DISI = ['assassins-blood', 'crawler-mucus', 'midnight-tears', 'oil-of-taggit', 'pale-tincture', 'torpor', 'truth-serum'];
const S = (id?: string): Sahne => { const r = esyaSahnesi([], { cls: 'fighter', sheet: { weapons: [{ name: 'Longsword' }, { name: 'Mace' }] } as never }, { surum: CURRENT_RULES }); if (id) r.yama('A', { consumables: { [id]: 1 } }); return r; };
const kullan = (r: Sahne, id: string, hedef: string, z = {}) => { const s = r.yap({ type: 'use_item', actorId: 'A', itemId: id, targetId: hedef } as never, zar(z)); if (s.hata) throw new Error(s.hata); return s; };
const ek = (r: Sahne, id = 'B') => (r.c(id).effects ?? []).filter((e) => e.id.startsWith('zehir:'));
const kurtulma = (ev: BattleEvent[]) => ev.find((e): e is Extract<BattleEvent, { type: 'save_resolved' }> => e.type === 'save_resolved');

describe('SRD örnek zehirleri', () => {
  it('14 zehir eşya; yutulan ve temas zehirlerinin savaşta düğmesi yok, kartı savaş dışı', () => {
    for (const p of srdPoisons.poisons) {
      const it = items.find((i) => i.srd === `poisons:${p.id}`)!;
      expect(it, p.id).toBeTruthy();
      expect(itemKind(it), p.id).toBe('tuketilebilir');
      expect(SAVAS_DISI.includes(p.id), p.id).toBe(p.type === 'ingested' || p.type === 'contact');
      if (SAVAS_DISI.includes(p.id)) { expect(it.use, p.id).toBeUndefined(); expect(itemTone(it), p.id).toBe('off'); } else { expect(itemHasMechanic(it), p.id).toBe(true); expect(it.use?.kind, p.id).toBe(p.type === 'injury' ? 'coat' : 'throw'); }
      // Kuraldaki DC SRD metnindekiyle aynı.
      const u = it.use as { zehir?: { dc: number } } | undefined;
      if (u) expect(p.text, p.id).toContain(`DC ${u.zehir?.dc}`);
    }
    expect(itemTier(items.find((i) => i.id === 'purple-worm-poison')!)).toBe('nadir');
  });
  it('yara zehri bonus eylemle sürülür, delici/kesici ilk isabette CON kurtarması ister ve biter', () => {
    const r = S('wyvern-poison');
    kullan(r, 'wyvern-poison', 'A');
    expect(r.c('A').economy.bonus).not.toBe('available');
    const once = r.c('B').hp;
    const s = vur(r, 'longsword', { saldiri: 19, kurtulma: 1 }, 'B');
    const k = kurtulma(s.events)!;
    expect(k).toMatchObject({ ability: 'con', dc: 14, damageType: 'poison', success: false });
    expect(k.damageRolls).toHaveLength(7);
    expect(r.c('B').hp).toBeLessThan(once);
    expect((r.c('A').effects ?? []).some((e) => e.coated)).toBe(false);
  });
  it('ezici silah zehri harcamaz', () => {
    const r = S('serpent-venom');
    kullan(r, 'serpent-venom', 'A');
    const s = vur(r, 'mace', { saldiri: 19, kurtulma: 1 }, 'B');
    expect(kurtulma(s.events)).toBeUndefined();
    expect((r.c('A').effects ?? []).some((e) => e.coated)).toBe(true);
  });
  it("Spider's Sting: 5 farkla kaybeden Poisoned + Unconscious; hasar uyandırır, zehir sürer", () => {
    const r = S('spiders-sting');
    kullan(r, 'spiders-sting', 'A');
    vur(r, 'longsword', { saldiri: 19, kurtulma: 1 }, 'B');
    expect(r.c('B').conditions).toEqual(expect.arrayContaining(['Poisoned', 'Unconscious']));
    r.state = applyEvents(r.state, [{ type: 'map_effect', rule: 'x', targetId: 'B', text: '', damage: { rolls: [1], raw: 1, applied: 1, type: 'fire', note: null }, hpAfter: r.c('B').hp - 1, effects: [] } as unknown as BattleEvent]);
    expect(r.c('B').conditions).not.toContain('Unconscious');
    expect(r.c('B').conditions).toContain('Poisoned');
  });
  it('solunan zehir atılır: Malice Poisoned + Blinded; bağışık yaratıkta etki yok; Burnt Othur üç başarıda biter', () => {
    const r = S('malice');
    kullan(r, 'malice', 'B', { kurtulma: 1 });
    expect(r.c('B').conditions).toEqual(expect.arrayContaining(['Poisoned', 'Blinded']));
    const b = S('malice');
    b.yama('B', { effects: [{ id: 'bagisik', name: 'x', sourceId: 'B', immune: ['Poisoned'] }] });
    kullan(b, 'malice', 'B', { kurtulma: 1 });
    expect(ek(b)).toHaveLength(0);
    const f = S('burnt-othur-fumes');
    kullan(f, 'burnt-othur-fumes', 'B', { kurtulma: 1 });
    expect(ek(f)).toHaveLength(1);
    for (let i = 1; i <= 3; i++) { f.turaGel('A'); f.turaGel('B', zar({ kurtulma: 20 })); expect(ek(f), `${i}. başarı`).toHaveLength(i < 3 ? 1 : 0); }
  });
  it('Military Saddle binekte kalma zarına avantaj işareti verir; Exotic Saddle savaş dışı', () => {
    expect(esyaSahnesi('military-saddle', { cls: 'fighter' }, { surum: CURRENT_RULES }).c('A').traits).toContain('binekte-tutunur');
    expect(itemTone(items.find((i) => i.id === 'exotic-saddle')!)).toBe('off');
  });
});

describe('SRD örnek tuzakları', () => {
  const koy = (r: Sahne, kind: string | undefined, at = o(3, 6), kademe = 0, to?: ReturnType<typeof o>) => {
    const res = execute(r.state, { type: 'place_trap', ...(kind ? { kind, kademe } : {}), at, ...(to ? { to } : {}) } as Command, GM_CONTEXT, () => 0.5);
    if (!res.ok) throw new Error(res.error);
    r.state = res.state;
    return res.events;
  };
  const git = (r: Sahne, to = o(3, 6), z = {}) => { r.turaGel('A'); const s = r.yap({ type: 'move', actorId: 'A', to } as never, zar(z)); if (s.hata) throw new Error(s.hata); return s; };
  const etki = (ev: BattleEvent[]) => ev.filter((e): e is Extract<BattleEvent, { type: 'map_effect' }> => e.type === 'map_effect');

  it('8 tuzağın değerleri SRD metniyle aynı (DC, hasar, derinlik, koni)', () => {
    expect(Object.keys(TUZAKLAR).sort()).toEqual(srdTraps.traps.map((t) => t.id).sort());
    for (const t of srdTraps.traps) {
      const d = TUZAKLAR[t.id]!;
      expect(t.text, t.id).toContain(`DC ${d.bulma.dc}`);
      for (const k of d.kademe) {
        if (!k) continue;
        if (k.hasar) expect(t.text, t.id).toContain(k.hasar);
        if (k.dc) expect(t.text, `${t.id} ${k.dc}`).toMatch(new RegExp(`\\b${k.dc}\\b`));
        if (k.koniFt) expect(t.text, t.id).toContain(`${k.koniFt}-foot`);
        if (k.ft) expect(t.text, t.id).toMatch(new RegExp(`\\b${k.ft}[ -]f(oo|ee)t`));
      }
    }
  });
  it('yalnız Game Master koyar; kaldırınca yeniden gizli konur', () => {
    const r = S();
    expect(execute(r.state, { type: 'place_trap', kind: 'hidden-pit', at: o(3, 6) } as Command, { playerId: 'p', isGm: false }, () => 0.5).ok).toBe(false);
    koy(r, 'hidden-pit');
    expect(tuzakHexleri(r.state).length).toBeGreaterThan(0);
    r.state = applyEvents(r.state, [{ type: 'map_note', text: '', trapFound: o(3, 6) }]);
    expect(isRiskyHex(r.state, o(3, 6))).toBe(true);
    koy(r, undefined);
    expect(r.state.map!.traps).toEqual([]);
    expect(r.state.map!.trapsFound).toEqual([]);
    expect(() => koy(r, 'rolling-stone', o(3, 6), 0, o(0, 6))).toThrow(/kademe/);
    expect(() => koy(r, 'poisoned-darts')).toThrow(/ikinci/);
    expect(() => koy(r, 'poisoned-needle')).toThrow(/kilitli/);
  });
  it('Hidden Pit ve Spiked Pit: düşme hasarı, kazık hasarı, sonraki tur kayıp; kapak açık kalır', () => {
    const r = S();
    koy(r, 'spiked-pit', o(3, 6), 1);
    const ev = etki(git(r).events);
    expect(ev.find((e) => e.rule === 'fall')?.damage?.rolls).toHaveLength(3);
    expect(ev.find((e) => e.damage?.type === 'piercing')?.damage?.rolls).toHaveLength(3);
    expect((r.c('A').effects ?? []).some((e) => e.command === 'halt')).toBe(true);
    expect(r.state.map!.traps![0]!.bitti).toBeUndefined();
    expect(r.state.map!.trapsSprung).toContain('3,6');
  });
  it('Falling Net: Restrained ve Athletics kurtulması; bilinen ipin üstünden parti geçer', () => {
    const r = S();
    koy(r, 'falling-net', o(3, 6), 2);
    git(r, o(3, 6), { kurtulma: 1 });
    expect(r.c('A').conditions).toContain('Restrained');
    expect((r.c('A').effects ?? []).find((e) => e.escapeCheck)?.escapeCheck?.dc).toBe(14);
    const b = S();
    koy(b, 'falling-net');
    b.state = applyEvents(b.state, [{ type: 'map_note', text: '', trapFound: o(3, 6) }]);
    git(b, o(3, 6), { kurtulma: 1 });
    expect(b.c('A').conditions).not.toContain('Restrained');
  });
  it('Collapsing Roof: başarıda yarı hasar, moloz, tek kullanım', () => {
    const r = S();
    koy(r, 'collapsing-roof');
    const s = git(r, o(3, 6), { kurtulma: 1 });
    expect(etki(s.events).find((e) => e.targetId === 'A')?.damage).toMatchObject({ type: 'bludgeoning' });
    expect(s.events.some((e) => e.type === 'tile_changed')).toBe(true);
    expect(r.state.map!.traps![0]!.bitti).toBe(true);
  });
  it('Fire-Casting Statue turda bir üfler ve yeniden kurulur; Poisoned Darts en çok üç kez', () => {
    const r = S();
    koy(r, 'fire-casting-statue', o(3, 6), 0, o(6, 6));
    expect(etki(git(r, o(3, 6), { kurtulma: 1 }).events).some((e) => e.damage?.type === 'fire')).toBe(true);
    const once = r.c('A').hp;
    r.turaGel('B'); r.turaGel('A', zar({ kurtulma: 1 }));
    expect(r.c('A').hp).toBeLessThan(once);
    const d = S();
    koy(d, 'poisoned-darts', o(3, 6), 3, o(6, 6));
    d.state = { ...d.state, map: { ...d.state.map!, traps: d.state.map!.traps!.map((t) => ({ ...t, kez: 2 })) } };
    expect(etki(git(d, o(3, 6), { kurtulma: 1 }).events).some((e) => e.damage?.type === 'poison')).toBe(true);
    expect(d.state.map!.traps![0]).toMatchObject({ kez: 3, bitti: true });
  });
  it('Rolling Stone: plaka taşı salar, tur başında düz yuvarlanır, yoldakine DEX kurtarması', () => {
    const r = S();
    koy(r, 'rolling-stone', o(3, 6), 2, o(7, 6));
    git(r);
    const tas = () => r.state.map!.objects!.find((x) => x.id === 'tas:rolling-stone:1');
    expect(tas()).toMatchObject({ hp: 100, at: o(7, 6) });
    const once = r.c('A').hp;
    r.turaGel('B'); r.turaGel('A', zar({ kurtulma: 1 }));
    expect(tas()!.at).not.toEqual(o(7, 6));
    expect(r.c('A').hp).toBeLessThan(once);
  });
  it('Arama kurulu tuzağı bulur', () => {
    const r = S();
    koy(r, 'collapsing-roof');
    r.turaGel('A');
    const s = r.yap({ type: 'search', actorId: 'A' } as never, zar({ kontrol: 20 }));
    expect(s.hata).toBeFalsy();
    expect(r.state.map!.trapsFound).toContain('3,6');
  });
});
