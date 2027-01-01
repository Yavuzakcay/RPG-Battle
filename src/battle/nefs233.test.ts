/**
 * Görev EMMARE-KAMILE (kural sürümü 233): eşikler, on altı güç, çıplak ruh ve Teklif; kayıt/replay ve çevrimiçi oda.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { createMapBattle } from '../app/setup';
import { OdaHost } from '../room/host';
import { OdaIstemci } from '../room/client';
import { bellekHub } from '../room/adapters/memory';
import type { ReactionRequest } from '../rules/reactionChoice';
import { SCENARIOS, partyAt, seeded } from '../sim/balance';
import { dispatch, type Session } from '../ui/session';
import { chooseCommand } from './ai';
import { legendaryOf, legendaryUses } from './boss';
import { isTargetable } from './common';
import { combatantFromMonster, combatantFromSheet, setDefaultRuleVersion } from './create';
import { effectiveAc } from './divine';
import { replay } from './index';
import { buyucu, o, olay, yaratikSahnesi, zar, type Kur, type Sahne, type Yaratik } from './metinKit';
import { nefsDurum, nefsGucleri } from './nefsCore';
import { NEFS_VERSION, nefsEtkisi, nefsRuh, nefsTarafId } from './nefsSurum';
import { canReact } from './reactions';
import { applyEvents, speedHexes } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import { FRESH_ECONOMY, type AttackOption, type BattleEvent, type Combatant, type Command } from './types';

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
type S = Sahne & { idx: (ad: string) => number };
const E = 'nefs-i-emmare', K = 'nefs-i-kamile';
const KILIC = { label: 'Kılıç', attackBonus: 40, damage: '4d10+20', damageType: 'force', ranged: false, spell: false, tag: 'kılıç' } as unknown as AttackOption;
const yar = (id: string, k: Yaratik = {}, x: Partial<Kur> = {}): S => yaratikSahnesi(id, { ...k, A: { weaponOptions: [KILIC], ...k.A } }, { surum: NEFS_VERSION, ...x });
const ilk = (id: string) => (id === E ? 'Chained Fist' : 'Golden Palm');
const acik = (r: S): string[] => nefsGucleri(r.state, r.c('X')).filter((g) => g.acik).map((g) => g.id);
const saglam = (r: S, ...ids: string[]): S => { for (const i of ids) r.yama(i, { saves: { str: 40, dex: 40, con: 40, int: 40, wis: 40, cha: 40 } }); return r; };
/** Varlığın canını indirir ve komut sonunu çalıştırır (Game Master canı değiştirir). */
const indir = (r: S, hp: number): BattleEvent[] => { const e = r.yap({ type: 'adjust_hp', targetId: 'X', hp }); expect(e.hata).toBeUndefined(); return e.events; };
const notlar = (ev: BattleEvent[]): string[] => olay(ev, 'map_note').map((e) => e.text);
/** X'in turu bir daha gelir. */
const tur = (r: S, z = zar()): BattleEvent[] => r.turaGel('X', z);
const vurX = (r: S, z = zar(), targetId = 'A') => { if (r.sira() !== 'X') tur(r); r.taze('X'); const e = r.yap({ type: 'monster_attack', actorId: 'X', targetId, attackIndex: r.idx(ilk(r.c('X').monsterId as string)) }, z); expect(e.hata).toBeUndefined(); return e; };
const vurA = (r: S, z = zar()) => { if (r.sira() !== 'A') r.turaGel('A'); r.yama('A', { economy: FRESH_ECONOMY }); return r.yap({ type: 'attack', actorId: 'A', targetId: 'X', option: KILIC }, z); };
/** Sıra `id`'ye gelene dek (en çok bir tur) turları bitirir. */
const kadar = (r: S, id: string, z = zar()): void => { for (let i = 0; i < 6 && r.sira() !== id; i++) expect(r.son(z).hata).toBeUndefined(); expect(r.sira()).toBe(id); };
const kabul = (...kim: string[]) => zar({ tepki: (q: ReactionRequest) => (q.trigger === 'offer' && kim.includes(q.reactorId) ? { option: 'kabul' } : null) });

describe('kayıt', () => {
  it('CR 40, AC 25, 1600 can, +20, DC 28, 400.000 XP; altı Legendary Resistance, beş efsanevi eylem', () => {
    for (const [id, tip, ad] of [[E, 'fiend', 'The Commanding Self'], [K, 'celestial', 'The Perfected Self']] as const) {
      const m = getMonster(id), r = yar(id), x = r.c('X');
      expect([m.name, m.cr, m.ac, m.hp, m.size, m.creatureType], id).toEqual([ad, '40', 25, 1600, 'G', tip]);
      expect([x.resources.legendaryResistance, legendaryOf(r.state, x)?.uses, m.attacks[0]?.bonus], id).toEqual([6, 5, 20]);
      expect(nefsGucleri(r.state, x), id).toHaveLength(8);
    }
  });
  it('232 savaşında durum kurulmaz', () => expect(nefsEtkisi(yar(E, {}, { surum: 232 }).c('X'))).toBeUndefined());
});

describe('eşikler', () => {
  it('Emmare sekiz güçle başlar; her 200 can kaybında sıradaki kapanır, eşik başına tek satır', () => {
    const r = yar(E);
    expect(acik(r)).toHaveLength(8);
    expect(notlar(indir(r, 1401))).toEqual([]);
    expect(notlar(indir(r, 1400))).toHaveLength(1);
    expect(acik(r)[0]).toBe('haris');
  });
  it('Kâmile ilk güçle başlar, yedi eşikte sırayla kazanır', () => {
    const r = yar(K);
    expect(acik(r)).toEqual(['rafet']);
    indir(r, 1400); expect(acik(r)).toEqual(['rafet', 'candan']);
    indir(r, 200); expect(acik(r)).toHaveLength(8);
  });
  it('tek vuruş birkaç eşik geçerse hepsi sırayla işler; iyileşme geri döndürmez', () => {
    const r = yar(E);
    const n = notlar(indir(r, 950));
    expect(n).toHaveLength(3);
    expect(n.map((x) => /: (\S+) kapandı/.exec(x)?.[1])).toEqual(['Semiz', 'Haris', 'Atalet']);
    indir(r, 1600);
    expect([acik(r).length, nefsDurum(r.c('X')).gecen]).toEqual([5, 3]);
    expect(notlar(indir(r, 950))).toEqual([]);
  });
  it('800 canda biçim 2: hız +10 ft, +1 saldırı, jeton değişir; günlükte dördüncü eşiğin satırında yazar', () => {
    for (const id of [E, K]) {
      const r = yar(id);
      const say = () => { if (r.sira() !== 'X') tur(r); r.taze('X'); r.yama('A', { hp: 4000, maxHp: 4000 }); return olay(r.yap({ type: 'multiattack', actorId: 'X', targetId: 'A' }), 'attack_resolved').filter((e) => e.actorId === 'X').length; };
      const once = [say(), speedHexes(r.c('X'), r.state) * 5] as const;
      const n = notlar(indir(r, 800));
      expect(n.at(-1), id).toContain('ikinci biçimine geçti');
      expect(r.c('X').avatar?.src, id).toBe(`boss/${id}-2.webp`);
      expect([say(), speedHexes(r.c('X'), r.state) * 5], id).toEqual([once[0] + 1, once[1] + 10]);
    }
  });
});

describe('Nefs-i Emmare güçleri', () => {
  it('Semiz: verdiği hasarın yarısı kadar iyileşir; kapanınca iyileşmez', () => {
    const r = yar(E); tur(r); r.yama('X', { hp: 1500 });
    const e = vurX(r), h = olay(e, 'attack_resolved')[0]!.appliedDamage;
    expect(r.c('X').hp).toBe(1500 + Math.floor(h / 2));
    const q = yar(E); indir(q, 1400); const once = q.c('X').hp; vurX(q); expect(q.c('X').hp).toBe(once);
  });
  it('Haris: 60 ft içinde iyileşen düşmanın aldığının yarısını alır', () => {
    const r = yar(E, { B: buyucu(['Cure Wounds']) }, { place: { B: o(7, 5) } });
    indir(r, 1400); r.turaGel('B'); r.yama('A', { hp: 100 }); const once = r.c('X').hp;
    expect(r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Cure Wounds', targetId: 'A' } as Command).hata).toBeUndefined();
    const alinan = r.c('A').hp - 100;
    expect(alinan).toBeGreaterThan(1);
    expect(r.c('X').hp - once).toBe(Math.floor(alinan / 2));
  });
  it('Atalet: 30 ft içinde hız yarı ve tepki yok; kapanınca biter', () => {
    const r = yar(E, {}, { tiles: Array.from({ length: 15 }, () => '.'.repeat(40)), place: { C: o(30, 9) } });
    r.son();
    const tam = speedHexes(r.c('C'), r.state);
    expect(speedHexes(r.c('A'), r.state)).toBe(Math.floor(tam / 2));
    expect([canReact(r.c('A')), canReact(r.c('C'))]).toEqual([false, true]);
    indir(r, 1000);
    expect([speedHexes(r.c('A'), r.state), canReact(r.c('A'))]).toEqual([tam, true]);
  });
  it('Fettan: turunda bir düşmana WIS; kaybeden Charmed, başaran değil', () => {
    const at = (gec: boolean) => { const r = yar(E); if (gec) saglam(r, 'A', 'B', 'C'); tur(r); return ['A', 'B', 'C'].filter((i) => r.c(i).conditions.includes('Charmed')).length; };
    expect([at(false), at(true)]).toEqual([1, 0]);
  });
  it('Hasid: canı en yüksek düşmanı işaretler; yalnız ona isabette +3d8 Poison', () => {
    const r = yar(E, { A: { hp: 900, maxHp: 900 } }); tur(r);
    const ek = (t: string) => (olay(vurX(r, zar(), t), 'attack_resolved')[0]?.extra ?? []).filter((x) => x.type === 'poison').map((x) => x.rolls.length);
    expect(ek('A')).toEqual([3]);
    r.yama('C', { pos: o(6, 6) }); expect(ek('C')).toEqual([]);
  });
  it('Cebin: aldığı her isabet hasarı 10 azalır', () => {
    const r = yar(E), t = (x: S) => olay(vurA(x), 'attack_resolved')[0]!;
    const a = t(r); expect([a.rawDamage >= 10, a.appliedDamage]).toEqual([true, 30]);
    const q = yar(E); indir(q, 400); expect(t(q).appliedDamage).toBe(40);
  });
  it('Gazab: +2 saldırı ve +2d8 Fire', () => {
    const r = yar(E), a = olay(vurX(r), 'attack_resolved')[0]!;
    expect([a.total, a.extra?.find((x) => x.type === 'fire')?.rolls.length]).toEqual([14 + 20 + 2, 2]);
    const q = yar(E); indir(q, 200); const b = olay(vurX(q), 'attack_resolved')[0]!;
    expect([b.total, b.extra?.some((x) => x.type === 'fire') ?? false]).toEqual([34, false]);
  });
  it('Hodbin: 60 ft Frightened aurası (tur başında WIS) ve turda bir Command', () => {
    const r = yar(E);
    const e = tur(r);
    expect(r.c('A').conditions).toContain('Frightened');
    expect(olay(e, 'effect_added').filter((x) => x.effect.command).length).toBe(1);
    const q = saglam(yar(E), 'A', 'B', 'C'); const f = tur(q);
    expect([q.c('A').conditions.includes('Frightened'), olay(f, 'effect_added').some((x) => x.effect.command)]).toEqual([false, false]);
  });
  it('Hodbin: gövdesinin sığmadığı geçitteki son kahramana, büyülenmiş ve korkmuş olsa da "yaklaş" der; kahraman yürür (savaş donmaz)', () => {
    const tiles = Array.from({ length: 15 }, (_, y) => '.'.repeat(13) + (y >= 6 && y <= 8 ? '.' : 's').repeat(11));
    const yok = { hp: 0, life: 'dead' as const };
    const r = yar(E, { B: yok, C: yok }, { tiles, place: { X: o(7, 7), A: o(19, 7) }, state: { multiHex: true } });
    const e = olay(tur(r), 'effect_added').map((x) => x.effect.command).filter(Boolean);
    expect(e).toEqual(['approach']);
    expect(r.c('A').conditions).toContain('Charmed');
    kadar(r, 'A');
    expect(r.c('A').conditions).toContain('Frightened');
    expect(r.c('A').pos!.col).toBeLessThan(19);
    // Yürüyüp vurabileceği kahramana "yere kapan"; büyülediği tek kahramana ikinci bir emir yok.
    const q = yar(E, {}, { state: { multiHex: true } }); expect(olay(tur(q), 'effect_added').map((x) => x.effect.command).filter(Boolean)).toEqual(['grovel']);
    const t = yar(E, { B: yok, C: yok }, { state: { multiHex: true } }); expect(olay(tur(t), 'effect_added').some((x) => x.effect.command)).toBe(false);
  });
});

describe('Nefs-i Kâmile güçleri', () => {
  const oldur = (r: S, z = zar()) => { tur(r); r.yama('A', { hp: 1 }); return vurX(r, z); };
  it('Candan’ı aşma ve taraftan kendine gelme (Rafet, Teklif) DC 20; öteki kurtarmalar DC 28; kart TR ve EN aynı sayıyı yazar', () => {
    const bag = (r: S) => r.c('A').effects?.find((x) => x.id === nefsTarafId('X'))?.damageSave;
    const r = yar(K); oldur(r); expect(bag(r)).toEqual({ ability: 'wis', dc: 20 });
    const t = yar(K); indir(t, 0); kadar(t, 'A', kabul('A')); expect([t.c('A').side, bag(t)]).toEqual(['enemies', { ability: 'wis', dc: 20 }]);
    const q = yar(K); indir(q, 1400); expect(olay(vurA(q), 'sanctuary_save').map((x) => x.dc)).toEqual([20]);
    // WIS +9: 11 atınca 20 ile kurtulur, 28 olsaydı kurtulamazdı.
    const c = yar(K); indir(c, 1400); c.yama('A', { saves: { str: 0, dex: 0, con: 0, int: 0, wis: 9, cha: 0 } }); expect(olay(vurA(c, zar({ kurtulma: 11 })), 'sanctuary_save').map((x) => [x.total, x.success])).toEqual([[20, true]]);
    const e = tur(yar(E)); expect(olay(e, 'map_effect').filter((x) => x.roll).map((x) => x.roll!.dc)).toEqual([28, 28]);
    for (const [id, yirmi] of [[E, []], [K, ['rafet', 'candan']]] as const) {
      const v = yar(id);
      for (const g of nefsGucleri(v.state, v.c('X'))) for (const m of [g.not.tr, g.not.en]) for (const dc of m.matchAll(/DC (\d+)/g)) expect(dc[1], g.id).toBe((yirmi as readonly string[]).includes(g.id) ? '20' : '28');
    }
    for (const g of nefsGucleri(r.state, r.c('X')).slice(0, 2)) expect([g.not.tr, g.not.en].every((m) => m.includes('DC 20')), g.id).toBe(true);
  });
  it('Rafet: 60 ft içinde 0 cana düşen kahraman yarı canla onun tarafına geçer; hasarda WIS ile kendine gelir', () => {
    const r = yar(K); oldur(r);
    expect([r.c('A').hp, r.c('A').life, r.c('A').side]).toEqual([200, 'alive', 'enemies']);
    r.yama('B', { pos: o(7, 5), weaponOptions: [KILIC] }); r.turaGel('B'); r.yama('B', { economy: FRESH_ECONOMY });
    const vur = (z = zar()) => { r.yama('B', { economy: FRESH_ECONOMY }); expect(r.yap({ type: 'attack', actorId: 'B', targetId: 'A', option: KILIC }, z).hata).toBeUndefined(); };
    vur(); expect(r.c('A').side).toBe('enemies');
    saglam(r, 'A'); vur();
    expect([r.c('A').side, r.c('A').effects?.some((x) => x.id === nefsTarafId('X'))]).toEqual(['party', false]);
  });
  it('Rafet: 0 cana düşen taraf değiştirmiş kahraman partiye döner, yeniden kalkmaz', () => {
    const r = yar(K); oldur(r);
    r.yama('B', { pos: o(7, 5), weaponOptions: [KILIC] }); r.turaGel('B'); r.yama('B', { economy: FRESH_ECONOMY }); r.yama('A', { hp: 1 });
    expect(r.yap({ type: 'attack', actorId: 'B', targetId: 'A', option: KILIC }).hata).toBeUndefined();
    expect([r.c('A').hp, r.c('A').side]).toEqual([0, 'party']);
  });
  it('Candan: saldıran önce WIS atar; kaybeden saldıramaz', () => {
    const at = (gec: boolean) => { const r = yar(K); indir(r, 1400); if (gec) saglam(r, 'A'); const e = vurA(r); return [olay(e, 'sanctuary_save').length, olay(e, 'attack_resolved').length]; };
    expect([at(false), at(true)]).toEqual([[1, 0], [1, 1]]);
    expect(olay(vurA(yar(K)), 'sanctuary_save')).toHaveLength(0);
    // Kendisi saldırınca bitmez (Sanctuary büyüsünden farkı).
    const r = yar(K); indir(r, 1400); vurX(r); expect(acik(r)).toContain('candan'); expect(r.c('X').effects?.some((e) => e.sanctuary)).toBe(true);
  });
  it('Duru: turunda 60 ft içindeki düşmanların büyü etkilerini siler', () => {
    const at = (hp: number) => {
      const r = yar(K, { B: buyucu(['Bless']) }); indir(r, hp); r.turaGel('B');
      expect(r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Bless', targetIds: ['A'], targetId: 'A' } as unknown as Command).hata).toBeUndefined();
      expect(r.c('A').effects?.some((x) => x.name === 'Bless')).toBe(true);
      tur(r); return r.c('A').effects?.some((x) => x.name === 'Bless') ?? false;
    };
    expect([at(1400), at(1200)]).toEqual([true, false]);
  });
  it('Mutedil: 60 ft içinde düşmanların iyileşmesi yarıya iner', () => {
    const at = (hp: number) => { const r = yar(K, { B: buyucu(['Cure Wounds']) }, { place: { B: o(7, 5) } }); indir(r, hp); r.turaGel('B'); r.yama('A', { hp: 100 }); r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Cure Wounds', targetId: 'A' } as Command); return r.c('A').hp - 100; };
    expect(at(1000)).toBe(Math.floor(at(1200) / 2));
  });
  it('Armağan: tur başında 40 can', () => {
    const at = (hp: number) => { const r = yar(K); indir(r, hp); tur(r); return r.c('X').hp - hp; };
    expect([at(1000), at(800)]).toEqual([0, 40]);
  });
  it('Yalın: ona kritik işlemez (silah ve büyü saldırısı)', () => {
    const at = (hp: number) => { const r = saglam(yar(K, { B: buyucu(['Fire Bolt']) }), 'A', 'B'); indir(r, hp); const a = olay(vurA(r, zar({ saldiri: 20 })), 'attack_resolved')[0]!; r.turaGel('B'); const b = r.yap({ type: 'cast_spell', actorId: 'B', spellName: 'Fire Bolt', targetId: 'X' } as Command, zar({ saldiri: 20 })); expect(b.hata).toBeUndefined(); return [a.critical, ...b.events.flatMap((e) => ('critical' in e ? [e.critical] : []))]; };
    expect([at(800), at(600)]).toEqual([[true, true], [false, false]]);
  });
  it('Mahir: AC +2 ve +2d8 Radiant; Yavuz: +2 saldırı ve bir efsanevi eylem daha', () => {
    const at = (hp: number) => { const r = yar(K); indir(r, hp); const a = olay(vurX(r), 'attack_resolved')[0]!; return [effectiveAc(r.state, r.c('X')), a.extra?.find((x) => x.type === 'radiant')?.rolls.length ?? 0, a.total, legendaryUses(r.c('X'), legendaryOf(r.state, r.c('X'))!, r.state)]; };
    expect([at(600), at(400), at(200)]).toEqual([[25, 0, 34, 5], [27, 2, 34, 5], [27, 2, 36, 6]]);
  });
});

describe('Teklif', () => {
  const ruhla = (id: string, k: Yaratik = {}): S => { const r = saglam(yar(id, k), 'A', 'B', 'C'); indir(r, 0); return r; };
  it("canı 1'in altına inmez; çıplak ruh: birinci biçimin jetonu, saldırı, hasar ve iyileşme yok, güçler durur", () => {
    for (const id of [E, K]) {
      const r = yar(id), ilkJeton = r.c('X').avatar?.src;
      r.yama('X', { hp: 5 }); saglam(r, 'A', 'B', 'C');
      const e = vurA(r); expect(e.hata).toBeUndefined();
      const x = r.c('X');
      expect([x.hp, x.life, nefsRuh(x), acik(r), x.avatar?.src, isTargetable(x), r.state.status], id).toEqual([1, 'alive', true, [], ilkJeton, false, 'active']);
      expect(notlar(e.events).filter((n) => n.includes('Çıplak ruh')), id).toHaveLength(1);
      r.state = applyEvents(r.state, [{ type: 'healed', actorId: 'X', targetId: 'X', label: 'x', amount: 50, targetHpAfter: 51 }, { type: 'hp_adjusted', targetId: 'X', hpAfter: 0, life: 'dead' }]);
      expect([r.c('X').hp, r.c('X').life], id).toEqual([1, 'alive']);
      r.turaGel('X'); r.taze('X');
      expect(r.yap({ type: 'monster_attack', actorId: 'X', targetId: 'A', attackIndex: 0 }).hata, id).toBeDefined();
    }
  });
  it('herkese kendi tur başında sorulur; hepsi reddedince varlık çözülür, parti kazanır (Emmare bedelsiz)', () => {
    const r = ruhla(E), sorulan: ReactionRequest[] = [];
    const can = ['A', 'B', 'C'].map((i) => r.c(i).hp);
    for (let i = 0; i < 6 && r.state.status === 'active'; i++) r.son(zar({ sorulan, tepki: () => null }));
    expect(sorulan.filter((q) => q.trigger === 'offer').map((q) => q.reactorId).sort()).toEqual(['A', 'B', 'C']);
    expect([r.state.status, r.state.winner]).toEqual(['finished', 'party']);
    expect(['A', 'B', 'C'].map((i) => r.c(i).hp)).toEqual(can);
  });
  it('Kâmile: ret 6d10 Radiant', () => {
    const r = ruhla(K); r.yama('A', { hp: 400 });
    kadar(r, 'A', kabul());
    expect(r.c('A').hp).toBe(400 - 30);
  });
  it('yapay zekâ (önerisiz istem) reddeder', () => {
    const r = ruhla(E); kadar(r, 'B', zar({ tepki: (q) => q.suggested }));
    expect([nefsRuh(r.c('X')), nefsDurum(r.c('X')).ret?.includes('B')]).toEqual([true, true]);
  });
  it('Emmare kabul: tam can ve bir büyü yuvası; 200 canla döner, son kaybettiği güç açılır, yeniden 1e inebilir', () => {
    const r = ruhla(E, { A: { ...buyucu(['Bless']), yuvaTam: [4, 3, 3] } });
    r.yama('A', { hp: 50, spellSlots: [4, 2, 1] }); r.yama('B', { hp: 4000, maxHp: 4000 });
    expect(nefsDurum(r.c('X')).gecen).toBe(7);
    kadar(r, 'A', kabul('A'));
    const x = r.c('X');
    expect([r.c('A').hp, r.c('A').spellSlots.slice(0, 3), r.c('A').side]).toEqual([400, [4, 2, 2], 'party']);
    expect([x.hp, nefsRuh(x), x.conditions.includes('Incapacitated'), acik(r)]).toEqual([200, false, false, ['gazab', 'hodbin']]);
    expect(x.avatar?.src).toBe(`boss/${E}-2.webp`);
    indir(r, 0); expect(nefsRuh(r.c('X'))).toBe(true);
    kadar(r, 'B', kabul('B'));
    expect(acik(r)).toEqual(['cebin', 'gazab', 'hodbin']);
  });
  it('Kâmile kabul: tam can, onun tarafına geçer; yalnız son kazandığı güç açılır; taraf değiştiren sayılmaz, serbest kalınca ona da sorulur', () => {
    const r = ruhla(K); r.yama('A', { hp: 50 });
    kadar(r, 'A', kabul('A'));
    expect([r.c('A').hp, r.c('A').side, r.c('X').hp, acik(r)]).toEqual([400, 'enemies', 200, ['yavuz']]);
    indir(r, 0);
    const sorulan: ReactionRequest[] = [];
    r.son(zar({ sorulan, tepki: () => null })); r.son(zar({ sorulan, tepki: () => null }));
    // A serbest kalır: çözülme için onun da reddetmesi gerekir.
    expect(sorulan.filter((q) => q.trigger === 'offer').map((q) => q.reactorId)).not.toContain('A');
  });
  it('kendi tarafında ayakta kahraman kalmayınca parti kaybeder; savaş bitince taraf değiştirenler partiye döner', () => {
    const r = ruhla(K); for (const i of ['B', 'C']) r.yama(i, { hp: 0, life: 'dead' });
    for (let i = 0; i < 6 && r.state.status === 'active'; i++) r.son(kabul('A'));
    expect([r.state.status, r.state.winner]).toEqual(['finished', 'enemies']);
    expect(r.c('A').side).toBe('party');
  });
});

describe('kayıt/replay, yapay zekâ ve çevrimiçi oda', () => {
  const SURUM = { protokol: 1, uygulama: 'nefs', kuralSurumu: CURRENT_RULES };
  it.each([E, K])('%s: yapay zekâ savaşı replay ile ve odadaki iki oyuncuda aynı, çözülmeyle biter', async (id) => {
    const sc = SCENARIOS.find((x) => x.id === 'buyuk-magara')!;
    const party = partyAt(20, 'boss-hedef').map((sheet, i) => combatantFromSheet(sheet, { id: `pc${i}`, ownerId: `p${i}` }));
    const rng = seeded(4), hub = bellekHub();
    const host = new OdaHost({ transport: hub.baglanti(), kod: '123456', hostId: 'gm', surum: SURUM, rng: seeded(1),
      oda: { ad: 'Masa', gmAdi: 'GM', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] } });
    await host.baslat();
    const uye = ['A', 'B'].map((istemciId) => new OdaIstemci({ transport: hub.baglanti(), kod: '123456', istemciId, ad: istemciId, surum: SURUM }));
    for (const u of uye) await u.baglan();
    hub.bosalt();
    const b: Combatant = combatantFromMonster(getMonster(id), { id: 'boss' });
    let s: Session = createMapBattle([...party, { ...b, hp: 30 }], { ...(sc.map as NonNullable<typeof sc.map>), mirrored: false }, rng);
    const yay = () => { host.yayinla(s.events); hub.bosalt(); };
    yay(); s = dispatch(s, { type: 'start_battle' }, rng); yay();
    for (let i = 0; i < 120 && s.state.status === 'active'; i++) {
      const cmd = chooseCommand(s.state), next = dispatch(s, cmd, rng);
      s = next.error && 'actorId' in cmd ? dispatch(s, { type: 'end_turn', actorId: cmd.actorId }, rng) : next;
      yay();
    }
    expect(s.events.some((e) => e.type === 'effect_added' && !!e.effect.nefs?.ruh)).toBe(true);
    expect(s.state.status).toBe('finished');
    expect(replay(JSON.parse(JSON.stringify(s.events)) as BattleEvent[])).toEqual(JSON.parse(JSON.stringify(s.state)));
    for (const u of uye) { expect(u.durum?.round).toBe(s.state.round); expect(u.durum?.winner).toBe(s.state.winner); }
  }, 60000);
});
