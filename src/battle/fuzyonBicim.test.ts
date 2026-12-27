/**
 * Görev ANLATI-BIRLESTIR (kural sürümü 123) ve FUZYON-56 eki 2 (kullanıcı kararı 2026-12-27): Wild Shape ve Polymorph füzyon havuzu.
 * 123+ bütün Beast füzyonlar havuzda (veriden kendiliğinden), Beast olmayan dört füzyon hiç; 122 ve altı yalnız SRD Beast'leri. Statlar
 * canavar kaydından aynen, amaç becerileri yalnız ilk altıda (data/fuzyon-bicim.json), düşman kaydı değişmez.
 */
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { combatantFromMonster, combatantFromSheet, startBattle } from './create';
import { GM, mk, P1 } from './fixtures';
import { blankCharacter, suggestedScores } from '../rules/builder';
import { fuzyonEk, fuzyonMonsters, getMonster, monsters } from '../data';
import { availableForms, eligibleForms, validKnownForms, wildShapeFeature } from './druid';
import { polymorphEvents, polymorphForm, polymorphForms } from './polymorph';
import { abilitiesOf } from './monsterAbilities';
import { applyEvents, replay } from './reduce';
import { crNumber } from '../data/monsterEnv';
import { bicimKaydi, FUZYON_BICIMLER, fusionForms, fusionPurpose, isFusionForm } from './fuzyonBicim';
import { ANLATI123_VERSION } from './anlati123Surum';
import { CURRENT_RULES } from './ruleVersion';
import type { CharacterSheet } from '../rules/stats';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const ALTI = ['lanternfin', 'tuskbear', 'hornback-ape', 'chameleape', 'hornfang', 'trunk-penguin'];
const drSheet = (level: number, patch: Partial<CharacterSheet> = {}): CharacterSheet => ({
  ...blankCharacter('d').sheet, name: 'Ayla', classId: 'druid', subclassId: 'circle-of-the-land', level, baseScores: suggestedScores('druid'), ...patch,
});
const druid = (level: number, patch: Partial<CharacterSheet> = {}) => combatantFromSheet(drSheet(level, patch), { id: 'A', ownerId: 'p1' });
const ids = (ms: Array<{ id: string }>) => ms.map((m) => m.id);
function arena(v: number, a: Combatant): BattleState {
  const t = mk('T', { side: 'enemies', hp: 40, maxHp: 40 });
  const s = startBattle('fz', 'd', [a, t], () => 0.5, { kuralSurumu: v, map: { id: 'col' } } as never).state;
  return { ...s, kuralSurumu: v, status: 'active', order: [a.id, t.id], turnIndex: 0,
    combatants: { ...s.combatants, [a.id]: { ...(s.combatants[a.id] as Combatant), pos: { col: 3, row: 3 } }, [t.id]: { ...(s.combatants[t.id] as Combatant), pos: { col: 12, row: 0 } } } };
}

describe('ANLATI-BIRLESTIR: füzyon biçim havuzu', () => {
  it('sürüm 123, güncel sürüm en az 123; amaç ve beceri eki yalnız ilk altıda, hepsi Beast', () => {
    expect(ANLATI123_VERSION).toBe(123);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(123);
    expect(FUZYON_BICIMLER.map((b) => b.id).sort()).toEqual([...ALTI].sort());
    for (const id of ALTI) expect(getMonster(id)?.creatureType).toBe('beast');
  });

  it('123+ havuzda bütün Beast füzyonlar (57 kayıt, 55 hayvan: Mercan Ejderi\'nin üç evresi bir), Beast olmayan dördü dışarıda; 122 ve altı boş; amaç yalnız altısında', () => {
    const beast = fuzyonMonsters().filter((m) => m.creatureType === 'beast');
    expect(beast).toHaveLength(57);
    expect(ids(fusionForms()).sort()).toEqual(ids(beast).sort());
    expect(fusionForms(122)).toEqual([]);
    expect([...fuzyonEk]).toHaveLength(4);
    const all = new Set(ids(polymorphForms(mk('T', { level: 30 }), 123)));
    for (const id of fuzyonEk) expect([isFusionForm(id), all.has(id)], id).toEqual([false, false]);
    for (const m of beast) expect(!!fusionPurpose(m.id, 'tr'), m.id).toBe(ALTI.includes(m.id));
  });

  it('Wild Shape CR/uçuş kuralı aynı: her seviyede tam olarak CR sınırındakiler; uçanlar 8. seviyeden önce hiç; CR 2+ Druid\'e hiç', () => {
    for (const [lv, cr, ucar] of [[2, 1 / 4, false], [4, 1 / 2, false], [7, 1 / 2, false], [8, 1, true], [20, 1, true]] as Array<[number, number, boolean]>) {
      const al = (v?: number) => ids(eligibleForms(monsters, wildShapeFeature(druid(lv))!, lv, v)).filter(isFusionForm).sort();
      expect(al(), `${lv}. seviye`).toEqual(ids(fuzyonMonsters().filter((m) => crNumber(m.cr) <= cr && (ucar || !m.fly))).sort());
      expect(al(122)).toEqual([]);
    }
  });

  it('seçili füzyon biçimi 122\'de geçersiz, 123\'te geçerli', () => {
    const f = wildShapeFeature(druid(2))!;
    expect(validKnownForms(['lanternfin', 'wolf', 'hornfang'], f, 2, 123)).toEqual(['lanternfin', 'wolf']);
    expect(validKnownForms(['lanternfin'], f, 2, 122)).toEqual([]);
  });

  it('Polymorph: hedefin seviyesine kadar CR\'li füzyonlar; 122 yok', () => {
    const t = mk('T', { level: 5 });
    for (const lv of [1, 2, 5, 7]) {
      expect(ids(polymorphForms(mk('U', { level: lv }), 123)).filter(isFusionForm).sort(), `${lv}`).toEqual(ids(fuzyonMonsters().filter((m) => crNumber(m.cr) <= lv)).sort());
    }
    expect(ids(polymorphForms(t, 122)).filter(isFusionForm)).toEqual([]);
  });

  it('havuz kopyası: statlar aynı, yalnız amaç becerileri; düşman kaydı değişmez', () => {
    for (const id of ALTI) {
      const m = getMonster(id)!;
      const k = bicimKaydi(m, 123);
      expect({ ...k, skills: undefined }).toEqual({ ...m, skills: undefined });
      expect(k.skills).toEqual({ ...(m.skills ?? {}), ...FUZYON_BICIMLER.find((b) => b.id === id)!.beceri });
      expect(bicimKaydi(m, 122)).toBe(m);
    }
    expect(getMonster('chameleape')?.skills).toBeUndefined();
    expect(bicimKaydi(getMonster('wolf')!, 123)).toBe(getMonster('wolf'));
  });

  it('savaşta Wild Shape: Bukalemun Maymun biçiminde Stealth +5 (amaç), Invisible yok; 122\'de biçim reddedilir', () => {
    const a = druid(2, { wildShapeForms: ['chameleape'] });
    const r = execute(arena(123, a), { type: 'wild_shape', actorId: 'A', form: 'chameleape' } as Command, P1, () => 0.5);
    if (!r.ok) throw new Error(r.error);
    const ev = r.events.find((e): e is Extract<BattleEvent, { type: 'shape_changed' }> => e.type === 'shape_changed')!;
    expect(ev.stats?.skills?.stealth ?? 0).toBeGreaterThanOrEqual(5);
    expect(r.state.combatants.A?.conditions).not.toContain('Invisible');
    const old = execute(arena(122, druid(2)), { type: 'wild_shape', actorId: 'A', form: 'chameleape' } as Command, P1, () => 0.5);
    expect(old.ok).toBe(false);
  });

  it('füzyon yalnız seçilince: seçimsiz druid (sim, yapay zekâ) ve kendiliğinden Polymorph SRD Beast\'lerinden; açık seçimle füzyon', () => {
    for (const lv of [2, 8, 20]) {
      expect(ids(availableForms(monsters, druid(lv), 123))).toEqual(ids(availableForms(monsters, druid(lv), 122)));
      expect(ids(availableForms(monsters, druid(lv), 123)).some(isFusionForm)).toBe(false);
    }
    expect(ids(availableForms(monsters, druid(8, { wildShapeForms: ['hornfang', 'wolf'] }), 123)).sort()).toEqual(['hornfang', 'wolf']);
    const caster = mk('C'); const ally = mk('T', { level: 5 });
    expect(polymorphForm(caster, ally, undefined, 123)?.id).toBe(polymorphForm(caster, ally, undefined, 122)?.id);
    expect(polymorphForm(caster, ally, 'hornback-ape', 123)?.id).toBe('hornback-ape');
    expect(polymorphForm(caster, ally, 'hornback-ape', 122)?.id).not.toBe('hornback-ape');
  });

  it('57 füzyonun her biri: uygun seviyede seçilir, biçime girilir, saldırıları (ek etkileriyle) çalışır, sorunsuz çıkılır', () => {
    /** Canavarın aynı isabette bıraktığı izler (sınıf eki Primal Strike hariç). */
    const iz = (evs: BattleEvent[]) => evs.flatMap((e) => (e.type === 'attack_resolved' ? [`isabet ${e.hit}`, ...(e.extra ?? []).filter((x) => x.label !== 'Primal Strike').map((x) => `${x.label} ${x.raw}`)]
      : e.type === 'condition_changed' ? [`durum ${e.condition}`] : e.type === 'grappled' ? ['yakaladı'] : e.type === 'effect_added' ? [`etki ${Object.keys(e.effect).filter((k) => !['id', 'name', 'sourceId', 'until'].includes(k)).join()}`] : []));
    const HIGH = () => 0.9;
    const yanyana = (s: BattleState): BattleState => ({ ...s, map: { ...s.map!, tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) },
      combatants: { ...s.combatants, T: { ...(s.combatants.T as Combatant), hp: 300, maxHp: 300, ac: 5, level: 20, pos: { col: 4, row: 3 } } } });
    const eksik: string[] = [];
    let wild = 0;
    for (const m of fuzyonMonsters()) {
      const cr = crNumber(m.cr);
      const lv = m.fly ? 8 : cr <= 1 / 4 ? 2 : cr <= 1 / 2 ? 4 : 8;
      let s = yanyana(arena(CURRENT_RULES, druid(cr <= 1 ? lv : Math.max(9, cr), { wildShapeForms: [m.id] })));
      const once = s.combatants.A as Combatant;
      if (cr <= 1) {
        // Wild Shape: seçilebilir en düşük seviyede; bir alt basamakta seçilemez.
        wild += 1;
        expect(ids(availableForms(monsters, once, CURRENT_RULES)), m.id).toEqual([m.id]);
        const alt = lv === 8 ? 7 : lv === 4 ? 3 : 1;
        if (alt > 1) expect(validKnownForms([m.id], wildShapeFeature(druid(alt))!, alt), m.id).toEqual([]);
        const r = execute(s, { type: 'wild_shape', actorId: 'A', form: m.id } as Command, P1, () => 0.5);
        if (!r.ok) throw new Error(`${m.id}: ${r.error}`);
        s = r.state;
      } else {
        // CR 2+: Wild Shape'e hiç; Polymorph'la (hedefin seviyesi CR'ye yetince).
        expect(validKnownForms([m.id], wildShapeFeature(druid(20))!, 20), m.id).toEqual([]);
        const p: BattleState = { ...s, combatants: { ...s.combatants, A: { ...once, effects: [...(once.effects ?? []), { id: 'spells:polymorph', name: 'Polymorph', sourceId: 'T', until: 99, polymorph: true }] as Combatant['effects'] } } };
        s = applyEvents(p, polymorphEvents(p, p.combatants.T as Combatant, p.combatants.A as Combatant, m.id));
      }
      const b = s.combatants.A as Combatant;
      expect([b.shape?.form, b.ac, b.speed, b.fly, b.size], m.id).toEqual([m.id, m.ac, m.speed, m.fly ?? 0, m.size]);
      const dusman = { ...combatantFromMonster(m, { id: 'A' }), side: 'enemies' as const, pos: { col: 3, row: 3 } };
      for (const [i, a] of m.attacks.entries()) {
        // Kurtulmalı alan saldırısı (Mercan Ejderi Water Jet) silah seçeneği değil, canavar saldırısı olarak gelir.
        if (a.save) {
          const j = b.attacks.findIndex((x) => x.name === a.name), t0 = s.combatants.T as Combatant;
          const r = execute(s, { type: 'monster_attack', actorId: 'A', targetId: 'T', attackIndex: j, targetHex: t0.pos! } as Command, P1, () => 0.1);
          if (!r.ok) throw new Error(`${m.id} ${a.name}: ${r.error}`);
          expect(r.state.combatants.T!.hp, `${m.id}: ${a.name}`).toBeLessThan(t0.hp);
          continue;
        }
        const option = b.weaponOptions.find((x) => x.beast?.attack === a.name);
        expect(option, `${m.id}: ${a.name}`).toBeTruthy();
        const r = execute(s, { type: 'attack', actorId: 'A', targetId: 'T', option } as Command, P1, HIGH);
        if (!r.ok) throw new Error(`${m.id} ${a.name}: ${r.error}`);
        const s2 = { ...s, combatants: { ...s.combatants, A: dusman, T: { ...(s.combatants.T as Combatant), side: 'party' as const } } };
        const c = execute(s2, { type: 'monster_attack', actorId: 'A', targetId: 'T', attackIndex: i } as Command, GM, HIGH);
        if (!c.ok) throw new Error(`${m.id} ${a.name}: ${c.error}`);
        expect(iz(r.events), `${m.id}: ${a.name}`).toContain('isabet true');
        if (JSON.stringify(iz(r.events)) !== JSON.stringify(iz(c.events))) eksik.push(`${m.id}: ${a.name}`);
      }
      const son = cr <= 1 ? execute({ ...s, combatants: { ...s.combatants, A: { ...b, economy: { ...b.economy, bonus: false } } } }, { type: 'wild_shape', actorId: 'A' } as Command, P1, () => 0.5)
        : execute({ ...s, combatants: { ...s.combatants, A: { ...b, tempHp: 0 } } }, { type: 'end_turn', actorId: 'A' } as Command, P1, () => 0.5);
      if (!son.ok) throw new Error(`${m.id} çıkış: ${son.error}`);
      const d = son.state.combatants.A as Combatant;
      expect([d.shape, d.ac, d.speed, d.fly, d.size, d.modifiers, d.weaponOptions, d.traits], m.id).toEqual([undefined, once.ac, once.speed, once.fly, once.size, once.modifiers, once.weaponOptions, once.traits]);
    }
    expect(wild).toBe(41);
    // Bilinen eksik (motor değişmedi, DECISIONS.md FUZYON-56): yapışma yalnız canavar saldırısı yolunda, oyuncu biçiminde yok.
    expect(eksik).toEqual(['giant-mosquito: Proboscis']);
  });

  it('Tavuskuğu biçiminde Gösterişli Kuyruk kullanılır; biçimden çıkınca kalkar; replay aynı', () => {
    const s0 = arena(CURRENT_RULES, druid(8, { wildShapeForms: ['peaswan'] }));
    const yakin = { ...s0, combatants: { ...s0.combatants, T: { ...(s0.combatants.T as Combatant), pos: { col: 6, row: 3 } } } };
    const run = (s: BattleState, c: Command, x = 0.01) => { const r = execute(s, c, P1, () => x); if (!r.ok) throw new Error(r.error); return r; };
    const w = run(yakin, { type: 'wild_shape', actorId: 'A', form: 'peaswan' } as Command);
    expect(abilitiesOf(w.state, w.state.combatants.A as Combatant).map((a) => a.id)).toEqual(['dazzling-display']);
    const g = run(w.state, { type: 'monster_ability', actorId: 'A', abilityId: 'dazzling-display', targetId: 'T' } as Command);
    expect(g.state.combatants.T?.effects?.some((e) => e.grants?.includes('Charmed'))).toBe(true);
    const c = run({ ...g.state, combatants: { ...g.state.combatants, A: { ...(g.state.combatants.A as Combatant), economy: { ...(g.state.combatants.A as Combatant).economy, bonus: false } } } }, { type: 'wild_shape', actorId: 'A' } as Command);
    expect(abilitiesOf(c.state, c.state.combatants.A as Combatant)).toEqual([]);
    expect(replay([{ type: 'battle_started', state: yakin }, ...w.events, ...g.events])).toEqual(g.state);
  });

  it('havuza yeni giren füzyonun Multiattack\'ı biçimde de kartındaki gibi: her saldırı birer kez', () => {
    let s = arena(CURRENT_RULES, druid(8, { wildShapeForms: ['bearhound'] }));
    s = { ...s, combatants: { ...s.combatants, T: { ...(s.combatants.T as Combatant), hp: 300, maxHp: 300, pos: { col: 4, row: 3 } } } };
    const run = (c: Command) => execute(s, c, P1, () => 0.5);
    const al = (c: Command) => { const r = run(c); if (!r.ok) throw new Error(r.error); s = r.state; };
    const vur = (ad: string) => ({ type: 'attack', actorId: 'A', targetId: 'T', option: s.combatants.A!.weaponOptions.find((x) => x.beast?.attack === ad) }) as Command;
    al({ type: 'wild_shape', actorId: 'A', form: 'bearhound' } as Command);
    al(vur('Rend'));
    expect(run(vur('Rend')).ok).toBe(false);
    al(vur('Bite'));
  });
});
