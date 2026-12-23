/**
 * Görev KATALOG-GUC-TAM (kural sürümü 109): save'li canavar saldırısının ikinci hasar türü (`saveEk`: Continent Roar Breath
 * 15d8 kuvvet + 8d8 gök gürültüsü, Judgment Breath, Cosmic Fling, Void-Lightning Strike). Zar bir kez atılır (alan
 * saldırısında bütün hedeflere aynı), başarıda yarı (`halfOnSave`), hedefin direnciyle (`damageEffect`). 108 ve altında boş.
 */
import { damageProfile } from './common';
import { herZayiflikProfili, zayifligiVar } from './nefesKip';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import { gucOf } from './katalog109Data';
import { damageEffect } from './maprules';
import { formMonsterId } from './shapeMonsterCore';
import type { BattleEvent, BattleState, Combatant } from './types';

export interface SaveExtraRoll { type: string; total: number; rolls: number[] }

/** Saldırının ek zarlarının verisi: kendi kaydı (`own`, nefes kipi; NEFES-IKI-KIP), yoksa canavarın `saveEk` kaydı. */
export const saveExtraParts = (state: BattleState, actor: Combatant, attackName: string, own?: Array<{ dice: string; type: string }>): Array<{ dice: string; type: string }> =>
  own ?? gucOf(state, formMonsterId(actor))?.saveEk?.[attackName] ?? [];

/** Saldırının ek zarları (yoksa boş). */
export function saveExtraRolls(state: BattleState, actor: Combatant, attackName: string, rng: Rng, own?: Array<{ dice: string; type: string }>): SaveExtraRoll[] {
  const parts = saveExtraParts(state, actor, attackName, own);
  if (!parts.length) return [];
  return parts.map((p) => { const r = rollDice(p.dice, rollTag(rng, { kind: 'damage', by: actor.id })); return { type: p.type, total: r.total, rolls: r.rolls }; });
}

/** GOVDE-158: canavar alan saldırısının ikinci hasar türleri (zar atmadan). */
export function saveExtraTypes(state: BattleState, actor: Combatant, attackName: string): string[] {
  return saveExtraParts(state, actor, attackName).map((p) => p.type);
}

/** Ek zarların bir hedefe uygulanması (`target` ana hasardan sonraki HP'siyle; 0 HP'de boş). */
export function saveExtraEvents(target: Combatant, label: string, rolls: SaveExtraRoll[], success: boolean, half: boolean,
  /** NEFES-IKI-KIP (171+): hedefin herhangi bir zayıflığı ek zarın türünde de işler (önce direnç, sonra zayıflık). */ herZayiflik = false): BattleEvent[] {
  const zayif = herZayiflik && zayifligiVar(target);
  const out: BattleEvent[] = [];
  let hp = target.hp;
  for (const r of rolls) {
    if (hp <= 0) break;
    const amount = success ? (half ? Math.floor(r.total / 2) : 0) : r.total;
    if (amount <= 0) continue;
    const ev = damageEffect({ ...target, hp, ...(zayif ? herZayiflikProfili({ vulnerabilities: damageProfile(target).vulnerabilities }, r.type) : {}) }, 'katalog109', `${label} (${r.type})`, { dice: String(amount), type: r.type }, () => 0);
    out.push(ev);
    if (ev.type === 'map_effect' && typeof ev.hpAfter === 'number') hp = ev.hpAfter;
  }
  return out;
}
