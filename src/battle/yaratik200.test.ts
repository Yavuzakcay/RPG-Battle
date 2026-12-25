/**
 * Görev METIN-DUZELT PR B (kural sürümü 200): bizim yaratıkların kartında yazıp savaşta olmayan güçleri
 * (`harita/belgeler/METIN-DENETIM-2.md` 3. bölüm). Her gücün 199'daki hâli de sınanır: eski savaş aynen.
 */
import { afterEach, describe, expect, it } from 'vitest';
import kagitlar from '../../data/kagit-dusmanlar.json';
import bizim from '../../data/multiattack-bizim.json';
import { getMonster } from '../data';
import type { CharacterSheet } from '../rules/stats';
import srdCanavar from '../../data/srd/monsters.json';
import { chooseEnemyCommand } from './ai';
import { legendaryOf, legendarySave } from './boss';
import { withBossProfil } from './bossProfil';
import { combatantFromMonster, combatantFromSheet, setDefaultRuleVersion } from './create';
import { METIN_DUZELT2_VERSION } from './metinDuzelt2Surum';
import { buyucu, mk, o, yaratikSahnesi, zar, type Kur, type Sonuc, type Yaratik } from './metinKit';
import { applyEvents } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import type { ActiveEffect, BattleEvent, Combatant, Command } from './types';
import { profileIn } from './zones';

const V = METIN_DUZELT2_VERSION;
const ONCE = V - 1;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

type Sahne = ReturnType<typeof yaratikSahnesi>;
const SRD_KIMLIK = JSON.stringify(srdCanavar);
const yar = (id: string, surum: number, k: Yaratik = {}, x: Partial<Kur> = {}): Sahne => yaratikSahnesi(id, k, { surum, ...x });
const olay = <T extends BattleEvent['type']>(s: Sonuc | BattleEvent[], tur: T) => (Array.isArray(s) ? s : s.events).filter((e): e is Extract<BattleEvent, { type: T }> => e.type === tur);
const vur = (r: Sahne, ad: string, targetId: string, ek: Partial<Extract<Command, { type: 'monster_attack' }>> = {}): Sonuc => r.yap({ type: 'monster_attack', actorId: 'X', targetId, attackIndex: r.idx(ad), ...ek });
const yetenek = (r: Sahne, abilityId: string, ek: Partial<Extract<Command, { type: 'monster_ability' }>> = {}): Sonuc => r.yap({ type: 'monster_ability', actorId: 'X', abilityId, ...ek } as Command);
/** Efsanevi eylem (kurtarmalı): partinin bütün üyelerine sorulur. */
const efsanevi = (r: Sahne, id: string): BattleEvent[] => {
  const a = legendaryOf(r.state, r.c('X'))!.actions.find((q) => q.id === id)!;
  const ev = legendarySave(r.state, r.c('X'), a, Object.values(r.state.combatants).filter((c) => c.side === 'party'), zar());
  r.state = applyEvents(r.state, ev);
  return ev;
};
const dost = (p: Partial<Combatant> = {}): Combatant => mk('D', { side: 'enemies', hp: 200, maxHp: 400, creatureType: 'humanoid', ...p });
const etki = (e: Partial<ActiveEffect> & { id: string; name: string }): ActiveEffect => ({ sourceId: 'A', until: 20, ...e }) as ActiveEffect;
const TUTULU: Partial<Combatant> = { grapple: { by: 'X', escapeDc: 20 } as Combatant['grapple'], conditions: ['Grappled'] };

describe('çok saldırı: bakış ve saldırılar aynı turda', () => {
  it('data/multiattack-bizim.json yalnız bizim yaratıklar; adları saldırılarında var', () => {
    for (const [id, m] of Object.entries(bizim)) {
      if (id === '_not') continue;
      const kayit = getMonster(id), plan = m as { names: string[]; extra?: string[]; replace?: Array<{ name: string }> };
      expect(SRD_KIMLIK.includes(`"id":"${id}"`), id).toBe(false);
      for (const ad of [...plan.names, ...(plan.extra ?? []), ...(plan.replace ?? []).map((q) => q.name)]) expect(kayit.attacks?.some((a) => a.name === ad), `${id}: ${ad}`).toBe(true);
    }
  });
  it.each([['tutsak-dragon', 'Crushing Presence', 3], ['titan-of-nightmare', 'Maddening Gaze', 3], ['dragon-of-hexonia-a', 'Sovereign Presence', 4]] as const)('%s: %s + %i saldırı', (id, bakis, n) => {
    const say = (surum: number) => { const s = yar(id, surum, { A: { hp: 9000, maxHp: 9000 } }).yap({ type: 'multiattack', actorId: 'X', targetId: 'A' }); expect(s.hata).toBeUndefined(); return [s.events.some((e) => e.type === 'area_used' && e.label === bakis) || s.events.some((e) => e.type === 'save_resolved' && e.label.startsWith(bakis)), olay(s, 'attack_resolved').length]; };
    expect(say(V)).toEqual([true, n]);
    expect(say(ONCE)[0]).toBe(false);
  });
  it('yapay zekâ bakışı da kullanır; Titan en çok iki dokunacın yerine başka güç koyar', () => {
    for (const id of ['tutsak-dragon', 'titan-of-nightmare', 'dragon-of-hexonia-a']) {
      const r = yar(id, V);
      r.yama('X', { rechargeUsed: r.c('X').attacks.flatMap((a, i) => (a.recharge ? [i] : [])) });
      const c = chooseEnemyCommand(r.state);
      expect(c.type, id).toBe('multiattack');
      expect(r.yap(c).hata, id).toBeUndefined();
    }
    const plan = (adlar: string[]) => yar('titan-of-nightmare', V, { A: TUTULU }).yap({ type: 'multiattack', actorId: 'X', targetId: 'A', plan: adlar.map((attack) => ({ attack, targetId: 'A' })) } as Command);
    expect(plan(['Maddening Gaze', 'Void-Lightning Strike', 'Eldritch Tentacle', 'Eldritch Tentacle']).hata).toBeUndefined();
    expect(plan(['Void-Lightning Strike', 'Abyssal Swallow', 'Cosmic Fling']).hata).toBeTruthy();
  });
  it.each([['ocean-nightmare', 'Fling'], ['titan-of-nightmare', 'Cosmic Fling'], ['titan-of-nightmare', 'Abyssal Swallow']] as const)('%s: %s yalnız tuttuğu yaratığa', (id, ad) => {
    expect(vur(yar(id, V), ad, 'A').hata).toBeTruthy();
    expect(vur(yar(id, V, { A: TUTULU }), ad, 'A').hata).toBeUndefined();
    expect(vur(yar(id, ONCE), ad, 'A').hata).toBeUndefined();
  });
});

describe('hiç çalışmayan güçler', () => {
  it('Kongark: Çekim 30 ft içindeki hedefi 15 ft çeker (199: yalnız Restrained)', () => {
    const cek = (surum: number) => yetenek(yar('kongark', surum, {}, { place: { A: o(9, 5) } }), 'gravity-pull');
    expect(olay(cek(V), 'pushed').some((e) => e.targetId === 'A')).toBe(true);
    expect(cek(ONCE).hata).toBeTruthy();
  });
  it('Horned Huntsman: işaretliye isabet +1d8, başkasına yok', () => {
    const ek = (surum: number, hedef: string) => { const r = yar('horned-huntsman', surum); yetenek(r, 'hunters-mark', { targetId: 'B' }); r.taze('X'); return (olay(vur(r, 'Longbow', hedef), 'attack_resolved')[0]?.extra ?? []).length; };
    expect(ek(V, 'B')).toBe(ek(V, 'C') + 1);
    expect(ek(ONCE, 'B')).toBe(ek(ONCE, 'C'));
  });
  it('Spelltoad: karşı taraf büyü yapınca geçici can ve bir sonraki turunun sonuna dek avantaj', () => {
    const r = yar('efsunbaga', V, { A: buyucu(['Bless']) });
    r.turaGel('A');
    r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Bless', targetIds: ['A', 'B'] } as Command);
    expect(r.c('X').tempHp ?? 0).toBeGreaterThan(0);
    r.turaGel('X');
    expect(olay(vur(r, r.c('X').attacks[0]!.name, 'A'), 'attack_resolved')[0]?.mode).toBe('advantage');
    r.son();
    expect(r.c('X').effects?.some((e) => e.attackAdv)).toBe(false);
    const e = yar('efsunbaga', ONCE, { A: buyucu(['Bless']) });
    e.turaGel('A');
    e.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Bless', targetIds: ['A', 'B'] } as Command);
    expect(e.c('X').tempHp ?? 0).toBe(0);
  });
  it('Alpha Resonance: Alfa\'nın gök gürültüsü Titan\'ın direncini yok sayar', () => {
    const hasar = (surum: number) => {
      const T = { ...yar('titan-of-nightmare', surum).c('X'), id: 'T', side: 'party' as const, ownerId: null };
      const r = yar('alphawyrm', surum, {}, { extra: [T], place: { T: o(12, 5), A: o(5, 12), B: o(4, 12), C: o(3, 12) } });
      const i = r.c('X').attacks.findIndex((a) => a.recharge && a.damageType === 'thunder');
      const s = r.yap({ type: 'monster_attack', actorId: 'X', targetId: '', attackIndex: i, targetHex: o(12, 5) });
      expect(s.hata).toBeUndefined();
      return olay(s, 'save_resolved').filter((e) => e.targetId === 'T').map((e) => e.damageNote)[0] ?? null;
    };
    expect(hasar(V)).not.toBe('resistant');
    expect(hasar(ONCE)).toBe('resistant');
  });
});

describe('taş ejderhalar', () => {
  it('Sigma: nefesteki dost hasardan önce 30 geçici can alır; görünmez hedefin yeri açığa çıkar', () => {
    const nefes = (surum: number) => {
      const r = yar('sigmadrake', surum, { A: buyucu(['Invisibility']) }, { extra: [dost()], place: { D: o(7, 5), A: o(8, 5) } });
      r.turaGel('A');
      expect(r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Invisibility', targetId: 'A', targetIds: ['A'], slotLevel: 2 } as Command).hata).toBeUndefined();
      r.yama('X', { legendaryLeft: 0 });
      r.turaGel('X');
      const s = r.yap({ type: 'monster_attack', actorId: 'X', targetId: '', attackIndex: r.c('X').attacks.findIndex((a) => a.recharge), targetHex: o(10, 5) });
      expect(s.hata).toBeUndefined();
      return { gecici: olay(s, 'temp_hp').filter((e) => e.targetId === 'D').map((e) => e.amount), acik: !!r.c('A').effects?.some((e) => e.revealed) };
    };
    expect(nefes(V)).toEqual({ gecici: [30], acik: true });
    expect(nefes(ONCE)).toEqual({ gecici: [], acik: false });
  });
  it('Delta: ısırığa +1d8 psişik; 60 ft içindeki düşmanın Mirror Image\'ı dağılır', () => {
    const dene = (surum: number) => {
      const r = yar('deltadrake', surum, { C: { effects: [etki({ id: 'spells:mirror-image', name: 'Mirror Image', sourceId: 'C', images: 3 })] } });
      const ek = (olay(vur(r, r.c('X').attacks[0]!.name, 'A'), 'attack_resolved')[0]?.extra ?? []).filter((q) => q.label === 'Attribute 20 Lock').length;
      r.turaGel('C');
      return { ek, suret: !!r.c('C').effects?.some((e) => e.images) };
    };
    expect(dene(V)).toEqual({ ek: 1, suret: false });
    expect(dene(ONCE)).toMatchObject({ ek: 0, suret: true });
  });
  it('Gamma: binicisi kuvvet hasarına bağışık', () => {
    const bagisik = (surum: number) => {
      const r = yar('gammadrake', surum, { side: 'party', X: { ownerId: 'p1' } }, { place: { A: o(5, 5) } });
      r.yama('A', { riding: 'X' }); r.yama('X', { rider: 'A' }); r.taze('X');
      r.yap({ type: 'dodge', actorId: 'X' });
      return profileIn(r.state, r.c('A')).immunities.includes('force');
    };
    expect([bagisik(V), bagisik(ONCE)]).toEqual([true, false]);
  });
});

describe('üç kadim', () => {
  it('Hexonia: Lightning Spear Rain ayrıca kuvvet; Ten Seals Burst ışıl, büyü dağıtma ve dosta 100 can', () => {
    const hasar = (surum: number) => { const r = yar('dragon-of-hexonia-a', surum, {}, { place: { A: o(12, 5) } }); efsanevi(r, 'lightning-spear-rain'); return 400 - r.c('A').hp; };
    expect(hasar(V)).toBeGreaterThan(hasar(ONCE));
    const muhur = (surum: number) => {
      const r = yar('dragon-of-hexonia-a', surum, { A: { effects: [etki({ id: 'spells:shield-of-faith', name: 'Shield of Faith', ac: 2 })] } }, { extra: [dost()], place: { D: o(8, 7) } });
      efsanevi(r, 'ten-seals-burst');
      return { dost: r.c('D').hp, kalkan: !!r.c('A').effects?.some((e) => e.name === 'Shield of Faith') };
    };
    expect(muhur(V)).toEqual({ dost: 300, kalkan: false });
    expect(muhur(ONCE).kalkan).toBe(true);
  });
  it.each(['Hold Monster', 'Disintegrate', 'Sacred Flame', 'Levitate'])('Kristal Kabuk: %s atıcısına seker', (ad) => {
    const seker = (surum: number) => {
      const r = yar('dragon-of-hexonia-a', surum, { A: buyucu([ad]) }, { place: { B: o(20, 13), C: o(20, 11) } });
      r.turaGel('A');
      // Out-of-Time Storm (turda bir büyü iptali) harcanmış: büyü kurtarmaya ulaşır.
      r.yama('X', { traitTurns: { ...r.c('X').traitTurns, 'k109:negate': `r${r.state.round}` } });
      const s = r.yap({ type: 'cast_spell', actorId: 'A', spellName: ad, targetId: 'X' } as Command, zar({ kurtulma: { X: 20, A: 1 } }));
      expect(s.hata, ad).toBeUndefined();
      return s.events.some((e) => (e.type === 'save_resolved' || e.type === 'effect_added') && e.targetId === 'A');
    };
    expect(seker(V)).toBe(true);
    if (ad !== 'Levitate') expect(seker(ONCE)).toBe(false);
  });
  it('Kristal Kabuk: alan büyüsü sekmez; `sekti` dışarıdan verilemez', () => {
    const r = yar('dragon-of-hexonia-a', V, { A: buyucu(['Fireball', 'Hold Monster']) }, { place: { A: o(18, 5), B: o(20, 13), C: o(20, 11) } });
    r.turaGel('A');
    const s = r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Fireball', targetHex: o(5, 5) } as Command, zar({ kurtulma: { X: 20, A: 1 } }));
    expect(s.hata).toBeUndefined();
    expect(olay(s, 'save_resolved').some((e) => e.targetId === 'A')).toBe(false);
    r.taze('A');
    expect(r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Hold Monster', targetId: 'A', sekti: true } as Command).hata).toBeTruthy();
  });
  it.each([['tutsak-dragon', 'wing-storm'], ['kozmik-anka', 'ember-wing-flap']])('%s: %s sonunda uçar (yanında düşman yokken)', (id, eylem) => {
    const uctu = (surum: number, yakin: boolean) => { const r = yar(id, surum, {}, yakin ? {} : { place: { A: o(9, 5), B: o(20, 5), C: o(20, 9) } }); const once = r.c('X').pos; efsanevi(r, eylem); return JSON.stringify(r.c('X').pos) !== JSON.stringify(once); };
    expect(uctu(V, false)).toBe(true);
    expect(uctu(ONCE, false)).toBe(false);
  });
  it('Titan: Cosmic Fling\'in iniş yeri yakındakileri de vurur; Void-Lightning konsantrasyonu bir tur yasaklar', () => {
    const inis = (surum: number) => { const r = yar('titan-of-nightmare', surum, { A: TUTULU }, { place: { B: o(22, 1), C: o(21, 0) } }); expect(vur(r, 'Cosmic Fling', 'A').hata).toBeUndefined(); return 800 - r.c('B').hp - r.c('C').hp; };
    expect(inis(V)).toBeGreaterThan(inis(ONCE));
    const kons = (surum: number) => {
      const r = yar('titan-of-nightmare', surum, { A: buyucu(['Bless', 'Hold Monster']) });
      expect(vur(r, 'Void-Lightning Strike', 'A').hata).toBeUndefined();
      r.turaGel('A');
      const bless = r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Bless', targetIds: ['A', 'B'] } as Command).hata;
      return bless;
    };
    expect(kons(V)).toMatch(/konsantrasyon/);
    expect(kons(ONCE)).toBeUndefined();
  });
  it('Titan: yasak sürerken konsantrasyonlu büyü Hazırla ile de tutulamaz', () => {
    const r = yar('titan-of-nightmare', V, { A: buyucu(['Hold Monster', 'Fire Bolt']) });
    vur(r, 'Void-Lightning Strike', 'A');
    r.turaGel('A');
    expect(r.yap({ type: 'ready', actorId: 'A', trigger: 'saldirir', response: { kind: 'spell', spellName: 'Hold Monster', slotLevel: 5 } } as unknown as Command).hata).toMatch(/konsantrasyon/);
  });
});

describe('Cosmic Phoenix: Rebirth from Ashes', () => {
  const dusur = (surum: number) => {
    const r = yar('kozmik-anka', surum, { A: buyucu(['Magic Missile']), B: buyucu(['Magic Missile']) });
    r.turaGel('A');
    r.yama('X', { hp: 5, legendaryLeft: 0 });
    r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Magic Missile', targetId: 'X' } as Command);
    return r;
  };
  it('son düşmanken 0 HP\'ye inse de savaş sürer: yumurta çatlar, 450 canla doğar; ikinci ölüm bitirir', () => {
    const r = dusur(V);
    expect([r.state.status, r.c('X-ember-egg').hp]).toEqual(['active', 150]);
    r.turaGel('A');
    expect(r.c('X').hp).toBe(450);
    r.yama('X', { hp: 5, legendaryLeft: 0 });
    r.yap({ type: 'cast_spell', actorId: 'A', spellName: 'Magic Missile', targetId: 'X' } as Command);
    expect([r.state.status, r.state.winner]).toEqual(['finished', 'party']);
  });
  it('yumurta çatlamadan kırılırsa savaş biter', () => {
    const r = dusur(V);
    r.turaGel('B');
    r.yama('X-ember-egg', { hp: 3 });
    r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Magic Missile', targetId: 'X-ember-egg' } as Command);
    expect([r.state.status, r.state.winner]).toEqual(['finished', 'party']);
  });
  it('199: yumurta kalsa da savaş 0 HP\'de bitiyordu', () => {
    expect(dusur(ONCE).state.status).toBe('finished');
  });
  it('Halo: turuna yanında başlayan düşmanın Mirror Image\'ı dağılır', () => {
    const suret = (surum: number) => { const r = yar('kozmik-anka', surum, { A: { effects: [etki({ id: 'spells:mirror-image', name: 'Mirror Image', images: 3 })] } }); r.turaGel('A'); return !!r.c('A').effects?.some((e) => e.images); };
    expect([suret(V), suret(ONCE)]).toEqual([false, true]);
  });
});

describe('faz metni günlüğe de girer: eski savaş eski metnini görür', () => {
  type Kagit = { sheet: CharacterSheet };
  it('Hex, Tarvok, Titan, Cosmic Phoenix: 199 eski metin, 200 yeni; savaşçıya `notEski` yazılmaz', () => {
    const kagit = (id: string, v: number) => { setDefaultRuleVersion(v); const { sheet } = (kagitlar as unknown as { kagitlar: Record<string, Kagit> }).kagitlar[id]!; return withBossProfil(combatantFromSheet(sheet, { id: 'X', ownerId: 'gm' }), sheet.bossProfili, v); };
    const canavar = (id: string, v: number) => { setDefaultRuleVersion(v); return combatantFromMonster(getMonster(id), { id: 'X', name: 'X' }); };
    for (const [ad, kur, eski, yeni] of [['hex', kagit, 'Kara Gölge Kanatları açılır', 'nekrotik'], ['tarvok', kagit, 'arena sütunları', 'ağırlaşır'], ['titan-of-nightmare', canavar, 'yalnız günlük', 'dört dokunaç'], ['kozmik-anka', canavar, 'geçici canla', 'Ember Egg']] as const) {
      expect(kur(ad, ONCE).faz2?.not?.tr, ad).toContain(eski);
      expect(kur(ad, V).faz2?.not?.tr, ad).toContain(yeni);
      for (const v of [ONCE, V]) expect(JSON.stringify(kur(ad, v)), ad).not.toContain('notEski');
    }
  });
});

describe('küçük süre ve alan farkları', () => {
  const var_ = (r: Sahne, ad: string) => r.c('A').conditions.includes(ad as never) || !!r.c('A').effects?.some((e) => e.grants?.includes(ad as never));
  it('Scarecrow: Terrifying Glare hedefin sonraki turunun sonuna dek', () => {
    const dene = (surum: number) => { const r = yar('scarecrow', surum); expect(yetenek(r, 'terrifying-glare', { targetId: 'A' }).hata).toBeUndefined(); r.turaGel('A'); expect(var_(r, 'Frightened')).toBe(true); r.son(); return var_(r, 'Frightened'); };
    expect(dene(V)).toBe(false);
  });
  it('Cuggul kayası: Grit Burst\'ün Prone\'u kendiliğinden kalkmaz', () => {
    const dene = (surum: number) => { const r = yar('cuggul-rock-3', surum); expect(r.yap({ type: 'monster_attack', actorId: 'X', targetId: '', attackIndex: r.idx('Grit Burst'), targetHex: o(5, 5) }).hata).toBeUndefined(); r.turaGel('A'); r.son(); return var_(r, 'Prone'); };
    expect([dene(V), dene(ONCE)]).toEqual([true, false]);
  });
  it('Batak Yayını: Shock\'un tepki engeli hedefin sonraki turunun başında biter', () => {
    const dene = (surum: number) => { const r = yar('mire-catfish', surum, {}, { place: { A: o(8, 5), B: o(5, 8), C: o(4, 4) } }); expect(r.yap({ type: 'monster_attack', actorId: 'X', targetId: '', attackIndex: r.idx('Shock'), targetHex: o(5, 5) }).hata).toBeUndefined(); expect(r.c('A').effects?.some((e) => e.noReactions)).toBe(true); r.turaGel('A'); return !!r.c('A').effects?.some((e) => e.noReactions); };
    expect([dene(V), dene(ONCE)]).toEqual([false, true]);
  });
  it('Lightaur: Altın Yargı Sütunu 10 ft yarıçaplı', () => {
    const vurulan = (surum: number) => { const r = yar('lightaur', surum, {}, { place: { A: o(11, 5), B: o(14, 5), C: o(11, 9) } }); const s = yetenek(r, 'golden-judgment', { targetId: 'A', targetHex: o(11, 5) } as Partial<Extract<Command, { type: 'monster_ability' }>>); expect(s.hata).toBeUndefined(); return new Set(olay(s, 'save_resolved').map((e) => e.targetId)); };
    expect(vurulan(V).has('B')).toBe(false);
    expect(vurulan(ONCE).has('B')).toBe(true);
  });
  it('Yeti: Chilling Gaze\'in Paralyzed\'ı tur sonunda yeniden kurtarma attırır', () => {
    const dene = (surum: number, zarlar: number) => {
      const r = yar('yeti', surum);
      const s = yetenek(r, 'chilling-gaze', { targetId: 'A' });
      if (s.hata) { const i = r.c('X').attacks.findIndex((a) => a.name === 'Chilling Gaze'); expect(r.yap({ type: 'monster_attack', actorId: 'X', targetId: 'A', attackIndex: i }).hata).toBeUndefined(); }
      expect(var_(r, 'Paralyzed')).toBe(true);
      r.turaGel('A'); r.son(zar({ kurtulma: zarlar }));
      return var_(r, 'Paralyzed');
    };
    expect(dene(V, 1)).toBe(true);
    expect(dene(V, 20)).toBe(false);
    expect(dene(ONCE, 1)).toBe(false);
  });
  it('Lake Horse: yakaladığı binicisi ilk adımda düşmez', () => {
    const biner = (surum: number) => {
      const r = yar('lake-horse', surum, { X: { hp: 300, maxHp: 300 } }, { tiles: Array.from({ length: 15 }, () => '.'.repeat(12) + 'w'.repeat(12)), place: { X: o(9, 5), A: o(8, 5), B: o(2, 5), C: o(2, 9) } });
      expect(yetenek(r, 'lure', { targetId: 'A' }).hata).toBeUndefined();
      expect(r.c('A').riding).toBe('X');
      r.turaGel('X');
      return r.c('A').riding === 'X';
    };
    expect(biner(V)).toBe(true);
    expect(biner(ONCE)).toBe(false);
  });
});
