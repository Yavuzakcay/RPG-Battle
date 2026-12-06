/**
 * Görev ALPHAZAR-DALIS (kural sürümü 126; DECISIONS.md ALPHAZAR-DALIS): veride işaretli canavarın (`data/dalis.json`
 * `canavarlar`) bonus eylemli dalışı.
 *
 * - Komut `dive` (bonus eylem): canavar derin su altıgeninde yüzeyde (irtifa 0), yüzme hızlı, bu turun eylemini kullanmış.
 * - Dalmadan önce erişimindeki (kendi yakın dövüş erişimi, 3B) her karşı taraf yaratığı, tepkisi duruyorsa, karar
 *   (`askReaction`, tetik `dive`; elle zar modunda `NeedReaction`) verip tepkisini harcar ve beceri kontrolü (veride
 *   `beceri`, DC `dc`) atar (olay `dive_grab`). İlk başarı dalışı iptal eder: bonus eylem harcanmış kalır, canavar yüzeyde.
 *   Hepsi başarısızsa (ya da kimse denemezse) canavar `derinlikFt` dalar (`altitude_changed`).
 * - Grappled verilmez (SRD 5.2.1 yakalama boyu sınırı; DECISIONS.md).
 * Yapay zekâ kararı (`dalisAiCommand`): batıksa turunun başında yüzeye çıkar; yüzeyde eylemini kullandıysa dalar.
 * Saf; zarlar rng'den.
 */
import data from '../../data/dalis.json';
import { askReaction, type ReactionRequest } from '../rules/reactionChoice';
import { rollD20, rollTag, type Rng } from '../rules/dice';
import { checkMode, skillBonus, type Skill } from '../rules/skills';
import { isIncapacitated } from '../rules/conditions';
import { gap3D } from './adjacency';
import { altitudeOf } from './altitude';
import { fail, finish, type CommandResult } from './common';
import { hasSwimSpeed } from './deepWater';
import { dalisOn } from './dalisSurum';
import { finishCheck } from './effectDice';
import { canReact, reactionUsed } from './reactions';
import { checkBase } from './ruleVersion';
import { formMonsterId } from './shapeMonsterCore';
import { deepWaterHex, inWater, submerged } from './underwaterCore';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

export interface DalisSpec { dc: number; beceri: 'athletics' | 'acrobatics'; derinlikFt: number; yzEsik: number }
const SPECS = data.canavarlar as unknown as Record<string, DalisSpec>;

/** Veride işaretli canavarın dalış ayarı (126+); başka yaratıkta null. */
export function dalisSpec(state: Pick<BattleState, 'kuralSurumu'>, c: Combatant): DalisSpec | null {
  if (!dalisOn(state)) return null;
  const id = formMonsterId(c);
  return id ? SPECS[id] ?? null : null;
}

/** Dalış neden yapılamaz (null: yapılabilir). */
export function diveProblem(state: BattleState, actor: Combatant): string | null {
  const spec = dalisSpec(state, actor);
  if (!spec) return 'Bu yaratık bonus eylemle dalamaz.';
  if (!actor.pos || !state.map) return 'Haritada değil.';
  if (isIncapacitated(actor.conditions)) return 'Eylem yapamıyor.';
  if (actor.economy.bonus) return 'Bonus eylem kullanıldı.';
  if (!actor.economy.action) return 'Önce eylemini kullanmalı (saldırı), sonra dalar.';
  if (!deepWaterHex(state, actor.pos) || !inWater(state, actor)) return 'Derin suda değil.';
  if (altitudeOf(actor) !== 0 || submerged(state, actor)) return 'Yüzeyde değil.';
  if (!hasSwimSpeed(actor, state)) return 'Yüzme hızı yok.';
  return null;
}

/** Yakın dövüş erişimi (altıgen): en uzun yakın dövüş seçeneği, yoksa 5 ft. */
function reachHexes(c: Combatant): number {
  const ft = Math.max(5, ...c.weaponOptions.filter((o) => !o.ranged).map((o) => o.reachFt ?? 5));
  return Math.ceil(ft / 5);
}

/** Dalan canavarı yakalamayı deneyebilecekler (sıra düzeninde). */
export function diveGrabbers(state: BattleState, diver: Combatant): Combatant[] {
  const ids = [...state.order, ...Object.keys(state.combatants).filter((id) => !state.order.includes(id))];
  return ids.map((id) => state.combatants[id]).filter((c): c is Combatant => !!c && c.id !== diver.id && c.side !== diver.side
    && !c.civilian && !!c.pos && canReact(c) && gap3D(state, c, diver) <= reachHexes(c));
}

/** Başarı olasılığı (d20, normal kip; öneri için). */
function chance(bonus: number, dc: number): number {
  return Math.min(1, Math.max(0.05, (21 - (dc - bonus)) / 20));
}

export function executeDive(state: BattleState, actor: Combatant, rng: Rng): CommandResult {
  const why = diveProblem(state, actor);
  if (why) return fail(why);
  const spec = dalisSpec(state, actor) as DalisSpec;
  const events: BattleEvent[] = [{ type: 'action_used', actorId: actor.id, kind: 'bonus', what: 'dalış' }];
  const name = 'Yakala (dalış)';
  for (const c of diveGrabbers(state, actor)) {
    const bonus = skillBonus(c, spec.beceri as Skill);
    const req: ReactionRequest = {
      reactorId: c.id, trigger: 'dive', sourceId: actor.id, info: { label: actor.name },
      options: [{ id: 'dalis:yakala', name }],
      suggested: chance(bonus, spec.dc) >= spec.yzEsik ? { option: 'dalis:yakala' } : null,
    };
    if (!askReaction(rng, req)) continue;
    events.push(reactionUsed(c, { id: 'dalis:yakala', name }, 'dive', actor.id));
    const mode = checkMode(c, spec.beceri as Skill, checkBase(state, c, 'normal', spec.beceri as Skill));
    const d = rollD20(mode, rollTag(rng, { kind: 'check', by: c.id, bonus }));
    const { total, extra } = finishCheck(c, spec.beceri, d.kept, bonus, spec.dc, mode, rng);
    const success = total >= spec.dc;
    events.push({ type: 'dive_grab', actorId: c.id, targetId: actor.id, skill: spec.beceri, d20: d.rolls, total, dc: spec.dc, success, ...(extra.length ? { bonusDice: extra } : {}) });
    if (success) return finish(state, events);
  }
  events.push({ type: 'altitude_changed', targetId: actor.id, altitudeFt: -spec.derinlikFt, label: 'dalış' });
  return finish(state, events);
}

/**
 * Yapay zekâ (126+, yalnız işaretli canavar): batıksa yüzeye çıkar (turunun başında, eylemden önce); yüzeyde ve eylemini
 * kullanmışsa dalar. `ok` komutu denetler (tryCmd).
 */
export function dalisAiCommand(state: BattleState, actor: Combatant, ok: (c: Command) => boolean): Command | null {
  if (!dalisSpec(state, actor) || !actor.pos) return null;
  if (submerged(state, actor) && !actor.economy.action) {
    const up: Command = { type: 'vertical_move', actorId: actor.id, toFt: 0 };
    return ok(up) ? up : null;
  }
  if (diveProblem(state, actor) === null) {
    const dive: Command = { type: 'dive', actorId: actor.id };
    return ok(dive) ? dive : null;
  }
  return null;
}
