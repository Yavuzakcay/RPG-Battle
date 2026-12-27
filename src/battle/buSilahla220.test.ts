/**
 * Görev HASAR-YUZEY (kural sürümü 220): kartında "bu silahla" yazan güç yalnız o silahın vuruşuyla, "5 ft içinden" yazan yalnız 5 ft
 * içindeki saldırganla çalışır; silaha sürülen kaplama tek silahta kalır. 219 ve altı aynen. Kilit: kartı böyle yazan her ilkelde
 * alan var.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { items } from '../data';
import { tabanAdaylari } from '../rules/kusanma';
import { setDefaultRuleVersion } from './create';
import { HASAR_YUZEY_VERSION } from './hasarYuzeySurum';
import { buyucu, esyaAdi, esyaSahnesi, guc, o, opsiyon, zar, type Kahraman, type Kur, type Sonuc, type Zarlar } from './metinKit';
import { replay } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import type { AttackOption, Combatant } from './types';

const V = HASAR_YUZEY_VERSION, ONCE = V - 1;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
type R = ReturnType<typeof esyaSahnesi>;
type P = Record<string, unknown> & { tur: string; tetik?: string; kosul?: string[]; olay?: string; surumMax?: number; s220?: Record<string, unknown>; s218?: { kapali?: boolean } };

/** A eşyanın silahını ve düz bir Handaxe taşır. */
const ikiSilah = (esya: string, surum: number, B: Partial<Combatant> = { hp: 1 }, x: Partial<Kur> = {}): R => {
  const e = items.find((i) => i.id === esya)!, t = tabanAdaylari(e)[0]!;
  const r = esyaSahnesi(esya, { level: 9, B, sheet: { itemNames: [e.name], weapons: [{ name: t, esya: e.name }, { name: 'Handaxe' }], kusanma: 1, weaponMasteries: ['greatsword'] } } as Kahraman, { surum, ...x });
  r.yama('A', { ...buyucu(['Ray of Frost', 'Fire Bolt']), level: 9, hp: 30 });
  return r;
};
const kendi = (r: R): AttackOption => r.c('A').weaponOptions.find((q) => q.weaponId?.includes('#') && !q.ranged)!;
const vur = (r: R, op: AttackOption, z: Zarlar = {}): Sonuc => { const s = r.yap({ type: 'attack', actorId: 'A', targetId: 'B', option: op }, zar(z)); if (s.hata) throw new Error(s.hata); return s; };

const KILIC: Record<string, (r: R) => boolean> = {
  'marshals-banner-longsword': (r) => (r.c('C').tempHp ?? 0) === 5,
  'crimson-whisper': (r) => !!r.c('A').effects?.some((e) => e.grants?.includes('Invisible')),
  'flame-siphon-greatsword': (r) => r.c('A').hp > 30,
};
describe('"bu kılıçla düşürdüğünde"', () => {
  for (const [id, oldu] of Object.entries(KILIC)) {
    const dene = (surum: number, f: (r: R) => Sonuc | void, B?: Partial<Combatant>) => {
      const r = ikiSilah(id, surum, B);
      const s = f(r);
      if (s?.hata) throw new Error(s.hata);
      expect(r.c('B').hp).toBeLessThanOrEqual(0);
      return oldu(r);
    };
    it(id, () => {
      const kilic = (r: R) => vur(r, kendi(r));
      const balta = (r: R) => vur(r, opsiyon(r, 'handaxe', false));
      const buyu = (r: R) => r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Ray of Frost', slotLevel: 0, targetId: 'B' }, zar());
      // Süren hasar: B'nin tur başında, A'nın "turu bitir" komutunda işler.
      const tur = (r: R) => { r.state = { ...r.state, order: ['A', 'B', 'C', 'D'] }; return r.son(); };
      const yanma = { hp: 1, effects: [{ id: 'yanma', name: 'Yanma', sourceId: 'A', until: 9, ongoing: { dice: '1d6', type: 'fire' } }] } as unknown as Partial<Combatant>;
      expect([dene(V, kilic), dene(V, balta), dene(V, buyu), dene(V, tur, yanma)]).toEqual([true, false, false, false]);
      expect([dene(ONCE, kilic), dene(ONCE, balta), dene(ONCE, buyu), dene(ONCE, tur, yanma)]).toEqual([true, true, true, true]);
    });
  }
  it('Graze (ıskalayan kılıcın hasarı) kılıcın vuruşudur; ölmeyen düşmanda çalışmaz; Can Sömürüsü yaşayan ister', () => {
    const graze = (hp: number, tur = 'humanoid') => { const r = ikiSilah('flame-siphon-greatsword', V, { hp, ac: 30, creatureType: tur }); vur(r, kendi(r), { saldiri: 2 }); return r.c('A').hp - 30; };
    expect(graze(1)).toBeGreaterThan(0);
    expect([graze(50), graze(1, 'undead')]).toEqual([0, 0]);
  });
  it('fırsat saldırısı: kılıçla düşürünce işler', () => {
    const r = ikiSilah('marshals-banner-longsword', V, { hp: 1 });
    r.yama('A', { weaponOptions: [kendi(r)] });
    r.state = { ...r.state, turnIndex: r.state.order.indexOf('B') };
    expect(r.yap({ type: 'move', actorId: 'B', to: o(8, 3) }, zar({ tepki: (q) => ({ option: q.options[0]!.id }) as never })).hata).toBeUndefined();
    expect(r.c('B').hp).toBeLessThanOrEqual(0);
    expect(r.c('C').tempHp).toBe(5);
  });
});

it('Vigil Halberd: durduran tepki yalnız teberin fırsat saldırısında', () => {
  const dur = (surum: number, teber: boolean) => {
    const r = ikiSilah('vigil-halberd', surum, { hp: 300 });
    r.yama('A', { weaponOptions: [teber ? kendi(r) : opsiyon(r, 'handaxe', false)] });
    r.state = { ...r.state, turnIndex: r.state.order.indexOf('B') };
    const s = r.yap({ type: 'move', actorId: 'B', to: o(9, 3) }, zar({ tepki: (q) => ({ option: q.options[0]!.id }) as never }));
    expect(s.events.some((e) => e.type === 'attack_resolved' && !!e.opportunity && e.hit)).toBe(true);
    return r.c('B').pos!.col < 9;
  };
  expect([dur(V, true), dur(V, false), dur(ONCE, true), dur(ONCE, false)]).toEqual([true, false, true, true]);
});

/** Eşyanın (açık) ilkelleri kart metniyle. */
const ilkeller = () => items.flatMap((e) => {
  const x = e as unknown as { id: string; katalog?: { ozellikler?: Array<{ ad: string; metin: string }> }; paket?: Record<string, { ozellikler?: Array<{ id: string; ad: string; ilkeller: P[] }> }> };
  const g = x.katalog?.ozellikler ?? [];
  return Object.values(x.paket ?? {}).flatMap((v) => (v.ozellikler ?? []).flatMap((f) => f.ilkeller.filter((p) => (p.surumMax ?? 999) >= V && !p.s218?.kapali)
    .map((p) => ({ id: x.id, p, metin: g.find((q) => q.ad === f.ad)?.metin ?? (g.length === 1 ? g[0]!.metin : '') }))));
});
const idler = (f: (x: ReturnType<typeof ilkeller>[number]) => boolean) => [...new Set(ilkeller().filter(f).map((x) => x.id))];

describe('"5 ft içinden"', () => {
  const liste = idler((x) => x.p.s220?.besFt === true);
  const uzun = (): AttackOption => ({ ...opsiyon(esyaSahnesi([], { sheet: { weapons: [{ name: 'Halberd' }] } } as Kahraman, { surum: V }), 'halberd', false), mastery: undefined });
  /** B, 10 ft erişimli Halberd'le `ft` uzaktan vurur (19) ya da ıskalar (2); eşyanın gücü çalıştı mı. */
  const calisti = (id: string, surum: number, ft: 5 | 10, saldiri: number) => {
    const e = items.find((i) => i.id === id)!, t = tabanAdaylari(e)[0];
    const r = esyaSahnesi(id, { level: 9, B: { weaponOptions: [uzun()], creatureType: 'undead' }, sheet: { itemNames: [e.name], weapons: t && e.bonus && 'weapon' in e.bonus ? [{ name: t, esya: e.name }] : [], ...(t ? { esyaTaban: { [e.name]: t } } : {}), kusanma: 1 } } as Kahraman,
      // Saldırgan suda ya da ağda (yüzey açan güçler) değil: hasar, durum ve işaret yeter.
      { surum, place: { A: o(3, 3), B: o(ft === 5 ? 4 : 5, 3), C: o(1, 7), D: o(12, 7) } });
    if (id === 'cinderback-shield') { const s = guc(r, 'cinderback-shield/o1', { tetik: 'bonus' }); if (s.hata) throw new Error(s.hata); }
    r.state = { ...r.state, turnIndex: r.state.order.indexOf('B') };
    const s = r.yap({ type: 'attack', actorId: 'B', targetId: 'A', option: uzun() }, zar({ saldiri, kurtulma: 1, tepki: (q) => (q.reactorId === 'A' && q.options[0] ? { option: q.options[0].id } as never : null) }));
    if (s.hata) throw new Error(`${id}: ${s.hata}`);
    const i = s.events.findIndex((q) => q.type === 'attack_resolved');
    // `retort` (zırhın sabit karşı hasarı, `effect_tick`) ayrı yoldan ve zaten 5 ft'e bakıyordu.
    return s.events.slice(i + 1).some((q) => !['effect_tick', 'action_used', 'trait_turn'].includes(q.type));
  };
  it('10 ft erişimle uzaktan vurana ya da ıskalayana gelmez; 5 ft içindekine gelir', () => {
    expect(liste.length).toBe(13);
    // Yalnız yağ/ağ üstündeki saldırganı tutuşturan güç bu sahnede çalışmaz.
    for (const id of liste.filter((x) => x !== 'scorched-iron-plate')) {
      const bak = (surum: number, ft: 5 | 10) => [19, 2].some((z) => calisti(id, surum, ft, z));
      expect([id, bak(V, 5), bak(V, 10), bak(ONCE, 5)]).toEqual([id, true, false, true]);
      // Soulmender'ın karşı vuruşu (Unarmed Strike) 10 ft'e zaten yetişmiyordu.
      if (id !== 'soulmender-monk-vest') expect([id, bak(ONCE, 10)]).toEqual([id, true]);
    }
  });
});

describe('silaha sürülen kaplama', () => {
  const YAG: Record<string, string> = Object.fromEntries(ilkeller().filter((x) => x.p.s220?.kaplama === true).map((x) => [x.id, x.p.kosul!.find((k) => k.startsWith('bicim:'))!.slice(6)]));
  const kur = (id: string, surum: number) => {
    const r = esyaSahnesi(id, { level: 9, B: { resistances: ['fire'] } as never, sheet: { itemNames: [esyaAdi(id)], weapons: [{ name: 'Longsword' }, { name: 'Handaxe' }], kusanma: 1 } } as Kahraman, { surum });
    if (id === 'venomkiss-pendant') { r.yama('A', { ...buyucu(['Healing Word']), hp: 10 }); r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Healing Word', slotLevel: 1, targetId: 'A' }, zar()); }
    else { const s = guc(r, `${id}/o0`, { tetik: 'bonus' }); if (s.hata) throw new Error(`${id}: ${s.hata}`); }
    expect([id, r.c('A').effects?.some((e) => e.id === `pk-bicim:${YAG[id]}:A`)]).toEqual([id, true]);
    return r;
  };
  /** Kaplama bu vuruşta işledi mi: hedefte yeni etki/kurtarma, ek hasar ya da saldırı bonusu. */
  const isledi = (r: R, silah: string) => {
    r.taze('A'); r.yama('B', { hp: 300, effects: [], conditions: [] });
    const op = silah === 'yumruk' ? r.c('A').weaponOptions.find((q) => q.weaponId === 'unarmed-strike')! : opsiyon(r, silah, false);
    const s = vur(r, op), a = s.events.find((e) => e.type === 'attack_resolved')!;
    const temel = 14 + (op.attackBonus ?? 0);
    return s.events.some((e) => (e.type === 'save_resolved' || e.type === 'map_effect' || e.type === 'effect_added' || e.type === 'condition_changed') && e.targetId === 'B')
      || (a.type === 'attack_resolved' && (!!a.extra?.length || a.total > temel));
  };
  it('dokuz kaplama: ilk saldırılan silahta kalır; 219 ve altında her silahta', () => {
    expect(Object.keys(YAG)).toHaveLength(9);
    for (const id of Object.keys(YAG)) {
      const r = kur(id, V);
      expect([id, isledi(r, 'yumruk'), isledi(r, 'longsword'), isledi(r, 'handaxe'), isledi(r, 'longsword')]).toEqual([id, false, true, false, true]);
      const e = kur(id, ONCE);
      expect([id, isledi(e, 'longsword'), isledi(e, 'handaxe')]).toEqual([id, true, true]);
    }
  });
});

describe('kilit: kart böyle yazıyorsa ilkelde alan var', () => {
  it('"bu silahla düşürdüğünde", "5 ft içinden", "silaha sürülür"', () => {
    const eksik = (sart: (x: ReturnType<typeof ilkeller>[number]) => boolean, alan: string) => idler((x) => sart(x) && x.p.s220?.[alan] !== true);
    expect(eksik((x) => x.p.tetik === 'oldurunce' && /[Bb]u \p{L}+l[ae] .*(düşür|öldür)/u.test(x.metin), 'buSilahla')).toEqual([]);
    expect(eksik((x) => ['yakinVuruldum', 'iskalandim'].includes(x.p.tetik ?? '') && /5 ft içi/.test(x.metin), 'besFt')).toEqual([]);
    expect(eksik((x) => /silaha? sürülür|silah .*kaplanır/.test(x.metin) && x.p.tur !== 'bicim' && !!x.p.kosul?.some((k) => k.startsWith('bicim:')), 'kaplama')).toEqual([]);
  });
});

it('replay aynı durumu verir (iz ve kaplama bağı olaylarda)', () => {
  const r = ikiSilah('crimson-whisper', V), bas = r.state;
  const s = vur(r, kendi(r));
  expect(replay([{ type: 'battle_started', state: bas } as never, ...s.events])).toEqual(r.state);
});
