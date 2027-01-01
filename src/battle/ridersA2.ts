/**
 * Kuyruk A2: canavar saldırı eklerinin bağlanması (yalnız veri bağlama; yeni mekanik yok). Kural sürümü 30+ (`ridersA2On`);
 * eski kayıt ve replay eski davranışla oynar. Veri `data/canavar-ekleri-a2.json` (anahtar `<canavar>:<saldırı>`).
 * Mevcut sistemlere bağlanır: süreli durum sayacı (`makeTimer`: saveEnds, escalate, wakeOnDamage, dot), K53 zorla hareket
 * (`forcedMove`, çarpma ev kuralı `carpmaHasari` kendiliğinden), süren etkiler (`slowed`, `noReactions`, `speedMult`,
 * `speedFt`, `damagePenalty`, `repeatSave`, `grants`, `sourceTurnDamage`, `ongoing`, `noHeal`, `firstRoll`…), yutma yolu
 * (`swallowedBy`, monsterAbilities.ts) ve Corrosive Form cezası (`corroded`). Çağrı yeri `riderConditionEvents` (isabet,
 * tek hedefli save ve alan save'i yolları) ve hasar eklentisi için `withA2Extras`/`a2AreaDamage`. Saf.
 */
import { cagriliYoldas } from './dudukSurum';
import { nefesKipOn } from './nefesKipSurum';
import { imzaSilahEvents } from './imzaSilahEtki';
import { imzaSilahOfKey } from './imzaSilah';
import { omegaNoHealDropped } from './gemImzaCore';
import { hexToFt } from '../rules/hexScale';
import { gucOf } from './katalog109Data';
import { karar104On } from './karar104Surum';
import { yakindaOn } from './yakindaSurum';
import { ws92On } from './ws92Surum';
import data from '../../data/canavar-ekleri-a2.json';
import type { Ability } from '../rules/abilities';
import { distance, type Offset } from '../rules/hex';
import type { Rng } from '../rules/dice';
import { resolveSave } from '../rules/attack';
import { rollTag } from '../rules/dice';
import { autoFailsStrDexSave } from '../rules/conditions';
import { saveDice } from './effectDice';
import { makeTimer, saveMode, type Spec } from './durations';
import { chargeHolds, fitsSize } from './grapple';
import { damageEffect, saveEffect } from './maprules';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import { cmpCode } from '../rules/order';
import { isTargetable } from './common';
import { forcedMove } from './motion';
import { applyEvents } from './reduce';
import { ruleVersion } from './ruleVersion';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';
import { saveVs } from './te99Surum';
import { uzak166 } from './mesafe166';

/** A2 eklerinin kural sürümü. */
export const RIDERS_A2_VERSION = 30;
export const ridersA2On = (s: Pick<BattleState, 'kuralSurumu'>): boolean => ruleVersion(s) >= RIDERS_A2_VERSION;

type Part = { dice: string; type: string };
type Duration = 'ownTurnEnd' | 'ownTurnStart' | 'sourceTurnStart' | 'grapple' | `rounds:${number}`;
type EffectSpec = Partial<ActiveEffect> & { name: string; sure: Duration; unique?: boolean; replaceOwn?: boolean;
  /** Görev METIN-DUZELT PR B: düzeltmeden önceki süre (`surum` altındaki savaş eskisi gibi). */ sureEski?: { surum: number; sure: Duration } };
export interface A2Spec {
  conditions?: Array<Spec & { condition: string }>;
  conditionSave?: { ability: Ability; dc: number };
  /** `charge` (YAKINDA-SIFIR Tur 7, 136+): yalnız en az bu kadar ft düz hücumla vurunca (Battering Ram: Push); 135 ve altında hiç. */
  push?: { mode: 'push' | 'pull'; ft: number; maxSize?: string; adjacent?: boolean; charge?: number; /** Ses dalgası (METIN-DUZELT PR F, 209: `sesItmez` olan kımıldamaz). */ ses?: true };
  effect?: EffectSpec;
  /**
   * Görev KOZMIK-IKI (230+ verisi): `effect` önce kurtulma ister (başarıda etki yok; etki zaten üstündeyse zar atılmaz) ve aynı saldıranın
   * bu etkisi aynı anda en çok `enCok` canlıda durur (sınır doluysa zar atılmaz; Yüz Alma).
   */
  effectSave?: { ability: Ability; dc: number };
  enCok?: number;
  self?: EffectSpec;
  extra?: Part[];
  areaDamage?: Part;
  kill?: { hpAtMost: number; dies?: boolean; else?: Part & { dice2?: string; type2?: string } };
  zeroHp?: { dies?: boolean; /** NEFES-IKI-KIP (171+): beden kalmaz (atomlarına ayrılır). */ bedensiz?: boolean; stable?: boolean; conditions?: Array<Spec & { condition: string }> };
  swallow?: { dice: string; type: string; escapeDamage: number; escapeDc: number; maxSize?: string; grappledOnly?: boolean; escapeCheck?: number;
    /** Görev KATALOG-GUC-TAM (109; yalnız katalog `ekler`): ikinci tur başı hasarı (Titan: 6d6 psişik). */
    dice2?: string; type2?: string;
    /** Görev KARAR104 (sürüm 104, A3): içine alınan nefes alamaz (Gelatinous Cube Engulf). */
    noBreath?: boolean };
  corrode?: { armor?: boolean; weapon?: boolean };
  /**
   * Görev KARAR104 (sürüm 104, A4): likantrop laneti. Humanoid hedef CON save; başarısızsa lanetli (`lycanthropy` etkisi, savaş
   * sonunda karaktere `lanet` yazılır), başarılıysa bu yaratığın lanetine 24 saat bağışık. KARAR104-KALAN: 0 HP'de Game Master'ın
   * tarafında 10 HP'li canavara dönüşür (`lycanthrope.ts`; SRD "becomes a Werewolf under the GM's control").
   */
  lanet?: { dc: number; kind: string };
  /**
   * Görev KATALOG-GUC-TAM (109; yalnız `data/katalog-gucler.json` `ekler`): hedefin `radiusFt` çevresindeki (hedef dahil) yaratıklar
   * saldırandan uzağa `pushFt` savrulur, isteğe bağlı Prone (Landslide Tail); `dropConc`: hedefin konsantrasyonu biter (Alfa nefesi).
   */
  splash?: { radiusFt: number; pushFt: number; prone?: boolean };
  /** Görev METIN-DUZELT PR B (201+): itilen (fırlatılan) hedefin indiği yerin çevresindekiler de kurtarma zarı atar (Cosmic Fling). */
  inis?: { radiusFt: number; save: { ability: Ability; dc: number }; parts: Part[]; prone?: boolean };
  dropConc?: boolean;
  /** Görev YAKINDA-SIFIR (136): bilgi eki (Sprite Heart Sight: hedefin duyguları günlüğe; `map_note`). */
  bilgi?: 'duygu';
  /** Görev YAKINDA-SIFIR (136): dinlenme laneti (Rakshasa Cursed Touch, Incubus Restless Touch); `kaynakOlunce`: kaynak düşünce biter. */
  dinlenmeLaneti?: { kisa?: boolean; uzun?: boolean; kaynakOlunce?: boolean };
  /** Görev YAKINDA-SIFIR (136): uzun dinlenmeye bağlı hastalık (Otyugh Bite; savaş sonunda Poisoned sürüyorsa karaktere). */
  hastalik?: { ad: string; dc: number; zar: string };
  /** Görev YAKINDA-SIFIR (136): Humanoid bu saldırıyla 0 HP'ye düşerse ölümünde bu canavar olarak kalkar (Vampire Bite). */
  vampirTohumu?: string;
  /** Görev YAKINDA-SIFIR (136): giyilmeyen yanıcı nesneye isabet onu tutuşturur (Hurl Flame; `objects.ts`). */
  tutustur?: boolean;
  tur: string;
  /** Görev WS92: bu kural sürümünden itibaren (yoksa A2'den beri). */
  surum?: number;
  not_?: string;
  kalan?: string;
}
export const A2_RIDERS = (data as unknown as { ekler: Record<string, A2Spec> }).ekler;

export function a2Of(state: Pick<BattleState, 'kuralSurumu'>, monsterId: string | undefined, attackName: string): A2Spec | undefined {
  const a0 = monsterId && ridersA2On(state) ? A2_RIDERS[`${monsterId}:${attackName}`] : undefined;
  // Görev KATALOG-GUC-TAM (109+): katalog canavarlarının A2 ekleri `data/katalog-gucler.json` `ekler` (aynı biçim).
  const k0 = gucOf(state, monsterId)?.ekler?.[attackName] as A2Spec | undefined;
  // Görev GEM-IMZA-HAREKET (130+): Omega nefesinin iyileşme engeli Gamma'nın imzasına taşındı (yalnız en yüksek can düşüşü kalır).
  const k = k0?.effect?.noHeal && omegaNoHealDropped(state, monsterId) ? (({ effect: _e, ...r }) => r as A2Spec)(k0) : k0;
  const a = k ? { ...(a0 ?? {}), ...k } as A2Spec : a0;
  // Görev WS92: sonradan eklenen ek, kaydındaki kural sürümünden önceki savaşta yok sayılır (`surum`).
  return a && (a.surum ?? 0) > ruleVersion(state) ? undefined : a;
}

/**
 * Görev YAKINDA-SIFIR: saldırının eki motorda bağlı mı (A2/katalog eki, katalog alan bırakma ya da save eki). Bağlıysa günlük
 * "ek etki uygulanmadı" demez (`ui/log.ts` `riderPart`); kalan kısım veride `kalan`.
 */
export function riderHandled(state: Pick<BattleState, 'kuralSurumu'>, monsterId: string | undefined, attackName: string): boolean {
  if (!monsterId) return false;
  if (a2Of(state, monsterId, attackName)) return true;
  const g = gucOf(state, monsterId) as { alanBirak?: Record<string, unknown>; saveEk?: Record<string, unknown> } | undefined;
  return !!(g?.alanBirak?.[attackName] || g?.saveEk?.[attackName]);
}

/** İsabette ek hasar (rider `extra`'sına eklenir); sürüm 30 altında aynen döner. */
export function withA2Extras<T extends { extra?: Part[] }>(state: Pick<BattleState, 'kuralSurumu'>, spec: T | undefined, monsterId: string | undefined, attackName: string): T | undefined {
  const a = a2Of(state, monsterId, attackName);
  if (!a?.extra?.length) return spec;
  return { ...(spec ?? ({ status: 'uygulandı' } as unknown as T)), extra: [...(spec?.extra ?? []), ...a.extra] };
}

/** Hasarsız save saldırısına hasar (Yarı-Ejderha nefesi). */
export const a2AreaDamage = (state: Pick<BattleState, 'kuralSurumu'>, monsterId: string | undefined, attackName: string): Part | undefined =>
  a2Of(state, monsterId, attackName)?.areaDamage;

const PARTY_LIKE = (c: Combatant) => !c.monsterId || c.side === 'party';

/** Süren etki: süre ifadesi `sure` → bitiş alanları. */
function effectOf(state: BattleState, actor: Combatant, attackName: string, spec: EffectSpec, idFor: string): ActiveEffect {
  const { sure: sure0, sureEski, unique: _u, replaceOwn: _r, noBreath, ...rest } = spec;
  const sure = sureEski && ruleVersion(state) < sureEski.surum ? sureEski.sure : sure0;
  const dur: Partial<ActiveEffect> = sure === 'ownTurnEnd' ? { untilOwnTurnEnd: true, until: state.round + 2 }
    : sure === 'ownTurnStart' ? { untilOwnTurnStart: true, until: state.round + 2 }
    : sure === 'sourceTurnStart' ? { untilSourceTurn: true, until: state.round + 2 }
      : sure === 'grapple' ? { whileGrappledBy: actor.id, until: state.round + 14400 }
        : { until: state.round + Number(sure.slice(7)) };
  // Görev KARAR104 (sürüm 104, A3): "is suffocating" (Smother, Whelm): nefes alamaz.
  return { ...rest, ...(noBreath && karar104On(state) ? { noBreath } : {}), id: idFor, sourceId: actor.id, ...dur, name: `${actor.name}: ${spec.name ?? attackName}` } as ActiveEffect;
}

function saveFails(target: Combatant, save: { ability: Ability; dc: number }, rng: Rng, out: BattleEvent[], condition: string): boolean {
  const r = resolveSave({ extra: saveDice(target, save.ability), modifier: target.saves[save.ability], dc: save.dc, mode: saveMode('normal', target, save.ability, undefined, { against: [condition] }), ...saveVs(target, [condition]),
    autoFail: (save.ability === 'str' || save.ability === 'dex') && autoFailsStrDexSave(target.conditions) }, rollTag(rng, { by: target.id }));
  out.push({ type: 'condition_save', targetId: target.id, condition, ability: save.ability, dc: save.dc, d20: r.d20?.rolls ?? [], total: r.total ?? 0, success: r.success, ...(r.extra ? { bonusDice: r.extra } : {}) });
  return !r.success;
}

/** Görev KARAR104 (sürüm 104, A4): oyuncu karakteri (türü yazılmamış) ve Humanoid canavar Humanoid sayılır; biçimdeki (Beast) değil. */
const humanoid = (c: Combatant): boolean => (c.creatureType ? c.creatureType.toLowerCase() === 'humanoid' : !c.monsterId);
export const LYCANTHROPY_ID = 'likantropi';
const lycImmuneId = (sourceId: string) => `likantropi-bagisik:${sourceId}`;

function lycanthropyEvents(state: BattleState, actor: Combatant, target: Combatant, lanet: { dc: number; kind: string }, rng: Rng): BattleEvent[] {
  if (target.life === 'dead' || !humanoid(target) || target.effects?.some((e) => e.lycanthropy || e.id === lycImmuneId(actor.id))) return [];
  const out: BattleEvent[] = [];
  if (saveFails(target, { ability: 'con', dc: lanet.dc }, rng, out, 'Likantropi')) {
    out.push({ type: 'effect_added', targetId: target.id, effect: { id: LYCANTHROPY_ID, name: `Likantropi (${actor.name})`, sourceId: actor.id, until: state.round + 1_000_000, lycanthropy: lanet.kind } });
  } else {
    // SRD: "Success: The target is immune to this <kind>'s curse for 24 hours."
    out.push({ type: 'effect_added', targetId: target.id, effect: { id: lycImmuneId(actor.id), name: `Lanete bağışık (${actor.name})`, sourceId: actor.id, until: state.round + 14400 } });
  }
  return out;
}

/** Görev YAKINDA-SIFIR (136): hedefin görünen duygusu (Heart Sight; durumlardan ve candan). */
function emotionOf(t: Combatant): string {
  if (t.conditions.includes('Frightened')) return 'korku';
  if (t.conditions.includes('Charmed')) return 'hayranlık';
  if (t.hp <= 0) return 'çaresizlik';
  if (t.hp * 2 <= t.maxHp) return 'acı ve öfke';
  return 'kararlılık';
}

function yakindaA2Events(state: BattleState, actor: Combatant, target: Combatant, a: A2Spec): BattleEvent[] {
  const out: BattleEvent[] = [];
  if (a.bilgi === 'duygu') out.push({ type: 'map_note', text: `${actor.name}, ${target.name} adlı yaratığın duygularını okur: ${emotionOf(target)}.` });
  if (a.dinlenmeLaneti && target.life !== 'dead' && !target.effects?.some((e) => e.restCurse && (e.restCurse.uzun || !a.dinlenmeLaneti?.uzun))) {
    const l = a.dinlenmeLaneti;
    out.push({ type: 'effect_added', targetId: target.id, effect: { id: `lanet:dinlenme:${actor.id}`, name: `${actor.name}: lanet (dinlenme yok)`, sourceId: actor.id,
      until: state.round + 1_000_000, curse: true, restCurse: { ...(l.kisa ? { kisa: true } : {}), ...(l.uzun ? { uzun: true } : {}) },
      ...(l.kaynakOlunce ? { endsIfSourceDown: true } : {}), icon: '☠' } as ActiveEffect });
  }
  if (a.hastalik && target.hp > 0 && PARTY_LIKE(target) && !target.effects?.some((e) => e.hastalik)) {
    out.push({ type: 'effect_added', targetId: target.id, effect: { id: 'hastalik', name: `${a.hastalik.ad}: zehir`, sourceId: actor.id, until: state.round + 1_000_000, hastalik: { ...a.hastalik } } });
  }
  if (a.vampirTohumu && target.hp <= 0 && target.life !== 'dead' && humanoid(target) && !target.effects?.some((e) => e.vampir)) {
    out.push({ type: 'effect_added', targetId: target.id, effect: { id: 'vampir', name: `${actor.name}: vampir ısırığı`, sourceId: actor.id, until: state.round + 1_000_000,
      vampir: { canavar: a.vampirTohumu, tur: state.round } } });
  }
  return out;
}

/** Zırhlı mı (yaklaşım: canavar giydiği zırh sayılmaz; karakterde AC > 10 + DEX). */
const armored = (c: Combatant): boolean => PARTY_LIKE(c) && c.ac > 10 + (c.modifiers?.dex ?? 0);

/** 0 HP'de tetiklenen ek (`zeroHp`; bu saldırı düşürdüyse): ölüm ya da Stable + durumlar. */
function zeroHpEvents(state: BattleState, actor: Combatant, target: Combatant, a: A2Spec, label: string): BattleEvent[] {
  const z = a.zeroHp;
  if (!z || target.life === 'dead') return [];
  const out: BattleEvent[] = [];
  if (z.dies) { out.push({ type: 'hp_adjusted', targetId: target.id, hpAfter: 0, life: 'dead', ...(z.bedensiz && nefesKipOn(state) ? { bedensiz: true as const } : {}) }); return out; }
  if (z.stable && PARTY_LIKE(target)) out.push({ type: 'life_restored', targetId: target.id, hpAfter: 0, life: 'stable', label });
  for (const c of z.conditions ?? []) {
    out.push({ type: 'condition_changed', targetId: target.id, condition: c.condition, present: true, reason: label, sourceId: actor.id,
      timer: makeTimer(state, c, c.condition, actor.id, target.id, label) });
  }
  return out;
}

/** NEFES-IKI-KIP (171+): saldırının yalnız 0 HP eki (ikinci hasar türü düşürünce; öteki ekler ana hasarda işlendi). */
export function a2ZeroHpEvents(state: BattleState, actor: Combatant, target: Combatant, attackName: string, monsterId: string | undefined): BattleEvent[] {
  const a = a2Of(state, monsterId, attackName);
  return a ? zeroHpEvents(state, actor, target, a, `${actor.name}: ${attackName}`) : [];
}

/**
 * Saldırının A2 ekleri (isabette ya da save başarısızken; `target` saldırı sonrası HP'siyle). `riderConditionEvents`
 * çağırır (0 HP'de de: `zeroHp`).
 */
export function a2Events(state: BattleState, actor: Combatant, target: Combatant, attackName: string, rng: Rng, monsterId: string | undefined = actor.monsterId,
  /** Görev GEM-TAM Faz 2 (134+): imza nefesinin kademeyle ölçeklenmiş eki (`gemTam2Breath.ts`); yoksa veriden. */
  override?: A2Spec): BattleEvent[] {
  // Görev MAHSER-YOL-A PR2: imza silahının isabet etkisi (turda bir).
  if (monsterId && imzaSilahOfKey(monsterId)) return imzaSilahEvents(state, actor, target, monsterId, rng, (t, save, o, condition) => saveFails(t, save, rng, o, condition));
  const a = override ?? a2Of(state, monsterId, attackName);
  if (!a) return [];
  const out: BattleEvent[] = [];
  const label = `${actor.name}: ${attackName}`;
  const key = `a2:${monsterId}:${attackName}:${actor.id}`;
  if (a.lanet && karar104On(state)) out.push(...lycanthropyEvents(state, actor, target, a.lanet, rng));
  // Görev YAKINDA-SIFIR (136): bilgi, dinlenme laneti, hastalık işareti, vampir tohumu (0 HP'de de).
  if (yakindaOn(state)) out.push(...yakindaA2Events(state, actor, target, a));
  // 0 HP'de tetiklenen (bu saldırı düşürdüyse): ölüm ya da Stable + durumlar.
  if (target.hp <= 0) {
    out.push(...zeroHpEvents(state, actor, target, a, label));
    return out;
  }
  // HP eşiği (save başarısızken): eşik altındaysa ölür / 0 HP; değilse hasar.
  if (a.kill) {
    if (target.hp <= a.kill.hpAtMost) {
      out.push({ type: 'hp_adjusted', targetId: target.id, hpAfter: 0, life: a.kill.dies || !PARTY_LIKE(target) ? 'dead' : 'dying' });
      return out;
    }
    const e = a.kill.else;
    if (e) {
      const ev = damageEffect(target, 'a2', label, { dice: e.dice, type: e.type }, rng);
      out.push(ev);
      if (e.dice2) out.push(damageEffect(applyEvents(state, [ev]).combatants[target.id] as Combatant, 'a2', label, { dice: e.dice2, type: e.type2 ?? e.type }, rng));
    }
  }
  // Süreli durumlar (sayaç; isteğe bağlı önce save).
  if (a.conditions?.length) {
    const ok = !a.conditionSave || saveFails(target, a.conditionSave, rng, out, a.conditions[0]!.condition);
    if (ok) {
      for (const c of a.conditions) {
        out.push({ type: 'condition_changed', targetId: target.id, condition: c.condition, present: true, reason: label, sourceId: actor.id,
          timer: makeTimer(state, c, c.condition, actor.id, target.id, label) });
      }
    }
  }
  // Süren etki (hedef) ve saldıranın kendine etkisi.
  const doluMu = a.enCok !== undefined && Object.values(state.combatants).filter((o) => o.life !== 'dead' && o.effects?.some((e) => e.id === key)).length >= a.enCok;
  if (a.effect && !doluMu && !(a.effect.unique && target.effects?.some((e) => e.id.startsWith(`a2:${monsterId}:${attackName}:`) || e.name.endsWith(`: ${a.effect?.name}`)))
    && (!a.effectSave || saveFails(target, a.effectSave, rng, out, a.effect.name))) {
    if (a.effect.replaceOwn) {
      for (const o of Object.values(state.combatants)) {
        const prev = o.effects?.find((e) => e.id === key);
        if (prev && o.id !== target.id) out.push({ type: 'effect_ended', targetId: o.id, effectId: prev.id, name: prev.name, reason: 'expired' });
      }
    }
    out.push({ type: 'effect_added', targetId: target.id, effect: effectOf(state, actor, attackName, a.effect, key) });
  }
  if (a.self) out.push({ type: 'effect_added', targetId: actor.id, effect: effectOf(state, actor, attackName, a.self, `${key}:self`) });
  // Yutma (yutma yolu; yalnızca boyut ve gerekiyorsa yakaladığı hedef).
  if (a.swallow && fitsSize(target, a.swallow.maxSize) && (!a.swallow.grappledOnly || target.grapple?.by === actor.id) && !target.effects?.some((e) => e.swallowedBy)) {
    const s = a.swallow;
    if (target.grapple) out.push({ type: 'grapple_ended', targetId: target.id, reason: label });
    out.push({ type: 'effect_added', targetId: target.id, effect: { id: `swallow:${actor.id}:${target.id}`, name: `${attackName} (${actor.name})`, sourceId: actor.id, swallowedBy: actor.id,
      grants: ['Blinded', 'Restrained'], until: state.round + 6000, swallow: { dice: s.dice, type: s.type, escapeDamage: s.escapeDamage, escapeDc: s.escapeDc,
        ...(s.dice2 ? { dice2: s.dice2, type2: s.type2 ?? s.type } : {}),
        // Görev WS92 (92+): yutulan midede (konum yutanınki, Total Cover).
        ...(ws92On(state) ? { inside: true } : {}) },
      ...(s.escapeCheck ? { escapeCheck: { dc: s.escapeCheck } } : {}),
      ...(s.noBreath && karar104On(state) ? { noBreath: true as const } : {}) } as ActiveEffect });
  }
  // Aşındırma: zırh AC −1 (AC 10'a dek) ya da silah saldırısı −1 (−5'e dek; Corrosive Form yolu).
  if (a.corrode) {
    if (a.corrode.armor && armored(target)) {
      const id = `a2:corrode-armor:${target.id}`;
      const cur = target.effects?.find((e) => e.id === id)?.ac ?? 0;
      if (target.ac + cur > 10) out.push({ type: 'effect_added', targetId: target.id, effect: { id, name: 'Aşınmış zırh', sourceId: actor.id, ac: cur - 1, until: state.round + 14400 } });
    } else if (a.corrode.weapon) {
      const w = target.attacks?.[0];
      const wkey = (w as { weaponId?: string } | undefined)?.weaponId ?? w?.name;
      if (wkey) {
        const cur = target.effects?.find((e) => e.id === `corrode:${target.id}`)?.corroded ?? {};
        out.push({ type: 'effect_added', targetId: target.id, effect: { id: `corrode:${target.id}`, name: 'Paslanmış silah', sourceId: actor.id, until: 1e9, corroded: { ...cur, [wkey]: Math.min(5, (cur[wkey] ?? 0) + 1) } } });
      }
    }
  }
  if (a.dropConc && target.concentration) out.push({ type: 'concentration_ended', actorId: target.id, label });
  if (a.splash && target.pos && actor.pos) {
    const sp = a.splash;
    const center = target.pos;
    // Görev YOLDAS-DUDUK: çağrılan yoldaşın savuruşu dosta değmez.
    const dost = cagriliYoldas(actor);
    const hit = Object.values(state.combatants).filter((o) => o.id !== actor.id && !(dost && o.side === actor.side) && o.hp > 0 && o.pos && !o.summon?.gone && hexToFt(uzak166(state, o, center), state) <= sp.radiusFt);
    for (const o of hit) {
      const cur = applyEvents(state, out);
      out.push(...forcedMove(cur, o.id, 'push', sp.pushFt, actor.id, rng, { origin: actor.pos }));
      if (sp.prone && !o.conditions.includes('Prone')) out.push({ type: 'condition_changed', targetId: o.id, condition: 'Prone', present: true, reason: label });
    }
  }
  // İtme/çekme (K53 forcedMove; çarpma ev kuralı kendiliğinden). Çekmede `adjacent`: bitişiğe dek.
  if (a.push && fitsSize(target, a.push.maxSize) && target.pos && actor.pos
    && (a.push.charge === undefined || (yakindaOn(state) && chargeHolds(actor, target, a.push.charge, state)))) {
    const cur = applyEvents(state, out);
    const p = a.push;
    const feet = p.adjacent ? Math.max(0, hexToFt(distance(actor.pos, target.pos as Offset) - 1, state)) : p.ft;
    if (feet > 0) out.push(...forcedMove(cur, target.id, p.mode, feet, actor.id, rng, { origin: actor.pos, ...(p.ses ? { ses: true } : {}) }));
    if (a.inis && metinDuzelt2On(state)) out.push(...inisEvents(applyEvents(state, out), actor, target.id, a.inis, label, rng));
  }
  return out;
}

/** Fırlatılanın indiği yerin çevresi (`inis`): fırlatan ve fırlatılan dışında herkes kurtarma zarı atar; başarıda yarı hasar, Prone yok. */
function inisEvents(state: BattleState, actor: Combatant, thrownId: string, sp: NonNullable<A2Spec['inis']>, label: string, rng: Rng): BattleEvent[] {
  const at = state.combatants[thrownId]?.pos;
  if (!at) return [];
  const out: BattleEvent[] = [];
  const near = Object.values(state.combatants).filter((o) => o.id !== actor.id && o.id !== thrownId && o.hp > 0 && o.pos && isTargetable(o) && hexToFt(uzak166(state, o, at), state) <= sp.radiusFt)
    .sort((x, y) => cmpCode(x.id, y.id));
  for (const o of near) {
    const [ana, ...ek] = sp.parts;
    const ev = saveEffect(o, 'a2', `${label} (iniş)`, sp.save.ability, sp.save.dc, rng, { ...(ana ? { hit: { dice: ana.dice, type: ana.type, halfOnSave: true } } : {}), ...(sp.prone ? { onFailCondition: 'Prone' } : {}) });
    out.push(ev);
    const ok = ev.type === 'map_effect' && !!ev.roll?.success;
    for (const p of ek) {
      const cur = applyEvents(state, out).combatants[o.id] as Combatant;
      if (cur.hp <= 0) break;
      const h = damageEffect(cur, 'a2', `${label} (${p.type})`, { dice: p.dice, type: p.type }, rng);
      if (ok && h.type === 'map_effect' && h.damage) {
        const half = Math.floor(h.damage.applied / 2);
        h.hpAfter = Math.max(0, cur.hp - half);
        h.damage = { ...h.damage, applied: half };
      }
      out.push(h);
    }
  }
  return out;
}
