/**
 * Görev ANLATI-BIRLESTIR (kural sürümü 123; kullanıcı kararı 2026-12-05): Wild Shape ve Polymorph füzyon havuzu. Altı füzyon
 * (data/fuzyon-bicim.json) 123+ havuzda, diğer 20'si hiç; 122 ve altı yalnız SRD Beast'leri. Statlar canavar kaydından aynen,
 * havuz kopyasına yalnız amaç becerileri eklenir, düşman kaydı değişmez.
 */
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { combatantFromSheet, startBattle } from './create';
import { mk, P1 } from './fixtures';
import { blankCharacter, suggestedScores } from '../rules/builder';
import { fuzyonMonsters, getMonster, monsters } from '../data';
import { availableForms, eligibleForms, validKnownForms, wildShapeFeature } from './druid';
import { polymorphForm, polymorphForms } from './polymorph';
import { bicimKaydi, FUZYON_BICIMLER, fusionForms, isFusionForm } from './fuzyonBicim';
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
  it('sürüm 123, güncel sürüm en az 123; veride tam altı füzyon, hepsi Beast', () => {
    expect(ANLATI123_VERSION).toBe(123);
    expect(CURRENT_RULES).toBeGreaterThanOrEqual(123);
    expect(FUZYON_BICIMLER.map((b) => b.id).sort()).toEqual([...ALTI].sort());
    for (const id of ALTI) expect(getMonster(id)?.creatureType).toBe('beast');
  });

  it('123+ havuzda yalnız altısı; 122 ve altı boş', () => {
    expect(ids(fusionForms()).sort()).toEqual([...ALTI].sort());
    expect(fusionForms(122)).toEqual([]);
    const outside = fuzyonMonsters().filter((m) => !ALTI.includes(m.id));
    expect(outside).toHaveLength(40); // 20 + FUZYON-50'nin 20'si (Wild Shape listesi değişmedi)
    const f = wildShapeFeature(druid(20))!;
    const all = ids(eligibleForms(monsters, f, 20));
    for (const m of outside) expect(all).not.toContain(m.id);
  });

  it('Wild Shape CR/uçuş kuralı aynı: 2. seviye CR 1/4 (lanternfin, chameleape); 8. seviye CR 1 (hornfang da); CR 2+ füzyon Druid\'e hiç', () => {
    const lv = (n: number) => ids(eligibleForms(monsters, wildShapeFeature(druid(n))!, n)).filter(isFusionForm).sort();
    expect(lv(2)).toEqual(['chameleape', 'lanternfin']);
    expect(lv(8)).toEqual(['chameleape', 'hornfang', 'lanternfin']);
    expect(lv(20)).toEqual(['chameleape', 'hornfang', 'lanternfin']);
    expect(ids(eligibleForms(monsters, wildShapeFeature(druid(8))!, 8, 122)).filter(isFusionForm)).toEqual([]);
  });

  it('seçili füzyon biçimi 122\'de geçersiz, 123\'te geçerli', () => {
    const f = wildShapeFeature(druid(2))!;
    expect(validKnownForms(['lanternfin', 'wolf', 'hornfang'], f, 2, 123)).toEqual(['lanternfin', 'wolf']);
    expect(validKnownForms(['lanternfin'], f, 2, 122)).toEqual([]);
  });

  it('Polymorph: CR sınırıyla altısı (5. seviye hedefe hornback-ape dahil); 122 yok', () => {
    const t = mk('T', { level: 5 });
    expect(ids(polymorphForms(t, 123)).filter(isFusionForm).sort()).toEqual([...ALTI].sort());
    expect(ids(polymorphForms(mk('U', { level: 2 }), 123)).filter(isFusionForm).sort()).toEqual(['chameleape', 'hornfang', 'lanternfin', 'trunk-penguin']);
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
});
