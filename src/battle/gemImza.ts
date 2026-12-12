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
import { GEM2, gem2Of } from './gemTam2Core';
import './gemTam2';
import { isIncapacitated } from '../rules/conditions';
import { altitudeCapFt, altitudeOf, verticalCellProblem } from './altitude';
import { BURROW_DEPTH_FT, diggable, isBurrowed } from './burrow';
import { damageEffect, saveEffect } from './maprules';
import { gap3D } from './adjacency';
import { gemDengeOn } from './gemDengeSurum';
import { flySpeed, isAirborne } from './flight';
import { gemFx131, gemFxId, gemImzaName, gemSpec, GEM_IMZA_ID, type GemImzaSpec } from './gemImzaCore';
import { gemImzaOn } from './gemImzaSurum';
import { omegaYutOn } from './omegaYutSurum';
import { applyEvents } from './reduce';
import { registerCommandEnd } from './turnHooks';
// Görev GEM-TAM Faz 1 (132): Omega düşen rakip ve Alfa bağı kancaları (yan etkili içe aktarma).
import './gemTam';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, Command } from './types';
import type { Rng } from '../rules/dice';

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
      if (!diggable(state, actor.pos, actor)) return 'Bu zemin kazılamaz (taş, döşeme, su ya da engel).';
      // Görev GEM-KADIM-DENGE (131+, `tekTur`): yer altından çıktığı turun sonuna dek yeniden kazamaz (bir tur yüzeyde).
      if (spec.tekTur && hasFx(actor, gemFx131('yorgun', actor.id))) return 'Bu tur yüzeyde kalmalı (art arda en çok bir tur yer altında).';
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
      // 131+ `tekTur`: kazdığı tur işareti (sonraki kendi tur başında biter; o turun sonunda hâlâ yer altındaysa yüzeye çıkar).
      return spec.kazi === 'derin' ? [burrowEvent(actor), ...(spec.tekTur ? [marker(state, actor, 'kazdi', 'Kazdı')] : [])]
        : [fx('sig', { resist: ALL_DAMAGE, untilOwnTurnStart: true, until: state.round + 2, icon: '⛏' })];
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

/** 131+ işaret etkisi (sahibinin sonraki tur başında biter). */
const marker = (state: Pick<BattleState, 'round'>, c: Combatant, kind: 'acik' | 'dalis' | 'kazdi' | 'yorgun', name: string, icon?: string): BattleEvent =>
  ({ type: 'effect_added', targetId: c.id, effect: { id: gemFx131(kind, c.id), name, sourceId: c.id, untilOwnTurnStart: true, until: state.round + 2, ...(icon ? { icon } : {}) } as ActiveEffect });
const surfaceEvent = (c: Combatant): BattleEvent =>
  ({ type: 'altitude_changed', targetId: c.id, altitudeFt: 0, label: 'yüzeye çıktı (bir turdan uzun yer altında kalamaz)', cost: 0, byId: c.id, gentle: false });

const burrowEvent = (actor: Combatant): BattleEvent =>
  ({ type: 'altitude_changed', targetId: actor.id, altitudeFt: -BURROW_DEPTH_FT, label: 'kazarak yer altına indi', cost: 0, byId: actor.id, gentle: false, burrow: true });

// ------------------------------------------------------------------ yapay zekâ

/**
 * Yapay zekâ kararı (yalnız imzalı canavar; 130+). `ok`: komut geçerli mi (kuru çalıştırma). Sigma ve Gamma bonus eylemi
 * turun başında; Omega (derin) ve Delta eylemden önce yüzeye/yere iner, eylemden sonra kazar/yükselir.
 */
const YUT_SIZE = ['T', 'S', 'M', 'L', 'H', 'G'];
/**
 * Görev OMEGA-YUT (139+): Omega, Swallow boyutuna uyan ve kendi yakaladığı canlı bir hedefi tutuyor mu (yutmak için sonraki
 * Bite'a dek yanında kalmalı; kazı yakalamayı bitirir).
 */
export function omegaHolding(state: BattleState, o: Combatant): boolean {
  if (!omegaYutOn(state)) return false;
  const h = gem2Of(state, o);
  const max = h?.hat === 'omega' ? GEM2.yut.boyut[h.evre] : null;
  if (!max) return false;
  return Object.values(state.combatants).some((c) => c.grapple?.by === o.id && c.hp > 0 && !c.effects?.some((x) => x.swallowedBy)
    && YUT_SIZE.indexOf(c.size ?? 'M') <= YUT_SIZE.indexOf(max));
}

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
  // Görev OMEGA-YUT (139+): yutacağı hedefi tutarken kazmaz.
  if (spec.hat === 'omega' && omegaHolding(state, actor)) return null;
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
/** Görev GEM-TAM Faz 2: büyü komutları (Prism Ward). */
const SPELL_CMDS = new Set(['cast_spell', 'spell_followup']);
const pool = (c: Combatant | undefined): number => (c ? c.hp + (c.tempHp ?? 0) : 0);

registerCommandEnd((before, next, events, cmd, rng) => {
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
        // Görev GEM-TAM Faz 2 (134+): Prism Ward: yalnız büyü hasarı (büyü komutunun sahibinden), can eşiği yok; oran evreden.
        const prizma = gem2Of(next, s);
        if (prizma) {
          if (lost <= 0 || !now || !src || src === s.id || !SPELL_CMDS.has(cmd.type) || src !== actorOf(cmd)) continue;
        } else if (lost <= 0 || !now || now.hp > half(now) || !src || src === s.id) continue;
        const n = Math.floor(lost * (prizma ? GEM2.prizma.oran[prizma.evre] ?? 0 : spec.yansitma ?? 0));
        const hitter = after.combatants[src];
        if (n > 0 && hitter && hitter.hp > 0 && hitter.pos) {
          out.push(damageEffect(hitter, 'gemImza', `${s.name}: ${prizma ? 'Prism Ward' : 'Kristal Yansıma'} (${n})`, { dice: String(n), type: typeOf(e) ?? 'radiant' }, () => 0));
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
  if (gemDengeOn(next)) out.push(...dengeEvents(before, apply(next, out), events, cmd, rng));
  // Omega Kadim (`zorunlu`): kendi turunu yüzeyde (ya da sığ kazısı bitmiş) bitirince kendiliğinden yeniden kazar (bonus eylemsiz).
  if (cmd.type === 'end_turn') {
    const o = apply(next, out).combatants[cmd.actorId];
    const spec = gemSpec(next, o);
    const cur = apply(next, out);
    if (o && spec?.hat === 'omega' && spec.zorunlu && o.hp > 0 && o.pos && !omegaHolding(cur, o) && gemImzaProblem(cur, o) === null) out.push(...gemImzaEvents(cur, o));
  }
  return out;
});

// ------------------------------------------------------------------ Görev GEM-KADIM-DENGE (131+)

const actorOf = (cmd: Command): string | undefined => ('actorId' in cmd && typeof cmd.actorId === 'string' ? cmd.actorId : undefined);
/** Olayın sahibi saldırdı ya da alan/büyü kullandı mı (Sigma'nın yerini açar). */
const offensive = (e: BattleEvent, id: string): boolean =>
  (e.type === 'attack_resolved' || e.type === 'area_used' || e.type === 'spell_cast') && e.actorId === id;

/**
 * Komut sonu (131+): Sigma'nın yeri saldırı/nefes/büyüden sonra sonraki kendi turuna dek açık; Delta'nın alçalması dalış işareti
 * ve dalıştan sonraki ilk yakın dövüş isabetinde ek hasar + DEX save ya da Prone; Omega `tekTur`: yer altından çıkınca o tur
 * yeniden kazamaz, yer altında başladığı turu yer altında bitirirse yüzeye çıkar. `cur`: bu komutun olaylarından sonraki durum.
 */
function dengeEvents(before: BattleState, cur: BattleState, events: BattleEvent[], cmd: Command, rng: Rng): BattleEvent[] {
  const out: BattleEvent[] = [];
  const id = actorOf(cmd);
  const a = id ? cur.combatants[id] : undefined;
  const spec = a ? gemSpec(cur, a) : undefined;
  // Sigma: görünmezken saldırdı ya da nefes verdi → yeri açık.
  if (a && spec?.konumGizli && hasFx(a, gemFxId('gorunmez', a.id)) && !hasFx(a, gemFx131('acik', a.id)) && events.some((e) => offensive(e, a.id))) {
    out.push(marker(cur, a, 'acik', 'Yeri açık', '👁'));
  }
  // Delta: kendi alçalması (havadan yere) dalış işareti; işaretliyken ilk yakın dövüş isabeti.
  if (a && spec?.hat === 'delta' && spec.dalisZar) {
    const b = before.combatants[a.id];
    const fell = cmd.type === 'vertical_move' && (b?.altitudeFt ?? 0) > 0 && (a.altitudeFt ?? 0) <= 0;
    const marked = hasFx(a, gemFx131('dalis', a.id));
    if (fell && !marked) out.push(marker(cur, a, 'dalis', 'Dalış', '🦅'));
    const hit = marked ? events.find((e): e is Extract<BattleEvent, { type: 'attack_resolved' }> => e.type === 'attack_resolved' && e.actorId === a.id && e.hit
      && !e.opportunity && !!cur.combatants[e.targetId] && gap3D(cur, a, cur.combatants[e.targetId] as Combatant) <= 2) : undefined;
    const t = hit ? cur.combatants[hit.targetId] : undefined;
    if (hit && t) {
      out.push({ type: 'effect_ended', targetId: a.id, effectId: gemFx131('dalis', a.id), name: 'Dalış', reason: 'expired' });
      if (t.hp > 0) out.push(damageEffect(t, 'gemDalis', `${a.name}: Dalış (${spec.dalisZar})`, { dice: spec.dalisZar, type: 'bludgeoning' }, rng));
      const t2 = applyEvents(cur, out).combatants[t.id];
      if (t2 && t2.hp > 0 && !t2.conditions.includes('Prone')) out.push(saveEffect(t2, 'gemDalis', `${a.name}: Dalış, yere çarpma`, 'dex', spec.dalisDc ?? 10, rng, { onFailCondition: 'Prone' }));
    }
  }
  // Omega `tekTur`.
  for (const o of Object.values(cur.combatants)) {
    const s = gemSpec(cur, o);
    if (s?.hat !== 'omega' || !s.tekTur || o.hp <= 0 || !o.pos) continue;
    const was = before.combatants[o.id];
    if (was?.burrowed && !o.burrowed && !hasFx(o, gemFx131('yorgun', o.id))) out.push(marker(cur, o, 'yorgun', 'Yüzeyde kalmalı', '⏳'));
  }
  if (cmd.type === 'end_turn' && a && spec?.hat === 'omega' && spec.tekTur && a.burrowed && !hasFx(a, gemFx131('kazdi', a.id))
    && verticalCellProblem(cur, a, -BURROW_DEPTH_FT, 0) === null) {
    out.push(surfaceEvent(a));
    if (!hasFx(a, gemFx131('yorgun', a.id))) out.push(marker(cur, a, 'yorgun', 'Yüzeyde kalmalı', '⏳'));
  }
  return out;
}
