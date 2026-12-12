/**
 * Görev HARDAL-BUILD: önerilen build fikstürü (`tests/fixtures/hardal.json`) oluşturucu kurallarına uyar ve savaşta çökmez.
 * Demirci Manastırı ve Kutsal Hiddet Yolu dış pakette (`icerik/ek-cleric.json`, `ek-barbarian.json`); test yalnız bu iki
 * dosyayı yükler. Duman: `boss-hedef` partisinde Fighter'ın yerine Hardal, Kale, 20. seviye, iki tohum, iki taraf yapay zekâ.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { combatantFromSheet, execute, type BattleState, type Combatant, type Command } from '../battle';
import { currentActorId } from '../battle/common';
import { chooseCommand } from '../battle/ai';
import { contextFor } from '../ui/session';
import { createMapBattle } from '../app/setup';
import { combatantFromMonster } from '../battle';
import { classData, getMonster } from '../data';
import { loadLocalFolder } from '../content/store';
import { setExternalSubclasses } from '../rules/subclasses';
import { characterIssues, type SavedCharacter } from '../rules/builder';
import { classesOf } from '../rules/multiclass';
import { mcImpl } from '../rules/mcHook';
import { advancementProblems, sheetAdvancementSlots } from '../rules/advancement';
import { finalScores } from '../rules/stats';
import { SCENARIOS, enemiesAt, partyAt, roundLimit, seeded } from './balance';
import fixture from '../../tests/fixtures/hardal.json';

const FILES = import.meta.glob(['../../icerik/ek-cleric.json', '../../icerik/ek-barbarian.json'], { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };
const FIX = fixture as unknown as { katilisSeviyesi: number; karakter: SavedCharacter; yol: Array<{ seviye: number; katilis?: boolean; karakter: SavedCharacter }> };

// Test kurulumu SRD alt sınıf fikstürünü ekler; paketler aynı kimlikleri taşıdığından (as2.test.ts gibi) yüklemede çıkarılır.
const saved = [...classData.subclasses];
beforeAll(async () => {
  classData.subclasses = saved.filter((s) => s.ev);
  const r = await loadLocalFolder(mem(), FILES);
  expect(r.filter((x) => !x.ok)).toEqual([]);
});
afterAll(async () => { classData.subclasses = saved; await loadLocalFolder(mem(), {}); setExternalSubclasses([]); });

describe('Görev HARDAL-BUILD: önerilen build fikstürü', () => {
  const all = [{ seviye: 20, karakter: FIX.karakter }, ...FIX.yol];

  it('oluşturucu kuralları: sorun yok, çoklu sınıf ön koşulları, yuvalar dolu, alt sınıflar paketten', () => {
    for (const { seviye, karakter } of all) {
      const s = karakter.sheet;
      expect(s.level, `${seviye}`).toBe(seviye);
      expect(characterIssues(karakter), `${seviye}`).toEqual([]);
      if (classesOf(s).length > 1) {
        const scores = finalScores({ ...s, advancements: [] });
        expect(mcImpl().problems(s, scores), `${seviye}`).toEqual([]);
        expect(advancementProblems(s, { scores, ...mcImpl().casterCtx(s) }), `${seviye}`).toEqual([]);
      }
      for (const slot of sheetAdvancementSlots(s)) {
        expect((s.advancements ?? []).some((a) => a.level === slot.level && (a.classId ?? s.classId) === slot.classId), `${seviye}: ${slot.classId} ${slot.level}`).toBe(true);
      }
      const c = combatantFromSheet(s, { id: 'h', ownerId: 'p' });
      expect(c.level).toBe(seviye);
      const keys = (c.paket?.ozellikler ?? []).map((f) => f.key);
      if (classesOf(s).some((e) => e.subclassId === 'demirci-alani')) expect(keys.some((k) => k.startsWith('demirci-alani/'))).toBe(true);
      if (classesOf(s).some((e) => e.subclassId === 'vahset-yolu')) expect(keys.some((k) => k.startsWith('vahset-yolu/'))).toBe(true);
    }
  });

  it('YOLDAS-KARAR: 10. seviyede Cleric 8 / Barbarian 2 katılır, sonraki seviyeler yalnız Barbarian', () => {
    expect(FIX.katilisSeviyesi).toBe(10);
    const k = FIX.yol.find((y) => y.katilis)!;
    expect(k.seviye).toBe(10);
    const kat = classesOf(k.karakter.sheet).map((e) => ({ classId: e.classId, level: e.level, subclassId: e.subclassId }));
    expect(kat).toEqual([{ classId: 'cleric', level: 8, subclassId: 'demirci-alani' }, { classId: 'barbarian', level: 2, subclassId: undefined }]);
    const son = classesOf(FIX.karakter.sheet).map((e) => ({ classId: e.classId, level: e.level, subclassId: e.subclassId }));
    expect(son).toEqual([{ classId: 'cleric', level: 8, subclassId: 'demirci-alani' }, { classId: 'barbarian', level: 12, subclassId: 'vahset-yolu' }]);
    // Katılıştan sonra yalnız Barbarian: katılış kâğıdının seviye seçimleri ve büyüleri 20'de aynen durur.
    const adv20 = FIX.karakter.sheet.advancements ?? [];
    for (const a of k.karakter.sheet.advancements ?? []) expect(adv20).toContainEqual(a);
    expect(adv20.filter((a) => a.classId === 'cleric')).toEqual(k.karakter.sheet.advancements);
    expect(FIX.karakter.sheet.spellNames).toEqual(k.karakter.sheet.spellNames);
  });

  it('duman: Kale, 20. seviye, iki tohum, savaş çökmeden biter; Hardal Rage kullanır', () => {
    const s = SCENARIOS.find((x) => x.id === 'kale')!;
    let raged = 0;
    for (const seed of [1, 2]) {
      const rng = seeded(seed);
      const team = partyAt(20, 'boss-hedef');
      const party = [FIX.karakter.sheet, ...team.slice(1)].map((sh, i) => combatantFromSheet(sh, { id: `pc${i + 1}`, ownerId: `p${i + 1}` }));
      const foes: Combatant[] = Object.entries(enemiesAt(s, 20)).flatMap(([id, n]) => Array.from({ length: n }, (_, i) => combatantFromMonster(getMonster(id), { id: `${id}-${i + 1}` })));
      const start = execute(createMapBattle([...party, ...foes], { ...s.map!, mirrored: false }, rng).state, { type: 'start_battle' }, { playerId: 'gm', isGm: true }, rng);
      if (!start.ok) throw new Error(start.error);
      let state: BattleState = start.state;
      const apply = (cmd: Command): boolean => {
        const r = execute(state, cmd, contextFor(state, 'actorId' in cmd ? cmd.actorId : ''), rng);
        if (!r.ok) return false;
        if (r.events.some((e) => e.type === 'rage_started' && e.actorId === 'pc1')) raged++;
        state = r.state;
        return true;
      };
      for (let guard = 0; guard < 2000 && state.status === 'active' && state.round <= roundLimit(20); guard++) {
        const id = currentActorId(state);
        for (let step = 0; step < 12; step++) {
          const cmd = chooseCommand(state);
          if (cmd.type === 'end_turn' || !apply(cmd)) break;
          if (state.status !== 'active' || currentActorId(state) !== id) break;
        }
        if (state.status === 'active' && currentActorId(state) === id) apply({ type: 'end_turn', actorId: id });
      }
      expect(state.round).toBeGreaterThan(0);
    }
    expect(raged).toBeGreaterThan(0);
  }, 180_000);
});
