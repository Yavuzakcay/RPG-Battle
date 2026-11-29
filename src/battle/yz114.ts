/**
 * Görev YZ-DUZELT (kural sürümü 114+): yapay zekâ kipleri ve yuva maliyeti (saf; parametreler `data/yapay-zeka.json` `yz114`).
 * - Kip: "tekil" = kendi tarafında (çağrılar, siviller ve ölüler hariç) ayakta tek savaşçı; "grup" = diğerleri. Her kararda
 *   durumdan hesaplanır (savaş başında tek olan da, sonradan tek kalan da tekil; saklanmaz, kayda girmez).
 * - Yuva maliyeti çarpanı: kalan yuva (bu seviye ve üstü) çoksa ucuz; tekilde ayrıca `tekil.yuvaCarpan`.
 */
import data from '../../data/yapay-zeka.json';
import { yz114On } from './yz114Surum';
import type { BattleState, Combatant } from './types';

export interface Yz114 {
  bonusKonsantrasyon: { esik: number };
  yuva: { adayYuva: number; bolluk: number; tabanOran: number };
  tekil: { dusmanKatsayi: number; konsantrasyonBonus: number; yuvaCarpan: number; kapanOran: number; tankKapanOran: number; kapanCeza: number; siperCarpan: number };
  grup: { odak: number; korumaOncelik: number };
}
export const Y114 = (data as unknown as { yz114: Yz114 }).yz114;
export type AiKip = 'tekil' | 'grup';

const standing = (c: Combatant) => c.hp > 0 && c.life !== 'dead' && !c.civilian && !c.summon && !c.exiled;

/** Savaşçının YZ kipi (113 ve altında null: kip yok). */
export function aiKip(state: BattleState, actor: Combatant): AiKip | null {
  if (!yz114On(state)) return null;
  const mine = Object.values(state.combatants).filter((c) => c.side === actor.side && standing(c));
  return mine.length <= 1 ? 'tekil' : 'grup';
}

/** Bu seviye ve üstündeki kalan yuva sayısı. */
export const slotsLeftFrom = (actor: Combatant, level: number): number => actor.spellSlots.slice(Math.max(0, level - 1)).reduce((s, n) => s + n, 0);

/** 114+: yuva maliyeti çarpanı (kalan yuva bolluğu ve kip). */
export function slotCostFactor(actor: Combatant, level: number, kip: AiKip | null): number {
  const left = slotsLeftFrom(actor, level);
  const f = Math.max(Y114.yuva.tabanOran, 1 / (1 + left * Y114.yuva.bolluk));
  return kip === 'tekil' ? f * Y114.tekil.yuvaCarpan : f;
}

/** Yukarı slot adayları: büyünün seviyesinin üstündeki, yuvası kalan en yüksek `adayYuva` seviye. */
export function upcastLevels(actor: Combatant, spellLevel: number): number[] {
  const out: number[] = [];
  for (let l = 9; l > spellLevel && out.length < Y114.yuva.adayYuva; l--) if ((actor.spellSlots[l - 1] ?? 0) > 0) out.push(l);
  return out;
}
