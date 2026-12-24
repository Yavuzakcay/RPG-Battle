/**
 * Görev HEDEF-SOR (kural sürümü 187): kendi hedef denetimi olmayan `utility` büyülerin tek ortak denetimi. Saf.
 *
 * Ayrım büyü verisinden: `needsTarget` (Power Word Stun, Kill, Heal: bir yaratık) ve `aimHex` (Prismatic Spray: koni yönü, Reverse
 * Gravity: nokta; alanın biçimi `aimArea`). Aynı denetimi büyünün yapımı (`spells.ts`; Hazırla ve Wish de oradan geçer), Hazırla'nın
 * hedef listesi (`ready.ts`) ve savaş ekranının nişanı (`ui/hud.ts`, `ui/mapView.ts`) okur.
 */
import type { Spell } from '../data/types';
import type { Offset } from '../rules/hex';
import { hexToFt } from '../rules/hexScale';
import { pickArea } from './areaAttack';
import { isTargetable, type Failure } from './common';
import { hedefSorOn } from './hedefSorSurum';
import { uzak166 } from './mesafe166';
import { checkReach, spellReach } from './range';
import type { BattleState, Combatant } from './types';

/** Yaratık seçilmeden yapılamayan büyü mü (Power Word Stun, Kill, Heal). */
export const hedefIster = (sp: Spell): boolean => !!sp.mechanics.needsTarget;
/** Yön ya da nokta seçilmeden yapılamayan büyü mü (Prismatic Spray, Reverse Gravity). */
export const nisanIster = (sp: Spell): boolean => !!sp.mechanics.aimHex && !!sp.mechanics.aimArea;

/**
 * Power Word hedefi neden geçersiz (geçerliyse null). SRD 5.2.1 "one creature you can see within range": menzil ve görüş; ölü yaratık
 * olmaz. Heal kendine ve 0 HP'deki, ölmemiş dosta da yapılır; Stun ve Kill büyücünün kendisine yapılmaz (öteki hedefli zararlı büyüler
 * gibi). Görünmez hedefin reddi öteki "görebildiğin" büyülerle ortak (`seenTargets.ts`).
 */
export function sozHedefProblem(state: BattleState, c: Combatant, t: Combatant, sp: Spell): string | null {
  const soz = sp.mechanics.powerWord;
  if (!isTargetable(t) || t.life === 'dead') return 'Hedef ayakta değil.';
  if (t.id === c.id) return soz === 'heal' ? null : 'Kendini hedefleyemezsin.';
  const r = checkReach(state, c, t.hp > 0 ? t : { ...t, hp: 1 }, { ...spellReach(sp, c), harmless: soz !== 'kill' } as ReturnType<typeof spellReach>);
  return r.ok ? null : r.error;
}

/** Nişanlı büyünün değdiği yaratıklar (nişan denetlenmez): konide görüş çizgisindekiler, noktada yarıçaptakilerin hepsi (büyücü de). */
export function nisandakiler(state: BattleState, actor: Combatant, sp: Spell, aim: Offset | null): Combatant[] {
  const a = sp.mechanics.aimArea;
  if (!a || !aim) return [];
  if (a.origin === 'point') return Object.values(state.combatants).filter((c) => c.hp > 0 && !!c.pos && hexToFt(uzak166(state, c, aim), state) <= a.sizeFt);
  const pick = pickArea(state, actor, a, 0, aim);
  return 'ok' in pick ? [] : pick.reached.map((x) => x.c).filter((c) => c.id !== actor.id && c.hp > 0);
}

/** Nişanın alanı ve değdiği yaratıklar; yön seçilmediyse, nokta menzil dışındaysa ya da görülmüyorsa nedeni. */
export function nisanAlani(state: BattleState, actor: Combatant, sp: Spell, aim: Offset | null): { hexes: Offset[]; reached: Combatant[] } | Failure {
  const a = sp.mechanics.aimArea;
  if (!a) return { hexes: [], reached: [] };
  const pick = pickArea(state, actor, a, a.origin === 'self' ? 0 : sp.rangeFt, aim, 'büyü');
  return 'ok' in pick ? pick : { hexes: pick.hexes, reached: nisandakiler(state, actor, sp, aim) };
}

/** Yapımın hedefi ya da nişanı neden geçersiz (187+; başka büyüde ve 186 ve altında hep null). Yaratık seçildiyse nişan onun yeri. */
export function hedefSorProblem(state: BattleState, actor: Combatant, sp: Spell, cmd: { targetId?: string; targetHex?: Offset }): string | null {
  if (!hedefSorOn(state) || (!hedefIster(sp) && !nisanIster(sp))) return null;
  const t = cmd.targetId ? state.combatants[cmd.targetId] : undefined;
  if (cmd.targetId && !t) return 'Hedef bulunamadı.';
  if (hedefIster(sp)) return t ? sozHedefProblem(state, actor, t, sp) : 'Hedef seçmelisin.';
  const alan = nisanAlani(state, actor, sp, cmd.targetHex ?? t?.pos ?? null);
  if ('ok' in alan) return alan.error;
  return t && !alan.reached.some((c) => c.id === t.id) ? `${t.name} alanın dışında veya tam siper arkasında.` : null;
}
