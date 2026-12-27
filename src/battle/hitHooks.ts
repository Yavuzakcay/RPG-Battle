/**
 * Görev P0: saldırı isabeti kancaları (döngüsel içe aktarma olmadan; ek paket yorumlayıcısı kaydeder,
 * `features.ts` `weaponAttackEvents` isabette çağırır). Kanca ek hasar (`extras`, hedefin tepkisinden önce hasara
 * eklenir) ve saldırı olayından sonra uygulanacak olaylar (`after`) döner. Kayıt yoksa etkisiz. Saf.
 */
import type { Rng } from '../rules/dice';
import type { AttackOption, BattleEvent, BattleState, Combatant, ExtraDamage } from './types';

export interface HitContext {
  spell: boolean;
  melee: boolean;
  ranged: boolean;
  critical: boolean;
  advantage: boolean;
  weaponType: string;
  /** Görev P7: saldırının hasar zarları (atılan değerler) ve zar ifadesi (`zarDegistir`). */
  rolls?: number[];
  dice?: string;
  /** KANCA-122 (A1b): saldırının silahı (`AttackOption.weaponId`; bağlı eşya süzgeci). */
  weaponId?: string;
  /** Saldırının adı (222 verisi `saldiriAdi`). */
  label?: string;
  /** YAKINDA-SIFIR Tur 4: fırlatılan silah (Thrown, dönen silah) ya da Sling saldırısı (paket `ekHasar.saldiri: firlatma`). */
  thrown?: boolean;
  /** YAKINDA-SIFIR Tur 5: saldırı zarı doğal 20 (paket `aniOlum.dogal20`: Vorpal Sword, Nine Lives Stealer). */
  natural20?: boolean;
}
/** KANCA-122 (A3, `canCal`): isabetin uygulanan hasarı türlere göre (direnç sonrası; isabet tepkisi sonrası toplamla sınırlı). */
export interface HitDealt { total: number; byType: Record<string, number> }
/** `after`: saldırı olayı uygulanmış durumda üretilir (hedef düşmüş olabilir). */
export type HitAfter = (state: BattleState, dealt?: HitDealt) => BattleEvent[];
/** KANCA-122: saldırı olayından uygulanan hasar dökümü (silahın kendi payı = toplam − ekler; tür başına, toplamla sınırlı). */
export function dealtOf(ev: { appliedDamage: number; damageType: string; extra?: ExtraDamage[] }): HitDealt {
  const extras = ev.extra ?? [];
  const extraSum = extras.reduce((n, x) => n + x.applied, 0);
  const byType: Record<string, number> = {};
  const add = (t: string, n: number) => { if (n > 0) byType[t] = (byType[t] ?? 0) + n; };
  add(ev.damageType, Math.max(0, ev.appliedDamage - extraSum));
  for (const x of extras) add(x.type, x.applied);
  for (const t of Object.keys(byType)) byType[t] = Math.min(byType[t] as number, ev.appliedDamage);
  return { total: ev.appliedDamage, byType };
}
export type HitHook = (state: BattleState, actor: Combatant, target: Combatant, ctx: HitContext, rng: Rng) => { extras: ExtraDamage[]; after: HitAfter[] } | null;
/**
 * Görev KUCUK-MOTOR 1 (198+): büyü saldırısı isabeti (`spells.ts` ışını, `features.ts` sürdürülen güç; Hazırla, tekrar ve eylemsiz büyü aynı
 * yoldan). Silah yolundaki büyü saldırısı `HitHook`'tan geçer. Durum: `attack_resolved` uygulanmış.
 */
export type BuyuIsabetHook = (state: BattleState, actorId: string, targetId: string, info: { melee: boolean; ranged: boolean }, rng: Rng) => BattleEvent[];
const BUYU: BuyuIsabetHook[] = [];
export const registerBuyuIsabet = (h: BuyuIsabetHook): void => { if (!BUYU.includes(h)) BUYU.push(h); };
export const buyuIsabetEvents = (state: BattleState, actorId: string, targetId: string, info: { melee: boolean; ranged: boolean }, rng: Rng): BattleEvent[] =>
  BUYU.flatMap((h) => h(state, actorId, targetId, info, rng));
/** Görev METIN-DUZELT PR H (211): nesneye ve büyü duvarı paneline isabette ek silah hasarı (paket `ekHasar.nesneye`). */
export type NesneHook = (state: BattleState, actor: Combatant, option: AttackOption, critical: boolean, rng: Rng) => number;
const NESNE: NesneHook[] = [];
export const registerNesneHasari = (h: NesneHook): void => { if (!NESNE.includes(h)) NESNE.push(h); };
export const nesneEkHasari = (state: BattleState, actor: Combatant, option: AttackOption, critical: boolean, rng: Rng): number => NESNE.reduce((n, h) => n + h(state, actor, option, critical, rng), 0);
const HOOKS: HitHook[] = [];
export const registerHitHook = (h: HitHook): void => { if (!HOOKS.includes(h)) HOOKS.push(h); };

export function hitHookResults(state: BattleState, actor: Combatant, target: Combatant, ctx: HitContext, rng: Rng): { extras: ExtraDamage[]; after: HitAfter[] } | null {
  if (!HOOKS.length) return null;
  const extras: ExtraDamage[] = [];
  const after: HitAfter[] = [];
  for (const h of HOOKS) {
    const r = h(state, actor, target, ctx, rng);
    if (r) { extras.push(...r.extras); after.push(...r.after); }
  }
  return extras.length || after.length ? { extras, after } : null;
}
