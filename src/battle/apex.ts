/**
 * Kuyruk 19 (görev 4–5): 11–20. seviye alt sınıf özellikleri (SRD 5.2.1), `use_feature` üzerinden; hepsi
 * `featuresK19` Game Master anahtarına bağlı (kapalıyken kullanılamaz):
 * - Intimidating Presence (Berserker 14; `fearAura`): bonus eylem, 30 ft içindeki seçilen yaratıklar WIS save
 *   (DC 8 + STR + PB) ya da 1 dakika Frightened (tur sonunda tekrar save). Kullanım yoksa bir Rage kullanımı harcanır.
 * - Holy Nimbus (Devotion 20; `nimbus`): bonus eylem, 10 dakika: 30 ft aura (Paladin'e bağlı alan) içinde turuna
 *   başlayan düşmana CHA + PB Radiant; parlak ışık; Fiend/Undead etkilerine save'ler avantajlı (`saveAdvVs`).
 * - Dragon Wings (Draconic 14; `wings`): bonus eylem, 1 saat uçuş hızı 60 ft; kullanım yoksa 3 Sorcery Point.
 * - Quivering Palm (Open Hand 17; `quiveringPalm`): bu tur Unarmed Strike isabeti alan hedefe 4 Focus ile titreşim;
 *   titreşen hedef varken yeniden kullanmak (eylem) titreşimi bitirir: CON save, başarısızsa 10d12 Force, başarıda yarısı.
 *   (SRD: Attack eyleminde bir saldırının yerine de olur; burada eylem.)
 * - Nature's Sanctuary (Land 14; `sanctuary`): eylem, Wild Shape kullanımı: 120 ft içindeki noktada 15 ft küp
 *   (yarıçap 1 altıgen) 1 dakika: içindeki dostlar yarım siperli ve Nature's Ward direncine sahip; küp varken
 *   yeniden kullanmak (bonus eylem, kaynak harcamaz) onu 60 ft taşır.
 */
import { tekParca } from './elmasKabuk';
import { karar104On } from './karar104Surum';
import { askChoice, askPicks } from '../rules/choice';
import { distance, withinRange, type Offset } from '../rules/hex';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import { resolveSave } from '../rules/attack';
import { adjustDamage } from '../rules/damage';
import type { Ability } from '../rules/abilities';
import { canSee } from './maprules';
import { teleportEvent, teleportHexes, teleportProblem } from './teleport';
import { withArrival } from './motion';
import { inShadow } from './boons';
import { fail, finish, isTargetable, type CommandResult, damageProfile } from './common';
import { damageEffects } from './damage-effects';
import { tepkisiBitti } from './metinSonSurum';
import { saveMode, timedCondition } from './durations';
import { saveDice } from './effectDice';
import { globalRule } from './ruleControl';
import { b94On } from './b94Surum';
import { boyutluEtki } from './boyut';
import { boyut2On } from './boyutSurum';
import { resourceLeft, type ActiveEffect, type BattleEvent, type BattleState, type Combatant, type UsableFeature } from './types';
import { te99On } from './te99Surum';
import { ftToHex, hexToFt } from '../rules/hexScale';
import { uzak166 } from './mesafe166';

type Use = { feature: string; targetId?: string; to?: Offset; choice?: string };
export const APEX_KINDS = ['fearAura', 'nimbus', 'wings', 'quiveringPalm', 'sanctuary', 'blinkStep', 'shadowMerge', 'selfEffect'] as const;
export const isApex = (f: UsableFeature): boolean => (APEX_KINDS as readonly string[]).includes(f.effect.kind);

const on = (state: BattleState) => !!globalRule(state, 'featuresK19');
const within = (state: BattleState, a: Combatant, b: Combatant, ft: number) =>
  !state.map || (!!a.pos && !!b.pos && hexToFt(uzak166(state, a, b), state) <= ft);

const fearTargets = (state: BattleState, actor: Combatant, ft: number) => Object.values(state.combatants)
  .filter((c) => c.side !== actor.side && !c.civilian && isTargetable(c) && c.hp > 0 && within(state, actor, c, ft) && (!state.map || canSee(state, actor, c)));

/** Titreşimi `actor`a ait hedefler. */
export const quiveringOf = (state: BattleState, actor: Combatant): Combatant[] =>
  Object.values(state.combatants).filter((c) => c.hp > 0 && (c.effects ?? []).some((e) => e.quivering && e.sourceId === actor.id));

const sanctuaryOf = (state: BattleState, actor: Combatant, key: string) =>
  state.map?.zones?.find((z) => z.casterId === actor.id && z.spellId === `feature:${key}`);

/** Kaynak: önce özelliğin kendisi, yoksa alternatif (Rage kullanımı, Sorcery Point). */
function payment(actor: Combatant, f: UsableFeature): { resource: string; cost: number } | null {
  const e = f.effect;
  if (f.resource && resourceLeft(actor, f.resource) > 0) return { resource: f.resource, cost: 1 };
  const alt = (e.kind === 'fearAura' || e.kind === 'wings') ? e.altResource : undefined;
  const cost = e.kind === 'wings' ? e.altCost ?? 1 : 1;
  if (alt && resourceLeft(actor, alt) >= cost) return { resource: alt, cost };
  return null;
}

/**
 * Davranışın ekonomisi: Quivering Palm'ı tetiklemek eylem, işaretlemek eylemsiz; Nature's Sanctuary taşımak bonus.
 * `economy.ts` bunu sorar (yoksa özelliğin türü).
 */
export function apexCost(state: BattleState, actor: Combatant, f: UsableFeature, choice?: string): 'action' | 'bonus' | 'free' {
  const e = f.effect;
  if (e.kind === 'quiveringPalm') return quiveringOf(state, actor).length > 0 && (!palmHit(actor) || palmEnding(state, choice)) ? 'action' : 'free';
  if (e.kind === 'sanctuary') return sanctuaryOf(state, actor, f.key) ? 'bonus' : 'action';
  if (e.kind === 'selfEffect' && formEnding(state, f, choice)) return 'free';
  return f.type;
}

/** Görev BOYUT-GERCEK-2 (190+; SRD 5.2.1 Large Form "until you end it (no action required)"): boyutu değiştiren kendi etkisini eylemsiz bitirme. */
const formEnding = (state: BattleState, f: UsableFeature, choice?: string): boolean => boyut2On(state) && choice === 'end' && f.effect.kind === 'selfEffect' && !!(f.effect.effect as Partial<ActiveEffect>).size;
/** Bitirme düğmesi görünür mü: etki sürüyor (arayüz). */
export const formEndable = (state: BattleState, actor: Combatant, f: UsableFeature): boolean => formEnding(state, f, 'end') && !!actor.effects?.some((x) => x.id === f.key);

/** Kendine süreli etki (tür özelliği) olayının etkisi. */
const selfEffectOf = (state: BattleState, actor: Combatant, f: UsableFeature, e: Extract<UsableFeature['effect'], { kind: 'selfEffect' }>): ActiveEffect =>
  ({ ...(e.effect as Partial<ActiveEffect>), id: f.key, name: f.name, sourceId: actor.id, until: state.round + e.rounds - 1 }) as ActiveEffect;

/** Görev BOYUT-GERCEK (189+): özelliğin (Large Form) kullanılmasına yalnız büyüyecek yer olmaması engel mi. */
export const buyumeyeYerYok = (state: BattleState, actor: Combatant, f: UsableFeature): boolean => f.effect.kind === 'selfEffect'
  && !(f.resource && resourceLeft(actor, f.resource) <= 0) && !actor.effects?.some((x) => x.id === f.key) && boyutluEtki(state, actor, selfEffectOf(state, actor, f, f.effect)).yersiz;

export function apexProblem(state: BattleState, actor: Combatant, f: UsableFeature, cmd: Use): string | null {
  if (!on(state)) return `${f.name} bu kural sürümünde ya da Game Master ayarında kapalı.`;
  const e = f.effect;
  if (e.kind === 'fearAura') {
    if (!payment(actor, f)) return `${f.name}: kullanım kalmadı (Rage kullanımı da yok).`;
    return fearTargets(state, actor, e.rangeFt).length > 0 ? null : `${e.rangeFt} ft içinde görülen düşman yok.`;
  }
  if (e.kind === 'nimbus') return payment(actor, f) || nimbusSlot(state, actor) >= 0 ? null : `${f.name}: kullanım kalmadı.`;
  if (e.kind === 'wings') {
    if (actor.effects?.some((x) => x.id === f.key)) return 'Kanatlar zaten açık.';
    return payment(actor, f) ? null : `${f.name}: kullanım kalmadı (3 Sorcery Point da yok).`;
  }
  if (e.kind === 'quiveringPalm') {
    const hit = actor.economy.meleeHit;
    if (palmHit(actor) && !(palmEnding(state, cmd.choice) && quiveringOf(state, actor).length > 0)) {
      if (resourceLeft(actor, f.resource ?? '') < e.cost) return `${e.cost} Focus gerekli.`;
      return null;
    }
    // Görev KARAR104-KALAN A6 (104+): Attack eyleminde kalan saldırıdan vazgeçerek de bitirilir (`economy.ts`).
    if (quiveringOf(state, actor).length > 0) return actor.economy.action && !(karar104On(state) && actor.economy.attacksLeft > 0) ? 'Eylemin kalmadı.' : null;
    return 'Önce bu tur bir Unarmed Strike ile vurmalısın.';
  }
  // Kuyruk 19 (Epic Boon): Blink Steps: Attack ya da Magic eylemi bu tur kullanıldıysa (sonraki turuna dek bir).
  if (e.kind === 'blinkStep') {
    if (!state.map || !actor.pos) return 'Yalnızca haritalı savaşta.';
    if (resourceLeft(actor, f.resource ?? '') <= 0) return 'Blink Steps bu tur kullanıldı.';
    if (!actor.economy.action) return 'Önce Attack ya da Magic eylemini kullan.';
    // Görev TE99 (99+, SRD 5.2.1 s. 88 "Immediately after you take the Attack action or the Magic action"): Dash, Dodge… sonrası değil.
    if (te99On(state) && !actor.economy.attackOrMagic) return 'Blink Steps yalnız Attack ya da Magic eyleminden sonra.';
    if (cmd.to) return teleportProblem(state, actor, cmd.to, { rangeFt: e.rangeFt, sight: true });
    return teleportHexes(state, actor, { rangeFt: e.rangeFt, sight: true }).length ? null : 'Işınlanılacak boş altıgen yok.';
  }
  // Kuyruk 19 (tür özellikleri, `srdK19`): kendine süreli etki.
  if (e.kind === 'selfEffect') {
    if (!globalRule(state, 'srdK19')) return `${f.name} bu kural sürümünde ya da Game Master ayarında kapalı.`;
    if (formEnding(state, f, cmd.choice)) return actor.effects?.some((x) => x.id === f.key) ? null : `${f.name} etkin değil.`;
    if (f.resource && resourceLeft(actor, f.resource) <= 0) return `${f.name}: kullanım kalmadı.`;
    if (actor.effects?.some((x) => x.id === f.key) && !e.dash) return `${f.name} zaten etkin.`;
    // Görev BOYUT-GERCEK (189+; SRD 5.2.1 Large Form "if you're in a big enough space"): büyüyen gövdeye yer yoksa kullanılamaz, hak harcanmaz.
    if (buyumeyeYerYok(state, actor, f)) return `${f.name}: burada büyüyecek yer yok.`;
    return null;
  }
  if (e.kind === 'shadowMerge') {
    if (!inShadow(state, actor)) return 'Merge with Shadows yalnızca loş ışıkta ya da karanlıkta.';
    return null;
  }
  if (e.kind === 'sanctuary') {
    if (!state.map) return 'Yalnızca haritalı savaşta.';
    const live = sanctuaryOf(state, actor, f.key);
    if (!cmd.to) return live ? null : 'Küpün merkezini seç.';
    if (live) {
      const from = live.center ?? live.hexes[0];
      if (from && hexToFt(distance(from, cmd.to), state) > e.moveFt) return `Küp en çok ${e.moveFt} ft taşınır.`;
      // Görev B94 (sürüm 94+, SRD 5.2.1 s. 46 "to a space within 120 feet of yourself"): yeni yer Druid'in menzilinde.
      if (b94On(state) && (!actor.pos || hexToFt(uzak166(state, actor, cmd.to), state) > e.rangeFt)) return `Menzil ${e.rangeFt} ft.`;
      return null;
    }
    if (!actor.pos || hexToFt(uzak166(state, actor, cmd.to), state) > e.rangeFt) return `Menzil ${e.rangeFt} ft.`;
    return payment(actor, f) ? null : `${f.name}: Wild Shape kullanımı kalmadı.`;
  }
  return null;
}

/** Görev B94: Holy Nimbus'u yenileyecek 5+ seviye slotun dizini (yoksa ya da sürüm < 94 ise −1). */
const nimbusSlot = (state: BattleState, actor: Combatant): number =>
  b94On(state) ? actor.spellSlots.findIndex((n, i) => i >= 4 && n > 0) : -1;

const spend = (actor: Combatant, p: { resource: string; cost: number }): BattleEvent =>
  ({ type: 'feature_used', actorId: actor.id, feature: p.resource, remaining: resourceLeft(actor, p.resource) - p.cost });

const sizeOf = (state: BattleState) => ({ cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 });

export function executeApex(state: BattleState, actor: Combatant, f: UsableFeature, cmd: Use, rng?: Rng): CommandResult {
  const why = apexProblem(state, actor, f, cmd);
  if (why) return fail(why);
  const e = f.effect;
  const events: BattleEvent[] = [];
  if (e.kind === 'fearAura') {
    if (!rng) return fail('Zar gerekli.');
    events.push(spend(actor, payment(actor, f) as { resource: string; cost: number }));
    const dc = 8 + actor.modifiers[e.dcAbility] + actor.proficiency;
    // Görev KARAR104 (A5, 104+; SRD "each creature of your choice"): hedefler sırayla sorulur; öneri bütün düşmanlar (eski davranış).
    const cands = fearTargets(state, actor, e.rangeFt);
    const chosen = karar104On(state) ? new Set(askPicks(rng, { actorId: actor.id, label: `${f.name}: hedef`, options: cands.map((c) => ({ id: c.id, label: c.name })), suggested: cands.map((c) => c.id), max: cands.length })) : null;
    for (const t of cands.filter((c) => !chosen || chosen.has(c.id))) {
      const save = resolveSave({ extra: saveDice(t, e.save), modifier: t.saves[e.save], dc, mode: saveMode('normal', t, e.save, actor) }, rollTag(rng, { by: t.id }));
      events.push({
        type: 'save_resolved', actorId: actor.id, targetId: t.id, label: f.name, ability: e.save, dc, mode: 'normal', reasons: [],
        d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
        damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null, targetHpAfter: t.hp, effects: [], conditionsAdded: [],
        ...(save.extra ? { bonusDice: save.extra } : {}),
      });
      if (!save.success) {
        events.push({ type: 'effect_added', targetId: t.id, effect: {
          id: `${f.key}-${actor.id}`, name: f.name, sourceId: actor.id, until: state.round + e.rounds - 1, grants: [e.condition],
          repeatSave: { ability: e.save as Ability, dc }, icon: '😱',
        } });
      }
    }
    return finish(state, events);
  }
  if (e.kind === 'nimbus') {
    // Görev B94 (sürüm 94+, s. 57 "restore your use of it by expending a level 5 spell slot (no action required)"):
    // kullanım yoksa 5. seviye (ya da üstü) slot harcanır.
    const pay = payment(actor, f);
    const slot = pay ? -1 : nimbusSlot(state, actor);
    events.push(pay ? spend(actor, pay) : { type: 'slot_spent', actorId: actor.id, level: slot + 1, remaining: (actor.spellSlots[slot] ?? 1) - 1 });
    const until = state.round + e.rounds - 1;
    events.push({ type: 'effect_added', targetId: actor.id, effect: {
      id: f.key, name: f.name, sourceId: actor.id, until, saveAdvVs: e.types, light: e.light, icon: '☀',
    } });
    if (state.map && actor.pos) {
      events.push({ type: 'zone_created', zone: {
        id: `feature:${f.key}:${actor.id}:${state.round}`, spellId: `feature:${f.key}`, name: f.name, casterId: actor.id, side: actor.side,
        dc: 0, slotLevel: 0, hexes: [], anchorId: actor.id, radius: Math.round(ftToHex(e.radiusFt, state)), until,
        damage: String(Math.max(0, actor.modifiers.cha + actor.proficiency)),
        // Görev B94 (94+, "Bright Light that is sunlight"): alan güneş ışığı (Sunlight Sensitivity).
        spec: { on: ['start'], targets: 'enemies', damageType: 'radiant', color: '#ffe680', icon: '☀', ...(b94On(state) ? { sunlight: true } : {}) },
        // Görev B94 (A2, sürüm 94+): Aura of Protection'a bağlı; Paladin Incapacitated/0 HP iken durur (`sourceDown`).
        ...(b94On(state) ? { pausedIfCasterDown: true } : {}),
      } });
    }
    return finish(state, events);
  }
  if (e.kind === 'wings') {
    events.push(spend(actor, payment(actor, f) as { resource: string; cost: number }));
    events.push({ type: 'effect_added', targetId: actor.id, effect: { id: f.key, name: f.name, sourceId: actor.id, until: state.round + e.rounds - 1, fly: e.flyFt, icon: '🐉' } });
    return finish(state, events);
  }
  if (e.kind === 'quiveringPalm') {
    const hit = actor.economy.meleeHit;
    if (hit && palmHit(actor) && !(palmEnding(state, cmd.choice) && quiveringOf(state, actor).length > 0)) {
      const t = state.combatants[hit.targetId];
      if (!t || t.hp <= 0) return fail('Hedef bulunamadı.');
      const dc = actor.stunning?.dc ?? 8 + actor.proficiency + actor.modifiers.wis;
      events.push({ type: 'feature_used', actorId: actor.id, feature: f.resource as string, remaining: resourceLeft(actor, f.resource as string) - e.cost });
      // Başka hedefteki eski titreşim biter (SRD: aynı anda tek titreşim).
      for (const o of quiveringOf(state, actor)) for (const x of o.effects ?? []) if (x.quivering && x.sourceId === actor.id) events.push({ type: 'effect_ended', targetId: o.id, effectId: x.id, name: f.name, reason: 'used' });
      events.push({ type: 'effect_added', targetId: t.id, effect: { id: `${f.key}-${actor.id}`, name: f.name, sourceId: actor.id, quivering: { dc, dice: e.dice, type: e.damageType }, icon: '〰' } });
      return finish(state, events);
    }
    if (!rng) return fail('Zar gerekli.');
    for (const t of quiveringOf(state, actor)) {
      const fx0 = (t.effects ?? []).find((x) => x.quivering && x.sourceId === actor.id);
      const q = fx0?.quivering;
      if (!fx0 || !q) continue;
      events.push({ type: 'effect_ended', targetId: t.id, effectId: fx0.id, name: f.name, reason: 'used' });
      const save = resolveSave({ extra: saveDice(t, e.save), modifier: t.saves[e.save], dc: q.dc, mode: saveMode('normal', t, e.save, actor) }, rollTag(rng, { by: t.id }));
      const d = rollDice(q.dice, rollTag(rng, { kind: 'damage', by: actor.id }));
      const raw = save.success ? Math.floor(d.total / 2) : d.total;
      const adj = adjustDamage(raw, q.type, damageProfile(t));
      const fx = damageEffects(tepkisiBitti(state, t, save.extra), adj.amount, q.type, false, rng, undefined, tekParca(raw, adj.amount, q.type));
      events.push({
        type: 'save_resolved', actorId: actor.id, targetId: t.id, label: f.name, ability: e.save, dc: q.dc, mode: 'normal', reasons: [],
        d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
        damageRolls: d.rolls, rawDamage: d.total, appliedDamage: adj.amount, damageType: q.type, damageNote: adj.note,
        targetHpAfter: fx.hpAfter, effects: fx.effects, conditionsAdded: [], ...(save.extra ? { bonusDice: save.extra } : {}),
      });
    }
    return finish(state, events);
  }
  if (e.kind === 'blinkStep') {
    if (!cmd.to) return fail('Işınlanılacak altıgeni seç.');
    events.push({ type: 'feature_used', actorId: actor.id, feature: f.resource as string, remaining: 0 });
    events.push(...withArrival(state, events, [teleportEvent(actor, cmd.to, f.name)], rng));
    return finish(state, events);
  }
  if (e.kind === 'selfEffect') {
    if (formEnding(state, f, cmd.choice)) return finish(state, [{ type: 'effect_ended', targetId: actor.id, effectId: f.key, name: f.name, reason: 'used' }]);
    if (f.resource) events.push({ type: 'feature_used', actorId: actor.id, feature: f.resource, remaining: resourceLeft(actor, f.resource) - 1 });
    if (Object.keys(e.effect).length) events.push({ type: 'effect_added', targetId: actor.id, effect: boyutluEtki(state, actor, selfEffectOf(state, actor, f, e)).effect });
    if (e.tempHp) events.push({ type: 'temp_hp', targetId: actor.id, amount: e.tempHp, label: f.name });
    if (e.dash) events.push({ type: 'dashed', actorId: actor.id });
    return finish(state, events);
  }
  if (e.kind === 'shadowMerge') {
    events.push({ type: 'effect_added', targetId: actor.id, effect: { id: 'merge-with-shadows', name: f.name, sourceId: actor.id, grants: ['Invisible'], breakOnAnyAct: true, icon: '🌑' } });
    return finish(state, events);
  }
  if (e.kind === 'sanctuary') {
    const to = cmd.to as Offset;
    const hexes = withinRange(to, e.radius, sizeOf(state));
    const live = sanctuaryOf(state, actor, f.key);
    if (live) {
      events.push({ type: 'zone_moved', zoneId: live.id, hexes, center: to });
      return finish(state, events);
    }
    events.push(spend(actor, payment(actor, f) as { resource: string; cost: number }));
    events.push({ type: 'zone_created', zone: {
      id: `feature:${f.key}:${actor.id}:${state.round}`, spellId: `feature:${f.key}`, name: f.name, casterId: actor.id, side: actor.side,
      dc: 0, slotLevel: 0, hexes, center: to, until: state.round + e.rounds - 1,
      spec: { coverFor: 'allies', resist: wardOf(actor), color: '#5fbf5f', icon: '🌿' },
      // Görev B94 (A2, sürüm 94+): "until you have the Incapacitated condition or die" (`sourceDown`).
      ...(b94On(state) ? { endsIfCasterDown: true } : {}),
    } });
    return finish(state, events);
  }
  return fail('Bilinmeyen özellik.');
}

/** Nature's Ward direnci: Land türü işaretinden (Arid fire, Polar cold, Temperate lightning, Tropical poison). */
function wardOf(actor: Combatant): string[] {
  const land: Record<string, string> = { 'land-arid': 'fire', 'land-polar': 'cold', 'land-temperate': 'lightning', 'land-tropical': 'poison' };
  const t = (actor.traits ?? []).map((x) => land[x]).find(Boolean);
  return t ? [t] : ['fire', 'cold', 'lightning', 'poison'].filter((x) => actor.resistances.includes(x)).slice(0, 1);
}

/**
 * Hurl Through Hell (Fiend 14): saldırı isabetinde (uzun dinlenmede bir; kaynak `hurlThroughHell`) hedef CHA save
 * (büyü DC'si); başarısızsa Fiend değilse 8d10 Psychic ve büyücünün sonraki turunun sonuna dek Incapacitated
 * (SRD: cehennemde savrulur; burada yerinde Incapacitated). Yapay zekâ ve oyuncu için kendiliğinden (öneri: hep).
 */
export function hurlEvents(state: BattleState, actor: Combatant, target: Combatant, rng: Rng): BattleEvent[] {
  if (!on(state) || !actor.traits?.includes('hurl-through-hell') || target.hp <= 0) return [];
  const v104 = karar104On(state);
  // Görev KARAR104-KALAN A6 (104+, SRD 5.2.1 s. 76): "Once per turn … you can try"; kullanım yoksa "expend a Pact Magic spell slot
  // (no action required) to restore your use". Oyuncuya sorulur (tetik `choice`); öneri: kullanım varsa kullan (eski otomatik
  // davranış), yalnız slotla ödenecekse kullanma (sim ve "Sor" dışı ayar eskisiyle aynı). 103: her isabette kendiliğinden.
  if (v104 && actor.traitTurns?.[HURL] === turnKey(state)) return [];
  const left = resourceLeft(actor, 'hurlThroughHell');
  const slot = v104 && left <= 0 ? actor.spellSlots.findIndex((n) => n > 0) : -1;
  if (left <= 0 && slot < 0) return [];
  if (v104) {
    const pick = askChoice(rng, { actorId: actor.id, sourceId: target.id, label: `Hurl Through Hell: ${target.name}`,
      options: [{ id: left > 0 ? 'hurl' : 'hurl-slot', label: left > 0 ? 'hurl' : 'hurl-slot' }], suggested: left > 0 ? 'hurl' : null });
    if (!pick) return [];
  }
  const dc = actor.spellSaveDc ?? 8 + actor.proficiency + actor.modifiers.cha;
  const events: BattleEvent[] = left > 0
    ? [{ type: 'feature_used', actorId: actor.id, feature: 'hurlThroughHell', remaining: left - 1 }]
    // Slot harcanır, kullanım geri gelir ve aynı anda harcanır (kaynak 0'da kalır).
    : [{ type: 'slot_spent', actorId: actor.id, level: slot + 1, remaining: (actor.spellSlots[slot] ?? 1) - 1 }];
  if (v104) events.push({ type: 'trait_turn', actorId: actor.id, trait: HURL, key: turnKey(state) });
  const save = resolveSave({ extra: saveDice(target, 'cha'), modifier: target.saves.cha, dc, mode: saveMode('normal', target, 'cha', actor) }, rollTag(rng, { by: target.id }));
  const fiend = target.creatureType?.toLowerCase() === 'fiend';
  const d = !save.success && !fiend ? rollDice('8d10', rollTag(rng, { kind: 'damage', by: actor.id })) : { rolls: [] as number[], total: 0 };
  const adj = d.total > 0 ? adjustDamage(d.total, 'psychic', damageProfile(target)) : { amount: 0, note: null };
  const fx = damageEffects(tepkisiBitti(state, target, save.extra), adj.amount, 'psychic', false, rng, undefined, tekParca(d.total, adj.amount, 'psychic'));
  events.push({
    type: 'save_resolved', actorId: actor.id, targetId: target.id, label: 'Hurl Through Hell', ability: 'cha', dc, mode: 'normal', reasons: [],
    d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
    damageRolls: d.rolls, rawDamage: d.total, appliedDamage: adj.amount, damageType: 'psychic', damageNote: adj.note,
    targetHpAfter: fx.hpAfter, effects: fx.effects, conditionsAdded: [], ...(save.extra ? { bonusDice: save.extra } : {}),
  });
  // Görev KARAR104-KALAN A6 (104+, "the target disappears … Incapacitated until the end of your next turn, when it returns to the
  // space it previously occupied or the nearest unoccupied space"): Banishment gibi savaştan geçici çıkış (hedef alınamaz,
  // altıgeni boş; dönüşte dolu altıgende kalmaz `unstack`). 103: yerinde Incapacitated.
  if (!save.success && fx.hpAfter > 0 && v104) {
    events.push({ type: 'effect_added', targetId: target.id, effect: { id: `${HURL}:${actor.id}`, name: 'Hurl Through Hell', sourceId: actor.id,
      banished: true, ethereal: true, grants: ['Incapacitated'], endAfterSourceTurn: state.round, until: state.round + 2, icon: '🔥' } });
  } else if (!save.success && fx.hpAfter > 0) events.push(timedCondition(state, target.id, { condition: 'Incapacitated', owner: 'source', end: 'turnEnd' }, actor.id, 'Hurl Through Hell'));
  return events;
}
const HURL = 'hurl-through-hell';
/** `economy.ts` `turnKey` ile aynı (döngüsel içe aktarma olmasın diye burada). */
const turnKey = (state: BattleState) => `${state.round}:${state.turnIndex}${state.timeStopTurn ? `:t${state.timeStopTurn}` : ''}`;

// ------------------------------------------------------------------ Overchannel (Evoker 14)

const OVER_RES = 'overchannel';
const OVER_MAX = 10;

/** Overchannel denetimi: Wizard büyüsü, 1–5. seviye slot, hasar veren; sorun yoksa null. */
export function overchannelProblem(state: BattleState, actor: Combatant, spell: { level: number; classes?: string[]; mechanics: { damage?: string } }, slotLevel: number, free?: boolean): string | null {
  if (!on(state)) return 'Overchannel bu kural sürümünde ya da Game Master ayarında kapalı.';
  if (!actor.traits?.includes('overchannel')) return 'Overchannel yok.';
  if (!spell.classes?.includes('Wiz')) return 'Overchannel yalnızca Wizard büyülerinde.';
  if (spell.level < 1 || slotLevel > 5 || free) return 'Overchannel 1–5. seviye slotla yapılan büyüde.';
  if (!spell.mechanics.damage) return 'Overchannel hasar veren büyüde.';
  return null;
}

/**
 * Overchannel zar kancası: bu büyücünün hasar zarları en yüksek yüzle gelir (manuel zar istenmez); diğer zarlar
 * (save, saldırı) olduğu gibi (varsa üst kancaya, yoksa Rng'den).
 */
export function overchannelRng(rng: Rng, actorId: string): Rng {
  const parent = (rng as Rng & { dice?: (r: { sides: number; count: number; kind?: string; by?: string }) => number[] }).dice;
  const wrapped = (() => rng()) as Rng & { dice?: unknown; react?: unknown };
  wrapped.dice = (req: { sides: number; count: number; kind?: string; by?: string }) => {
    if (req.kind === 'damage' && req.by === actorId) return Array.from({ length: req.count }, () => req.sides);
    if (parent) return parent(req);
    return Array.from({ length: req.count }, () => Math.floor(rng() * req.sides) + 1);
  };
  const react = (rng as Rng & { react?: unknown }).react;
  if (react) wrapped.react = react;
  return wrapped;
}

/** Kullanım kaydı ve ikinci kullanımdan sonra nekrotik bedel (direnç ve bağışıklık yok sayılır). */
export function overchannelAfter(state: BattleState, actor: Combatant, slotLevel: number, rng: Rng): BattleEvent[] {
  const left = resourceLeft(actor, OVER_RES);
  const n = OVER_MAX - left + 1;
  const events: BattleEvent[] = [{ type: 'feature_used', actorId: actor.id, feature: OVER_RES, remaining: Math.max(0, left - 1) }];
  if (n >= 2 && actor.hp > 0) {
    const d = rollDice(`${n * slotLevel}d12`, rollTag(rng, { kind: 'damage', by: actor.id }));
    const fx = damageEffects(actor, d.total, 'necrotic', false, rng);
    events.push({ type: 'effect_tick', targetId: actor.id, effectId: OVER_RES, name: 'Overchannel', damageRolls: d.rolls, appliedDamage: d.total,
      damageType: 'necrotic', targetHpAfter: fx.hpAfter, effects: fx.effects });
  }
  return events;
}

/**
 * Görev KARAR104-KALAN A6 (104+): `choice: 'end'` bu tur Unarmed Strike isabeti olsa da titreşimi bitirir (kurmaz). 103'te isabet
 * varken komut hep kurar.
 */
export const palmEnding = (state: BattleState, choice?: string): boolean => karar104On(state) && choice === 'end';

/** Quivering Palm'ı kuran isabet: 97+ (Görev B95-B, bizim alt sınıf metni "Unarmed Strike isabetinde") yalnız Unarmed Strike; eskide Martial Arts isabeti. */
function palmHit(actor: Combatant): boolean {
  const hit = actor.economy.meleeHit;
  return actor.sinif97 ? !!hit?.unarmed : !!hit?.martialArts;
}
