/**
 * Görev GEM-TAM Faz 2 (kural sürümü 134): taş ejderha imza nefesinin kademesi. Nefesin değdiği herkese (kurtarmayı başarsa da)
 * hedefin kurtarma toplamına göre: ≥ 15 ek etki yok, 10–14 ×1, < 10 ×2 (süreler, zar sayısı ve itme/çekme ft'si iki kat).
 * Hasar kademeden bağımsız (DC'ye göre, başarıda yarı; `areaAttack.ts`). Ekler var olan veriden (`riderOf` durumları ve Prone,
 * katalog `ekler`: itme/çekme, konsantrasyon kırma, zar cezası, Stunned, hız 0) + imzanın kendi eki (`data/gem-tam2.json`
 * `nefes`: Deafened, iyileşme engeli, tepki kaybı). 0 HP'deki hedefe ek yok. Saf.
 */
import { a2Events, a2Of, type A2Spec } from './ridersA2';
import { riderOf } from './riders';
import { formMonsterId } from './shapeMonsterCore';
import { gemKademe, gemNefes } from './gemTam2Core';
import { ruleVersion } from './ruleVersion';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';
import type { Rng } from '../rules/dice';

type Sure = 'ownTurnEnd' | 'ownTurnStart' | 'sourceTurnStart' | 'grapple' | `rounds:${number}`;
const scaleSure = (sure: Sure, k: number): Sure =>
  k < 2 ? sure : sure.startsWith('rounds:') ? `rounds:${Number(sure.slice(7)) * k}` as Sure : sure === 'grapple' ? sure : `rounds:${k}` as Sure;
const scaleDice = (d: string, k: number): string => d.replace(/^(\d+)d/, (_m, n) => `${Number(n) * k}d`);

/** Bu saldırı 134+ imza nefesi mi (kademe yolu); değilse null. */
export function gemBreathTier(state: BattleState, actor: Combatant, attackName: string, total: number): 0 | 1 | 2 | null {
  return gemNefes(state, formMonsterId(actor), attackName) ? gemKademe(total) : null;
}

/** Kademenin ekleri (`k` 1 ya da 2; hedef hasardan sonraki canıyla). */
export function gemBreathEvents(state: BattleState, actor: Combatant, target: Combatant, attackName: string, k: 1 | 2, rng: Rng): BattleEvent[] {
  const mid = formMonsterId(actor);
  const sig = gemNefes(state, mid, attackName);
  if (!sig || target.hp <= 0) return [];
  const label = `${actor.name}: ${sig.ad}`;
  const base = a2Of(state, mid, attackName);
  const rider = riderOf(mid, attackName, ruleVersion(state));
  const conds = [...(rider?.conditions ?? []), ...(base?.conditions ?? []), ...(sig.durum ?? []).map((condition) => ({ condition, owner: 'target' as const, end: 'turnEnd' as const, rounds: 1 }))]
    .map((c) => ({ ...c, rounds: (c.rounds ?? 1) * k }));
  const spec: A2Spec = {
    ...(base ?? { tur: 'nefes' }),
    conditions: conds,
    ...(base?.effect ? { effect: { ...base.effect, sure: scaleSure(base.effect.sure, k),
      ...(base.effect.dice ? { dice: { ...base.effect.dice, die: scaleDice(base.effect.dice.die, k) } } : {}) } } : {}),
    ...(base?.push ? { push: { ...base.push, ft: base.push.ft * k } } : {}),
  };
  const out: BattleEvent[] = [];
  out.push(...a2Events(state, actor, target, attackName, rng, mid, spec));
  if (rider?.prone && !target.conditions.includes('Prone')) out.push({ type: 'condition_changed', targetId: target.id, condition: 'Prone', present: true, reason: label, sourceId: actor.id });
  // Görev METIN-DUZELT PR B (201+): Rainbow Burst görünmez ya da gizlenmiş hedefin yerini açığa çıkarır.
  if (sig.acigaCikar && metinDuzelt2On(state)) {
    if (target.hidden) out.push({ type: 'revealed', actorId: target.id, reason: sig.ad });
    if (target.conditions.includes('Invisible')) out.push({ type: 'effect_added', targetId: target.id,
      effect: { id: `gem201:acik:${actor.id}`, name: label, sourceId: actor.id, until: state.round + k, revealed: true, icon: '🌈' } });
  }
  if (sig.etki) {
    const { name, ...rest } = sig.etki;
    out.push({ type: 'effect_added', targetId: target.id, effect: { ...rest, id: `gem134:${sig.hat}:${actor.id}`, name: `${actor.name}: ${name}`, sourceId: actor.id, until: state.round + k } as ActiveEffect });
  }
  return out;
}
