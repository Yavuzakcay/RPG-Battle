/**
 * Görev GEM-IMZA-HAREKET (kural sürümü 130): taş ejderha hat imzaları (`data/gem-imza.json`, `gemImza.ts`). Her hat, her evre;
 * 129 ve altında yetenek yok (eski kayıt aynen).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mk } from './fixtures';
import { execute, startBattle } from './index';
import { setDefaultRuleVersion } from './create';
import { CURRENT_RULES } from './ruleVersion';
import { GEM_IMZA_VERSION } from './gemImzaSurum';
import { gemFxId, gemSpecOfId, GEM_IMZA_ID } from './gemImzaCore';
import { abilitiesOf } from './monsterAbilities';
import { a2Of } from './ridersA2';
import { syncAuras } from './auras';
import { damageEffects } from './damage-effects';
import type { Offset } from '../rules/hex';
import type { BattleEvent, BattleState, Combatant, Command } from './types';
import gemData from '../../data/gem-imza.json';

const V = GEM_IMZA_VERSION;
const H = (col: number, row = 3): Offset => ({ col, row });
const ground = () => Array.from({ length: 7 }, () => '.'.repeat(15));
const BITE = [{ name: 'Bite', bonus: 30, damageDice: '2d10+10', damageType: 'piercing', repeat: 1, ranged: false, reachFt: 10, text: 'Bite' }] as never;
const sword = { label: 'Longsword', attackBonus: 30, damage: '1d8+4', damageType: 'slashing', ranged: false, spell: false, tag: 'longsword' } as never;
const GM = { playerId: 'gm', isGm: true };
const P1 = { playerId: 'p1', isGm: false };

const DRAGON = (id: string, extra: Partial<Combatant> = {}) => mk('D', { side: 'enemies', monsterId: id, attacks: BITE, hp: 400, maxHp: 400, size: 'L', ...extra } as Partial<Combatant>);
const PC = (extra: Partial<Combatant> = {}) => mk('F', { ownerId: 'p1', weaponOptions: [sword], hp: 300, maxHp: 300, ...extra } as Partial<Combatant>);

function field(ver: number, dragon: Combatant, pc = PC(), order: string[] = ['D', 'F']): BattleState {
  const s = startBattle('g130', 'l-kavurucu-s-cak', [dragon, pc], () => 0.5, {
    kuralSurumu: ver, map: { id: 'col', variantId: 'gunduz', ruleToggles: { darkness: false, trap: false } },
  } as never).state;
  const combatants = { ...s.combatants, D: { ...(s.combatants.D as Combatant), pos: H(8) }, F: { ...(s.combatants.F as Combatant), pos: H(7) } };
  return syncAuras({ ...s, status: 'active', order, turnIndex: 0, combatants,
    map: { ...(s.map as NonNullable<BattleState['map']>), tiles: ground(), objects: [] } });
}
const of = (s: BattleState, id: string) => s.combatants[id] as Combatant;
const ok = (r: ReturnType<typeof execute>): { state: BattleState; events: BattleEvent[] } => { if (!r.ok) throw new Error(r.error); return r; };
const imza: Command = { type: 'monster_ability', actorId: 'D', abilityId: GEM_IMZA_ID };
const endD: Command = { type: 'end_turn', actorId: 'D' };
const atkF = { type: 'attack', actorId: 'F', targetId: 'D', option: sword } as Command;
const endF: Command = { type: 'end_turn', actorId: 'F' };
const hasFx = (s: BattleState, id: string, fx: string) => !!of(s, id).effects?.some((e) => e.id === fx);

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('GEM-IMZA-HAREKET (130): veri', () => {
  it('16 ejderha, evre büyüdükçe güçlenir (Kadim en güçlüsü)', () => {
    const c = (gemData as { canavarlar: Record<string, Record<string, unknown>> }).canavarlar;
    expect(Object.keys(c)).toHaveLength(16);
    const n = (ids: string[], k: string) => ids.map((id) => c[id]?.[k] as number);
    expect(n(['sigmlet', 'sigmyr', 'sigmadrake', 'sigmawyrm'], 'yansitma')).toEqual([0.25, 0.3, 0.4, 0.5]);
    expect(n(['deltlet', 'deltyr', 'deltadrake', 'deltawyrm'], 'yukselFt')).toEqual([10, 20, 40, 60]);
    expect(n(['gamlet', 'gammyr', 'gammadrake', 'gammawyrm'], 'kalkan')).toEqual([20, 50, 100, 200]);
    expect(n(['gamlet', 'gammyr', 'gammadrake', 'gammawyrm'], 'auraFt')).toEqual([10, 20, 40, 60]);
    expect(n(['omeglet', 'omegyr', 'omegadrake', 'omegawyrm'], 'tremorsenseFt')).toEqual([30, 60, 90, 120]);
    expect(['omeglet', 'omegyr', 'omegadrake', 'omegawyrm'].map((id) => c[id]?.kazi)).toEqual(['sig', 'sig', 'derin', 'sig']);
    expect(gemSpecOfId('alphawyrm')).toBeUndefined();
  });

  it('129 ve altında imza yeteneği yok, Omega nefesinde iyileşme engeli kalır', () => {
    const s = field(V - 1, DRAGON('gammawyrm'));
    expect(abilitiesOf(s, of(s, 'D')).some((a) => a.id === GEM_IMZA_ID)).toBe(false);
    expect(a2Of({ kuralSurumu: V - 1 }, 'omegawyrm', 'Necrotic Breath')?.effect?.noHeal).toBe(true);
    expect(a2Of({ kuralSurumu: V }, 'omegawyrm', 'Necrotic Breath')?.effect).toBeUndefined();
    expect(!!of(s, 'D').effects?.some((e) => e.id === gemFxId('aura', 'D'))).toBe(false);
  });
});

describe('Omega (kazma)', () => {
  it('Yavru/Genç sığ kazı: bonus eylem, bütün hasara direnç, sonraki kendi tur başında biter', () => {
    for (const id of ['omeglet', 'omegyr']) {
      const s0 = field(V, DRAGON(id));
      expect(of(s0, 'D').senses?.tremorsense).toBe(id === 'omeglet' ? 30 : 60);
      const r = ok(execute(s0, imza, GM, () => 0.5));
      expect(of(r.state, 'D').economy.bonus).toBe(true);
      expect(of(r.state, 'D').burrowed).toBeFalsy();
      const fx = of(r.state, 'D').effects?.find((e) => e.id === gemFxId('sig', 'D'));
      expect(fx?.resist).toContain('slashing');
      const e1 = ok(execute(r.state, endD, GM, () => 0.5));
      expect(hasFx(e1.state, 'D', gemFxId('sig', 'D'))).toBe(true);
      // Parti hedefleyebilir (sığ), hasar yarı.
      const hit = ok(execute(e1.state, atkF, P1, () => 0.5));
      const a = hit.events.find((e) => e.type === 'attack_resolved') as Extract<BattleEvent, { type: 'attack_resolved' }>;
      expect(a.hit).toBe(true);
      const e2 = ok(execute(hit.state, endF, P1, () => 0.5));
      expect(hasFx(e2.state, 'D', gemFxId('sig', 'D'))).toBe(false);
    }
  });

  it('Yetişkin derin kazı: K73c yer altı, partiden hedeflenemez', () => {
    const s0 = field(V, DRAGON('omegadrake'));
    expect(of(s0, 'D').burrowFt).toBe(40);
    expect(of(s0, 'D').senses?.tremorsense).toBe(90);
    const r = ok(execute(s0, imza, GM, () => 0.5));
    expect(of(r.state, 'D').burrowed).toBe(true);
    const e1 = ok(execute(r.state, endD, GM, () => 0.5));
    expect(execute(e1.state, atkF, P1, () => 0.5).ok).toBe(false);
    // Yetişkin turunu yüzeyde bitirince kendiliğinden kazmaz.
    expect(of(ok(execute(field(V, DRAGON('omegadrake')), endD, GM, () => 0.5)).state, 'D').burrowed).toBeFalsy();
  });

  it('Kadim (ölçüm kararı: sığ, yarı hasar): tur sonunda kendiliğinden yeniden kazar (bonus eylemsiz)', () => {
    const s0 = field(V, DRAGON('omegawyrm'));
    expect(of(s0, 'D').burrowFt ?? 0).toBe(0);
    expect(of(s0, 'D').senses?.tremorsense).toBe(120);
    const e = ok(execute(s0, endD, GM, () => 0.5));
    expect(hasFx(e.state, 'D', gemFxId('sig', 'D'))).toBe(true);
    expect(execute(e.state, atkF, P1, () => 0.5).ok).toBe(true);
  });

  it('kazılamayan zemin (taş) reddedilir', () => {
    const s0 = field(V, DRAGON('omegawyrm'));
    const tiles = s0.map?.tiles.map((r) => r.replace(/\./g, 'k')) as string[];
    const s = { ...s0, map: { ...(s0.map as NonNullable<BattleState['map']>), tiles } };
    expect(execute(s, imza, GM, () => 0.5).ok).toBe(false);
  });
});

describe('Sigma (görünmezlik)', () => {
  it('Invisible, saldırıyla bitmez; yarı canda biter ve bir daha girilmez', () => {
    const r = ok(execute(field(V, DRAGON('sigmawyrm')), imza, GM, () => 0.5));
    expect(of(r.state, 'D').conditions).toContain('Invisible');
    const atk = ok(execute(r.state, { type: 'monster_attack', actorId: 'D', targetId: 'F', attackIndex: 0 }, GM, () => 0.5));
    expect(of(atk.state, 'D').conditions).toContain('Invisible');
    // Yarı can: Game Master HP'yi 200'e indirir (400'ün yarısı).
    const low = { ...atk.state, combatants: { ...atk.state.combatants, D: { ...of(atk.state, 'D'), hp: 201 } } };
    const hit = ok(execute({ ...low, turnIndex: 1 }, atkF, P1, () => 0.5));
    expect(of(hit.state, 'D').hp).toBeLessThanOrEqual(200);
    expect(of(hit.state, 'D').conditions).not.toContain('Invisible');
  });

  it('yansıtma: yarı ve altındaki Sigma\'ya vuran net hasarın oranını (Yavru %25 … Kadim %50) aynı türde alır', () => {
    for (const [id, pct] of [['sigmlet', 0.25], ['sigmawyrm', 0.5]] as const) {
      const s0 = field(V, DRAGON(id, { hp: 150, maxHp: 400 }), PC(), ['F', 'D']);
      const hit = ok(execute(s0, atkF, P1, () => 0.5));
      const lost = 150 - of(hit.state, 'D').hp;
      expect(lost).toBeGreaterThan(0);
      const refl = hit.events.find((e) => e.type === 'map_effect' && (e as { rule?: string }).rule === 'gemImza');
      expect(refl).toBeDefined();
      expect(300 - of(hit.state, 'F').hp).toBe(Math.floor(lost * pct));
    }
    // Yarının üstündeyken yansıtma yok.
    const s1 = field(V, DRAGON('sigmawyrm', { hp: 400, maxHp: 400 }), PC(), ['F', 'D']);
    const h1 = ok(execute(s1, atkF, P1, () => 0.5));
    expect(of(h1.state, 'F').hp).toBe(300);
  });
});

describe('Delta (yüksel)', () => {
  it('bonus eylemle evre irtifasına (Yavru 10 … Kadim 60 ft); yakın dövüş erişilemez', () => {
    for (const [id, ft] of [['deltlet', 10], ['deltyr', 20], ['deltadrake', 40], ['deltawyrm', 60]] as const) {
      const r = ok(execute(field(V, DRAGON(id, { fly: 100 })), imza, GM, () => 0.5));
      expect(of(r.state, 'D').altitudeFt).toBe(ft);
      if (ft >= 20) {
        const e1 = ok(execute(r.state, endD, GM, () => 0.5));
        expect(execute(e1.state, atkF, P1, () => 0.5).ok).toBe(false);
      }
    }
  });
});

describe('Gamma (kalkan + iyileştirme engeli)', () => {
  it('kalkan hasarı emer (Yavru 20 … Kadim 200), kırılınca ya da sonraki kendi tur başında biter; Recharge', () => {
    for (const [id, cap] of [['gamlet', 20], ['gammyr', 50], ['gammadrake', 100], ['gammawyrm', 200]] as const) {
      const r = ok(execute(field(V, DRAGON(id)), imza, GM, () => 0.5));
      const fx = of(r.state, 'D').effects?.find((e) => e.id === gemFxId('kalkan', 'D'));
      expect(fx?.gemKalkan).toBe(cap);
      expect(of(r.state, 'D').abilityRecharge).toContain(GEM_IMZA_ID);
      const d = damageEffects(of(r.state, 'D'), 30, 'slashing', false, () => 0.5);
      expect(d.effects.find((e) => e.kind === 'gem_kalkan')).toMatchObject({ amount: Math.min(30, cap), left: cap - Math.min(30, cap) });
      expect(d.hpAfter).toBe(400 - Math.max(0, 30 - cap));
    }
    const r = ok(execute(field(V, DRAGON('gamlet')), imza, GM, () => 0.5));
    const e1 = ok(execute(r.state, endD, GM, () => 0.5));
    const hit = ok(execute(e1.state, atkF, P1, () => 0.5));
    const left = of(hit.state, 'D').effects?.find((e) => e.id === gemFxId('kalkan', 'D'))?.gemKalkan ?? 0;
    expect(of(hit.state, 'D').hp).toBe(400);
    expect(left).toBeLessThan(20);
    // Kırılınca biter.
    const broke = damageEffects(of(hit.state, 'D'), 50, 'slashing', false, () => 0.5);
    expect(broke.effects.find((e) => e.kind === 'gem_kalkan')).toMatchObject({ amount: left, left: 0 });
    const r2 = ok(execute(field(V, DRAGON('gammawyrm')), imza, GM, () => 0.5));
    const e2 = ok(execute(ok(execute(r2.state, endD, GM, () => 0.5)).state, endF, P1, () => 0.5));
    expect(hasFx(e2.state, 'D', gemFxId('kalkan', 'D'))).toBe(false);
  });

  it('aura içindeki yaratık HP kazanamaz (dışındaki kazanır); geçici HP serbest', () => {
    const near = field(V, DRAGON('gamlet'), PC({ hp: 100 }));
    expect(of(near, 'F').auraNoHeal).toBe(true);
    const farS = (() => {
      const s = field(V, DRAGON('gamlet'), PC({ hp: 100 }));
      return syncAuras({ ...s, combatants: { ...s.combatants, F: { ...of(s, 'F'), pos: H(1) } } });
    })();
    expect(of(farS, 'F').auraNoHeal).toBeFalsy();
    const kadim = field(V, DRAGON('gammawyrm'), PC({ hp: 100 }));
    const far2 = syncAuras({ ...kadim, combatants: { ...kadim.combatants, F: { ...of(kadim, 'F'), pos: H(1) } } });
    expect(of(far2, 'F').auraNoHeal).toBe(true);
    expect(of(near, 'D').auraNoHeal).toBeFalsy();
  });
});
