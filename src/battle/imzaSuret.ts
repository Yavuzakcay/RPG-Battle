/**
 * Görev UC-ALT-SINIF (228+): Binbir Suret (Warlock; `imza_binbir_suret`). Ödünç Yüz ve Gerçek Suret genel imza yolundan (`imza.ts`).
 * Burada: Kandırma'nın bitişi (yapanın saldırısı ya da hasarı; dostununki değil), Yanlış Kişi (isabet tepkisi: hasar 5 ft içindeki başka
 * bir düşmana; 1. turda saldırı avantajı) ve Kimliksiz (kandırılana ilk vuruş avantajlı, +3d8 Psychic). Silah ve büyü saldırısı ortak:
 * avantaj `classTraits.ts` `traitSources`, ek zar `features.ts` `hitExtras`. Saf.
 */
import { gap64 } from './adjacency';
import { hexToFt } from '../rules/hexScale';
import { cmpCode } from '../rules/order';
import { hasImza, imzaLevelOf, imzaOn, imzaPasifler } from './imzaCore';
import { ucOn } from './ucAltSinifSurum';
import { hitEffect } from './maprules';
import { isTargetable } from './common';
import { canReact, reactionUsed } from './reactions';
import { registerAllyHit } from './reactionHooks';
import { registerCommandEnd } from './turnHooks';
import { askReaction } from '../rules/reactionChoice';
import type { ModeSource } from '../rules/modes';
import { resourceLeft, type BattleEvent, type BattleState, type Combatant } from './types';

export const SURET = 'imza_binbir_suret';
const KANDIRMA = `imza:${SURET}/beguile:`;
const TEPKI = { id: 'imza-yanlis-kisi', name: 'Yanlış Kişi' };

const suretMi = (state: BattleState, c: Combatant | undefined): c is Combatant => !!c && hasImza(c, SURET) && ucOn(state) && imzaOn(state, SURET);
const pasif = (c: Combatant, alan: string): Record<string, unknown> | undefined => imzaPasifler(c).find((p) => p.sinif === SURET && p.etki[alan] !== undefined)?.etki;
/** Hedef bu Warlock'u dost sanıyor mu. */
export const kandirilmis = (t: Combatant | undefined, byId: string): boolean => !!t?.effects?.some((e) => e.id === `${KANDIRMA}${byId}`);

/** Saldırı kipi: savaşın ilk turu (6+) ve kandırılana ilk vuruş (10+). */
export function suretKaynak(state: BattleState, actor: Combatant, target: Combatant): ModeSource[] {
  if (!actor.imza || !suretMi(state, actor)) return [];
  if (kandirilmis(target, actor.id) && pasif(actor, 'kimliksiz')) return [{ effect: 'advantage', reason: 'Kimliksiz' }];
  return state.round === 1 && pasif(actor, 'yanlisKisi') ? [{ effect: 'advantage', reason: 'Yanlış Kişi' }] : [];
}
/** Kandırılana ilk vuruşun ek hasarı (10+); yoksa null. */
export function suretEk(state: BattleState, actor: Combatant, target: Combatant): { ad: string; zar: string; tur: string } | null {
  if (!actor.imza || !suretMi(state, actor) || !kandirilmis(target, actor.id)) return null;
  const k = pasif(actor, 'kimliksiz')?.kimliksiz as { zar: string; tur: string } | undefined;
  return k ? { ad: 'Kimliksiz', ...k } : null;
}
/** Kandırma yapanın saldırısıyla biter (isabet etsin etmesin). */
export const kandirmaBiter = (actor: Combatant, t: Combatant | undefined): BattleEvent[] => (actor.imza && kandirilmis(t, actor.id)
  ? [{ type: 'effect_ended', targetId: (t as Combatant).id, effectId: `${KANDIRMA}${actor.id}`, name: 'Kandırma', reason: 'used' }] : []);

// Saldırı dışı zarar (kurtulmalı büyü, ek hasar, süregelen alan): komut sonunda biter.
registerCommandEnd((_before, next, events) => {
  if (!ucOn(next)) return [];
  const out: BattleEvent[] = [];
  for (const t of Object.values(next.combatants)) for (const e of t.effects ?? []) {
    if (!e.id.startsWith(KANDIRMA)) continue;
    const alanlar = new Set((next.map?.zones ?? []).filter((z) => z.casterId === e.sourceId).map((z) => z.id));
    const vurdu = events.some((v) => 'targetId' in v && v.targetId === t.id
      && ((v.type === 'attack_resolved' && v.actorId === e.sourceId) || (v.type === 'save_resolved' && v.actorId === e.sourceId && v.appliedDamage > 0)
        || (v.type === 'extra_damage' && v.actorId === e.sourceId) || (v.type === 'effect_tick' && v.appliedDamage > 0 && !!v.zoneId && alanlar.has(v.zoneId))));
    if (vurdu) out.push({ type: 'effect_ended', targetId: t.id, effectId: e.id, name: e.name, reason: 'used' });
  }
  return out;
});

// Yanlış Kişi (6+): isabet eden saldırı tepkiyle 5 ft içindeki başka bir düşmana çevrilir; hasarı o alır.
registerAllyHit((state, hit, rng) => {
  const g = state.combatants[hit.target.id];
  if (!suretMi(state, g) || imzaLevelOf(g, SURET) < 6 || !canReact(g) || resourceLeft(g, 'imzaYanlisKisi') < 1) return null;
  const ft = Number((pasif(g, 'yanlisKisi')?.yanlisKisi as { menzilFt: number } | undefined)?.menzilFt ?? 5);
  const adaylar = Object.values(state.combatants).filter((c) => c.id !== hit.attacker.id && c.side !== g.side && c.hp > 0 && c.life !== 'dead' && isTargetable(c) && !c.summon?.gone
    && !!c.pos && !!g.pos && hexToFt(gap64(state, g, c), state) <= ft).sort((a, b) => a.hp - b.hp || cmpCode(a.id, b.id));
  if (!adaylar.length) return null;
  const sec = adaylar.length > 1 ? { choices: adaylar.map((c) => ({ id: c.id, label: c.name })) } : {};
  // Öneri: vuruş canının en az onda biri ya da düşürecekse.
  const deger = hit.damage >= g.maxHp / 10 || hit.damage >= g.hp;
  const ans = askReaction(rng, { reactorId: g.id, trigger: 'ally', sourceId: hit.attacker.id, info: { label: hit.label, total: hit.total, ac: hit.ac, damage: hit.damage },
    options: [{ ...TEPKI, ...sec }], suggested: deger ? { option: TEPKI.id, ...(adaylar.length > 1 ? { choice: adaylar[0]!.id } : {}) } : null });
  if (ans?.option !== TEPKI.id) return null;
  const t = adaylar.find((c) => c.id === ans.choice) ?? adaylar[0]!;
  return { name: TEPKI.name, events: [{ type: 'feature_used', actorId: g.id, feature: 'imzaYanlisKisi', remaining: resourceLeft(g, 'imzaYanlisKisi') - 1 },
    reactionUsed(g, TEPKI, 'ally', hit.attacker.id), hitEffect(t, 'imza', TEPKI.name, { damage: String(hit.damage), damageType: hit.damageType || 'force' }, rng)] };
});
