/**
 * Görev MAHSER-YOL-A PR1 (kural sürümü 164): kâğıt bossun canavar tabanı. Kurulum, iki eylem seti, yetenekler ve auralar,
 * kimlik (`monsterId` boş), kapalı tabanlar, Rage'de taban büyüsü, 163'te alanın okunmaması, kayıt/replay.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { currentActorId, replay, type BattleState, type Combatant, type Command } from '.';
import { createMapBattle, planParticipants } from '../app/setup';
import { restoreSession, serializeSession } from '../app/battleSave';
import { sheetFoeCombatant } from '../app/sheetFoe';
import { getMonster } from '../data';
import { seededRng } from '../rules/dice';
import type { CharacterSheet } from '../rules/stats';
import { partyAt } from '../sim/balance';
import { dispatch, GM_CONTEXT, type Session } from '../ui/session';
import { bossProfilHatalari, type BossProfil } from './bossProfil';
import { chooseCommand } from './ai';
import { legendaryOf } from './boss';
import { combatantFromMonster, setDefaultRuleVersion, sheetFoe } from './create';
import { abilitiesOf } from './monsterAbilities';
import { CURRENT_RULES } from './ruleVersion';
import { canavarKimligi, formMonsterId } from './shapeMonsterCore';
import { TABAN_VERSION } from './tabanSurum';

const uye = (cls: string, kind = 'standart') => partyAt(20, kind).find((s) => s.classId === cls)!;
const kagit = (sheet: CharacterSheet, p: BossProfil): CharacterSheet => ({ ...sheet, name: 'Tabanlı', bossProfili: p });
const pit = (cls: CharacterSheet, ek: Partial<BossProfil['canavarTabani'] & object> = {}, p: BossProfil = {}) => kagit(cls, { ...p, canavarTabani: { kimlik: 'pit-fiend', ...ek } });
function battle(sheet: CharacterSheet, seed = 3): Session {
  const s = createMapBattle(planParticipants({ party: partyAt(20, 'standart').map((x, i) => ({ id: `k${i + 1}`, sheet: x })), enemies: [],
    sheetEnemies: [{ id: 'b', sheet }], mapId: 'col', variantId: 'gunduz' }), { mapId: 'col', variantId: 'gunduz' }, seededRng(seed));
  return dispatch(s, { type: 'start_battle' }, seededRng(seed), GM_CONTEXT);
}
const boss = (s: { state: BattleState }): Combatant => Object.values(s.state.combatants).find((c) => c.name === 'Tabanlı')!;
/** Bossu sıraya alır, bir parti üyesini yanına koyar (yalnız test durumu). */
function duel(s: Session, patch: Partial<Combatant> = {}, uzak = 1): { s: Session; foe: string } {
  const b = boss(s); const foe = Object.values(s.state.combatants).find((c) => c.side === 'party')!;
  const at = b.pos!; const near = { col: at.col > uzak ? at.col - uzak : at.col + uzak, row: at.row };
  const turnIndex = s.state.order.indexOf(b.id);
  return { foe: foe.id, s: { ...s, state: { ...s.state, turnIndex, combatants: { ...s.state.combatants, [foe.id]: { ...foe, pos: near, hp: 400, maxHp: 400 }, [b.id]: { ...b, ...patch } } } } };
}
const run = (s: Session, cmd: Command, seed = 5): Session => dispatch(s, cmd, seededRng(seed), GM_CONTEXT);
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('kurulum', () => {
  const m = getMonster('pit-fiend');
  it('taban seti eklenir, yüksek değer kalır, kâğıdın kimliği ve sınıfı durur', () => {
    const yalin = sheetFoeCombatant({ ...uye('fighter'), name: 'Tabanlı' }, { id: 'b' });
    const c = sheetFoeCombatant(pit(uye('fighter')), { id: 'b' });
    expect([c.monsterId, c.tabanId, canavarKimligi(c), formMonsterId(c), sheetFoe(c)]).toEqual([undefined, 'pit-fiend', 'pit-fiend', 'pit-fiend', true]);
    expect(c.attacks.map((a) => a.name)).toEqual(m.attacks.map((a) => a.name));
    expect(c.multiattack).toBe(true);
    expect([c.attacksPerAction, c.level, c.creatureType]).toEqual([yalin.attacksPerAction, 20, yalin.creatureType]);
    expect([c.size, c.fly]).toEqual(['L', 60]);
    expect(c.ac).toBeGreaterThanOrEqual(Math.max(m.ac, yalin.ac));
    expect(c.maxHp).toBeGreaterThanOrEqual(Math.max(m.hp, yalin.maxHp));
    expect(c.senses?.truesight).toBe(120);
    expect(c.immunities).toEqual(expect.arrayContaining(['fire', 'poison']));
    expect(c.resistances).toContain('cold');
    expect(c.resources.legendaryResistance).toBe(4);
    for (const a of ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const) {
      const mb = combatantFromMonster(m, { id: 'm' });
      expect(c.modifiers[a], a).toBe(Math.max(yalin.modifiers[a], mb.modifiers[a]));
      expect(c.saves[a], a).toBeGreaterThanOrEqual(Math.max(yalin.saves[a], mb.saves[a]));
    }
    // Silah saldırısı aynı yüksek puandan türer (STR 26: +8 + 6).
    expect(Math.max(...c.weaponOptions.map((o) => o.attackBonus))).toBeGreaterThanOrEqual(14);
  });
  it('partideki kâğıtta ve 163\'te taban okunmaz: tabansız kâğıtla aynı', () => {
    setDefaultRuleVersion(TABAN_VERSION - 1);
    const p = (canavarTabani?: BossProfil['canavarTabani']) => sheetFoeCombatant(kagit(uye('fighter'), { lr: 2, ...(canavarTabani ? { canavarTabani } : {}) }), { id: 'b' });
    const { bossProfil: _a, ...x } = p({ kimlik: 'pit-fiend' }); const { bossProfil: _b, ...y } = p();
    expect(x).toEqual(y);
  });
  it('ek sınırları: hasarEk ±15, acEk ve dcEk ±10', () => {
    const h = (x: object) => bossProfilHatalari({ canavarTabani: { kimlik: 'solar', ...x } });
    expect(h({ hasarEk: -15 })).toEqual([]); expect(h({ hasarEk: -16 })).toHaveLength(1);
    expect(h({ acEk: 11, dcEk: -11 })).toHaveLength(2);
  });
  it('ayar ekleri ve kapatılanlar', () => {
    const c0 = sheetFoeCombatant(pit(uye('fighter')), { id: 'b' });
    const c = sheetFoeCombatant(pit(uye('fighter'), { acEk: -2, hasarEk: 3, kapali: ['saldiri:Bite', 'yetenek:hellfire'] }, { canEk: 50 }), { id: 'b' });
    expect([c.ac, c.maxHp]).toEqual([c0.ac - 2, c0.maxHp + 50]);
    expect(c.attacks.map((a) => a.damageDice)).toEqual(['4d8+11', '4d6+11']);
    const s = battle(pit(uye('fighter'), { kapali: ['yetenek:hellfire'] }));
    expect(abilitiesOf(s.state, boss(s))).toEqual([]);
    const d = battle(pit(uye('fighter'), { dcEk: 2 }));
    expect(abilitiesOf(d.state, boss(d))[0]?.dc).toBe(23);
    expect(d.state.map?.zones?.find((z) => z.name === 'Fear Aura')?.dc).toBe(23);
  });
  it('profil doğrulaması', () => {
    expect(bossProfilHatalari({ canavarTabani: { kimlik: 'pit-fiend', kapali: ['pasif'] } })).toEqual([]);
    expect(bossProfilHatalari({ canavarTabani: { kimlik: 'yok-boyle', acEk: 99, kapali: ['x'], fazla: 1 } })).toHaveLength(4);
  });
});

describe('savaşta', () => {
  it('durum bağışıklığı, Magic Resistance ve aura canavar kurulumundan; aura savaş boyunca durur', () => {
    const s = battle(pit(uye('fighter')));
    const b = boss(s); const tr = b.effects?.find((e) => e.id === `srd19:${b.id}:traits`);
    expect(tr?.immune).toContain('Poisoned');
    expect(tr?.saveAdvAgainst).toContain('spell');
    expect(s.state.map?.zones?.some((z) => z.name === 'Fear Aura' && z.anchorId === b.id)).toBe(true);
    expect(b.spellSaveDc).toBe(sheetFoeCombatant(pit(uye('fighter')), { id: 'b' }).spellSaveDc);
  });
  it('Attack ile Multiattack aynı eylemin iki seçeneği', () => {
    const { s, foe } = duel(battle(pit(uye('fighter'))));
    const b = boss(s); const silah = b.weaponOptions.find((o) => !o.ranged && !o.spell)!;
    const m = run(s, { type: 'multiattack', actorId: b.id, targetId: foe });
    expect(m.error ?? null).toBeNull();
    expect(m.events.slice(s.events.length).filter((e) => e.type === 'attack_resolved').length).toBeGreaterThanOrEqual(4);
    expect(run(m, { type: 'attack', actorId: b.id, targetId: foe, option: silah }).error).toBeTruthy();
    const a = run(s, { type: 'attack', actorId: b.id, targetId: foe, option: silah });
    expect(a.error ?? null).toBeNull();
    expect(boss(a).economy.attacksLeft).toBe(b.attacksPerAction - 1);
    expect(run(a, { type: 'multiattack', actorId: b.id, targetId: foe }).error).toBeTruthy();
    expect(run(a, { type: 'attack', actorId: b.id, targetId: foe, option: silah }).error ?? null).toBeNull();
  });
  it('taban saldırısının ekleri işler (Fiery Mace ateşi, Bite zehri)', () => {
    const { s, foe } = duel(battle(pit(uye('fighter'))));
    const b = boss(s); const i = b.attacks.findIndex((a) => a.name === 'Bite');
    const ev = (x: Session) => x.events.slice(s.events.length);
    const isabet = [...Array(20).keys()].map((n) => ev(run(s, { type: 'monster_attack', actorId: b.id, targetId: foe, attackIndex: i }, n))).find((e) => e.some((x) => x.type === 'attack_resolved' && x.hit))!;
    expect(isabet.find((e) => e.type === 'condition_save')).toMatchObject({ condition: 'Poisoned', dc: 21 });
    // Aynı savaşçı canavar kimliğiyle olsaydı: her saldırıda aynı olaylar (kimlik kapısının kanıtı).
    const { tabanId: _t, ...kimliksiz } = b;
    const canavar: Session = { ...s, state: { ...s.state, combatants: { ...s.state.combatants, [b.id]: { ...kimliksiz, monsterId: 'pit-fiend' } } } };
    b.attacks.forEach((_, k) => { for (let n = 0; n < 5; n++) { const c: Command = { type: 'monster_attack', actorId: b.id, targetId: foe, attackIndex: k }; expect(ev(run(s, c, n))).toEqual(ev(run(canavar, c, n))); } });
    const mi = b.attacks.findIndex((a) => a.name === 'Fiery Mace');
    expect([...Array(20).keys()].some((n) => JSON.stringify(run(s, { type: 'monster_attack', actorId: b.id, targetId: foe, attackIndex: mi }, n).events.slice(s.events.length)).includes('"fire"'))).toBe(true);
  });
  it('Hellfire kendi DC\'siyle; Rage sürerken kapalı', () => {
    const { s, foe } = duel(battle(pit(uye('barbarian', 'barbar'))), {}, 7);
    const b = boss(s); const cmd: Command = { type: 'monster_ability', actorId: b.id, abilityId: 'hellfire', targetId: foe };
    const ok = run(s, cmd);
    expect(ok.error ?? null).toBeNull();
    const saves = ok.events.slice(s.events.length).filter((e) => e.type === 'save_resolved') as Array<{ dc: number }>;
    expect(saves.length).toBeGreaterThan(0);
    expect(new Set(saves.map((x) => x.dc))).toEqual(new Set([21]));
    const rage = run(s, { type: 'use_feature', actorId: b.id, feature: 'rage' } as unknown as Command);
    const raging = boss(rage).rage ? rage : duel(s, { rage: { } as Combatant['rage'] }, 7).s;
    expect(run(raging, cmd).error).toMatch(/Rage/);
  });
  it('Solar tabanı: efsanevi eylem tabandan, profil verirse profilden', () => {
    const p = kagit(uye('fighter'), { canavarTabani: { kimlik: 'solar' } });
    const s = battle(p);
    expect(legendaryOf(s.state, boss(s))?.actions.map((a) => a.id)).toEqual(['blinding-gaze', 'radiant-teleport']);
    const kapali = battle(kagit(uye('fighter'), { canavarTabani: { kimlik: 'solar', kapali: ['efsanevi:blinding-gaze'] } }));
    expect(legendaryOf(kapali.state, boss(kapali))?.actions.map((a) => a.id)).toEqual(['radiant-teleport']);
    const kendi = { uses: 2, actions: [{ id: 'vur', tr: 'Vuruş', en: 'Strike', kind: 'strike' as const }] };
    const q = battle(kagit(uye('fighter'), { canavarTabani: { kimlik: 'solar' }, efsanevi: kendi as BossProfil['efsanevi'] }));
    expect(legendaryOf(q.state, boss(q))?.actions.map((a) => a.id)).toEqual(['vur']);
  });
  it('yapay zekâ iki tarafı da oynar: çökme yok, replay aynı (yapay zekânın iki seti birlikte seçmesi PR2)', () => {
    let s = battle(kagit(uye('paladin', 'paladin'), { canavarTabani: { kimlik: 'solar' } }));
    const rng = seededRng(4);
    for (let g = 0; g < 200 && s.state.status === 'active' && s.state.round <= 2; g++) {
      const a = currentActorId(s.state);
      for (let i = 0; i < 12; i++) { const nx = dispatch(s, chooseCommand(s.state), rng); if (nx.error) break; s = nx; if (currentActorId(s.state) !== a || s.state.status !== 'active') break; }
      if (s.state.status === 'active' && currentActorId(s.state) === a) s = dispatch(s, { type: 'end_turn', actorId: a }, rng);
    }
    expect(s.state.round).toBeGreaterThan(1);
    expect(replay(s.events)).toEqual(s.state);
  }, 60_000);
  it('kayıt ve replay aynı durumu verir', () => {
    let s = battle(pit(uye('fighter')));
    for (let i = 0; i < 6; i++) s = dispatch(s, { type: 'end_turn', actorId: currentActorId(s.state) }, seededRng(i), GM_CONTEXT);
    expect(replay(s.events)).toEqual(s.state);
    const r = restoreSession(serializeSession(s));
    expect(r.ok && r.session.state).toEqual(s.state);
  });
});
