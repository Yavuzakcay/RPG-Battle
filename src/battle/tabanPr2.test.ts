/**
 * Görev MAHSER-YOL-A PR2 (kural sürümü 164): Elmas Kabuk, imza silahları, isabet tavanı, taban büyüsünün ayrı kaynağı, Hellfire
 * seçenekleri ve yapay zekânın iki seti tek havuzda. Oyun kaydı yok: fikstür kâğıtlar (16 kayıt PR3'te).
 */
import { describe, expect, it } from 'vitest';
import { execute, type BattleEvent, type BattleState, type Combatant, type Command } from '.';
import { createMapBattle, planParticipants } from '../app/setup';
import { sheetFoeCombatant } from '../app/sheetFoe';
import { seededRng } from '../rules/dice';
import type { CharacterSheet } from '../rules/stats';
import { partyAt } from '../sim/balance';
import { contextFor, dispatch, GM_CONTEXT, type Session } from '../ui/session';
import { bossProfilHatalari, type BossProfil } from './bossProfil';
import { chooseCommand, scoredCandidates } from './ai';
import { aiStats, previewCommand, resetAiStats } from './ai/preview';
import { applyEvents } from './reduce';
import { damageEffects } from './damage-effects';
import { smiteEvents, withBuffs } from './divine';
import { KABUK_BPS, kabukKeser, tekParca, vurusParcalari } from './elmasKabuk';
import { effectTurnStartEvents } from './effects';
import { imzaSilahi, imzaSilahKey, imzaSilahKimlikleri } from './imzaSilah';
import { damageEffect } from './maprules';
import { multiSpecOf } from './monsters';
import type { Rng } from '../rules/dice';

const sabit = (v: number): Rng => () => v;

const uye = (cls: string, kind = 'standart') => partyAt(20, kind).find((s) => s.classId === cls)!;
const kagit = (sheet: CharacterSheet, p: BossProfil): CharacterSheet => ({ ...sheet, name: 'Tabanlı', bossProfili: p });
const taban = (kimlik: string, ek: object = {}, p: BossProfil = {}): BossProfil => ({ ...p, canavarTabani: { kimlik, ...ek } });
function battle(sheet: CharacterSheet, seed = 3): Session {
  const s = createMapBattle(planParticipants({ party: partyAt(20, 'standart').map((x, i) => ({ id: `k${i + 1}`, sheet: x })), enemies: [],
    sheetEnemies: [{ id: 'b', sheet }], mapId: 'col', variantId: 'gunduz' }), { mapId: 'col', variantId: 'gunduz' }, seededRng(seed));
  return dispatch(s, { type: 'start_battle' }, seededRng(seed), GM_CONTEXT);
}
const boss = (s: { state: BattleState }): Combatant => Object.values(s.state.combatants).find((c) => c.name === 'Tabanlı')!;
function duel(s: Session, patch: Partial<Combatant> = {}, uzak = 1, foePatch: Partial<Combatant> = {}): { s: Session; foe: string } {
  const b = boss(s); const foe = Object.values(s.state.combatants).find((c) => c.side === 'party')!;
  const at = b.pos!; const near = { col: at.col > uzak ? at.col - uzak : at.col + uzak, row: at.row };
  return { foe: foe.id, s: { ...s, state: { ...s.state, turnIndex: s.state.order.indexOf(b.id),
    combatants: { ...s.state.combatants, [foe.id]: { ...foe, pos: near, hp: 400, maxHp: 400, reactions: [], ...foePatch }, [b.id]: { ...b, ...patch } } } } };
}
const run = (s: Session, cmd: Command, seed = 5): Session => dispatch(s, cmd, seededRng(seed), GM_CONTEXT);
const yeni = (a: Session, b: Session): BattleEvent[] => b.events.slice(a.events.length);

const CEBIN: BossProfil = taban('pit-fiend', { acEk: -7, silah: 'fugitive-harpoon' }, { elmasKabuk: { esik: 10 } });
const cebin = () => sheetFoeCombatant(kagit(uye('rogue', 'rogue'), CEBIN), { id: 'b' });

describe('Elmas Kabuk', () => {
  it('kurulum: AC 14, B/P/S direnci, eşik; alanı olmayan kâğıtta iz yok', () => {
    const c = cebin();
    expect(c.ac).toBe(14);
    expect(c.elmasKabuk).toEqual({ esik: 10, gecen: ['force', 'psychic'] });
    expect(c.resistances).toEqual(expect.arrayContaining(['bludgeoning', 'piercing', 'slashing']));
    expect(sheetFoeCombatant(kagit(uye('rogue', 'rogue'), taban('pit-fiend')), { id: 'b' }).elmasKabuk).toBeUndefined();
    expect(bossProfilHatalari({ elmasKabuk: { esik: 10 } })).toEqual([]);
    expect(bossProfilHatalari({ elmasKabuk: { esik: 0 } })).toHaveLength(1);
  });
  it('eşik dirençten önceki ham toplama bakar; force/psychic geçer; karışık vuruşta yalnız kalan kesilir', () => {
    const k = cebin();
    expect(kabukKeser(k, 4, tekParca(9, 4, 'slashing'))).toBe(4);
    expect(kabukKeser(k, 5, tekParca(10, 5, 'slashing'))).toBe(0);
    expect(kabukKeser(k, 3, tekParca(3, 3, 'force'))).toBe(0);
    expect(kabukKeser(k, 3, tekParca(3, 3, 'psychic'))).toBe(0);
    // 6 kesici (3) + 5 radiant = 11 ≥ 10: hepsi işler.
    expect(kabukKeser(k, 8, vurusParcalari(6, 3, 'slashing', [{ raw: 5, applied: 5, type: 'radiant' }]))).toBe(0);
    // 8 kesici (4) + 7 force: kesici kısım kesilir, force geçer.
    expect(kabukKeser(k, 11, vurusParcalari(8, 4, 'slashing', [{ raw: 7, applied: 7, type: 'force' }]))).toBe(4);
    expect(kabukKeser({}, 4, tekParca(4, 4, 'slashing'))).toBe(0);
  });
  it('kesilen hasar 0: konsantrasyon atılmaz, etki olayda görünür', () => {
    const k = { ...cebin(), concentration: { spell: 'Bless', targetId: 'b' } as unknown as Combatant['concentration'], effects: [] };
    const fx = damageEffects(k, 4, 'slashing', false, sabit(0.5), undefined, tekParca(9, 4, 'slashing'));
    expect(fx.hpAfter).toBe(k.hp);
    expect(fx.effects).toEqual([{ kind: 'reduced', label: 'Elmas Kabuk', effectId: 'elmas-kabuk', roll: 4, amount: 4 }]);
  });
  it('gerçek saldırıda: 9 kesilir, 10 yarıya iner (silah), saldırı yolu motordan', () => {
    const { s, foe } = duel(battle(kagit(uye('rogue', 'rogue'), CEBIN)));
    const b = boss(s); const vur = (damage: string) => {
      const out = new Map<number, number>();
      const st = { ...s.state, turnIndex: s.state.order.indexOf(foe) };
      const option = { label: 'Test', attackBonus: 60, damage, damageType: 'slashing', ranged: false, spell: false, tag: 'test' };
      const f = { ...st.combatants[foe]!, weaponOptions: [option], sneakAttackDice: 0, critOn: 20 } as Combatant;
      for (let n = 0; n < 30; n++) {
        const r = execute({ ...st, combatants: { ...st.combatants, [foe]: f } }, { type: 'attack', actorId: foe, targetId: b.id, option } as Command, contextFor(st, foe), seededRng(n));
        const e = r.ok ? r.events.find((x) => x.type === 'attack_resolved') : undefined;
        if (e?.type === 'attack_resolved' && e.hit && !e.critical && !e.extra?.length) out.set(e.rawDamage, b.hp - e.targetHpAfter);
      }
      return out;
    };
    expect(new Map([...vur('1d4+7')].sort((x, y) => x[0] - y[0]))).toEqual(new Map([[8, 0], [9, 0], [10, 5], [11, 5]]));
  });
  it('Smite vurduğu isabetle tek hasar örneği: toplam eşiği aşarsa ikisi de işler, aşmazsa ikisi de sıfır; force/psychic geçer', () => {
    const { s } = duel(battle(kagit(uye('rogue', 'rogue'), CEBIN)));
    const b = boss(s); const pal = Object.values(s.state.combatants).find((c) => c.spellNames.includes('Divine Smite')) ?? Object.values(s.state.combatants).find((c) => c.side === 'party')!;
    const sahne = (silah: number, tur = 'slashing') => {
      const adj = KABUK_BPS.includes(tur) ? Math.floor(silah / 2) : silah;
      const fx = damageEffects(b, adj, tur, false, sabit(0.5), undefined, tekParca(silah, adj, tur));
      const e: BattleEvent = { type: 'attack_resolved', actorId: pal.id, targetId: b.id, label: 'Longsword', mode: 'normal', reasons: [], d20: [15], natural: 15, total: 25, targetAc: 14, hit: true, critical: false,
        fumble: false, damageRolls: [silah], rawDamage: silah, appliedDamage: adj, damageType: tur, damageNote: null, targetHpAfter: fx.hpAfter, effects: fx.effects, melee: true };
      return applyEvents(s.state, [e]);
    };
    // Smite zarı sabit: 2d8, yüz `yuz`.
    const smite = (st: BattleState, yuz: number) => applyEvents(st, smiteEvents(st, st.combatants[pal.id]!, st.combatants[b.id]!, 'Divine Smite', 1, sabit((yuz - 0.5) / 8)));
    const can = (st: BattleState) => b.hp - st.combatants[b.id]!.hp;
    // 5 kesici tek başına kesilir; + 4 radiant = 9: ikisi de sıfır.
    expect(can(sahne(5))).toBe(0);
    expect(can(smite(sahne(5), 2))).toBe(0);
    // 6 kesici (3) + 4 radiant = 10: kesilen 3 de döner.
    const gecen = smite(sahne(6), 2);
    expect(can(gecen)).toBe(7);
    // Geri dönen hasar bir kez: ikinci ek yalnız kendi hasarını verir.
    expect(can(smite(gecen, 1))).toBe(9);
    // Silah eşiği tek başına geçtiyse küçük Smite de işler.
    expect(can(smite(sahne(12), 1))).toBe(8);
    // Force isabet geçer ama eşiğe sayılmaz: 8 force + 4 radiant → yalnız force.
    expect(can(smite(sahne(8, 'force'), 2))).toBe(8);
    // Kendiliğinden isabet (Magic Missile gibi zarsız olay) Smite sayılmaz: önceki isabetin toplamına eklenmez.
    const once = sahne(5); const iz = once.combatants[pal.id]!.economy.kabukVurus;
    expect(iz).toMatchObject({ ham: 5, yakin: true });
    const mm: BattleEvent = { type: 'attack_resolved', actorId: pal.id, targetId: b.id, label: 'Magic Missile (otomatik isabet)', mode: 'normal', reasons: [], d20: [], natural: 0, total: 0, targetAc: 14, hit: true, critical: false,
      fumble: false, damageRolls: [4], rawDamage: 4, appliedDamage: 4, damageType: 'force', damageNote: null, targetHpAfter: b.hp - 4, effects: [] };
    expect(applyEvents(once, [mm]).combatants[pal.id]!.economy.kabukVurus).toMatchObject({ ham: 0, kesilen: 0, yakin: false });
    // Başka saldıranın isabeti sayılmaz.
    const baska = sahne(6); const pc = baska.combatants[pal.id]!;
    expect(can(smite({ ...baska, combatants: { ...baska.combatants, [pc.id]: { ...pc, economy: { ...pc.economy, kabukVurus: undefined } } } } as BattleState, 2))).toBe(0);
  });
  it('kabuksuz hedefte Smite aynen; iz tutulmaz', () => {
    const { s } = duel(battle(kagit(uye('rogue', 'rogue'), taban('pit-fiend'))));
    const pal = Object.values(s.state.combatants).find((c) => c.side === 'party')!;
    const e = smiteEvents(s.state, pal, boss(s), 'Divine Smite', 1, sabit(0.2))[0];
    expect(e?.type === 'attack_resolved' && [e.appliedDamage === e.rawDamage, e.extra]).toEqual([true, undefined]);
  });
  it('süregelen hasar, aura/zemin alanı ve harita/yüzey hasarı eşiğe takılmaz; yalnız direnç', () => {
    const { s } = duel(battle(kagit(uye('rogue', 'rogue'), CEBIN)));
    const b = { ...boss(s), immunities: [] as string[] };
    // Süregelen (yanma/zehir): tur başı 1d4.
    const dot = { ...b, effects: [{ id: 'd', name: 'Zehir', sourceId: 'x', until: 99, ongoing: { dice: '1d4', type: 'acid', timing: 'start' } }] } as unknown as Combatant;
    const st = { ...s.state, combatants: { ...s.state.combatants, [b.id]: dot } };
    const tick = effectTurnStartEvents(st, b.id, sabit(0.5)).events.find((e) => e.type === 'effect_tick');
    expect(tick?.type === 'effect_tick' && tick.targetHpAfter).toBeLessThan(b.hp);
    // Harita tehlikesi / yüzey yolu (ortak `hitEffect`): 4 acid tam, 8 kesici yarı.
    const h = damageEffect(b, 'test', 'Test', { dice: '1d2+2', type: 'acid' }, sabit(0.9)) as { hpAfter?: number };
    expect(b.hp - (h.hpAfter ?? b.hp)).toBe(4);
    const d = damageEffects(b, 4, 'slashing', false, sabit(0.5));
    expect(d.hpAfter).toBe(b.hp - 4);
  });
  it('alan büyüsü tek örnek: Spirit Guardians aurası muaf, aynı hasar doğrudan büyüde kesilir', () => {
    const cl = partyAt(20, 'standart').findIndex((x) => x.classId === 'cleric');
    const { s } = duel(battle(kagit(uye('rogue', 'rogue'), CEBIN)));
    const b = boss(s); const c = s.state.combatants[`pc${cl + 1}`]!;
    const st = { ...s.state, turnIndex: s.state.order.indexOf(c.id), combatants: { ...s.state.combatants, [b.id]: { ...b, saves: { ...b.saves, wis: 60 }, effects: [], resources: {} },
      [c.id]: { ...c, pos: { col: b.pos!.col + 2, row: b.pos!.row }, spellNames: [...c.spellNames, 'Spirit Guardians'] } } } as BattleState;
    const r = execute(st, { type: 'cast_spell', actorId: c.id, spellName: 'Spirit Guardians' }, contextFor(st, c.id), () => 0);
    expect(r.ok ? '' : r.error).toBe('');
    // Aura yapımda değil, içindekinin tur sonunda işler (SRD).
    if (!r.ok) return;
    const s2 = applyEvents(st, r.events);
    const q = execute({ ...s2, turnIndex: s2.order.indexOf(b.id) }, { type: 'end_turn', actorId: b.id }, GM_CONTEXT, () => 0);
    const e = q.ok ? q.events.find((x) => x.type === 'save_resolved' && x.targetId === b.id) : undefined;
    // 3d8 en düşük 3, başarıda yarı 1: eşiğin çok altında ama işler.
    expect(e?.type === 'save_resolved' && e.success && b.hp - e.targetHpAfter).toBe(1);
    // Fireball 8d6 en düşük 8, başarıda 4: tek örnek, eşiğin altında: kesilir.
    const w = s.state.combatants[`pc${partyAt(20, 'standart').findIndex((x) => x.classId === 'wizard') + 1}`]!;
    const b2 = { ...st.combatants[b.id]!, immunities: [] as string[] };
    const f = execute({ ...st, turnIndex: st.order.indexOf(w.id), combatants: { ...st.combatants, [b.id]: b2, [w.id]: { ...w, pos: { col: b.pos!.col + 1, row: b.pos!.row } } } }, { type: 'cast_spell', actorId: w.id, spellName: 'Fireball', targetHex: b.pos! }, contextFor(st, w.id), () => 0);
    expect(f.ok ? '' : f.error).toBe('');
    const fe = f.ok ? f.events.find((x) => x.type === 'save_resolved' && x.targetId === b.id) : undefined;
    expect(fe?.type === 'save_resolved' && [fe.targetHpAfter, fe.effects?.map((x) => x.kind)]).toEqual([b.hp, ['reduced']]);
  });
});

describe('imza silahı', () => {
  it('16 silah; tabanın yerine geçtiği saldırının isabetiyle, onaylı ortalamayla', () => {
    expect(imzaSilahKimlikleri()).toHaveLength(16);
    for (const id of imzaSilahKimlikleri()) {
      const w = imzaSilahi(id)!; const iblis = w.yerine === 'Fiery Mace';
      const c = sheetFoeCombatant(kagit(uye('fighter'), taban(iblis ? 'pit-fiend' : 'solar', { silah: id })), { id: 'b' });
      const a = c.attacks.find((x) => x.name === w.ad.tr)!;
      expect([id, a.bonus, a.repeat]).toEqual([id, iblis ? 14 : 15, iblis ? 1 : 2]);
      expect(c.attacks.some((x) => x.name.startsWith(w.yerine)), id).toBe(false);
      const ort = (d: string) => { const m = /^(\d+)d(\d+)(?:\+(\d+))?$/.exec(d)!; return Math.floor((Number(m[1]) * (Number(m[2]) + 1)) / 2) + Number(m[3] ?? 0); };
      expect([id, ort(w.zar) + w.ek.reduce((n, e) => n + ort(e.dice), 0)]).toEqual([id, iblis ? 43 : 58]);
      expect(c.weaponOptions.length).toBeGreaterThan(0);
      expect(new Set(c.weaponOptions.map((o) => o.weaponId))).toEqual(new Set([imzaSilahKey(id)]));
      if (w.etki.save) expect(w.etki.save.dc).toBe(21);
    }
    expect(bossProfilHatalari(taban('solar', { silah: 'yok' }))).toHaveLength(1);
  });
  it('Multiattack planı imza adıyla; iki imza saldırısı, etki turda bir', () => {
    const { s, foe } = duel(battle(kagit(uye('fighter'), taban('solar', { silah: 'dawnhammer' }))));
    const b = boss(s);
    expect(multiSpecOf(s.state, b)).toMatchObject({ total: 2, names: ['Şafak Çekici', 'Şafak Çekici (menzilli)'], max: { 'Şafak Çekici': 2 } });
    const kosu = [...Array(20).keys()].map((n) => yeni(s, run(s, { type: 'multiattack', actorId: b.id, targetId: foe }, n)));
    const iki = kosu.find((ev) => ev.filter((e) => e.type === 'attack_resolved' && e.hit).length === 2)!;
    expect(iki.filter((e) => e.type === 'effect_added' && e.targetId === foe)).toHaveLength(1);
    const v = iki.find((e) => e.type === 'attack_resolved')!;
    expect(v.type === 'attack_resolved' && v.extra?.map((x) => x.type)).toEqual(['fire']);
  });
  it('her silahın etkisi iki yolda da çökmeden işler', () => {
    for (const id of imzaSilahKimlikleri()) {
      const w = imzaSilahi(id)!; const iblis = w.yerine === 'Fiery Mace';
      const base = battle(kagit(uye('fighter'), taban(iblis ? 'pit-fiend' : 'solar', { silah: id })));
      const saves = Object.fromEntries(['str', 'dex', 'con', 'int', 'wis', 'cha'].map((k) => [k, -30])) as unknown as Combatant['saves'];
      const { s, foe } = duel(base, {}, 1, { saves, effects: [], resources: {}, ac: 1 });
      const b = boss(s);
      for (const cmd of [{ type: 'monster_attack', actorId: b.id, targetId: foe, attackIndex: b.attacks.findIndex((a) => a.name === w.ad.tr) },
        { type: 'attack', actorId: b.id, targetId: foe, option: b.weaponOptions[0]! }] as Command[]) {
        const r = [0, 1, 2, 3, 4, 5].map((n) => run(s, cmd, n)).find((x) => !x.error && yeni(s, x).some((e) => e.type === 'attack_resolved' && e.hit));
        expect(r, `${id} ${cmd.type}`).toBeTruthy();
        const ev = yeni(s, r!); const t = r!.state.combatants[foe]!;
        const izi = w.etki.yerde ? t.conditions.includes('Prone') : w.etki.durum ? ev.some((e) => e.type === 'effect_added') : w.etki.hedefEtki ? t.effects?.some((e) => e.id === `${imzaSilahKey(id)}:${b.id}`)
          : w.etki.isaret ? ev.some((e) => e.type === 'mastery_applied') : w.etki.it || w.etki.cek ? ev.some((e) => e.type === 'pushed') || !!w.etki.cek
            : w.etki.elindenDusur ? ev.some((e) => e.type === 'item_dropped') : ev.some((e) => e.type === 'trait_turn');
        expect(izi, `${id} ${cmd.type} etkisi`).toBe(true);
      }
    }
  }, 60000);
  it('Kutsal Silah imza silahında işler, toplam isabet en çok +17', () => {
    const c = sheetFoeCombatant(kagit(uye('paladin', 'paladin'), taban('solar', { silah: 'oath-of-snow' })), { id: 'b' });
    const o = c.weaponOptions[0]!;
    expect([o.attackBonus, o.isabetTavan]).toEqual([15, 17]);
    const s = battle(kagit(uye('paladin', 'paladin'), taban('solar', { silah: 'oath-of-snow' })));
    const f = boss(s).features?.find((x) => /sacred-weapon/.test(x.key));
    const r = run(duel(s).s, { type: 'use_feature', actorId: boss(s).id, feature: f!.key } as Command);
    const b = boss(r);
    expect(r.error ?? null).toBeNull();
    expect(withBuffs(r.state, b, b.weaponOptions[0]!).attackBonus).toBe(17);
    expect(withBuffs(r.state, b, { ...b.weaponOptions[0]!, isabetTavan: undefined } as never).attackBonus).toBeGreaterThan(17);
  });
  it('Rage hasarı yalnız Attack yolunda; Multiattack saf taban saldırısı', () => {
    const { s, foe } = duel(battle(kagit(uye('barbarian', 'barbar'), taban('pit-fiend', { silah: 'red-horn' }))));
    const r = duel(run(s, { type: 'rage', actorId: boss(s).id })).s;
    const b = boss(r); expect(b.rage).toBeTruthy();
    const ham = (cmd: Command) => { for (let n = 0; n < 30; n++) { const e = yeni(r, run(r, cmd, n)).find((x) => x.type === 'attack_resolved'); if (e?.type === 'attack_resolved' && e.hit && !e.critical) return e.rawDamage - e.damageRolls.reduce((a, x) => a + x, 0); } return -1; };
    expect(ham({ type: 'monster_attack', actorId: b.id, targetId: foe, attackIndex: b.attacks.findIndex((a) => a.name === 'Kızıl Boynuz') })).toBe(8);
    expect(ham({ type: 'attack', actorId: b.id, targetId: foe, option: b.weaponOptions[0]! })).toBeGreaterThan(8);
  });
  it('Şefkat Eli son vuruşta bayıltır', () => {
    const { s, foe } = duel(battle(kagit(uye('monk', 'monk'), taban('solar', { silah: 'hand-of-mercy' }))), {}, 1, { hp: 5, ac: 1 });
    const r = [0, 1, 2, 3].map((n) => run(s, { type: 'attack', actorId: boss(s).id, targetId: foe, option: boss(s).weaponOptions[0]! }, n)).find((x) => yeni(s, x).some((e) => e.type === 'attack_resolved' && e.hit))!;
    expect(r.state.combatants[foe]).toMatchObject({ hp: 1 });
    expect(r.state.combatants[foe]!.conditions).toContain('Unconscious');
  });
});

describe('büyü kaynağı', () => {
  it('taban büyüsü tabanın DC\'siyle, sınıf büyüsü sınıfın DC\'siyle; hak bitince sınıf yuvasıyla yapılamaz', () => {
    const s = duel(battle(kagit(uye('fighter'), taban('solar')))).s; const b = boss(s);
    expect(b.tabanBuyu).toMatchObject({ 'Cure Wounds': { yalniz: true, level: 2 }, 'Dispel Evil and Good': { yalniz: true } });
    expect(b.spellByClass?.taban?.dc).toBe(25);
    const yarali: Session = { ...s, state: { ...s.state, combatants: { ...s.state.combatants, [b.id]: { ...b, hp: 100 } } } };
    let r = yarali;
    for (let i = 0; i < 3; i++) {
      r = run(r, { type: 'cast_spell', actorId: b.id, spellName: 'Cure Wounds', targetId: b.id }, i); expect(r.error ?? null).toBeNull();
      r = { ...r, state: { ...r.state, combatants: { ...r.state.combatants, [b.id]: { ...boss(r), economy: { ...boss(r).economy, bonus: false } } } } };
    }
    expect(boss(r).hp).toBeGreaterThan(100);
    expect(run(r, { type: 'cast_spell', actorId: b.id, spellName: 'Cure Wounds', targetId: b.id }).error).toMatch(/hakkı kalmadı/);
  });
  it('sınıfta da olan büyü: hak varken taban, yuva seçilince sınıf', () => {
    const s = duel(battle(kagit(uye('paladin', 'paladin'), taban('solar')))).s; const b = boss(s);
    if (!b.spellNames.includes('Cure Wounds')) return;
    expect(b.spellSaveDc).toBe(sheetFoeCombatant(kagit(uye('paladin', 'paladin'), taban('solar')), { id: 'b' }).spellSaveDc);
    const w: Session = { ...s, state: { ...s.state, combatants: { ...s.state.combatants, [b.id]: { ...b, hp: 100 } } } };
    const slot = run(w, { type: 'cast_spell', actorId: b.id, spellName: 'Cure Wounds', targetId: b.id, slotLevel: 1 });
    expect(yeni(w, slot).some((e) => e.type === 'slot_spent')).toBe(!b.tabanBuyu?.['Cure Wounds']?.yalniz);
  });
  it('Hellfire seçenekleri: Hold Monster 7 (üç hedef) ya da Wall of Fire + bir Fireball; tek konsantrasyon', () => {
    const { s, foe } = duel(battle(kagit(uye('fighter'), taban('pit-fiend'))), {}, 7);
    const b = boss(s);
    for (const [option, name] of [['Hold Monster', 'Hold Monster'], ['Wall of Fire', 'Wall of Fire']] as const) {
      const r = run(s, { type: 'monster_ability', actorId: b.id, abilityId: 'hellfire', targetId: foe, option });
      expect(r.error ?? null, option).toBeNull();
      const casts = yeni(s, r).flatMap((e) => (e.type === 'save_resolved' || e.type === 'spell_cast' ? [e.label] : []));
      expect([...new Set(casts)]).toEqual([name, 'Fireball']);
      expect(boss(r).concentration?.spell).toBe(name);
      const dcs = new Set(yeni(s, r).flatMap((e) => (e.type === 'save_resolved' ? [e.dc] : [])));
      expect([...dcs]).toEqual([21]);
      expect(yeni(s, r).some((e) => e.type === 'slot_spent')).toBe(false);
      // İkinci konsantrasyon (Hellfire'ın öteki seçeneği) öncekini bitirir: tek alan.
      const tekrar = { ...r, state: { ...r.state, combatants: { ...r.state.combatants, [b.id]: { ...boss(r), abilityRecharge: [], economy: b.economy } } } } as Session;
      const o2 = option === 'Hold Monster' ? 'Wall of Fire' : 'Hold Monster';
      const r2 = run(tekrar, { type: 'monster_ability', actorId: b.id, abilityId: 'hellfire', targetId: foe, option: o2 });
      expect(r2.error ?? null).toBeNull();
      expect(boss(r2).concentration?.spell).toBe(o2);
    }
  });
});

describe('yapay zekâ', () => {
  it('iki set tek havuzda: Attack, Multiattack ve Hellfire seçenekleri birlikte puanlanır', () => {
    const { s } = duel(battle(kagit(uye('fighter'), taban('pit-fiend', { silah: 'crownbreaker' }))));
    const { scored } = scoredCandidates(s.state, boss(s));
    const tur = new Set(scored.map((x) => x.cmd.type));
    expect([...tur]).toEqual(expect.arrayContaining(['attack', 'monster_ability']));
    expect(tur.has('multiattack')).toBe(true);
    expect(scored.some((x) => x.cmd.type === 'monster_ability' && x.cmd.option === 'Hold Monster')).toBe(true);
  });
  it('PR2b: Attack sürerken kalan saldırılar yeniden tartılmaz, hedef sürer; düşen hedeften sonra sıradakine geçer', () => {
    const { s, foe } = duel(battle(kagit(uye('fighter'), taban('solar', { silah: 'vanguard-yatagan' }))));
    const b = boss(s);
    // Açık zemin (siperli hedefte yapay zekâ önce yer değiştirebilir; o dal eskisi gibi).
    const st = { ...s.state, combatants: { ...s.state.combatants, [foe]: { ...s.state.combatants[foe]!, pos: { col: 4, row: 3 } },
      [b.id]: { ...b, pos: { col: 5, row: 3 }, economy: { ...b.economy, action: true, attacksLeft: 2, lastTargetId: foe } } } };
    resetAiStats();
    const cmd = chooseCommand(st);
    expect(cmd).toMatchObject({ type: 'attack', targetId: foe });
    expect(aiStats.candidates).toBe(0);
    const olu = { ...st, combatants: { ...st.combatants, [foe]: { ...st.combatants[foe]!, hp: 0, life: 'dead' as const } } };
    const sonra = chooseCommand(olu);
    expect('targetId' in sonra ? sonra.targetId : null).not.toBe(foe);
  });
  it('PR2b: hızlı önizleme daha az çalıştırır; isabet aynı, beklenen hasar %10 içinde', () => {
    for (const [kimlik, silah] of [['pit-fiend', 'crownbreaker'], ['solar', 'vanguard-yatagan']] as const) {
      const { s } = duel(battle(kagit(uye('fighter'), taban(kimlik, { silah }))));
      const cmds = scoredCandidates(s.state, boss(s)).scored.map((x) => x.cmd).filter((c) => ['attack', 'multiattack', 'monster_ability'].includes(c.type));
      expect(cmds.length).toBeGreaterThan(1);
      for (const c of cmds) {
        // Durum kopyası: 176'dan beri aynı durumun çalıştırmaları önbellekten gelir, `runs` yalnız yenileri sayar.
        const tam = previewCommand({ ...s.state }, c, undefined, { range: false }); const hizli = previewCommand({ ...s.state }, c, undefined, { range: false, hizli: true });
        const top = (p: typeof tam) => p.targets.reduce((n, t) => n + (t.ally || t.self ? 0 : t.damage.avg), 0);
        expect(hizli.runs, JSON.stringify(c)).toBeLessThan(tam.runs);
        expect(hizli.targets.map((t) => t.hitP)).toEqual(tam.targets.map((t) => t.hitP));
        expect(Math.abs(top(hizli) - top(tam)), JSON.stringify(c)).toBeLessThanOrEqual(0.1 * top(tam) + 0.5);
      }
    }
  });
  it('tur içinde iki altıgen arasında gidip gelmez, eylemini kullanır', () => {
    for (const [cls, kimlik, silah] of [['fighter', 'solar', 'vanguard-yatagan'], ['paladin', 'pit-fiend', 'crownbreaker']] as const) {
      let s = battle(kagit(uye(cls, cls), taban(kimlik, { silah })));
      const id = boss(s).id;
      s = { ...s, state: { ...s.state, turnIndex: s.state.order.indexOf(id) } };
      const yerler: string[] = []; let eylem = 0;
      for (let n = 0; n < 40; n++) {
        const cmd = chooseCommand(s.state);
        if (cmd.type === 'end_turn') break;
        if (cmd.type === 'move') yerler.push(`${cmd.to.col},${cmd.to.row}`);
        if (['attack', 'multiattack', 'monster_ability', 'cast_spell'].includes(cmd.type)) eylem++;
        const r = run(s, cmd, 20 + n);
        expect(r.error ?? null, JSON.stringify(cmd)).toBeNull();
        s = r;
      }
      expect(new Set(yerler).size, `${cls}: ${yerler.join(' ')}`).toBe(yerler.length);
      expect(eylem, cls).toBeGreaterThan(0);
    }
  });
});
