/**
 * Görev S2: harita nesneleri (harita/belgeler/SEFER-TASARIMI.md §2; veri `data/nesneler.json`, zemin etkisi `objectData.ts`).
 * - Game Master yerleştirir/kaldırır (`place_object`).
 * - Silahla saldırılır (`attack_object`: SRD nesne AC'si, isabette hasar; nesne Poison ve Psychic hasara bağışık).
 * - Alanlı hasar (büyü, nefes, patlama) alandaki nesnelere tam işler (nesneler save yapmaz).
 * - Yıkılınca:
 *   - yağ fıçısı yağ bırakır (sahibi + bitişik, en çok `oilSpill` altıgen); ateşle yıkılırsa alev;
 *   - mangal kendi altıgenine alev dökülür;
 *   - barut fıçısı ev kuralı `barutPatlama` açıksa patlar (DEX save, SRD tuzak ölçeği; çevredeki nesnelere de işler),
 *     kapalıysa yalnızca yıkılır.
 * - Ateş hasarı alan yanıcı fıçılar (yağ, barut) içeriğiyle tutuşur: yağ fıçısı hemen alev olur, barut fıçısı patlar
 *   (sadeleştirme; SRD "flammable objects … start burning").
 * - Kullanım (`object_use`, bitişik):
 *   - kapı aç/kapa (eylemsiz; içinde yaratık varken kapanmaz);
 *   - kilidi aç (eylem; DEX Sleight of Hand, DC `lockDc`);
 *   - masayı devir (eylem; yarım örtü);
 *   - mangalı bitişik altıgene dök (eylem; alev ve ateş tepkimesi);
 *   - kolu çek (eylem; yürüyen merdiveni durdurur, Kuyruk 21 D2b).
 * Bütün sonuçlar olaylarda; zarlar rng'den (zar defteri, replay). Saf.
 */
import { igneEvents } from './ornekTuzak';
import { nesneEkHasari } from './hitHooks';
import { tekParca } from './elmasKabuk';
import { canavarKimligi } from './shapeMonsterCore';
import { beceriSrdOn } from './beceriSrdSurum';
import { helpBase, helpFor, helpUsed, proficientIn } from './helpCheck';
import { ilkKontrolBitti } from './ilkZar';
import { carriersOf, liftPlan, nesneOn, putEvents } from './nesneAgirlik';
import { adjacentFt, hexToFt } from '../rules/hexScale';
import { bodyOf } from './body';
import { executeAttackPanel, panelAreaEvents } from './walls';
import { resolveAttack, resolveSave } from '../rules/attack';
import { adjustDamage } from '../rules/damage';
import { rollD20, rollDice, rollTag, type Rng } from '../rules/dice';
import { distance, hexKey, neighbors, withinRange, type Offset } from '../rules/hex';
import { skillBonus } from '../rules/skills';
import { autoFailsStrDexSave } from '../rules/conditions';
import { damageProfile, fail, finish, isTargetable, type CommandResult } from './common';
import { damageEffects } from './damage-effects';
import { tepkisiBitti } from './metinSonSurum';
import { sightBlockedBetween } from './cover';
import { saveMode } from './durations';
import { finishCheck, omuzTepkisi, saveDice } from './effectDice';
import { checkBase } from './ruleVersion';
import { saveDamage } from './classTraits';
import { applyEvents } from './reduce';
import { houseRule } from './houseRules';
import { OBJECTS, OBJECT_DATA, kegRadius, objectAt, objectHexes, onObject } from './objectData';
import { areaDamageOf, elementReactionEvents, surfaceEvent } from './surfaces';
import { terrainOf } from '../map/terrain';
import { p12On } from './paket/p12surum';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command, MapObject, ObjectAction, ObjectKind, ObjectState } from './types';
import { te99On } from './te99Surum';
import { kapsam103On } from './kapsam103Surum';
import { yakindaOn } from './yakindaSurum';
import { a2Of } from './ridersA2';
// Görev KALE-DONGU-DUZELT: kapı koruması kayıtla (`kaleKapi.ts` `registerGateGuard`); doğrudan içe aktarma döngü kuruyordu.
import { moduleSlots } from './moduleHooks';
import { alanda166 } from './mesafe166';
import { burcIsabet } from './burc';

const sizeOf = (s: BattleState) => ({ cols: s.map?.tiles[0]?.length ?? 0, rows: s.map?.tiles.length ?? 0 });
const tileOf = (s: BattleState, h: Offset) => terrainOf(s.map?.tiles[h.row]?.[h.col] ?? '#');
const IMMUNE = new Set(['poison', 'psychic']);
const live = (s: BattleState, id: string) => s.map?.objects?.find((o) => o.id === id);

function newObjectId(state: BattleState, kind: ObjectKind): string {
  const used = new Set((state.map?.objects ?? []).map((o) => o.id));
  let n = 1;
  while (used.has(`${kind}:${n}`)) n++;
  return `${kind}:${n}`;
}

/** Yeni nesne (veri HP'si, varsayılan durum). */
export function makeObject(state: BattleState, kind: ObjectKind, at: Offset, stateOf?: ObjectState): MapObject {
  const def = OBJECTS[kind];
  const st = stateOf ?? def.defaultState;
  return { id: newObjectId(state, kind), kind, at, hp: def.hp, ...(st ? { state: st } : {}) };
}

/** Yaratıktan nesneye uzaklık (altıgen): v2 haritada gövdenin ve nesnenin en yakın altıgenleri, yoksa eskisi gibi iki merkez. */
export function nesneUzakligi(state: BattleState, c: Combatant, o: MapObject): number {
  if (!state.map?.izgara) return distance(c.pos as Offset, o.at);
  return Math.min(...bodyOf(state, c).flatMap((b) => objectHexes(o).map((h) => distance(b, h))));
}

/** Game Master: nesne yerleştir ya da kaldır (`kind` yok). Zar yok. */
export function executePlaceObject(state: BattleState, cmd: { kind?: ObjectKind; at: Offset; state?: ObjectState }, isGm: boolean): CommandResult {
  if (!isGm) return fail('Nesneyi yalnızca Game Master yerleştirir.');
  if (!state.map) return fail('Nesne yalnızca haritalı savaşta.');
  const size = sizeOf(state);
  const h = cmd.at;
  if (h.col < 0 || h.row < 0 || h.col >= size.cols || h.row >= size.rows) return fail('Harita dışı.');
  const here = objectAt(state, h);
  if (!cmd.kind) return here ? finish(state, [{ type: 'object_removed', objectId: here.id }]) : fail('Bu altıgende nesne yok.');
  if (!OBJECTS[cmd.kind]) return fail(`Bilinmeyen nesne: ${cmd.kind}`);
  const t = tileOf(state, h);
  if (t.movement === 'blocked' || t.movement === 'deadly' || t.outOfBounds) return fail(`${t.name} üstüne nesne konmaz.`);
  const events: BattleEvent[] = here ? [{ type: 'object_removed', objectId: here.id }] : [];
  const blocks = OBJECTS[cmd.kind].terrain.movement === 'blocked' && (cmd.state ?? OBJECTS[cmd.kind].defaultState) !== 'open';
  if (blocks && Object.values(state.combatants).some((c) => c.pos && hexKey(c.pos) === hexKey(h) && isTargetable(c))) return fail('Altıgende yaratık var.');
  events.push({ type: 'object_placed', object: makeObject(applyEvents(state, events), cmd.kind, h, cmd.state) });
  return finish(state, events);
}

/** Yağ dökülecek altıgenler: nesnenin altıgeni + bitişik, durulabilir altıgenler (sabit sıra). */
function spillHexes(state: BattleState, at: Offset): Offset[] {
  const out = [at];
  for (const n of neighbors(at, sizeOf(state))) {
    if (out.length >= OBJECT_DATA.oilSpill) break;
    const t = tileOf(state, n);
    if (t.movement !== 'blocked' && t.movement !== 'deadly' && !t.outOfBounds) out.push(n);
  }
  return out;
}

/** Barut patlaması: yarıçaptaki yerdeki yaratıklara DEX save (hasar bir kez), nesnelere tam hasar, ateş tepkimesi. */
function explosionEvents(state: BattleState, obj: MapObject, actorId: string, rng: Rng, depth: number): BattleEvent[] {
  const k = OBJECT_DATA.keg;
  const area = withinRange(obj.at, kegRadius(state), sizeOf(state));
  const keys = new Set(area.map(hexKey));
  const label = `${OBJECTS[obj.kind].tr}: patlama`;
  const roll = rollDice(k.damage, rollTag(rng, { kind: 'damage', by: actorId }));
  const out: BattleEvent[] = [];
  let s = state;
  const push = (evs: BattleEvent[]) => { out.push(...evs); s = applyEvents(s, evs); };
  for (const c0 of Object.values(s.combatants)) {
    const c = s.combatants[c0.id] as Combatant;
    if (!c.pos || !alanda166(state, c, keys) || c.hp <= 0 || !isTargetable(c)) continue;
    const save = resolveSave({ extra: saveDice(c, 'dex'), modifier: c.saves.dex, dc: k.dc, mode: saveMode('normal', c, 'dex'), autoFail: autoFailsStrDexSave(c.conditions) }, rollTag(rng, { by: c.id }));
    const amount = saveDamage(c, 'dex', save.success, roll.total, k.half);
    const adj = amount > 0 ? adjustDamage(amount, k.damageType, damageProfile(c)) : { amount: 0, note: null };
    const fx = damageEffects(tepkisiBitti(s, c, save.extra), adj.amount, k.damageType, false, rng, undefined, tekParca(amount, adj.amount, k.damageType));
    push([{ type: 'save_resolved', actorId, targetId: c.id, label, ability: 'dex', dc: k.dc, mode: 'normal', reasons: [],
      d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
      damageRolls: roll.rolls, rawDamage: roll.total, appliedDamage: adj.amount, damageType: k.damageType, damageNote: adj.note,
      targetHpAfter: fx.hpAfter, effects: fx.effects, conditionsAdded: [], ...(save.extra ? { bonusDice: save.extra } : {}) }]);
  }
  push(elementReactionEvents(s, 'fire', area, actorId, label, rng, roll.total, k.dc));
  // Zincirleme: alandaki diğer nesneler patlamanın hasarını alır (derinlik sınırlı).
  if (depth < 3) for (const o of (s.map?.objects ?? []).filter((x) => x.id !== obj.id && objectHexes(x).some((h) => keys.has(hexKey(h))))) push(damageObjectEvents(s, o, roll.total, k.damageType, actorId, label, rng, depth + 1));
  return out;
}

/** Yıkılan nesnenin olayları ve sonuçları (yağ, alev, patlama). */
function destroyEvents(state: BattleState, obj: MapObject, damageType: string, actorId: string, label: string, rng: Rng, depth: number): BattleEvent[] {
  const def = OBJECTS[obj.kind];
  const out: BattleEvent[] = [{ type: 'object_destroyed', objectId: obj.id, label: `${def.tr} (${label})` }];
  let s = applyEvents(state, out);
  const side = state.combatants[actorId]?.side ?? 'enemies';
  if (def.explodes && houseRule(state, 'barutPatlama')) {
    out.push(...explosionEvents(s, obj, actorId, rng, depth));
    return out;
  }
  const onBreak = def.onBreak === 'oil' && damageType === 'fire' ? 'fire' : def.onBreak;
  if (onBreak === 'oil') {
    out.push(surfaceEvent(s, 'oil', spillHexes(s, obj.at), actorId, side));
  } else if (onBreak === 'fire') {
    const hexes = def.onBreak === 'oil' ? spillHexes(s, obj.at) : [obj.at];
    const lit = surfaceEvent(s, 'fire', hexes, actorId, side);
    out.push(lit);
    s = applyEvents(s, [lit]);
    out.push(...elementReactionEvents(s, 'fire', hexes, actorId, label, rng));
  }
  return out;
}

/** Nesneye hasar (bağışıklık, HP); 0'da yıkılır. Yanıcı fıçı ateşle hemen tutuşur. */
export function damageObjectEvents(state: BattleState, obj: MapObject, damage: number, damageType: string, actorId: string, label: string,
  rng: Rng, depth = 0, roll?: { d20: number; total: number; ac: number; hit: boolean }): BattleEvent[] {
  const def = OBJECTS[obj.kind];
  // Görev KALE-GECE-KAPISI (128): zincir yalnız `yalnizHasar` türlerinden; kapı parçaları kademesine göre korunur.
  const only = def.yalnizHasar && !def.yalnizHasar.includes(damageType);
  const amount = IMMUNE.has(damageType) || only || moduleSlots.gate?.shielded(state, obj) ? 0 : Math.max(0, damage) * (def.vulnerable?.includes(damageType) ? 2 : 1);
  const ignites = damageType === 'fire' && amount > 0 && !!def.flammable && (def.onBreak === 'oil' || !!def.explodes);
  const hpAfter = ignites ? 0 : Math.max(0, obj.hp - amount);
  const ev: BattleEvent = { type: 'object_damaged', objectId: obj.id, actorId, label, damage: amount, damageType, hpAfter, ...(roll ? { roll } : {}) };
  const out: BattleEvent[] = [ev];
  if (hpAfter === 0 && (amount > 0 || ignites)) out.push(...destroyEvents(applyEvents(state, [ev]), { ...obj, hp: 0 }, damageType, actorId, label, rng, depth));
  return out;
}

/** Silahla nesneye saldırı (SRD: nesne AC'si; erişim/menzil). */
export function executeAttackObject(state: BattleState, actor: Combatant, objectId: string, option: AttackOption, rng: Rng): CommandResult {
  // Kuyruk 19: Wall of Stone paneli.
  if (objectId.startsWith('wall:')) return executeAttackPanel(state, actor, objectId, option, rng);
  const obj = live(state, objectId);
  if (!obj) return fail('Nesne yok.');
  if (!actor.pos) return fail('Konum yok.');
  const d = nesneUzakligi(state, actor, obj);
  if (option.ranged) {
    if (hexToFt(d, state) > (option.range?.[1] ?? Infinity)) return fail(`Nesne menzil dışında (${hexToFt(d, state)} ft).`);
  } else if (hexToFt(d, state) > (option.reachFt ?? 5)) return fail(`Nesne erişim dışında (${hexToFt(d, state)} ft).`);
  // Görev KB: görüş hattı (duvar, kapalı kapı arkasındaki nesneye saldırılmaz).
  const wall = sightBlockedBetween(state, actor.pos, obj.at, { from: actor });
  if (wall) return fail(`Nesne görünmüyor: araya ${wall} giriyor.`);
  const def = OBJECTS[obj.kind];
  // Görev KALE-GECE-KAPISI (128): kepenk ve köprüye saldırılmaz; zincir köprü inince, kapı kepenk kalkmadan hedef olmaz.
  const gateWhy = moduleSlots.gate?.attackProblem(state, obj) ?? null;
  if (gateWhy) return fail(gateWhy);
  // Kuyruk S1 (Faerie Fire): parlayan nesneye saldırı avantajlı.
  const lit = obj.outlined !== undefined && obj.outlined >= state.round;
  const r = resolveAttack({ attackBonus: option.attackBonus + burcIsabet(actor, !!option.ranged), targetAc: def.ac, mode: lit ? 'advantage' : 'normal', damage: option.damage, autoCritical: false }, rollTag(rng, { by: actor.id }));
  // Kuyruk 19 (srdK19 Siege Monster): nesnelere ve yapılara çift hasar.
  const dealt = (r.hit ? (r.damage?.total ?? 0) + nesneEkHasari(state, actor, option, r.critical, rng) : 0) * (actor.traits?.includes('siege-monster') ? 2 : 1);
  const roll = { d20: r.d20.kept, total: r.total, ac: def.ac, hit: r.hit };
  const evs = damageObjectEvents(state, obj, dealt, option.damageType ?? 'bludgeoning', actor.id, `${actor.name}: ${option.label}`, rng, 0, roll);
  // Görev YAKINDA-SIFIR (136): "If the target is a flammable object that isn't being worn or carried, it starts burning" (Hurl Flame):
  // yıkılmayan yanıcı nesnenin altıgeni alev yüzeyi olur.
  if (r.hit && yakindaOn(state) && OBJECTS[obj.kind]?.flammable && a2Of(state, option.weaponId ? actor.monsterId : canavarKimligi(actor), option.label)?.tutustur && !evs.some((e) => e.type === 'object_destroyed')) {
    const s1 = applyEvents(state, evs);
    const lit = surfaceEvent(s1, 'fire', [obj.at], actor.id, actor.side);
    evs.push(lit, ...elementReactionEvents(applyEvents(s1, [lit]), 'fire', [obj.at], actor.id, `${actor.name}: ${option.label}`, rng));
  }
  return finish(state, evs);
}

/** Kuyruk 36: doğaçlama silah saldırısı (STR değiştiricisi; yetkinlik eklenmez). */
function improvisedOption(actor: Combatant, label: string, w: { damage: string; damageType: string }): AttackOption {
  const mod = actor.modifiers.str;
  return { label: `${label} (doğaçlama)`, attackBonus: mod, damage: mod ? `${w.damage}${mod > 0 ? '+' : ''}${mod}` : w.damage, damageType: w.damageType,
    ranged: false, spell: false, reachFt: 5, tag: `improvised ${w.damageType}`, ability: 'str', abilityMod: mod, weaponDamage: w.damage, weaponId: 'improvised' };
}

/** Nesne kullanımı (bitişik). */
export function executeObjectUse(state: BattleState, actor: Combatant, objectId: string, action: ObjectAction, to: Offset | undefined, rng: Rng): CommandResult {
  const obj = live(state, objectId);
  if (!obj) return fail('Nesne yok.');
  // Kuyruk P12 (sürüm 43+): taşınan büyü kitabını kendi altıgenine bırak (serbest nesne etkileşimi).
  if (action === 'put' && nesneOn(state) && carriersOf(obj).includes(actor.id)) {
    // Kuyruk KQ3 NA1 (sürüm 80): taşınan her nesne bırakılır (serbest nesne etkileşimi); ortak yükte yalnız kendi payından çıkar.
    const ev = putEvents(state, actor, obj);
    return typeof ev === 'string' ? fail(ev) : finish(state, ev);
  }
  if (action === 'put') {
    if (obj.kind !== 'spellbook' || !p12On(state)) return fail('Bu nesne bırakılmaz.');
    if (obj.carriedBy !== actor.id || !actor.pos) return fail('Nesneyi taşımıyorsun.');
    return finish(state, [{ type: 'object_changed', objectId: obj.id, carriedBy: null, at: actor.pos, label: `${actor.name}: ${OBJECTS[obj.kind].tr} bırakıldı` }]);
  }
  if (!actor.pos || !adjacentFt(nesneUzakligi(state, actor, obj), state)) return fail('Nesneye bitişik olmalısın.');
  const def = OBJECTS[obj.kind];
  const name = `${actor.name}: ${def.tr}`;
  if (def.door) {
    if (action === 'open') {
      if (obj.state === 'open') return fail('Kapı zaten açık.');
      if (obj.state === 'locked') return fail('Kapı kilitli.');
      return finish(state, [{ type: 'object_changed', objectId: obj.id, state: 'open', label: `${name} açıldı` }]);
    }
    if (action === 'close') {
      if (obj.state !== 'open') return fail('Kapı zaten kapalı.');
      if (Object.values(state.combatants).some((c) => c.pos && (hexKey(c.pos) === hexKey(obj.at) || (!!state.map?.izgara && bodyOf(state, c).some((h) => onObject(obj, h)))) && isTargetable(c))) return fail('Kapının altıgeninde yaratık var.');
      return finish(state, [{ type: 'object_changed', objectId: obj.id, state: 'closed', label: `${name} kapandı` }]);
    }
    if (action === 'unlock') {
      if (obj.state !== 'locked') return fail('Kapı kilitli değil.');
      const dc = obj.lockDc ?? OBJECT_DATA.lockDc;
      // Kuyruk 36: anahtar taşıyan kilidi zarsız açar.
      if ((state.map?.objects ?? []).some((o) => o.carriedBy === actor.id && OBJECTS[o.kind]?.key)) {
        return finish(state, [{ type: 'object_changed', objectId: obj.id, state: 'closed', label: `${name} kilidi anahtarla açıldı` }]);
      }
      // Görev TE99 (99+, SRD 5.2.1 s. 93 Thieves' Tools "Utilize: Pick a lock (DC 15)", s. 20 alet yetkinliği): DEX kontrolü,
      // aletle yetkinse + yeterlilik, Sleight of Hand'de de yetkinse avantaj. Envanter modeli yok: aleti yetkin olan taşıyor sayılır,
      // olmayan kilit açamaz (⚠ DECISIONS TE99). 98 ve altı: herkes Sleight of Hand bonusuyla.
      const t99 = te99On(state);
      const tool = !!actor.toolProfs?.includes('thieves-tools');
      if (t99 && !tool) return fail("Kilit açmak için Thieves' Tools gerekir.");
      const bonus = t99 ? actor.modifiers.dex + actor.proficiency : skillBonus(actor, 'sleightOfHand');
      // Görev BECERI-SRD (144+, D5): ortak kontrol yolu (Poisoned/Frightened kipi, Exhaustion, Guidance ve ikinci şans, alet
      // yetkinliğiyle Reliable Talent `checkNatural`) ve kontrole yardım (Help, alet `thieves-tools`).
      if (beceriSrdOn(state)) {
        const help = helpFor(state, actor, 'thieves-tools');
        const soh = proficientIn(actor, 'sleightOfHand');
        const mode = checkBase(state, actor, helpBase(help, soh ? 'advantage' : 'normal'));
        const d = rollD20(mode, rollTag(rng, { by: actor.id, kind: 'check', bonus }));
        const r = finishCheck(actor, 'thieves-tools', d.kept, bonus, dc, mode, rng);
        const success = r.total >= dc;
        return finish(state, [{ type: 'object_changed', objectId: obj.id, ...(success ? { state: 'closed' as const } : {}), label: success ? `${name} kilidi açıldı` : `${name} kilidi açılamadı`,
          check: { d20: r.natural, total: r.total, dc, success } }, ...igneEvents(state, actor, obj, r.total, success, rng), ...helpUsed(actor, help), ...ilkKontrolBitti(actor), ...omuzTepkisi(r.extra)]);
      }
      const d = rollD20(t99 && actor.skills.sleightOfHand !== undefined ? 'advantage' : 'normal', rollTag(rng, { by: actor.id, kind: 'check' }));
      // KAPSAM103 (103+; SRD 5.2.1 s. 63 Reliable Talent "ability check that uses one of your skill or tool proficiencies … treat a
      // d20 roll of 9 or lower as a 10"): alet yetkinliğiyle kilit açmada da.
      const nat = kapsam103On(state) && tool && actor.traits?.includes('reliable-talent') && d.kept < 10 ? 10 : d.kept;
      const total = nat + bonus;
      const success = total >= dc;
      return finish(state, [{ type: 'object_changed', objectId: obj.id, ...(success ? { state: 'closed' as const } : {}), label: success ? `${name} kilidi açıldı` : `${name} kilidi açılamadı`,
        check: { d20: nat, total, dc, success } }, ...igneEvents(state, actor, obj, total, success, rng)]);
    }
  }
  // Kuyruk 21 D2b: kol çekilince yürüyen merdiven durur (geri alınmaz).
  if (obj.kind === 'lever' && action === 'pull') {
    if (obj.state === 'tipped') return fail('Kol zaten çekili.');
    return finish(state, [{ type: 'object_changed', objectId: obj.id, state: 'tipped', label: `${name} çekildi: yürüyen merdiven durdu` }]);
  }
  if (obj.kind === 'table' && action === 'tip') {
    if (obj.state === 'tipped') return fail('Masa zaten devrik.');
    return finish(state, [{ type: 'object_changed', objectId: obj.id, state: 'tipped', label: `${name} devrildi (yarım örtü)` }]);
  }
  if (obj.kind === 'brazier' && action === 'knock') {
    if (obj.state === 'tipped') return fail('Mangal zaten devrik.');
    if (!to || distance(to, obj.at) !== 1) return fail('Kor bitişik bir altıgene dökülür.');
    const t = tileOf(state, to);
    if (t.movement === 'blocked' || t.outOfBounds) return fail('Oraya dökülmez.');
    const events: BattleEvent[] = [{ type: 'object_changed', objectId: obj.id, state: 'tipped', label: `${name} devrildi, kor döküldü` }];
    const lit = surfaceEvent(applyEvents(state, events), 'fire', [to], actor.id, actor.side);
    events.push(lit);
    events.push(...elementReactionEvents(applyEvents(state, events), 'fire', [to], actor.id, def.tr, rng));
    return finish(state, events);
  }
  // Görev S3: taşınabilir nesneyi al (retrieve hedefi). SRD: bir nesneyle etkileşim, serbest.
  if (action === 'take') {
    if (!def.carryable) return fail('Bu nesne taşınmaz.');
    if (obj.carriedBy) return fail('Nesneyi biri taşıyor.');
    if (actor.civilian || actor.summon) return fail('Bu savaşçı nesne taşımaz.');
    // Kuyruk 36: doğaçlama silah (SRD Improvised Weapons: yetkinliksiz, STR; hasar zarı veriden).
    // Görev TE99 (99+, SRD 5.2.1 s. 183 "An Improvised weapon … deals 1d4 damage"): gerçek silah eşdeğeri olmayan nesne 1d4.
    const arm = def.weapon ? improvisedOption(actor, def.tr, te99On(state) && !def.weapon.equivalent ? { ...def.weapon, damage: '1d4' } : def.weapon) : undefined;
    // Kuyruk KQ3 NA1 (sürüm 80): kapasiteyi aşan nesne tek kişiye reddedilir; yeterliyse bitişik dostlar yükü paylaşır.
    const plan = nesneOn(state) ? liftPlan(state, actor, obj) : { helpers: [] as string[] };
    if ('problem' in plan) return fail(plan.problem);
    const helpers = plan.helpers.map((id) => state.combatants[id]?.name ?? id);
    return finish(state, [{ type: 'object_changed', objectId: obj.id, carriedBy: actor.id, ...(plan.helpers.length ? { carriers: plan.helpers } : {}),
      label: plan.helpers.length ? `${name} alındı (yük paylaşıldı: ${helpers.join(', ')})` : `${name} alındı`, ...(arm ? { arm } : {}) }]);
  }
  return fail('Bu nesneyle bu yapılamaz.');
}

/**
 * Komutun sonunda alanlı hasarın nesnelere işlemesi (`execute`): büyü alanı ve alanlı saldırı/nefes. Zar atılmadıysa
 * (alanda yaratık yok) hasar zarı burada atılır.
 */
export function objectAreaEvents(next: BattleState, events: BattleEvent[], rng: Rng): BattleEvent[] {
  // Kuyruk 19: alan hasarı Wall of Stone panellerine de.
  const panels = next.map?.zones?.length ? panelAreaEvents(next, areaDamageOf(events).map((h) => ({ hexes: h.hexes, damageType: h.damageType,
    damage: h.damage ?? (h.dice ? rollDice(h.dice, rollTag(rng, { kind: 'damage', by: h.actorId })).total : 0) }))) : [];
  if (!next.map?.objects?.length) return panels;
  next = panels.length ? applyEvents(next, panels) : next;
  const out: BattleEvent[] = [];
  let s = next;
  for (const hit of areaDamageOf(events)) {
    const keys = new Set(hit.hexes.map(hexKey));
    const targets = (s.map?.objects ?? []).filter((o) => !o.carriedBy && objectHexes(o).some((h) => keys.has(hexKey(h))));
    if (!targets.length) continue;
    const raw = hit.damage ?? (hit.dice ? rollDice(hit.dice, rollTag(rng, { kind: 'damage', by: hit.actorId })).total : 0);
    for (const o0 of targets) {
      const o = live(s, o0.id);
      if (!o) continue;
      const evs = damageObjectEvents(s, o, raw, hit.damageType, hit.actorId, hit.label, rng);
      out.push(...evs);
      s = applyEvents(s, evs);
    }
  }
  return [...panels, ...out];
}

/** Yapay zekâ: altıgenin nesne riski (patlayacak barut fıçısının yanı; ev kuralı kapalıysa yok). */
export function objectRisk(state: BattleState, h: Offset): number {
  const list = state.map?.objects;
  if (!list?.length) return 0;
  let r = 0;
  for (const o of list) {
    const def = OBJECTS[o.kind];
    if (!def.aiRisk) continue;
    if (def.explodes && !houseRule(state, 'barutPatlama')) continue;
    if (distance(o.at, h) <= (def.explodes ? kegRadius(state) : 0)) r = Math.max(r, def.aiRisk);
  }
  return r;
}

/** Görev S2: haritanın hazır nesneleri (savaş başında; kimlik tür + sıra). */
/**
 * DERINLIKLER-BAGLA: `bayrak`lı nesne (ör. Mora ölünce açılan Lav kapısı `mora-oldu`) yalnız savaşın bayrakları onu
 * içeriyorsa kurulur; yoksa hiç yoktur (görünmez, geçilmez: altıgen haritanın kendi zemini kalır).
 */
export function presetObjects(list: Array<{ id?: string; kind: string; at: Offset; kaplar?: Offset[]; state?: string; lockDc?: number; gizli?: boolean; bulDc?: number; flag?: string; agirlikLb?: number; bayrak?: string }>, flags: readonly string[] = []): MapObject[] {
  const n: Record<string, number> = {};
  return list.filter((o) => OBJECTS[o.kind as ObjectKind] && (!o.bayrak || flags.includes(o.bayrak))).map((o) => {
    const kind = o.kind as ObjectKind;
    n[kind] = (n[kind] ?? 0) + 1;
    const st = (o.state as ObjectState | undefined) ?? OBJECTS[kind].defaultState;
    return { id: o.id ?? `${kind}:${n[kind]}`, kind, at: o.at, ...(o.kaplar ? { kaplar: o.kaplar } : {}), hp: OBJECTS[kind].hp, ...(st ? { state: st } : {}), ...(o.lockDc ? { lockDc: o.lockDc } : {}), ...(o.agirlikLb ? { agirlikLb: o.agirlikLb } : {}),
      ...(o.gizli ? { gizli: true, ...(o.bulDc ? { findDc: o.bulDc } : {}), ...(o.flag ? { flag: o.flag } : {}) } : {}) };
  });
}

/** Nesneye vurulacak silah komutu: menzildeki ilk silah seçeneği (yakın dövüşte erişim, menzillide uzun menzil). */
export function objectAttackCommand(actor: Combatant, obj: MapObject, s: BattleState): Command | null {
  if (!actor.pos || obj.carriedBy) return null;
  const d = hexToFt(nesneUzakligi(s, actor, obj), s);
  const option = actor.weaponOptions.find((o) => (o.ranged ? d <= (o.range?.[1] ?? 0) : d <= (o.reachFt ?? 5)));
  return option ? { type: 'attack_object', actorId: actor.id, objectId: obj.id, option } : null;
}
