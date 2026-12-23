/**
 * Görev SANCTUARY-MENZIL (kural sürümü 174): geçersiz (menzil/erişim dışı) saldırı ya da büyü Sanctuary türü korumaya ulaşmadan, zar
 * atılmadan reddedilir; geçerli saldırıda koruma aynı. 173 ve altı eski sıra (önce koruma). Korumayı soran bütün komut yolları.
 */
import { describe, expect, it } from 'vitest';
import { execute } from './commands';
import { replay } from './reduce';
import { chooseCommand } from './ai';
import { GM, P1, mk, sword } from './fixtures';

import { SANCTUARY_MENZIL_VERSION } from './sanctuaryMenzilSurum';
import { caster, field } from './k19spells.test';
import { seededRng, type Rng } from '../rules/dice';
import { FRESH_ECONOMY } from './types';
import type { ActiveEffect, AttackOption, BattleEvent, BattleState, Combatant, Command } from './types';

const bad = { str: -10, dex: -10, con: -10, int: -10, wis: -10, cha: -10 };
const good = { str: 20, dex: 20, con: 20, int: 20, wis: 20, cha: 20 };
const rapier: AttackOption = { ...sword, label: 'Rapier', weaponId: 'rapier', attackBonus: 9, damage: '1d8+5', damageType: 'piercing' };
const bow: AttackOption = { ...sword, label: 'Shortbow', weaponId: 'shortbow', attackBonus: 7, damage: '1d6+3', damageType: 'piercing', ranged: true, range: [80, 320] };
const light: AttackOption = { ...sword, label: 'Dagger', weaponId: 'dagger', damage: '1d4' };
const claw = { name: 'Pençe', bonus: 5, damageDice: '1d6', damageType: 'slashing', repeat: 1, ranged: false, reachFt: 5, text: '' };
/** Sanctuary etkisi (Taçlı Dokunulmazlık'ta da aynı alan: `sanctuary.dc`). */
const ward = (on: string): ActiveEffect => ({ id: 'spells:sanctuary', name: 'Sanctuary', sourceId: on, sanctuary: { dc: 15 } }) as unknown as ActiveEffect;
const UZAK = { A: { col: 1, row: 3 }, F0: { col: 12, row: 3 } };
const YAKIN = { A: { col: 1, row: 3 }, F0: { col: 2, row: 3 } };
type Pos = Record<string, { col: number; row: number }>;

/** Saldıran A (parti) ya da F0 (düşman); öbürü korunuyor. */
function sahne(v: number, pos: Pos, kim: 'A' | 'F0', p: Partial<Combatant> = {}, ek: Combatant[] = []): BattleState {
  const korunan = kim === 'A' ? 'F0' : 'A';
  const a = caster({ hp: 40, maxHp: 40, saves: bad, spellNames: ['Fire Bolt', 'Hold Person', 'Magic Missile'], weaponOptions: [rapier, bow], ...(kim === 'A' ? p : {}) });
  const f = mk('F0', { side: 'enemies', hp: 60, maxHp: 60, saves: bad, attacks: [claw], creatureType: 'humanoid', ...(kim === 'F0' ? p : {}) });
  const s = field([a, f, ...ek], pos, v);
  const c = s.combatants[korunan] as Combatant;
  return { ...s, turnIndex: s.order.indexOf(kim), combatants: { ...s.combatants, [korunan]: { ...c, effects: [ward(korunan)] } } };
}
const sayac = (r: Rng) => { const f = (() => { f.n++; return r(); }) as Rng & { n: number }; f.n = 0; return f; };
const dene = (s: BattleState, cmd: Command, rng: Rng = seededRng(3)) => execute(s, cmd, (cmd as { actorId: string }).actorId === 'A' ? P1 : GM, rng);
const koruma = (evs: BattleEvent[]) => evs.filter((e) => e.type === 'sanctuary_save');

/** Korumayı soran komut yolları (`wards.ts` `targetsOf`): saldıran, komut, saldıranın kurulumu. */
const YOLLAR: Array<[string, 'A' | 'F0', Command, Partial<Combatant>]> = [
  ['attack', 'A', { type: 'attack', actorId: 'A', targetId: 'F0', option: rapier } as Command, {}],
  ['offhand_attack', 'A', { type: 'offhand_attack', actorId: 'A', targetId: 'F0' }, { offHandOption: light, economy: { ...FRESH_ECONOMY, action: true, lightAttack: true } } as Partial<Combatant>],
  ['bonus_strike', 'A', { type: 'bonus_strike', actorId: 'A', targetId: 'F0' }, { bonusStrike: { ...sword, label: 'Unarmed Strike' } } as Partial<Combatant>],
  ['monster_attack', 'F0', { type: 'monster_attack', actorId: 'F0', targetId: 'A', attackIndex: 0 }, {}],
  ['multiattack', 'F0', { type: 'multiattack', actorId: 'F0', targetId: 'A' }, { multiattack: true, attacks: [{ ...claw, repeat: 2 }] }],
  ['cast_spell (saldırı)', 'A', { type: 'cast_spell', actorId: 'A', spellName: 'Fire Bolt', targetId: 'F0' }, {}],
  ['cast_spell (kurtulma)', 'A', { type: 'cast_spell', actorId: 'A', spellName: 'Hold Person', targetId: 'F0', targetIds: ['F0'], slotLevel: 2 }, {}],
];

describe('SANCTUARY-MENZIL: geçersiz saldırı korumaya ulaşmaz', () => {
  it('sürüm sabiti', () => expect(SANCTUARY_MENZIL_VERSION).toBe(174));

  for (const [ad, kim, cmd, p] of YOLLAR) {
    it(`${ad}: yakında koruma sorulur (173 = 174)`, () => {
      for (const v of [173, 174]) {
        const s = sahne(v, YAKIN, kim, p);
        const r = dene(s, cmd);
        if (!r.ok) throw new Error(r.error);
        expect(koruma(r.events), `sürüm ${v}`).toMatchObject([{ success: false }]);
        expect(r.events.some((e) => e.type === 'attack_resolved')).toBe(false);
        expect(replay([{ type: 'battle_started', state: s }, ...r.events] as BattleEvent[])).toEqual(r.state);
      }
      const iyi = dene(sahne(174, YAKIN, kim, { ...p, saves: good }), cmd);
      if (!iyi.ok) throw new Error(iyi.error);
      expect(koruma(iyi.events)).toMatchObject([{ success: true }]);
    });
  }
  for (const [ad, kim, cmd, p] of YOLLAR.filter(([a]) => !a.startsWith('cast_spell'))) {
    it(`${ad}: menzil dışında 174 zar atmadan reddeder, 173 önce korumayı sorar`, () => {
      const zar = sayac(seededRng(3));
      const r = dene(sahne(174, UZAK, kim, p), cmd, zar);
      expect(r.ok).toBe(false);
      expect(zar.n).toBe(0);
      const korumasiz = sahne(174, UZAK, kim, p);
      const hedef = kim === 'A' ? 'F0' : 'A';
      const acik = dene({ ...korumasiz, combatants: { ...korumasiz.combatants, [hedef]: { ...(korumasiz.combatants[hedef] as Combatant), effects: [] } } }, cmd);
      expect(r).toEqual(acik); // korunmasız hedefle aynı ret nedeni
      const eski = dene(sahne(173, UZAK, kim, p), cmd);
      if (!eski.ok) throw new Error(eski.error);
      expect(koruma(eski.events)).toHaveLength(1);
      expect(eski.events.some((e) => e.type === 'action_used')).toBe(true); // tur boşa gidiyordu
    });
  }
  it('hedefli büyü: menzil dışında 174 reddeder ve slot harcamaz, 173 slotu boşa harcar', () => {
    const cmd: Command = { type: 'cast_spell', actorId: 'A', spellName: 'Hold Person', targetId: 'F0', targetIds: ['F0'], slotLevel: 2 };
    // Hold Person 60 ft; F0 65 ft uzakta.
    const pos = { A: { col: 0, row: 3 }, F0: { col: 13, row: 3 } };
    expect(dene(sahne(174, pos, 'A'), cmd).ok).toBe(false);
    const eski = dene(sahne(173, pos, 'A'), cmd);
    if (!eski.ok) throw new Error(eski.error);
    expect(eski.events.some((e) => e.type === 'slot_spent')).toBe(true);
  });
  it('korunan menzil dışındayken erişimdeki başkasına kaydırma yok: 174 reddeder, 173 yeni hedef seçtiriyordu', () => {
    const c = mk('F1', { side: 'enemies', hp: 30, maxHp: 30 });
    const pos = { ...UZAK, F1: { col: 2, row: 3 } };
    const cmd = { type: 'attack', actorId: 'A', targetId: 'F0', option: rapier } as Command;
    expect(dene(sahne(174, pos, 'A', {}, [c]), cmd).ok).toBe(false);
    const eski = dene(sahne(173, pos, 'A', {}, [c]), cmd);
    expect(eski.ok && eski.events.some((e) => e.type === 'attack_resolved' && e.targetId === 'F1')).toBe(true);
  });
  it('yapay zekâ: yürüyemeyen parti üyesi 55 ft uzaktaki korunana Rapier yerine Shortbow (174); 173 Rapier seçiyordu', () => {
    const p: Partial<Combatant> = { speed: 0, spellNames: [], spellSlots: [0, 0, 0, 0, 0, 0, 0, 0, 0] };
    expect(chooseCommand(sahne(174, UZAK, 'A', p))).toMatchObject({ type: 'attack', targetId: 'F0', option: { label: 'Shortbow' } });
    expect(chooseCommand(sahne(173, UZAK, 'A', p))).toMatchObject({ type: 'attack', targetId: 'F0', option: { label: 'Rapier' } });
  });
});
