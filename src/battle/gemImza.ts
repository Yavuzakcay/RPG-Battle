/**
 * Görev GEM-IMZA-HAREKET (kural sürümü 130; DECISIONS.md GEM-IMZA-HAREKET; veri `data/gem-imza.json`): dört özgün taş ejderha
 * hattının bonus eylemli imzası, "korunma durumu" çerçevesi (girme → korunma → açığa çıkma). Canavar yeteneği `gem-imza`
 * (`monster_ability`; `monsterAbilities.ts` 130+ listeye ekler, Game Master menüsü oradan).
 *
 * - Omega (kazma; evre başına `kazi`, veride): sığ (Yavru, Genç, Kadim): bütün hasara dirençli süren etki, sonraki kendi tur başına
 *   dek, hedeflenebilir. Derin (Yetişkin): K73c yer altı (`altitude_changed.burrow`; hedeflenemez, yer üstü alan/nefes işlemez, saldıramaz),
 *   yüzeye çıkış `vertical_move` (kazma hızıyla). Kadim (`zorunlu`) kendi turunu kazısız bitirirse kendiliğinden yeniden kazar
 *   (sığ ya da derin, verideki `kazi`).
 *   Kazılabilir zemin K73c (`diggable`); taş/döşeme kazılmaz.
 * - Sigma (görünmezlik): Invisible veren süren etki, saldırı ve nefesle bitmez (SRD Invisible'dan bilinçli sapma). HP azami HP'nin
 *   yarısına inince biter, yeniden girilmez; yarı ve altındaki Sigma'ya hasar veren yaratığa net hasarın `yansitma` oranı aynı
 *   türde yansır (yansıyan hasar yansımaz: kaynağı olmayan harita hasarı).
 * - Delta (yüksel): uçuşla `yukselFt` irtifaya (tavan/uçuş sınırı kırpar), hareketsiz.
 * - Gamma (kuvvet kalkanı): kalkan canı (`damage-effects.ts` geçici HP'den önce emer; kırılınca biter), sonraki kendi tur başında
 *   söner. Recharge (yetenek şarjı). İyileştirme engeli aurası savaş başında (`gemImzaSetup`, `gemImzaCore.ts`).
 * Yapay zekâ (`gemImzaAiCommand`): Sigma ve Gamma turun başında, Omega ve Delta eylemden sonra; batık/yüksek Omega ve Delta
 * eylemden önce yüzeye/yere iner. Saf; zar yok.
 */
import { isIncapacitated } from '../rules/conditions';
import { altitudeCapFt, altitudeOf, verticalCellProblem } from './altitude';
import { BURROW_DEPTH_FT, diggable, isBurrowed } from './burrow';
import { damageEffect } from './maprules';
import { flySpeed, isAirborne } from './flight';
import { gemFxId, gemImzaName, gemSpec, GEM_IMZA_ID, type GemImzaSpec } from './gemImzaCore';
import { gemImzaOn } from './gemImzaSurum';
import { applyEvents } from './reduce';
import { registerCommandEnd } from './turnHooks';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, Command } from './types';

export { gemSpec };

const ALL_DAMAGE = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];
const half = (c: Pick<Combatant, 'maxHp'>): number => Math.floor(c.maxHp / 2);
const hasFx = (c: Combatant, id: string): boolean => !!c.effects?.some((e) => e.id === id);

/** İmza neden kullanılamaz (null: kullanılabilir). Eylem ekonomisi ve şarj ayrıca (`economy.ts`, `abilityReady`). */
export function gemImzaProblem(state: BattleState, actor: Combatant): string | null {
  const spec = gemSpec(state, actor);
  if (!spec) return 'Bu yaratığın taş ejderha imzası yok.';
  if (!actor.pos || !state.map || actor.hp <= 0) return 'Haritada değil.';
  if (isIncapacitated(actor.conditions)) return 'Eylem yapamıyor.';
  switch (spec.hat) {
    case 'omega':
      if (isBurrowed(state, actor) || hasFx(actor, gemFxId('sig', actor.id))) return 'Zaten toprağın altında.';
      if (isAirborne(actor) || altitudeOf(actor) !== 0) return 'Yerde değil.';
      if (!diggable(state, actor.pos)) return 'Bu zemin kazılamaz (taş, döşeme, su ya da engel).';
      if (spec.kazi === 'derin') return verticalCellProblem(state, actor, 0, -BURROW_DEPTH_FT);
      return null;
    case 'sigma':
      if (hasFx(actor, gemFxId('gorunmez', actor.id))) return 'Zaten görünmez.';
      if (actor.hp <= half(actor)) return 'Canı yarıya indi: görünmezlik kırıldı.';
      return null;
    case 'delta': {
      if (flySpeed(actor) <= 0) return 'Uçamıyor.';
      const to = Math.min(spec.yukselFt ?? 0, altitudeCapFt(state, actor));
      if (to <= altitudeOf(actor)) return 'Daha yükseğe çıkamaz (tavan ya da uçuş sınırı).';
      return verticalCellProblem(state, actor, altitudeOf(actor), to);
    }
    case 'gamma':
      return hasFx(actor, gemFxId('kalkan', actor.id)) ? 'Kalkan zaten açık.' : null;
  }
}

/** İmzanın olayları (eylem/şarj bedeli `executeMonsterAbility`'de). Kullanılamıyorsa boş. */
export function gemImzaEvents(state: BattleState, actor: Combatant): BattleEvent[] {
  const spec = gemSpec(state, actor);
  if (!spec || gemImzaProblem(state, actor)) return [];
  const name = gemImzaName(spec.hat).tr;
  const fx = (kind: 'sig' | 'gorunmez' | 'kalkan', rest: Partial<ActiveEffect>): BattleEvent =>
    ({ type: 'effect_added', targetId: actor.id, effect: { id: gemFxId(kind, actor.id), name, sourceId: actor.id, ...rest } as ActiveEffect });
  switch (spec.hat) {
    case 'omega':
      return spec.kazi === 'derin' ? [burrowEvent(actor)] : [fx('sig', { resist: ALL_DAMAGE, untilOwnTurnStart: true, until: state.round + 2, icon: '⛏' })];
    case 'sigma':
      return [fx('gorunmez', { grants: ['Invisible'], until: state.round + 100000, icon: '💠' })];
    case 'delta': {
      const to = Math.min(spec.yukselFt ?? 0, altitudeCapFt(state, actor));
      return [{ type: 'altitude_changed', targetId: actor.id, altitudeFt: to, label: `yükseldi (${to} ft)`, cost: 0, byId: actor.id, gentle: false }];
    }
    case 'gamma':
      return [fx('kalkan', { gemKalkan: spec.kalkan ?? 0, untilOwnTurnStart: true, until: state.round + 2, icon: '🛡' })];
  }
}

const burrowEvent = (actor: Combatant): BattleEvent =>
  ({ type: 'altitude_changed', targetId: actor.id, altitudeFt: -BURROW_DEPTH_FT, label: 'kazarak yer altına indi', cost: 0, byId: actor.id, gentle: false, burrow: true });

// ------------------------------------------------------------------ yapay zekâ

/**
 * Yapay zekâ kararı (yalnız imzalı canavar; 130+). `ok`: komut geçerli mi (kuru çalıştırma). Sigma ve Gamma bonus eylemi
 * turun başında; Omega (derin) ve Delta eylemden önce yüzeye/yere iner, eylemden sonra kazar/yükselir.
 */
export function gemImzaAiCommand(state: BattleState, actor: Combatant, ok: (c: Command) => boolean): Command | null {
  const spec = gemSpec(state, actor);
  if (!spec || !actor.pos) return null;
  const use: Command = { type: 'monster_ability', actorId: actor.id, abilityId: GEM_IMZA_ID };
  const canUse = !actor.economy.bonus && gemImzaProblem(state, actor) === null;
  if (spec.hat === 'sigma' || spec.hat === 'gamma') return canUse && ok(use) ? use : null;
  if (!actor.economy.action) {
    // Eylem duruyor: saldırı için yüzeye/yere in.
    if ((spec.hat === 'omega' && isBurrowed(state, actor)) || (spec.hat === 'delta' && altitudeOf(actor) > 0)) {
      const down: Command = { type: 'vertical_move', actorId: actor.id, toFt: 0 };
      return ok(down) ? down : null;
    }
    return null;
  }
  return canUse && ok(use) ? use : null;
}

// ------------------------------------------------------------------ komut sonu: Sigma yarı can, yansıtma; Omega Kadim zorunlu kazı

const sourceOf = (e: BattleEvent): string | undefined => {
  const a = (e as { actorId?: unknown }).actorId;
  return typeof a === 'string' ? a : undefined;
};
const typeOf = (e: BattleEvent): string | undefined => {
  const t = (e as { damageType?: unknown }).damageType;
  return typeof t === 'string' && t ? t : undefined;
};
const pool = (c: Combatant | undefined): number => (c ? c.hp + (c.tempHp ?? 0) : 0);

registerCommandEnd((before, next, events, cmd) => {
  const apply = (s: BattleState, e: BattleEvent[]): BattleState => (e.length ? applyEvents(s, e) : s);
  if (!gemImzaOn(next)) return [];
  const sigmas = Object.values(before.combatants).filter((c) => gemSpec(next, c)?.hat === 'sigma');
  const out: BattleEvent[] = [];
  if (sigmas.length) {
    // Yansıtma: her olayda Sigma'nın kaybı (HP + geçici HP); olay kaynağı olan (yaratık) vurana net hasarın oranı.
    let cur = before;
    for (const e of events) {
      const after = apply(cur, [e]);
      const src = sourceOf(e);
      for (const s of sigmas) {
        const lost = pool(cur.combatants[s.id]) - pool(after.combatants[s.id]);
        const now = after.combatants[s.id];
        const spec = gemSpec(next, s) as GemImzaSpec;
        if (lost <= 0 || !now || now.hp > half(now) || !src || src === s.id) continue;
        const n = Math.floor(lost * (spec.yansitma ?? 0));
        const hitter = after.combatants[src];
        if (n > 0 && hitter && hitter.hp > 0 && hitter.pos) {
          out.push(damageEffect(hitter, 'gemImza', `${s.name}: Kristal Yansıma (${n})`, { dice: String(n), type: typeOf(e) ?? 'radiant' }, () => 0));
        }
      }
      cur = after;
    }
    // Yarı cana inen Sigma'nın görünmezliği biter.
    const after = apply(next, out);
    for (const s of sigmas) {
      const c = after.combatants[s.id];
      const id = gemFxId('gorunmez', s.id);
      if (c && c.hp <= half(c) && hasFx(c, id)) out.push({ type: 'effect_ended', targetId: s.id, effectId: id, name: gemImzaName('sigma').tr, reason: 'expired' });
    }
  }
  // Omega Kadim (`zorunlu`): kendi turunu yüzeyde (ya da sığ kazısı bitmiş) bitirince kendiliğinden yeniden kazar (bonus eylemsiz).
  if (cmd.type === 'end_turn') {
    const o = apply(next, out).combatants[cmd.actorId];
    const spec = gemSpec(next, o);
    const cur = apply(next, out);
    if (o && spec?.hat === 'omega' && spec.zorunlu && o.hp > 0 && o.pos && gemImzaProblem(cur, o) === null) out.push(...gemImzaEvents(cur, o));
  }
  return out;
});
