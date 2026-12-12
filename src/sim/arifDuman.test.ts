/**
 * Görev ARIF-BUILD: seçilen Arif Hitabet bölünmesinin duman testi (tests/fixtures/arif.json `secilen`; YOLDAS-KARAR: E,
 * partiye `katilisSeviyesi` 20'de katılır).
 * - kâğıt (11. ve 20. seviye) oluşturucu kurallarından sorunsuz geçer, Hatip Koleji ve Taktisyen paketten gelir;
 * - dört senaryoda (Çöl, Kale, Mağara, Orman), iki seviyede, Arif + üç yoldaş (boss-hedef partisi, Sela hariç) 2 tur
 *   çökmesiz oynar, Arif sırası gelince komut verir, replay aynı durumu üretir.
 * Alt sınıflar dış pakette (`icerik/ek-*.json`, depoda); paket yoksa atlanır.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fixture from '../../tests/fixtures/arif.json';
import { chooseCommand } from '../battle/ai';
import { combatantFromMonster, combatantFromSheet, currentActorId, replay } from '../battle';
import { classData, getMonster } from '../data';
import { applyStoredContent, loadLocalFolder } from '../content/store';
import { characterIssues } from '../rules/builder';
import { seededRng } from '../rules/dice';
import { classesOf } from '../rules/mcHook';
import { findSubclass } from '../rules/subclasses';
import type { CharacterSheet } from '../rules/stats';
import { dispatch, GM_CONTEXT, type Session } from '../ui/session';
import { createMapBattle } from '../app/setup';
import { SCENARIOS, enemiesAt, partyAt } from './balance';

interface Fx { secilen: string; katilisSeviyesi: number; adaylar: Record<string, { ad: string; levels: Record<string, CharacterSheet> }>; olusturucu: Record<string, { classSkills: string[] }> }
const FX = fixture as unknown as Fx;
const FILES = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const HAS = Object.keys(FILES).length === 12;
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };

function play(session: Session, seed: number, maxRounds: number): { s: Session; arifCmds: number } {
  const rng = seededRng(seed);
  let s = dispatch(session, { type: 'start_battle' }, rng, GM_CONTEXT);
  let arifCmds = 0;
  for (let guard = 0; guard < 1500 && s.state.status === 'active' && s.state.round <= maxRounds; guard++) {
    const actorId = currentActorId(s.state);
    for (let step = 0; step < 12; step++) {
      const cmd = chooseCommand(s.state);
      const next = dispatch(s, cmd, rng);
      if (next.error) break;
      if (actorId === 'pc4' && cmd.type !== 'end_turn') arifCmds++;
      s = next;
      if (currentActorId(s.state) !== actorId || s.state.status !== 'active') break;
    }
    if (s.state.status === 'active' && currentActorId(s.state) === actorId) {
      const next = dispatch(s, { type: 'end_turn', actorId }, rng);
      if (next.error) break;
      s = next;
    }
  }
  return { s, arifCmds };
}

describe.skipIf(!HAS)('ARIF-BUILD: seçilen bölünme', () => {
  const saved = [...classData.subclasses];
  beforeAll(async () => {
    classData.subclasses = saved.filter((s) => s.ev);
    const store = mem();
    await loadLocalFolder(store, FILES);
    applyStoredContent(store);
  });
  afterAll(() => { classData.subclasses = saved; });

  const aday = FX.adaylar[FX.secilen];
  it('fikstür: seçilen bölünme var, 11. ve 20. seviye kâğıdı', () => {
    expect(aday, FX.secilen).toBeDefined();
    expect(Object.keys(aday!.levels).sort()).toEqual(['11', '20']);
  });

  it('YOLDAS-KARAR: seçim E, 20. seviyede katılır (Rogue 17 Taktisyen / Bard 3 Hatip Koleji)', () => {
    expect(FX.secilen).toBe('E');
    expect(FX.katilisSeviyesi).toBe(20);
    const sheet = aday!.levels[String(FX.katilisSeviyesi)]!;
    expect(sheet.level).toBe(20);
    expect(classesOf(sheet).map((c) => [c.classId, c.level, c.subclassId])).toEqual([['rogue', 17, 'taktisyen'], ['bard', 3, 'hatip-koleji']]);
  });

  for (const lv of ['11', '20']) {
    it(`${lv}. seviye: kâğıt sorunsuz, alt sınıflar pakette`, () => {
      const sheet = aday!.levels[lv]!;
      expect(sheet.raceId).toBe('gnome');
      expect(sheet.lineageId).toBe('forest-gnome');
      for (const c of classesOf(sheet)) if (c.subclassId) expect(findSubclass(c.classId, c.subclassId), `${c.classId}/${c.subclassId}`).toBeDefined();
      const classSkills = FX.olusturucu[sheet.classId]!.classSkills as never;
      expect(characterIssues({ id: `arif-${lv}`, method: 'standard', classSkills, otherSkills: [], sheet }).map((i) => `[${i.step}] ${i.text}`)).toEqual([]);
    });

    for (const sc of ['col', 'kale', 'magara', 'orman']) {
      it(`${lv}. seviye ${sc}: 2 tur çökmesiz, Arif oynar, replay aynı`, () => {
        const level = Number(lv);
        const s = SCENARIOS.find((x) => x.id === sc)!;
        const yoldas = partyAt(level, 'boss-hedef').filter((x) => x.classId !== 'rogue').slice(0, 3);
        const party = [...yoldas, aday!.levels[lv]!].map((sheet, i) => combatantFromSheet(sheet, { id: `pc${i + 1}`, ownerId: `p${i + 1}` }));
        const foes = Object.entries(enemiesAt(s, level)).flatMap(([id, n]) => Array.from({ length: n }, (_, i) => combatantFromMonster(getMonster(id), { id: `${id}-${i + 1}` })));
        const session = createMapBattle([...party, ...foes], { ...s.map!, mirrored: false }, seededRng(3));
        const { s: end, arifCmds } = play(session, 3, 2);
        expect(end.state.round).toBeGreaterThan(0);
        expect(arifCmds, 'Arif komut verdi').toBeGreaterThan(0);
        expect(JSON.stringify(replay(end.events))).toBe(JSON.stringify(end.state));
      }, 600_000);
    }
  }
});
