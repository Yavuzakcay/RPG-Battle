/**
 * Görev YAKINDA-SIFIR (kural sürümü 136): yaprak kanca kaydı. `core.ts` (koşul) ve `features.ts` (saldırı kipi) bu
 * modülden okur; `p136.ts` kaydeder (döngüsel içe aktarma olmadan). Kayıt yoksa koşul bilinmez (`undefined`), saldırı
 * eklentisi yok. Saf.
 */
import type { Rng } from '../../rules/dice';
import type { ModeSource } from '../../rules/modes';
import type { AttackOption, BattleEvent, BattleState, Combatant } from '../types';

type KosulFn = (state: BattleState, actor: Combatant, k: string, target?: Combatant) => boolean | undefined;
let kosulFn: KosulFn | null = null;
export const registerKosul136 = (f: KosulFn): void => { kosulFn = f; };
/** 136 koşul sözcüğü: doğru/yanlış, bu modülün bilmediği sözcükte `undefined`. */
export const kosul136 = (state: BattleState, actor: Combatant, k: string, target?: Combatant): boolean | undefined => kosulFn?.(state, actor, k, target);

export interface AttackMods136 { sources: ModeSource[]; bonus: number; /** Yok sayılan siper (2 yarım, 5 üç çeyrek). */ coverIgnore?: number; /** 209: bu silahın hasarının konsantrasyon DC'sine eklenen. */ konsDc?: number }
type ModsFn = (state: BattleState, actor: Combatant, target: Combatant, option: AttackOption, opportunity: boolean) => AttackMods136;
let modsFn: ModsFn | null = null;
export const registerAttackMods136 = (f: ModsFn): void => { modsFn = f; };
/** Silah saldırısının paket kip kaynakları ve saldırı zarı eklentisi (136+; kayıt yoksa boş). */
export const attackMods136 = (state: BattleState, actor: Combatant, target: Combatant, option: AttackOption, opportunity: boolean): AttackMods136 =>
  modsFn?.(state, actor, target, option, opportunity) ?? { sources: [], bonus: 0 };

/** Görev KATALOG-GUC (218+): atıştan önce seçilen özel ok ve ıskada çalışan ilkeller (kayıt `index.ts`). */
type AtisFn = (state: BattleState, actor: Combatant, target: Combatant, option: AttackOption, rng: Rng) => BattleEvent[];
type IskaFn = (state: BattleState, actorId: string, targetId: string, rng: Rng) => BattleEvent[];
let atisFn: { once: AtisFn; iska: IskaFn } | null = null;
export const registerAtis218 = (f: { once: AtisFn; iska: IskaFn }): void => { atisFn = f; };
export const atisOncesi218: AtisFn = (...a) => atisFn?.once(...a) ?? [];
export const iska218: IskaFn = (...a) => atisFn?.iska(...a) ?? [];

/** Görev KUCUK-MOTOR 1 (198+): "sonraki saldırın avantajlı" etkisi (`p136Next.herSaldiri`) büyü saldırısında; silah yolu `attackMods136`'dan okur. */
export const sonrakiAvantaj = (c: Combatant | undefined): ModeSource[] =>
  (c?.effects ?? []).filter((e) => e.p136Next?.herSaldiri && e.p136Next.adv).map((e) => ({ effect: 'advantage' as const, reason: e.name }));
/** O etkinin harcanması (ilk büyü saldırısı zarı; isabet ya da ıska). */
export const sonrakiAvantajBitti = (c: Combatant | undefined): BattleEvent[] =>
  (c?.effects ?? []).filter((e) => e.p136Next?.herSaldiri).map((e) => ({ type: 'effect_ended', targetId: (c as Combatant).id, effectId: e.id, name: e.name, reason: 'used' }));

/** Görev KUCUK-MOTOR 3 (202+): hedefe bağlı kritik eşiği (lanetli hedefe 19–20; kayıt `p202.ts`); yoksa 20. Silah saldırısı ve yapay zekâ önizlemesi okur. */
type KritikFn = (state: BattleState, actor: Combatant, target: Combatant) => number;
let kritikFn: KritikFn | null = null;
export const registerHedefKritik = (f: KritikFn): void => { kritikFn = f; };
export const hedefKritik = (state: BattleState, actor: Combatant, target: Combatant | undefined): number => (target && actor.paket ? kritikFn?.(state, actor, target) ?? 20 : 20);
