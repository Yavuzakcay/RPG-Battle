/**
 * Görev GEM-TAM Faz 2 (kural sürümü 134; `gemTam2Surum.ts`): taş ejderha imza güçlerinin tetikli olanları (veri
 * `data/gem-tam2.json`). İmza nefesinin kademesi `gemTam2Breath.ts`, Storm Veil `gemTam2Core.ts` (`maprules.ts`, `stealth.ts`),
 * Prism Ward `gemImza.ts`, Tidal Surge saldırı verisi (`katalog-f2-kadim.mjs`, ekler `katalog-gucler.py`).
 *
 * - Gamma "Frozen Dread": Gamma'nın tur başında menzildeki (10/20/40/60 ft) ve Gamma'yı gören her düşman WIS kurtarma atar
 *   (DC = nefes DC'si). Başarısızlıkta Gamma'nın sonraki tur başına dek Frightened + hız 0 (⚠ "o turun sonuna dek" bir tur
 *   olarak okundu). Başaran bu savaş boyunca bağışık. Blinded ya da görüş hattı olmayan etkilenmez. Taşlaştırma yok.
 * - Omega "Swallow" (Genç ve üstü): Bite isabetinde hedefi Omega yakalamıyorsa yakalar (kaçış DC = nefes DC'si); zaten
 *   yakaladığı ve boyutu sığan (Genç Small, Yetişkin Medium, Kadim Large ve altı) hedefi yutar (yutma yolu `monsterAbilities.ts`
 *   / WS92: Blinded, Restrained, tam siper, Omega'yla taşınır; Omega'nın tur başında 3d6/6d6/10d6 nekrotik; bir turda azami
 *   canının %10'u kadar hasar alırsa CON kurtarma, başarısızsa kusar; kusma DC'si ⚠ 15).
 * Saf.
 */
import { resolveSave } from '../rules/attack';
import { rollTag, type Rng } from '../rules/dice';
import { distance } from '../rules/hex';
import { hexToFt } from '../rules/hexScale';
import { sightBlockedBetween } from './cover';
import { saveMode } from './durations';
import { saveDice } from './effectDice';
import { GEM2, gem2Of } from './gemTam2Core';
import { omegaYutOn } from './omegaYutSurum';
import { canSee } from './maprules';
import { applyEvents } from './reduce';
import { saveVs } from './te99Surum';
import { registerCommandEnd, registerTurnStart } from './turnHooks';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';

const SIZE = ['T', 'S', 'M', 'L', 'H', 'G'];
/** Taş ejderhanın imza nefesinin DC'si (saldırı listesinden). */
export function gemBreathDc(c: Combatant): number {
  const names = new Set(Object.values(GEM2.nefes).flatMap((n) => [n.ad, n.eski]));
  return c.attacks.find((a) => names.has(a.name))?.save?.dc ?? 15;
}
export const korkuBagisikId = (gammaId: string): string => `gem134:korku-bagisik:${gammaId}`;
export const korkuId = (gammaId: string): string => `gem134:korku:${gammaId}`;

/** Gamma Frozen Dread: Gamma'nın tur başı olayları. */
export function frozenDreadEvents(state: BattleState, id: string, rng: Rng): BattleEvent[] {
  const g = state.combatants[id];
  const h = gem2Of(state, g);
  if (!g || !h || h.hat !== 'gamma' || g.hp <= 0 || !g.pos) return [];
  const range = GEM2.korku.menzilFt[h.evre] ?? 0;
  const dc = gemBreathDc(g);
  const out: BattleEvent[] = [];
  for (const t of Object.values(state.combatants)) {
    if (t.side === g.side || t.hp <= 0 || !t.pos || t.summon?.gone || t.offFloor) continue;
    if (hexToFt(distance(g.pos, t.pos), state) > range) continue;
    if (t.effects?.some((e) => e.id === korkuBagisikId(g.id) || e.id === korkuId(g.id))) continue;
    if (t.conditions.includes('Blinded') || !canSee(state, t, g) || sightBlockedBetween(state, t.pos, g.pos, { from: t, to: g })) continue;
    const r = resolveSave({ extra: saveDice(t, 'wis'), modifier: t.saves.wis, dc, mode: saveMode('normal', t, 'wis', g, { against: ['Frightened'] }), ...saveVs(t, ['Frightened']) },
      rollTag(rng, { by: t.id }));
    out.push({ type: 'condition_save', targetId: t.id, condition: 'Frightened', ability: 'wis', dc, d20: r.d20?.rolls ?? [], total: r.total ?? 0, success: r.success, ...(r.extra ? { bonusDice: r.extra } : {}) });
    const effect: ActiveEffect = r.success
      ? { id: korkuBagisikId(g.id), name: `Frozen Dread bağışıklığı (${g.name})`, sourceId: g.id, until: state.round + 1_000_000, icon: '🛡' }
      : { id: korkuId(g.id), name: `${g.name}: Frozen Dread`, sourceId: g.id, untilSourceTurn: true, until: state.round + 2, grants: ['Frightened'], speedZero: true, icon: '🥶' } as ActiveEffect;
    out.push({ type: 'effect_added', targetId: t.id, effect });
  }
  return out;
}

/** Omega Swallow: bu komutun Bite isabetlerinden yakalama ya da yutma (141+: tek Bite'ta DEX kurtarmasıyla). */
export function omegaSwallowEvents(next: BattleState, events: BattleEvent[], rng: Rng): BattleEvent[] {
  const out: BattleEvent[] = [];
  let cur = next;
  const v141 = omegaYutOn(next);
  for (const e of events) {
    if (e.type !== 'attack_resolved' || !e.hit || e.label !== 'Bite') continue;
    const o = cur.combatants[e.actorId];
    const h = gem2Of(cur, o);
    if (!o || !h || h.hat !== 'omega' || o.hp <= 0) continue;
    const max = v141 ? GEM2.yut.s141.boyut[h.evre] : GEM2.yut.boyut[h.evre];
    const dice = GEM2.yut.zar[h.evre];
    const t = cur.combatants[e.targetId];
    if (!max || !dice || !t || t.hp <= 0 || t.effects?.some((x) => x.swallowedBy)) continue;
    if (SIZE.indexOf(t.size ?? 'M') > SIZE.indexOf(max)) continue;
    const local: BattleEvent[] = [];
    const swallow = (dc?: number): BattleEvent[] => [
      ...(t.grapple?.by === o.id ? [{ type: 'grapple_ended', targetId: t.id, reason: 'Swallow' } as BattleEvent] : []),
      { type: 'map_effect', rule: 'srdK19', targetId: t.id, text: `Swallow: ${o.name} yuttu`, swallowLog: 'swallowed' },
      { type: 'effect_added', targetId: t.id, effect: { id: `swallow:${o.id}:${t.id}`, name: `Swallow (${o.name})`, sourceId: o.id, swallowedBy: o.id,
        grants: ['Blinded', 'Restrained'], until: cur.round + 6000,
        // Görev OMEGA-YUTMA (141+): yutulan her tur sonunda STR kurtarmasını yineler, başarıda çıkar (`effects.ts` repeatSave).
        ...(dc !== undefined ? { repeatSave: { ability: GEM2.yut.s141.kacis, dc } } : {}),
        swallow: { dice, type: 'necrotic', escapeDamage: Math.max(1, Math.ceil(o.maxHp * GEM2.yut.kusmaOran)), escapeDc: 15, inside: true } } as ActiveEffect }];
    if (v141) {
      // Bir seferde tek yutulan (midesi dolu: Bite yalnız hasar).
      if (Object.values(cur.combatants).some((x) => x.hp > 0 && x.effects?.some((f) => f.swallowedBy === o.id && f.swallow?.inside && !f.swallow.corpse))) continue;
      const dc = gemBreathDc(o);
      const ab = GEM2.yut.s141.kurtarma;
      const r = resolveSave({ extra: saveDice(t, ab), modifier: t.saves[ab], dc, mode: saveMode('normal', t, ab, o, { against: ['Restrained', 'Blinded'] }), ...saveVs(t, ['Restrained', 'Blinded']) },
        rollTag(rng, { by: t.id }));
      local.push({ type: 'condition_save', targetId: t.id, condition: 'Swallow', ability: ab, dc, d20: r.d20?.rolls ?? [], total: r.total ?? 0, success: r.success, ...(r.extra ? { bonusDice: r.extra } : {}) });
      if (!r.success) local.push(...swallow(dc));
    } else if (t.grapple?.by === o.id) {
      local.push(...swallow());
    } else if (!t.grapple) {
      local.push({ type: 'grappled', targetId: t.id, by: o.id, escapeDc: gemBreathDc(o), restrained: false, label: `${o.name}: Bite` });
    }
    if (!local.length) continue;
    out.push(...local);
    cur = applyEvents(cur, local);
  }
  return out;
}

registerTurnStart((s, id, rng) => frozenDreadEvents(s, id, rng));
registerCommandEnd((_before, next, events, _cmd, rng) => omegaSwallowEvents(next, events, rng));
