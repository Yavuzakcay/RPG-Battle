/**
 * Görev BUMERANG PR 1 (147+): bumerang bekleme kapısı. Saldırı, Hazırla, Haste, fırsat saldırısı (`features.ts`
 * `weaponAttackEvents`) ile nesne ve kapı saldırısı (`commands.ts`) aynı kapıdan geçer. Atış `boomerang_thrown` olayıyla
 * kaydedilir (`Combatant.bumerangUcusta`); dönüş olaysızdır (`state.round >= donus`). Bayılınca/ölünce düşmez (`heldItems.ts`).
 * Yaprak modül: yalnız tip içe aktarır.
 */
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';
import { bumerangOn } from './bumerangSurum';

/** Seçeneğin bumerang kuralı: seçenekte ya da savaşçının aynı silah kimlikli seçeneğinde (komutla gelen seçenek süzülmüş olsa da). */
export function bumerangOf(actor: Pick<Combatant, 'weaponOptions'>, option: Pick<AttackOption, 'bumerang' | 'weaponId'>): { bekleme: number } | undefined {
  if (option.bumerang) return option.bumerang;
  if (!option.weaponId) return undefined;
  return actor.weaponOptions?.find((o) => o.weaponId === option.weaponId && o.bumerang)?.bumerang;
}

/** Bumerang uçuştaysa (147+) ya da silah sayılan kalkan takılı değilse (212+) ret nedeni, yoksa null. */
export function bumerangProblem(state: BattleState, actor: Combatant, option: AttackOption): string | null {
  if (actor.shieldOff && option.weaponId?.startsWith('shield#')) return `${option.label}: kalkan takılı değil.`;
  if (!bumerangOn(state) || !option.weaponId) return null;
  if (!bumerangOf(actor, option)) return null;
  const donus = actor.bumerangUcusta?.[option.weaponId];
  if (donus === undefined || state.round >= donus) return null;
  return `${option.label}: bumerang uçuşta (${donus}. turda döner).`;
}

/** Atış kaydı (saldırı zarı atıldığında; isabetten bağımsız). */
export function bumerangThrowEvents(state: BattleState, actor: Combatant, option: AttackOption): BattleEvent[] {
  if (!bumerangOn(state) || !option.weaponId) return [];
  const b = bumerangOf(actor, option);
  if (!b) return [];
  return [{ type: 'boomerang_thrown', actorId: actor.id, weaponId: option.weaponId, donus: state.round + 1 + b.bekleme }];
}

/** Tur başında süresi geçen kayıtlar silinir (sahibin turu `round` turunda başlarken). */
export function bumerangPrune(rec: Record<string, number> | undefined, round: number): Record<string, number> | undefined {
  if (!rec) return rec;
  const left = Object.entries(rec).filter(([, d]) => d > round);
  return left.length ? Object.fromEntries(left) : undefined;
}
