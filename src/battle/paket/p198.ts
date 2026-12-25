/**
 * Görev KUCUK-MOTOR 1 (kural sürümü 198; DECISIONS.md KUCUK-MOTOR): kartında yazdığı hâlde var olan ilkelle yapılamayan alt sınıf
 * etkilerinin motor parçaları.
 * - `tepki` `hedefAlindi` + `dezavantaj`: saldırı zarı atılmadan önce tepkiyle gerçek dezavantaj (`reactionHooks.ts` `zarDezavantaji`;
 *   eskiden isabet eden saldırı kesin ıska sayılırdı). `iskalayincaAvantaj`: o saldırı ıskalarsa tepkiyi verenin sonraki saldırısı avantajlı.
 * - `sonrakiTurSonu`: `sure: hedefSonrakiTurSonu`, taşıyanın SONRAKİ turunun sonu (etki taşıyanın kendi turunda konduysa o tur sayılmaz).
 * Veri yalnız 198 katmanında (`s198`, `surumMin: 198`); 197 ve altı savaşta hiçbiri yok. Saf; zar yok.
 */
import { canReact, reactionUsed } from '../reactions';
import { registerZarOncesi } from '../reactionHooks';
import { turnKey } from '../economy';
import { askReaction } from '../../rules/reactionChoice';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from '../types';
import { canPay, costOf, flatNum, kosulOk, usedKey, usedThisTurn, val, within, type Ilkel, type PaketOzellik } from './core';
import { kucukMotorOn } from '../altSinifVeriSurum';

registerZarOncesi((state, attacker, target, info, rng) => {
  if (!kucukMotorOn(state)) return null;
  // Önce saldırılan, sonra menzildeki dostları.
  const kisiler = [state.combatants[target.id] as Combatant, ...Object.values(state.combatants).filter((g) => g.id !== target.id && g.side === target.side)];
  for (const g of kisiler) {
    if (!g?.paket || g.hp <= 0 || !canReact(g)) continue;
    const r = dezavantajTepkisi(state, g, attacker, target, info);
    if (!r) continue;
    const name = (r.p.ad as string | undefined) ?? r.feat.ad;
    const id = usedKey(r.feat.key, r.i);
    // Kişi başına tek soru (iki özellikten ilk uyan); öneri: kullan.
    if (askReaction(rng, { reactorId: g.id, ...(g.id === target.id ? { trigger: 'targeted' as const, info: { label: info.label } } : { trigger: 'ally' as const, info: { label: `${info.label} → ${target.name}` } }), sourceId: attacker.id, options: [{ id, name }], suggested: { option: id } })?.option !== id) continue;
    const k = costOf(g, r.p);
    const events: BattleEvent[] = [reactionUsed(g, { id, name, ...(k ? { resource: k.id } : {}) }, g.id === target.id ? 'targeted' : 'ally', attacker.id),
      ...(r.p.turdaBir ? [{ type: 'trait_turn' as const, actorId: g.id, trait: id, key: turnKey(state) }] : [])];
    const kacinca: BattleEvent[] = r.p.iskalayincaAvantaj === true ? [{ type: 'effect_added', targetId: g.id,
      effect: { id: `pk-karsilik:${r.feat.key}`, name, sourceId: g.id, icon: '✦', p136Next: { adv: true, herSaldiri: true } } as ActiveEffect }] : [];
    return { events, source: { effect: 'disadvantage', reason: name }, kacinca };
  }
  return null;
});

/** Kişinin bu saldırıya verebileceği dezavantaj tepkisi (`kim`: kendi / dost, dost kendini de kapsar). */
function dezavantajTepkisi(state: BattleState, g: Combatant, attacker: Combatant, target: Combatant, info: { melee: boolean; ranged: boolean }): { feat: PaketOzellik; p: Ilkel; i: number } | null {
  for (const feat of g.paket?.ozellikler ?? []) for (const [i, p] of feat.ilkeller.entries()) {
    if (p.tur !== 'tepki' || p.etki !== 'dezavantaj') continue;
    if (g.id !== target.id && (val<string>(p, 'kim') === 'kendi' || !within(state, g, target, flatNum(val(p, 'menzilFt'), g)))) continue;
    const s = val<string>(p, 'saldiri');
    if ((s === 'yakin' && !info.melee) || (s === 'menzilli' && !info.ranged)) continue;
    if (!canPay(g, p) || !kosulOk(state, g, p, attacker) || (p.turdaBir && usedThisTurn(state, g, feat.key, i))) continue;
    return { feat, p, i };
  }
  return null;
}
