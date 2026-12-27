/**
 * Görev FUZYON-56: Tavuskuğu'nun "Gösterişli Kuyruk"u (Dazzling Display; `data/canavar-yetenekleri.json`, üretici
 * `scripts/fuzyon-canavarlar.ts`). Kalıp Korsan Kaptan'ın Büyüleme'si ve Göl Atı'nın Cezbetme'si: yeni mekanik yok.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createMapBattle, planParticipants, type BattlePlan } from '../app/setup';
import { getMonster } from '../data';
import { setVarsayilanIzgara } from '../map/maps';
import type { SavedCharacter } from '../rules/builder';
import { dudukVer } from '../rules/duduk';
import type { Rng } from '../rules/dice';
import { demoCharacters } from '../screens/fixtures';
import { partyAt, seeded } from '../sim/balance';
import { contextFor, GM_CONTEXT } from '../ui/session';
import tr from '../../data/aciklamalar-tr-canavar.json';
import en from '../../data/aciklamalar-en-canavar.json';
import { chooseCommand } from './ai';
import { combatantFromMonster, startBattle } from './create';
import { cagriSigar, savastakiYoldas } from './duduk';
import { GM, mk, P1 } from './fixtures';
import { currentActorId, execute, replay, type BattleEvent, type BattleState, type Combatant, type Command } from './index';
import { abilitiesOf, abilityReady } from './monsterAbilities';

const AZ: Rng = () => 0.01, COK: Rng = () => 0.97;
const KUYRUK = { type: 'monster_ability', actorId: 'P', abilityId: 'dazzling-display', targetId: 'A' } as Command;
/** Tavuskuğu (3,3), kahraman `uzak` altıgen ötede. */
function arena(uzak: number): BattleState {
  const p = { ...combatantFromMonster(getMonster('peaswan'), { id: 'P' }), side: 'enemies' as const };
  const s = startBattle('gk', 'd', [p, mk('A', { ownerId: 'p1', hp: 60, maxHp: 60 })], () => 0.5, { map: { id: 'col' } } as never).state;
  return { ...s, status: 'active', order: ['P', 'A'], turnIndex: 0, map: { ...s.map!, tiles: Array.from({ length: 7 }, () => '.'.repeat(15)) },
    combatants: { P: { ...(s.combatants.P as Combatant), pos: { col: 3, row: 3 } }, A: { ...(s.combatants.A as Combatant), pos: { col: 3 + uzak, row: 3 } } } };
}
const yap = (s: BattleState, c: Command, rng: Rng = AZ, ctx = (c as { actorId?: string }).actorId === 'A' ? P1 : GM) => { const r = execute(s, c, ctx, rng); if (!r.ok) throw new Error(r.error); return r; };
const buyulu = (s: BattleState, id = 'A') => s.combatants[id]?.effects?.find((e) => e.grants?.includes('Charmed') && e.sourceId === 'P');

describe('FUZYON-56: Gösterişli Kuyruk', () => {
  it('eylem; 30 ft, WIS kurtarma DC 12; başarısızsa Charmed, başarırsa etki yok; replay aynı', () => {
    const s = arena(6), r = yap(s, KUYRUK);
    expect(r.events.find((e) => e.type === 'save_resolved')).toMatchObject({ targetId: 'A', ability: 'wis', dc: 12, success: false });
    expect(buyulu(r.state)).toMatchObject({ breakOnDamage: true });
    expect(r.state.combatants.P!.economy.action).toBe(true);
    expect(replay([{ type: 'battle_started', state: s }, ...r.events])).toEqual(r.state);
    expect(buyulu(yap(s, KUYRUK, COK).state)).toBeUndefined();
    expect(execute(arena(7), KUYRUK, GM, AZ).ok).toBe(false);
  });

  it('bir sonraki savaş turunun sonunda biter (kartta yazdığı gibi); hedef hasar alınca da biter', () => {
    const r = yap(arena(1), KUYRUK);
    const aTuru = yap(r.state, { type: 'end_turn', actorId: 'P' } as Command, COK);
    expect(buyulu(aTuru.state)).toBeTruthy();
    // 2. savaş turunun içinde sürer, 3. turun başında yok.
    let s = aTuru.state;
    for (const id of ['A', 'P', 'A']) {
      expect([s.round, !!buyulu(s)]).toEqual([s.round, true]);
      s = yap(s, { type: 'end_turn', actorId: id } as Command, COK).state;
    }
    expect([s.round, buyulu(s)]).toEqual([3, undefined]);
    const taze = { ...r.state, combatants: { ...r.state.combatants, P: { ...(r.state.combatants.P as Combatant), economy: { ...(r.state.combatants.P as Combatant).economy, action: false } } } };
    const v = yap(taze, { type: 'monster_attack', actorId: 'P', targetId: 'A', attackIndex: 0 } as Command, COK);
    expect(v.state.combatants.A!.hp).toBeLessThan(60);
    expect(buyulu(v.state)).toBeUndefined();
  });

  it('Recharge 5–6: kullanınca hazır değil; tur başında 5 ve 6 ile dolar, düşük zarla dolmaz', () => {
    const r = yap(arena(1), KUYRUK), a = abilitiesOf(r.state, r.state.combatants.P as Combatant)[0]!;
    expect(a).toMatchObject({ id: 'dazzling-display', cost: 'action', recharge: 5, rangeFt: 30, dc: 12, save: 'wis' });
    expect(abilityReady(r.state.combatants.P as Combatant, a)).toBe(false);
    const tur = (zar: Rng) => yap(yap(r.state, { type: 'end_turn', actorId: 'P' } as Command, zar).state, { type: 'end_turn', actorId: 'A' } as Command, zar).state.combatants.P as Combatant;
    expect(abilityReady(tur(() => 0.7), a)).toBe(true); // d6 = 5
    expect(abilityReady(tur(() => 0.6), a)).toBe(false); // d6 = 4
  });

  it('kartta süre, DC ve şarj yazar (TR ve EN)', () => {
    const k = 'peaswan/action:dazzling-display';
    const T = (tr as unknown as { canavar: Record<string, string> }).canavar[k]!, E = (en as unknown as { canavar: Record<string, string> }).canavar[k]!;
    for (const x of ['30 ft', 'DC 12', 'WIS', 'Charmed', 'bir sonraki savaş turunun sonuna dek', 'hasar alınca', 'Recharge 5–6']) expect(T).toContain(x);
    for (const x of ['30 feet', 'DC 12', 'Wisdom', 'Charmed', 'until the end of the next round', 'takes damage', 'Recharge 5–6']) expect(E).toContain(x);
  });

  it('yapay zekâ kullanır', () => {
    let n = 0;
    for (const uzak of [1, 3, 5]) {
      let s = arena(uzak);
      for (let i = 0; i < 12 && currentActorId(s) === 'P'; i++) {
        const c = chooseCommand(s);
        if (c.type === 'monster_ability' && c.abilityId === 'dazzling-display') n += 1;
        s = yap(s, c, COK).state;
      }
    }
    expect(n).toBeGreaterThan(0);
  });
});

describe('düdükle çağrılan Tavuskuğu', () => {
  beforeEach(() => setVarsayilanIzgara(2));
  afterEach(() => setVarsayilanIzgara(1));
  it('sahibinin oyuncusu gücü kullanır', () => {
    const taban = demoCharacters()[0] as SavedCharacter;
    const sahip: SavedCharacter = { ...taban, id: 'k0', sheet: dudukVer({ ...(partyAt(5, 'boss-hedef')[0]!), itemNames: [] as string[] }, 'diamond-whistle') };
    const plan: BattlePlan = { party: [sahip], enemies: [{ monster: getMonster('ogre'), count: 1 }], mapId: 'orman-aciklik', variantId: 'gunduz' };
    const b = execute(createMapBattle(planParticipants(plan), { mapId: plan.mapId, variantId: plan.variantId }, seeded(5)).state, { type: 'start_battle' }, GM_CONTEXT, seeded(7));
    if (!b.ok) throw new Error(b.error);
    const s0 = { ...b.state, turnIndex: b.state.order.indexOf('pc1') };
    const c = execute(s0, { type: 'call_companion', actorId: 'pc1', duduk: 'diamond-whistle', canavar: 'peaswan', targetHex: cagriSigar(s0, s0.combatants.pc1!, 'peaswan')!.yerler[0]! } as Command, contextFor(s0, 'pc1'), seeded(3));
    if (!c.ok) throw new Error(c.error);
    const y = savastakiYoldas(c.state, 'pc1')!, dusman = Object.values(c.state.combatants).find((x) => x.side === 'enemies')!;
    const s: BattleState = { ...c.state, turnIndex: c.state.order.indexOf(y.id), combatants: { ...c.state.combatants, [dusman.id]: { ...dusman, pos: { col: y.pos!.col + 2, row: y.pos!.row } } } };
    // Savaş menüsü listeyi motordan okur (`abilitiesOf`, MapBattle `mab-` satırları); komut oyuncunun bağlamıyla geçer.
    expect(abilitiesOf(s, s.combatants[y.id]!).map((a) => a.id)).toEqual(['dazzling-display']);
    const ctx = contextFor(s, y.id);
    expect(ctx.isGm).toBeFalsy();
    const r = execute(s, { type: 'monster_ability', actorId: y.id, abilityId: 'dazzling-display', targetId: dusman.id } as Command, ctx, AZ);
    if (!r.ok) throw new Error(r.error);
    expect(r.events.some((e: BattleEvent) => e.type === 'effect_added' && e.targetId === dusman.id && !!e.effect.grants?.includes('Charmed'))).toBe(true);
  });
});
