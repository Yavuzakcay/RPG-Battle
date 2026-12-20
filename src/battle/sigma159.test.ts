/**
 * Görev SIGMA-GORUNMEZ (kural sürümü 159): Sigma'nın Kristal Görünmezlik'i SRD 5.2.1 Invisible/Hide kurallarına göre.
 * 158 aynen (yeri gizli Sigma hedef seçilemez).
 */
import { describe, expect, it } from 'vitest';
import { mk } from './fixtures';
import { execute, startBattle } from './index';
import { gemFx131, gemSigmaGizli, GEM_IMZA_ID } from './gemImzaCore';
import { checkReach } from './range';
import { syncAuras } from './auras';
import { SIGMA_GORUNMEZ_VERSION } from './sigmaGorunmezSurum';
import { gemAyarAt, GEM3 } from './gemTam3Core';
import type { Offset } from '../rules/hex';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

const V = SIGMA_GORUNMEZ_VERSION;
const H = (col: number, row = 3): Offset => ({ col, row });
const ground = () => Array.from({ length: 7 }, () => '.'.repeat(15));
const BITE = [{ name: 'Bite', bonus: 30, damageDice: '2d10+10', damageType: 'piercing', repeat: 1, ranged: false, reachFt: 10, text: 'Bite' }] as never;
const sword = { label: 'Longsword', attackBonus: 30, damage: '1d8+4', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword' } as never;
const GM = { playerId: 'gm', isGm: true };
const P1 = { playerId: 'p1', isGm: false };
const DRAGON = (id: string, extra: Partial<Combatant> = {}) => mk('D', { side: 'enemies', monsterId: id, attacks: BITE, hp: 400, maxHp: 400, size: 'L', ...extra } as Partial<Combatant>);
const PC = () => mk('F', { ownerId: 'p1', weaponOptions: [sword], hp: 300, maxHp: 300 } as Partial<Combatant>);

function field(ver: number, dragon: Combatant): BattleState {
  const s = startBattle('s159', 'l-kavurucu-s-cak', [dragon, PC()], () => 0.5, {
    kuralSurumu: ver, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } },
  } as never).state;
  const combatants = { ...s.combatants, D: { ...(s.combatants.D as Combatant), pos: H(8) }, F: { ...(s.combatants.F as Combatant), pos: H(7) } };
  return syncAuras({ ...s, status: 'active', order: ['D', 'F'], turnIndex: 0, combatants,
    map: { ...(s.map as NonNullable<BattleState['map']>), tiles: ground(), objects: [] } });
}
const of = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const ok = (r: ReturnType<typeof execute>): { state: BattleState; events: BattleEvent[] } => { if (!r.ok) throw new Error(r.error); return r; };
const imza: Command = { type: 'monster_ability', actorId: 'D', abilityId: GEM_IMZA_ID };
const bite: Command = { type: 'monster_attack', actorId: 'D', targetId: 'F', attackIndex: 0 };
const endD: Command = { type: 'end_turn', actorId: 'D' };
const atkF = { type: 'attack', actorId: 'F', targetId: 'D', option: sword } as Command;
const resolved = (ev: BattleEvent[]) => ev.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>;

describe('SIGMA-GORUNMEZ (159): Invisible yeri gizlemez', () => {
  it('158: yeri açık değilken hedef seçilemez; 159: seçilir, saldırı dezavantajlı (Invisible)', () => {
    const r158 = ok(execute(field(V - 1, DRAGON('sigmadrake')), imza, GM, () => 0.5));
    const s158 = ok(execute(r158.state, endD, GM, () => 0.5)).state;
    expect(gemSigmaGizli(s158, of(s158, 'D'))).toBe(true);
    expect(execute(s158, atkF, P1, () => 0.5).ok).toBe(false);

    const r = ok(execute(field(V, DRAGON('sigmadrake')), imza, GM, () => 0.5));
    const s = ok(execute(r.state, endD, GM, () => 0.5)).state;
    expect(of(s, 'D').conditions).toContain('Invisible');
    expect(gemSigmaGizli(s, of(s, 'D'))).toBe(false);
    expect(resolved(ok(execute(s, atkF, P1, () => 0.5)).events).mode).toBe('disadvantage');
  });

  it('159: görünmez Sigma\'nın saldırısı avantajlı; "Yeri açık" işareti yok (158 var)', () => {
    const r = ok(execute(field(V, DRAGON('sigmawyrm')), imza, GM, () => 0.5));
    const a = ok(execute(r.state, bite, GM, () => 0.5));
    expect(resolved(a.events).mode).toBe('advantage');
    expect(of(a.state, 'D').effects?.some((e) => e.id === gemFx131('acik', 'D'))).toBe(false);
    const r158 = ok(execute(field(V - 1, DRAGON('sigmawyrm')), imza, GM, () => 0.5));
    const a158 = ok(execute(r158.state, bite, GM, () => 0.5));
    expect(of(a158.state, 'D').effects?.some((e) => e.id === gemFx131('acik', 'D'))).toBe(true);
  });

  it('159: gizlenmiş (Hide) Sigma\'ya yer tahminiyle dezavantajlı saldırılır; gizlenmiş başka yaratık aynen hedef alınamaz', () => {
    const reach = { kind: 'melee', reachFt: 5 } as const;
    const s = field(V, DRAGON('sigmadrake', { hidden: { dc: 30 } }));
    const t = checkReach(s, of(s, 'F'), of(s, 'D'), reach);
    expect(t.ok).toBe(true);
    expect(t.ok && t.sources.some((x) => x.effect === 'disadvantage' && x.reason.startsWith('Yer tahmini'))).toBe(true);
    const s158 = field(V - 1, DRAGON('sigmadrake', { hidden: { dc: 30 } }));
    expect(checkReach(s158, of(s158, 'F'), of(s158, 'D'), reach).ok).toBe(false);
    const o = field(V, DRAGON('omegadrake', { hidden: { dc: 30 } }));
    expect(checkReach(o, of(o, 'F'), of(o, 'D'), reach).ok).toBe(false);
  });

  it('`s159` denge katmanı yalnız 159+ (158 aynen)', () => {
    for (const id of Object.keys(GEM3.s159 ?? {}).filter((k) => !k.startsWith('_'))) {
      expect(gemAyarAt(id, V)).toMatchObject(GEM3.s159![id]!);
      expect(gemAyarAt(id, V - 1)).not.toEqual(gemAyarAt(id, V));
    }
  });
});
