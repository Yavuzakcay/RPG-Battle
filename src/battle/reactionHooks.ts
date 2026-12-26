/**
 * Görev KALE-DONGU-DUZELT: tepki kancası kayıtları yaprak modülde (çalışma anı içe aktarması yok; yalnız tipler).
 * `reactions.ts` büyük döngüsel bileşenin içinde: kanca kaydeden modüller (imza, paket, katalog, Hazırla…) modül düzeyinde
 * `register*` çağırır; kayıtlar `reactions.ts`'te dururken döngüye `reactions.ts`'ten önce giren bir modül (KALE-GECE-KAPISI:
 * `MapBattle` → `kaleKapi`) bu çağrıları dizi başlatılmadan yaptırıyordu ("Cannot access 'afterHooks' before
 * initialization"). Yaprak modül her zaman çağıranından önce tamamen değerlendirilir.
 * `reactions.ts` aynı adları yeniden dışa aktarır; kanca kaydeden yeni modül buradan içe aktarmalı.
 */
import type { ExtraDie } from '../rules/attack';
import type { Rng } from '../rules/dice';
import type { HitContext } from './reactions';
import type { AttackOption, BattleEvent, BattleState, Combatant } from './types';

/**
 * Kuyruk K54c: dosta isabet eden saldırıyı ıskaya çeviren tepki kancası (isabet ve hasar hesaplandıktan sonra).
 * Görev P6: `damage` verilirse isabet kalır, hasar o olur (0 ya da altı ıska).
 */
export type AllyHitHook = (state: BattleState, ctx: HitContext, rng: Rng) => { events: BattleEvent[]; name: string; damage?: number } | null;
export const allyHitHooks: AllyHitHook[] = [];
export function registerAllyHit(h: AllyHitHook): void { if (!allyHitHooks.includes(h)) allyHitHooks.push(h); }

/** Kuyruk K54: hedef alınma kancaları (saldırı zarından önce; başka bir dost saldırıyı üstlenir). */
export type TargetedHook = (state: BattleState, attacker: Combatant, target: Combatant, rng: Rng) => { events: BattleEvent[]; targetId: string } | null;
export const targetHooks: TargetedHook[] = [];
export function registerTargeted(h: TargetedHook): void { if (!targetHooks.includes(h)) targetHooks.push(h); }

/**
 * Görev KUCUK-MOTOR 1 (198+): saldırı zarına tepkiyle dezavantaj (paket `tepki` `hedefAlindi` + `dezavantaj`). Kip kaynakları
 * toplandıktan sonra, zar atılmadan önce, dört saldırı yolundan da (silah, canavar, büyü ışını, sürdürülen güç) sorulur; yalnız o zara
 * işler. Saldırı zaten dezavantajlıysa sorulmaz. `kacinca`: saldırı ıskalarsa eklenecek olaylar.
 */
export interface ZarDezavantaji { events: BattleEvent[]; source: { effect: 'disadvantage'; reason: string }; kacinca: BattleEvent[] }
export type ZarOncesiHook = (state: BattleState, attacker: Combatant, target: Combatant, info: { melee: boolean; ranged: boolean; label: string }, rng: Rng) => ZarDezavantaji | null;
export const zarOncesiHooks: ZarOncesiHook[] = [];
export function registerZarOncesi(h: ZarOncesiHook): void { if (!zarOncesiHooks.includes(h)) zarOncesiHooks.push(h); }
export function zarDezavantaji(state: BattleState, attacker: Combatant, target: Combatant, sources: { effect: string }[], info: { melee: boolean; ranged: boolean; label: string }, rng: Rng): ZarDezavantaji | null {
  if (attacker.side === target.side || sources.some((s) => s.effect === 'disadvantage')) return null;
  for (const h of zarOncesiHooks) { const r = h(state, attacker, target, info, rng); if (r) return r; }
  return null;
}

/**
 * Görev KUCUK-MOTOR 2 (199+): saldırının zarına hedef tarafından gelen ekler (dostun tepkisiyle isabet zarını yeniden attırma; paket
 * `yenidenAttir`). Saldırı zarı atan her yol saldıranın `attackDice` listesine ekler.
 */
/** `s` (METIN-DUZELT PR G, 212): saldırının kendisi (büyü mü, hangi silah). */
export type HedefEkZarHook = (state: BattleState, attacker: Combatant, target: Combatant, s?: { spell: boolean; weaponId?: string }) => ExtraDie[];
const hedefEkZarHooks: HedefEkZarHook[] = [];
export function registerHedefEkZar(h: HedefEkZarHook): void { if (!hedefEkZarHooks.includes(h)) hedefEkZarHooks.push(h); }
export const hedefEkZarlari = (state: BattleState, attacker: Combatant, target: Combatant, s?: { spell: boolean; weaponId?: string }): ExtraDie[] => hedefEkZarHooks.flatMap((h) => h(state, attacker, target, s));

/** Kuyruk K54: saldırı sonrası tepki kancaları (imza alt sınıflar; `registerAfterAttack`). */
export type AfterAttackHook = (state: BattleState, attackerId: string, targetId: string, info: { melee: boolean; damageType: string; dealt: number; hit: boolean }, rng: Rng) => BattleEvent[];
export const afterHooks: AfterAttackHook[] = [];
export function registerAfterAttack(h: AfterAttackHook): void { if (!afterHooks.includes(h)) afterHooks.push(h); }

/** Kuyruk P9: büyü yapılırken (Counterspell anı) kancaları; `countered` büyüyü boşa çıkarır. */
export type CastHook = (state: BattleState, caster: Combatant, spellName: string, spellLevel: number, rng: Rng) => { countered: boolean; events: BattleEvent[] } | null;
export const castHooks: CastHook[] = [];
export function registerCastHook(h: CastHook): void { if (!castHooks.includes(h)) castHooks.push(h); }

/** Kuyruk 19 (srdK19): Ink Cloud kancası (`monsterAbilities.ts` yükleyince kaydeder; döngüsel içe aktarma yok). */
export type InkHook = (state: BattleState, id: string, on: 'turnEnd' | 'damaged', rng: Rng) => BattleEvent[];

/**
 * Saldırı yapan tepkilerin (Retaliation, Riposte) saldırısı. Silah ve canavar saldırısı modülleri `reactions.ts`'i içe
 * aktardığından saldırı fonksiyonu yüklenirken bir kez kaydedilir (`features.ts`); döngüsel içe aktarma yok.
 */
export interface Strikes {
  /** Saldıran hedefe yakın dövüşle erişiyor mu. */
  /** KANCA-122: `option` verilirse o saldırı seçeneğinin erişimi/menzili. */
  can: (state: BattleState, attackerId: string, targetId: string, option?: AttackOption) => boolean;
  /** Yakın dövüş saldırısı (`attack` verilirse o adlı canavar saldırısı; KANCA-122: saldırı seçeneği verilirse o silah saldırısı). */
  /** `koruma` (174+): Sanctuary türü koruma sorulurken yeni hedef adayları ve kurtarmayı atan (`korumaVurus.ts`). */
  strike: (state: BattleState, attackerId: string, targetId: string, rng: Rng, attack?: string | AttackOption, koruma?: { adaylar?: string[]; kurtaran?: string }) => BattleEvent[];
}

/** Görev HEX-TAKIM (213): zincirin çekmesi (`motion.ts` `forcedMove`; saldırı modülü onu içe aktarmaz). */
export type CekHook = (state: BattleState, targetId: string, ft: number, by: string, rng: Rng) => BattleEvent[];
/** Tekil kayıtlar (Ink Cloud, kayıtlı saldırı). */
export const hookSlots: { ink: InkHook | null; strikes: Strikes | null; cek?: CekHook } = { ink: null, strikes: null };
export const registerCekme = (f: CekHook): void => { hookSlots.cek = f; };
export const cekApi = (): CekHook | undefined => hookSlots.cek;
export const registerInk = (f: InkHook): void => { hookSlots.ink = f; };
export const registerStrikes = (s: Strikes): void => { hookSlots.strikes = s; };
/** Kuyruk 33: efsanevi eylemin saldırısı (boss.ts) aynı kayıtlı saldırıyı kullanır. */
export const strikeApi = (): Strikes | null => hookSlots.strikes;
