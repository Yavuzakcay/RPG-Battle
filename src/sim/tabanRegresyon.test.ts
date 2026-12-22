/**
 * Görev MAHSER-YOL-A PR1 (kural sürümü 164) regresyonu: canavar tabanı olmayan savaşta 164 = 163.
 * 1. Dört senaryo (Çöl/Kale/Mağara/Orman): yapay zekâ iki tarafı da oynar, son durum imzası aynı. Tohum `$env:TABAN_TOHUM=2`.
 * 2. Bütün canavarlar tek tek: savaş başı kurulumu, her saldırısı, Multiattack'ı ve her yeteneği aynı zarlarla aynı olayları üretir
 *    (kimlik aramalarının tamamı: ekler, planlar, yetenekler, auralar, büyüler, efsanevi eylemler).
 * 3. Kâğıt bosslar (`data/kagit-dusmanlar.json`): kısa savaşın olay akışı aynı.
 */
import { afterEach, describe, expect, it } from 'vitest';
import registry from '../../data/kagit-dusmanlar.json';
import { createMapBattle, planParticipants } from '../app/setup';
import { currentActorId, type Command } from '../battle';
import { chooseCommand } from '../battle/ai';
import { legendaryOf } from '../battle/boss';
import { setDefaultRuleVersion } from '../battle/create';
import { abilitiesOf } from '../battle/monsterAbilities';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { TABAN_VERSION } from '../battle/tabanSurum';
import { katalogMonsters, monsters } from '../data';
import { seededRng } from '../rules/dice';
import type { CharacterSheet } from '../rules/stats';
import { dispatch, GM_CONTEXT, type Session } from '../ui/session';
import { partyAt } from './balance';
import { hash12, signature } from './mc3EskiYeni';

declare const process: { env: Record<string, string | undefined> };
const SEEDS = Number(process.env.TABAN_TOHUM ?? 1);
const ESKI = TABAN_VERSION - 1;
afterEach(() => setDefaultRuleVersion(CURRENT_RULES));
const ozet = (x: unknown): string => hash12(JSON.stringify(x, (k, v) => (k === 'kuralSurumu' ? undefined : v as unknown)));

describe('senaryolar 164 = 163', () => {
  for (const id of ['col', 'kale', 'magara', 'orman']) {
    it(`${id}: ${SEEDS} tohum`, () => {
      const eski = signature(id, SEEDS, ESKI);
      const yeni = signature(id, SEEDS, TABAN_VERSION);
      console.log(`TABAN_IMZA ${id} ${SEEDS} ${eski} ${yeni}`);
      expect(yeni).toBe(eski);
    }, 600_000);
  }
});

/** Canavarın kurulumu ve bütün eylemleri (her biri başlangıç durumundan, sabit zarla). */
const HEPSI = [...new Map([...monsters, ...katalogMonsters].map((m) => [m.id, m])).values()];
function canavarImzasi(id: string, ver: number): { imza: string; olay: number } {
  setDefaultRuleVersion(ver);
  const m = HEPSI.find((x) => x.id === id)!;
  const s0 = createMapBattle(planParticipants({ party: [{ id: 'k1', sheet: partyAt(20, 'standart')[0]! }], enemies: [{ monster: m, count: 1 }], mapId: 'col', variantId: 'gunduz' }),
    { mapId: 'col', variantId: 'gunduz' }, seededRng(1));
  const s1 = dispatch(s0, { type: 'start_battle' }, seededRng(1), GM_CONTEXT);
  const foe = Object.values(s1.state.combatants).find((c) => c.id !== 'pc1')!;
  const pc = Object.values(s1.state.combatants).find((c) => c.id === 'pc1')!;
  // Yalnız dost olabilen katalog yaratığı düşman kurulumunda yer almaz: kurulan durum karşılaştırılır.
  if (!foe?.pos) return { imza: ozet(s1.state), olay: 1 };
  const at = foe.pos;
  const yerde = (d: number): Session => ({ ...s1, state: { ...s1.state, turnIndex: Math.max(0, s1.state.order.indexOf(foe.id)),
    combatants: { ...s1.state.combatants, [pc.id]: { ...pc, pos: { col: at.col > d ? at.col - d : at.col + d, row: at.row }, hp: 900, maxHp: 900 } } } });
  const s = yerde(1);
  const cmds: Command[] = [
    ...foe.attacks.map((_, i) => ({ type: 'monster_attack', actorId: foe.id, targetId: pc.id, attackIndex: i }) as Command),
    { type: 'multiattack', actorId: foe.id, targetId: pc.id },
    ...abilitiesOf(s.state, foe).map((a) => ({ type: 'monster_ability', actorId: foe.id, abilityId: a.id, targetId: pc.id }) as Command),
  ];
  let olay = 0;
  // Bitişik ve 6 altıgen uzakta (alanlı ve menzilli eylemler).
  const parts = [s, yerde(6)].flatMap((at0) => cmds.map((c) => { const r = dispatch(at0, c, seededRng(7), GM_CONTEXT); const ev = r.events.slice(s.events.length); olay += ev.length; return [c.type, r.error ?? null, ev]; }));
  return { imza: ozet([s1.state, legendaryOf(s1.state, foe), parts]), olay };
}
describe('her canavarın kurulumu ve bütün eylemleri 164 = 163', () => {
  for (let k = 0; k < 4; k++) {
    it(`dilim ${k + 1}/4`, () => {
      const list = HEPSI.filter((_, i) => i % 4 === k);
      let olay = 0;
      const farkli = list.filter((m) => { const a = canavarImzasi(m.id, ESKI); const b = canavarImzasi(m.id, TABAN_VERSION); olay += b.olay; return a.imza !== b.imza; }).map((m) => m.id);
      console.log(`TABAN_CANAVAR ${list.length} canavar, ${olay} olay`);
      expect(farkli).toEqual([]);
      expect(olay).toBeGreaterThan(list.length);
    }, 600_000);
  }
});

describe('kâğıt boss kısa savaşı 164 = 163', () => {
  const kagitlar = Object.entries((registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar).filter(([, x]) => !x.sheet.bossProfili?.canavarTabani);
  const oyna = (sheet: CharacterSheet, ver: number): string => {
    setDefaultRuleVersion(ver);
    const opt = { mapId: 'col', variantId: 'gunduz' };
    let s = dispatch(createMapBattle(planParticipants({ party: partyAt(20, 'standart').map((x, i) => ({ id: `k${i + 1}`, sheet: x })), enemies: [], sheetEnemies: [{ id: 'b', sheet }], ...opt }), opt, seededRng(7)),
      { type: 'start_battle' }, seededRng(7), GM_CONTEXT);
    const rng = seededRng(7);
    for (let g = 0; g < 400 && s.state.status === 'active' && s.state.round <= 2; g++) {
      const a = currentActorId(s.state);
      for (let st = 0; st < 12; st++) { const nx = dispatch(s, chooseCommand(s.state), rng); if (nx.error) break; s = nx; if (currentActorId(s.state) !== a || s.state.status !== 'active') break; }
      if (s.state.status === 'active' && currentActorId(s.state) === a) { const nx = dispatch(s, { type: 'end_turn', actorId: a }, rng); if (nx.error) break; s = nx; }
    }
    return ozet(s.events);
  };
  for (const [id, k] of kagitlar) it(id, () => expect(oyna(k.sheet, TABAN_VERSION)).toBe(oyna(k.sheet, ESKI)), 600_000);
});
