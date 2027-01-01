/**
 * Büyü alanları (Görev B2; SRD 5.2.1): kalıcı zemin etkileri (Entangle, Fog Cloud, Grease, Moonbeam, Silence, Spike
 * Growth, Web, Plant Growth, Sleet Storm, Stinking Cloud), geçici engel (Wind Wall) ve yaratıkla yürüyen alanlar
 * (Flaming Sphere, Conjure Animals). Alanın yeri, sahibi ve süresi haritada (`map.zones`), kuralı büyü verisinde
 * (`mechanics.zone`). Bitiş reducer'da (`pruneZones`: süre, konsantrasyon, bağlı yaratık).
 *
 * Tetikler Spirit Guardians yayılımının kalıbında: oluşunca/taşınınca içindekiler, girince (yürüyüş ve itme adımı),
 * içinde yürüdükçe (Spike Growth), tur başı ve tur sonu. Save'ler zar kancasından (elle zar defteri). Kurallar:
 * - Uçan yaratık zemin alanlarının tetiklerinden (`ground`) ve alanların zorlu arazisinden etkilenmez (S1 `isAirborne`).
 * - Aynı büyünün alanları üst üste binerse yaratığa yalnızca biri (en yüksek DC) uygulanır; farklı büyüler ayrı ayrı.
 *   Zorlu arazi birikmez: altıgen maliyeti alanların ve zeminin en büyüğü.
 * - Dokunulamaz çağrılar (Flaming Sphere, ruh sürüsü) alanlardan etkilenmez.
 */
import { alanHasar209, direncsiz209, zeminYok209 } from './etki209';
import { hedefDcEk } from './etki211';
import { alanYut, zoneSpellImmune } from './bossSavunma';
import { gemHatOf } from './gemTam2Core';
import { formMonsterId } from './shapeMonsterCore';
import { katalog109On } from './katalog109Surum';
import { sourceDown } from './sourceDown';
import { b94On } from './b94Surum';
import { isPlantZone, soyPlantWalker } from './altSoySurum';
import { buzdaYurur } from './biyom';
import { zemin225On } from './zemin225Surum';
import { freeShapeFor, freeShapeProblem, pathProblem, scaleFreeShape, wallPathOf } from './freeShape';
import { cageOpenEvents, cageStepBlocked, castCageHexes } from './forcecage';
import { healRoll } from './healMax';
import { coverFrom } from './cover';
import { alanSuzgeciVar, alanSuzuldu, SUZULDU, zeminSuzuldu } from './yzSuzgec';
import { matrisOn } from './matrisSurum';
import { groundWarded, groundZone } from './groundWard';
import { barriersOn, passesBarrier } from './barriers';
import { fireSideHexes, wallOpenEvents } from './walls';
import { AXIAL_DIRECTIONS, axialToOffset, distance, isInside, neighbors, offsetToAxial } from '../rules/hex';
import { isLiquidTile } from './deepWater';
import { terrainOf } from '../map/terrain';
import { globalRule } from './ruleControl';
import { spells, type Spell, type ZoneSpec, buyuKimlikle } from '../data';
import surfaceData from '../../data/yuzeyler.json';
import { resolveSave } from '../rules/attack';
import { adjustDamage } from '../rules/damage';
import { formatDice, parseDice, rollDice, rollTag, type Rng } from '../rules/dice';
import { line, sameHex, withinRange, type Offset } from '../rules/hex';
import { autoFailsStrDexSave } from '../rules/conditions';
import type { ModeSource } from '../rules/modes';
import { atSlot, damageProfile, fail, finish, isIntangible, kirikDirenc, isTargetable, upcastDiceCount, type CommandResult } from './common';
import { damageEffects } from './damage-effects';
import { tepkisiBitti } from './metinSonSurum';
import { saveMode } from './durations';
import { saveDice } from './effectDice';
import { saveDamage } from './classTraits';
import { groundBound, isAirborne } from './flight';
import { pickArea } from './areaAttack';
import { turnKey } from './economy';
import { bodyAt } from './body';
import { applyEvents } from './reduce';
import { pushAwayEvents } from './forced';
import { disperseEvents } from './surfaceMix';
import { ruleVersion } from './ruleVersion';
import { mechanicsAt } from './spellVersion';
import { altitudeInZone, altitudeOf, eyeFt, zoneTopFt } from './altitude';
import { senseSees } from './sight';
import { DANCE_COMBINED, danceMax, danceProblem } from './danceLights';
import { concentrationEvent, spendSlot } from './slots';
import type { BattleEvent, BattleState, Combatant, Command, SpellZone } from './types';
import { airCenterProblem, airSpanFt, cylinderHeightFt, inZoneAir } from './airArea';
import { k73cOn } from './k73cSurum';
// Tur başı çekme kancaları (Control Water girdabı `girdap.ts` kaydeder) yaprak modülde: döngüsel ilklendirme sırası sorun olmasın.
import { START_PULL } from './zoneHooks';
import { te99On } from './te99Surum';
import { karar104On } from './karar104Surum';
import { ftToHex, hexesWithin, hexToFt } from '../rules/hexScale';
import { around165, hexGap165, mesafe165On } from './mesafe165';
import { uzak166 } from './mesafe166';
import { buharGozuFt } from './etki218';
import { ayak169 } from './govde169';
import { delmeGecerli } from './esya201';
import { metinDuzelt2On } from './metinDuzelt2Surum';

type CastCommand = Extract<Command, { type: 'cast_spell' }>;

const spellById = (id: string): Spell | undefined => buyuKimlikle(id);
/** Alanın kuralı: büyü alanında büyü verisi, yüzeyde (Görev Y1) `data/yuzeyler.json`. */
export const zoneSpecOf = (z: SpellZone): ZoneSpec | undefined => stagedSpec(z, baseZoneSpecOf(z));
/**
 * Görev KARAR104 (sürüm 104, A1): aşamalı alanda ulaşılan aşamaların kalıcı kuralı (`persist`) alan kuralına eklenir (Storm of
 * Vengeance 5. turdan sonra zorlu arazi, yoğun örtü, menzilli silah saldırısı yok). `stage` yalnız 104+ alanda yazılır.
 */
function stagedSpec(z: SpellZone, spec: ZoneSpec | undefined): ZoneSpec | undefined {
  if (!spec || !z.stage || !Array.isArray(spec.stages)) return spec;
  const add = spec.stages.filter((st) => st.persist && st.turn <= (z.stage as number));
  return add.length ? add.reduce((acc, st) => ({ ...acc, ...st.persist }), spec) : spec;
}
const baseZoneSpecOf = (z: SpellZone): ZoneSpec | undefined =>
  z.spec ? z.spec : z.surface ? (surfaceData.kinds as Record<string, { zone: ZoneSpec }>)[z.surface]?.zone
    // Kuyruk 19: alan büyüsünün ardından kalan zemin (`aftermath`; Ice Storm'un dolu taneleri).
    : spellById(z.spellId)?.mechanics.zone ?? spellById(z.spellId)?.mechanics.aftermath ?? spellById(z.spellId)?.mechanics.upgrade?.buffZone
      ?? spellById(z.spellId)?.mechanics.upgrade?.zone;
const sizeOf = (state: BattleState) => ({ cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 });


/** Alanın şu anki altıgenleri (yürüyen alanda bağlı yaratığın çevresi). */
export function zoneHexes(state: BattleState, z: SpellZone, anchorAt?: Offset | null): Offset[] {
  if (!z.anchorId) return z.hexes;
  const owner = state.combatants[z.anchorId];
  const at = anchorAt !== undefined ? anchorAt : owner?.pos ?? null;
  if (!at) return [];
  // 165+ ince ızgara: yayılım bağlı yaratığın gövdesinin çevresi (çapadan ölçülünce Large ruhun 5 ft'i kendi gövdesinde kalıyordu).
  return owner ? around165(state, owner, at, z.radius ?? 1, sizeOf(state)) : withinRange(at, z.radius ?? 1, sizeOf(state));
}

/** Altıgen alanda mı. Bağlı alanda uzaklıkla (listeyi kurmadan; `zoneHexes` ile aynı sonuç, YZ süresi: MAHSER-YOL-A PR2). */
const inZone = (state: BattleState, z: SpellZone, at: Offset | null, anchorAt?: Offset | null): boolean => {
  if (!at) return false;
  if (!z.anchorId) return z.hexes.some((h) => sameHex(h, at));
  const owner = state.combatants[z.anchorId];
  const c = anchorAt !== undefined ? anchorAt : owner?.pos ?? null;
  if (!c || !isInside(at, sizeOf(state))) return false;
  const r = z.radius ?? 1;
  // Çapadan içerideyse gövdeden de içeridedir (gövde hesabı yalnız gerekince).
  if (distance(c, at) <= r) return true;
  if (!owner || !mesafe165On(state)) return false;
  // YZ süresi (MAHSER-YOL-A pilot): yol aramaları aynı altıgeni yüzlerce kez sorar: durum + alan + çapa başına bir kez (sonuç aynı).
  let m = GOVDE_ALAN.get(state);
  if (!m) { m = new WeakMap(); GOVDE_ALAN.set(state, m); }
  let k = m.get(z);
  if (!k) { k = new Map(); m.set(z, k); }
  const key = `${owner.size}|${c.col},${c.row}|${at.col},${at.row}`;
  let v = k.get(key);
  if (v === undefined) { v = hexGap165(state, owner, c, at) <= r; k.set(key, v); }
  return v;
};
const GOVDE_ALAN = new WeakMap<BattleState, WeakMap<SpellZone, Map<string, boolean>>>();

/** Kuyruk 43: yaratığın `at` çapasındaki gövdesinin herhangi bir altıgeni alanda mı (tek altıgenlide `inZone`). */
export const bodyInZone = (state: BattleState, z: SpellZone, c: Combatant, at: Offset | null, anchorAt?: Offset | null): boolean =>
  !!at && bodyAt(state, c, at).some((h) => inZone(state, z, h, anchorAt))
  // Kuyruk S2 (sürüm 41): irtifası alanın tepesinin üstündeki yaratık alanda değil (silindir `heightFt`, yer alanı 0).
  && altitudeInZone(state, z, zoneSpecOf(z), c);

/** Kuyruk 19: ağ alanı (Web büyüsü; yanan ağ yüzeyi değil). */
export const isWebZone = (z: SpellZone): boolean => !z.surface && z.spellId === 'web';

/** Bir altıgendeki alanlar. */
export function zonesAt(state: BattleState, at: Offset | null): SpellZone[] {
  return (state.map?.zones ?? []).filter((z) => inZone(state, z, at));
}

/** Alan bu yaratığı etkiler mi: ayakta, dokunulabilir, uçan değil (zemin), düşman koşulu, büyücü hariç koşulu. */
export function affects(state: BattleState, z: SpellZone, spec: ZoneSpec, c: Combatant): boolean {
  // Görev BOSS-ATOLYESI (A2, 124+): büyü alanının tetiği, alanı yaratan büyünün yapım seviyesine bağışık yaratığa işlemez
  // (alanın zemini ve yüzeyi aynen; büyü olmayan alan: yüzey, özellik alanı takılmaz).
  return kapsar(state, z, spec, c) && !zoneSpellImmune(state, z, c);
}
/** `affects`, büyü bağışıklığına bakmadan (Glargin'in yutması alanın gerçekten değdiğini buradan sorar). */
function kapsar(state: BattleState, z: SpellZone, spec: ZoneSpec, c: Combatant): boolean {
  if (isWebZone(z) && c.effects?.some((e) => e.webWalker)) return false;
  // METIN-DUZELT PR F (209 eşya verisi): bu yüzey sana işlemez (kaymaz, tutmaz).
  if (zeminYok209(c, z.surface, z.spellId)) return false;
  if (!isTargetable(c) || c.hp <= 0 || isIntangible(c) || c.id === z.anchorId) return false;
  // Kuyruk U1a (sürüm 61+): süzülen (`hover`) zemin alanlarından etkilenir (lav, derin su, zemin alanı listesi).
  if (spec.ground && !groundBound(c)) return false;
  // Kuyruk K54b: zemin koruması (Mevzi İşareti, Yol aç, Kuşbakışı Plan): zemin yüzeyi ve zemin alanı etkilemez.
  if (groundZone(z, spec.ground) && groundWarded(state, c)) return false;
  if (spec.targets === 'enemies' && c.side === z.side) return false;
  if (spec.targets === 'allies' && c.side !== z.side) return false;
  if (spec.notCaster && c.id === z.casterId) return false;
  if (spec.gate && !globalRule(state, spec.gate)) return false;
  return true;
}

/** Buzla kaplı zemin (yüzey ya da Sleet Storm). */
const buzMu = (z: SpellZone): 'ice' | undefined => (z.surface === 'ice' || z.spellId === 'sleet-storm' ? 'ice' : undefined);

/** Aynı büyünün üst üste binen alanlarından yalnızca en yüksek DC'li olanı (kimlik sırasıyla eşitlik bozulur). */
function strongestPerSpell(zones: SpellZone[]): SpellZone[] {
  const best = new Map<string, SpellZone>();
  for (const z of zones) {
    const cur = best.get(z.spellId);
    if (!cur || z.dc > cur.dc) best.set(z.spellId, z);
  }
  return zones.filter((z) => best.get(z.spellId) === z);
}

/** Alanın hasar zarı (yukarı slot: büyünün `upcast.dice`, `applied` ise). */
function zoneDamage(z: SpellZone, spec: ZoneSpec): string | null {
  if (z.damage) return z.damage;
  if (!spec.damage) return null;
  const spell = spellById(z.spellId);
  const d = parseDice(spec.damage);
  const extra = spell ? upcastDiceCount(spell.mechanics, z.slotLevel - spell.level) : 0;
  // Görev Y1: sabit hasar (yanan yağ 5).
  return formatDice(d.count + extra, d.sides, d.bonus);
}

/**
 * Bir yaratık için alanın tetiği: save (ya da doğrudan hasar), hasar, durumlar, konsantrasyon kaybı. Turda bir kez
 * kuralı olan alanda `zone_triggered` önce yazılır.
 */
/** Kuyruk 19: hasar bütçesi (Guardian of Faith: toplam 60 hasarda kaybolur). */
function budgetEvents(state: BattleState, z: SpellZone, spec: ZoneSpec, amount: number): BattleEvent[] {
  if (!spec.budget || amount <= 0 || !globalRule(state, 'spellsK19')) return [];
  const live = liveZone(state, z.id) ?? z;
  const out: BattleEvent[] = [{ type: 'zone_dealt', zoneId: z.id, amount }];
  if ((live.dealt ?? 0) + amount >= spec.budget) out.push({ type: 'zone_ended', zoneId: z.id, name: z.name, reason: 'expired' });
  return out;
}

/**
 * Mekanik matris B05 (sürüm 83+) yapım anı tetiği seçenekleri: DEX save'ine çıkış noktasından siper bonusu (SRD Cover) ve
 * aynı anda save atan yaratıklar için bir kez atılmış hasar (SRD "Damage against Multiple Targets").
 */
export interface TriggerOpts { cover?: number; rolled?: { rolls: number[]; total: number } }

export function triggerEvents(state: BattleState, z: SpellZone, victimId: string, rng: Rng, override?: ZoneSpec, opts?: TriggerOpts): BattleEvent[] {
  // Görev UC-ALT-SINIF (228+): Glargin'e değen büyü alanı yutulur (alan başına bir kez); sığmayan alan tam işler, ardından bayılır.
  const victim = state.combatants[victimId];
  const spec = override ?? zoneSpecOf(z);
  const y = victim && spec && victim.imza ? alanYut(state, z, victim) : null;
  if (!y || !victim || !spec) return tetikEvents(state, z, victimId, rng, override, opts);
  // 229+: bağışık olunan alan her tetikte yeniden sorulur (mide dolmaz); turda bir kuralı olan alanda notu da turda bir.
  if (y.bagisik) {
    const tur = turnKey(state);
    if (!kapsar(state, z, spec, victim) || (spec.once && z.hits?.[victim.id] === tur)) return [];
    return [...(spec.once ? [{ type: 'zone_triggered' as const, zoneId: z.id, targetId: victim.id, turn: tur }] : []), ...y.events];
  }
  if (!y.tasti) return kapsar(state, z, spec, victim) ? y.events : [];
  const evs = tetikEvents(state, z, victimId, rng, override, opts);
  if (!evs.length) return evs;
  const ayakta = (applyEvents(state, evs).combatants[victimId]?.hp ?? 0) > 0;
  return [...evs, ...y.events.filter((e) => e.type !== 'effect_added' || ayakta)];
}

function tetikEvents(state: BattleState, z: SpellZone, victimId: string, rng: Rng, override?: ZoneSpec, opts?: TriggerOpts): BattleEvent[] {
  // Mekanik matris B05 (sürüm 83+): yapım anı tetiğinin kendi kuralı (`castTrigger`; yalnız 83+ büyü verisinde).
  const spec = override ?? zoneSpecOf(z);
  const victim = state.combatants[victimId];
  if (!spec || !victim || !affects(state, z, spec, victim)) return [];
  const turn = turnKey(state);
  if (spec.once && z.hits?.[victim.id] === turn) return [];
  // Kuyruk 19: Conjure Elemental: ruhun bir tutsağı varken başka yaratık save atmaz.
  const captiveId = `${z.spellId}:${z.id}`;
  if (spec.captive && globalRule(state, 'spellsK19') && Object.values(state.combatants).some((c) => c.hp > 0 && (c.effects ?? []).some((e) => e.id === captiveId))) return [];
  // Görev ZEMIN-SRD (225+): buz yüzeyinde kaymayan ve zaten yerde olan zar atmaz.
  if (z.surface === 'ice' && zemin225On(state) && (buzdaYurur(victim) || victim.conditions.includes('Prone'))) return [];
  const events: BattleEvent[] = spec.once ? [{ type: 'zone_triggered', zoneId: z.id, targetId: victim.id, turn }] : [];
  // Görev P7: iyileştiren zemin (ek paket): hasar yerine can.
  if (spec.heal) {
    if (victim.life === 'dead') return events;
    const h = { total: healRoll(state, victim, spec.heal, rng, z.casterId) };
    const n = Math.max(0, Math.min(h.total, victim.maxHp - victim.hp));
    if (n > 0) events.push({ type: 'healed', actorId: z.casterId, targetId: victim.id, label: z.name, amount: n, targetHpAfter: victim.hp + n });
    return events;
  }
  // Mekanik matris B05 (sürüm 83+, Conjure Celestial Healing Light): büyücünün tarafı iyileşir (zar + büyü değiştiricisi).
  if (spec.healAllies && victim.side === z.side && matrisOn(state)) {
    if (victim.life === 'dead') return events;
    const caster = state.combatants[z.casterId];
    const spell = spellById(z.spellId);
    const hd = parseDice(spec.healAllies);
    const up = spell ? upcastDiceCount(spell.mechanics, z.slotLevel - spell.level) : 0;
    const amount = healRoll(state, victim, formatDice(hd.count + up, hd.sides, hd.bonus + (caster?.spellMod ?? 0)), rng, z.casterId);
    const n = Math.max(0, Math.min(amount, victim.maxHp - victim.hp));
    if (n > 0) events.push({ type: 'healed', actorId: z.casterId, targetId: victim.id, label: z.name, amount: n, targetHpAfter: victim.hp + n });
    return events;
  }
  const expr = zoneDamage(z, spec);
  const dtype = z.damageType ?? spec.damageType;
  const buyuAlani = spells.some((x) => x.id === z.spellId);
  const gelen0 = profileIn(state, victim, buyuAlani, state.combatants[z.casterId]);
  // METIN-DUZELT PR F (209 eşya verisi, Kızıl Bedel): büyü alanının hasarına hedef başına ek.
  const alanEk = buyuAlani ? alanHasar209(state.combatants[z.casterId]) : 0;
  const gelenProfil = spec.direncYokSay ? direncsiz209(gelen0, dtype) : gelen0;
  if (!spec.save) {
    if (!expr) return events;
    const d = opts?.rolled ?? rollDice(expr, rollTag(rng, { kind: 'damage', by: z.casterId }));
    const adj = adjustDamage(d.total + alanEk, dtype, gelenProfil);
    const fx = damageEffects(victim, adj.amount, dtype ?? '', false, rng);
    events.push({ type: 'effect_tick', targetId: victim.id, effectId: z.spellId, name: z.name, damageRolls: d.rolls, appliedDamage: adj.amount,
      damageType: dtype ?? '', targetHpAfter: fx.hpAfter, effects: fx.effects, ...(matrisOn(state) ? { zoneId: z.id } : {}) });
    return events;
  }
  const ability = spec.save;
  const autoFail = (ability === 'str' || ability === 'dex') && autoFailsStrDexSave(victim.conditions);
  const cover = ability === 'dex' ? opts?.cover ?? 0 : 0;
  // METIN-DUZELT PR H (211 eşya verisi): büyü alanının DC'si de hedefin durumuna bakar.
  const dc = z.dc + (buyuAlani && !z.esya ? hedefDcEk(state.combatants[z.casterId], victim) : 0);
  const save = resolveSave({ extra: saveDice(victim, ability), modifier: victim.saves[ability] + cover, dc, mode: saveMode('normal', victim, ability, state.combatants[z.casterId], { ...(dtype ? { damage: dtype } : {}), against: spec.conditions }), autoFail,
    // Görev B94 (sürüm 94+): Countercharm (ve benzeri `against` ikinci şansları) alan save'lerinde de (SRD 5.2.1 s. 33).
    ...(b94On(state) && spec.conditions?.length ? { against: spec.conditions } : {}) },
    rollTag(rng, { by: victim.id }));
  const d = expr ? opts?.rolled ?? rollDice(expr, rollTag(rng, { kind: 'damage', by: z.casterId })) : { rolls: [] as number[], total: 0 };
  const amount = expr ? saveDamage(victim, ability, save.success, d.total + alanEk, !!spec.half) : 0;
  const adj = amount > 0 ? adjustDamage(amount, dtype, gelenProfil) : { amount: 0, note: null };
  const fx = damageEffects(tepkisiBitti(state, victim, save.extra), adj.amount, dtype ?? '', false, rng);
  const failed = !save.success;
  // METIN-DUZELT PR F (209 eşya verisi): sulu kar (Sleet Storm) buzdur: buzda kaymayan düşmez (konsantrasyon kaybı sürer).
  const plain = failed && !spec.hold ? (spec.conditions ?? []).filter((x) => !victim.conditions.includes(x) && !(x === 'Prone' && buzMu(z) && zeminYok209(victim, 'ice'))) : [];
  // Sleet Storm: başarısız save'de konsantrasyon biter (hasar save'i gibi `effects` içinde).
  const lose = failed && spec.dropConcentration && victim.concentration
    ? [{ kind: 'concentration' as const, spell: victim.concentration.spell, dc, natural: 0, total: 0, success: false }] : [];
  events.push({
    type: 'save_resolved', actorId: z.casterId, targetId: victim.id, label: z.name, ability, dc, mode: 'normal', reasons: [],
    d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
    damageRolls: d.rolls, rawDamage: d.total, appliedDamage: adj.amount, damageType: dtype ?? '', damageNote: adj.note,
    targetHpAfter: fx.hpAfter, effects: [...fx.effects, ...lose], conditionsAdded: plain, ...(save.extra ? { bonusDice: save.extra } : {}),
    ...(cover === 2 || cover === 5 ? { cover } : {}),
    // Mekanik matris B20 (sürüm 83+): alan hasarı yüzey çözücüsüne (`hexResolver.ts` `incomingOf`).
    ...(matrisOn(state) ? { zoneId: z.id } : {}),
  });
  events.push(...budgetEvents(state, z, spec, adj.amount));
  // Kuyruk A8 (Moonbeam, `revertShape`): başarısız save'de biçim değiştiren (Polymorph, Wild Shape) gerçek biçimine döner.
  if (failed && spec.revertShape) for (const e of victim.effects ?? []) if (e.polymorph) events.push({ type: 'effect_ended', targetId: victim.id, effectId: e.id, name: e.name, reason: 'dispelled' });
  // Kuyruk A6 (Gust of Wind): başarısız save'de büyücüden uzağa itme.
  const caster = state.combatants[z.casterId];
  if (failed && spec.push && caster?.pos && fx.hpAfter > 0) events.push(...pushAwayEvents(applyEvents(state, events), caster.pos, victim.id, spec.push, z.casterId, rng));
  // Büyü sürdükçe (Entangle, Web: tur sonu kurtulma save'i) ya da bu turun sonuna dek (Stinking Cloud) süren durumlar.
  if (failed && spec.hold && spec.conditions?.length && fx.hpAfter > 0) {
    const spell = spellById(z.spellId);
    events.push({ type: 'effect_added', targetId: victim.id, effect: {
      id: `${z.spellId}:${z.id}`, name: z.name, sourceId: z.casterId, grants: spec.conditions,
      ...(spec.hold === 'turn' ? { until: state.round + 1, untilOwnTurnEnd: true } : {}),
      ...(spec.hold === 'spell' && spell?.concentration && !z.esya ? { concentration: spell.name } : {}),
      ...(spec.hold === 'spell' && z.until !== undefined ? { until: z.until } : {}),
      // Kuyruk A8 (Stinking Cloud): eylem ve bonus eylem yasak (tepki serbest).
      ...(spec.noActBonus ? { noActBonus: true } : {}),
      // CILA: kurtulma eylemle STR (Athletics) kontrolü (`escape` komutu); tur sonu save'i yok.
      ...(spec.escape && !(spec.captive && globalRule(state, 'spellsK19')) ? { escapeCheck: { dc: z.dc } } : {}),
      // Kuyruk 19: tutsağın tur başı save'i (başarısızsa 4d8, başarılıysa kurtulur).
      // Mekanik matris K04 (kullanıcı kararı: metne göre, sürüm 83): tekrar save'i "Restrained hedef" atar; yakalandığı turun
      // başında henüz Restrained değildi, ilk tekrar sonraki turunun başında.
      ...(spec.captive && globalRule(state, 'spellsK19') ? { startSave: { ability: spec.save, dc: z.dc, dice: spec.captive.repeatDice, type: dtype ?? 'force',
        ...(matrisOn(state) ? { skip: { round: state.round, turnIndex: state.turnIndex } } : {}) } } : {}),
    } });
  }
  // Control Water girdabı (sürüm 84, `whirl`): başarısız save'de yakalanır (hız 0); kurtulma eylemle STR (Athletics) `escape`.
  // Başarılı save yakalanmış olanı bırakmaz (yalnız yeniden yakalanmaz); etki konsantrasyonla ve alandan çıkınca biter (`girdap.ts`).
  if (failed && spec.whirl && fx.hpAfter > 0 && !victim.effects?.some((e) => e.id === whirlEffectId(z))) {
    events.push({ type: 'effect_added', targetId: victim.id, effect: { id: whirlEffectId(z), name: z.name, sourceId: z.casterId, speedZero: true,
      escapeCheck: { dc: z.dc }, icon: spec.icon ?? '🌀', ...(z.concentration ? { concentration: z.concentration } : {}), ...(z.until !== undefined ? { until: z.until } : {}) } });
  }
  return events;
}

/** Control Water girdabının yakalama etkisinin kimliği (alan başına). */
export const whirlEffectId = (z: Pick<SpellZone, 'id'>): string => `girdap:${z.id}`;

/** Olay üreticilerini sırayla uygular (her biri öncekinin sonucunu görür). */
function chain(state: BattleState, makers: Array<(s: BattleState) => BattleEvent[]>): BattleEvent[] {
  let current = state;
  const out: BattleEvent[] = [];
  for (const f of makers) {
    const evs = f(current);
    out.push(...evs);
    current = applyEvents(current, evs);
  }
  return out;
}

const liveZone = (s: BattleState, id: string) => s.map?.zones?.find((x) => x.id === id);

/**
 * Yürüyüş ya da itme adımı (yaratık `to`dadır): girdiği alanların `enter` tetiği, içinde yürüdükçe `move` (Spike
 * Growth: her altıgen), yürüyen alanın (`anchorMove`) yaklaştığı yaratıklar.
 */
export function zoneStepEvents(state: BattleState, moverId: string, from: Offset | null, to: Offset | null, rng: Rng): BattleEvent[] {
  const zones = state.map?.zones ?? [];
  if (!zones.length) return [];
  const makers: Array<(s: BattleState) => BattleEvent[]> = [];
  const mover = state.combatants[moverId];
  const bodyIn = (z: SpellZone, at: Offset | null) => (mover ? bodyInZone(state, z, mover, at) : inZone(state, z, at));
  for (const z of strongestPerSpell(zones.filter((x) => x.anchorId !== moverId && bodyIn(x, to)))) {
    const spec = zoneSpecOf(z);
    if (!spec?.on) continue;
    const entered = !bodyIn(z, from);
    if (spec.on.includes('move') || (entered && spec.on.includes('enter'))) {
      makers.push((s) => { const live = liveZone(s, z.id); return live ? triggerEvents(s, live, moverId, rng) : []; });
    }
  }
  for (const z of zones.filter((x) => x.anchorId === moverId && zoneSpecOf(x)?.on?.includes('anchorMove'))) {
    for (const c of Object.values(state.combatants)) {
      if (!c.pos || bodyInZone(state, z, c, c.pos, from) || !bodyInZone(state, z, c, c.pos)) continue;
      makers.push((s) => { const live = liveZone(s, z.id); return live ? triggerEvents(s, live, c.id, rng) : []; });
    }
  }
  return chain(state, makers);
}

/** Tur başı ya da sonu: yaratığın bulunduğu alanların `start`/`end` tetiği. */
export function zoneTurnEvents(state: BattleState, id: string, phase: 'start' | 'end', rng: Rng): BattleEvent[] {
  const c0 = state.combatants[id];
  if (!c0?.pos || !state.map?.zones?.length) return [];
  // Kuyruk 19: girdap (Control Water): tur başında sudakiler merkeze çekilir; uzaklaşmak için Athletics (`escape`).
  let pulled = phase === 'start' ? vortexPullEvents(state, c0) : [];
  if (pulled.length) state = applyEvents(state, pulled);
  // Control Water girdabı (sürüm 84; `girdap.ts` kaydeder): alanın dışında, bandın içindeki yaratık merkeze çekilir (girişte tetik).
  if (phase === 'start') for (const h of START_PULL) {
    const me = state.combatants[id];
    const evs = me ? h(state, me, rng) : [];
    if (evs.length) { pulled = [...pulled, ...evs]; state = applyEvents(state, evs); }
  }
  const c = state.combatants[id] as Combatant;
  if (!c.pos || !state.map) return pulled;
  const k19 = globalRule(state, 'spellsK19');
  const here = strongestPerSpell((state.map.zones ?? []).filter((z) => (bodyInZone(state, z, c, c.pos) || (phase === 'end' && !!z.endHexes?.some((h) => sameHex(h, c.pos as Offset))))
    // Görev ZEMIN-SRD (225+; SRD "Slippery Ice"): buz yüzeyi turuna orada başlayanı da kaydırır.
    && (zoneSpecOf(z)?.on?.includes(phase) || (phase === 'start' && z.surface === 'ice' && zemin225On(state))) && !(k19 && zoneSpecOf(z)?.casterTurn)
    // Görev B94 (A2): büyücüsü düşmüşken duran alan (Holy Nimbus).
    && !(z.pausedIfCasterDown && sourceDown(state.combatants[z.casterId]))));
  return [...pulled, ...chain(state, here.map((z) => (s: BattleState) => { const live = liveZone(s, z.id); return live ? triggerEvents(s, live, id, rng) : []; }))];
}

const tileTerrain = (state: BattleState, h: Offset) => terrainOf(state.map?.tiles[h.row]?.[h.col] ?? '#');

/** Kuyruk 19: yaratığın içinde olduğu girdap (merkez ve DC); yoksa null. */
export function vortexOf(state: BattleState, c: Combatant): { center: Offset; dc: number; zone: SpellZone; pull: number } | null {
  if (!c.pos || !globalRule(state, 'spellsK19')) return null;
  for (const z of state.map?.zones ?? []) {
    const v = zoneSpecOf(z)?.vortex;
    // MESAFE-GOVDE-3 (169+ ince ızgara): gövdenin herhangi bir altıgeni girdabın suyunda.
    if (v && z.center && ayak169(state, c).some((b) => z.hexes.some((h) => sameHex(h, b)) && isLiquidTile(tileTerrain(state, b)))) return { center: z.center, dc: z.dc, zone: z, pull: v.pull };
  }
  return null;
}

function vortexPullEvents(state: BattleState, c: Combatant): BattleEvent[] {
  const v = vortexOf(state, c);
  if (!v || !c.pos || isAirborne(c)) return [];
  const out: BattleEvent[] = [];
  let at = c.pos;
  const size = sizeOf(state);
  for (let i = 0; i < v.pull && !sameHex(at, v.center); i++) {
    // 169+ ince ızgara: çekilen gövdenin hiçbir altıgeni engele ya da başka gövdeye girmez.
    const bos = (h: Offset) => !Object.values(state.combatants).some((o) => o.id !== c.id && o.hp > 0 && o.pos && ayak169(state, o).some((b) => sameHex(b, h))) && tileTerrain(state, h).movement !== 'blocked';
    const next = neighbors(at, size).filter((h) => distance(h, v.center) < distance(at, v.center) && ayak169(state, { ...c, pos: h }).every(bos))
      .sort((a, b) => distance(a, v.center) - distance(b, v.center))[0];
    if (!next) break;
    out.push({ type: 'pushed', targetId: c.id, from: at, to: next, by: v.zone.casterId });
    at = next;
  }
  out.push({ type: 'effect_added', targetId: c.id, effect: { id: 'whirlpool-pull', name: 'Girdap', sourceId: v.zone.casterId, until: state.round, untilOwnTurnEnd: true, escapeCheck: { dc: v.dc }, icon: '🌀' } });
  return out;
}

/** Girdaptaki yaratık (kaçmadıysa) merkezden uzaklaşan adım atamaz. */
export function vortexBlocks(state: BattleState, c: Combatant): ((h: Offset, prev: Offset) => boolean) | null {
  if (!c.effects?.some((e) => e.id === 'whirlpool-pull')) return null;
  const v = vortexOf(state, c);
  if (!v) return null;
  return (h, prev) => distance(h, v.center) > distance(prev, v.center);
}

/**
 * Kuyruk 19: Faithful Hound: büyücünün turunun başında alandaki (köpeğe 5 ft) tek düşmana ısırık (en düşük HP'li).
 */
export function casterTurnZoneEvents(state: BattleState, casterId: string, rng: Rng): BattleEvent[] {
  if (!state.map?.zones?.length || !globalRule(state, 'spellsK19')) return [];
  const out: BattleEvent[] = [];
  let s = state;
  for (const z of state.map.zones) {
    const spec = zoneSpecOf(z);
    if (z.casterId !== casterId || !spec?.casterTurn) continue;
    const prey = Object.values(s.combatants).filter((c) => c.pos && affects(s, z, spec, c) && bodyInZone(s, z, c, c.pos)).sort((a, b) => a.hp - b.hp)[0];
    if (!prey) continue;
    const evs = triggerEvents(s, z, prey.id, rng);
    out.push(...evs);
    s = applyEvents(s, evs);
  }
  return out;
}

/**
 * Kuyruk K61 (sürüm 44): büyücünün tur sonunda alanındaki herkes tetiklenir (`casterEnd`; Earthquake: "at the end of
 * each of your turns"). Dökümdeki tetik `on: ['cast']`.
 */
export function casterEndZoneEvents(state: BattleState, casterId: string, rng: Rng): BattleEvent[] {
  if (!state.map?.zones?.length || (state.kuralSurumu ?? 1) < 44) return [];
  const out: BattleEvent[] = [];
  let s = state;
  for (const z0 of state.map.zones) {
    const spec = zoneSpecOf(z0);
    if (z0.casterId !== casterId || !spec?.casterEnd) continue;
    const inside = Object.values(s.combatants).filter((c) => c.pos && c.hp > 0 && bodyInZone(s, z0, c, c.pos) && altitudeInZone(s, z0, spec, c));
    for (const c of inside) {
      const live = liveZone(s, z0.id);
      if (!live) break;
      const evs = triggerEvents(s, live, c.id, rng);
      out.push(...evs);
      s = applyEvents(s, evs);
    }
  }
  return out;
}

/** Kuyruk 19: büyücünün taşınabilir alanı (Faithful Hound; konsantrasyonsuz) varsa. */
export function movableZoneOf(state: BattleState, actor: Combatant): { zone: SpellZone; spell: Spell } | null {
  if (!globalRule(state, 'spellsK19')) return null;
  for (const z of state.map?.zones ?? []) {
    // Kuyruk A7: sürüm blokları (Dancing Lights bonus eylemle 60 ft).
    const sp0 = spellById(z.spellId);
    const sp = sp0 ? { ...sp0, mechanics: mechanicsAt(state, sp0) } : undefined;
    if (z.casterId === actor.id && sp?.mechanics.repeat?.moveZoneFt !== undefined) return { zone: z, spell: sp };
  }
  return null;
}

/** Kuyruk 19: alanı taşı (Faithful Hound: Magic eylemiyle 30 ft); altıgenler eksenel öteleme. */
export function shiftZoneEvents(state: BattleState, z: SpellZone, to: Offset, maxFt: number): BattleEvent[] | string {
  const from = z.center ?? z.hexes[Math.floor(z.hexes.length / 2)];
  if (!from) return 'Alanın merkezi yok.';
  if (hexToFt(distance(from, to), state) > maxFt) return `${z.name} en çok ${maxFt} ft taşınır.`;
  const a = offsetToAxial(from); const b = offsetToAxial(to);
  const size = sizeOf(state);
  const hexes = z.hexes.map((h) => { const x = offsetToAxial(h); return axialToOffset({ q: x.q + b.q - a.q, r: x.r + b.r - a.r }); })
    .filter((h) => !size || isInside(h, size));
  return [{ type: 'zone_moved', zoneId: z.id, hexes, center: to }];
}

/**
 * Alanların yürüme maliyeti: zorlu arazi (2; Plant Growth 4; uçan yaratık zorlu araziden etkilenmez) ve rüzgâr duvarı
 * (Small ve küçük uçan yaratık, Gaseous Form'daki yaratık geçemez: null). Altıgende alan yoksa 1.
 */
export function zoneMoveCost(state: BattleState, mover: Combatant): (h: Offset, prev?: Offset) => number | null {
  const zones = state.map?.zones ?? [];
  if (!zones.length) return () => 1;
  const flying = isAirborne(mover);
  // Kuyruk U1a: süzülen alanın zorlu arazisinden etkilenir (rüzgâr duvarında uçan sayılır).
  const grounded = groundBound(mover);
  const small = mover.size === 'T' || mover.size === 'S';
  const gaseous = !!mover.effects?.some((e) => e.noAttack);
  const web = !!mover.effects?.some((e) => e.webWalker);
  const ice = buzdaYurur(mover);
  // Kuyruk AS1b (alt soy etkisi `plantWalker`): bitkisel alanların zorlu arazisi yok sayılır.
  const plant = soyPlantWalker(mover);
  // Kuyruk S1 (sürüm 40): Gust of Wind'de büyücüye yaklaşma adım adım (önceki altıgene göre).
  const stepwise = ruleVersion(state) >= 40;
  return (h, prev) => {
    let cost = 1;
    // Kuyruk K62 (sürüm 46): Forcecage sınırı hiçbir yürüyüşle geçilmez (içeri ya da dışarı).
    if (cageStepBlocked(state, prev ?? mover.pos ?? h, h)) return null;
    for (const z of zones) {
      // Kuyruk K53 S4: geçici engel (dost geçer gibi kişiye göre olanlar da burada).
      if (z.barrier) {
        if (barriersOn(state) && z.barrier.blocksMove && z.hexes.some((x) => x.col === h.col && x.row === h.row) && !passesBarrier(z, mover)) return null;
        continue;
      }
      const spec = zoneSpecOf(z);
      if (!spec || !inZone(state, z, h)) continue;
      if (spec.solid) return null;
      if (spec.repel && repelled(state, z, mover)) return null;
      if (spec.windWall && ((flying && small) || gaseous)) return null;
      // Kuyruk 19: yalnızca düşmanlar için zorlu arazi (Conjure Minor Elementals).
      if (spec.difficultFor === 'enemies' && mover.side === z.side) continue;
      if ((web && isWebZone(z)) || (ice && z.surface === 'ice') || (plant && isPlantZone(z.spellId)) || zeminYok209(mover, z.surface, z.spellId, buzMu(z))) continue;
      if (spec.difficult && grounded) cost = Math.max(cost, spec.difficult);
      // Kuyruk A6 (Gust of Wind): hatta büyücüye (başlangıç yerinden) yaklaşan adım iki kat.
      const src = spec.costToward ? state.combatants[z.casterId]?.pos : undefined;
      const from = stepwise && prev ? prev : mover.pos;
      if (src && from && mover.id !== z.casterId && distance(h, src) < distance(from, src)) cost = Math.max(cost, spec.costToward as number);
    }
    return cost;
  };
}

/** Kuyruk S2: altıgen hafif örtülü mü (Web). */
export const lightlyObscured = (state: BattleState, at: Offset | null): boolean =>
  zonesAt(state, at).some((z) => zoneSpecOf(z)?.obscured === 'light');

/** Altıgen yoğun örtülü mü (Fog Cloud, Sleet Storm, Stinking Cloud). */
export const heavilyObscured = (state: BattleState, at: Offset | null): boolean =>
  zonesAt(state, at).some((z) => zoneSpecOf(z)?.obscured === 'heavy');

const SPELL_RESIST_ALL = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];
/** CILA: hasar profili konumla: Silence alanındaki yaratık Thunder hasarına bağışık (SRD 5.2.1). */
export function profileIn(state: BattleState, c: Combatant, spell = false,
  /** Görev TE99 (99+): hasarı veren (Irresistible Offense, Overcome Defenses: B/P/S direnci yok sayılır; SRD 5.2.1 s. 88). */ source?: Combatant): ReturnType<typeof damageProfile> {
  const pr = damageProfile(c);
  const p0 = source && overcomesDefenses(state, source) ? { ...pr, resistances: pr.resistances.filter((x) => !BPS.includes(x)) } : pr;
  // Kuyruk P11 (sözde tür `buyu`: paket `direnc.hasarKaynagi: buyu`): büyü hasarının her türüne direnç.
  const p1 = spell && ruleVersion(state) >= 42 && p0.resistances.includes('buyu') ? { ...p0, resistances: [...new Set([...p0.resistances, ...SPELL_RESIST_ALL])] } : p0;
  // Görev KATALOG-GUC-TAM (109+): hasarı verenin direnç delmesi (Ten Seals Core, Cosmic Star Flame, Sporoth zehri; `k109.pierceResist`).
  // Görev METIN-DUZELT PR B (201+): bağlı silahın ya da yakın dövüşün delmesi büyü ve alan hasarına geçmez (`delmeGecerli`).
  const p2 = source && katalog109On(state) ? pierced(p1, source, metinDuzelt2On(state) ? (id) => delmeGecerli(source, id) : undefined) : p1;
  // Görev METIN-DUZELT PR B (201+): Alpha Resonance: Alfa hattının gök gürültüsü hasarında direnç yok (`k109.hattaDirencsiz`).
  const hatli = source && metinDuzelt2On(state) ? c.effects?.find((e) => e.k109?.hattaDirencsiz)?.k109?.hattaDirencsiz : undefined;
  const p3 = hatli && source && gemHatOf(formMonsterId(source))?.hat === hatli.hat ? { ...p2, resistances: p2.resistances.filter((x) => x !== hatli.tur) } : p2;
  // Görev KATALOG-GUC-TAM (109+): direnç kaybı (Delta Yetişkin nefesi; `k109.noResist`).
  const p4 = katalog109On(state) && c.effects?.some((e) => e.k109?.noResist) ? { ...p3, resistances: [] } : p3;
  // Görev HEX-TAKIM (214): kırılan direnç sonradan eklenen (büyü hasarına) dirençle geri gelmez.
  const kirik = kirikDirenc(c);
  const p = kirik.length ? { ...p4, resistances: p4.resistances.filter((x) => !kirik.includes(x)) } : p4;
  return c.pos && silencedAt(state, c.pos) && !p.immunities.includes('thunder') ? { ...p, immunities: [...p.immunities, 'thunder'] } : p;
}

/** Görev KATALOG-GUC-TAM (109+): kaynağın `pierceResist` etkileri: türlerin direnci yok, bağışıklık dirence iner ya da yok sayılır. */
export function pierced<P extends { resistances: string[]; immunities: string[] }>(p: P, source: Combatant, gecerli?: (effectId: string) => boolean): P {
  let out = p;
  for (const e of source.effects ?? []) {
    const pr = e.k109?.pierceResist;
    if (!pr || (gecerli && !gecerli(e.id))) continue;
    const hit = (t: string) => !pr.types || pr.types.includes(t);
    const moved = pr.immuneToResist && !pr.ignoreImmune ? out.immunities.filter(hit) : [];
    out = { ...out, resistances: [...out.resistances.filter((t) => !hit(t)), ...moved],
      immunities: pr.ignoreImmune || pr.immuneToResist ? out.immunities.filter((t) => !hit(t)) : out.immunities };
  }
  return out;
}

/** Altıgen sessiz mi (Silence): sözlü bileşenli büyü yapılamaz. */
const BPS = ['bludgeoning', 'piercing', 'slashing'];
/** Görev TE99 (99+, SRD 5.2.1 s. 88 "The Bludgeoning, Piercing, and Slashing damage you deal always ignores Resistance"): yalnız silah değil, verdiği bütün hasar. */
export const overcomesDefenses = (state: BattleState, c: Combatant): boolean => te99On(state) && !!c.k19Traits && !!c.traits?.includes('overcome-defenses');
export const silencedAt = (state: BattleState, at: Offset | null): SpellZone | undefined =>
  zonesAt(state, at).find((z) => zoneSpecOf(z)?.silence);

/** İki altıgen arasında (uçlar hariç) rüzgâr duvarı (iki yanın da çizgisi duvardan geçiyorsa). */
export function windWallBetween(state: BattleState, from: Offset, to: Offset): SpellZone | undefined {
  const walls = (state.map?.zones ?? []).filter((z) => zoneSpecOf(z)?.windWall);
  if (!walls.length) return undefined;
  const crosses = (path: Offset[]) => walls.find((w) => path.slice(1, -1).some((h) => w.hexes.some((x) => sameHex(x, h))));
  const a = crosses(line(from, to, 1));
  const b = crosses(line(from, to, -1));
  return a && b ? a : undefined;
}

/**
 * Saldırıya alanların etkisi (`checkReach`): yoğun örtüdeki hedef görülmez (dezavantaj), yoğun örtüdeki saldıran
 * görülmez (avantaj); menzilli silah saldırısı rüzgâr duvarından geçemez.
 */
export function zoneAttackSources(state: BattleState, attacker: Combatant, target: Combatant, ranged: boolean, spell: boolean, label?: string): { sources: ModeSource[]; autoMiss?: string } {
  if (!state.map?.zones?.length || !attacker.pos || !target.pos) return { sources: [] };
  // CILA: menzilli silah saldırısı rüzgâr duvarından geçerken otomatik ıskalar (SRD 5.2.1 Wind Wall).
  const wall0 = ranged && !spell ? windWallBetween(state, attacker.pos, target.pos) : undefined;
  // Kuyruk S2 (sürüm 41): dev kaya ve kuşatma mermisi (saldırı adında `siegePass` sözcüğü) duvardan geçer.
  const siege = !!wall0 && ruleVersion(state) >= 41 && !!label && (zoneSpecOf(wall0)?.siegePass ?? []).some((w) => label.toLowerCase().includes(w));
  const wall = siege ? undefined : wall0;
  const out: ModeSource[] = [];
  // Kuyruk A7 (sürüm 36): Blindsight/Truesight menzilindeki yoğun örtü (Darkness, Fog Cloud) görüşü kesmez.
  const v36 = ruleVersion(state) >= 36;
  // Kuyruk K68c (sürüm 52): irtifalı uçta yoğun örtü yükseklikle: uçtaki yaratık alanın tepesinin üstündeyse örtüde değil,
  // aradaki altıgende hat tepenin üstünden geçerse örtü görüşü kesmez. İki uç da 0 irtifada: bugünkü kod aynen.
  // Kuyruk K73c (sürüm 64+): havada merkezli yoğun örtü (`SpellZone.air`) varken yükseklikli yol: alan yalnız kendi aralığında;
  // uçtaki yaratık prizma bandı aralıkla kesişirse örtüde. Hava alanı yokken 63'teki kod aynen.
  const v64air = k73cOn(state) && (state.map.zones ?? []).some((z) => z.air);
  const alt3 = (((attacker.altitudeFt ?? 0) !== 0 || (target.altitudeFt ?? 0) !== 0) && ruleVersion(state) >= 52) || v64air || attacker.boyFt !== undefined || target.boyFt !== undefined;
  const heavyZ = (z: SpellZone, ft: number) => { const sp = zoneSpecOf(z); return sp?.obscured === 'heavy' && (z.air && v64air ? ft >= z.air.loFt && ft <= z.air.hiFt : ft <= zoneTopFt(z, sp)); };
  // KATALOG-GUC (218 verisi): Buhar Gözü: bakanın yakınındaki buhar yüzeyi onun görüşünü kesmez (karşı tarafınkini keser).
  const buharli = !!(buharGozuFt(attacker) || buharGozuFt(target));
  const gorulur = (bakan: Combatant, z: SpellZone, at: Offset | null) => buharli && z.surface === 'steam' && !!at && !!buharGozuFt(bakan) && hexToFt(uzak166(state, bakan, at), state) <= buharGozuFt(bakan);
  const yogun = (at: Offset | null, bakan: Combatant) => (buharli ? zonesAt(state, at).some((z) => zoneSpecOf(z)?.obscured === 'heavy' && !gorulur(bakan, z, at)) : heavilyObscured(state, at));
  const heavyAt = (at: Offset, ft: number, bakan: Combatant) => zonesAt(state, at).some((z) => heavyZ(z, ft) && !gorulur(bakan, z, at));
  const heavyOn = (c: Combatant, bakan: Combatant) => zonesAt(state, c.pos).some((z) => !gorulur(bakan, z, c.pos) && (z.air && v64air ? zoneSpecOf(z)?.obscured === 'heavy' && inZoneAir(z, c) : heavyZ(z, altitudeOf(c))));
  const targetHidden = (alt3 ? heavyOn(target, attacker) : yogun(target.pos, attacker)) && !(v36 && senseSees(state, attacker, target));
  const attackerHidden = (alt3 ? heavyOn(attacker, target) : yogun(attacker.pos, target)) && !(v36 && senseSees(state, target, attacker));
  if (targetHidden) out.push({ effect: 'disadvantage', reason: 'Görülmeyen hedef (yoğun örtü)' });
  if (attackerHidden) out.push({ effect: 'advantage', reason: 'Görülmeyen saldıran (yoğun örtü)' });
  // CILA: aradaki yoğun örtü (Fog Cloud, Stinking Cloud…) görüşü keser: iki taraf da birbirini görmez (avantaj ve
  // dezavantaj birbirini götürür; SRD 5.2.1 Unseen Attackers and Targets). Çizginin iki ucu yukarıda sayıldı.
  // Uçlardan biri örtüdeyse B2'nin kuralı geçerli (yukarıda); yalnızca ikisi de dışındayken aradaki örtü sayılır.
  const path = !targetHidden && !attackerHidden ? line(attacker.pos, target.pos) : [];
  const ea = alt3 ? eyeFt(attacker) : 0; const eb = alt3 ? eyeFt(target) : 0;
  const arada = (bakan: Combatant) => path.length > 2 && (alt3
    ? path.some((h, i) => i > 0 && i < path.length - 1 && heavyAt(h, ea + ((eb - ea) * i) / (path.length - 1), bakan))
    : path.slice(1, -1).some((h) => yogun(h, bakan)));
  const between = arada(attacker);
  if (between) out.push({ effect: 'disadvantage', reason: 'Görülmeyen hedef (arada yoğun örtü)' });
  if (buharli ? arada(target) : between) out.push({ effect: 'advantage', reason: 'Görülmeyen saldıran (arada yoğun örtü)' });
  // Kuyruk 18 H2: Antilife Shell: dışarıdan içerideki hedefe yakın dövüş ulaşmaz.
  const shell = !ranged ? (state.map.zones ?? []).find((z) => zoneSpecOf(z)?.repel && inZone(state, z, target.pos) && repelled(state, z, attacker)) : undefined;
  // Görev KARAR104 (sürüm 104, A1 Storm of Vengeance 5–10. tur): "ranged attacks with weapons are impossible there": saldıran ya da
  // hedef alandaysa menzilli silah saldırısı ulaşmaz.
  const storm = ranged && !spell ? (state.map.zones ?? []).find((z) => zoneSpecOf(z)?.noRangedWeapon && (inZone(state, z, attacker.pos) || inZone(state, z, target.pos))) : undefined;
  const blocked = wall ?? shell ?? storm;
  return { sources: out, ...(blocked ? { autoMiss: blocked.name } : {}) };
}

/** Kuyruk 18 H2: itici auranın dışındaki, Undead/Construct olmayan, aurayı taşımayan yaratık. */
/**
 * Kuyruk 19: Antilife Shell: büyücü yürüyüp etkilenen bir yaratığı bariyerden geçmeye zorlarsa (yaratık auranın içine
 * düşerse) büyü biter (SRD 5.2.1). Komut sonunda, anahtar `spellsK19`.
 */
export function repelPushEvents(before: BattleState, after: BattleState): BattleEvent[] {
  if (!globalRule(after, 'spellsK19')) return [];
  const out: BattleEvent[] = [];
  for (const z of after.map?.zones ?? []) {
    const spec = zoneSpecOf(z);
    if (!spec?.repel || !z.anchorId) continue;
    const a0 = before.combatants[z.anchorId]?.pos;
    const a1 = after.combatants[z.anchorId]?.pos;
    if (!a0 || !a1 || sameHex(a0, a1)) continue;
    const z0 = before.map?.zones?.find((x) => x.id === z.id) ?? z;
    const caught = Object.values(after.combatants).some((c) => {
      if (!c.pos || c.hp <= 0 || c.id === z.anchorId) return false;
      const type = c.creatureType ?? 'humanoid';
      if (type === 'undead' || type === 'construct') return false;
      const was = before.combatants[c.id]?.pos;
      return inZone(after, z, c.pos) && !!was && !inZone(before, z0, was);
    });
    if (caught && after.combatants[z.casterId]?.concentration?.spell === z.concentration) out.push({ type: 'concentration_ended', actorId: z.casterId, label: z.name });
  }
  return out;
}

function repelled(state: BattleState, z: SpellZone, c: Combatant): boolean {
  if (c.id === z.anchorId || !c.pos || inZone(state, z, c.pos)) return false;
  const type = c.creatureType ?? 'humanoid';
  return type !== 'undead' && type !== 'construct';
}

/** Alan büyüsü yapılırken ya da taşınırken altıgenler (büyünün alanı; duvar şekli `rules/area.ts`). */
function castHexes(state: BattleState, actor: Combatant, spell: Spell, aim: Offset | null, wallShape?: 'arc' | 'ring', cmd?: CastCommand, airFt?: number): Offset[] | CommandResult {
  if (!state.map || !actor.pos) return fail('Alan büyüsü yalnızca haritalı savaşta.');
  // Kuyruk K62 (sürüm 46, Forcecage): hazır ayarlı kafes ya da kutu; hedef altıgen menzilde olmalı.
  const cg = spell.mechanics.zone?.cage;
  // Kuyruk K65b (sürüm 49, `freeShape`): Forcecage serbest şekil: seçilen bitişik altıgenler (kutu en çok 4, kafes 19;
  // menzil her altıgende, görüş ilkinde). Hapis, itme, CHA save ve görüş kesme K62'deki gibi alanın altıgenlerinden.
  const fs = cg ? scaleFreeShape(spell.mechanics.freeShape, state) : undefined;
  if (cg && fs) {
    const hexes = cmd?.targetHexes?.length ? cmd.targetHexes : aim ? [aim] : [];
    const why = freeShapeProblem(state, actor, spell, freeShapeFor(fs, cmd?.choice ?? null), hexes);
    return why ? fail(why) : hexes;
  }
  if (cg) {
    if (!aim) return fail(`${spell.name}: hedef altıgen seç.`);
    if (hexToFt(uzak166(state, actor, aim), state) > spell.rangeFt) return fail(`${spell.name}: hedef menzil dışında (${spell.rangeFt} ft).`);
    return castCageHexes(state, aim, cmd?.choice === 'cage' ? 'bars' : 'box', hexesWithin(cg.barsRadiusFt, state));
  }
  // Kuyruk K67b (sürüm 51, Dancing Lights): ayrı ışık noktaları (en çok 4, `targetHexes`) ya da birleşik biçim (tek nokta).
  if (danceMax(state, spell)) {
    const combined = cmd?.choice === DANCE_COMBINED;
    const pts = !combined && cmd?.targetHexes?.length ? cmd.targetHexes : aim ? [aim] : [];
    const why = danceProblem(state, actor, spell, pts, combined);
    return why ? fail(why) : pts;
  }
  if (!spell.area) return fail(`${spell.name}: alan tanımı yok.`);
  // Kuyruk S2 (sürüm 41, Wind Wall `wallPath`): serbest duvar: birbirine bitişik altıgen yolu (en çok N), ilki menzilde.
  const wp = ruleVersion(state) >= 41 ? wallPathOf(spell.mechanics, state) : undefined;
  if (wp && cmd?.targetHexes?.length) return wallPathHexes(state, actor, spell, cmd.targetHexes, wp, spell.mechanics.pathRules);
  // Kuyruk S2 (sürüm 41, Plant Growth `excludable`): seçilen altıgenler alanın dışında kalır.
  if (ruleVersion(state) >= 41 && spell.mechanics.excludable && cmd?.excludeHexes?.length) {
    const r = castHexes(state, actor, spell, aim, wallShape);
    if (!Array.isArray(r)) return r;
    const out = r.filter((h) => !cmd.excludeHexes?.some((x) => sameHex(x, h)));
    return out.length ? out : fail(`${spell.name}: bütün alan dışarıda bırakılamaz.`);
  }
  // CILA: duvar yay biçiminde de kurulabilir (Wind Wall).
  const area = wallShape && spell.area.shape === 'wall' ? { ...spell.area, bend: wallShape } : spell.area;
  const pick = pickArea(state, actor, area, spell.rangeFt, aim, 'büyü', airFt);
  if ('ok' in pick) return pick;
  return pick.hexes;
}

/** Kuyruk S2: Wind Wall serbest yol: bitişik altıgenler, tekrarsız, ilki büyü menzilinde, hepsi harita içinde. */
function wallPathHexes(state: BattleState, actor: Combatant, spell: Spell, path: Offset[], max: number, rules?: { rangeAll?: boolean; sightFirst?: boolean }): Offset[] | CommandResult {
  // Kuyruk K65b: denetim seçiciyle ortak (`freeShape.ts` `pathProblem`; iletiler ve sıra aynı). K65c: panelli duvarlarda ek kurallar.
  const why = pathProblem(state, actor, spell, path, max, rules);
  return why ? fail(why) : path;
}

/** Yeni alanın kimliği: büyü + büyücü + sıra (konsantrasyonsuz büyüler birden çok kez yapılabilir). */
export function newZoneId(state: BattleState, spellId: string, casterId: string): string {
  const used = new Set((state.map?.zones ?? []).map((z) => z.id));
  let n = 1;
  while (used.has(`${spellId}:${casterId}:${n}`)) n++;
  return `${spellId}:${casterId}:${n}`;
}

/**
 * Alan büyüsü (`mechanics.zone`): slot, konsantrasyon, alan oluşur ve içindekiler `cast` tetiğine uğrar. `repeat`
 * (`spell_followup`, Moonbeam): slotsuz, büyücünün alanı yeni yere taşınır; taşınan alan içindekileri yine tetikler.
 */
export function executeZoneCast(state: BattleState, actor: Combatant, cmd: CastCommand, spell0: Spell, rng: Rng, repeat = false): CommandResult {
  const spec0 = spell0.mechanics.zone as ZoneSpec;
  const named = cmd.targetId ? state.combatants[cmd.targetId] : undefined;
  if (cmd.targetId && !named) return fail('Hedef bulunamadı.');
  const aim = cmd.targetHex ?? named?.pos ?? null;
  const existing = repeat ? (state.map?.zones ?? []).find((z) => z.spellId === spell0.id && z.casterId === actor.id) : undefined;
  if (repeat && !existing) return fail(`${spell0.name}: taşınacak alan yok.`);
  // Kuyruk A8 (Moonbeam, `repeat.moveFt`): taşıma mesafesi sınırlı (merkezden en çok bu kadar ft).
  const moveFt = spell0.mechanics.repeat?.moveFt;
  const from = existing ? existing.center ?? existing.hexes[Math.floor(existing.hexes.length / 2)] : undefined;
  if (existing && moveFt && aim && from && hexToFt(distance(from, aim), state) > moveFt) return fail(`${spell0.name} en çok ${moveFt} ft taşınır.`);
  const slot = repeat ? { ok: true as const, slotLevel: actor.concentration?.slotLevel ?? spell0.level, events: [] as BattleEvent[] }
    : spendSlot(actor, spell0.level, cmd.slotLevel, spell0.name, cmd.free);
  if (!slot.ok) return slot;
  // Görev K9b: yukarı slotta alan büyür (Fog Cloud +20 ft yarıçap).
  const spell = atSlot(spell0, slot.slotLevel);
  // Kuyruk K68a (sürüm 52): zemine merkezli kürenin tepesi yarıçap (yukarı slot dahil; Fog Cloud, Stinking Cloud).
  const spec: ZoneSpec = spec0.heightFromRadius && spell.area && ruleVersion(state) >= 52 ? { ...spec0, heightFt: spell.area.sizeFt } : spec0;
  // Kuyruk 18 H2: büyücüye bağlı yürüyen alan (Antilife Shell).
  if (spec.anchorSelf && !repeat) {
    const evs: BattleEvent[] = [...slot.events, ...concentrationEvent(state, actor, spell, slot.slotLevel),
      { type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: slot.slotLevel, note: `${hexToFt(spec.anchorSelf, state)} ft aura` }];
    evs.push(anchoredZoneEvent(applyEvents(state, evs), actor, spell, actor.id, spec.anchorSelf, slot.slotLevel ?? spell.level));
    return finish(state, evs);
  }
  // Kuyruk K73c (sürüm 64+, Görev 3): havada merkezli küre/silindir alanı (`targetFt`); taşımada yükseklik aynı kalır.
  const airFt = !existing && k73cOn(state) && cmd.targetFt ? cmd.targetFt : 0;
  if (airFt) {
    const why = airCenterProblem(state, actor, spell.area, spell.rangeFt, aim, airFt, spec);
    if (why) return fail(why);
  }
  const hexes = castHexes(state, actor, spell, aim, cmd.wallShape, cmd, airFt || undefined);
  if (!Array.isArray(hexes)) return hexes;
  // Kuyruk 19: Guardian of Faith boş bir altıgende belirir.
  if (spec.occupy && !existing && aim && globalRule(state, 'spellsK19') && Object.values(state.combatants).some((c) => c.hp > 0 && c.pos && bodyAt(state, c, c.pos).some((b) => sameHex(b, aim)))) {
    return fail(`${spell.name} boş bir altıgende belirmeli.`);
  }
  // Görev YZ-HIZ: yapay zekâ yalnız kurulacak yeri soruyorsa alan kurulmaz (`yzSuzgec.ts`; süzgeç yokken etkisiz; bundan sonra ret yok).
  if (!repeat && zeminSuzuldu(hexes)) return fail(SUZULDU);
  // Kuyruk K66a (sürüm 50): Earthquake yarık sayısı (1d6) dökümde atılır; büyücü aynı turda yerleştirir (`fissure.ts`).
  const fissureCount = spec.fissures && !existing && ruleVersion(state) >= 50 ? rollDice(spec.fissures.count, rollTag(rng, { by: actor.id })).total : 0;
  const events: BattleEvent[] = [...slot.events, ...(repeat ? [] : concentrationEvent(state, actor, spell, slot.slotLevel))];
  events.push({ type: 'spell_cast', actorId: actor.id, targetId: null, label: repeat ? `${spell.name} (taşındı)` : spell.name, slotLevel: repeat ? null : slot.slotLevel,
    note: `${hexes.length} altıgen${fissureCount ? ` · yarık ${spec.fissures?.count} = ${fissureCount}` : ''}` });
  let zone: SpellZone;
  if (existing) {
    zone = { ...existing, hexes, ...(moveFt && aim ? { center: aim } : {}) };
    events.push({ type: 'zone_moved', zoneId: existing.id, hexes, ...(moveFt && aim ? { center: aim } : {}) });
  } else {
    const after = applyEvents(state, events);
    zone = {
      id: newZoneId(after, spell.id, actor.id), spellId: spell.id, name: spell.name, casterId: actor.id, side: actor.side,
      dc: actor.spellSaveDc ?? 10, slotLevel: slot.slotLevel ?? spell.level, hexes,
      // Kuyruk A7 (sürüm 36): sürüm blokları alanın kuralını değiştirdiyse kural alanda saklanır (replay ve yükleme aynı).
      ...(ruleVersion(state) >= 36 && spec !== spellById(spell.id)?.mechanics.zone ? { spec } : {}),
      // Kuyruk 19: kaplanan merkez (Guardian of Faith) ve taşınabilir merkez (Faithful Hound).
      ...((spec.occupy || spec.casterTurn) && aim && globalRule(state, 'spellsK19') ? { center: aim } : {}),
      // Kuyruk A8 (Moonbeam, `repeat.moveFt`): taşıma mesafesi merkezden ölçülür.
      ...(moveFt && aim && !(spec.occupy || spec.casterTurn) ? { center: aim } : {}),
      // Kuyruk 19: Wall of Fire: hasar veren yüz (varsayılan büyücüden uzak yan).
      ...(spec.sideDamage && globalRule(state, 'spellsK19') ? { endHexes: fireSideHexes(state, actor, hexes, cmd.choice === 'near' ? 'near' : 'far') } : {}),
      // Görev K13B: yüzey olan alan (Stinking Cloud → zehir bulutu): kural ve tepkimeler yüzey yolundan.
      ...(spec.surface ? { surface: spec.surface } : {}),
      // Kuyruk S2 (sürüm 41, Spike Growth `camouflaged`): büyücünün karşı tarafından gizli (fark eden `seenBy`).
      ...(spec.camouflaged && ruleVersion(state) >= 41 ? { hiddenFrom: actor.side === 'party' ? 'enemies' as const : 'party' as const, seenBy: [] } : {}),
      ...(spec.cage ? { cage: cmd.choice === 'cage' ? 'bars' as const : 'box' as const } : {}),
      // Kuyruk K62: boncuk konsantrasyona alanda değil, patlama kancasında bağlıdır (patlamadan önce kalkmasın).
      ...(spec.bead && aim ? { center: aim, bead: { until: state.round + spec.bead.rounds - 1, throwFt: spec.bead.throwFt } } : {}),
      ...(spell.concentration && !spec.bead ? { concentration: spell.name } : {}),
      ...(airFt && spell.area ? { air: airSpanFt(spell.area.sizeFt, cylinderHeightFt(spell.mechanics, spec), airFt) } : {}),
      ...(spec.rounds !== undefined ? { until: state.round + spec.rounds - 1 } : {}),
      // Görev KARAR104 (sürüm 104, A1): aşamalı alan 1. aşamada başlar (`stormStage.ts` büyücünün sonraki tur başlarında ilerletir).
      ...(Array.isArray(spec.stages) && karar104On(state) ? { stage: 1 } : {}),
      ...(fissureCount ? { fissures: { count: fissureCount, turn: turnKey(state) } } : {}),
      // Kuyruk K67b: Dancing Lights ışık noktaları (taşıma ilk ışıktan ölçülür); birleşik biçim adında.
      ...(danceMax(state, spell) ? { center: hexes[0], ...(cmd.choice === DANCE_COMBINED ? { name: `${spell.name} (birleşik)` } : {}) } : {}),
    };
    events.push({ type: 'zone_created', zone });
    // Kuyruk K62: kafes açılırken kısmen içeride ya da sığmayan yaratık dışarı itilir.
    if (zone.cage) events.push(...cageOpenEvents(applyEvents(state, events), zone));
    // Kuyruk 19: duvarın açıldığı altıgendeki yaratık yana itilir (Wall of Force/Stone); kapatılan DEX save.
    events.push(...wallOpenEvents(applyEvents(state, events), actor, zone, cmd.choice === 'near' || cmd.choice === 'far' ? cmd.choice : undefined, rng));
    // Kuyruk A7 (Darkness, `dispelLight`): örtüştüğü, en çok bu seviyedeki büyülerin ışığı kalkar (yaratıktaki ışık etkisi,
    // ışık alanı, nesne ışığı).
    if (spec.dispelLight !== undefined) events.push(...dispelLightEvents(state, hexes, spec.dispelLight));
    // Kuyruk A8 (Wind Wall, `dispersesGas`): duvarın değdiği gaz/buhar bulutları dağılır ("keeps fog, smoke, and other gases at bay").
    if (spec.dispersesGas) events.push(...disperseEvents(applyEvents(state, events), hexes));
    // Görev B4: Daylight örtüştüğü Darkness alanlarını kaldırır (büyücünün konsantrasyonu sürer, alan yok olur).
    for (const other of state.map?.zones ?? []) {
      if (spec.dispels?.includes(other.spellId) && zoneHexes(state, other).some((h) => hexes.some((x) => sameHex(x, h)))) {
        events.push({ type: 'zone_ended', zoneId: other.id, name: other.name, reason: 'dispelled' });
      }
    }
  }
  if (spec.on?.includes('cast')) {
    const current = applyEvents(state, events);
    const inside = Object.values(current.combatants).filter((c) => c.pos && bodyAt(current, c, c.pos).some((b) => hexes.some((h) => sameHex(h, b)))
      // Kuyruk S2 (sürüm 41): alanın tepesinin üstündeki uçan etkilenmez.
      && altitudeInZone(current, zone, zoneSpecOf(zone), c));
    const castSpec = spec.castTrigger ? { ...spec, ...spec.castTrigger } : undefined;
    // Mekanik matris B05 (sürüm 83+): noktadan çıkan alanda (küre, silindir, küp) DEX save'ine çıkış noktasından siper;
    // tam siper arkasındaki etkilenmez (SRD Cover; alan büyüleriyle aynı `coverFrom`). Aynı anda save atanlar için hasar
    // bir kez atılır (SRD 5.2.1 "Damage against Multiple Targets"). 82 ve altı aynen.
    const m83 = matrisOn(state);
    const origin = m83 && !existing && spell.area?.origin === 'point' && spell.area.shape !== 'wall' && aim ? aim : null;
    const lofs = new Map(inside.map((c) => [c.id, origin ? coverFrom(current, origin, c, [actor.id]) : null]));
    const victims = inside.filter((c) => !lofs.get(c.id)?.blocked);
    const s1 = castSpec ?? spec;
    // Görev YZ-HIZ: yapay zekâ denemesi: kurulurken dostuna save attıran alan zaten seçilmez (`yzSuzgec.ts`; süzgeç yokken etkisiz).
    if (alanSuzgeciVar() && m83 && s1.save && !s1.heal && !s1.healAllies && !s1.captive
      && alanSuzuldu(victims.filter((c) => affects(current, zone, s1, c)).map((c) => ({ c, lof: s1.save === 'dex' ? lofs.get(c.id) : null })), inside.map((c) => ({ c })), zone.damageType ?? s1.damageType ?? '')) return fail(SUZULDU);
    const expr1 = m83 && s1.damage ? zoneDamage(zone, s1) : null;
    const rolled = expr1 ? rollDice(expr1, rollTag(rng, { kind: 'damage', by: actor.id })) : undefined;
    events.push(...chain(current, victims.map((c) => (s: BattleState) => {
      // 83+: yapım anı etkisi eşzamanlı; büyücünün kendi save hasarıyla konsantrasyonu bozulsa da diğerleri yine etkilenir.
      const live = liveZone(s, zone.id) ?? (m83 ? zone : undefined);
      return live ? triggerEvents(s, live, c.id, rng, castSpec, m83 ? { cover: lofs.get(c.id)?.cover ?? 0, ...(rolled ? { rolled } : {}) } : undefined) : [];
    })));
  }
  return finish(state, events);
}

/** Yürüyen alanın oluşumu (çağırma: Flaming Sphere, Conjure Animals): bağlı yaratık ve yarıçap. */
export function anchoredZoneEvent(state: BattleState, actor: Combatant, spell: Spell, anchorId: string, radius: number, slotLevel: number, damageType?: string): BattleEvent {
  const spec = spell.mechanics.zone as ZoneSpec;
  return { type: 'zone_created', zone: {
    id: newZoneId(state, spell.id, actor.id), spellId: spell.id, name: spell.name, casterId: actor.id, side: actor.side,
    dc: actor.spellSaveDc ?? 10, slotLevel, hexes: [], anchorId, radius, ...(damageType ? { damageType } : {}),
    // Kuyruk A8: sürüm blokları kuralı değiştirdiyse alanda saklanır (Flaming Sphere ışığı).
    ...(ruleVersion(state) >= 36 && spec !== spellById(spell.id)?.mechanics.zone ? { spec } : {}),
    ...(spell.concentration ? { concentration: spell.name } : {}),
    ...(spec.rounds !== undefined ? { until: state.round + spec.rounds - 1 } : {}),
  } };
}

/**
 * Kuyruk 19: büyücünün turunun başında ondan uzaklaşan alanlar (Cloudkill: 10 ft). Yön büyücüden alanın merkezine en
 * yakın eksen; harita dışına taşan altıgenler düşer, hiç kalmazsa alan biter. Anahtar `spellsK19`.
 */
export function zoneDriftEvents(state: BattleState, casterId: string): BattleEvent[] {
  const caster = state.combatants[casterId];
  if (!caster?.pos || !state.map?.zones?.length || !globalRule(state, 'spellsK19')) return [];
  const size = sizeOf(state);
  const out: BattleEvent[] = [];
  for (const z of state.map.zones) {
    const spec = zoneSpecOf(z);
    if (z.casterId !== casterId || z.anchorId || !spec?.drift || !z.hexes.length) continue;
    const ax = z.hexes.map(offsetToAxial);
    const c = { q: ax.reduce((n, a) => n + a.q, 0) / ax.length, r: ax.reduce((n, a) => n + a.r, 0) / ax.length };
    const from = offsetToAxial(caster.pos);
    const v = { q: c.q - from.q, r: c.r - from.r };
    // En yakın eksen: vektörle iç çarpımı en büyük yön (küp koordinatında).
    const dot = (d: { q: number; r: number }) => d.q * v.q + d.r * v.r + (-d.q - d.r) * (-v.q - v.r);
    const dir = [...AXIAL_DIRECTIONS].sort((a, b) => dot(b) - dot(a))[0] as { q: number; r: number };
    const steps = Math.round(ftToHex(spec.drift, state));
    const moved = ax.map((a) => axialToOffset({ q: a.q + dir.q * steps, r: a.r + dir.r * steps }))
      .filter((h) => h.col >= 0 && h.row >= 0 && h.col < size.cols && h.row < size.rows);
    out.push(moved.length ? { type: 'zone_moved', zoneId: z.id, hexes: moved } : { type: 'zone_ended', zoneId: z.id, name: z.name, reason: 'expired' });
  }
  return out;
}

/**
 * Mekanik matris B21 (sürüm 83): kayan bulut (Cloudkill, Incendiary Cloud; `drift`) yeni kapladığı yaratığa save attırır.
 * SRD 5.2.1: "A creature must also make this save when the Sphere moves into its space and when it enters the Sphere or
 * ends its turn there. A creature makes this save only once per turn." Giriş tetiği (`enter`) olan alanlarda; turda bir
 * kez kuralı alanın `once` kaydıyla (`triggerEvents`).
 */
export function zoneDriftEnterEvents(before: BattleState, after: BattleState, moved: readonly BattleEvent[], rng: Rng): BattleEvent[] {
  if (!matrisOn(after)) return [];
  const makers: Array<(s: BattleState) => BattleEvent[]> = [];
  for (const e of moved) {
    if (e.type !== 'zone_moved') continue;
    const z0 = before.map?.zones?.find((x) => x.id === e.zoneId);
    const z1 = liveZone(after, e.zoneId);
    if (!z0 || !z1 || !zoneSpecOf(z1)?.on?.includes('enter')) continue;
    for (const c of Object.values(after.combatants)) {
      if (!c.pos || bodyInZone(before, z0, c, c.pos) || !bodyInZone(after, z1, c, c.pos)) continue;
      makers.push((s) => { const live = liveZone(s, z1.id); return live ? triggerEvents(s, live, c.id, rng) : []; });
    }
  }
  return chain(after, makers);
}

/** Kuyruk A7: alanla örtüşen, en çok `maxLevel` seviyedeki büyülerin ışıkları (etki, alan, nesne) kalkar. */
function dispelLightEvents(state: BattleState, hexes: Offset[], maxLevel: number): BattleEvent[] {
  const inArea = (h: Offset) => hexes.some((x) => sameHex(x, h));
  const low = (spellId: string) => { const sp = spellById(spellId); return !!sp && sp.level <= maxLevel; };
  const out: BattleEvent[] = [];
  for (const c of Object.values(state.combatants)) {
    if (!c.pos || !inArea(c.pos)) continue;
    // Kuyruk K67b: loş ışık da ışıktır (SRD: "Bright Light or Dim Light created by a spell"; `lightDim` yalnız sürüm 51+).
    for (const e of c.effects ?? []) if ((e.light !== undefined || !!e.lightDim) && e.id.startsWith('spells:') && low(e.id.slice(7).split(':')[0] as string)) out.push({ type: 'effect_ended', targetId: c.id, effectId: e.id, name: e.name, reason: 'dispelled' });
  }
  for (const z of state.map?.zones ?? []) {
    if (((z.spec ?? zoneSpecOf(z))?.light !== undefined || (z.spec ?? zoneSpecOf(z))?.lightDim !== undefined) && low(z.spellId) && zoneHexes(state, z).some(inArea)) out.push({ type: 'zone_ended', zoneId: z.id, name: z.name, reason: 'dispelled' });
  }
  for (const o of state.map?.objects ?? []) {
    const at = o.carriedBy ? state.combatants[o.carriedBy]?.pos : o.at;
    if (o.light !== undefined && o.lightSpell && low(o.lightSpell) && at && inArea(at)) out.push({ type: 'object_changed', objectId: o.id, label: `${o.lightSpell}: ışık kalktı`, light: null });
  }
  return out;
}
