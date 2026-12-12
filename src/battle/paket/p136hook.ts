/**
 * Görev YAKINDA-SIFIR (kural sürümü 136): yaprak kanca kaydı. `core.ts` (koşul) ve `features.ts` (saldırı kipi) bu
 * modülden okur; `p136.ts` kaydeder (döngüsel içe aktarma olmadan). Kayıt yoksa koşul bilinmez (`undefined`), saldırı
 * eklentisi yok. Saf.
 */
import type { ModeSource } from '../../rules/modes';
import type { AttackOption, BattleState, Combatant } from '../types';

type KosulFn = (state: BattleState, actor: Combatant, k: string, target?: Combatant) => boolean | undefined;
let kosulFn: KosulFn | null = null;
export const registerKosul136 = (f: KosulFn): void => { kosulFn = f; };
/** 136 koşul sözcüğü: doğru/yanlış, bu modülün bilmediği sözcükte `undefined`. */
export const kosul136 = (state: BattleState, actor: Combatant, k: string, target?: Combatant): boolean | undefined => kosulFn?.(state, actor, k, target);

export interface AttackMods136 { sources: ModeSource[]; bonus: number; /** Yok sayılan siper (2 yarım, 5 üç çeyrek). */ coverIgnore?: number }
type ModsFn = (state: BattleState, actor: Combatant, target: Combatant, option: AttackOption, opportunity: boolean) => AttackMods136;
let modsFn: ModsFn | null = null;
export const registerAttackMods136 = (f: ModsFn): void => { modsFn = f; };
/** Silah saldırısının paket kip kaynakları ve saldırı zarı eklentisi (136+; kayıt yoksa boş). */
export const attackMods136 = (state: BattleState, actor: Combatant, target: Combatant, option: AttackOption, opportunity: boolean): AttackMods136 =>
  modsFn?.(state, actor, target, option, opportunity) ?? { sources: [], bonus: 0 };
