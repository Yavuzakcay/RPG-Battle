/** Görev YOLDAS-DUDUK : her düdüğün bütün yaratıkları çağrılır ve yapay zekâyla bir tur oynar. Yalnız v2 haritalar. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { dudukYaratiklari } from '../app/duduk';
import { applyBattleResult } from '../app/partyStatus';
import { createMapBattle, planParticipants, type BattlePlan } from '../app/setup';
import { getMonster } from '../data';
import { setVarsayilanIzgara } from '../map/maps';
import type { SavedCharacter } from '../rules/builder';
import { DUDUK_IDS, dudukDurumYaz, dudukVer, type YoldasIzni } from '../rules/duduk';
import { distance, type Offset } from '../rules/hex';
import { demoCharacters } from '../screens/fixtures';
import { partyAt, seeded } from '../sim/balance';
import { contextFor, GM_CONTEXT } from '../ui/session';
import { chooseCommand } from './ai';
import { gap } from './body';
import { yerlesmeSorunu } from './movement';
import { cagriSigar, cagriYeriSorunu, savastakiYoldas } from './duduk';
import { currentActorId, execute, replay, type BattleEvent, type BattleState, type Combatant, type Command } from './index';
import { darGiren } from './yoldasYeri';

beforeEach(() => setVarsayilanIzgara(2));
afterEach(() => setVarsayilanIzgara(1));

const TABAN = demoCharacters()[0] as SavedCharacter;
const sahip = (seviye: number, dudukler: readonly string[], ek: Partial<SavedCharacter> = {}): SavedCharacter =>
  ({ ...TABAN, id: 'k0', sheet: dudukler.reduce((s, d) => dudukVer(s, d), { ...(partyAt(seviye, 'boss-hedef')[0]!), itemNames: [] as string[] }), ...ek });
type Ek = Partial<Pick<BattlePlan, 'mapId' | 'variantId' | 'yoldasIzinGerek' | 'yoldasSeviyesiz' | 'enemies'>>;
function basla(parti: SavedCharacter[], ek: Ek = {}): BattleState {
  const plan: BattlePlan = { party: parti, enemies: [{ monster: getMonster('ogre'), count: 1 }], mapId: 'orman-aciklik', variantId: 'gunduz', ...ek };
  const s = createMapBattle(planParticipants(plan), { mapId: plan.mapId, variantId: plan.variantId }, seeded(5)).state;
  const r = execute(s, { type: 'start_battle' }, GM_CONTEXT, seeded(7));
  if (!r.ok) throw new Error(r.error);
  return { ...r.state, turnIndex: r.state.order.indexOf('pc1') };
}
const yap = (s: BattleState, cmd: Command, rng = seeded(3), ctx = 'actorId' in cmd && typeof cmd.actorId === 'string' ? contextFor(s, cmd.actorId) : GM_CONTEXT) => execute(s, cmd, ctx, rng);
const tamam = (s: BattleState, cmd: Command, rng = seeded(3)): { state: BattleState; events: BattleEvent[] } => { const r = yap(s, cmd, rng); if (!r.ok) throw new Error(`${cmd.type}: ${r.error}`); return r; };
const cagri = (s: BattleState, duduk: string, canavar: string, targetHex?: Offset, ad?: string): Extract<Command, { type: 'call_companion' }> =>
  ({ type: 'call_companion', actorId: 'pc1', duduk, canavar, targetHex: targetHex ?? cagriSigar(s, s.combatants.pc1!, canavar)?.yerler[0] ?? s.combatants.pc1!.pos!, ...(ad ? { ad } : {}) });

/** Yapay zekâ `id`'nin bir turunu oynar; olayları döner. */
function yzTuru(s0: BattleState, id: string, rng = seeded(11)): { state: BattleState; events: BattleEvent[] } {
  let s: BattleState = { ...s0, turnIndex: s0.order.indexOf(id) };
  const events: BattleEvent[] = [];
  for (let k = 0; k < 30 && currentActorId(s) === id && s.status === 'active'; k++) {
    const r = yap(s, chooseCommand(s), rng);
    if (!r.ok) throw new Error(r.error);
    s = r.state; events.push(...r.events);
  }
  if (s.status === 'active' && currentActorId(s) === id) throw new Error(`${id} turunu bitirmedi`);
  return { state: s, events };
}

describe('bütün yaratıklar çağrılır ve yapay zekâyla bir tur oynar', () => {
  const hepsi = (tur: (d: string) => boolean) => DUDUK_IDS.filter(tur).flatMap((d) => dudukYaratiklari(d).map((m) => [d, m.id] as const));
  const dene = (l: ReadonlyArray<readonly [string, string]>, seviye: number) => {
    const s = basla([sahip(seviye, [...new Set(l.map(([d]) => d))])]);
    // Düşman uzakta ve dayanıklı: yaratık yürür, vurur ya da güç kullanır.
    for (const [d, id] of l) {
      const r = tamam(s, cagri(s, d, id)), y = savastakiYoldas(r.state, 'pc1')!;
      expect([y.monsterId, !!y.pos, y.side, y.ownerId, y.summon?.turn], id).toEqual([id, true, 'party', 'k0', 'after-owner']);
      expect(r.state.order[r.state.order.indexOf('pc1') + 1], id).toBe(y.id);
      const t = yzTuru(r.state, y.id);
      // Köz Pirana lavsız haritada yalnız bekler (lavı olan haritada `lav224.test.ts`).
      expect(id === 'swarm-of-cinder-piranhas' || t.events.some((e) => ['moved', 'jumped', 'attack_resolved', 'area_used', 'altitude_changed', 'action_used'].includes(e.type)), id).toBe(true);
    }
  };
  it('169 hayvan, füzyon ve binek', () => {
    const l = hepsi((d) => d === 'diamond-whistle');
    expect(l).toHaveLength(169);
    dene(l, 5);
  }, 120_000);
  it('60 ejderha', () => {
    const l = hepsi((d) => /^(sapphire|ruby|emerald|crystal|amethyst|chromatic|metallic)/.test(d));
    expect(l).toHaveLength(60);
    dene(l, 20);
  }, 120_000);
  it('dört özel yaratık', () => {
    const l = hepsi((d) => /^(whistle-of-hexonia|phoenix|bukrek|tarrasque)/.test(d));
    expect(l).toHaveLength(4);
    dene(l, 20);
  }, 120_000);
});
