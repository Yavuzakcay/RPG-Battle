/**
 * Kuyruk K48 Adım C: Karadul Çemberi (özgün Druid alt sınıfı), EV KURALI (`data/karadul.json`; ev kuralı
 * `karadulCemberi`, varsayılan kapalı; kural sürümü `surum`; Görev AS2: 78+ ev kuralı yok, hep açık). Wild Shape alt sınıf seçilince düşer (`replaces`,
 * `gainedFeatures`); savaşta (kural açıkken) yerine:
 * - Büyüleyici Bakış (`ev:karadul/gaze`, eylem; 6+ bonus eylem): menzildeki Humanoid/Monstrosity WIS save ya da Charmed
 *   (`charm`: büyüleyene saldıramaz; büyüleyenin tarafı saldırır ya da zarar verirse biter). En çok CHA kadar hedef.
 * - Örümcek Biçimi (`ev:karadul/spider`, bonus eylem; gir/bırak): SRD canavar verisinden biçim (`shape_changed`,
 *   `spider`), biçim canı = canavarın HP'si (geçici HP; bitince geri döner), AC canavarın. Skor takası STR↔CHA,
 *   CON↔WIS (insan biçimindeki skorlardan; save'ler yetkinlikle aynı); ısırık = yeterlilik + max(STR, DEX).
 *   Görev KARADUL-BICIM (221+): biçimler Karadul'un kendi kayıtları (`karadulBicim.ts`), Spider Climb ve 60 ft Darkvision ile.
 * - Veshrathul Vidua (`ev:karadul/matriarch`, 221+, 14. seviye; bonus eylem, uzun dinlenmede bir): üç saldırı, Legendary Resistance,
 *   efsanevi eylemler (`boss.ts`).
 * - Karadul Zehri, Tatlı Tuzak, Ağ Duyusu, Son Öpücük: saldırı kancaları (`features.ts`), yalnız ısırıkta.
 * Alt sınıf DC'si 8 + yeterlilik + insan biçimindeki CHA. Kural kapalıyken özellikler savaşta yok. Saf.
 */
import { asilBoyut, boyut3On } from './boyutSurum';
import { bicimYeri } from './boyut';
import { levelIn } from './classLevel';
import { as2On } from './as2Surum';
import data from '../../data/karadul.json';
import { creatureTypeAt } from './srdD1';
import { getMonster, type Monster } from '../data';
import { gap64 } from './adjacency';
import { fail, finish, type CommandResult } from './common';
import { houseRule } from './houseRules';
import { saveDice } from './effectDice';
import { saveMode } from './durations';
import { monsterAvatar } from './avatar';
import { turnKey } from './economy';
import { resolveSave } from '../rules/attack';
import { adjustDamage } from '../rules/damage';
import { isIncapacitated } from '../rules/conditions';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import type { Ability } from '../rules/abilities';
import type { CharacterSheet } from '../rules/stats';
import { resourceLeft, type AttackOption, type BattleEvent, type BattleState, type Combatant, type ExtraDamage, type ShapeStats, type UsableFeature } from './types';
import { hexToFt } from '../rules/hexScale';
import { registerKnowsWhere } from './moduleHooks';
import { metinDuzeltOn } from './metinDuzeltSurum';
import { titresimBilir } from './titresim';
import { BACAK, bicimCani, byLevel, efsaneviYaratik, humanMods, ISIRIK, KARADUL_ANA, karadulBicimOn, karadulDc, orumcekBicimi, type KaradulBicimi } from './karadulBicim';
export { byLevel, karadulDc } from './karadulBicim';

export const KARADUL = data;
export const KARADUL_ID = data.subclass.id;
export const GAZE_KEY = 'ev:karadul/gaze';
export const SPIDER_KEY = 'ev:karadul/spider';
export const ANA_KEY = 'ev:karadul/matriarch';
export const SPIDER_WEAPON = 'karadul:spider';
/** Veshrathul Vidua'nın bacak darbesi (zehir, tuzak ve öpücük işlemez). */
export const BACAK_WEAPON = 'karadul:leg';
const R = data.kaynaklar;

/** Görev AS2: 78+ savaşta hep açık (alt sınıf hep seçilebilir); 21–77 ev kuralı `karadulCemberi` ile (eski kayıt/replay). */
export const karadulOn = (state: Pick<BattleState, 'houseRules' | 'map' | 'kuralSurumu'>): boolean =>
  as2On(state) || ((state.kuralSurumu ?? 1) >= data.surum && houseRule(state, 'karadulCemberi'));

const isKaradul = (c: Combatant) => !!c.features?.some((f) => f.key.startsWith('ev:karadul/'));
/** Ağ Duyusu'nun süren etkisi (savaş başında kurulur). */
const AG_DUYUSU = 'ev:karadul/web-sense';
// Görev METIN-DUZELT (200+): Tremorsense menzilindeki gizlenmiş yaratığın yeri bilinir (ikisi de yere değerken; Ağın Sezgisi gibi).
registerKnowsWhere((state, observer, target) => metinDuzeltOn(state) && !!observer.effects?.some((e) => e.id === AG_DUYUSU) && titresimBilir(state, observer, target));

/** Karakterin Karadul özellikleri (oluşturulurken; kural kapalıysa savaş başında `withKaradul` kaldırır). */
export function karadulFeatures(sheet: CharacterSheet): UsableFeature[] {
  if (sheet.subclassId !== KARADUL_ID || sheet.level < 3) return [];
  const name = (id: string) => data.subclass.features.find((f) => f.id === id)?.name.tr ?? id;
  return [
    { key: GAZE_KEY, name: name('bewitching-gaze'), type: sheet.level >= data.bakis.bonusSeviye ? 'bonus' : 'action', resource: R.bakis, effect: { kind: 'karadulGaze' } },
    { key: SPIDER_KEY, name: name('spider-shape'), type: 'bonus', resource: R.orumcek, effect: { kind: 'karadulSpider' } },
    ...(sheet.level >= KARADUL_ANA.seviye ? [{ key: ANA_KEY, name: name('widow-matriarch'), type: 'bonus' as const, resource: R.ana, effect: { kind: 'karadulSpider' as const, ana: true as const } }] : []),
  ];
}

/** Görev KARADUL-BICIM: 220 ve altındaki savaşta Veshrathul Vidua ve hakkı yok. */
function anasiz(c: Combatant): Combatant {
  const { [R.ana]: _k, ...resources } = c.resources;
  const { [R.ana]: _t, ...caps } = c.resourceCaps ?? {};
  return { ...c, resources, ...(c.resourceCaps ? { resourceCaps: caps } : {}), features: (c.features ?? []).filter((f) => f.key !== ANA_KEY) };
}

/**
 * Savaş başı: kural açıksa Ağ Duyusu (zehir ve Poisoned bağışıklığı; Görev METIN-DUZELT, 200+: 30 ft Tremorsense); kapalıysa Karadul
 * özellikleri kaldırılır.
 */
export function withKaradul(state: BattleState): BattleState {
  const on = karadulOn(state);
  let changed = false;
  const combatants: Record<string, Combatant> = {};
  for (const [id, c0] of Object.entries(state.combatants)) {
    let c = c0;
    if (!isKaradul(c)) { combatants[id] = c; continue; }
    changed = true;
    if (!on) { combatants[id] = anasiz({ ...c, features: (c.features ?? []).filter((f) => !f.key.startsWith('ev:karadul/')) }); continue; }
    if (!karadulBicimOn(state)) c = anasiz(c);
    combatants[id] = levelIn(c, KARADUL_ID) >= data.ag.seviye
      ? { ...c, effects: [...(c.effects ?? []), { id: AG_DUYUSU, name: 'Ağ Duyusu', sourceId: c.id, immune: ['Poisoned'], immuneDamage: ['poison'] }],
        ...(metinDuzeltOn(state) ? { senses: { ...(c.senses ?? {}), tremorsense: Math.max(c.senses?.tremorsense ?? 0, data.ag.titresimFt) } } : {}) }
      : c;
  }
  return changed ? { ...state, combatants } : state;
}

const gazeId = (actor: Combatant) => `karadul:gaze:${actor.id}`;
const charmedBy = (target: Combatant, actor: Combatant) => !!target.effects?.some((e) => e.id === gazeId(actor));
const charmCount = (state: BattleState, actor: Combatant) => Object.values(state.combatants).filter((c) => charmedBy(c, actor)).length;
// Görev D1: tür savaşın kural sürümündeki veriden (85 ve altı: SRD düzeltmesi öncesi).
const typeOf = (state: BattleState, c: Combatant) => (c.monsterId ? creatureTypeAt(c.monsterId, state.kuralSurumu ?? 1) : 'humanoid');

/** Düğmenin verdiği biçim (221+): Veshrathul Vidua ya da Karadul seviyesinin örümcek biçimi. */
export const dugmeBicimi = (actor: Combatant, ana: boolean): KaradulBicimi | undefined => (ana ? KARADUL_ANA : orumcekBicimi(levelIn(actor, KARADUL_ID)));
/** Görev KARADUL-BICIM (221+): düğme yalnız kendi biçimini bırakır; girerken gövdeye yer gerekir (Wild Shape'teki gibi). */
function bicimSorunu(state: BattleState, actor: Combatant, f: UsableFeature, ana: boolean): string | null {
  if (actor.shape?.spider && (actor.shape.form === KARADUL_ANA.id) === ana) return null;
  if (actor.shape) return 'Başka bir biçimdesin.';
  if (isIncapacitated(actor.conditions)) return 'Incapacitated iken biçim değiştirilemez.';
  if (resourceLeft(actor, ana ? R.ana : R.orumcek) <= 0) return ana ? `${f.name}: kullanım kalmadı (uzun dinlenmede yenilenir).` : `${f.name}: kullanım kalmadı (kısa dinlenmede yenilenir).`;
  const b = dugmeBicimi(actor, ana);
  if (!b || levelIn(actor, KARADUL_ID) < b.seviye) return 'Örümcek biçimi bulunamadı.';
  return boyut3On(state) && !bicimYeri(state, actor, b.boyut) ? `${b.tr}: gövdesi buraya sığmıyor.` : null;
}
/** Örümcek Biçimi ya da Veshrathul Vidua'nın gövdesi buraya sığmıyor mu (menüde öğe gizlenmez, nedeni yazar). */
export const karadulSigmaz = (state: BattleState, actor: Combatant, f: UsableFeature): boolean => {
  if (f.effect.kind !== 'karadulSpider' || !karadulBicimOn(state) || !boyut3On(state) || actor.shape) return false;
  const b = dugmeBicimi(actor, !!f.effect.ana);
  return !!b && !bicimYeri(state, actor, b.boyut);
};

export function karadulProblem(state: BattleState, actor: Combatant, f: UsableFeature, targetId?: string): string | null {
  if (!karadulOn(state)) return `${f.name}: Karadul Çemberi ev kuralı kapalı.`;
  if (f.effect.kind === 'karadulSpider') {
    if (karadulBicimOn(state)) return bicimSorunu(state, actor, f, !!f.effect.ana);
    if (actor.shape?.spider) return null;
    if (actor.shape) return 'Başka bir biçimdesin.';
    if (isIncapacitated(actor.conditions)) return 'Incapacitated iken biçim değiştirilemez.';
    if (resourceLeft(actor, R.orumcek) <= 0) return `${f.name}: kullanım kalmadı (kısa dinlenmede yenilenir).`;
    return byLevel(data.orumcek.bicimler, levelIn(actor, KARADUL_ID)) && getMonster(byLevel(data.orumcek.bicimler, levelIn(actor, KARADUL_ID)) as string) ? null : 'Örümcek biçimi bulunamadı.';
  }
  if (resourceLeft(actor, R.bakis) <= 0) return `${f.name}: kullanım kalmadı (uzun dinlenmede yenilenir).`;
  const t = targetId ? state.combatants[targetId] : undefined;
  if (!t || t.hp <= 0 || t.side === actor.side) return 'Bir düşman seç.';
  if (!data.bakis.turler.includes(typeOf(state, t) ?? '')) return `${t.name} Humanoid ya da Monstrosity değil.`;
  if (charmedBy(t, actor)) return `${t.name} zaten büyülenmiş.`;
  if (state.map && (!actor.pos || !t.pos || hexToFt(gap64(state, actor, t), state) > data.bakis.menzilFt)) return `${data.bakis.menzilFt} ft içinde olmalı.`;
  if (charmCount(state, actor) >= Math.max(data.bakis.enAzHedef, humanMods(actor).cha)) return 'Aynı anda büyüleyebileceğin hedef sınırı doldu (CHA).';
  return null;
}

/** Skor takası (insan biçimindeki skorlardan) ve ona göre kurtarmalar; saldırı eki max(STR, DEX). */
function takas(c: Combatant): { mods: Combatant['modifiers']; saves: Combatant['saves']; ek: number } {
  const base = humanMods(c);
  const mods = { ...base };
  for (const [a, b] of data.skorTakasi as Array<[Ability, Ability]>) { mods[a] = base[b]; mods[b] = base[a]; }
  const prevSaves = c.shape?.prev.saves ?? c.saves;
  const saves = { ...prevSaves };
  for (const a of Object.keys(mods) as Ability[]) saves[a] = prevSaves[a] - base[a] + mods[a];
  return { mods, saves, ek: Math.max(mods.str, mods.dex) };
}
const zarli = (zar: string, ek: number): string => `${zar}${ek >= 0 ? '+' : ''}${ek}`;

/**
 * Görev KARADUL-BICIM (221+): Karadul'un kendi biçiminin savaş değerleri. İsabet ve hasar eki eski biçimlerle aynı kuralda. Biçimin
 * canavar parçası (`shape.monster`): kendi direnç, işaret ve duyuların kalır; Spider Climb (duvar ve tavan), en az 60 ft Darkvision,
 * Veshrathul Vidua'da Legendary Resistance. Biçim bitince hepsi geri döner; Veshrath'ın Ethereal hâli de kapanır (`dropEffects`).
 */
export function bicimStats(b: KaradulBicimi, c: Combatant): ShapeStats & { spider: true } {
  const { mods, saves, ek } = takas(c);
  const own = { ...c, ...(c.shape?.prev.mon ?? {}) };
  const secenek = (label: string, zar: string, weaponId: string, reachFt: number): AttackOption => ({
    label, attackBonus: c.proficiency + ek, damage: zarli(zar, ek), damageType: 'piercing', ranged: false, spell: false, reachFt,
    tag: `spider ${label} piercing`.toLowerCase(), weaponId, ...(b.ana ? { beast: { monster: b.id, attack: label } } : {}),
  });
  const izler = `srd19:${c.id}:traits`;
  return {
    form: b.id, name: b.tr, ac: b.ac, speed: b.hiz, fly: 0, size: b.boyut, modifiers: mods, saves, spider: true,
    weaponOptions: [secenek(ISIRIK, b.isirik, SPIDER_WEAPON, 5), ...(b.ana ? [secenek(BACAK, b.ana.bacak.zar, BACAK_WEAPON, b.ana.bacak.erisimFt)] : [])],
    attacksPerAction: b.ana ? Object.values(b.ana.adet).reduce((t, n) => t + n, 0) : 1,
    avatar: { src: b.jeton, bg: '#6b2a2f', label: b.en.split(' ').map((w) => w[0]).join('') },
    monster: {
      resistances: own.resistances, immunities: own.immunities, vulnerabilities: own.vulnerabilities,
      darkvision: Math.max(own.darkvision, data.karanlikGorusFt), ...(own.senses ? { senses: own.senses } : {}),
      packTactics: own.packTactics, traits: own.traits ?? [], bonusActions: own.bonusActions,
      effects: [{ id: izler, name: 'Spider Climb', sourceId: c.id, climb: data.tirmanma }],
      dropEffects: [izler, `mab:${c.id}:ethereal`],
      resources: b.ana ? { legendaryResistance: b.ana.direnc } : {},
      ...(own.burrowFt ? { burrowFt: own.burrowFt } : {}), ...(own.phase ? { phase: own.phase } : {}),
      ...(own.reactions ? { reactions: own.reactions } : {}), ...(own.reactionUses ? { reactionUses: own.reactionUses } : {}),
    },
  };
}

/** 220 ve altı: SRD örümceğinden biçim: AC/hız/boyut canavardan, skorlar takasla, ısırık yeterlilik + max(STR, DEX). */
export function spiderStats(m: Monster, c: Combatant): ShapeStats & { spider: true } {
  const { mods, saves, ek: hitMod } = takas(c);
  const bite = m.attacks.find((a) => a.damageDice && !a.save);
  const die = (bite?.damageDice ?? '1d6').replace(/\s*[+-]\s*\d+$/, '');
  const option: AttackOption = {
    label: `${bite?.name ?? 'Bite'} (${m.name})`, attackBonus: c.proficiency + hitMod, damage: zarli(die, hitMod),
    damageType: bite?.damageType ?? 'piercing', ranged: false, spell: false, reachFt: bite?.reachFt ?? 5,
    tag: `${m.name} bite ${bite?.damageType ?? ''}`.toLowerCase(), weaponId: SPIDER_WEAPON,
  };
  return { form: m.id, name: m.name, ac: m.ac, speed: m.speed, fly: 0, size: m.size ?? asilBoyut(c), modifiers: mods, saves,
    weaponOptions: [option], attacksPerAction: 1, avatar: monsterAvatar(m), spider: true };
}

export function executeKaradul(state: BattleState, actor: Combatant, f: UsableFeature, targetId: string | undefined, rng?: Rng): CommandResult {
  const why = karadulProblem(state, actor, f, targetId);
  if (why) return fail(why);
  if (f.effect.kind === 'karadulSpider') {
    if (actor.shape?.spider) return finish(state, [{ type: 'shape_changed', actorId: actor.id, stats: null, reason: 'bıraktı' }]);
    if (karadulBicimOn(state)) {
      const ana = !!f.effect.ana, b = dugmeBicimi(actor, ana) as KaradulBicimi, kaynak = ana ? R.ana : R.orumcek;
      const at = boyut3On(state) ? bicimYeri(state, actor, b.boyut)?.at : undefined;
      return finish(state, [
        { type: 'feature_used', actorId: actor.id, feature: kaynak, remaining: resourceLeft(actor, kaynak) - 1 },
        { type: 'shape_changed', actorId: actor.id, stats: bicimStats(b, actor), ...(at ? { at } : {}) },
        { type: 'temp_hp', targetId: actor.id, amount: bicimCani(b, levelIn(actor, KARADUL_ID)), label: f.name },
        { type: 'trait_turn', actorId: actor.id, trait: 'karadul-transform', key: turnKey(state) },
      ]);
    }
    const m = getMonster(byLevel(data.orumcek.bicimler, levelIn(actor, KARADUL_ID)) as string) as Monster;
    return finish(state, [
      { type: 'feature_used', actorId: actor.id, feature: R.orumcek, remaining: resourceLeft(actor, R.orumcek) - 1 },
      { type: 'shape_changed', actorId: actor.id, stats: spiderStats(m, actor) },
      { type: 'temp_hp', targetId: actor.id, amount: m.hp, label: f.name },
      { type: 'trait_turn', actorId: actor.id, trait: 'karadul-transform', key: turnKey(state) },
    ]);
  }
  if (!rng) return fail('Zar gerekli.');
  const t = state.combatants[targetId as string] as Combatant;
  const dc = karadulDc(actor);
  const save = resolveSave({ extra: saveDice(t, 'wis'), modifier: t.saves.wis, dc, mode: saveMode('normal', t, 'wis', actor), against: ['Charmed'] }, rollTag(rng, { by: t.id }));
  const events: BattleEvent[] = [
    { type: 'feature_used', actorId: actor.id, feature: R.bakis, remaining: resourceLeft(actor, R.bakis) - 1 },
    { type: 'save_resolved', actorId: actor.id, targetId: t.id, label: f.name, ability: 'wis', dc, mode: 'normal', reasons: [],
      d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
      damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null, targetHpAfter: t.hp, effects: [], conditionsAdded: [],
      ...(save.extra ? { bonusDice: save.extra } : {}) },
  ];
  if (!save.success) {
    events.push({ type: 'effect_added', targetId: t.id, effect: { id: gazeId(actor), name: f.name, sourceId: actor.id, grants: ['Charmed'], charm: true,
      breakOnDamage: 'casterSide', until: state.round + data.bakis.sureTur, icon: '💞' } });
  }
  return finish(state, events);
}

/** Tatlı Tuzak koşulu: örümcek ısırığı, bu tur dönüşüldü, tuzak bu tur kullanılmadı, hedef bu Karadul'un büyüsünde. */
export function snareReady(state: BattleState, actor: Combatant, target: Combatant, option: AttackOption | undefined): boolean {
  return option?.weaponId === SPIDER_WEAPON && karadulOn(state) && levelIn(actor, KARADUL_ID) >= 6 && charmedBy(target, actor)
    && actor.traitTurns?.['karadul-transform'] === turnKey(state) && actor.traitTurns?.['karadul-snare'] !== turnKey(state);
}
/** Son Öpücük koşulu: sürpriz vuruş + 14. seviye + kullanım. */
export const kissReady = (state: BattleState, actor: Combatant, target: Combatant, option: AttackOption | undefined): boolean =>
  snareReady(state, actor, target, option) && levelIn(actor, KARADUL_ID) >= data.opucuk.seviye && resourceLeft(actor, R.opucuk) > 0;

/** İfadenin en yüksek değeri (`2d8+3`; kritikte zarlar iki kat). */
function maxOf(expr: string, critical: boolean): number {
  let n = 0;
  for (const m of expr.replace(/\s/g, '').matchAll(/([+-]?)(\d*)d(\d+)|([+-]?\d+)/g)) {
    if (m[3]) n += (m[1] === '-' ? -1 : 1) * Number(m[2] || 1) * Number(m[3]) * (critical ? 2 : 1);
    else if (m[4]) n += Number(m[4]);
  }
  return n;
}

/**
 * Örümcek ısırığı isabeti: Karadul Zehri (ek zehir + CON save ya da bir tur Poisoned), Tatlı Tuzak (ek zar; büyü
 * vuruştan sonra biter), Son Öpücük (CON save: başarısızsa zarlar en yüksek, Stunned, eşikte ölüm; efsanevide ölüm yok).
 */
export function karadulHit(state: BattleState, actor: Combatant, target: Combatant, option: AttackOption,
  hit: { critical: boolean; weaponRaw: number }, rng: Rng): { extras: ExtraDamage[]; traitTurns: Record<string, string>; after: BattleEvent[] } | null {
  if (option.weaponId !== SPIDER_WEAPON || !karadulOn(state)) return null;
  const extras: ExtraDamage[] = [];
  const after: BattleEvent[] = [];
  const traitTurns: Record<string, string> = {};
  const dc = karadulDc(actor);
  const snare = snareReady(state, actor, target, option);
  const kiss = snare && kissReady(state, actor, target, option);
  let maxed = false;
  if (kiss) {
    const s = resolveSave({ extra: saveDice(target, 'con'), modifier: target.saves.con, dc, mode: saveMode('normal', target, 'con', actor) }, rollTag(rng, { by: target.id }));
    maxed = !s.success;
    after.push({ type: 'feature_used', actorId: actor.id, feature: R.opucuk, remaining: resourceLeft(actor, R.opucuk) - 1 });
  }
  const add = (label: string, expr: string, type: string) => {
    const d = maxed ? { rolls: [], total: maxOf(expr, hit.critical) } : rollDice(expr, rollTag(rng, { kind: 'damage', by: actor.id }), hit.critical);
    const adj = adjustDamage(d.total, type, target);
    extras.push({ label, rolls: d.rolls, raw: d.total, applied: adj.amount, type, note: adj.note });
  };
  const venom = byLevel(data.zehir.zar, levelIn(actor, KARADUL_ID));
  if (venom) add('Karadul Zehri', venom, 'poison');
  if (snare) {
    add('Tatlı Tuzak', byLevel(data.tuzak.zar, levelIn(actor, KARADUL_ID)) ?? '2d8', 'poison');
    traitTurns['karadul-snare'] = turnKey(state);
  }
  if (maxed) {
    const gainW = Math.max(0, maxOf(option.damage, hit.critical) - hit.weaponRaw);
    if (gainW > 0) { const adj = adjustDamage(gainW, option.damageType ?? '', target); extras.push({ label: 'Son Öpücük', rolls: [], raw: gainW, applied: adj.amount, type: option.damageType ?? '', note: adj.note }); }
    after.push({ type: 'effect_added', targetId: target.id, effect: { id: `karadul:kiss:${actor.id}`, name: 'Son Öpücük', sourceId: actor.id, grants: ['Stunned'], untilSourceTurn: true, icon: '💋' } });
    // Ölüm eşiği: efsanevi değil, CR ≤ seviye × oran; vuruştan sonra canı yarının altında.
    const legendary = efsaneviYaratik(target);
    const cr = target.monsterId ? crValue(getMonster(target.monsterId)?.cr ?? '99') : target.level;
    const dealt = adjustDamage(hit.weaponRaw, option.damageType ?? '', target).amount + extras.reduce((n, x) => n + x.applied, 0);
    const left = target.hp - dealt;
    if (!legendary && cr <= levelIn(actor, KARADUL_ID) * data.opucuk.crOran && left > 0 && left < target.maxHp * data.opucuk.canEsigi) {
      extras.push({ label: 'Son Öpücük (ölüm)', rolls: [], raw: left, applied: left, type: '', note: null });
    }
  }
  // Zehir: CON save ya da bir tur Poisoned (Poisoned bağışıklığı olana işlemez).
  if (venom && !target.effects?.some((e) => e.immune?.includes('Poisoned'))) {
    const s = resolveSave({ extra: saveDice(target, data.zehir.save as Ability), modifier: target.saves[data.zehir.save as Ability], dc, mode: saveMode('normal', target, data.zehir.save as Ability, actor), against: ['Poisoned'] }, rollTag(rng, { by: target.id }));
    if (!s.success) after.push({ type: 'effect_added', targetId: target.id, effect: { id: `karadul:venom:${actor.id}`, name: 'Karadul Zehri', sourceId: actor.id, grants: ['Poisoned'], untilSourceTurn: true, icon: '🕷' } });
  }
  return { extras, traitTurns, after };
}

/**
 * Görev KARADUL-BICIM: savaş Veshrathul Vidua'yı açacak kadar zor mu (yapay zekâ): yakında düşman var ve düşmanların toplam canı partininkinin
 * `yz.ciddiCanOrani` katına ulaşıyor ya da efsanevi bir düşman var.
 */
export function anaZamani(state: BattleState, actor: Combatant): boolean {
  const ayakta = Object.values(state.combatants).filter((c) => c.hp > 0 && !c.civilian && !c.summon && !c.asleep && !!c.pos);
  const dusman = ayakta.filter((c) => c.side !== actor.side), parti = ayakta.filter((c) => c.side === actor.side);
  const can = (l: Combatant[]) => l.reduce((t, c) => t + c.maxHp, 0);
  return dusman.some((c) => hexToFt(gap64(state, actor, c), state) <= data.yz.menzilFt)
    && (can(dusman) >= can(parti) * data.yz.ciddiCanOrani || dusman.some((c) => efsaneviYaratik(c)));
}

/** Büyüleyenin tarafından saldırılan (ıskalansa da) büyülü hedefin büyüsü biter (hasar zaten `breakOnDamage`). */
export function gazeBreakEvents(state: BattleState, actor: Combatant, target: Combatant): BattleEvent[] {
  const e = target.effects?.find((x) => x.id.startsWith('karadul:gaze:') && state.combatants[x.sourceId]?.side === actor.side);
  return e ? [{ type: 'effect_ended', targetId: target.id, effectId: e.id, name: e.name, reason: 'used' }] : [];
}

/** Biçim canı (geçici HP) biten örümcek biçimi. */
export const spiderOver = (c: Combatant): boolean => !!c.shape?.spider && (c.tempHp ?? 0) <= 0;

const crValue = (cr: string) => (cr.includes('/') ? Number(cr.split('/')[0]) / Number(cr.split('/')[1]) : Number(cr));
