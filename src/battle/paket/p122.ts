/**
 * Görev KANCA-122 (kural sürümü 122): ek paket `ekSaldiri` genişletmeleri.
 * - `silah`: paketin kendi saldırı seçeneği (Yeniçeri Tek Atım: bonus eylemle menzilli atış, yanında düşman varken
 *   dezavantajsız `noAdjacentDis`); yetkin, yetenek değiştiricisi hasara eklenir.
 * - `avantajTakasi` (pasif, `turdaBir`): Saldırı eyleminin avantajlı (dezavantajsız) saldırısında avantajdan vazgeçilir
 *   (seçim istemi; yapay zekâ ve kancasız Rng: evet), aynı eylemde bir ek saldırı (`action_used.attacksLeft` + 1;
 *   `commands.ts` eylem ekonomisi olayı `yaylimSpent` ile). İşaret saldırı olayının `traitTurns`'ünde (paket `usedKey`).
 * 121 ve altında ikisi de yok. Saf.
 */
import { usedKey } from './core';
import { kanca122On } from '../kanca122Surum';
import { turnKey } from '../economy';
import type { AttackOption, BattleEvent, BattleState, Combatant } from '../types';

export interface PaketSilah { ad?: string; zar: string; hasarTuru?: string; menzil?: [number, number]; yetenek?: 'str' | 'dex' | 'strInt'; yakinDezavantajYok?: boolean;
  /** Görev YAKINDA-SIFIR (136 verisi): saldırı ve hasar eklentisi (eşyanın +N'i). */ bonus?: number;
  /** Görev KATALOG-GUC (218 verisi): yetenek değiştiricisi hasara eklenmez. */ yetenekHasarYok?: boolean }

/** `ekSaldiri.silah` → saldırı seçeneği (yetkin; hasara yetenek değiştiricisi). */
export function paketWeapon(a: Combatant, s: PaketSilah, name: string): AttackOption {
  const mods = a.modifiers as Record<string, number>;
  // YAKINDA-SIFIR (136 verisi): strInt = STR ya da INT'in yükseği.
  const ab = s.yetenek === 'strInt' ? ((mods.int ?? 0) > (mods.str ?? 0) ? 'int' : 'str') : s.yetenek ?? (s.menzil ? 'dex' : 'str');
  const plus = s.bonus ?? 0;
  const m = (mods[ab] ?? 0) + plus;
  const hm = s.yetenekHasarYok ? plus : m;
  const ranged = !!s.menzil;
  return {
    label: s.ad ?? name, attackBonus: a.proficiency + m, damage: hm ? `${s.zar}${hm > 0 ? '+' : ''}${hm}` : s.zar,
    ...(s.hasarTuru ? { damageType: s.hasarTuru } : {}), ranged, spell: false, ...(ranged ? { range: s.menzil } : {}),
    tag: ranged ? 'ranged weapon' : 'melee weapon', ability: ab as AttackOption['ability'], abilityMod: m - plus, weaponDamage: s.zar,
    ...(s.yakinDezavantajYok ? { noAdjacentDis: true } : {}),
  };
}

/** Avantaj takası (Yaylım) işaretinin anahtarı; özellik yoksa null. */
export function yaylimKey(c: Combatant): string | null {
  for (const f of c.paket?.ozellikler ?? []) {
    const i = f.ilkeller.findIndex((p) => p.tur === 'ekSaldiri' && p.avantajTakasi === true && (p.tetik ?? 'pasif') === 'pasif');
    if (i >= 0) return usedKey(f.key, i);
  }
  return null;
}

/** Bu saldırıda avantaj takası sorulabilir mi (122+, turda bir, Haste'in ek eylemi ve Slow dışında); anahtar ya da null. */
export function yaylimReady(state: BattleState, c: Combatant): string | null {
  if (!kanca122On(state)) return null;
  const k = yaylimKey(c);
  if (!k || c.traitTurns?.[k] === turnKey(state)) return null;
  if (c.economy.hasted || c.effects?.some((e) => e.slowed)) return null;
  return k;
}

/** Saldırı komutunun eylem ekonomisi olayı: bu komutta avantaj takası yapıldıysa kalan saldırı + 1. */
export function yaylimSpent(state: BattleState, spent: BattleEvent, events: BattleEvent[]): BattleEvent {
  if (spent.type !== 'action_used' || spent.attacksLeft === undefined || !kanca122On(state)) return spent;
  const c = state.combatants[spent.actorId];
  const k = c ? yaylimKey(c) : null;
  if (!k || !events.some((e) => e.type === 'attack_resolved' && e.actorId === spent.actorId && !!e.traitTurns?.[k])) return spent;
  return { ...spent, attacksLeft: spent.attacksLeft + 1 };
}
