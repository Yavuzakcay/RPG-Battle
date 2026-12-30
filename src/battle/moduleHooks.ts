/**
 * Görev KALE-DONGU-DUZELT: döngüsel bileşenin içindeki modüllerin (`sight.ts`, `surfaces.ts`, `ready.ts`) kanca kayıtları
 * yaprak modülde (çalışma anı içe aktarması yok). Kaydeden modül döngüye ilk giren modüle göre kayıt sahibinden önce
 * değerlendirilebilir; durum burada olunca "before initialization" (TDZ) olmaz. Kayıt sahibi modüller aynı adları yeniden
 * dışa aktarır. Bkz. `reactionHooks.ts`.
 */
import type { Rng } from '../rules/dice';
import type { Offset } from '../rules/hex';
import type { CommandResult } from './common';
import type { BattleEvent, BattleState, Combatant, Command, MapObject } from './types';

/** Kuyruk K54b: ek "yerini bilir" kancaları (İnfazcı Peşini Bırakmayan; `sight.ts` `knowsWhere`). */
export type KnowsHook = (state: Pick<BattleState, 'map' | 'kuralSurumu' | 'houseRules'>, observer: Combatant, target: Combatant) => boolean;
export const KNOWS: KnowsHook[] = [];
export const registerKnowsWhere = (h: KnowsHook): void => { if (!KNOWS.includes(h)) KNOWS.push(h); };

/** Kuyruk K55: çözücü kaydı (`hexResolver.ts` yüklenince kaydolur; `surfaces.ts` okur). */
export type ResolverHook = { on: (s: BattleState) => boolean; run: (s: BattleState, element: string, hexes: Offset[], actorId: string, label: string, rng: Rng, damage: number | null, dc: number, serbest?: boolean) => BattleEvent[] };
/** Büyü salma (iç komut) için komut yürütücüsü: `commands.ts` yüklenirken kaydeder (`ready.ts` okur). */
export type CastExec = (state: BattleState, cmd: Command, rng: Rng) => CommandResult;
/** Görev HAZIRLA-HEDEF: büyünün komut sonundaki zincirleme etkisi (yüzey tepkimesi, nesne): iç komut bunları içermez. */
export type CastChain = (state: BattleState, events: BattleEvent[], rng: Rng) => { state: BattleState; events: BattleEvent[] };

/**
 * Görev KALE-DONGU-DUZELT: kale gece kapısının nesne koruması (`kaleKapi.ts` yüklenince kaydeder; `objects.ts` okur).
 * `objects.ts` → `kaleKapi.ts` içe aktarması döngü kuruyordu (KALE-GECE-KAPISI); kayıtla ters bağımlılık.
 */
export type GateGuard = {
  /** Kapı nesnesine hasar işlemez mi (gerekçe kimliği). */
  shielded: (state: BattleState, obj: MapObject) => string | null;
  /** Kapı nesnesine saldırılamıyorsa gerekçe metni. */
  attackProblem: (state: BattleState, obj: MapObject) => string | null;
};

/** Görev BECERI-SRD (144+, D6): pasif Algı (`stealth.ts` `passivePerception` yüklenince kaydeder; `maprules.ts` tuzak ve
 *  `hiddenObjects.ts` gizli nesne okur: ±5 kip, loş ışık, hafif örtü). */
export type PassiveHook = (state: BattleState, watcher: Combatant, at: Offset) => number;

/** YZ-GIZLI (191+): yaratığın bu tur bir düşmana en son göründüğü altıgen (`stealth.ts` kaydeder; `gizliIz.ts` okur). */
export type GorulenHook = (state: BattleState, me: Combatant) => Offset | null;
/** YZ-KARANLIK (194+): karanlık kuralı var mı, görür mü, görüş menzili (altıgen); `maprules.ts` kaydeder, `karanlikIz.ts` okur. */
export type KaranlikHook = { var: (state: BattleState) => boolean; gorur: (state: BattleState, a: Combatant, b: Combatant) => boolean; menzil: (state: BattleState, a: Combatant) => number };
/** Görev ZEMIN-SRD (225+): yoğun yağışta görmeye dayalı Algı zarı dezavantajlı mı (`stealth.ts` kaydeder, `ruleVersion.ts` `checkBase` okur). */
export type YagisHook = (state: BattleState, c: Combatant) => boolean;
export const moduleSlots: { resolver: ResolverHook | null; readyCast: CastExec | null; readyChain: CastChain | null; gate: GateGuard | null; passive: PassiveHook | null; gorulen: GorulenHook | null; karanlik: KaranlikHook | null; yagis: YagisHook | null } = { resolver: null, readyCast: null, readyChain: null, gate: null, passive: null, gorulen: null, karanlik: null, yagis: null };
export const registerYagis = (f: YagisHook): void => { moduleSlots.yagis = f; };
export const registerPassivePerception = (f: PassiveHook): void => { moduleSlots.passive = f; };
export const registerGorulenYer = (f: GorulenHook): void => { moduleSlots.gorulen = f; };
export const registerKaranlik = (h: KaranlikHook): void => { moduleSlots.karanlik = h; };
export const registerGateGuard = (g: GateGuard): void => { moduleSlots.gate = g; };
export const registerResolver = (h: ResolverHook): void => { moduleSlots.resolver = h; };
export const registerReadyCast = (f: CastExec): void => { moduleSlots.readyCast = f; };
export const registerReadyChain = (f: CastChain): void => { moduleSlots.readyChain = f; };
