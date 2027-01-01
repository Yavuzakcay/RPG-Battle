/** Büyü yapma: slot harcama, saldırı ve save büyüleri, iyileştirme, durumlar. */
import { uykusuz } from './uykusuz';
import { menzilliIz } from './yakinKarsilikSurum';
import { alanHasar209 } from './etki209';
import { durumluDcEk, hedefDcEk } from './etki211';
import { konsantreEngeli } from './yaratik201';
import { esyaBuyuIsabeti, esyaBuyuKipi, esyaBuyuSonrasi } from './esyaSaldiri201';
import { dirilisYeri } from './dirilis';
import { tekParca, vurusParcalari } from './elmasKabuk';
import { yakindaOn } from './yakindaSurum';
import { hazirla186On } from './hazirla186Surum';
import { hedefIster, hedefSorProblem, nisanIster } from './hedefSor';
import { hedefSorOn } from './hedefSorSurum';
import { spellTargetHookEvents } from './spellTargetHook';
import { dominantType, sakatlikAdaylari, sakatlikPay } from './sakatlik';
import { sakatlikSurumOn } from './sakatlikSurum';
import { featureLevel } from './classLevel';
import { b94On } from './b94Surum';
import { ws92On } from './ws92Surum';
import { spellComponents } from '../rules/spellComponents';
import { freeShapeArea, scaleFreeShape } from './freeShape';
import { homeSide } from './allegiance';
import { possessedEffect, possessionEndEvents, possessionOn } from './possession';
import { possessorAt } from './possessionCore';
import { canSeeTarget, truesightSees } from './sight';
import { areaNeedsSight, unseenTargetProblem } from './seenTargets';
import { matrisOn } from './matrisSurum';
import { gazePos } from './chainPact';
import { lifeBondEvents } from './steed';
import { executeTerraform } from './terraform';
import { executeWaterOption, executeWhirlpool, whirlpoolCast } from './girdap';
import { executeTelekinesis, telekinesisOn } from './telekinesis';
import { disperseEvents } from './surfaceMix';
import { polymorphEvents } from './polymorph';
import { newZoneId, overcomesDefenses, profileIn } from './zones';
import { cloudCastProblem, cloudOf, cloudPointProblem, cloudZoneEvent, stormSourceOf } from './cloud';
import { airCenterProblem, airSpanFt, cylinderHeightFt, inAirSpan } from './airArea';
import { k73cOn } from './k73cSurum';
import { sightConditions } from './sight';
import { ABILITIES, type Ability } from '../rules/abilities';
import { attackDice, immuneToAll, saveDice, withoutLr } from './effectDice';
import { yz119On } from './yz119Surum';
import { saveMode, spellTimerEvents } from './durations';
import { getEnvironment, spells, type Spell, type SpellMechanics, buyuAdiyla, buyuKimlikle } from '../data';
import { danceMax, danceMoveHexes } from './danceLights';
import { ruleVersion } from './ruleVersion';
import { attackCtx96 } from './genel96';
import { genel96On } from './genel96Surum';
import type { AreaShape } from '../rules/area';
import { autoFailsStrDexSave, attackSources, isAutoCritical } from '../rules/conditions';
import { adjustDamage, applyHealing, halfDamage } from '../rules/damage';
import { zihinHitBegin, zihinHitEnd } from './zihinCore';
import { alanSuzgeciVar, alanSuzuldu, karsiSaveRed, saldiriSuzgeci, saldiriSuzgeciAl, saldiriSuzuldu, SUZULDU, zeminSuzgeciVar } from './yzSuzgec';
import { formatDice, parseDice, rollD20, rollDie, rollDice, rollTag, YARIM, durumsuz, type Rng } from '../rules/dice';
import { resolveAttack, resolveSave } from '../rules/attack';
import { combineModes, environmentSources, invertMode, type ModeSource } from '../rules/modes';
import { checkReach, spellHarms, spellReach } from './range';
import { korumaKurtarma, korumaOf } from './korumaVurus';
import { sanctuaryHasarliOn } from './s177Surum';
import { s178On } from './s178Surum';
import { attackHeights, sightBlockedBetween } from './cover';
import { dortYerOn } from './dortYerSurum';
import { AXIAL_DIRECTIONS, distance, hexKey, neighbors, offsetToAxial, type Offset } from '../rules/hex';
import { hasDarkness, inShadowAt, litHexes, ruleOf } from './maprules';
import { globalRule } from './ruleControl';
import { after69, spells69Problem, wishProblem, wishSpell } from './spells69';
import { freeCastingEvents } from './boons';
import { overchannelAfter, overchannelProblem, overchannelRng } from './apex';
import { paketSpellBonus, paketSpellTransform } from './paket/core';
import { paketHealRoll } from './paket/p11';
import { beaconMax } from './healMax';
import { castOrigins, fireStored, konsantrasyonsuz, paketCast } from './paket/p11cast';
import { hexLabel, occupantAt, speedHexes } from './movement';
import type { Cover } from '../map/terrain';
import { damageEffects } from './damage-effects';
import { atSlot, fail, finish, isTargetable, upcastDiceCount, withinFiveFt, type CommandResult, damageProfile } from './common';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import { yeniOzel } from './yeniImzaCore';
import { elusiveFilter, saveDamage, traitSources } from './classTraits';
import { turnKey } from './economy';
import { concentrationEvent, spendSlot } from './slots';
import { executeSummon, summonCleanup } from './summons';
import { castBarrier } from './castBarrier';
import { teleportEvent, teleportProblem } from './teleport';
import { askChoice, askPicks } from '../rules/choice';
import { karar104On } from './karar104Surum';
import { crossOk, needsWilling } from './crossSide';
import { gap } from './body';
import { boyutluEtki, darNotu } from './boyut';
import { altitudeOf, areaOriginFt, areaReachesAltitude, levitateRiseEvents } from './altitude';
import { katmanOn } from './heights';
import { quakeCastEvents } from './quake';
import { executeLevitateObject, executeResizeObject, illusionEvents, recallBlade } from './s2spells';
import { dropEvents, handsOn, heldMetal, heldWeapons, touchesMetal, wearsMetal } from './heldItems';
import { OBJECTS } from './objectData';
import { surfaceEvent } from './surfaces';
import { withArrival } from './motion';
import { pickArea } from './areaAttack';
import { auraSave, hitExtras, weaponAttackEvents, weaponHexNear } from './features';
import { effectiveAc, smiteEvents, smiteProblem, wardSources } from './divine';
import { pushAwayEvents } from './forced';
import { applyEvents } from './reduce';
import { areaOfMechanics, autoSucceedsType, heldFollow, mechanicsAt } from './spellVersion';
import { buyuTamOn } from './buyuTamSurum';
import { tarafKilidiOn } from './tarafKilidiSurum';
import srdSpells from '../../data/srd/spells.json';
import { executeZoneCast, movableZoneOf, shiftZoneEvents, silencedAt, zoneHexes } from './zones';
import { executeFireHex, freeHexAnyOn, freeHexSpell, hexCastable } from './ignite';
import { buyuSeviyesiYaz } from './buyuKapsam';
import { cantripBonus, healBonus, healDice, healSelfAfter } from './cleric';
import { castWithMetamagic, empowerCount, empowerRolls, innateFor, POINTS } from './sorcerer';
import { oneDieBonus, SKIP_ALL, usedOnce, type OnceSkip } from './oneDieBonus';
import { buyucu93On } from './buyucu93Surum';
import { esya180On } from './esya180Surum';
import { METIN_DUZELT4_VERSION } from './metinDuzelt4Surum';
import { outOfTimeSpellEvents } from './katalog110';
import { hedefEkZarlari, zarDezavantaji } from './reactionHooks';
import { buyuIsabetEvents } from './hitHooks';
import { sonrakiAvantaj, sonrakiAvantajBitti } from './paket/p136hook';
import { tepkisiBitti } from './metinSonSurum';
import { counterspellCheck, cuttingWordsDamage, damagedReactions, hitReactions, hunterDefenseEvents, targetedReactions } from './reactions';
import { resourceLeft } from './types';
import { resourceDef } from '../rules/classFeatures';
import { anyListResource } from './anyList';
import { hurlEvents } from './apex';
import type { ActiveEffect, AttackOption, CommandWord, BattleEvent, BattleState, Combatant, Command, ExtraDamage, MapObject, SpellZone } from './types';
import { giantHit, type GiantHit } from './giant';
import { te99On } from './te99Surum';
import { ftToHex, hexToFt, withinFt, adjacentFt, costHexes } from '../rules/hexScale';
import { nesneUzak166, type Uc, uzak166 } from './mesafe166';
import { govde169On } from './govde169';
import { yanindaYer169 } from './cagriYeri165';
import { kandirmaBiter } from './imzaSuret';
import { BURC_VURUS, burcIsabet } from './burc';

type CastCommand = Extract<Command, { type: 'cast_spell' }>;

/** Zar ifadesini kurar: cantrip seviye ölçeği ve büyü modifier'ı dahil. */
/** Görev SORCERER: patlayan zar: `face` gelen her zar için ek zar (zincirleme), en çok `most` tane. */
function explodeRolls(rolls: number[], face: number, most: number, actor: Combatant, rng: Rng): number[] {
  const out: number[] = [];
  let pending = rolls.filter((x) => x === face).length;
  while (pending > 0 && out.length < most) {
    const v = rollDie(face, rollTag(rng, { kind: 'damage', by: actor.id }));
    out.push(v);
    pending += (v === face ? 1 : 0) - 1;
  }
  return out;
}

/** Büyü hasar zarı (Görev SORCERER: Empowered Spell en düşük zarları yeniden atar). */
function spellDamageRoll(expr: string, actor: Combatant, rng: Rng): { rolls: number[]; total: number } {
  const d = rollDice(expr, rollTag(rng, { kind: 'damage', by: actor.id }));
  if (!actor.traits?.includes('mm-empowered')) return d;
  const sides = parseDice(expr).sides;
  const rolls = empowerRolls(actor, d.rolls, sides, rng);
  return { rolls, total: d.total - d.rolls.reduce((n, x) => n + x, 0) + rolls.reduce((n, x) => n + x, 0) };
}

/** Kuyruk P12 (paket `buyuDegisimi.ikizOkul`; savaşçıda `pkTwinSchool`, sürüm 43+): bu okulun alansız, menzilli büyüsü bir hedef fazla. */
const schoolTwin = (actor: Combatant, spell: Spell): boolean => !!actor.pkTwinSchool && spell.school === actor.pkTwinSchool && !spell.area && spell.rangeFt > 0;

/** KAPSAM103: büyü Wizard listesinde mi (Empowered Evocation "a Wizard spell"; adı bilinmeyende evet). */
const wizardSpell = (name?: string): boolean => !name || !!buyuAdiyla(name)?.classes.includes('Wiz');

/** Görev WIZARD: Potent Cantrip (Evoker): save'li cantrip'te başarıda da yarı hasar. */
const potentCantrip = (actor: Combatant, spell: Spell) => spell.level === 0 && !!actor.traits?.includes('potent-cantrip');

function damageExpr(m: SpellMechanics, actor: Combatant, tier: number, upcast = 0, school?: string, name?: string, skip?: OnceSkip): string {
  const spec = parseDice(m.damage ?? '');
  const count = (m.scalesWithLevel ? spec.count * tier : spec.count) + upcastDiceCount(m, upcast);
  // A1: sabit yukarı slot eki (Heal: slot seviyesi başına +10).
  const upFlat = m.upcast?.applied && m.upcast.dice && upcast > 0 && parseDice(m.upcast.dice).count === 0 ? parseDice(m.upcast.dice).bonus * upcast : 0;
  // Görev CLERIC: Potent Spellcasting (cantrip hasarına WIS; iyileştirme ve zaten değiştiricili cantrip'ler hariç).
  const bonus = spec.bonus + upFlat + (m.addCastingMod ? actor.spellMod : 0) + (m.scalesWithLevel && !m.addCastingMod && m.kind !== 'heal' ? cantripBonus(actor) : 0)
    // Görev WIZARD: Empowered Evocation (Evoker 10, +INT) ve Görev SORCERER: Elemental Affinity (Draconic, +CHA): bir hasar
    // zarına. Görev B93 (sürüm 93+): çok zarlı/ışınlı büyüde çağıran `skip` ile yalnız bir zara bırakır (`oneDieBonus.ts`).
    + oneDieBonus(actor, m, school, skip, wizardSpell(name))
    // Görev P0: ek paket buyuDegisimi (hasar eklentisi).
    + (m.kind !== 'heal' && actor.paket ? paketSpellBonus(actor, m.damageType, school, name ? buyuAdiyla(name)?.rangeFt : undefined, !!actor.paket.v42) : 0)
    // Görev WARLOCK: Agonizing Blast: seçilen cantrip'in hasar zarına (her ışına) büyü yeteneği.
    + (name && actor.cantripMods?.[name]?.ability && m.kind !== 'heal' ? actor.spellMod : 0);
  return formatDice(count, spec.sides, bonus);
}


const tierOf = (actor: Combatant) =>
  1 + (actor.level >= 5 ? 1 : 0) + (actor.level >= 11 ? 1 : 0) + (actor.level >= 17 ? 1 : 0);

const SHAPE_NAME: Record<AreaShape, string> = {
  sphere: 'küre', cube: 'küp', cone: 'koni', line: 'çizgi', emanation: 'yayılım', wall: 'duvar', cylinder: 'silindir',
};


/** Başarısız save'in süren etkisi (alan ve tek hedef yolları; Görev B3, Kuyruk 19). */
function failEffectEvent(state: BattleState, actor: Combatant, spell: Spell, fe: NonNullable<SpellMechanics['failEffect']>, ability: Ability, targetId: string, choice?: string): BattleEvent {
  // Kuyruk 19: Contagion: seçilen yetenek (seçim yoksa hedefin en zayıf save'i).
  const tgt = state.combatants[targetId];
  const abil = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as Ability[];
  const disAb = fe.saveDisChoice ? (abil.includes(choice as Ability) ? choice as Ability : abil.reduce((a, b) => ((tgt?.saves[b] ?? 0) < (tgt?.saves[a] ?? 0) ? b : a), 'str' as Ability)) : undefined;
  return { type: 'effect_added', targetId, effect: {
    ...(disAb ? { saveDis: [disAb] } : {}), ...(fe.stubborn ? { stubborn: { ability: 'con' as Ability, dc: actor.spellSaveDc ?? 0 } } : {}),
    id: spell.srd, name: spell.name, sourceId: actor.id, until: state.round + (fe.rounds ?? 10) - 1,
    ...(spell.concentration ? { concentration: spell.name } : {}), ...(fe.grants ? { grants: fe.grants } : {}),
    ...(fe.speedZero ? { speedZero: true } : {}), ...(fe.breakOnDamage ? { breakOnDamage: fe.breakOnDamage } : {}), ...(fe.charm ? { charm: true } : {}),
    ...(fe.command ? { command: fe.command[0] as CommandWord } : {}), ...(fe.commandPersist ? { commandPersist: true } : {}),
    ...(fe.fleeDash ? { fleeDash: true } : {}),
    // Kuyruk 19: tur sonu save'i başarısızsa yinelenen hasar (Phantasmal Killer).
    ...(fe.repeatSave ? { repeatSave: { ability, dc: actor.spellSaveDc ?? 0, ...(mechanicsAt(state, spell).autoSuccessTypes?.length ? { autoTypes: mechanicsAt(state, spell).autoSuccessTypes } : {}), ...(fe.repeatFailDamage ? { failDamage: fe.repeatFailDamage } : {}), ...(fe.repeatTally ? { tally: { need: fe.repeatTally, s: 0, f: 0, ...(fe.tallyFailGrants ? { failGrants: fe.tallyFailGrants } : {}) } } : {}) } } : {}),
    // Görev B4: Faerie Fire (görünmez olamaz, saldırılar avantajlı, ışık).
    ...(fe.revealed ? { revealed: true } : {}), ...(fe.attackedAdv ? { attackedAdv: true } : {}), ...(fe.light !== undefined ? { light: fe.light } : {}), ...(fe.lightDim ? { lightDim: fe.lightDim } : {}),
    // Kuyruk 19: gecikmeli hasar (Vitriolic Sphere), saldırı ve yetenek kontrolünde dezavantaj (Phantasmal Killer).
    ...(fe.delayed ? { delayed: fe.delayed } : {}), ...(fe.attackDis ? { attackDis: fe.attackDis } : {}), ...(fe.checkDis ? { checkDis: fe.checkDis } : {}),
    ...(fe.compel ? { compel: {} } : {}), ...(fe.confused ? { confused: true } : {}), ...(fe.noBonus ? { noBonus: true } : {}),
    ...(fe.noReactions ? { noReactions: true } : {}),
    // Kuyruk A4: tekrar save yalnızca kaynağı göremezken (Fear); büyücünün sonraki turunun sonunda biter (Color Spray).
    ...(fe.repeatSaveUnseen ? { repeatSaveUnseen: true } : {}), ...(fe.untilSourceTurnEnd ? { endAfterSourceTurn: state.round } : {}),
    // Kuyruk A6: veride olduğu gibi yazılan alanlar (sarsarak uyandırma, yer bilgisi…).
    ...(fe.raw ? rawEffect(fe.raw, actor, actor.spellSaveDc ?? 0) : {}),
  } };
}

/**
 * Alan büyüsü (haritalı savaş). Noktadan çıkan alanlarda nokta menzil içinde ve büyücünün
 * görüşünde olmalı; büyücüden çıkanlarda nokta yalnızca yön verir. Alandaki yaratıklar
 * (büyücü dahil, "yalnızca düşmanlar" seçilmediyse) etkilenir; çıkış noktasından tam siper
 * arkasında kalanlar etkilenmez. Siper ve görüş çıkış noktasından hesaplanır; DEX save'ine
 * siper eklenir. Hasar bütün hedefler için bir kez atılır (SRD 5.2.1 save'li etkiler).
 */
function executeAreaCast(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng, repeat = false, label?: string): CommandResult {
  const m = spell.mechanics;
  // Mekanik matris B14/B15 (sürüm 83, `m83` `areaTargets`/`area83`): Weird yalnız düşmanlara; Compulsion büyücü merkezli
  // 30 ft yayılım ("Range: 30 feet … Each creature of your choice that you can see within range").
  const area0 = areaOfMechanics(m, spell.area);
  // BUYU-TAM (sürüm 102): yukarı slotta alan yarıçapı (`upcast.radiusFt`, Confusion "radius increases by 5 feet").
  const area = area0 && buyuTamOn(state) && m.upcast?.applied && m.upcast.radiusFt && (cmd.slotLevel ?? spell.level) > spell.level
    ? { ...area0, sizeFt: area0.sizeFt + m.upcast.radiusFt * ((cmd.slotLevel ?? spell.level) - spell.level) } : area0;
  if (!area || !state.map || !actor.pos) return fail('Alan büyüsü yalnızca haritalı savaşta.');
  const named = cmd.targetId ? state.combatants[cmd.targetId] : undefined;
  if (cmd.targetId && !named) return fail('Hedef bulunamadı.');
  const aim = cmd.targetHex ?? named?.pos ?? null;
  // Kuyruk K68b (sürüm 52, Call Lightning `cloud`): tavan yeterli mi, şimşek noktası bulutun altında mı.
  const cloud = m.cloud;
  // Kuyruk K73c (sürüm 64+, Görev 3): havada merkezli küre/silindir (`targetFt`); Call Lightning'de şimşek noktasının
  // yüksekliği (yaratık seçilmediyse). Görev 4: açık gökteki fırtına devralınır (yeni bulut yok).
  const v64 = k73cOn(state);
  const storm = cloud && v64 && !repeat ? stormSourceOf(state, actor, m) : null;
  const pointFt = cloud && v64 && !named ? cmd.targetFt ?? 0 : 0;
  if (cloud) {
    const why = (!repeat && !storm ? cloudCastProblem(state, actor, spell, cloud) : null) ?? (aim ? cloudPointProblem(state, actor, spell, cloud, aim, named, repeat, { storm, pointFt }) : null);
    if (why) return fail(why);
  }
  const airFt = !cloud && v64 && cmd.targetFt ? cmd.targetFt : 0;
  if (airFt) {
    const why = m.freeShape || m.multiPoint ? `${spell.name} havada merkezlenemez.` : airCenterProblem(state, actor, area, spell.rangeFt, aim, airFt);
    if (why) return fail(why);
  }
  // Alanın altıgenleri, nokta denetimi ve etkilenenler ortak seçicide (Görev R4: büyü, nefes, koni, çizgi aynı yol).
  // Kuyruk K65a (sürüm 49, `freeShape`): serbest şekil (Fire Storm): seçilen bitişik altıgenler (`targetHexes`; tek altıgen
  // seçildiyse `targetHex`); doğrulama ve etkilenenler `freeShape.ts`'te.
  const fs = scaleFreeShape(m.freeShape, state);
  const pick0 = fs ? freeShapeArea(state, actor, spell, fs, cmd.targetHexes?.length ? cmd.targetHexes : aim ? [aim] : [])
    : pickArea(state, actor, area, spell.rangeFt, m.multiPoint && cmd.targetHexes?.length ? cmd.targetHexes[0] ?? aim : aim, 'büyü', airFt || undefined);
  if ('ok' in pick0) return pick0;
  // Kuyruk A8 (Meteor Swarm, `multiPoint`): birden çok merkez; altıgenler birleşir, her yaratık bir kez etkilenir.
  let pick = pick0;
  for (const at of m.multiPoint && !fs ? (cmd.targetHexes ?? []).slice(1, m.multiPoint) : []) {
    const p2 = pickArea(state, actor, area, spell.rangeFt, at, 'büyü');
    if ('ok' in p2) return p2;
    const seen = new Set(pick.reached.map((x) => x.c.id));
    const keys = new Set(pick.hexes.map((h) => `${h.col},${h.row}`));
    pick = { ...pick, hexes: [...pick.hexes, ...p2.hexes.filter((h) => !keys.has(`${h.col},${h.row}`))], reached: [...pick.reached, ...p2.reached.filter((x) => !seen.has(x.c.id))] };
  }
  // Görev WIZARD: Sculpt Spells (Evoker): Evocation alan büyüsünde 1 + büyü seviyesi kadar dost (büyücü dahil) etkilenmez.
  const sculpt = (spell.school === 'Evocation' && !!actor.traits?.includes('sculpt-spells') ? 1 + spell.level : 0)
    // Görev SORCERER: Careful Spell: CHA değiştiricisi kadar (en az 1) yaratık save'i otomatik geçer ve yarı hasar almaz.
    + (actor.traits?.includes('mm-careful') ? Math.max(1, actor.modifiers.cha) : 0);
  // Görev KARAR104 (A5, 104+; SRD "choose a number of them"): korunacaklar sırayla sorulur; öneri alandaki dostlar (eski davranış).
  const allyIds = pick.reached.filter((x) => x.c.side === actor.side).map((x) => x.c.id);
  const spared = new Set(sculpt > 0 && karar104On(state)
    ? askPicks(rng, { actorId: actor.id, label: `${spell.name}: korunacak`, options: pick.reached.map((x) => ({ id: x.c.id, label: x.c.name })), suggested: allyIds, max: sculpt })
    : allyIds.slice(0, sculpt));
  // Kuyruk S2 (sürüm 41): alanın ulaşmadığı irtifadaki yaratık etkilenmez.
  // Kuyruk K68b (Call Lightning): yaratık seçilince nokta onun irtifasında; noktanın 5 ft içi (dikeyde de) etkilenir.
  const pointAlt = cloud && named ? altitudeOf(named) : pointFt;
  // Kuyruk K71d (sürüm 59+, K9): alanın çıkış yüksekliğinden (yaratıktan çıkanda yaratığın, noktadan çıkanda noktanın zemini).
  const fromFt = katmanOn(state) ? areaOriginFt(state, actor, area, pick.origin) : undefined;
  // Kuyruk K73c (sürüm 64+): havadaki merkezin dikey aralığı (prizma düzeyleri, mutlak yükseklik).
  const span = airFt && aim ? airSpanFt(area.sizeFt, cylinderHeightFt(m), airFt) : null;
  const atAlt = (c: Combatant) => (span && aim ? inAirSpan(state, c, aim, span)
    : pointAlt ? Math.abs(altitudeOf(c) - pointAlt) <= area.sizeFt : areaReachesAltitude(state, area, c, fromFt));
  // Mekanik matris B02 (sürüm 83): "each creature … that you can see" alanında görülmeyen yaratık etkilenmez.
  const sight = areaNeedsSight(state, spell);
  if (sight && named && !canSeeTarget(state, actor, named)) return fail(`${spell.name}: hedefi görmen gerekir; ${named.name} görülmüyor.`);
  const reached = pick.reached.filter((x) => !spared.has(x.c.id) && atAlt(x.c) && (!sight || canSeeTarget(state, actor, x.c))).map((x) => ({ c: x.c, lof: { blocked: false, cover: x.cover } }));
  if (named && !reached.some((x) => x.c.id === named.id)) {
    return fail(`${named.name} alanın dışında veya tam siper arkasında.`);
  }

  const slot = repeat ? repeatSlot(actor, spell) : spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const events: BattleEvent[] = [...slot.events, ...(repeat ? [] : concentrationEvent(state, actor, spell, slot.slotLevel)),
    ...(cloud && !repeat ? cloudZoneEvent(state, actor, spell, cloud, slot.slotLevel, storm) : [])];
  const upFt = airFt || pointAlt;
  const where = area.origin === 'point' && aim ? `, merkez ${hexLabel(aim)}${upFt ? ` (${upFt} ft yükseklikte)` : ''}` : '';
  // Mekanik matris K02 (kullanıcı kararı, sürüm 83): yayılım büyüleri (Spirit Guardians, Conjure Woodland Beings) yapımda
  // save attırmaz. SRD 5.2.1: "whenever the Emanation enters a creature's space and whenever a creature enters the Emanation
  // or ends its turn there" (Incendiary Cloud'daki "When the cloud appears" gibi yapım cümlesi yok). İlk save yaratık
  // girince, yayılım büyücüyle yürüyüp onu kapsayınca ya da yaratığın tur sonunda (`features.ts` `auraStepEvents`,
  // `auraTurnEndEvents`; turda bir kez).
  const auraQuiet = m.lingering === 'aura' && !repeat && matrisOn(state);
  const hit = auraQuiet ? [] : reached;
  // Görev YZ-HIZ: yapay zekâ denemesi: alanda dost varsa gerisi hesaplanmaz (`yzSuzgec.ts`; süzgeç yokken etkisiz).
  if (alanSuzuldu(hit, pick.reached)) return fail(SUZULDU);
  const splitParts = matrisOn(state) && m.split && m.split.length === 2 && globalRule(state, 'spellsK19')
    ? m.split.map((p, i) => ({ damageType: p.type, dice: damageExpr({ ...m, damage: p.dice, damageType: p.type, upcast: p.upcast ? { dice: p.upcast, applied: true } : undefined }, actor, tierOf(actor), (slot.slotLevel ?? spell.level) - spell.level, spell.school, spell.name,
      i > 0 && buyucu93On(state) ? usedOnce(actor, { kind: m.kind, damageType: m.split![0]!.type }, spell.school, undefined, wizardSpell(spell.name)) : undefined) }))
    : null;
  events.push({
    type: 'spell_cast', actorId: actor.id, targetId: null, label: label ?? (repeat ? `${spell.name} (tekrar)` : spell.name), slotLevel: slot.slotLevel,
    note: `Alan: ${fs ? `${pick.hexes.length} altıgen (serbest şekil)` : `${area.sizeFt} ft ${SHAPE_NAME[area.shape]}${where}`}; etkilenen: ${hit.map((x) => x.c.name).join(', ') || 'kimse'}.`,
    // Görev Y1: alanın altıgenleri ve hasar türü (yüzey tepkimeleri: tutuşma, buhar, donma, suda yıldırım).
    // Kuyruk K73c (sürüm 64+): yere değmeyen havadaki alan yerdeki yüzey/nesneye işlemez (altıgenler yalnız görsel: `airHexes`).
    area: { hexes: span && span.loFt > 0 ? [] : pick.hexes, ...(span && span.loFt > 0 ? { airHexes: pick.hexes } : {}),
      // Mekanik matris B19 (sürüm 83+): iki hasar türlü büyüde (Ice Storm, Flame Strike; `split`) alan kaydı parçaları yazar
      // (eski tek tür/zar `damageType`/`dice` veri kalıntısıydı: Ice Storm 7d6 Cold, Flame Strike 10d6 Radiant).
      ...(auraQuiet ? {} : splitParts ? { parts: splitParts } : { ...(m.damageType ? { damageType: m.damageType } : {}), ...(m.damage ? { dice: m.damage } : {}) }),
      dc: actor.spellSaveDc ?? 10, targetIds: hit.map((x) => x.c.id),
      // Kuyruk E2: yalnız görsel (reducer okumaz; replay aynı): şekil ve nişan (çizgi ışın, koni doku olarak çizilir).
      shape: area.shape, ...(aim ? { aim } : {}) },
  });
  // Kuyruk 19: Gust of Wind çizgisindeki gaz/buhar bulutlarını dağıtır (anahtar `gustDisperse`).
  if (m.disperses) events.push(...disperseEvents(applyEvents(state, events), pick.hexes));
  // Kuyruk 19: büyü süresince bonus eylemle yapılabilenler (Conjure Woodland Beings: Disengage; anahtar `spellsK19`).
  if (m.bonusGrant?.length && !repeat && globalRule(state, 'spellsK19')) {
    events.push({ type: 'effect_added', targetId: actor.id, effect: { id: `${spell.srd}:bonus`, name: spell.name, sourceId: actor.id,
      until: state.round + 99, ...(spell.concentration ? { concentration: spell.name } : {}), bonusGrant: m.bonusGrant } });
  }
  if (auraQuiet) return finish(state, events);

  if (m.kind === 'sleep') {
    // Uyku: zar toplamı, HP'si en düşükten başlayarak yaratıkları uyutur.
    const roll = rollDice('5d8', rollTag(rng, { by: actor.id }));
    let pool = roll.total;
    events.push({ type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: null,
      note: `Zar ${roll.rolls.join('+')} = ${roll.total}` });
    for (const { c } of [...reached].sort((a, b) => a.c.hp - b.c.hp)) {
      if (c.hp > pool) break;
      pool -= c.hp;
      if (!c.conditions.includes('Unconscious')) {
        events.push({ type: 'condition_changed', targetId: c.id, condition: 'Unconscious', present: true, reason: spell.name, sourceId: actor.id });
      }
    }
    return finish(state, events);
  }

  const ability = m.save;
  if (!ability) return fail('Bu büyünün save türü tanımlı değil.');
  const env = getEnvironment(state.environmentId);
  const tag = `${actor.casterTag} ${spell.name} ${spell.text}`.toLowerCase();
  const reasons = environmentSources(env, tag);
  const mode = invertMode(combineModes(reasons));
  const upcast = (slot.slotLevel ?? spell.level) - spell.level;
  // Kuyruk 19: iki hasar türü (`split`; anahtar `spellsK19`): ana parça `damage`'ın yerine, ikinci parça ayrıca.
  const split = m.split && m.split.length === 2 && globalRule(state, 'spellsK19') ? m.split : null;
  // Görev B93 (sürüm 93+): ikinci parçada, birinci parçaya eklenmiş tek-zar ekleri (Empowered Evocation, Elemental Affinity) atlanır.
  const partExpr = (p: { dice: string; type: string; upcast?: string }, second = false) => damageExpr({ ...m, damage: p.dice, damageType: p.type, upcast: p.upcast ? { dice: p.upcast, applied: true } : undefined }, actor, tierOf(actor), upcast, spell.school, spell.name,
    second && split && buyucu93On(state) ? usedOnce(actor, { kind: m.kind, damageType: split[0]!.type }, spell.school, undefined, wizardSpell(spell.name)) : undefined);
  const damageType = split ? split[0]!.type : m.damageType;
  const damage0 = split ? spellDamageRoll(partExpr(split[0]!), actor, rng)
    : m.damage ? spellDamageRoll(damageExpr(m, actor, tierOf(actor), upcast, spell.school, spell.name), actor, rng) : { rolls: [] as number[], total: 0 };
  const second = split ? { type: split[1]!.type, ...spellDamageRoll(partExpr(split[1]!, true), actor, rng) } : null;
  // Görev B94 (sürüm 94+): Cutting Words hasar zarından düşer (bir kez, alandaki bütün hedeflere; iki parçalıda ilk parça).
  const cwd = m.damage || split ? cuttingWordsDamage(applyEvents(state, events), actor, damage0.total, reached.map((x) => x.c), spell.name, rng) : { events: [], total: damage0.total };
  events.push(...cwd.events);
  // METIN-DUZELT PR F (209 eşya verisi, Kızıl Bedel): alan büyüsünün hasarına hedef başına ek.
  const damage = { ...damage0, total: cwd.total + (damage0.total > 0 ? alanHasar209(actor) : 0) };
  // Yayılım (Spirit Guardians): yapılınca içindekilere girer; yaratık turda bir kez save yapar.
  const aura = m.lingering === 'aura' ? { aura: { casterId: actor.id, turn: turnKey(state) } } : {};
  let current = applyEvents(state, events);
  for (const { c, lof } of reached) {
    const t = current.combatants[c.id];
    if (!t) continue;
    // METIN-DUZELT PR H (211 eşya verisi): hedefin durumuna bağlı DC eki (Filakteri Sarkacı).
    const dc = (actor.spellSaveDc ?? 0) + hedefDcEk(actor, t);
    const autoFail = (ability === 'str' || ability === 'dex') && autoFailsStrDexSave(t.conditions);
    const dexCover = ability === 'dex' ? lof.cover : 0;
    // Görev SORCERER: Heightened Spell: alandaki ilk düşmanın save'i dezavantajlı.
    const height = actor.traits?.includes('mm-heightened') && t.id === reached.find((x) => x.c.side !== actor.side)?.c.id;
    // Kuyruk A6 (Sleep, `sleeplessPass`): uyumayan yaratık (Elf Trance) ya da Exhaustion'a bağışık olan save'i kendiliğinden başarır.
    const sleepless = !!m.sleeplessPass && uykusuz(t);
    // Kuyruk K63 (sürüm 47, `illusion`): Truesight'lı hedef görsel yanılsamaya karşı save'i otomatik geçer.
    const sleepOrSee = sleepless || !!m.illusion && truesightSees(state, t, actor);
    // Görev MORA-GUC-BAGLA B3 (119+): yalnız hasarlı büyüde (durum/süren etki/itme/alan yok) bütün türlere bağışık hedef LR harcamaz.
    const noStake = yz119On(state) && pureDamageSpell(m) && immuneToAll(profileIn(state, t, true, actor), [damageType, ...(second ? [second.type] : [])], !!m.damage || !!split);
    const save = sleepOrSee ? { d20: null, total: null, success: true } as ReturnType<typeof resolveSave>
      : resolveSave({ extra: withoutLr(saveDice(t, ability), noStake), modifier: t.saves[ability] + dexCover, dc, mode: height ? 'disadvantage' : saveMode(mode, t, ability, actor, { damage: damageType, against: [...(m.conditions ?? []), ...(m.failEffect?.grants ?? [])] }), autoFail, against: [...(m.conditions ?? []), ...(m.failEffect?.grants ?? []), 'spell'] }, rollTag(rng, { by: t.id }));
    const amount = saveDamage(t, ability, save.success, damage.total, !!m.halfOnSave || potentCantrip(actor, spell));
    // Görev B94 (sürüm 94+, Superior Hunter's Defense "when you take damage"): büyü alan hasarında da tepkiyle o türe direnç.
    const shd = b94On(state) && amount > 0 ? hunterDefenseEvents(current, tepkisiBitti(current, t, save.extra), actor.id, damageType) : [];
    if (shd.length) { events.push(...shd); current = applyEvents(current, shd); }
    const prof94 = shd.length && damageType ? { ...profileIn(state, t, true, actor), resistances: [...profileIn(state, t, true, actor).resistances, damageType] } : profileIn(state, t, true, actor);
    const adjusted = amount > 0 ? adjustDamage(amount, damageType, prof94) : { amount: 0, note: null };
    const amount2 = second ? saveDamage(t, ability, save.success, second.total, !!m.halfOnSave) : 0;
    const adjusted2 = second && amount2 > 0 ? adjustDamage(amount2, second.type, profileIn(state, t, true, actor)) : { amount: 0, note: null };
    const fx = damageEffects(tepkisiBitti(current, t, save.extra), adjusted.amount + adjusted2.amount, damageType ?? '', false, rng, t.sakatlikOn && second ? dominantType([{ amount: adjusted.amount, type: damageType }, { amount: adjusted2.amount, type: second.type }]) : undefined,
      // Yayılım (Spirit Guardians) aura hasarıdır: kabuk eşiği işlemez.
      m.lingering === 'aura' ? undefined : [...tekParca(amount, adjusted.amount, damageType), ...(second ? tekParca(amount2, adjusted2.amount, second.type) : [])]);
    // Görev B3: başarısızlıkta süren etki varsa durumlar etkiyle gelir (Fear, Hypnotic Pattern).
    // Kuyruk 19: yeni eklenen başarısızlık etkisi anahtara bağlı (`failEffectGate`; Vitriolic Sphere'in gecikmeli asidi).
    const fe = m.failEffect && (!m.failEffectGate || globalRule(state, m.failEffectGate)) ? m.failEffect : undefined;
    const added = !save.success && !fe?.grants ? (m.conditions ?? []).filter((x) => !t.conditions.includes(x)) : [];
    const ev: BattleEvent = {
      type: 'save_resolved', actorId: actor.id, targetId: t.id, label: spell.name,
      ability, dc, mode, reasons: reasons.map((r) => r.reason),
      d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
      damageRolls: damage.rolls, rawDamage: damage.total, appliedDamage: adjusted.amount + adjusted2.amount, damageType: damageType ?? '',
      damageNote: adjusted.note, targetHpAfter: fx.hpAfter, effects: fx.effects, conditionsAdded: added,
      ...(dexCover === 2 || dexCover === 5 ? { cover: dexCover } : {}),
      ...(second ? { secondary: { type: second.type, rolls: second.rolls, raw: second.total, applied: adjusted2.amount, note: adjusted2.note } } : {}),
      ...aura, ...(save.extra ? { bonusDice: save.extra } : {}),
    };
    events.push(ev);
    current = applyEvents(current, [ev]);
    const timed = spellTimerEvents(current, spell.name, t.id, added, ability, (actor.spellSaveDc ?? 0) + durumluDcEk(actor, t, added));
    events.push(...timed);
    current = applyEvents(current, timed);
    if (fe && !save.success && fx.hpAfter > 0) {
      const add = failEffectEvent(state, actor, spell, fe, ability, t.id);
      events.push(add);
      current = applyEvents(current, [add]);
      // Kuyruk G6 (sürüm 43): Fear: korkan yaratık elindekini düşürür (el modeli).
      if (fe.dropHeld) current = pushDrops(current, events, t.id, spell.name);
    }
    // Hasar alanın tepkisi (Hellish Rebuke; Görev R1).
    if (adjusted.amount + adjusted2.amount > 0) {
      const back = damagedReactions(current, t.id, actor.id, rng);
      events.push(...back);
      current = applyEvents(current, back);
    }
    // Başarısız save'de büyücüden uzağa itme (Thunderwave 10 ft): ortak zorunlu hareket.
    if (!save.success && m.pushFt && actor.pos) {
      const pushed = pushAwayEvents(current, actor.pos, t.id, m.pushFt, actor.id, rng, damageType === 'thunder');
      events.push(...pushed);
      current = applyEvents(current, pushed);
    }
  }
  // Kuyruk 19: büyüden sonra alanda kalan zemin (Ice Storm: büyücünün sonraki turunun sonuna dek zorlu arazi).
  if (m.aftermath && globalRule(state, 'spellsK19')) {
    events.push({ type: 'zone_created', zone: {
      id: newZoneId(current, spell.id, actor.id), spellId: spell.id, name: spell.name, casterId: actor.id, side: actor.side,
      dc: actor.spellSaveDc ?? 10, slotLevel: slot.slotLevel ?? spell.level, hexes: pick.hexes,
      ...(m.aftermath.rounds !== undefined ? { until: state.round + m.aftermath.rounds - 1 } : {}),
    } });
  }
  return finish(state, events);
}

/**
 * Haritasız savaşta yayılım (Spirit Guardians): büyücüyle aynı yükseklikteki düşmanlar
 * yayılımın içinde sayılır.
 */
function executeMaplessAura(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng): CommandResult {
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const events: BattleEvent[] = [...slot.events, ...concentrationEvent(state, actor, spell, slot.slotLevel)];
  const inside = Object.values(state.combatants).filter((c) => c.side !== actor.side && isTargetable(c) && c.hp > 0 && c.height === actor.height);
  events.push({
    type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: slot.slotLevel,
    note: `Yayılım (aynı yükseklik): ${inside.map((c) => c.name).join(', ') || 'kimse'}.`,
  });
  let current = applyEvents(state, events);
  for (const v of inside) {
    const ev = auraSave(current, current.combatants[actor.id] as Combatant, current.combatants[v.id] as Combatant, rng);
    if (!ev) continue;
    events.push(ev);
    current = applyEvents(current, [ev]);
  }
  return finish(state, events);
}

/**
 * Büyü yapma. Counterspell (Görev R1): büyüyü görebilen bir düşmanın tepkisi varsa önce büyü zarsız denenir
 * (geçersiz komut boşa durdurulmasın), sonra tepki sorulur; durdurulursa eylem harcanır, slot harcanmaz.
 */
/** FH1 (sürüm 81): hedefsiz altıgen komutunda altıgende yaratık varsa normal yaratık hedeflemesi (isabet/save aynen). */
function withHexOccupant(state: BattleState, cmd: CastCommand): CastCommand {
  if (cmd.targetId || cmd.targetIds?.length || !cmd.targetHex || !state.map || !freeHexAnyOn(state)) return cmd;
  const sp = buyuAdiyla(cmd.spellName);
  if (!sp || !freeHexSpell(sp)) return cmd;
  const occ = occupantAt(state, cmd.targetHex);
  return occ && occ.hp > 0 ? { ...cmd, targetId: occ.id } : cmd;
}

/**
 * Görev KONS-YENIDEN (178+; SRD 5.2.1 s. 179 "You lose Concentration on an effect the moment you start casting a spell that requires
 * Concentration"): büyücü sürdürdüğü büyüyü yeniden yapıyorsa öncekinin bitiş olayları (alan, süren etki, çağrı). Başka büyüde bunu
 * reducer yapar (bağ ada bakar). Konsantrasyonsuz yapım (paket) ve saklama öncekini bitirmez.
 */
function yenidenKonsantre(state: BattleState, actor: Combatant, cmd: CastCommand): BattleEvent[] {
  const ad = actor.concentration?.spell;
  if (!ad || !s178On(state) || cmd.store) return [];
  const sp = buyuAdiyla(cmd.spellName);
  const yapilan = (sp?.mechanics as { wish?: boolean } | undefined)?.wish ? wishSpell(cmd.choice) : sp;
  if (!yapilan?.concentration || yapilan.name !== ad || (yapilan.mechanics.kind !== 'summon' && konsantrasyonsuz(actor, yapilan))) return [];
  const bitti: BattleEvent[] = [{ type: 'concentration_ended', actorId: actor.id, label: ad }];
  return [...bitti, ...summonCleanup(applyEvents(state, bitti))];
}

export function executeCast(state: BattleState, actor0: Combatant, cmd0: CastCommand, rng: Rng): CommandResult {
  const once = yenidenKonsantre(state, actor0, cmd0);
  if (!once.length) return executeCastOnce(state, actor0, cmd0, rng);
  const s = applyEvents(state, once);
  const me = s.combatants[actor0.id] as Combatant;
  const r = executeCastOnce(s, actor0 === state.combatants[actor0.id] ? me : { ...actor0, concentration: null, effects: me.effects, conditions: me.conditions }, cmd0, rng);
  return r.ok ? finish(state, [...once, ...r.events]) : r;
}

/**
 * Görev HEDEF-SOR (187+): büyücüden çıkan nişan (Prismatic Spray) hangi yerden geçerliyse etkisi de oradan: kendi yeri, seçilen çağrı ya da
 * Gaze of Two Minds'ın bağlı dostu (`executeCastPlain`). Başka büyüde büyücünün kendisi.
 */
function yapimYeri(state: BattleState, actor: Combatant, sp: Spell, cmd: CastCommand): Combatant {
  if (!hedefSorOn(state) || sp.mechanics.aimArea?.origin !== 'self') return actor;
  const yerler = cmd.originId ? castOrigins(state, actor).filter((x) => x.id === cmd.originId).map((x) => x.pos) : [actor.pos, gazePos(state, actor)];
  return yerler.flatMap((pos) => (pos ? [{ ...actor, pos }] : [])).find((a) => !hedefSorProblem(state, a, sp, cmd)) ?? actor;
}

function executeCastOnce(state: BattleState, actor0: Combatant, cmd0: CastCommand, rng: Rng): CommandResult {
  const cmd = withHexOccupant(state, cmd0);
  // Kuyruk 19 (görev 3): 6.–9. seviye büyüler (anahtar spells69; Antimagic Field içinde büyü yok) ve Wish.
  const sp0 = buyuAdiyla(cmd.spellName);
  const bad69 = sp0 ? spells69Problem(state, actor0, sp0) : null;
  if (bad69) return fail(bad69);
  if (sp0 && (sp0.mechanics as { wish?: boolean }).wish && globalRule(state, 'spells69')) {
    const w = wishSpell(cmd.choice);
    if (!w) return fail(wishProblem(cmd.choice) as string);
    // Wish: seçilen büyü bileşensiz, kendi seviyesinde; 9. seviye slot harcanır.
    const slot = spendSlot(actor0, 9, cmd.slotLevel, 'Wish', cmd.free);
    if (!slot.ok) return slot;
    const caster = { ...actor0, spellNames: [...new Set([...actor0.spellNames, w.name])], atWill: { ...(actor0.atWill ?? {}), [w.name]: 'any' as const }, castLevels: { ...(actor0.castLevels ?? {}), [w.name]: w.level } };
    const st = { ...state, combatants: { ...state.combatants, [actor0.id]: caster } };
    // Görev HEDEF-SOR (187+): kopyalanan Power Word Stun, Prismatic Spray ve Reverse Gravity hedefini aynı denetimden geçirir (`castSpell`;
    // arayüzün Wish seçicisi `targetIds` verir) ve etkisi işler. Kancası (`after69`) olan öteki 6–8. seviye büyülere dokunulmadı.
    const hedefli = hedefSorOn(state) && (hedefIster(w) || nisanIster(w));
    const wc: CastCommand = { ...cmd, spellName: w.name, choice: undefined, slotLevel: undefined, ...(hedefli && !cmd.targetId && cmd.targetIds?.[0] ? { targetId: cmd.targetIds[0] } : {}) };
    const r = executeCastOver(st, caster, wc, rng);
    if (!r.ok) return r;
    const etki = hedefli && !wasCountered(r.events) ? after69(st, r.state, yapimYeri(st, caster, w, wc), w, r.events, { ...(wc.targetId ? { id: wc.targetId } : {}), ...(wc.targetHex ? { hex: wc.targetHex } : {}) }, rng) : null;
    return finish(state, [...slot.events, { type: 'spell_cast', actorId: actor0.id, targetId: null, label: 'Wish', slotLevel: 9, note: `Wish → ${w.name}` }, ...(etki ?? r.events)]);
  }
  // Kuyruk 19 (SRD sihirli eşyalar): yüklü eşyadan (değnek, asa) yapılan büyü eşyanın DC'si ve saldırı bonusuyla.
  const res = actor0.freeSpells?.[cmd.spellName];
  const ic = res?.startsWith('item:') && cmd.slotLevel === undefined && (actor0.resources[res] ?? 0) > 0 ? actor0.itemCasts?.[res] : undefined;
  const actor00 = ic ? { ...actor0, ...(ic.dc !== undefined ? { spellSaveDc: ic.dc } : {}), ...(ic.attack !== undefined ? { spellAttack: ic.attack } : {}), ...(ic.mod !== undefined ? { spellMod: ic.mod } : {}) } : actor0;
  const r0 = executeCastOver(state, actor00, cmd, rng);
  if (!r0.ok) return r0;
  // Mekanik matris B03 (sürüm 83+): Counterspell'le durdurulan büyü "dissipates with no effect" (SRD 5.2.1): yapım
  // sonrası kancalar (6.–9. seviye etkileri, şarj, Potent Spellcasting, Free Casting) çalışmaz. 82 ve altı aynen.
  if (wasCountered(r0.events)) return r0;
  // Kuyruk 19 (görev 3): 6.–9. seviye büyü kancaları (Power Word, Mass Heal, Chain Lightning, Globe…).
  const ev69 = sp0 ? after69(state, r0.state, yapimYeri(state, actor00, sp0, cmd), sp0, r0.events, { ...(cmd.targetId ? { id: cmd.targetId } : {}), ...(cmd.targetHex ? { hex: cmd.targetHex } : {}), ...(cmd.choice ? { choice: cmd.choice } : {}), ...(cmd.targetIds?.length ? { ids: cmd.targetIds } : {}) }, rng) : null;
  const r1 = ev69 ? finish(state, ev69) : r0;
  if (!r1.ok) return r1;
  // Kuyruk 19 (Thief 13 Use Magic Device; featuresK19): şarjlı eşyadan büyüde 1d6 = 6 ise şarj harcanmaz.
  // Görev HARIS-ESYA (180+): ortak kanca (`yukKoruma.ts`; bütün yük harcayan eşya güçleri), burada yalnız 179 ve altı.
  const charge = !esya180On(state) && actor00.traits?.includes('use-magic-device') && globalRule(state, 'featuresK19')
    ? r1.events.findIndex((e) => e.type === 'feature_used' && e.feature.startsWith('item:')) : -1;
  const r = charge >= 0 && rollDie(6, rollTag(rng, { by: actor00.id })) === 6
    ? finish(state, [...r1.events.map((e, i) => (i === charge && e.type === 'feature_used' ? { ...e, remaining: Math.max(e.remaining, actor00.resources[e.feature] ?? e.remaining + 1) } : e)), { type: 'map_note', text: `${actor00.name}: Use Magic Device — şarj harcanmadı.` }])
    : r1;
  if (!r.ok) return r;
  // Kuyruk 19 (Spell Recall): Free Casting: 1–4. seviye slot 1d4 tutarsa geri gelir.
  // Görev B93 (sürüm 93+): Improved Potent Spellcasting yalnız cantrip gerçekten hasar verdiyse (SRD "deal damage").
  const dealt = !buyucu93On(state) || r.events.some((e) => (e.type === 'attack_resolved' || e.type === 'save_resolved') && e.actorId === actor00.id && e.appliedDamage > 0);
  // Görev B93 (sürüm 93+): Greater Divine Intervention: Wish bu kaynakla yapıldıysa 2d4 uzun dinlenme bekleme (`<kaynak>:bekle`).
  const waitEv: BattleEvent[] = buyucu93On(state) ? r.events.flatMap((e) => {
    const w = e.type === 'feature_used' && e.actorId === actor00.id ? resourceDef(e.feature)?.wait : undefined;
    return w && w.spells.includes(cmd.spellName) && e.type === 'feature_used'
      ? [{ type: 'feature_used' as const, actorId: actor00.id, feature: `${e.feature}:bekle`, remaining: rollDice(w.dice, rollTag(rng, { by: actor00.id })).total }] : [];
  }) : [];
  // Görev B93 (sürüm 93+, Extended Spell s. 67): "advantage on any saving throw you make to maintain Concentration on that spell".
  const conc = r.state.combatants[actor00.id]?.concentration;
  const extEv: BattleEvent[] = buyucu93On(state) && cmd.metamagic?.includes('extended') && conc?.spell === cmd.spellName
    ? [{ type: 'effect_added', targetId: actor00.id, effect: { id: `mm-extended:${cmd.spellName}`, name: 'Extended Spell', sourceId: actor00.id, concentration: cmd.spellName, concAdv: true } }] : [];
  const extra = [...waitEv, ...extEv, ...(dealt ? potentTempHpEvents(r.state, actor00.id, cmd.spellName) : []),
    ...freeCastingEvents(r.state, actor00.id, r.events, () => rollDice('1d4', rollTag(rng, { by: actor00.id })).total)];
  return extra.length ? finish(state, [...r.events, ...extra]) : r;
}

/**
 * Kuyruk 19 (11–20): Improved Blessed Strikes (Cleric 14, Potent Spellcasting seçildiyse): hasar veren cantrip'ten
 * sonra kendine ya da 60 ft içindeki bir dosta 2 × WIS geçici HP (en çok yaralı, geçici HP'si daha az olan; `featuresK19`).
 */
function potentTempHpEvents(state: BattleState, actorId: string, spellName: string): BattleEvent[] {
  const a = state.combatants[actorId];
  const spell = buyuAdiyla(spellName);
  if (!a || !spell || spell.level !== 0 || !spell.mechanics.damage || !globalRule(state, 'featuresK19')) return [];
  if (!a.traits?.includes('potent-spellcasting') || !a.traits.includes('improved-blessed-strikes')) return [];
  const amount = 2 * Math.max(0, a.modifiers.wis);
  if (amount <= 0) return [];
  const near = Object.values(state.combatants).filter((c) => c.side === a.side && c.hp > 0 && !c.civilian && !c.summon?.intangible && (c.tempHp ?? 0) < amount
    && (c.id === a.id || !state.map || (!!c.pos && !!a.pos && withinFt(uzak166(state, c, a), 60, state))));
  const t = near.sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
  return t ? [{ type: 'temp_hp', targetId: t.id, amount, label: 'Potent Spellcasting' }] : [];
}

function executeCastOver(state: BattleState, actor00: Combatant, cmd: CastCommand, rng: Rng): CommandResult {
  // Kuyruk 19 (11–20): Overchannel (Evoker 14): hasar zarları en yüksek; ikinci kullanımdan sonra nekrotik bedel.
  if (!cmd.overchannel) return executeCastPlain(state, actor00, cmd, rng);
  const spell = buyuAdiyla(cmd.spellName);
  if (!spell) return fail('Büyü bulunamadı.');
  const slotLevel = cmd.slotLevel ?? spell.level;
  const why = overchannelProblem(state, actor00, spell, slotLevel, cmd.free);
  if (why) return fail(why);
  const r = executeCastPlain(state, actor00, cmd, overchannelRng(rng, actor00.id));
  if (!r.ok) return r;
  const me = r.state.combatants[actor00.id] as Combatant;
  return finish(state, [...r.events, ...overchannelAfter(r.state, me, slotLevel, rng)]);
}

/** Kuyruk P11: saklı büyüyü ateşle (`spell_followup` `choice: 'sakli'`). */
export const executeFireStored = (state: BattleState, actor: Combatant, cmd: { targetId?: string; targetHex?: Offset }, rng: Rng): CommandResult =>
  fireStored(state, actor, cmd, (s, a, c) => withLifeBond(s, c, executeCastAt(s, a, c, rng)));

function executeCastPlain(state: BattleState, actor00: Combatant, cmd: CastCommand, rng: Rng): CommandResult {
  // Kuyruk P11: paket yapım genişletmeleri (saklama, çalınan/kopya büyü, yalnız kendine, konsantrasyonsuz, çağrıdan çıkış).
  const pk = paketCast(state, actor00, cmd, (s, a, c) => withLifeBond(s, c, executeCastAt(s, a, c, rng)));
  if (pk) return pk;
  const r = withLifeBond(state, cmd, executeCastAt(state, actor00, cmd, rng));
  // Kuyruk 19: Gaze of Two Minds: kendi yerinden olmuyorsa bağlı dostun yerinden (60 ft içindeyse).
  const gp = !r.ok && actor00.pos ? gazePos(state, actor00) : null;
  if (!gp) return r;
  const alt = executeCastAt({ ...state, combatants: { ...state.combatants, [actor00.id]: { ...actor00, pos: gp } } }, { ...actor00, pos: gp }, cmd, rng);
  if (!alt.ok) return r;
  // Durumda büyücü yine kendi yerinde (olaylar konum değiştirmez; baştan oynatma aynı).
  return finish(state, alt.events);
}

/** Kuyruk 19: başka bir büyünün hedefi olan yaratıkta "büyüyle biten" etki (Modify Memory) biter. */
function breakOnSpellEvents(after: BattleState, cmd: CastCommand): BattleEvent[] {
  const sp = buyuAdiyla(cmd.spellName);
  const own = new Set([sp?.id, sp?.srd].filter(Boolean));
  const ids = [cmd.targetId, ...(cmd.targetIds ?? [])].filter((x): x is string => !!x);
  const out: BattleEvent[] = [];
  for (const id of ids) {
    for (const e of after.combatants[id]?.effects ?? []) {
      if (e.breakOnSpell && !own.has(e.id)) out.push({ type: 'effect_ended', targetId: id, effectId: e.id, name: e.name, reason: 'dispelled' });
    }
  }
  return out;
}

/** Mekanik matris B03 (sürüm 83+; olay işareti yalnız 83+'da yazılır): yapım Counterspell'le durduruldu mu. */
const wasCountered = (events: BattleEvent[]): boolean => events.some((e) => e.type === 'spell_cast' && e.countered === true);

/** Kuyruk 19: Find Steed atının Life Bond'u (sahibe büyüyle gelen iyileşme ata da). */
function withLifeBond(state: BattleState, cmd: CastCommand, r: CommandResult): CommandResult {
  if (!r.ok) return r;
  // Mekanik matris B03 (sürüm 83+): durdurulan büyü etkisiz: "büyüyle biten" etki (Modify Memory) de bitmez.
  if (wasCountered(r.events)) return r;
  const extra = [...lifeBondEvents(r.state, r.events, buyuAdiyla(cmd.spellName)?.level ?? 0), ...breakOnSpellEvents(r.state, cmd)];
  return extra.length ? finish(state, [...r.events, ...extra]) : r;
}

/**
 * Görev B93 (arayüz): Divine Intervention kipinde büyü menüsü için sanal büyücü: yalnız listeli kaynağın verdiği hazırlanmamış
 * büyüler (slotsuz). Kaynak yoksa ya da sürüm < 93 ise null.
 */
export function anyListActor(state: BattleState, actor: Combatant): Combatant | null {
  if (!buyucu93On(state)) return null;
  const extra = spells.filter((sp) => sp.level > 0 && !actor.spellNames.includes(sp.name) && anyListResource(actor, sp));
  if (!extra.length) return null;
  return { ...actor, spellNames: extra.map((x) => x.name), freeSpells: { ...(actor.freeSpells ?? {}), ...Object.fromEntries(extra.map((x) => [x.name, anyListResource(actor, x) as string])) } };
}

function executeCastAt(state: BattleState, actor00: Combatant, cmd: CastCommand, rng: Rng): CommandResult {
  let spell0 = buyuAdiyla(cmd.spellName);
  if (!spell0) return fail(`Büyü bulunamadı: ${cmd.spellName}`);
  // F1: büyüye özgü zorluk sınıfı/saldırı (Magic Initiate'in seçilen yeteneği) bu yapım için.
  const own = actor00.spellStats?.[spell0.name];
  const actor0a = own ? { ...actor00, spellSaveDc: own.dc, spellAttack: own.attack } : actor00;
  // Görev B93 (sürüm 93+): Divine Intervention herhangi bir Cleric büyüsü (≤ 5, tepki değil), hazırlanmamış olsa da
  // (SRD 5.2.1 s. 38 "choose any Cleric spell of level 5 or lower"); yalnız oyuncu isteğiyle slotsuz yapımda.
  const anyRes = cmd.free && buyucu93On(state) && !actor0a.spellNames.includes(spell0.name) ? anyListResource(actor0a, spell0) : null;
  const actor0 = anyRes ? { ...actor0a, spellNames: [...actor0a.spellNames, spell0.name], freeSpells: { ...(actor0a.freeSpells ?? {}), [spell0.name]: anyRes } } : actor0a;
  if (!actor0.spellNames.includes(spell0.name)) return fail('Bu büyüyü bilmiyor.');
  // Mekanik matris B04 (sürüm 83): tepki büyüsü (Shield, Counterspell, Feather Fall, Hellish Rebuke) yalnız tetiğiyle,
  // tepki sisteminden yapılır (SRD 5.2.1 "Casting Time: Reaction, which you take when …"); komutla yapılınca eskiden
  // slot harcayıp etkisiz kalıyordu. 82 ve altı aynen.
  if (matrisOn(state) && spell0.castingTime === 'reaction') return fail(`${spell0.name} tepki büyüsüdür: yalnız tetiklenince (tepki olarak) yapılır.`);
  // Mekanik matris B02 (sürüm 83): "a creature you can see" isteyen büyüde görülmeyen hedef seçilemez (SRD Invisible).
  const unseen = unseenTargetProblem(state, actor0, spell0, cmd);
  if (unseen) return fail(unseen);
  // Görev DRUID: Wild Shape biçiminde büyü yapılamaz (Beast Spells hariç; süren konsantrasyon bozulmaz).
  if (actor0.shape && !actor0.traits?.includes('beast-spells')) return fail('Wild Shape biçiminde büyü yapılamaz.');
  // Görev WS92 (92+; SRD s. 43 Beast Spells): biçimde bedeli yazılı ya da tükenen malzemeli büyü yapılamaz.
  if (actor0.shape && !actor0.shape.polymorph && ws92On(state)) {
    const mat = spellComponents(spell0)?.material;
    if (mat && (mat.gp !== undefined || mat.consumed)) return fail(`${spell0.name}: Wild Shape biçiminde bedelli ya da tükenen malzemeli büyü yapılamaz (Beast Spells).`);
  }
  // Görev WARLOCK: yalnızca kendine slotsuz büyü (Armor of Shadows, Fiendish Vigor…): yukarı slot seçilmediyse.
  if (actor0.atWill?.[spell0.name] === 'self' && cmd.slotLevel === undefined && spell0.level > 0) {
    const ts = [...(cmd.targetIds ?? []), ...(cmd.targetId ? [cmd.targetId] : [])];
    if (ts.some((x) => x !== actor0.id)) return fail(`${spell0.name} slotsuz yalnızca kendine.`);
    // Kuyruk 19: One with Shadows (SRD 5.2.1): loş ışıkta ya da karanlıkta. Işıksız altıgen kavramı olmayan (gündüz)
    // haritada her yer aydınlık sayılır. Anahtar `oneWithShadows` (sürüm 16).
    if (actor0.traits?.includes('one-with-shadows') && spell0.name === 'Invisibility' && globalRule(state, 'oneWithShadows') && actor0.pos
      && !inShadowAt(state, actor0.pos)) return fail('One with Shadows: yalnızca loş ışıkta ya da karanlıkta (ışıksız altıgende).');
  }
  // Görev WARLOCK: Eldritch Spear (cantrip menzili).
  const reach = actor0.cantripMods?.[spell0.name]?.rangeFt;
  if (reach && spell0.level === 0) spell0 = { ...spell0, rangeFt: spell0.rangeFt + reach };
  // Görev P6: ek paket büyü dönüşümü (menzil eki, hasar türü).
  if (actor0.paket) spell0 = paketSpellTransform(actor0, spell0);
  // Görev SORCERER: Metamagic ve Innate Sorcery bu yapım için büyüyü ve büyücüyü dönüştürür; puan olayı başta.
  const mm = castWithMetamagic(state, actor0, spell0, cmd.metamagic, cmd.transmute, cmd.choice);
  if ('ok' in mm) return mm;
  if (mm.events.length) {
    const s1 = applyEvents(state, mm.events);
    const a1 = { ...mm.actor, resources: (s1.combatants[actor0.id] as Combatant).resources };
    const r = executeCastWith(s1, a1, cmd, mm.spell, rng);
    return r.ok ? { ok: true, state: r.state, events: [...mm.events, ...r.events] } : r;
  }
  return executeCastWith(state, mm.actor, cmd, mm.spell, rng);
}

function executeCastWith(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng): CommandResult {
  // Görev METIN-DUZELT PR B (201+): Void-Lightning Strike'ın çarptığı büyücü 1 tur konsantrasyon sürdüremez (yuva harcanmaz).
  const kesik = spell.concentration ? konsantreEngeli(state, actor) : undefined;
  if (kesik) return fail(`${kesik.name}: konsantrasyon isteyen büyü yapılamaz.`);
  // GECE-KATALOG-KALAN (110+): Out-of-Time Storm doğrudan hedef alınan büyüyü (turda bir, saldırı iptaliyle ortak hak) boşa çıkarır.
  const oot = outOfTimeSpellEvents(state, actor, [...(cmd.targetId ? [cmd.targetId] : []), ...(((cmd as { targetIds?: string[] }).targetIds) ?? [])], spell.name);
  if (oot) {
    const dry = castSpell(state, actor, cmd, spell, () => 0.5);
    if (!dry.ok) return dry;
    return finish(state, [...oot, { type: 'spell_cast', actorId: actor.id, targetId: cmd.targetId ?? null, label: spell.name, slotLevel: null,
      note: 'Out-of-Time Storm ile iptal: büyü boşa gitti, slot harcanmadı.', countered: true as const }]);
  }
  // Görev BOSS-ESYA-KANCA (113): tek hedefli büyüde hedefin tepkisi (Kör Nokta Perdesi; kayıtlı kanca, alanlı büyüde yok).
  const single = !spell.area && !(((cmd as { targetIds?: string[] }).targetIds) ?? []).length && cmd.targetId ? [cmd.targetId] : [];
  const st = single.length ? spellTargetHookEvents(state, actor, single, spell.name, rng) : null;
  if (st?.countered) {
    const dry = castSpell(state, actor, cmd, spell, () => 0.5);
    if (!dry.ok) return dry;
    return finish(state, [...st.events, { type: 'spell_cast', actorId: actor.id, targetId: cmd.targetId ?? null, label: spell.name, slotLevel: null,
      note: 'Hedefin tepkisiyle boşa gitti, slot harcanmadı.', countered: true as const }]);
  }
  if (st) {
    const s1 = applyEvents(state, st.events);
    const r = executeCastWith2(s1, s1.combatants[actor.id] as Combatant, cmd, spell, rng);
    return r.ok ? { ok: true, state: r.state, events: [...st.events, ...r.events] } : r;
  }
  return executeCastWith2(state, actor, cmd, spell, rng);
}

/**
 * Görev YZ-DUVAR-ZAMAN (hız): Counterspell öncesi geçerlilik denemesi (zar sabit 0,5) aynı durum, büyücü ve büyüde komut başına bir
 * kez; yapay zekâ aynı komutu farklı zar senaryolarıyla yeniden çalıştırınca deneme yinelenmez (deneme saf, zardan bağımsız).
 */
/** Aynı nesne ya da bütün alanları aynı değerde kopyası (Metamagic adımı büyücüyü ve büyüyü değiştirmeden kopyalar). */
function ayniYuz(a: object, b: object): boolean {
  if (a === b) return true;
  const x = a as Record<string, unknown>;
  const y = b as Record<string, unknown>;
  const kx = Object.keys(x);
  return kx.length === Object.keys(y).length && kx.every((k) => k in y && Object.is(x[k], y[k]));
}
const denemeBellek = new WeakMap<BattleState, Array<{ actor: Combatant; spell: Spell; cmd: string; r: CommandResult }>>();
function yarimDeneme(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell): CommandResult {
  let l = denemeBellek.get(state);
  if (!l) { l = []; denemeBellek.set(state, l); }
  const k = JSON.stringify(cmd);
  const hit = l.find((x) => x.cmd === k && ayniYuz(x.actor, actor) && (x.spell === spell || (ayniYuz(x.spell.mechanics, spell.mechanics) && ayniYuz({ ...x.spell, mechanics: null }, { ...spell, mechanics: null }))));
  if (hit) return hit.r;
  const r = castSpell(state, actor, cmd, spell, YARIM);
  if (!r.ok) return r;
  l.push({ actor, spell, cmd: k, r });
  if (l.length > 8) l.shift();
  return r;
}

function executeCastWith2(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng): CommandResult {
  // Subtle Spell: bileşensiz büyü görülmez; Counterspell tetiklenmez.
  const watched = !cmd.metamagic?.includes('subtle') && Object.values(state.combatants).some((c) => c.side !== actor.side && c.reactions?.some((r) => r.kind === 'counterspell'))
    // Kuyruk P9: ek paket tepkisi `dusmanBuyuAtiyor` (büyü yapılırken kancası `registerCastHook`).
    || (!cmd.metamagic?.includes('subtle') && Object.values(state.combatants).some((c) => c.side !== actor.side && c.paket?.ozellikler.some((f) => f.ilkeller.some((p) => p.tur === 'tepki' && p.olay === 'dusmanBuyuAtiyor'))))
    // Görev METIN-DUZELT PR B (201+): Spell Eater (Spelltoad) tepki değil: karşı tarafta büyüyü izleyen başka kimse yokken de işler.
    || (metinDuzelt2On(state) && Object.values(state.combatants).some((c) => c.side !== actor.side && !!yeniOzel(state, c)?.buyuYiyen));
  if (!watched) return castSpell(state, actor, cmd, spell, rng);
  const saldiri = saldiriSuzgeciAl();
  // Görev YZ-HIZ: yapay zekânın alan denemesinde Counterspell'e uğrayan büyü (durdurulsun ya da büyücü save'i geçsin) zaten seçilmez:
  // büyücünün save'i kendi tarafına save'dir, durdurulan büyü kimseyi etkilemez. Büyünün kendisi çalıştırılmadan reddedilir.
  if (alanSuzgeciVar() || zeminSuzgeciVar()) {
    const c = counterspellCheck(state, actor, spell.name, spell.level, rng, true);
    if (c.countered || (karsiSaveRed() && c.events.some((e) => e.type === 'save_resolved' && state.combatants[e.targetId]?.side === actor.side))) return fail(SUZULDU);
    if (c.events.length && counterspellCheck(state, actor, spell.name, spell.level, rng).countered) return fail(SUZULDU);
  }
  // Saldırı süzgeci: durdurulmayan büyünün saldırısı da zara varmadan sorulur (önce geçerlilik, sonra tepkilerden sonraki durumda).
  if (saldiri) {
    const c = counterspellCheck(state, actor, spell.name, spell.level, rng);
    const dene = c.countered ? null : saldiriSuzgeci(() => true, () => castSpell(state, actor, cmd, spell, rng));
    if (dene && !dene.ok) {
      if (dene.error !== SUZULDU) return dene;
      const s1 = applyEvents(state, c.events);
      const r = saldiriSuzgeci(saldiri, () => castSpell(s1, s1.combatants[actor.id] as Combatant, cmd, spell, rng));
      if (!r.ok && r.error === SUZULDU) return r;
    }
  }
  // Hız: önizlemede ve sabit 0,5 zarlı denemede (yapay zekâ) geçerlilik denemesi yalnız büyü durdurulduysa (durdurulmayan büyünün
  // hatasını yapımın kendisi verir; bu Rng'lerde denemenin yanıtlara etkisi yok).
  const sabit = rng === YARIM;
  const dry = sabit || durumsuz(rng) ? null : yarimDeneme(state, actor, cmd, spell);
  if (dry && !dry.ok) return dry;
  const counter = counterspellCheck(state, actor, spell.name, spell.level, rng);
  // Hız: sabit zarda Counterspell olayı yoksa sonuç geçerlilik denemesininkidir (bellekte olabilir).
  if (sabit && !counter.countered && !counter.events.length) return yarimDeneme(state, actor, cmd, spell);
  if (counter.countered) {
    const gecerli = dry ?? yarimDeneme(state, actor, cmd, spell);
    if (!gecerli.ok) return gecerli;
    return finish(state, [...counter.events, { type: 'spell_cast', actorId: actor.id, targetId: cmd.targetId ?? null, label: spell.name, slotLevel: null,
      note: 'Counterspell ile durduruldu: büyü boşa gitti, slot harcanmadı.', ...(matrisOn(state) ? { countered: true as const } : {}) }]);
  }
  const before = applyEvents(state, counter.events);
  const r = castSpell(before, before.combatants[actor.id] as Combatant, cmd, spell, rng);
  return r.ok ? { ok: true, state: r.state, events: [...counter.events, ...r.events] } : r;
}

/** Görev B1: süreli tekrarda slot harcanmaz; konsantrasyonun slot seviyesi geçerli. */
const repeatSlot = (actor: Combatant, spell: Spell) => {
  const slotLevel = spell.level === 0 ? null : actor.concentration?.slotLevel ?? spell.level;
  buyuSeviyesiYaz(actor.id, slotLevel ?? 0);
  return { ok: true as const, slotLevel, events: [] as BattleEvent[] };
};

/** İyileştirme zarı: hedefte Beacon of Hope varsa zar atılmaz, en yüksek değer (Görev B1). */
function healAmount(expr: string, actor: Combatant, target: Combatant, rng: Rng, state?: BattleState, info?: { events: BattleEvent[]; rolls?: number[]; changed?: string }): number {
  // Görev B1: Beacon of Hope (her sürümde; tek yardımcı `healMax.ts`).
  const beacon = beaconMax(state, target, expr, 0);
  if (beacon !== null) return beacon;
  // Kuyruk P11: paket iyileştirme zarı (`zarDegistir.kapsam: iyilestirme`; Supreme Healing'den önce değil: en yüksek değer zaten en iyisi).
  if (info && !/supreme-healing/.test((actor.traits ?? []).join(' '))) {
    const r = paketHealRoll(state, actor, expr, rng, info.events, target);
    if (r) { info.rolls = r.rolls; if (r.changed) info.changed = r.changed; return r.total; }
  }
  // Görev CLERIC: Supreme Healing (en yüksek değer) `healDice`'ta.
  return healDice(actor, expr, rng);
}

/** Kuyruk G6: yaratığın elindeki bütün silahları düşürür (olaylar sırayla uygulanır: yerdeki nesne kimlikleri çakışmaz). */
function pushDrops(state: BattleState, events: BattleEvent[], targetId: string, spellName: string): BattleState {
  let st = state;
  const t = st.combatants[targetId];
  if (!t || !handsOn(st)) return st;
  for (const id of heldWeapons(t)) {
    const evs = dropEvents(st, st.combatants[targetId] as Combatant, id, `${spellName}: korkuyla bıraktı`, true);
    events.push(...evs);
    st = applyEvents(st, evs);
  }
  return st;
}

/** Call Lightning fırtına eki geçerli mi: 63 ve altında fırtınalı harita; 64+'da devralınan fırtına sürüyorsa. */
function stormBonusOn(state: BattleState, actor: Combatant, spell: Spell, repeat: boolean): boolean {
  const m = spell.mechanics;
  if (!m.stormTakeover || !k73cOn(state)) return !!ruleOf(state, 'storm');
  if (!repeat) return !!stormSourceOf(state, actor, m);
  const st = cloudOf(state, actor, spell)?.cloud?.storm;
  if (!st) return false;
  return st.kind === 'map' ? !!ruleOf(state, 'storm') : (state.map?.zones ?? []).some((z) => z.id === st.zoneId);
}

/** Sonraki tamamlama blokları ve kural sürümleri (sırayla birleşir). */
const LATER = [['a6', 35], ['a7', 36], ['a8', 37], ['s1', 40], ['s2', 41], ['g6', 43], ['k61', 44], ['k62', 46], ['k63', 47], ['k64', 48], ['k65', 49], ['k66', 50], ['k67', 51], ['k68', 52], ['k70', 54], ['y1', 55], ['k73c', 64], ['mb7', 70], ['m83', 83], ['b102', 102], ['k104', 104], ['m205', METIN_DUZELT4_VERSION]] as const;

/** Görev YZ-DUVAR-ZAMAN (hız): sürüm bloğu birleşmiş büyü, büyü nesnesi ve blok başına bir kez kurulur (yalnız okunur). */
const blokBellek = new WeakMap<Spell, Map<string, Spell>>();
function blokla(spell: Spell, blok: 'a4' | 'upgrade' | (typeof LATER)[number][0]): Spell {
  let m = blokBellek.get(spell);
  if (!m) { m = new Map(); blokBellek.set(spell, m); }
  let out = m.get(blok);
  if (!out) { out = { ...spell, mechanics: { ...spell.mechanics, ...spell.mechanics[blok], [blok]: undefined } }; m.set(blok, out); }
  return out;
}

function castSpell(state: BattleState, actor: Combatant, cmd: CastCommand, spell0: Spell, rng: Rng, repeat = false): CommandResult {
  // Control Water girdabı (kural sürümü 84, anahtar `controlWaterWhirlpool`): hedef yaratığın altıgeninde girdap alanı
  // (`girdap.ts`); anahtar kapalıyken ve 83 ve altında eski yol (`spellsK19` su girdabı).
  // Dört seçenek (kullanıcı kararı 2026-11-19): `choice` girdap dışıysa (Flood, Part Water, Redirect Flow) etki yok, Game Master notu.
  if (!repeat && whirlpoolCast(state, spell0)) return cmd.choice && cmd.choice !== 'whirlpool' ? executeWaterOption(state, actor, cmd, spell0) : executeWhirlpool(state, actor, cmd, spell0);
  // Kuyruk 19: tam SRD hâli (`upgrade`; anahtar `spellsK19`): eski sürümde eski mekanik.
  const spell = spell0.mechanics.upgrade && globalRule(state, 'spellsK19')
    ? blokla(spell0, 'upgrade') : spell0;
  // Kuyruk A4 (kural sürümü 32): kısmi büyülerin tamamlanmış hâli (`a4`); eski sürümde eski mekanik.
  if (spell.mechanics.a4 && ruleVersion(state) >= 32) return castSpell(state, actor, cmd, blokla(spell, 'a4'), rng, repeat);
  // Kuyruk A6 (kural sürümü 35): küçük kısmi büyülerin tamamlanmış hâli (`a6`).
  // SRD'nin oyuna sığmayan parçası yapınca günlüğe Game Master notu olarak (`sigmayan`; harita/belgeler/BUYU-SIGMAYAN.md).
  // Kuyruk A7/A8 (sürüm 36/37): aynı biçimde sonraki tamamlamalar (`a7`, `a8`), sırayla.
  // Kuyruk S1 (sürüm 40): sığmayan parçaların kapatılması (`s1`).
  const later = LATER.find(([k, v]) => spell.mechanics[k] && ruleVersion(state) >= v)?.[0];
  if (later) {
    const merged = blokla(spell, later);
    const r = castSpell(state, actor, cmd, merged, rng, repeat);
    if (!r.ok) return r;
    // Son blokta bir kez: kalıcı alan ve sığmayan parça ya da savaş dışı parçanın Game Master notu (`gmNoted`).
    const done = !LATER.some(([k, v]) => merged.mechanics[k] && ruleVersion(state) >= v);
    const extra: BattleEvent[] = done ? [...lingerZoneEvents(r.state, actor, merged, r.events), ...areaObjectEvents(r.state, actor, merged, r.events),
      // Kuyruk S2: Levitate yükselmesi, Phantasmal Force yanılsama alanı.
      ...(merged.mechanics.effect?.levitate ? levitateRiseEvents(r.state, r.events, cmd.altitudeFt) : []),
      ...(merged.mechanics.illusionAt ? illusionEvents(r.state, actor, merged, cmd, r.events) : []),
      // Kuyruk K66b (sürüm 50): Earthquake dökümde alandaki yapılara 50 Bludgeoning (çöküş, enkaz).
      ...(merged.mechanics.zone?.structures ? quakeCastEvents(r.state, r.events, rng) : [])] : [];
    const note = merged.mechanics.sigmayan ?? (merged.mechanics.gmNoted && !merged.mechanics.offCombat ? merged.mechanics.gmNote : undefined);
    if (done && note && !repeat) extra.push({ type: 'map_note', text: `Game Master notu — ${spell.name}: ${note}` });
    return extra.length ? finish(state, [...r.events, ...extra]) : r;
  }
  // BUYU-TAM (sürüm 102): bloğun menzili (Etherealness yukarı slot hedefleri "within 10 feet").
  {
    const want = spell.mechanics.castRangeFt;
    if (want !== undefined && want !== spell.rangeFt) return castSpell(state, actor, cmd, { ...spell, rangeFt: want }, rng, repeat);
  }
  // Görev HEDEF-SOR (187+): Power Word Stun/Kill/Heal, Prismatic Spray ve Reverse Gravity hedefsiz, nişansız ya da menzil dışına yapılamaz
  // (yuva harcanmadan, Slow zarından önce). Hazırla ve Wish de buradan geçer.
  const hedefsiz = hedefSorProblem(state, actor, spell, cmd);
  if (hedefsiz) return fail(hedefsiz);
  // Kuyruk A8 (sürüm 37, Slow): yavaşlatılmış büyücünün somatik (S) bileşenli büyüsü %25 (d4 = 1) başarısız; slot harcanır.
  if (!repeat && ruleVersion(state) >= 37 && actor.effects?.some((e) => e.slowed) && somaticOf(spell)) {
    const d = rollDie(4, rollTag(rng, { by: actor.id, kind: 'check' }));
    if (d === 1) {
      const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
      if (!slot.ok) return slot;
      return finish(state, [...slot.events, { type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: slot.slotLevel, note: 'Slow: el hareketleri yetişmedi, büyü başarısız (d4 = 1)' }]);
    }
  }
  // Kuyruk A6 (Call Lightning, `stormBonus`): fırtınalı haritada (açık hava) büyü fırtınayı yönetir, hasar +zar.
  // Kuyruk K73c (sürüm 64+, `stormTakeover`): yalnız devralınan fırtına (açık gökte harita fırtınası ya da fırtına alanı).
  if (spell.mechanics.stormBonus && spell.mechanics.damage && stormBonusOn(state, actor, spell, repeat)) {
    const d0 = parseDice(spell.mechanics.damage);
    const b = parseDice(spell.mechanics.stormBonus);
    return castSpell(state, actor, cmd, { ...spell, mechanics: { ...spell.mechanics, stormBonus: undefined, damage: formatDice(d0.count + b.count, d0.sides, d0.bonus) } }, rng, repeat);
  }
  // Görev B4: seçilebilen hasar türü (Sorcerous Burst).
  // CILA: seçilebilen durum (Blindness/Deafness: Blinded ya da Deafened).
  const cc = spell.mechanics.conditionChoices;
  if (cc && cmd.choice && cc.includes(cmd.choice) && spell.mechanics.conditions?.[0] !== cmd.choice) {
    return castSpell(state, actor, cmd, { ...spell, mechanics: { ...spell.mechanics, conditions: [cmd.choice] } }, rng, repeat);
  }
  const dc0 = spell.mechanics.damageChoices;
  if (dc0 && cmd.choice && dc0.includes(cmd.choice) && cmd.choice !== spell.mechanics.damageType) {
    return castSpell(state, actor, cmd, { ...spell, mechanics: { ...spell.mechanics, damageType: cmd.choice } }, rng, repeat);
  }
  const m = spell.mechanics;
  const barrier = castBarrier(state, actor, spell);
  if (barrier) return fail(barrier);
  // Kuyruk S1 (sürüm 40, Plane Shift `retreat`): büyücü ve el ele (zincirle bitişik) istekli dostlar haritadan ayrılır.
  if (m.retreat) return executeRetreat(state, actor, cmd, spell);
  // Kuyruk S2 (sürüm 41): taşınmayan nesneye Enlarge/Reduce ve Levitate (altıgen hedef, yaratık yok).
  if (m.resizeObjects && cmd.targetHex && !cmd.targetId && !cmd.targetIds?.length && !repeat) return executeResizeObject(state, actor, cmd, spell);
  if (m.levitateObject && cmd.targetHex && !cmd.targetId && !cmd.targetIds?.length && !repeat) return executeLevitateObject(state, actor, cmd, spell);
  // Kuyruk 40: yeni sistem gerektiren / karar bekleyen büyü ("çalışmıyor"): slot harcanmaz.
  if (m.unsupported) return fail(`${spell.name} savaşta çalışmıyor: ${m.unsupported}`);
  // Görev B2: kalıcı zemin etkisi ve geçici engel (çağırmayla yürüyen alanlar `executeSummon`'da).
  // Kuyruk 19: Telekinesis (yön, havaya kaldırma, nesne).
  if (telekinesisOn(state, spell)) return executeTelekinesis(state, actor, spell, { targetId: cmd.targetId, dest: cmd.targetHex, lift: cmd.choice === 'lift', slotLevel: cmd.slotLevel, free: cmd.free }, rng, repeat);
  // Kuyruk 19: harita dönüştüren büyü (Control Water'ın girdabı da alan yaratır, kendi yolundan).
  if (m.terraform && !repeat) return executeTerraform(state, actor, cmd, spell);
  if (m.zone && m.kind !== 'summon') return executeZoneCast(state, actor, cmd, spell, rng, repeat);
  if (m.calm) return executeCalm(state, actor, cmd, spell, rng);
  if (m.castOnly && !repeat) return executeCastOnly(state, actor, cmd, spell);
  if (m.weaponStrike) return executeTrueStrike(state, actor, cmd, spell, rng);
  if (m.kind === 'heal' && m.healTargets && cmd.targetIds) return executeHealMany(state, actor, cmd, spell, rng);
  if (m.kind === 'smite') return executeSmite(state, actor, cmd, spell, rng);
  if (m.kind === 'buff') return executeBuff(state, actor, cmd, spell, rng);
  // Kuyruk A7 (Light, Continual Flame; `objectLight`): haritadaki bir nesneye (taşınmayan ya da büyücünün taşıdığı).
  if (m.objectLight !== undefined && cmd.targetHex && !cmd.targetId && state.map) return executeObjectLight(state, actor, cmd, spell);
  if (m.kind === 'effect' && m.objectLight !== undefined && !m.objectLightKeep) {
    const r = executeEffect(state, actor, cmd, spell, rng);
    return r.ok ? finish(state, [...r.events, ...objectLightEnd(state, actor, spell)]) : r;
  }
  if (m.kind === 'effect') return executeEffect(state, actor, cmd, spell, rng);
  if (m.kind === 'summon') return executeSummon(state, actor, cmd, spell, rng);
  if (m.kind === 'teleport') return executeTeleport(state, actor, cmd, spell, rng);
  if (m.kind === 'cure' || m.kind === 'revive') return executeRestore(state, actor, cmd, spell, rng);
  if (m.kind === 'dispel') return executeDispel(state, actor, cmd, spell, rng);
  if (m.terraform) return executeTerraform(state, actor, cmd, spell);
  if (m.kind !== 'utility' && m.kind !== 'sleep' && !m.damage && !m.conditions && !m.pushFt && !m.failEffect) {
    return fail('Bu büyünün mekaniği tanımlı değil.');
  }

  // Haritalı savaşta alan büyüleri (save ve uyku) alandaki herkesi etkiler.
  if (state.map && spell.area && (m.kind === 'save' || m.kind === 'sleep')) {
    return executeAreaCast(state, actor, cmd, spell, rng, repeat);
  }
  if (!state.map && m.lingering === 'aura') return executeMaplessAura(state, actor, cmd, spell, rng);

  // Görev WIZARD: yukarı slotta ek hedefli tek hedef save büyüleri (Hold Person, Blindness/Deafness): yuva bir kez,
  // her hedef ayrı save. Hedefler birbirine 30 ft içinde (SRD) denetlenmez; her biri menzilde olmalı.
  // Kuyruk P12 (paket `buyuDegisimi.ikizOkul`, sürüm 43+): okulun tek hedefli büyüsü ikinci hedefe (aynı yol).
  if (m.kind === 'save' && !repeat && !spell.area && cmd.targetIds && cmd.targetIds.length > 1 && ((m.upcast?.applied && m.upcast.targets) || schoolTwin(actor, spell))) {
    return executeSaveMany(state, actor, cmd, spell, rng);
  }
  // Kuyruk 24c: yanıcı haneye ateşli büyü (gres, yağ, ağ, yanıcı nesne; Game Master mekaniği `greaseFlammable`).
  // Kuyruk A6: elde tutulan alev (Produce Flame) yanıcı altıgene de fırlatılır ("a creature or an object").
  if (!cmd.targetId && cmd.targetHex && state.map && (!repeat || m.held) && hexCastable(state, spell)) return executeFireHex(state, actor, cmd, spell, rng, freeHexAnyOn(state) && m.damage ? damageExpr(m, actor, tierOf(actor), 0, spell.school, spell.name) : undefined);
  // Kuyruk K70 (sürüm 54): Disintegrate kuvvet yapısını (Wall of Force) hedef altıgeninden yok eder.
  if (!cmd.targetId && cmd.targetHex && state.map && !repeat && m.destroysForce?.length) return executeDestroyForce(state, actor, cmd, spell, m.destroysForce);
  let target: Combatant | undefined;
  if (m.kind !== 'utility') {
    if (!cmd.targetId) return fail('Hedef seçmelisin.');
    target = state.combatants[cmd.targetId];
    if (!target) return fail('Hedef bulunamadı.');
    if (!isTargetable(target)) return fail('Hedef ayakta değil.');
    if (m.kind !== 'heal' && target.id === actor.id && !cmd.sekti) return fail('Kendini hedefleyemezsin.');
    // Kuyruk Y1 (sürüm 55): Disintegrate kürede (Resilient Sphere) hedefi içindekine zarar vermeden küreyi yok eder.
    if (m.destroysSphere && !repeat && target.effects?.some((e) => e.sealed)) return executeDestroySphere(state, actor, cmd, spell, target);
  }

  // Dokunma menzilli (5 ft) büyü saldırısı yakın dövüş, diğerleri menzilli saldırıdır.
  // Spiritual Weapon'ın gücü hedefin yanında belirir: yakın dövüş büyü saldırısı.
  const rangedSpell = spell.rangeFt > 5 && m.lingering !== 'weapon';
  // Menzil (haritalı savaş): menzilli büyü saldırısı yanında düşman varken dezavantajlı.
  let rangeSources: ModeSource[] = [];
  let cover: Cover = 0;
  if (target && target.id !== actor.id) {
    // A1: menzili "Self" olan ama bir yaratığı hedefleyen büyü (Eyebite) `targetFt` ile.
    if (spell.rangeFt === 0 && !m.targetFt) return fail(`${spell.name} yalnızca büyücüyü etkiler.`);
    const r = checkReach(state, actor, target, spellReach(m.targetFt ? { ...spell, rangeFt: m.targetFt } : spell, actor));
    if (!r.ok) return r;
    rangeSources = r.sources;
    cover = r.cover;
  }

  // Kuyruk S2 (Heat Metal): yalnız metal silah tutan ya da metal zırh giyen hedef (silahı bırakınca tekrar da tutmaz).
  if (m.metalDrop && target && !touchesMetal(target)) return fail(`${target.name} metal bir nesne tutmuyor ya da giymiyor.`);
  const slot = repeat ? repeatSlot(actor, spell) : spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const slotLevel = slot.slotLevel;
  const upcast = (slotLevel ?? spell.level) - spell.level;
  // Görev B1: aynı hedefe tekrarlanan büyü (Heat Metal) hedefi konsantrasyonda tutar.
  const linger = (m.kind === 'mark' || m.repeat?.target === 'same') && target ? { targetId: target.id }
    : m.lingering === 'weapon' && target ? (() => { const pos = weaponHexNear(state, target, actor.pos); return pos ? { pos } : {}; })()
      : {};
  const events: BattleEvent[] = [...slot.events, ...(repeat ? [] : concentrationEvent(state, actor, spell, slotLevel, linger))];

  const env = getEnvironment(state.environmentId);
  const tag = `${actor.casterTag} ${spell.name} ${spell.text}`.toLowerCase();
  const tier = tierOf(actor);

  if (m.kind === 'utility' || !target) {
    events.push({
      type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel,
      // HEDEF-SOR (187+): hedefi ya da nişanı zorunlu büyünün etkisi kendiliğinden işler (`after69`), not yazılmaz.
      note: hedefSorOn(state) && (hedefIster(spell) || nisanIster(spell)) ? ''
        : m.offCombat ? `Savaş dışı, Game Master'a not: ${m.gmNote ?? spell.text}` : `Etki elle uygulanır: ${spell.text}`,
    });
    return finish(state, events);
  }

  if (m.kind === 'mark') {
    events.push({
      type: 'spell_cast', actorId: actor.id, targetId: target.id, label: spell.name, slotLevel,
      note: `${target.name} işaretlendi: her isabette +${m.damage ?? '1d6'} ${m.damageType ?? 'force'}.`,
    });
    // Kuyruk A4 (sürüm 32): Hex: seçilen yeteneğin kontrollerinde dezavantaj (seçim yoksa STR: İt, yakalama, kurtulma).
    if (m.markCheckDis) {
      for (const c of Object.values(state.combatants)) for (const e of c.effects ?? []) if (e.id === `${spell.srd}:check` && e.sourceId === actor.id) events.push({ type: 'effect_ended', targetId: c.id, effectId: e.id, name: e.name, reason: 'expired' });
      // Seçim yoksa hedefin savaşta kullandığı kontrol (STR ya da DEX: İt, yakalama, kurtulma) hangisi güçlüyse o.
      const ab = ABILITIES.includes(cmd.choice as Ability) ? cmd.choice as Ability : (target.saves.dex > target.saves.str ? 'dex' : 'str');
      events.push({ type: 'effect_added', targetId: target.id, effect: { id: `${spell.srd}:check`, name: `${spell.name} (${ab.toUpperCase()})`, sourceId: actor.id,
        until: state.round + 6000, concentration: spell.name, checkDis: [ab] } });
    }
    // Kuyruk 19 (featuresK19): Hunter's Lore: işaretli yaratığın bağışıklık, direnç ve zaafları bilinir (günlükte).
    if (actor.traits?.includes('hunters-lore') && globalRule(state, 'featuresK19')) {
      const list = (k: string, xs: string[]) => (xs.length ? `${k}: ${xs.join(', ')}` : '');
      const parts = [list('Bağışıklık', target.immunities), list('Direnç', target.resistances), list('Zaaf', target.vulnerabilities)].filter(Boolean);
      events.push({ type: 'map_note', text: `Hunter's Lore — ${target.name}: ${parts.length ? parts.join('; ') : 'bağışıklık, direnç ya da zaaf yok'}.` });
    }
    return finish(state, events);
  }

  if (m.kind === 'sleep') {
    const roll = rollDice('5d8', rollTag(rng, { by: actor.id }));
    const affected = target.hp <= roll.total;
    events.push({
      type: 'spell_cast', actorId: actor.id, targetId: target.id, label: spell.name, slotLevel,
      note: `Zar ${roll.rolls.join('+')} = ${roll.total}: ${target.name} ${affected ? 'uykuya daldı' : 'etkilenmedi'}`,
    });
    if (affected && !target.conditions.includes('Unconscious')) {
      events.push({ type: 'condition_changed', targetId: target.id, condition: 'Unconscious', present: true, reason: spell.name, sourceId: actor.id });
    }
    return finish(state, events);
  }

  if (m.kind === 'heal') {
    // Görev CLERIC: Disciple of Life (+2 + slot seviyesi), Blessed Healer (başkasını iyileştirince büyücüye).
    const slotLevel = spell.level > 0 ? spell.level + upcast : null;
    const hi: { events: BattleEvent[]; rolls?: number[]; changed?: string } = { events: [] };
    const hpAfter = applyHealing(target.hp, target.maxHp, healAmount(damageExpr(m, actor, tier, upcast, spell.school, spell.name), actor, target, rng, state, hi) + healBonus(actor, slotLevel));
    events.push(...hi.events, {
      type: 'healed', actorId: actor.id, targetId: target.id, label: spell.name,
      amount: hpAfter - target.hp, targetHpAfter: hpAfter, ...(hi.rolls ? { rolls: hi.rolls } : {}), ...(hi.changed ? { changed: hi.changed } : {}),
    });
    // Görev B93 (sürüm 93+): Blessed Healer yalnız gerçekten iyileşen (canı eksik) başka hedefte.
    events.push(...healSelfAfter(actor, slotLevel, target.id !== actor.id && (!buyucu93On(state) || hpAfter > target.hp), spell.name));
    return finish(state, events);
  }

  if (m.kind === 'save') {
    const ability = m.save;
    if (!ability) return fail('Bu büyünün save türü tanımlı değil.');
    const reasons = environmentSources(env, tag);
    // Görev SORCERER: Heightened Spell: hedefin save'i dezavantajlı.
    const mode = actor.traits?.includes('mm-heightened') ? 'disadvantage' as const : invertMode(combineModes(reasons)); // büyü avantajlıysa hedefin save'i dezavantajlı olur
    // Kuyruk 19: bazı türler save'i otomatik kaçırır (Blight: Plant; anahtar `spellsK19`).
    const typeFail = !!m.autoFailTypes?.length && globalRule(state, 'spellsK19') && m.autoFailTypes.includes((target.creatureType ?? '').toLowerCase());
    const autoFail = typeFail || ((ability === 'str' || ability === 'dex') && autoFailsStrDexSave(target.conditions));
    // Mekanik matris B08 (sürüm 83+, `ignoresCover`; Sacred Flame): "The target gains no benefit from Half Cover or
    // Three-Quarters Cover for this save." 82 ve altı: siper eklenir (aynen).
    const dexCover = ability === 'dex' && !m.ignoresCover ? cover : 0;
    // Kuyruk K70 (sürüm 54): türü save'i otomatik başaran (Flesh to Stone: Construct).
    const dc = (actor.spellSaveDc ?? 0) + hedefDcEk(actor, target);
    const typeOk = autoSucceedsType(m.autoSuccessTypes, target);
    const save = resolveSave({ ...((m.illusion && truesightSees(state, target, actor)) || typeOk ? { autoSuccess: true } : {}), extra: saveDice(target, ability), modifier: target.saves[ability] + dexCover, dc,
      mode: saveMode(mode, target, ability, actor, { damage: m.damageType, against: [...(m.conditions ?? []), ...(m.failEffect?.grants ?? [])] }), autoFail, against: [...(m.conditions ?? []), ...(m.failEffect?.grants ?? []), 'spell'] }, rollTag(rng, { by: target.id }));
    let raw = 0;
    let rolls: number[] = [];
    if (m.damage) {
      const d = spellDamageRoll(damageExpr(m, actor, tier, upcast, spell.school, spell.name), actor, rng);
      // Görev B94 (sürüm 94+): Cutting Words hasar zarından düşer.
      const cw = cuttingWordsDamage(applyEvents(state, events), actor, d.total, [target], spell.name, rng);
      events.push(...cw.events);
      raw = cw.total;
      rolls = d.rolls;
    }
    const amount = saveDamage(target, ability, save.success, raw, !!m.halfOnSave || potentCantrip(actor, spell));
    // Görev B94 (sürüm 94+): Superior Hunter's Defense save'li tek hedef büyü hasarında da.
    const shdS = b94On(state) && amount > 0 ? applyEvents(state, events) : state;
    const shd = b94On(state) && amount > 0 ? hunterDefenseEvents(shdS, tepkisiBitti(shdS, target, save.extra), actor.id, m.damageType) : [];
    events.push(...shd);
    const prof94 = shd.length && m.damageType ? { ...profileIn(state, target, true, actor), resistances: [...profileIn(state, target, true, actor).resistances, m.damageType] } : profileIn(state, target, true, actor);
    const adjusted = amount > 0 ? adjustDamage(amount, m.damageType, prof94) : { amount: 0, note: null };
    const fx = damageEffects(tepkisiBitti(shd.length ? applyEvents(shdS, shd) : shdS, target, save.extra), adjusted.amount, m.damageType ?? '', false, rng, undefined, tekParca(amount, adjusted.amount, m.damageType ?? ''));
    const added = !save.success ? (m.conditions ?? []).filter((c) => !target.conditions.includes(c)) : [];
    events.push({
      type: 'save_resolved', actorId: actor.id, targetId: target.id, label: spell.name,
      ability, dc, mode, reasons: reasons.map((r) => r.reason),
      d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
      damageRolls: rolls, rawDamage: raw, appliedDamage: adjusted.amount, damageType: m.damageType ?? '',
      damageNote: adjusted.note, targetHpAfter: fx.hpAfter, effects: fx.effects, conditionsAdded: added,
      ...(dexCover === 2 || dexCover === 5 ? { cover: dexCover } : {}),
      ...(save.extra ? { bonusDice: save.extra } : {}),
    });
    events.push(...spellTimerEvents(state, spell.name, target.id, added, ability, (actor.spellSaveDc ?? 0) + durumluDcEk(actor, target, added)));
    // A1: save'i başaran bu büyüyle yeniden hedeflenemez (Eyebite; işaret konsantrasyonla biter).
    if (save.success && m.repeat?.noRetarget && spell.concentration) {
      events.push({ type: 'effect_added', targetId: target.id, effect: { id: `${spell.srd}:resisted`, name: spell.name, sourceId: actor.id, concentration: spell.name, resisted: spell.srd } });
    }
    // Kuyruk K61 (sürüm 44): başarılı save'in hafif etkisi (Flesh to Stone: hız 0, büyücünün sonraki turunun başına dek).
    if (save.success && m.successEffect) {
      events.push({ type: 'effect_added', targetId: target.id, effect: { id: `${spell.srd}:ok`, name: spell.name, sourceId: actor.id, until: state.round + 1, untilSourceTurn: true,
        ...(m.successEffect.speedZero ? { speedZero: true } : {}), ...(m.successEffect.icon ? { icon: m.successEffect.icon } : {}) } });
    }
    // Kuyruk 19: tek hedefli büyüde de başarısızlığın süren etkisi (Phantasmal Killer; anahtarlı ise `failEffectGate`).
    const fe1 = m.failEffect && (!m.failEffectGate || globalRule(state, m.failEffectGate)) ? m.failEffect : undefined;
    // Yinelenen hasar yukarı slotla büyür (büyünün kendi hasar ifadesi).
    const fe1u = fe1?.repeatFailDamage && m.damage ? { ...fe1, repeatFailDamage: { ...fe1.repeatFailDamage, dice: damageExpr(m, actor, tier, upcast, spell.school, spell.name) } } : fe1;
    if (fe1u && (m.failEffectGate || m.failEffectSingle) && !save.success && fx.hpAfter > 0) events.push(failEffectEvent(state, actor, spell, fe1u, ability, target.id, cmd.choice));
    // Kuyruk A2 (sürüm 30+): seçilen duruma bağlı süren etki (Eyebite: Asleep hasarla biter; Panicked her tur başı
    // büyücüden uzaklaşmak için Dash, Fear'in kaçış yolu). Durum etkinin `grants`'ı olur: etki düşünce durum da kalkar.
    const ce = !save.success && fx.hpAfter > 0 && ruleVersion(state) >= 30 ? m.choiceEffects?.[added[0] ?? ''] : undefined;
    if (ce) events.push(failEffectEvent(state, actor, spell, { rounds: 10, ...ce } as NonNullable<SpellMechanics['failEffect']>, ability, target.id, cmd.choice));
    // Hasar alanın tepkisi (Hellish Rebuke; Görev R1).
    if (adjusted.amount > 0) events.push(...damagedReactions(applyEvents(state, events), target.id, actor.id, rng));
    return finish(state, events);
  }

  // Saldırı büyüleri (attack) ve otomatik isabet eden büyüler (auto): her ışın ayrı çözülür.
  // Görev K7: yukarı slotta ek ışın/dart (Magic Missile, Scorching Ray: slot başına +1; `upcast.rays`, uygulananlar).
  const rays = m.raysByLevel ? tier : (m.rays ?? 1) + (m.upcast?.applied && m.upcast.rays ? m.upcast.rays * upcast : 0);
  let current = applyEvents(state, events);
  // Otomatik isabet eden büyüyü kesen tepki (Shield → Magic Missile; Görev R1).
  const guard = m.kind === 'auto' ? targetedReactions(current, actor, target, rng, { srd: spell.srd, name: spell.name }) : null;
  if (guard?.events.length) { events.push(...guard.events); current = applyEvents(current, guard.events); }
  // Kuyruk 19 (srdK19): Redirect Attack büyü saldırı zarında da: ilk ışın yer değiştiren dosta gider.
  const redirected = m.kind === 'attack' && globalRule(state, 'srdK19') ? targetedReactions(current, actor, target, rng) : null;
  if (redirected?.events.length) { events.push(...redirected.events); current = applyEvents(current, redirected.events); }
  // Görev WIZARD: Chromatic Orb sıçraması: hasar zarlarından ikisi aynıysa küre hedefin 30 ft içindeki başka bir yaratığa
  // sıçrar (yeni saldırı); slot seviyesi kadar, her yaratık bir kez (SRD 5.2.1).
  let curId = redirected?.targetId ?? target.id;
  let raysLeft = rays;
  let leapsLeft = m.leap ? slotLevel ?? spell.level : 0;
  const struck = new Set<string>();
  let seekUsed = false;
  // Mekanik matris K03 (kullanıcı kararı, sürüm 83): güç/kılıç/ruh saldırısında "saldıran 5 ft içinde" (Prone avantajı/
  // dezavantajı, otomatik kritik) gücün kendi yerinden. SRD 5.2.1 Spiritual Weapon "make one melee spell attack against one
  // creature within 5 feet of the force"; Arcane Sword "a target within 5 feet of the sword"; Conjure Fey "within 5 feet of it".
  const forceAt = matrisOn(state) && m.lingering === 'weapon' ? (linger as { pos?: Offset }).pos : undefined;
  const near5 = (t: Combatant): boolean => (forceAt ? withinFiveFt(current, { ...actor, pos: forceAt, altitudeFt: t.altitudeFt } as Combatant, t, true)
    : withinFiveFt(current, actor, t, !rangedSpell));
  // Görev B93 (sürüm 93+): Empowered Evocation / Elemental Affinity tek zara (ilk hasar veren ışına/darta); Empowered Spell
  // büyü başına en çok CHA zar (ışınlar arasında ortak), otomatik isabetli dartlarda da (SRD 5.2.1 s. 66, 70, 82).
  const v93 = buyucu93On(state);
  let onceLeft = v93 ? oneDieBonus(actor, m, spell.school, undefined, wizardSpell(spell.name)) : 0;
  let empowerLeft = v93 && actor.traits?.includes('mm-empowered') ? Math.max(1, actor.modifiers.cha) : undefined;
  const empower = (rolls: number[], sides: number): number[] => {
    if (empowerLeft === undefined) return empowerRolls(actor, rolls, sides, rng);
    const used = empowerCount(rolls, sides, empowerLeft);
    const out = empowerRolls(actor, rolls, sides, rng, empowerLeft);
    empowerLeft -= used;
    return out;
  };
  for (let r = 0; r < raysLeft; r++) {
    const t = current.combatants[curId];
    // Y2: 0 HP'de yenilenmeyi bekleyen yaratık (Troll) hedef olabilir: ateş/asit yenilenmeyi keser (Kuyruk 41b kuralı;
    // büyü saldırısı burada atılmadan bitiyordu, Mağara beraberlikleri).
    if (!t || (t.hp <= 0 && !t.regenPending)) break;
    struck.add(t.id);
    const expr = damageExpr(m, actor, tier, upcast, spell.school, spell.name, v93 ? SKIP_ALL : undefined);
    let ev: BattleEvent;
    let gh: GiantHit | null = null;
    let esyaEk: ReturnType<typeof esyaBuyuIsabeti> = null;
    // 198+: ıskayla gelen karşılık (Psişik Kalkan) ve bu saldırıda harcanan "sonraki saldırı" avantajı.
    let zarSonrasi: BattleEvent[] = [];
    if (m.kind === 'attack') {
      const sc = sightConditions(actor, t, current, !rangedSpell);
      const sources = [
        ...environmentSources(env, tag),
        ...attackSources({
          ...sc, ...(forceAt && sc.proneWithin5 !== undefined ? { proneWithin5: near5(t) } : {}), ...attackCtx96(current, actor, t),
          ...attackHeights(current, actor, t), ranged: rangedSpell, spell: true,
          targetAsleep: t.asleep === true,
        }),
        ...rangeSources,
        ...wardSources(current, actor, t, { melee: !rangedSpell, str: false, notStrDex: true }),
        // Görev F: Precise Hunter (Steady Aim yalnızca silah saldırısında harcanır).
        ...traitSources(current, actor, t).filter((x) => x.reason !== 'Steady Aim'),
        // Görev SORCERER: Innate Sorcery etkinken büyü saldırısında avantaj.
        ...(innateFor(current, actor, spell.name) ? [{ effect: 'advantage' as const, reason: 'Innate Sorcery' }] : []),
        ...sonrakiAvantaj(current.combatants[actor.id]),
      ];
      // Görev METIN-DUZELT PR B (201+): "saldırına ekle" diyen eşya güçleri büyü saldırısında da (`esyaSaldiri201.ts`).
      const esyaci = current.combatants[actor.id] ?? actor;
      const esyaKip = esyaBuyuKipi(current, esyaci, t, { label: spell.name, ranged: rangedSpell });
      // Görev TAS-VE-DORT-YER (217+): küçük asa büyü saldırısında yarım siperi yok sayar.
      const siper = dortYerOn(current) && esyaKip?.coverIgnore && cover <= esyaKip.coverIgnore ? 0 : cover;
      // Eşyanın kaynakları tepkiden önce: eşyadan zaten dezavantajlı saldırıda tepki sorulmaz.
      if (esyaKip) sources.push(...esyaKip.sources);
      // Görev KUCUK-MOTOR 1 (198+): tepkiyle dezavantaj (her ışın ayrı saldırı; tepki tek ışına).
      const dez = zarDezavantaji(current, actor, t, elusiveFilter(t, sources), { melee: !rangedSpell, ranged: rangedSpell, label: spell.name }, rng);
      if (dez) { sources.push(dez.source); events.push(...dez.events); current = applyEvents(current, dez.events); }
      const dT = dez ? current.combatants[t.id] as Combatant : t;
      const mode = combineModes(elusiveFilter(t, sources));
      // Görev YAKINDA-SIFIR Tur 5 (136+): eliksir kritik eşiği büyü saldırısında da (`pkCritOn`, eliksir etkisi).
      const crit136 = yakindaOn(current) ? Math.min(20, ...(actor.effects ?? []).filter((e) => e.eliksir136).map((e) => e.pkCritOn ?? 20)) : 20;
      const attackInput = { attackBonus: (actor.spellAttack ?? 0) + (esyaKip?.bonus ?? 0) + burcIsabet(actor, rangedSpell), targetAc: effectiveAc(current, t) + siper, mode, damage: expr, autoCritical: isAutoCritical(t.conditions, near5(t)), extra: [...attackDice(actor, true), ...hedefEkZarlari(current, actor, dT, { spell: true })], ...(crit136 < 20 ? { critOn: crit136 } : {}) };
      // Görev YZ-HIZ: yapay zekâ yalnız geçerliliği ve kipi soruyorsa zar atılmaz (`yzSuzgec.ts`).
      if (saldiriSuzuldu({ targetId: t.id, mode, cover: siper === 2 || siper === 5 ? siper : 0, autoMiss: false, damageType: m.damageType ?? '' }, r === 0 && !redirected?.events.length)) return fail(SUZULDU);
      let res = resolveAttack(attackInput, rollTag(rng, { by: actor.id }));
      // Kuyruk 19 (srdK19): Greater Magic Resistance (büyü saldırıları kendiliğinden ıskalar), Reflective Carapace (menzilli büyü saldırısı etkilemez).
      if (t.traits?.includes('greater-magic-resistance') || (rangedSpell && t.traits?.includes('reflective-carapace'))) res = { ...res, hit: false, critical: false, damage: null };
      // K11: Seeking Spell: ıskada 1 Sorcery Point ile d20 bir kez yeniden (yeni sonuç geçerli); büyünün ilk ıskasında.
      const points = resourceLeft(current.combatants[actor.id] as Combatant, POINTS);
      if (!res.hit && !seekUsed && actor.traits?.includes('mm-seeking') && points >= 1) {
        seekUsed = true;
        const pay: BattleEvent = { type: 'feature_used', actorId: actor.id, feature: POINTS, remaining: points - 1 };
        events.push(pay); current = applyEvents(current, [pay]);
        res = resolveAttack(attackInput, rollTag(rng, { by: actor.id }));
      }
      // Görev SORCERER: Empowered Spell büyü saldırısının hasar zarlarında da.
      const sides = parseDice(expr).sides;
      const rolls0 = res.damage?.rolls ?? [];
      const rolls1 = res.hit && actor.traits?.includes('mm-empowered') ? empower(rolls0, sides) : rolls0;
      const once = res.hit && onceLeft > 0 ? onceLeft : 0;
      if (once) onceLeft = 0;
      const raw = (res.damage?.total ?? 0) - rolls0.reduce((n, x) => n + x, 0) + rolls1.reduce((n, x) => n + x, 0) + once;
      // Görev ZIHIN-ATLAMA-1: boş bedene isabet hasarı geçer (isabet kapsamı; hasar ve isabet tepkileri bu aralıkta).
      const zihinPrev = zihinHitBegin(t.id);
      const adj = res.hit ? adjustDamage(raw, m.damageType, profileIn(state, t, true, actor)) : { amount: 0, note: null };
      // Hunter's Mark: işaretli hedefe büyü saldırısı isabetinde de ek hasar.
      let bonus = res.hit ? hitExtras(current, actor, t, { mode, critical: res.critical }, rng) : { extras: [] as ExtraDamage[] };
      // Görev SORCERER: patlayan zar (Sorcerous Burst): en yüksek yüzde ek zar, en çok büyü yeteneği değiştiricisi kadar.
      if (res.hit && m.explode) {
        const boom = explodeRolls(rolls1, m.explode, Math.max(0, actor.spellMod), actor, rng);
        if (boom.length) {
          const sum = boom.reduce((n, x) => n + x, 0);
          const a = adjustDamage(sum, m.damageType, profileIn(state, t, true, actor));
          bonus = { ...bonus, extras: [...bonus.extras, { label: `${spell.name} (patlama)`, rolls: boom, raw: sum, applied: a.amount, type: m.damageType ?? '', note: a.note }] };
        }
      }
      // Görev TE99 (99+, SRD 5.2.1 s. 85 Giant Ancestry "hit a target with an attack roll"): büyü saldırısında da.
      gh = res.hit && raw > 0 && te99On(current) ? giantHit(current, actor, t, { spell: true } as AttackOption, res.critical, rng) : null;
      if (gh?.extra) bonus = { ...bonus, extras: [...bonus.extras, gh.extra] };
      // Görev TE99 (99+, SRD 5.2.1 s. 88 Overwhelming Strike "When you roll a 20 on the d20 for an attack roll"): büyü saldırısında da.
      if (res.hit && res.d20?.kept === 20 && overcomesDefenses(current, actor) && actor.boonScore) {
        const a = adjustDamage(actor.boonScore, m.damageType, profileIn(state, t, true, actor));
        bonus = { ...bonus, extras: [...bonus.extras, { label: 'Overwhelming Strike', rolls: [], raw: actor.boonScore, applied: a.amount, type: m.damageType ?? '', note: a.note }] };
      }
      esyaEk = res.hit ? esyaBuyuIsabeti(current, esyaci, t, { ranged: rangedSpell, critical: res.critical, advantage: mode === 'advantage', type: m.damageType ?? '', rolls: rolls1, dice: expr }, rng) : null;
      if (esyaEk?.extras.length) bonus = { ...bonus, extras: [...bonus.extras, ...esyaEk.extras] };
      const ac = effectiveAc(current, t) + siper;
      // Hedefin isabet tepkisi (Shield, Parry, Uncanny Dodge; Görev R1).
      const hr = res.hit ? hitReactions(current, { spell: true,
        attacker: actor, target: dT, label: spell.name, total: res.total, ac, critical: res.critical, melee: !rangedSpell, ranged: rangedSpell,
        damage: adj.amount + bonus.extras.reduce((n, x) => n + x.applied, 0), damageType: m.damageType ?? '',
      }, rng) : null;
      zihinHitEnd(zihinPrev);
      const hit = hr ? hr.hit : res.hit;
      if (!hit) bonus = { extras: [] };
      // Görev B1: ıskada yarı hasar (Acid Arrow). Görev B93 (sürüm 93+): Potent Cantrip ıskalanan cantrip'te de yarı hasar,
      // ek etki yok (ek etkiler yalnız isabette; bizim sürüm: "Hasar cantrip'in ıskalasa ya da save başarılı olsa da yarı hasar verir").
      const miss = !hit && (m.halfOnMiss || (v93 && !!m.damage && potentCantrip(actor, spell))) ? (() => {
        const d = rollDice(expr, rollTag(rng, { kind: 'damage', by: actor.id }));
        const once = onceLeft; onceLeft = 0;
        // Görev KARAR104-KALAN A6 (104+, SRD 5.2.1 s. 35 Cutting Words "makes a damage roll"): ıskada atılan hasar zarı da
        // (Acid Arrow, Potent Cantrip); zar yarıya bölünmeden önce toplamdan düşer. 103: ıskada tetik yok.
        const cw = karar104On(current) ? cuttingWordsDamage(hr?.events.length ? applyEvents(current, hr.events) : current, actor, d.total + once, [t], spell.name, rng) : null;
        const sum = cw ? cw.total : d.total + once;
        const a = adjustDamage(Math.floor(sum / 2), m.damageType, profileIn(state, t, true, actor));
        return { rolls: d.rolls, raw: Math.floor(sum / 2), amount: a.amount, note: a.note, events: cw?.events ?? [] };
      })() : null;
      const total = hit ? hr?.damage ?? 0 : miss?.amount ?? 0;
      if (hr?.events.length) { events.push(...hr.events); current = applyEvents(current, hr.events); }
      if (miss?.events.length) { events.push(...miss.events); current = applyEvents(current, miss.events); }
      // METIN-DUZELT PR G (212 verisi, Ayna Yansıtması): isabette kullanılan tepki hasarda bir kez daha sorulmaz.
      const ayna = !!hr?.events.length && !!dT.reactions?.some((q) => q.buyu);
      const fx = damageEffects(ayna ? { ...dT, economy: { ...dT.economy, reaction: true } } : tepkisiBitti(current, dT), total, m.damageType ?? '', hit && res.critical, rng, t.sakatlikOn && hit ? dominantType([{ amount: adj.amount, type: m.damageType }, ...bonus.extras.map((x) => ({ amount: x.applied, type: x.type }))]) : undefined, miss ? tekParca(miss.raw, miss.amount, m.damageType) : vurusParcalari(raw, adj.amount, m.damageType, bonus.extras));
      ev = {
        type: 'attack_resolved', actorId: actor.id, targetId: t.id, label: spell.name, mode,
        reasons: sources.map((s) => s.reason), d20: res.d20.rolls, natural: res.d20.kept, total: res.total,
        targetAc: hr?.ac ?? ac, hit, critical: hit && res.critical, fumble: res.fumble,
        damageRolls: hit ? rolls1 : miss?.rolls ?? [], rawDamage: hit ? raw : miss?.raw ?? 0, appliedDamage: total,
        damageType: m.damageType ?? '', damageNote: hit ? adj.note : miss?.note ?? null, targetHpAfter: fx.hpAfter, effects: fx.effects,
        ...(siper === 2 || siper === 5 ? { cover: siper } : {}),
        ...(bonus.extras.length > 0 ? { extra: bonus.extras } : {}),
        // Görev ASTROLOG-BURC: Akrep turda bir (sonraki ışın ve saldırı görür).
        ...(bonus.traitTurns?.[BURC_VURUS] ? { traitTurns: { [BURC_VURUS]: bonus.traitTurns[BURC_VURUS] } } : {}),
        ...(hr?.reacted ? { reacted: hr.reacted } : {}),
        ...(res.extra ? { bonusDice: res.extra } : {}), ...menzilliIz(t, rangedSpell),
      };
      zarSonrasi = [...(dez && !hit ? dez.kacinca : []), ...sonrakiAvantajBitti(current.combatants[actor.id]), ...kandirmaBiter(actor, current.combatants[t.id])];
    } else {
      const d0 = rollDice(expr, rollTag(rng, { kind: 'damage', by: actor.id }));
      // Görev B93 (sürüm 93+): Empowered Spell dartın zarında da; tek-zar eki ilk darta.
      const er = v93 && actor.traits?.includes('mm-empowered') ? empower(d0.rolls, parseDice(expr).sides) : d0.rolls;
      const once = onceLeft; onceLeft = 0;
      const d = { rolls: er, total: d0.total - d0.rolls.reduce((n, x) => n + x, 0) + er.reduce((n, x) => n + x, 0) + once };
      // Görev B94 (sürüm 94+): Superior Hunter's Defense otomatik isabetli büyüde (Magic Missile) de.
      const shdA = b94On(state) && !guard?.blocked && d.total > 0 ? hunterDefenseEvents(current, t, actor.id, m.damageType) : [];
      if (shdA.length) { events.push(...shdA); current = applyEvents(current, shdA); }
      // Sonraki dartlar: aynı türe direnç bu tur sürer (etki `shd-<tür>`).
      const shdOn = shdA.length > 0 || (b94On(state) && !!current.combatants[t.id]?.effects?.some((e) => e.id === `shd-${m.damageType}`));
      const profA = shdOn && m.damageType ? { ...profileIn(state, t, true, actor), resistances: [...profileIn(state, t, true, actor).resistances, m.damageType] } : profileIn(state, t, true, actor);
      const adj = guard?.blocked ? { amount: 0, note: null } : adjustDamage(d.total, m.damageType, profA);
      const fx = damageEffects(tepkisiBitti(current, t), adj.amount, m.damageType ?? '', false, rng, undefined, tekParca(d.total, adj.amount, m.damageType ?? ''));
      ev = {
        type: 'attack_resolved', actorId: actor.id, targetId: t.id, label: `${spell.name} (otomatik isabet)`,
        mode: 'normal', reasons: [], d20: [], natural: 0, total: 0, targetAc: t.ac, hit: true,
        critical: false, fumble: false, damageRolls: d.rolls, rawDamage: d.total, appliedDamage: adj.amount,
        damageType: m.damageType ?? '', damageNote: adj.note, targetHpAfter: fx.hpAfter, effects: fx.effects,
        ...(guard?.blocked ? { reacted: { name: 'Shield', reduced: d.total } } : {}), ...menzilliIz(t, true),
      };
    }
    if (gh && ev.type === 'attack_resolved' && ev.hit) { events.push(...gh.before); current = applyEvents(current, gh.before); }
    events.push(ev, ...zarSonrasi);
    current = applyEvents(current, [ev, ...zarSonrasi]);
    // Görev KUCUK-MOTOR 1 (198+): büyü saldırısı isabeti (paket `isabet` + `buyuSaldirisi`).
    if (m.kind === 'attack' && ev.type === 'attack_resolved' && ev.hit) {
      const bi = buyuIsabetEvents(current, actor.id, t.id, { melee: !rangedSpell, ranged: rangedSpell }, rng);
      if (bi.length) { events.push(...bi); current = applyEvents(current, bi); }
    }
    if (gh && ev.type === 'attack_resolved' && ev.hit) { const ga = gh.after(current); events.push(...ga); current = applyEvents(current, ga); }
    if (esyaEk?.after.length && ev.type === 'attack_resolved' && ev.hit) { const ea = esyaBuyuSonrasi(current, actor.id, esyaEk.after, ev); events.push(...ea.events); current = ea.state; }
    // Görev B1: isabetten sonra kalan etki (Acid Arrow, Heat Metal) ve can emme (Vampiric Touch).
    if (ev.type === 'attack_resolved' && ev.hit) {
      const after = afterHitEvents(current, actor, t.id, spell, ev.appliedDamage, rng, upcast);
      events.push(...after);
      current = applyEvents(current, after);
      // Görev B93 (sürüm 93+): Hurl Through Hell büyü saldırısı isabetinde de (alt sınıf, bizim sürüm: "Saldırı isabetinde").
      const ha = current.combatants[actor.id];
      const ht = current.combatants[t.id];
      if (v93 && m.kind === 'attack' && ha && ht) {
        const hurl = hurlEvents(current, ha, ht, rng);
        events.push(...hurl);
        current = applyEvents(current, hurl);
      }
      // Görev WARLOCK: Repelling Blast: isabette Large ve küçüğü düz geriye (her ışında).
      const push = actor.cantripMods?.[spell.name]?.pushFt;
      const hitT = current.combatants[t.id];
      if (push && actor.pos && hitT && hitT.hp > 0 && ['T', 'S', 'M', 'L'].includes(hitT.size ?? 'M')) {
        const pushed = pushAwayEvents(current, actor.pos, t.id, push, actor.id, rng);
        events.push(...pushed);
        current = applyEvents(current, pushed);
      }
    }
    // Hasar alanın tepkisi (Hellish Rebuke; Görev R1).
    if (ev.type === 'attack_resolved' && ev.appliedDamage > 0) {
      const back = damagedReactions(current, t.id, actor.id, rng);
      events.push(...back);
      current = applyEvents(current, back);
      if ((current.combatants[actor.id]?.hp ?? 0) <= 0) break;
    }
    if (leapsLeft > 0 && ev.type === 'attack_resolved' && ev.hit && new Set(ev.damageRolls).size < ev.damageRolls.length) {
      const from = current.combatants[t.id];
      // Kuyruk A6 (sürüm 35, `leapPick`): sıçrama hedefi büyücünün seçimi (`targetIds` sırası; 30 ft içinde, dost da olabilir);
      // seçim yoksa en yakın düşman.
      const near = (c: Combatant) => !struck.has(c.id) && isTargetable(c) && c.hp > 0 && (!state.map || (!!c.pos && !!from?.pos && hexToFt(uzak166(state, c, from), state) <= 30));
      const picked = m.leapPick ? (cmd.targetIds ?? []).map((id) => current.combatants[id]).find((c): c is Combatant => !!c && c.id !== actor.id && near(c)) : undefined;
      const byDist = (a: Combatant, b: Combatant) => (from?.pos && a.pos && b.pos ? distance(a.pos, from.pos) - distance(b.pos, from.pos) : 0);
      const nearest = Object.values(current.combatants)
        .filter((c) => c.side !== actor.side && !struck.has(c.id) && isTargetable(c) && c.hp > 0 && (!state.map || (!!c.pos && !!from?.pos && hexToFt(uzak166(state, c, from), state) <= 30)))
        .sort(byDist)[0];
      // Kuyruk S1 (sürüm 40, `leapAsk`): komut sırası vermediyse sıçrama hedefi büyücüye sorulur (seçim istemi; 30 ft
      // içinde, dost da olabilir; öneri en yakın düşman; "Seçme" sıçramaz).
      let next: Combatant | undefined = picked ?? nearest;
      if (!picked && m.leapAsk) {
        const cands = Object.values(current.combatants).filter((c) => c.id !== actor.id && near(c)).sort(byDist);
        const id = askChoice(rng, { actorId: actor.id, sourceId: t.id, label: `${spell.name}: sıçrama hedefi`,
          options: cands.map((c) => ({ id: c.id, label: c.name })), suggested: nearest?.id ?? null });
        next = id ? current.combatants[id] : undefined;
      }
      // 174+: sıçrama yeni bir saldırı zarı (komutta adı verilen hedef yapımda soruldu): Sanctuary türü koruma, sonra başka hedef.
      const ward = next && !cmd.targetIds?.includes(next.id) ? korumaOf(current, actor.id, next.id) : undefined;
      if (next && ward) {
        const sv = korumaKurtarma(current.combatants[actor.id] as Combatant, next, ward, rng);
        events.push(sv);
        if (!sv.success) {
          const cands = Object.values(current.combatants).filter((c) => c.id !== actor.id && near(c) && !c.effects?.some((e) => e.sanctuary)).sort(byDist);
          const id = askChoice(rng, { actorId: actor.id, sourceId: next.id, label: `${ward.name}: yeni hedef`, options: cands.map((c) => ({ id: c.id, label: c.name })),
            suggested: cands.find((c) => c.side !== actor.side)?.id ?? null });
          next = id ? current.combatants[id] : undefined;
        }
      }
      if (next) { curId = next.id; leapsLeft--; raysLeft++; }
    }
  }
  // Görev B5 (Ice Knife): isabet ya da ıska, hedefin altıgeni ve çevresi (5 ft küre) save'li hasar; slot yeniden harcanmaz.
  const caster = current.combatants[actor.id];
  const at = current.combatants[target.id]?.pos;
  if (m.burst && state.map && at && caster && caster.hp > 0) {
    // Görev K9b: yukarı slotta patlamanın zarı artar (Ice Knife cold +1d6).
    const bd = atSlot(spell, spell.level + upcast).mechanics.burst ?? m.burst;
    const burst: Spell = { ...spell, area: { shape: 'sphere', sizeFt: 5, origin: 'point', targets: 'all' }, rangeFt: Math.max(spell.rangeFt, 1000),
      mechanics: { kind: 'save', save: bd.save, damage: bd.damage, damageType: bd.damageType } };
    const r = executeAreaCast(current, caster, { type: 'cast_spell', actorId: actor.id, spellName: spell.name, targetHex: at }, burst, rng, true, `${spell.name}: patlama`);
    if (r.ok) events.push(...r.events);
  }
  return finish(state, events);
}

/** Görev WIZARD: çok hedefli save büyüsü: yuva ve konsantrasyon bir kez, sonra her hedefe tek hedefli çözüm. */
function executeSaveMany(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng): CommandResult {
  const ids = [...new Set(cmd.targetIds ?? [])];
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const level = slot.slotLevel ?? spell.level;
  const most = 1 + (level - spell.level + (actor.traits?.includes('mm-twinned') ? 1 : 0)) * (spell.mechanics.upcast?.targets ?? 0) + (schoolTwin(actor, spell) ? 1 : 0);
  if (ids.length > most) return fail(`${spell.name} ${level}. slotta en çok ${most} hedef.`);
  const events: BattleEvent[] = [...slot.events, ...concentrationEvent(state, actor, spell, slot.slotLevel)];
  let current = applyEvents(state, events);
  for (const id of ids) {
    const a = current.combatants[actor.id] as Combatant;
    const r = castSpell(current, a, { ...cmd, targetId: id, targetIds: undefined, slotLevel: level }, spell, rng, true);
    if (!r.ok) return fail(`${current.combatants[id]?.name ?? id}: ${r.error}`);
    events.push(...r.events);
    current = r.state;
  }
  return finish(state, events);
}

/**
 * Görev B1: isabetten sonra hedefte kalan etki: gecikmeli hasar (Acid Arrow; hedefin sonraki turunun sonunda), save
 * başarısızsa saldırıları dezavantajlı (Heat Metal; büyücünün sonraki turunun başına dek); verilen hasarın bir kısmı
 * kadar büyücü iyileşir (Vampiric Touch).
 */
/** Gecikmeli hasar zarı yukarı slotla: büyünün uygulanan yukarı slot zarı (aynı zar boyunda) eklenir. */
function upcastDelayed(dice: string, m: SpellMechanics, upcast: number): string {
  const extra = upcastDiceCount(m, upcast);
  const d = parseDice(dice);
  return extra > 0 ? formatDice(d.count + extra, d.sides, d.bonus) : dice;
}

function afterHitEvents(state: BattleState, actor: Combatant, targetId: string, spell: Spell, damage: number, rng: Rng, upcast = 0): BattleEvent[] {
  const m = spell.mechanics;
  const events: BattleEvent[] = [];
  const t = state.combatants[targetId];
  const a = m.afterHit;
  if (a && t && t.hp > 0) {
    let applies = true;
    if (a.save) {
      const dc = (actor.spellSaveDc ?? 10) + hedefDcEk(actor, t);
      const save = resolveSave({ extra: saveDice(t, a.save), modifier: t.saves[a.save], dc, mode: saveMode('normal', t, a.save) }, rollTag(rng, { by: t.id }));
      events.push({ type: 'save_resolved', actorId: actor.id, targetId: t.id, label: spell.name, ability: a.save, dc, mode: 'normal', reasons: [],
        d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
        damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null, targetHpAfter: t.hp, effects: [], conditionsAdded: [],
        ...(save.extra ? { bonusDice: save.extra } : {}) });
      applies = !save.success;
    }
    // Kuyruk S2 (sürüm 41, Heat Metal `metalDrop`): başarısız save'de tutan metal silahını bırakabilir (hedefe seçim
    // istemi; öneri: zırh da metal değilse bırak). Bırakırsa dezavantaj yok; giydiği metal zırh bırakılamaz.
    if (applies && m.metalDrop && heldMetal(t).length) {
      const item = heldMetal(t)[0] as string;
      const pick = askChoice(rng, { actorId: t.id, sourceId: actor.id, label: `${spell.name}: kızgın metal`,
        options: [{ id: 'drop', label: `${item} bırak` }, { id: 'keep', label: 'tut (dezavantaj)' }], suggested: wearsMetal(t) ? 'keep' : 'drop' });
      if (pick !== 'keep') { events.push(...dropEvents(state, t, item, `${spell.name}: kızgın metali bıraktı`)); applies = wearsMetal(t); }
    }
    if (applies) {
      events.push({ type: 'effect_added', targetId: t.id, effect: { id: spell.srd, name: spell.name, sourceId: actor.id, until: state.round + 1,
        ...(a.attackDis ? { attackDis: a.attackDis } : {}), ...(a.untilSourceTurn ? { untilSourceTurn: true } : {}), ...(a.grants ? { grants: a.grants } : {}),
        // Kuyruk A7 (Heat Metal): yetenek kontrollerinde de dezavantaj.
        ...(a.checkDis ? { checkDis: a.checkDis } : {}),
        // CILA: gecikmeli hasar da yukarı slotla artar (Acid Arrow: slot başına +1d4).
        ...(a.delayed ? { delayed: { ...a.delayed, dice: upcastDelayed(a.delayed.dice, m, upcast) } } : {}), ...(spell.concentration ? { concentration: spell.name } : {}),
        ...(a.revealed ? { revealed: true } : {}), ...(a.light !== undefined ? { light: a.light } : {}), ...(a.lightDim ? { lightDim: a.lightDim } : {}),
        // Kuyruk A4 (Starry Wisp): büyücünün sonraki turunun sonuna dek.
        ...(a.untilSourceTurnEnd ? { endAfterSourceTurn: state.round, until: state.round + 2 } : {}) } });
    }
  }
  const self = state.combatants[actor.id];
  if (m.drain && damage > 0 && self && self.hp > 0) {
    const hpAfter = applyHealing(self.hp, self.maxHp, Math.floor(damage * m.drain));
    events.push({ type: 'healed', actorId: actor.id, targetId: actor.id, label: spell.name, amount: hpAfter - self.hp, targetHpAfter: hpAfter });
  }
  return events;
}

/**
 * Kuyruk S1 (sürüm 40): alandaki taşınmayan nesneler. Faerie Fire (`outlineObjects`): nesne `outlined` olur (süre
 * boyunca ona saldırı avantajlı). Meteor Swarm (`ignitesObjects`): ateşli alandaki yanıcı nesnelerin altıgeni alev
 * yüzeyi olur (nesne verisinde `flammable`).
 */
function areaObjectEvents(state: BattleState, actor: Combatant, spell: Spell, events: BattleEvent[]): BattleEvent[] {
  const m = spell.mechanics;
  if ((!m.outlineObjects && !m.ignitesObjects) || !state.map?.objects?.length) return [];
  const areas = events.flatMap((e) => (e.type === 'spell_cast' && e.actorId === actor.id && e.area ? [e.area] : []));
  const inArea = (o: MapObject, fireOnly: boolean) => !o.carriedBy && areas.some((a) => (!fireOnly || a.damageType === 'fire') && a.hexes.some((h) => h.col === o.at.col && h.row === o.at.row));
  const out: BattleEvent[] = [];
  if (m.outlineObjects) {
    const rounds = m.failEffect?.rounds ?? 10;
    for (const o of state.map.objects) if (inArea(o, false)) out.push({ type: 'object_changed', objectId: o.id, label: `${spell.name}: ${OBJECTS[o.kind]?.tr ?? o.kind} parlıyor`, outlined: state.round + rounds - 1 });
  }
  if (m.ignitesObjects) {
    const burning = new Set((state.map.zones ?? []).filter((z) => z.surface === 'fire').flatMap((z) => z.hexes.map(hexKey)));
    const hexes = state.map.objects.filter((o) => inArea(o, true) && OBJECTS[o.kind]?.flammable && !burning.has(hexKey(o.at))).map((o) => o.at);
    const uniq = [...new Map(hexes.map((h) => [hexKey(h), h])).values()];
    if (uniq.length) out.push(surfaceEvent(state, 'fire', uniq, actor.id, actor.side));
  }
  return out;
}

/**
 * Kuyruk A6 (Gust of Wind, `lingerZone`): alan büyüsünün altıgenlerinde süren alan (konsantrasyon); aynı büyücünün
 * aynı büyüden önceki alanı biter (yeni yön).
 */
function lingerZoneEvents(state: BattleState, actor: Combatant, spell: Spell, events: BattleEvent[]): BattleEvent[] {
  const spec = spell.mechanics.lingerZone;
  const area = events.find((e): e is Extract<BattleEvent, { type: 'spell_cast' }> => e.type === 'spell_cast' && !!e.area?.hexes.length)?.area;
  if (!spec || !state.map || !area) return [];
  const out: BattleEvent[] = (state.map.zones ?? []).filter((z) => z.spellId === spell.id && z.casterId === actor.id)
    .map((z): BattleEvent => ({ type: 'zone_ended', zoneId: z.id, name: z.name, reason: 'expired' }));
  const caster = state.combatants[actor.id];
  out.push({ type: 'zone_created', zone: { id: newZoneId(state, spell.id, actor.id), spellId: spell.id, name: spell.name, casterId: actor.id, side: actor.side,
    dc: actor.spellSaveDc ?? 10, slotLevel: caster?.concentration?.slotLevel ?? spell.level, hexes: area.hexes, ...(spell.concentration ? { concentration: spell.name } : {}), spec,
    // Kuyruk S1: büyücüye bağlı çizgi (komut sonunda büyücüyle kayar; `anchorZones.ts`).
    ...(spec.followCaster && caster?.pos ? { center: caster.pos } : {}) } });
  return out;
}

/** Kuyruk A8: büyünün SRD bileşenlerinde somatik (S) var mı (data/srd/spells.json). */
const SOMATIC = new Map((srdSpells.spells as Array<{ id: string; components?: string }>).map((x) => [x.id, /(^|,\s*)S(,|$|\s)/.test(x.components ?? '')]));
const somaticOf = (spell: Spell): boolean => SOMATIC.get(spell.srd.replace('spells:', '')) ?? false;

/** Kuyruk A7: büyücünün bu büyüyle önceki nesne ışığı biter (Light: "ends if you cast it again"). */
function objectLightEnd(state: BattleState, actor: Combatant, spell: Spell, except?: string): BattleEvent[] {
  return (state.map?.objects ?? []).filter((o) => o.lightSpell === spell.id && o.lightBy === actor.id && o.id !== except)
    .map((o): BattleEvent => ({ type: 'object_changed', objectId: o.id, label: `${spell.name}: ışık söndü`, light: null }));
}

/**
 * Kuyruk A7: nesneye ışık (Light: 20 ft parlak; Continual Flame süresiz). Nesne başkası tarafından taşınmamalı; dokunma
 * (bitişik ya da büyücünün taşıdığı). Işık nesneyle gider (`litHexes`: taşıyanın yerinde). Light yeniden yapılınca
 * önceki ışık (nesne ya da etki) biter.
 */
function executeObjectLight(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell): CommandResult {
  const at = cmd.targetHex as Offset;
  const obj = (state.map?.objects ?? []).find((o) => (o.carriedBy ? o.carriedBy === actor.id && actor.pos && sameHexOf(actor.pos, at) : sameHexOf(o.at, at)));
  if (!obj) return fail(`${spell.name}: o altıgende (başkasının taşımadığı) bir nesne yok.`);
  if (obj.carriedBy && obj.carriedBy !== actor.id) return fail(`${spell.name}: başkasının taşıdığı nesneye yapılamaz.`);
  if (!obj.carriedBy && actor.pos && !adjacentFt(nesneUzak166(state, actor, obj), state)) return fail(`${spell.name}: nesneye dokunmalısın (bitişik).`);
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const m = spell.mechanics;
  const events: BattleEvent[] = [...slot.events, { type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: slot.slotLevel, note: obj.kind }];
  if (!m.objectLightKeep) {
    events.push(...objectLightEnd(state, actor, spell, obj.id));
    for (const c of Object.values(state.combatants)) if (c.effects?.some((e) => e.id === spell.srd && e.sourceId === actor.id)) events.push({ type: 'effect_ended', targetId: c.id, effectId: spell.srd, name: spell.name, reason: 'expired' });
  }
  events.push({ type: 'object_changed', objectId: obj.id, label: `${spell.name}: ışık`, light: { r: m.objectLight ?? 4, spell: spell.id, by: actor.id } });
  return finish(state, events);
}
const sameHexOf = (a: Offset, b: Offset) => a.col === b.col && a.row === b.row;

/** Kuyruk A6: veride olduğu gibi yazılan etki alanları ("$caster", "$side", "$dc" yer tutucuları). */
export function rawEffect(raw: Record<string, unknown>, actor: Combatant, dc: number): Partial<ActiveEffect> {
  const sub = (v: unknown): unknown => (v === '$caster' ? actor.id : v === '$side' ? actor.side : v === '$dc' ? dc
    : Array.isArray(v) ? v.map(sub) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, sub(x)])) : v);
  return sub(raw) as Partial<ActiveEffect>;
}

/** BUYU-TAM (102): menzil içinde, bütün hedeflerin yarıçap içinde kaldığı bir merkez altıgeni var mı (konumsuz hedef engel değil). */
export function healSphereFits(state: BattleState, from: Uc, rangeFt: number, radiusFt: number, targets: Combatant[]): boolean {
  const pos = targets.filter((t) => !!t.pos);
  if (!pos.length || !state.map) return true;
  const rows = state.map.tiles.length;
  const cols = state.map.tiles[0]?.length ?? 0;
  const R = Math.floor(ftToHex(rangeFt, state));
  const r = Math.floor(ftToHex(radiusFt, state));
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const c = { col, row };
    if (uzak166(state, from, c) <= R && pos.every((p) => uzak166(state, c, p) <= r)) return true;
  }
  return false;
}

/** Görev B1: çok hedefli iyileştirme (Mass Healing Word: en çok `healTargets` yaratık, her biri ayrı zar). */
function executeHealMany(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng): CommandResult {
  const m = spell.mechanics;
  const ids = [...new Set(cmd.targetIds ?? [])];
  if (ids.length === 0) return fail('Hedef seçmelisin.');
  if (ids.length > (m.healTargets ?? 1)) return fail(`${spell.name} en çok ${m.healTargets} hedef.`);
  const targets: Combatant[] = [];
  for (const id of ids) {
    const t = state.combatants[id];
    if (!t) return fail('Hedef bulunamadı.');
    if (!isTargetable(t)) return fail(`${t.name} ayakta değil.`);
    if (t.id !== actor.id) {
      const r = checkReach(state, actor, t, spellReach(spell, actor));
      if (!r.ok) return fail(`${t.name}: ${r.error}`);
    }
    targets.push(t);
  }
  // BUYU-TAM (102; SRD 5.2.1 Mass Cure Wounds "up to six creatures in a 30-foot-radius Sphere centered on a point within range"):
  // hedeflerin hepsini kapsayan, menzil içinde merkezli bir küre olmalı.
  if (m.healSphereFt && state.map && actor.pos && !healSphereFits(state, actor, spell.rangeFt, m.healSphereFt, targets)) {
    return fail(`${spell.name}: hedefler menzil içinde merkezli ${m.healSphereFt} ft yarıçaplı bir kürede olmalı.`);
  }
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const upcast = (slot.slotLevel ?? spell.level) - spell.level;
  const events: BattleEvent[] = [...slot.events, { type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: slot.slotLevel,
    note: targets.map((x) => x.name).join(', ') }];
  const expr = damageExpr(m, actor, tierOf(actor), upcast, spell.school, spell.name);
  for (const t of targets) {
    const hi: { events: BattleEvent[]; rolls?: number[]; changed?: string } = { events: [] };
    const hpAfter = applyHealing(t.hp, t.maxHp, healAmount(expr, actor, t, rng, applyEvents(state, events.filter((e) => e.type === 'feature_used' || e.type === 'trait_turn')), hi) + healBonus(actor, slot.slotLevel));
    events.push(...hi.events, { type: 'healed', actorId: actor.id, targetId: t.id, label: spell.name, amount: hpAfter - t.hp, targetHpAfter: hpAfter,
      ...(hi.rolls ? { rolls: hi.rolls } : {}), ...(hi.changed ? { changed: hi.changed } : {}) });
  }
  // Blessed Healer: başkası iyileştiyse büyücü (kendisi hedefse onun iyileşmesinden sonra).
  const self = applyEvents(state, events).combatants[actor.id] as Combatant;
  events.push(...healSelfAfter(self, slot.slotLevel, buyucu93On(state)
    ? events.some((e) => e.type === 'healed' && e.targetId !== actor.id && e.amount > 0) : targets.some((t) => t.id !== actor.id), spell.name));
  return finish(state, events);
}

/**
 * Görev B1: True Strike: elindeki silahla bir saldırı; saldırı ve hasarda büyü yeteneği, hasar Radiant olabilir;
 * 5., 11., 17. seviyede isabette ek Radiant zarı (tek seferlik etki olarak, saldırıdan sonra biter).
 */
function executeTrueStrike(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng): CommandResult {
  const target = cmd.targetId ? state.combatants[cmd.targetId] : undefined;
  if (!target) return fail('Hedef seçmelisin.');
  const weapons = actor.weaponOptions.filter((o) => !o.spell && !o.offhand && o.weaponId);
  const base = weapons.find((o) => o.label === cmd.choice) ?? weapons[0];
  if (!base) return fail(`${spell.name} için elde bir silah olmalı.`);
  // Görev SORCERER: büyü yeteneği STR/DEX'in yerine geçer; silahın büyülü bonusu saldırı ve hasarda kalır (SRD 5.2.1).
  const enchant = base.enchant ?? 0;
  const mod = actor.spellMod + enchant;
  const die = /^\d+d\d+/.exec(base.weaponDamage ?? base.damage)?.[0];
  const option: AttackOption = { ...base, label: `${base.label} (${spell.name})`, attackBonus: actor.spellAttack !== null ? actor.spellAttack + enchant : base.attackBonus,
    abilityMod: actor.spellMod, damage: die ? `${die}${mod === 0 ? '' : mod > 0 ? `+${mod}` : mod}` : base.damage, altDamageType: 'radiant' };
  // 5+ seviye ek Radiant zarı yalnızca bu saldırının isabetinde (hasar Radiant ya da silahın türü olsa da).
  const extra = spell.mechanics.weaponStrike?.extra[tierOf(actor) - 1] ?? '';
  if (extra) option.hitExtra = { label: spell.name, expr: extra, type: 'radiant' };
  const pre: BattleEvent[] = [{ type: 'spell_cast', actorId: actor.id, targetId: target.id, label: spell.name, slotLevel: null, note: base.label }];
  const mid = applyEvents(state, pre);
  const r = weaponAttackEvents(mid, mid.combatants[actor.id] as Combatant, mid.combatants[target.id] as Combatant, option, rng);
  if (!r.ok) return r;
  return finish(state, [...pre, ...r.events]);
}

/**
 * Görev B1: süreli tekrar (`spell_followup`): konsantrasyon sürerken sonraki turlarda büyünün etkisi slotsuz yeniden
 * (Heat Metal aynı hedefe bonus eylemle, Vampiric Touch ve Call Lightning eylemle, Gust of Wind bonus eylemle yeni yöne).
 */
/**
 * Görev B4 (Flame Blade): yapmak saldırı içermez: slot, konsantrasyon ve büyücüde ışık (`selfLight`). Saldırı
 * `spell_followup` ile (`repeat`), aynı turda da.
 */
/** Büyücüdeki ışık (`selfLight`; Kuyruk K67b, sürüm 51: ek loş `selfLightDim`, veri sürüm bloğundan). */
export const selfLightOf = (m: SpellMechanics): { light?: number; lightDim?: number } =>
  ({ ...(m.selfLight !== undefined ? { light: m.selfLight } : {}), ...(m.selfLightDim ? { lightDim: m.selfLightDim } : {}) });

function executeCastOnly(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell): CommandResult {
  // Kuyruk A7 (Flame Blade, `freeHand`): boş el gerekir (yan el silahı ya da kalkan taşıyan yapamaz).
  if (spell.mechanics.freeHand && (actor.offHandOption || actor.shieldHeld)) return fail(`${spell.name} için boş bir el gerekir (yan el silahı ya da kalkan var).`);
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const m = spell.mechanics;
  const events: BattleEvent[] = [...slot.events, ...concentrationEvent(state, actor, spell, slot.slotLevel),
    { type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: slot.slotLevel, note: 'hazır: saldırı "Büyüyü sürdür" ile' }];
  if (m.held) {
    // Kuyruk A6 (Produce Flame): elde alev (konsantrasyonsuz, ışık); yeniden yapınca eskisi biter.
    const old = actor.effects?.find((e) => e.id === spell.srd);
    if (old) events.unshift({ type: 'effect_ended', targetId: actor.id, effectId: old.id, name: old.name, reason: 'expired' });
    events.push({ type: 'effect_added', targetId: actor.id, effect: { id: spell.srd, name: spell.name, sourceId: actor.id, until: state.round + m.held - 1,
      held: { spell: spell.name, slotLevel: slot.slotLevel }, ...selfLightOf(m) } });
  } else if (m.selfLight !== undefined || spell.concentration) {
    events.push({ type: 'effect_added', targetId: actor.id, effect: { id: spell.srd, name: spell.name, sourceId: actor.id,
      ...(spell.concentration ? { concentration: spell.name } : {}), ...selfLightOf(m) } });
  }
  return finish(state, events);
}

/**
 * Görev B5: Dispel Magic (yaratıktaki süren büyü etkileri biter; slotun üstündeki seviyede büyü yeteneğiyle kontrol,
 * DC 10 + seviye) ve Remove Curse (`curseOnly`: yalnızca Bestow Curse).
 */
const CURSES = ['spells:bestow-curse'];
function executeDispel(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng): CommandResult {
  // Görev WIZARD: altıgen hedef: o altıgendeki büyü alanları (Remove Curse yalnızca lanet).
  if (!cmd.targetId && cmd.targetHex && !spell.mechanics.curseOnly) return executeDispelZone(state, actor, cmd, spell, rng);
  if (!cmd.targetId) return fail('Hedef seçmelisin.');
  const target = state.combatants[cmd.targetId];
  if (!target) return fail('Hedef bulunamadı.');
  if (target.id !== actor.id) {
    const r = checkReach(state, actor, target, spellReach(spell, actor));
    if (!r.ok) return r;
  }
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const level = slot.slotLevel ?? spell.level;
  // Kuyruk A6 (sürüm 35, `curseAll`): bütün lanetler: lanet büyüleri (veride `curse`), lanetli etkiler (Mummy Rot) ve
  // hedefteki Hex (Hex'in koyanı konsantrasyonu biter).
  const curseAll = !!spell.mechanics.curseAll;
  const curseIds = curseAll ? new Set([...CURSES, ...spells.filter((x) => x.mechanics.curse).map((x) => x.srd), ...spells.filter((x) => x.mechanics.curse).map((x) => `${x.srd}:check`)]) : new Set(CURSES);
  const effects = (target.effects ?? []).filter((e) => (spell.mechanics.curseOnly ? curseIds.has(e.id) || (curseAll && !!e.curse) : e.id.startsWith('spells:')));
  const hexers = curseAll ? Object.values(state.combatants).filter((c) => c.concentration?.targetId === target.id && buyuAdiyla(c.concentration?.spell)?.mechanics.curse) : [];
  const events: BattleEvent[] = [...slot.events,
    { type: 'spell_cast', actorId: actor.id, targetId: target.id, label: spell.name, slotLevel: slot.slotLevel, note: effects.length ? effects.map((e) => e.name).join(', ') : 'kaldırılacak büyü yok' }];
  for (const h of hexers) events.push({ type: 'concentration_ended', actorId: h.id, label: `${h.concentration?.spell ?? ''} (${spell.name})` });
  for (const e of effects) {
    const lv = spells.find((x) => x.srd === e.id)?.level ?? 0;
    if (lv > level) {
      const roll = rollD20('normal', rollTag(rng, { kind: 'check', by: actor.id, bonus: actor.spellMod }));
      const ok = roll.kept + actor.spellMod >= 10 + lv;
      events.push({ type: 'spell_cast', actorId: actor.id, targetId: target.id, label: `${spell.name}: ${e.name}`, slotLevel: null,
        note: `kontrol ${roll.kept} + ${actor.spellMod} = ${roll.kept + actor.spellMod} / DC ${10 + lv}: ${ok ? 'kalktı' : 'kalmadı'}` });
      if (!ok) continue;
    }
    events.push({ type: 'effect_ended', targetId: target.id, effectId: e.id, name: e.name, reason: 'dispelled' });
  }
  if (!spell.mechanics.curseOnly) {
    // Görev WIZARD: büyüyle çağrılmış yaratık (Find Familiar, Summon Dragon…) kaybolur; silahtaki büyü güçlendirmesi kalkar.
    const ok = (lv: number, label: string) => {
      if (lv <= level) return true;
      const roll = rollD20('normal', rollTag(rng, { kind: 'check', by: actor.id, bonus: actor.spellMod }));
      const pass = roll.kept + actor.spellMod >= 10 + lv;
      events.push({ type: 'spell_cast', actorId: actor.id, targetId: target.id, label: `${spell.name}: ${label}`, slotLevel: null,
        note: `kontrol ${roll.kept} + ${actor.spellMod} = ${roll.kept + actor.spellMod} / DC ${10 + lv}: ${pass ? 'kalktı' : 'kalmadı'}` });
      return pass;
    };
    if (target.summon && !target.summon.gone && ok(target.summon.level, target.name)) {
      events.push({ type: 'summon_vanished', actorId: target.id, ownerId: target.summon.by, reason: 'dispelled' });
    }
    for (const b of target.buffs ?? []) {
      const lv = buyuAdiyla(b.source)?.level;
      if (lv !== undefined && b.until >= state.round && ok(lv, b.source)) events.push({ type: 'buff_removed', targetId: target.id, source: b.source });
    }
  }
  return finish(state, events);
}

/** Görev WIZARD: Dispel Magic altıgene: o altıgeni kaplayan büyü alanları biter (slotun üstündekinde yetenek kontrolü). */
function executeDispelZone(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng): CommandResult {
  const at = cmd.targetHex as NonNullable<CastCommand['targetHex']>;
  if (actor.pos && hexToFt(uzak166(state, actor, at), state) > spell.rangeFt) return fail(`${spell.name} menzili ${spell.rangeFt} ft.`);
  // Kuyruk Y1 (sürüm 55): Dispel Magic ile kaldırılamayan alanlar (Wall of Force, Forcecage: SRD "can't be dispelled").
  const immune = (z: SpellZone) => { const sp = buyuKimlikle(z.spellId); return !!sp && !!mechanicsAt(state, sp).dispelImmune; };
  const zones = (state.map?.zones ?? []).filter((z) => !z.cage && !immune(z) && zoneHexes(state, z).some((h) => h.col === at.col && h.row === at.row));
  // Kuyruk A7 (sürüm 36): altıgendeki nesnede süren büyü (Light, Continual Flame ışığı) da kalkar.
  const lit = ruleVersion(state) >= 36 ? (state.map?.objects ?? []).filter((o) => !o.carriedBy && o.lightSpell && o.at.col === at.col && o.at.row === at.row) : [];
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const level = slot.slotLevel ?? spell.level;
  const events: BattleEvent[] = [...slot.events,
    { type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: slot.slotLevel, note: zones.length ? zones.map((z) => z.name).join(', ') : 'kaldırılacak büyü alanı yok' }];
  for (const o of lit) {
    const lv = buyuKimlikle(o.lightSpell)?.level ?? 0;
    if (lv > level) {
      const roll = rollD20('normal', rollTag(rng, { kind: 'check', by: actor.id, bonus: actor.spellMod }));
      const pass = roll.kept + actor.spellMod >= 10 + lv;
      events.push({ type: 'spell_cast', actorId: actor.id, targetId: null, label: `${spell.name}: ${o.kind}`, slotLevel: null, note: `kontrol ${roll.kept + actor.spellMod} / DC ${10 + lv}: ${pass ? 'kalktı' : 'kalmadı'}` });
      if (!pass) continue;
    }
    events.push({ type: 'object_changed', objectId: o.id, label: `${spell.name}: ışık kalktı`, light: null });
  }
  for (const z of zones) {
    if (z.slotLevel > level) {
      const roll = rollD20('normal', rollTag(rng, { kind: 'check', by: actor.id, bonus: actor.spellMod }));
      const pass = roll.kept + actor.spellMod >= 10 + z.slotLevel;
      events.push({ type: 'spell_cast', actorId: actor.id, targetId: null, label: `${spell.name}: ${z.name}`, slotLevel: null,
        note: `kontrol ${roll.kept} + ${actor.spellMod} = ${roll.kept + actor.spellMod} / DC ${10 + z.slotLevel}: ${pass ? 'kalktı' : 'kalmadı'}` });
      if (!pass) continue;
    }
    events.push({ type: 'zone_ended', zoneId: z.id, name: z.name, reason: 'dispelled' });
  }
  return finish(state, events);
}

/**
 * Kuyruk K70 (sürüm 54): Disintegrate "a creation of magical force, such as the wall created by Wall of Force" hedefler;
 * Wall of Force: "A Disintegrate spell destroys the wall instantly" (SRD 5.2.1 s. 124, 172). Hedef altıgeni duvarın
 * (panel yolu, düz/yay, kubbe/küre) herhangi bir altıgeni; menzil ve görüş (duvar saydam). Bütün duvar kalkar (alan biter),
 * sahibinin o büyüdeki konsantrasyonu düşer. Forcecage SRD metninde açıkça anılmaz: listede yok (⚠, DECISIONS.md K70).
 */
export function destroyForceProblem(state: BattleState, actor: Combatant, spell: Spell, at: Offset, kinds: readonly string[]): string | null {
  if (actor.pos && hexToFt(uzak166(state, actor, at), state) > spell.rangeFt) return `${spell.name} menzili ${spell.rangeFt} ft.`;
  if (actor.pos && sightBlockedBetween(state, actor.pos, at, { from: actor })) return `${spell.name}: hedef altıgen görünmüyor.`;
  const z = forceZonesAt(state, at, kinds);
  return z.length ? null : `${spell.name}: bu altıgende yok edilecek kuvvet duvarı yok.`;
}
const forceZonesAt = (state: BattleState, at: Offset, kinds: readonly string[]) =>
  (state.map?.zones ?? []).filter((z) => kinds.includes(z.spellId) && !z.cage && zoneHexes(state, z).some((h) => h.col === at.col && h.row === at.row));

function executeDestroyForce(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, kinds: readonly string[]): CommandResult {
  const at = cmd.targetHex as Offset;
  const problem = destroyForceProblem(state, actor, spell, at, kinds);
  if (problem) return fail(problem);
  const zones = forceZonesAt(state, at, kinds);
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const events: BattleEvent[] = [...slot.events,
    { type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: slot.slotLevel, note: `${zones.map((z) => z.name).join(', ')} yok edildi` }];
  for (const z of zones) {
    events.push({ type: 'zone_ended', zoneId: z.id, name: z.name, reason: 'destroyed' });
    const owner = state.combatants[z.casterId];
    if (z.concentration && owner?.concentration?.spell === z.concentration) events.push({ type: 'concentration_ended', actorId: owner.id, label: `${z.concentration} (${spell.name})` });
  }
  return finish(state, events);
}

/**
 * Kuyruk Y1 (sürüm 55): Resilient Sphere (SRD 5.2.1): "A Disintegrate spell targeting the globe destroys it without harming
 * anything inside." Kürenin etkisi (`sealed`) biter, kürenin sahibinin o büyüdeki konsantrasyonu düşer; hasar ve save yok.
 */
function executeDestroySphere(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, target: Combatant): CommandResult {
  const r = checkReach(state, actor, target, spellReach(spell, actor));
  if (!r.ok) return r;
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const spheres = (target.effects ?? []).filter((e) => e.sealed);
  const events: BattleEvent[] = [...slot.events,
    { type: 'spell_cast', actorId: actor.id, targetId: target.id, label: spell.name, slotLevel: slot.slotLevel, note: `${spheres.map((e) => e.name).join(', ')} yok edildi (içindekine zarar yok)` }];
  for (const e of spheres) {
    events.push({ type: 'effect_ended', targetId: target.id, effectId: e.id, name: e.name, reason: 'destroyed' });
    const owner = state.combatants[e.sourceId];
    const conc = e.concentration ?? e.name;
    if (owner?.concentration?.spell === conc) events.push({ type: 'concentration_ended', actorId: owner.id, label: `${conc} (${spell.name})` });
  }
  return finish(state, events);
}

/** Kuyruk 19: alanı taşıma (Faithful Hound: Magic eylemiyle 30 ft). */
export function executeZoneShift(state: BattleState, actor: Combatant, to: { col: number; row: number }, points?: Offset[]): CommandResult {
  const m = movableZoneOf(state, actor);
  if (!m) return fail('Taşınacak alan yok.');
  // Kuyruk K67b (sürüm 51, Dancing Lights): ışıklar ayrı ayrı (`points`) ya da birlikte ötelenir; denetim `danceLights.ts`.
  if (danceMax(state, m.spell)) {
    const next = danceMoveHexes(state, actor, m.spell, m.zone, to, points);
    if (typeof next === 'string') return fail(next);
    return finish(state, [{ type: 'spell_cast', actorId: actor.id, targetId: null, label: `${m.spell.name} (taşındı)`, slotLevel: null, note: `${next.length} ışık` },
      { type: 'zone_moved', zoneId: m.zone.id, hexes: next, center: next[0] }]);
  }
  const ft = m.spell.mechanics.repeat?.moveZoneFt || hexToFt(speedHexes(actor, state), state) * 2;
  // Kuyruk A7 (Dancing Lights): ışık büyünün menzili dışına taşınamaz (çıkarsa söner).
  if (ruleVersion(state) >= 36 && m.spell.rangeFt > 5 && actor.pos && hexToFt(uzak166(state, actor, to), state) > m.spell.rangeFt) return fail(`${m.spell.name} menzili ${m.spell.rangeFt} ft.`);
  const evs = shiftZoneEvents(state, m.zone, to, ft);
  return typeof evs === 'string' ? fail(evs) : finish(state, [{ type: 'spell_cast', actorId: actor.id, targetId: null, label: `${m.spell.name} (taşındı)`, slotLevel: null, note: '' }, ...evs]);
}

export function executeRepeat(state: BattleState, actor: Combatant, targetId: string, rng: Rng, choice?: string, targetHex?: Offset): CommandResult {
  // Kuyruk A6: elde tutulan büyü (Produce Flame) de sürdürülür; tekrar alanları sürüme göre (`a4`/`a6`).
  const conc = heldFollow(state, actor) ?? actor.concentration;
  const spell = buyuAdiyla(conc?.spell);
  const r = spell ? mechanicsAt(state, spell).repeat : undefined;
  if (!conc || !spell || !r) return fail('Tekrarlanacak bir konsantrasyon büyüsü yok.');
  if (r.moveZoneFt !== undefined) return fail(`${spell.name}: taşımak için bir altıgen seç.`);
  // Kuyruk 19: Compulsion: bonus eylemle yön (seçilen yaratığa doğru en yakın eksen); büyülenen her hedefe yazılır.
  if (r.direction) {
    if (!globalRule(state, 'spellsK19')) return fail(`${spell.name}: yön seçimi bu kural sürümünde yok.`);
    const to = state.combatants[targetId]?.pos;
    if (!to || !actor.pos || (to.col === actor.pos.col && to.row === actor.pos.row)) return fail('Yön için başka bir yaratık seç.');
    const a = offsetToAxial(actor.pos); const b = offsetToAxial(to);
    const v = { q: b.q - a.q, r: b.r - a.r };
    const dot = (d: { q: number; r: number }) => d.q * v.q + d.r * v.r + (-d.q - d.r) * (-v.q - v.r);
    const dir = AXIAL_DIRECTIONS.reduce((best, d, i) => (dot(d) > dot(AXIAL_DIRECTIONS[best] as { q: number; r: number }) ? i : best), 0);
    const evs: BattleEvent[] = Object.values(state.combatants).flatMap((c) => (c.effects ?? [])
      .filter((e) => e.id === spell.srd && e.sourceId === actor.id && e.compel)
      .map((e): BattleEvent => ({ type: 'effect_added', targetId: c.id, effect: { ...e, compel: { dir } } })));
    if (!evs.length) return fail(`${spell.name}: büyülenmiş hedef yok.`);
    return finish(state, evs);
  }
  // Kuyruk S2 (sürüm 41, Flame Blade): bırakılan bıçak bonus eylemle yeniden çağrılır.
  if (mechanicsAt(state, spell).bladeRecall) { const back = recallBlade(state, actor, spell); if (back) return back; }
  if (conc.turn === turnKey(state) && !mechanicsAt(state, spell).castOnly) return fail(`${spell.name} sonraki turlarda tekrarlanır.`);
  if (r.target === 'same' && targetId !== conc.targetId) {
    return fail(`${spell.name} yalnızca ilk hedefe (${state.combatants[conc.targetId ?? '']?.name ?? '?'}) tekrarlanır.`);
  }
  // Kuyruk A6 (Call Lightning, `repeat.point`): tekrar bulutun altındaki bir noktaya (altıgen).
  if (targetHex && ((r.point && spell.area) || mechanicsAt(state, spell).held)) {
    return castSpell(state, actor, { type: 'cast_spell', actorId: actor.id, spellName: spell.name, targetHex, slotLevel: conc.slotLevel }, spell, rng, true);
  }
  // Kuyruk S1 (sürüm 40, Alter Self `swapChoice`): sonraki turlarda Magic eylemiyle başka seçenek (seçim istemi; öneri
  // sıradaki seçenek). Etkinin süresi ve konsantrasyonu aynı; yalnızca seçeneğin alanları değişir.
  if (mechanicsAt(state, spell).swapChoice) return swapChoiceEvents(state, actor, spell, rng, choice);
  if (targetId === actor.id) return fail('Kendini hedefleyemezsin.');
  // A1 (Eyebite): bu büyüye karşı save'i başaranı yeniden hedefleyemez; seçilen etki ilk büyüdeki (ya da verilen) seçim.
  const tgt = state.combatants[targetId];
  if (r.noRetarget && tgt?.effects?.some((e) => e.resisted === spell.srd && e.sourceId === actor.id)) return fail(`${spell.name}: ${tgt.name} bu büyüye karşı save'i başardı, yeniden hedeflenemez.`);
  const cc = spell.mechanics.conditionChoices;
  const picked = choice && cc?.includes(choice) ? choice : cc ? conc.conditions?.find((x) => cc.includes(x.condition))?.condition : undefined;
  return castSpell(state, actor, { type: 'cast_spell', actorId: actor.id, spellName: spell.name, targetId, slotLevel: conc.slotLevel, ...(picked ? { choice: picked } : {}) }, spell, rng, true);
}

/**
 * Kuyruk S1: Plane Shift: büyücü ve en çok `max` istekli dost (büyücüye ya da seçilen başka birine bitişik: el ele zincir)
 * haritadan ayrılır (`retreated`). Taraf boşalırsa savaş biter (`battle_finished.retreat`).
 */
function executeRetreat(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell): CommandResult {
  const spec = spell.mechanics.retreat as NonNullable<SpellMechanics['retreat']>;
  const side = (c: Combatant) => c.allegiance?.side ?? c.side;
  const ids = [...new Set([actor.id, ...(cmd.targetIds ?? (cmd.targetId ? [cmd.targetId] : []))])];
  if (ids.length - 1 > spec.max) return fail(`${spell.name}: en çok ${spec.max} dost.`);
  for (const id of ids) {
    const c = state.combatants[id];
    if (!c || c.hp <= 0 || c.offFloor) return fail('Hedef ayakta değil.');
    if (side(c) !== side(actor)) return fail(`${spell.name} yalnızca istekli dostları götürür.`);
  }
  if (state.map) {
    const linked = new Set([actor.id]);
    for (let grew = true; grew;) {
      grew = false;
      for (const id of ids) {
        if (linked.has(id)) continue;
        const c = state.combatants[id] as Combatant;
        if ([...linked].some((l) => gap(state, c, state.combatants[l] as Combatant) <= Math.max(1, Math.floor(ftToHex(spec.linkFt, state))))) { linked.add(id); grew = true; }
      }
    }
    const loose = ids.find((id) => !linked.has(id));
    if (loose) return fail(`${state.combatants[loose]?.name ?? loose} el ele değil (büyücüye ya da zincire ${spec.linkFt} ft).`);
  }
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  return finish(state, [...slot.events,
    { type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: slot.slotLevel, note: ids.map((id) => state.combatants[id]?.name ?? id).join(', ') },
    { type: 'retreated', actorId: actor.id, ids, label: spell.name }]);
}

/** Kuyruk S1: Alter Self seçenek değiştirme (`spell_followup`, Magic eylemi). */
function swapChoiceEvents(state: BattleState, actor: Combatant, spell: Spell, rng: Rng, choice?: string): CommandResult {
  const base = mechanicsAt(state, spell).effect;
  const cur = actor.effects?.find((e) => e.id === spell.srd && e.sourceId === actor.id);
  if (!base?.variants || !cur) return fail(`${spell.name} üstünde değil.`);
  const keys = (base.choices ?? Object.keys(base.variants)).filter((k) => base.variants?.[k]);
  const now = keys.find((k) => cur.name === `${spell.name} (${k})`);
  const others = keys.filter((k) => k !== now);
  const pick = choice && others.includes(choice) ? choice
    : askChoice(rng, { actorId: actor.id, label: `${spell.name}: yeni seçenek`, options: others.map((k) => ({ id: k, label: k })),
      suggested: others[(Math.max(0, keys.indexOf(now ?? '')) % Math.max(1, others.length))] ?? null });
  if (!pick || !others.includes(pick)) return fail(`${spell.name}: seçenek seçilmedi.`);
  const v = base.variants[pick] ?? {};
  const wo = v.weaponOverride;
  const { weaponOverride: _w, swim: _s, ...rest } = cur;
  const effect: ActiveEffect = { ...rest, name: `${spell.name} (${pick})`, ...(v.icon ? { icon: v.icon } : {}), ...(v.swim ? { swim: true } : {}),
    ...(wo ? { weaponOverride: { weapons: wo.weapons, die: wo.dice[Math.min(wo.dice.length, tierOf(actor)) - 1] as string, ...(wo.force ? { force: true } : {}), ...(wo.type ? { type: wo.type } : {}),
      attack: actor.spellAttack ?? 0, mod: actor.spellMod } } : {}) };
  return finish(state, [{ type: 'spell_cast', actorId: actor.id, targetId: actor.id, label: `${spell.name} (seçenek: ${pick})`, slotLevel: null, note: '' },
    { type: 'effect_added', targetId: actor.id, effect }]);
}

/**
 * Görev B3: Calm Emotions. Alandaki Humanoid'ler (türsüz parti üyesi Humanoid): büyücünün dostları (isteyerek) Charmed ve
 * Frightened'a bağışık olur ve bu durumları kalkar; düşmanlar CHA save, başarısızsa kayıtsızlaşır (her turunu kaybeder,
 * hasar alınca biter). Konsantrasyon.
 */
function executeCalm(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng): CommandResult {
  if (!spell.area) return fail(`${spell.name}: alan tanımı yok.`);
  const named = cmd.targetId ? state.combatants[cmd.targetId] : undefined;
  const pick = pickArea(state, actor, spell.area, spell.rangeFt, cmd.targetHex ?? named?.pos ?? null, 'büyü');
  if ('ok' in pick) return pick;
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const events: BattleEvent[] = [...slot.events, ...concentrationEvent(state, actor, spell, slot.slotLevel),
    { type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: slot.slotLevel, note: pick.reached.map((x) => x.c.name).join(', ') }];
  let current = applyEvents(state, events);
  const ability = spell.mechanics.save ?? 'cha';
  for (const { c } of pick.reached) {
    const t = current.combatants[c.id] as Combatant;
    const dc = (actor.spellSaveDc ?? 10) + hedefDcEk(actor, t);
    if ((t.creatureType ?? 'humanoid') !== 'humanoid' || t.hp <= 0) continue;
    const evs: BattleEvent[] = [];
    // Kuyruk A6 (sürüm 35, `calmSaveAll`): dostlar da CHA save yapar (SRD'de isteyerek başarısız olma yok); başarısızsa
    // bağışıklık. Düşmana kayıtsızlık (`calmIndifferent`): büyücünün tarafına saldırmaz; kendisi ya da yanındaki dostu
    // hasar alınca biter.
    let allyFails = true;
    if (t.side === actor.side && spell.mechanics.calmSaveAll) {
      const save = resolveSave({ extra: saveDice(t, ability), modifier: t.saves[ability], dc, mode: saveMode('normal', t, ability) }, rollTag(rng, { by: t.id }));
      evs.push({ type: 'save_resolved', actorId: actor.id, targetId: t.id, label: spell.name, ability, dc, mode: 'normal', reasons: [],
        d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
        damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null, targetHpAfter: t.hp, effects: [], conditionsAdded: [],
        ...(save.extra ? { bonusDice: save.extra } : {}) });
      allyFails = !save.success;
    }
    if (t.side === actor.side && !allyFails) { events.push(...evs); current = applyEvents(current, evs); continue; }
    if (t.side === actor.side) {
      // Kuyruk S1 (sürüm 40, `calmSuppress`): var olan Charmed/Frightened kalkmaz, bastırılır: büyü bitince geri gelir
      // (süreli olanın sayacı bu sırada da işler; etkiden gelen o etki sürüyorsa).
      const sup = spell.mechanics.calmSuppress ? ['Charmed', 'Frightened'].filter((cond) => t.conditions.includes(cond)).map((cond) => ({ condition: cond,
        ...(((tm) => (tm ? { timer: tm, round: state.round } : {}))((t.conditionTimers ?? []).find((x) => x.condition === cond))),
        ...((): { by?: string } => { const e = t.effects?.find((x) => x.grants?.includes(cond) || (cond === 'Charmed' && x.charm)); return e ? { by: e.id } : {}; })() })) : [];
      for (const cond of ['Charmed', 'Frightened']) if (t.conditions.includes(cond)) evs.push({ type: 'condition_changed', targetId: t.id, condition: cond, present: false, reason: spell.name });
      evs.push({ type: 'effect_added', targetId: t.id, effect: { id: spell.srd, name: spell.name, sourceId: actor.id, until: state.round + 9, concentration: spell.name, immune: ['Charmed', 'Frightened'], ...(sup.length ? { suppressed: sup } : {}) } });
    } else {
      const save = resolveSave({ extra: saveDice(t, ability), modifier: t.saves[ability], dc, mode: saveMode('normal', t, ability) }, rollTag(rng, { by: t.id }));
      evs.push({ type: 'save_resolved', actorId: actor.id, targetId: t.id, label: spell.name, ability, dc, mode: 'normal', reasons: [],
        d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
        damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null, targetHpAfter: t.hp, effects: [], conditionsAdded: [],
        ...(save.extra ? { bonusDice: save.extra } : {}) });
      if (!save.success) evs.push({ type: 'effect_added', targetId: t.id, effect: spell.mechanics.calmIndifferent
        ? { id: spell.srd, name: spell.name, sourceId: actor.id, until: state.round + 9, concentration: spell.name, indifferentTo: actor.side, icon: '😶' }
        : { id: spell.srd, name: spell.name, sourceId: actor.id, until: state.round + 9, concentration: spell.name, command: 'halt', commandPersist: true, breakOnDamage: true } });
    }
    events.push(...evs);
    current = applyEvents(current, evs);
  }
  return finish(state, events);
}

/**
 * Smite büyüsü (Görev P-Paladin): bonus eylem, bu tur yakın dövüş silahıyla vurulan hedefe isabetin ek hasarı
 * (kritikse zarlar iki kat). Konsantrasyonlu olanlar (Shining Smite) hedefte koruma etkisi bırakır.
 */
function executeSmite(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng): CommandResult {
  const targetId = cmd.targetId ?? actor.economy.meleeHit?.targetId;
  const why = smiteProblem(actor, targetId);
  if (why) return fail(why);
  const target = targetId ? state.combatants[targetId] : undefined;
  if (!target || !isTargetable(target) || target.hp <= 0) return fail('Hedef ayakta değil.');
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const slotLevel = slot.slotLevel ?? spell.level;
  const events: BattleEvent[] = [...slot.events, ...concentrationEvent(state, actor, spell, slotLevel, { targetId: target.id })];
  events.push({ type: 'spell_cast', actorId: actor.id, targetId: target.id, label: spell.name, slotLevel: slot.slotLevel, note: spell.text });
  events.push(...smiteEvents(applyEvents(state, events), actor, target, spell.name, slotLevel, rng));
  // Süregelen hasar (Searing Smite; Görev R2): hedefin her tur başında zar, ardından save; başarıda biter.
  const o = spell.mechanics.ongoing;
  const hit = applyEvents(state, events).combatants[target.id];
  // Görev B1: isabette save (Ensnaring Strike: STR, Large ve üstü avantajlı); başarıda süregelen etki yok.
  const ss = spell.mechanics.smiteSave;
  let caught = true;
  if (ss && hit && hit.hp > 0) {
    // Mekanik matris B07 (sürüm 83+): SRD 5.2.1 "A Large or larger creature has Advantage on this save." Boyut kodu
    // L/H/G; eski karşılaştırma ('Large'…) hiç eşleşmiyordu (82 ve altı aynen: avantaj yok).
    const bigSizes: string[] = matrisOn(state) ? ['L', 'H', 'G'] : ['Large', 'Huge', 'Gargantuan'];
    const big = ss.largeAdvantage && bigSizes.includes(hit.size) ? 'advantage' : 'normal';
    const autoFail = (ss.ability === 'str' || ss.ability === 'dex') && autoFailsStrDexSave(hit.conditions);
    const dc = (actor.spellSaveDc ?? 10) + hedefDcEk(actor, hit);
    const save = resolveSave({ extra: saveDice(hit, ss.ability), modifier: hit.saves[ss.ability], dc, mode: saveMode(big, hit, ss.ability), autoFail }, rollTag(rng, { by: hit.id }));
    events.push({ type: 'save_resolved', actorId: actor.id, targetId: hit.id, label: spell.name, ability: ss.ability, dc, mode: big, reasons: big === 'advantage' ? [hit.size] : [],
      d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
      damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null, targetHpAfter: hit.hp, effects: [], conditionsAdded: save.success ? [] : ss.grants.filter((g) => !hit.conditions.includes(g)),
      ...(save.extra ? { bonusDice: save.extra } : {}) });
    caught = !save.success;
  }
  if (o && hit && hit.hp > 0 && caught) {
    const count = parseDice(o.dice).count + Math.max(0, slotLevel - spell.level);
    events.push({ type: 'effect_added', targetId: target.id, effect: {
      id: spell.srd, name: spell.name, sourceId: actor.id, until: state.round + o.rounds - 1,
      ongoing: { dice: formatDice(count, parseDice(o.dice).sides, parseDice(o.dice).bonus), type: o.type, save: o.save, dc: actor.spellSaveDc ?? 10, ...(o.escape ? { noSave: true } : {}) },
      ...(spell.concentration ? { concentration: spell.name } : {}), ...(ss ? { grants: ss.grants } : {}),
      // Kuyruk A6 (Ensnaring Strike, `escape`): hedef ya da erişimindeki bir yaratık eylemle STR (Athletics) kontrolü.
      ...(o.escape ? { escapeCheck: { dc: actor.spellSaveDc ?? 10, allyHelp: true } } : {}),
    } });
  }
  // Mekanik matris B18 (sürüm 83, `m83` `smiteReveal`): Shining Smite "Until the spell ends, the target sheds Bright Light …,
  // attack rolls against it have Advantage, and it can't benefit from the Invisible condition." Görünmezlik yararı
  // konsantrasyon süresince kalkar (Faerie Fire'daki `revealed`; ışık ve avantaj koruma kaydında, `wardsOn`).
  if (spell.mechanics.smiteReveal && hit && hit.hp > 0) {
    events.push({ type: 'effect_added', targetId: target.id, effect: { id: `${spell.srd}:revealed`, name: spell.name, sourceId: actor.id,
      until: state.round + 9, ...(spell.concentration ? { concentration: spell.name } : {}), revealed: true } });
  }
  // Kuyruk 19 (11–20): Smite of Protection (Devotion 15): Divine Smite'tan sonra Paladin ve aurasındaki dostlar sonraki
  // turunun başına dek yarım siperli.
  if (spell.id === 'divine-smite' && actor.traits?.includes('smite-of-protection') && globalRule(state, 'featuresK19')) {
    const radius = featureLevel(actor, 'paladin:aura-of-protection') >= 18 ? 6 : 2;
    // Görev B94 (sürüm 94+, s. 57 "while in your Aura of Protection"): siper aurada kaldıkça (sonradan giren de alır,
    // çıkan kaybeder); Paladin'de tek etki `coverAura`, `cover.ts` `grantedHalfCover` okur.
    if (b94On(state)) {
      events.push({ type: 'effect_added', targetId: actor.id, effect: { id: 'smite-of-protection', name: 'Smite of Protection', sourceId: actor.id, untilSourceTurn: true, coverAura: radius, icon: '🛡' } });
      return finish(state, events);
    }
    for (const c of Object.values(state.combatants)) {
      if (c.side !== actor.side || c.hp <= 0 || (c.id !== actor.id && (!c.pos || !actor.pos || uzak166(state, c, actor) > radius))) continue;
      events.push({ type: 'effect_added', targetId: c.id, effect: { id: 'smite-of-protection', name: 'Smite of Protection', sourceId: actor.id, untilSourceTurn: true, halfCover: true, icon: '🛡' } });
    }
  }
  return finish(state, events);
}

/** Etki büyüsünün hedef sayısı (yukarı slot başına `upcast.targets`). */
export function effectTargetCount(spell: Spell, slotLevel: number): number {
  const e = spell.mechanics.effect;
  // Kuyruk S1: Plane Shift: büyücü ve en çok `max` dost.
  if (spell.mechanics.retreat) return spell.mechanics.retreat.max + 1;
  // Görev B1: çok hedefli iyileştirme (Mass Healing Word) aynı seçim kipinde.
  if (!e) return spell.mechanics.healTargets ?? 1;
  return e.targets + (spell.mechanics.upcast?.targets ?? 0) * Math.max(0, slotLevel - spell.level);
}

/**
 * Etki büyüsü (Görev R2; `kind: effect`): hedeflere süren etki koyar. Dost hedefler (Bless, Heroism, Guidance,
 * Resistance, Aid) etkiyi doğrudan alır; düşman hedefler (Bane, Command) büyünün save'ini yapar, başarısızsa alır.
 * Aynı büyücünün aynı büyüsünün önceki etkileri biter (konsantrasyon yeniden başladı).
 */
function executeEffect(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng): CommandResult {
  const m = spell.mechanics;
  const base = m.effect as NonNullable<typeof m.effect>;
  const ids = [...new Set(cmd.targetIds ?? (cmd.targetId ? [cmd.targetId] : base.side === 'ally' || base.self ? [actor.id] : []))];
  if (ids.length === 0) return fail('Hedef seçmelisin.');
  if (base.self && ids.some((id) => id !== actor.id)) return fail(`${spell.name} yalnızca büyücünün kendisine.`);
  // BUYU-TAM (102, Etherealness yukarı slot): büyücü hedeflerden biri olmalı.
  if (base.includeSelf && !ids.includes(actor.id)) return fail(`${spell.name}: büyücü de hedeflerden biri olmalı.`);
  // Görev B1: seçenekli biçim (Enlarge/Reduce): seçilmezse dosta ilki, düşmana ikincisi.
  const variantKeys = base.variants ? Object.keys(base.variants) : [];
  const firstSide = state.combatants[ids[0] as string]?.side;
  // Görev CLERIC: seçim listesi varsa (Bestow Curse) varsayılan ilk seçenek; yoksa biçim (Enlarge/Reduce) tarafa göre.
  const choice = cmd.choice ?? base.choices?.[0] ?? (variantKeys.length ? variantKeys[firstSide === actor.side ? 0 : 1] ?? variantKeys[0] : undefined);
  const allowed = base.choices ?? (variantKeys.length ? variantKeys : undefined);
  if (allowed && (!choice || !allowed.includes(choice))) return fail('Geçersiz seçim.');
  const spec = { ...base, ...(base.variants && choice && base.variants[choice] ? base.variants[choice] : {}) };
  const targets: Combatant[] = [];
  for (const id of ids) {
    const t = state.combatants[id];
    if (!t) return fail('Hedef bulunamadı.');
    if (!isTargetable(t) || t.hp <= 0) return fail(`${t.name} ayakta değil.`);
    // Görev OYUNCU-HEDEF-DOST: onaylı karşı taraf hedefi (`crossSide`) taraf filtresini aşar; "willing" büyüler hariç.
    const cross = crossOk(cmd) && !needsWilling(spell.name);
    if (spec.side === 'ally' && t.side !== actor.side && !cross) return fail(`${spell.name} yalnızca dostlara (ya da kendine).`);
    if (spec.side === 'enemy' && t.side === actor.side && !cross) return fail(`${spell.name} yalnızca düşmanlara.`);
    // Görev B3: yalnızca bu yaratık türleri (Charm Person: Humanoid; Animal Friendship: Beast); türsüz parti üyesi Humanoid.
    if (spec.onlyTypes && !spec.onlyTypes.includes(t.creatureType ?? 'humanoid')) return fail(`${spell.name} yalnızca: ${spec.onlyTypes.join(', ')}.`);
    // CILA: sözlü buyruk (Command, Suggestion) duyamayana (Deafened) işlemez.
    if (spec.noArmor && t.armored) return fail(`${t.name} zırh giyiyor: ${spell.name} yapılamaz.`);
    if (spec.needsHearing && (t.conditions.includes('Deafened') || t.silenced)) return fail(`${t.name} sağır (Deafened): ${spell.name} duyulmaz.`);
    if (t.id !== actor.id) {
      // Mekanik matris K01 (sürüm 83): seçenekli büyüde zarar seçilen seçenekten (Bestow Curse: hasar seçeneği zarar verir).
      const reach0 = spellReach(spell, actor);
      const r = checkReach(state, actor, t, reach0.kind === 'effect' ? { ...reach0, harmless: !spellHarms({ ...m, effect: spec }) } : reach0);
      if (!r.ok) return fail(`${t.name}: ${r.error}`);
    }
    targets.push(t);
  }
  // Kuyruk A8 (Slow, `cubeFt`): hedefler bir küpe sığmalı (aralarındaki uzaklık küpün kenarını aşmaz).
  if (m.cubeFt && state.map && targets.some((a) => targets.some((b) => !!a.pos && !!b.pos && hexToFt(uzak166(state, a, b), state) > (m.cubeFt as number)))) {
    return fail(`${spell.name}: hedefler ${m.cubeFt} ft'lik bir küpün içinde olmalı.`);
  }
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const slotLevel = slot.slotLevel ?? spell.level;
  // Görev SORCERER: Twinned Spell: hedef sayısında etkin seviye +1.
  const twin = actor.traits?.includes('mm-twinned') ? 1 : 0;
  // Kuyruk P12: okul ikiz büyüsü tek hedefli etkiye bir hedef ekler.
  const most = effectTargetCount(spell, slotLevel + twin) + (schoolTwin(actor, spell) && spec.targets === 1 ? 1 : 0);
  if (targets.length > most) return fail(`${spell.name} en çok ${most} hedef.`);
  // Görev K9b: yukarı slot süre ve konsantrasyon eşikleri (Bestow Curse).
  const atLevel = atSlot(spell, slotLevel);
  const rounds = atLevel.mechanics.effect?.rounds ?? spec.rounds;
  const events: BattleEvent[] = [...slot.events, ...concentrationEvent(state, actor, atLevel, slot.slotLevel)];
  // Önceki aynı büyünün etkileri biter (yeniden yapıldı).
  for (const c of Object.values(state.combatants)) {
    if (c.effects?.some((e) => e.id === spell.srd && e.sourceId === actor.id)) {
      events.push({ type: 'effect_ended', targetId: c.id, effectId: spell.srd, name: spell.name, reason: 'expired' });
    }
  }
  // Kuyruk A6 (Warding Bond, `bondRecast`): bağlı iki yaratıktan birine yeniden yapılınca (kim yaparsa) önceki bağ biter.
  if (spec.bond && spec.bondRecast) {
    const linked = new Set([actor.id, ...targets.map((x) => x.id)]);
    for (const c of Object.values(state.combatants)) for (const e of c.effects ?? []) {
      if (e.bondTo && e.sourceId !== actor.id && (linked.has(c.id) || linked.has(e.bondTo))) events.push({ type: 'effect_ended', targetId: c.id, effectId: e.id, name: e.name, reason: 'expired' });
    }
  }
  // Kuyruk 19: Mislead: büyücünün yerinde yanılsama ikizi (taşınır; onun gözünden görülür).
  if (m.decoy && actor.pos && state.map && globalRule(state, 'spellsK19')) {
    events.push({ type: 'zone_created', zone: { id: newZoneId(state, spell.id, actor.id), spellId: spell.id, name: `${spell.name} (ikiz)`, casterId: actor.id, side: actor.side,
      dc: 0, slotLevel: spell.level, hexes: [actor.pos], center: actor.pos, concentration: spell.name } });
  }
  events.push({ type: 'spell_cast', actorId: actor.id, targetId: targets.length === 1 ? (targets[0] as Combatant).id : null, label: spell.name,
    slotLevel: slot.slotLevel, note: `${targets.map((x) => x.name).join(', ')}${choice ? ` (${choice})` : ''}` });
  const dc = actor.spellSaveDc ?? 0;
  const resist = spec.resist === 'chosen' ? (choice ? [choice] : []) : spec.resist;
  const wo = spec.weaponOverride;
  const effect: ActiveEffect = {
    id: spell.srd, name: base.variants && choice && base.variants[choice] ? `${spell.name} (${choice})` : spell.name, sourceId: actor.id, until: state.round + rounds - 1,
    ...(atLevel.concentration ? { concentration: spell.name } : {}),
    ...(spec.icon && base.variants && choice && base.variants[choice] ? { icon: spec.icon } : {}),
    ...(spec.dice ? { dice: { die: spec.dice.die, sign: spec.dice.sign, on: spec.dice.on, ...(spec.dice.skill === 'chosen' && choice ? { skill: choice } : {}), ...(spec.dice.single ? { single: true } : {}) } } : {}),
    ...(spec.reduce && choice ? { reduce: { die: spec.reduce.die, types: [choice] } } : {}),
    ...(spec.tempHp ? { tempHp: Math.max(0, actor.spellMod) } : {}),
    ...(spec.immune ? { immune: spec.immune } : {}),
    ...(spec.command && choice ? { command: choice as CommandWord } : {}),
    // Görev S1: uçuş, havada süzülme, yürüyememe, verilen durumlar, AC ve hız etkileri, eylemle biten.
    ...(spec.fly ? { fly: spec.fly } : {}), ...(spec.airborne ? { airborne: true } : {}), ...(spec.speedZero ? { speedZero: true } : {}),
    // Görev K9c: tırmanma ve büyülü zıplama.
    ...(spec.climb ? { climb: true } : {}), ...(spec.jumpFt ? { jumpFt: spec.jumpFt } : {}), ...(spec.waterWalk ? { waterWalk: true } : {}),
    ...(spec.auraLife ? { auraLife: spec.auraLife } : {}), ...(spec.freeMove ? { freeMove: true } : {}),
    ...(spec.retortDice && choice ? { retort: { dice: spec.retortDice, type: choice === 'cold' ? 'fire' : 'cold', ...(hazirla186On(state) ? { seviye: slot.slotLevel ?? spell.level } : {}) } } : {}),
    // Görev CLERIC: Sanctuary (büyücünün DC'si), Warding Bond (bağ: büyücü), Bestow Curse seçenekleri (koyan: büyücü).
    ...(spec.sanctuary ? { sanctuary: { dc: actor.spellSaveDc ?? 10, ...(spec.sanctuaryHasarli && sanctuaryHasarliOn(state) ? { yalnizHasarli: true as const } : {}) } } : {}), ...(spec.bond ? { bondTo: actor.id } : {}),
    ...(spec.saveBonusAll ? { saveMod: { str: spec.saveBonusAll, dex: spec.saveBonusAll, con: spec.saveBonusAll, int: spec.saveBonusAll, wis: spec.saveBonusAll, cha: spec.saveBonusAll } } : {}),
    ...(spec.attackDisVs ? { attackDisVs: actor.id } : {}), ...(spec.turnSave ? { turnSave: { ability: spec.turnSave, dc: actor.spellSaveDc ?? 10 } } : {}),
    ...(spec.curseDamage ? { curseDamage: spec.curseDamage } : {}), ...(spec.blink ? { blink: true } : {}),
    ...(spec.grants ? { grants: spec.grants } : {}), ...(spec.ac ? { ac: spec.ac } : {}), ...(typeof spec.acMin === 'number' ? { acMin: spec.acMin } : {}),
    ...(spec.speedMult ? { speedMult: spec.speedMult } : {}), ...(spec.breakOnAct ? { breakOnAct: true } : {}),
    ...(spec.speedFt ? { speedFt: spec.speedFt } : {}), ...(spec.swim ? { swim: true } : {}),
    // Görev A5: ek bonus eylem.
    ...(spec.extraBonus ? { extraBonus: spec.extraBonus } : {}),
    // Görev A4: tasma (merkez: büyücü).
    ...(spec.leash ? { leash: { centerId: actor.id, radius: Math.floor(ftToHex(spec.leash.radiusFt, state)) } } : {}),
    // Görev A2: engelden geçme.
    ...(spec.phase ? { phase: spec.phase === true ? {} : spec.phase } : {}),
    // Görev B1: save'ler, direnç, saldırı dezavantajları, hasar zarları, silah, tekrar save, yasaklar, Beacon of Hope, boyut.
    ...(spec.saveAdv ? { saveAdv: spec.saveAdv } : {}),
    ...(spec.saveDis === 'chosen' ? (choice ? { saveDis: [choice as Ability] } : {}) : spec.saveDis ? { saveDis: spec.saveDis } : {}),
    ...(resist?.length ? { resist } : {}), ...(spec.attackedDis ? { attackedDis: true } : {}), ...(spec.attackDis ? { attackDis: spec.attackDis } : {}),
    ...(spec.hitDie ? { hitDie: spec.hitDie } : {}), ...(spec.damagePenalty ? { damagePenalty: spec.damagePenalty } : {}),
    ...(wo ? { weaponOverride: { weapons: wo.weapons, die: wo.dice[Math.min(wo.dice.length, tierOf(actor)) - 1] as string, ...(wo.force ? { force: true } : {}), ...(wo.type ? { type: wo.type } : {}),
      attack: actor.spellAttack ?? 0, mod: actor.spellMod } } : {}),
    ...(spec.repeatSave && m.save ? { repeatSave: { ability: m.save, dc } } : {}),
    ...(spec.disarmed ? { disarmed: true } : {}), ...(spec.levitate ? { levitate: true } : {}), ...(spec.shareSpace ? { shareSpace: true } : {}), ...(spec.squeeze ? { squeeze: true } : {}), ...(spec.noReactions ? { noReactions: true } : {}), ...(spec.noAttack ? { noAttack: true } : {}), ...(spec.noCastForm ? { noCastForm: true } : {}),
    ...(spec.deathSaveAdv ? { deathSaveAdv: true } : {}), ...(spec.maxHeal ? { maxHeal: true } : {}),
    ...(spec.size ? { size: spec.size } : {}), ...(spec.lethargy ? { lethargy: true } : {}), ...(spec.dropAtZero ? { dropAtZero: true } : {}), ...(spec.deathWard ? { deathWard: true } : {}),
    // K17 G1: Banishment (Ethereal gibi hedef alınamaz), Resilient Sphere (hasar bağışıklığı).
    // BUYU-TAM (102): Etherealness'in `ethereal`'ı etkiye yazılır (101 ve altında veri alanı okunmuyordu: büyü etkisizdi).
    ...(spec.ethereal && buyuTamOn(state) ? { ethereal: true } : {}),
    ...(spec.banished ? { banished: true, ethereal: true } : {}), ...(spec.dominate ? { dominate: true, ...(spec.reactionLink ? { reactionLink: true } : {}),
      ...(tarafKilidiOn(state) && m.save && !spec.damageSave && !spec.repeatSave ? { yonetimSave: { ability: m.save, dc } } : {}) } : {}), ...(spec.polymorph ? { polymorph: true } : {}), ...(spec.sealed ? { sealed: true } : {}),
    // Görev B3: büyüleme, hasarla bitme, hasarla yeniden save, süren zorlama, kaçış, koyanın turunda hasar, kopyalar.
    ...(spec.charm ? { charm: true } : {}), ...(spec.breakOnDamage ? { breakOnDamage: spec.breakOnDamage } : {}), ...(spec.breakOnSpell ? { breakOnSpell: true } : {}),
    ...(spec.damageSave && m.save ? { damageSave: { ability: m.save, dc, ...(spec.damageSave.advantage ? { advantage: true } : {}) } } : {}),
    ...(spec.commandPersist ? { commandPersist: true } : {}), ...(spec.fleeDash ? { fleeDash: true } : {}),
    ...(spec.sourceTurnDamage ? { sourceTurnDamage: spec.sourceTurnDamage } : {}), ...(spec.images ? { images: spec.images } : {}),
    // Görev B4: ışık, görünmezlik.
    ...(spec.light !== undefined ? { light: spec.light } : {}), ...(spec.lightDim ? { lightDim: spec.lightDim } : {}), ...(spec.revealed ? { revealed: true } : {}),
    ...(spec.seeInvisible ? { seeInvisible: true } : {}), ...(spec.truesight ? { truesight: spec.truesight } : {}), ...(spec.attackedAdv ? { attackedAdv: true } : {}),
    // Görev B5: karanlık görüş, kontrol avantajı, Stealth aurası.
    ...(spec.darkvision ? { darkvision: spec.darkvision } : {}), ...(spec.checkAdv === 'chosen' && choice ? { checkAdv: [choice as Ability] } : {}),
    ...(spec.stealthAura ? { stealthAura: spec.stealthAura } : {}),
    // CILA: Haste ek eylemi, Slow kısıtı ve DEX −2, kontrol dezavantajı (Ray of Enfeeblement).
    ...(spec.extraAction ? { extraAction: true } : {}), ...(spec.slowed ? { slowed: true } : {}),
    ...(spec.checkDis === 'chosen' ? (ABILITIES.includes(choice as Ability) ? { checkDis: [choice as Ability] } : {}) : spec.checkDis ? { checkDis: spec.checkDis } : {}), ...(spec.saveMod ? { saveMod: spec.saveMod } : {}),
    // Kuyruk A4: duruma karşı save avantajı (Protection from Poison), Blindsight/Truesight'ın deldiği etki (Blur, Mirror Image),
    // büyücünün sonraki turunun sonunda biten etki.
    ...(spec.saveAdvAgainst ? { saveAdvAgainst: spec.saveAdvAgainst } : {}), ...(spec.sensesPierce ? { sensesPierce: true } : {}),
    ...(spec.untilSourceTurnEnd ? { endAfterSourceTurn: state.round } : {}),
    // Kuyruk A4 (Expeditious Retreat): süresince bonus eylemle Dash.
    ...(spec.bonusGrant ? { bonusGrant: spec.bonusGrant } : {}),
    ...(spec.blindRetort ? { blindRetort: { types: spec.blindRetort, dc } } : {}),
    // Mekanik matris B13 (yalnız `m83` verisinde; Holy Aura): büyücüden dost yayılımı.
    ...(spec.allyAura ? { allyAura: { radiusFt: spec.allyAura.radiusFt, ...(spec.allyAura.saveAdvAll ? { saveAdvAll: true as const } : {}),
      ...(spec.allyAura.attackedDis ? { attackedDis: true as const } : {}), ...(spec.allyAura.blindRetort ? { blindRetort: { types: spec.allyAura.blindRetort, dc } } : {}) } } : {}),
    // Kuyruk A6: veride olduğu gibi yazılan alanlar.
    ...(spec.raw ? rawEffect(spec.raw, actor, dc) : {}),
    // Kuyruk A7 (Dragon's Breath, `breathGrant`): dokunulan dosta nefes (seçilen tür, yukarı slot zarı, büyücünün DC'si).
    ...(spec.breathGrant ? { breath: { srd: spell.srd, resource: '', save: 'dex' as Ability, dc,
      dice: damageExpr(m, actor, tierOf(actor), slotLevel - spell.level, spell.school, spell.name), damageType: choice ?? m.damageType ?? 'fire',
      shapes: [{ shape: 'cone' as const, sizeFt: spec.breathGrant }] } } : {}),
  };
  let current = applyEvents(state, events);
  for (const t0 of targets) {
    const t = current.combatants[t0.id] as Combatant;
    let applies = true;
    const ability = m.save;
    const hostile = spec.side === 'enemy' || (spec.side === 'any' && t.side !== actor.side);
    if (hostile && ability) {
      const autoFail = (ability === 'str' || ability === 'dex') && autoFailsStrDexSave(t.conditions);
      const dcT = dc + hedefDcEk(actor, t);
      const base0 = spec.saveAdvantage ? 'advantage' : 'normal';
      const save = resolveSave({ ...(m.illusion && truesightSees(state, t, actor) ? { autoSuccess: true } : {}), extra: saveDice(t, ability), modifier: t.saves[ability], dc: dcT, mode: saveMode(base0, t, ability, actor, m.illusion ? { kind: 'illusion' } : undefined), autoFail, against: [...(spec.grants ?? []), 'spell'] }, rollTag(rng, { by: t.id }));
      const ev: BattleEvent = {
        type: 'save_resolved', actorId: actor.id, targetId: t.id, label: spell.name, ability, dc: dcT, mode: base0, reasons: [],
        d20: save.d20?.rolls ?? [], natural: save.d20?.kept ?? null, total: save.total, success: save.success,
        damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null, targetHpAfter: t.hp, effects: [], conditionsAdded: [],
        ...(save.extra ? { bonusDice: save.extra } : {}),
      };
      events.push(ev);
      current = applyEvents(current, [ev]);
      applies = !save.success;
      // Görev B1: başarıda hafif etki (Ray of Enfeeblement: sonraki saldırısı dezavantajlı, büyücünün sonraki turuna dek).
      if (save.success && spec.onSave) {
        const light: BattleEvent = { type: 'effect_added', targetId: t.id, effect: { id: spell.srd, name: spell.name, sourceId: actor.id, until: state.round + 1,
          ...(spec.onSave.attackDis ? { attackDis: spec.onSave.attackDis } : {}), ...(spec.onSave.untilSourceTurn ? { untilSourceTurn: true } : {}),
          ...(spec.onSave.speedZero ? { speedZero: true } : {}), ...(spec.onSave.untilOwnTurnEnd ? { untilOwnTurnEnd: true } : {}),
          ...(spec.onSave.icon ? { icon: spec.onSave.icon } : {}) } };
        events.push(light);
        current = applyEvents(current, [light]);
      }
    }
    if (!applies) continue;
    const added: BattleEvent[] = [];
    if (spec.hpBonus) added.push({ type: 'hp_boosted', targetId: t.id, amount: spec.hpBonus + (m.upcast?.hp ?? 0) * Math.max(0, slotLevel - spell.level), label: spell.name });
    // Görev S1: anında geçici HP (False Life); geçici HP birikmez, büyüğü kalır (reducer).
    else if (spec.tempHpNow) {
      // Görev WARLOCK: Fiendish Vigor: Invocation'la slotsuz yapılınca zarın en yükseği.
      const vigor = !!actor.traits?.includes('fiendish-vigor') && !!actor.atWill?.[spell.name] && slotLevel === spell.level;
      const dice = parseDice(spec.tempHpNow);
      const roll = (vigor ? dice.count * dice.sides + dice.bonus : rollDice(spec.tempHpNow, rollTag(rng, { by: actor.id, kind: 'heal' })).total)
        + (m.upcast?.hp ?? 0) * Math.max(0, slotLevel - spell.level);
      added.push({ type: 'temp_hp', targetId: t.id, amount: roll, label: spell.name });
    }
    // Mekanik matris B16 (sürüm 83): süren buyruk (`commandPersist`: Suggestion, Mass Suggestion) büyünün süresince
    // ("Charmed condition for the duration"); yalnız tek turluk buyruk (Command) yapım turu + 1'de biter.
    else {
      // Görev BOYUT-GERCEK (189+): Enlarge/Reduce boyutu değiştirir; büyüyecek yer yoksa hedef sığdığı boyda kalır, öteki etkiler işler.
      const boylu = boyutluEtki(current, t, { ...effect, ...(spec.command && !(spec.commandPersist && matrisOn(state)) ? { until: state.round + 1 } : {}),
      // Kuyruk 19: Banishment: yerli olmayan tam sürede geri dönmez.
      ...(spec.banished && globalRule(state, 'spellsK19') && EXTRAPLANAR.includes(t.creatureType ?? '') ? { banishForever: true } : {}),
      // Mage Armor: AC tabanı 13 + hedefin DEX değiştiricisi.
      // Görev TE99 (99+, SRD 5.2.1 s. 145 "base AC becomes 13 + its Dexterity modifier"): taban (`acBase`); kalkan/eşya üstüne eklenir.
      ...(spec.acMin === 'mageArmor' ? { acMin: 13 + t.modifiers.dex, acBase: 13 + t.modifiers.dex } : {}) });
      added.push(...darNotu(spell.name, t.name, boylu));
      added.push({ type: 'effect_added', targetId: t.id, effect: boylu.effect });
    }
    // Kuyruk 18 H2: Polymorph: biçim ve geçici HP (seçim `choice` = Beast kimliği).
    if (spec.polymorph) added.push(...polymorphEvents(current, actor, t, cmd.choice));
    // Görev B5: yapılınca kalkan durumlar (Protection from Poison: Poisoned).
    for (const cond of spec.cureOnCast ?? []) {
      if (t.conditions.includes(cond)) added.push({ type: 'condition_changed', targetId: t.id, condition: cond, present: false, reason: spell.name });
    }
    events.push(...added);
    current = applyEvents(current, added);
  }
  // Kuyruk A4 (Expeditious Retreat): yapıldığı bonus eylemin parçası olarak Dash.
  if (spec.dashOnCast) events.push({ type: 'dashed', actorId: actor.id });
  return finish(state, events);
}

/**
 * Görev S1: dostu iyileştiren büyüler. `cure`: ilk bulunan durumu kaldırır (Lesser Restoration); `revive: stabilize`
 * 0 HP'de ölmekte olanı stabil eder (Spare the Dying); `revive: revive` ölü dostu 1 HP ile kaldırır (Revivify; "son bir
 * dakikada ölmüş" denetimi yok, savaş bir dakikadan kısa sayılır).
 */
/** Görev B1 (Revivify): ölüm turu bilinmiyorsa (eski kayıt) ya da son 10 turdaysa. */
const withinMinute = (state: BattleState, c: Combatant) => c.diedRound === undefined || state.round - c.diedRound <= 10;

function executeRestore(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng): CommandResult {
  const m = spell.mechanics;
  // Revivify: ölü dost haritada çizilmez; hedefsiz yapılırsa dokunma menzilindeki ilk ölü dost.
  const t = cmd.targetId ? state.combatants[cmd.targetId]
    : m.revive === 'revive' ? Object.values(state.combatants).find((c) => c.side === actor.side && c.life === 'dead' && !c.summon && !c.civilian
      && withinMinute(state, c) && (!state.map || (!!c.pos && !!actor.pos && adjacentFt(uzak166(state, c, actor), state)))) : undefined;
  if (!t) return fail(m.revive === 'revive' ? 'Dokunma menzilinde ölü dost yok.' : 'Hedef seçmelisin.');
  // GENEL96 D19 (sürüm 96+; SRD 5.2.1 s. 163 Spare the Dying "Choose a creature within range that has 0 Hit Points and
  // isn't dead"; "The range doubles when you reach levels 5 (30 feet), 11 (60 feet), and 17 (120 feet)"): herhangi bir yaratık.
  const spare96 = m.revive === 'stabilize' && genel96On(state);
  // Görev OYUNCU-HEDEF-DOST: onaylı karşı taraf hedefi (SRD "a creature").
  if (!spare96 && !crossOk(cmd) && (t.side !== actor.side || t.civilian && t.side !== 'party')) return fail(`${spell.name} yalnızca dostlara.`);
  if (t.summon) return fail(`${spell.name} çağrılmış yaratığa yapılmaz.`);
  let ev: BattleEvent;
  // Görev SAKATLIK-S3-A: kalıcı sakatlık (eşleme `data/sakatlik.json` `sifa`): açık seçim `sakatlik:<id>`, yoksa kaldırılacak durum
  // sakatlığın süren etkisinden geliyorsa o sakatlık, durum yoksa ilk uygun sakatlık. Döküm başına tek sakatlık.
  const injAll = m.kind === 'cure' && t.life !== 'dead' && sakatlikSurumOn(state) ? sakatlikAdaylari(t.sakatliklar, spell.id) : [];
  const injChosen = cmd.choice?.startsWith('sakatlik:') ? cmd.choice.slice('sakatlik:'.length) : undefined;
  if (injChosen !== undefined && !injAll.includes(injChosen)) return fail(`${t.name} üzerinde ${spell.name} ile kaldırılacak bu sakatlık yok.`);
  const condNow = (m.cures ?? []).find((x) => t.conditions.includes(x));
  const injAuto = !m.restoreChoices || !globalRule(state, 'spellsK19')
    ? injAll.find((id) => !condNow || (t.effects ?? []).some((e) => e.id === `sakatlik:${id}` && e.grants?.includes(condNow))) : undefined;
  const injPick = injChosen ?? injAuto;
  if (injPick) {
    ev = { type: 'injury_healed', targetId: t.id, id: injPick, label: spell.name };
  } else if (m.kind === 'cure' && m.restoreChoices && globalRule(state, 'spellsK19')) {
    if (t.life === 'dead') return fail(`${t.name} ölü.`);
    const opts = restoreOptions(t, spell.id, state);
    const pick = !cmd.choice || cmd.choice === 'gr-auto' ? opts[0] : opts.find((o) => o.key === cmd.choice || o.key.startsWith(`${cmd.choice}:`));
    if (!pick) return fail(`${t.name} üzerinde kaldırılacak ${cmd.choice && cmd.choice !== 'gr-auto' ? 'bu' : 'bir'} etki yok.`);
    ev = pick.event(spell.name);
  } else if (m.kind === 'cure') {
    const cond = (m.cures ?? []).find((x) => t.conditions.includes(x));
    if (t.life === 'dead') return fail(`${t.name} ölü.`);
    if (!cond) return fail(`${t.name} üzerinde kaldırılacak durum yok (${(m.cures ?? []).join(', ')}).`);
    ev = { type: 'condition_changed', targetId: t.id, condition: cond, present: false, reason: spell.name };
    // Kuyruk 19: Contagion: verdiği durumu kaldırmak için hedef CON save'i başarmalı; başarıda hastalık da biter.
    const stub = (t.effects ?? []).find((e) => e.stubborn && e.grants?.includes(cond));
    if (stub?.stubborn) {
      const sv = stub.stubborn;
      const r = resolveSave({ extra: saveDice(t, sv.ability), modifier: t.saves[sv.ability], dc: sv.dc, mode: saveMode('normal', t, sv.ability) }, rollTag(rng, { by: t.id }));
      const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
      if (!slot.ok) return slot;
      const note: BattleEvent = { type: 'map_note', text: `${t.name}: ${stub.name} için ${sv.ability.toUpperCase()} save ${r.total}/${sv.dc} — ${r.success ? 'hastalık geçti' : `${cond} kalıyor`}` };
      return finish(state, [...slot.events, { type: 'spell_cast', actorId: actor.id, targetId: t.id, label: spell.name, slotLevel: slot.slotLevel, note: t.name }, note,
        ...(r.success ? [ev, { type: 'effect_ended', targetId: t.id, effectId: stub.id, name: stub.name, reason: 'dispelled' } as BattleEvent] : [])]);
    }
  } else if (m.revive === 'stabilize') {
    if (t.life !== 'dying') return fail(`${t.name} ölmekte değil.`);
    ev = { type: 'life_restored', targetId: t.id, hpAfter: 0, life: 'stable', label: spell.name };
  } else {
    if (t.life !== 'dead') return fail(`${t.name} ölü değil.`);
    // Görev B1: son bir dakika (10 tur) içinde ölmüş olmalı.
    if (!withinMinute(state, t)) return fail(`${t.name} bir dakikadan (10 tur) uzun süre önce öldü.`);
    ev = { type: 'life_restored', targetId: t.id, hpAfter: 1, life: 'alive', label: spell.name, ...dirilisYeri(state, t) };
  }
  if (t.id !== actor.id) {
    const reachSpell = spare96 && spell.level === 0 ? { ...spell, rangeFt: spell.rangeFt * 2 ** ((actor.level >= 5 ? 1 : 0) + (actor.level >= 11 ? 1 : 0) + (actor.level >= 17 ? 1 : 0)) } : spell;
    const r = checkReach(state, actor, { ...t, hp: Math.max(1, t.hp) }, spellReach(reachSpell, actor));
    if (!r.ok) return r;
  }
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  return finish(state, [...slot.events, { type: 'spell_cast', actorId: actor.id, targetId: t.id, label: spell.name, slotLevel: slot.slotLevel, note: t.name }, ev]);
}

/**
 * Kuyruk 19: Greater Restoration'ın kaldırabileceği etkiler (SRD 5.2.1 sırasıyla): 1 Exhaustion, Charmed, Petrified,
 * lanet (Bestow Curse), yetenek puanı azalması, HP maksimumu azalması. Anahtar seçimle eşleşir (`gr-ability:str`).
 */
function restoreOptions(t: Combatant, spellId: string, state: BattleState): Array<{ key: string; event: (label: string) => BattleEvent }> {
  const out: Array<{ key: string; event: (label: string) => BattleEvent }> = [];
  if ((t.exhaustion ?? 0) > 0) out.push({ key: 'gr-exhaustion', event: (label) => ({ type: 'exhaustion_changed', targetId: t.id, level: (t.exhaustion ?? 0) - 1, reason: label }) });
  for (const c of ['Charmed', 'Petrified']) {
    if (t.conditions.includes(c)) out.push({ key: c, event: (label) => ({ type: 'condition_changed', targetId: t.id, condition: c, present: false, reason: label }) });
  }
  const curse = (t.effects ?? []).find((e) => CURSES.includes(e.id));
  if (curse) out.push({ key: 'gr-curse', event: () => ({ type: 'effect_ended', targetId: t.id, effectId: curse.id, name: curse.name ?? curse.id, reason: 'dispelled' }) });
  // Görev SAKATLIK-S3-A (111+): HP maksimumu / yetenek seçimleri sakatlığın payını geri vermez (`keep`); sakatlık kendi seçimiyle.
  const pay = sakatlikSurumOn(state) ? sakatlikPay(t) : { hp: 0, yetenek: {} as ReturnType<typeof sakatlikPay>['yetenek'] };
  for (const ab of Object.keys(t.abilityLoss ?? {}) as Array<keyof Combatant['modifiers']>) {
    const loss = t.abilityLoss?.[ab] as { amount: number; mod: number };
    const own = pay.yetenek[ab];
    if (own && loss.amount <= own.amount && loss.mod === own.mod) continue;
    out.push({ key: `gr-ability:${ab}`, event: (label) => ({ type: 'drain_restored', targetId: t.id, what: ab, label, ...(own ? { keep: { amount: own.amount, mod: own.mod } } : {}) }) });
  }
  if (t.maxHpLoss && t.maxHpLoss > pay.hp) out.push({ key: 'gr-maxhp', event: (label) => ({ type: 'drain_restored', targetId: t.id, what: 'maxHp', label, ...(pay.hp ? { keep: { amount: pay.hp } } : {}) }) });
  if (sakatlikSurumOn(state)) for (const id of sakatlikAdaylari(t.sakatliklar, spellId)) out.push({ key: `sakatlik:${id}`, event: (label) => ({ type: 'injury_healed', targetId: t.id, id, label }) });
  return out;
}

/** Işınlanma büyüsü (Görev S1; Misty Step): büyücü görebildiği boş bir altıgene; fırsat saldırısı yok. */
function executeTeleport(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng): CommandResult {
  const spec = spell.mechanics.teleport;
  if (!spec) return fail('Bu büyünün ışınlanma verisi yok.');
  if (!cmd.targetHex) return fail('Işınlanılacak altıgeni seçmelisin.');
  const why = teleportProblem(state, actor, cmd.targetHex, spec);
  if (why) return fail(why);
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const events: BattleEvent[] = [...slot.events, ...concentrationEvent(state, actor, spell, slot.slotLevel),
    { type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: slot.slotLevel, note: hexLabel(cmd.targetHex) }];
  // Kuyruk 19: Dimension Door: 5 ft içindeki istekli dost varışın 5 ft yakınına; yer yoksa ikisi de 4d6 Force alır, ışınlanma olmaz.
  const ally = spec.companion && cmd.targetId && cmd.targetId !== actor.id && globalRule(state, 'spellsK19') ? state.combatants[cmd.targetId] : undefined;
  if (ally) {
    if (ally.side !== actor.side || !ally.pos || !actor.pos || ally.hp <= 0 || !adjacentFt(uzak166(state, ally, actor), state)) return fail(`${spell.name}: yanında götürülecek dost 5 ft içinde olmalı.`);
    const size = { cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 };
    // MESAFE-GOVDE-3 (169+ ince ızgara): dost büyücünün varış gövdesinin yanında (ışınlanma sonrası durumda aranır).
    const varis = { ...actor, pos: cmd.targetHex };
    const spot = govde169On(state) ? ((s2) => yanindaYer169(s2, ally, varis, () => true, (h) => teleportProblem(s2, ally, h, { ...spec, rangeFt: 10000, sight: false }) === null))({ ...state, combatants: { ...state.combatants, [actor.id]: varis } })
      : neighbors(cmd.targetHex, size).find((h) => !(h.col === actor.pos?.col && h.row === actor.pos?.row) && teleportProblem(state, ally, h, { ...spec, rangeFt: 10000, sight: false }) === null);
    if (!spot) {
      for (const who of [actor, ally]) {
        const d = rollDice('4d6', rollTag(rng, { kind: 'damage', by: actor.id }));
        const adj = adjustDamage(d.total, 'force', profileIn(state, who, true));
        const fx = damageEffects(who, adj.amount, 'force', false, rng);
        events.push({ type: 'effect_tick', targetId: who.id, effectId: spell.srd, name: `${spell.name} (yer yok)`, damageRolls: d.rolls, appliedDamage: adj.amount, damageType: 'force', targetHpAfter: fx.hpAfter, effects: fx.effects });
      }
      return finish(state, events);
    }
    events.push(...withArrival(state, events, [teleportEvent(actor, cmd.targetHex, spell.name), teleportEvent(ally, spot, spell.name)], rng));
    return finish(state, events);
  }
  events.push(...withArrival(state, events, [teleportEvent(actor, cmd.targetHex, spell.name)], rng));
  return finish(state, events);
}

/** Kuyruk 19: başka düzlemden gelen yaratık türleri (Banishment, Dispel Evil and Good). */
export const EXTRAPLANAR = ['aberration', 'celestial', 'elemental', 'fey', 'fiend'];

/**
 * Kuyruk 19: Dispel Evil and Good özel işlevleri (Magic eylemi, büyü biter): Break Enchantment (dokunulan dostta türlerden
 * gelen Charmed/Frightened kalkar) ya da Dismissal (5 ft içindeki türden yaratık CHA save; başarısızsa kendi düzlemine).
 */
export function dispelEvilSpellOf(state: BattleState, actor: Combatant): Spell | null {
  const sp = buyuAdiyla(actor.concentration?.spell);
  return sp?.mechanics.endFunctions && globalRule(state, 'spellsK19') ? sp : null;
}
export function executeDispelEvil(state: BattleState, actor: Combatant, targetId: string, rng: Rng): CommandResult {
  const sp = dispelEvilSpellOf(state, actor);
  const picked = state.combatants[targetId];
  // Kuyruk K64b (sürüm 48, "specifically target Undead"): Dismissal bedendeki ele geçirene ulaşır (konumu bedenin
  // altıgeni); ele geçiren seçilir ya da asıl tarafı büyücünün tarafı olmayan bir beden seçilirse ondaki ele geçirene.
  const viaBody = picked && sp && possessionOn(state) ? (picked.possessing ? picked
    : ((e) => (e && homeSide(picked) !== homeSide(actor) ? state.combatants[e.sourceId] : undefined))(possessedEffect(picked))) : undefined;
  const bodyAt = viaBody ? possessorAt(state, viaBody) : null;
  const t = viaBody && bodyAt ? { ...viaBody, pos: bodyAt } : picked;
  if (!sp || !t || !t.pos || !actor.pos || t.hp <= 0) return fail('Hedef yok.');
  if (!adjacentFt(uzak166(state, t, actor), state)) return fail(`${sp.name}: hedef 5 ft içinde olmalı.`);
  const types = sp.mechanics.ward?.disadvantageFromTypes ?? [];
  const end: BattleEvent = { type: 'concentration_ended', actorId: actor.id, label: sp.name };
  // Kuyruk K64a (sürüm 48): Break Enchantment ele geçirmeyi de bitirir ("The target is no longer possessed"); ele
  // geçirilmiş dost bedeni ele geçirenin tarafında olduğu için asıl tarafa bakılır.
  const poss = possessionOn(state) ? possessedEffect(t) : undefined;
  if (poss && homeSide(t) === homeSide(actor) && types.includes(state.combatants[poss.sourceId]?.creatureType ?? '')) {
    return finish(state, [{ type: 'spell_cast', actorId: actor.id, targetId: t.id, label: `${sp.name}: Break Enchantment`, slotLevel: null, note: t.name },
      ...possessionEndEvents(state, t, 'dispel', poss.name), end]);
  }
  if (t.side === actor.side) {
    const evil = (id: string) => types.includes(state.combatants[id]?.creatureType ?? '');
    const effs = (t.effects ?? []).filter((e) => evil(e.sourceId) && (e.grants ?? []).some((g) => g === 'Charmed' || g === 'Frightened' || e.charm));
    const timed = (t.conditionTimers ?? []).filter((x) => (x.condition === 'Charmed' || x.condition === 'Frightened') && x.sourceId && evil(x.sourceId));
    if (!effs.length && !timed.length) return fail(`${t.name} üzerinde bu türlerden gelen Charmed/Frightened yok.`);
    return finish(state, [{ type: 'spell_cast', actorId: actor.id, targetId: t.id, label: `${sp.name}: Break Enchantment`, slotLevel: null, note: t.name },
      ...effs.map((e): BattleEvent => ({ type: 'effect_ended', targetId: t.id, effectId: e.id, name: e.name, reason: 'dispelled' })),
      ...timed.map((x): BattleEvent => ({ type: 'condition_changed', targetId: t.id, condition: x.condition, present: false, reason: sp.name })), end]);
  }
  if (!types.includes(t.creatureType ?? '')) return fail(`${sp.name}: Dismissal yalnızca ${types.join(', ')}.`);
  const dc = (actor.spellSaveDc ?? 10) + hedefDcEk(actor, t);
  const r = resolveSave({ extra: saveDice(t, 'cha'), modifier: t.saves.cha, dc, mode: saveMode('normal', t, 'cha') }, rollTag(rng, { by: t.id }));
  return finish(state, [{ type: 'spell_cast', actorId: actor.id, targetId: t.id, label: `${sp.name}: Dismissal`, slotLevel: null, note: t.name },
    { type: 'map_note', text: `${t.name}: CHA save ${r.total}/${dc} — ${r.success ? 'direndi' : 'kendi düzlemine gönderildi'}` },
    ...(r.success ? [] : [{ type: 'exiled', targetId: t.id, label: sp.name } as BattleEvent]),
    // Kuyruk K64b: sürgün edilen ele geçirenin bedeni serbest kalır (ele geçiren belirmez).
    ...(!r.success && viaBody && bodyAt ? possessionEndEvents(applyEvents(state, [{ type: 'exiled', targetId: t.id, label: sp.name }]), state.combatants[viaBody.possessing ?? ''] as Combatant, 'dispel', sp.name) : []), end]);
}

/** Kuyruk 19: Tree Stride sürerken her tur bir kez ağaçtan ağaca (5 ft hareket). */
export function strideSpellOf(state: BattleState, actor: Combatant): Spell | null {
  const sp = buyuAdiyla(actor.concentration?.spell);
  return sp?.mechanics.teleport?.reuse && globalRule(state, 'spellsK19') ? sp : null;
}
export function executeStride(state: BattleState, actor: Combatant, to: Offset): CommandResult {
  const sp = strideSpellOf(state, actor);
  const spec = sp?.mechanics.teleport;
  if (!sp || !spec) return fail('Tree Stride sürmüyor.');
  if (actor.economy.treeStride) return fail(`${sp.name} bu tur kullanıldı.`);
  if (speedHexes(actor, state) - actor.movementUsed < costHexes(5, state)) return fail(`${sp.name}: 5 ft hareket kalmadı.`);
  const why = teleportProblem(state, actor, to, spec);
  if (why) return fail(why);
  return finish(state, [{ ...teleportEvent(actor, to, sp.name), cost: 1, stride: true } as BattleEvent]);
}

/**
 * Güçlendirme büyüsü (Görev P-Paladin): `selfBuff` büyücünün silah saldırılarına süren etki (Divine Favor, Magic
 * Weapon); `ward` konsantrasyon hedefinde koruma (Shield of Faith, Protection from Evil and Good).
 */
function executeBuff(state: BattleState, actor: Combatant, cmd: CastCommand, spell0: Spell, rng?: Rng): CommandResult {
  // Görev K9b: yukarı slot bonus eşikleri (Magic Weapon +2 / +3) slot harcanınca uygulanır.
  const slot0 = spendSlot(actor, spell0.level, cmd.slotLevel, spell0.name, cmd.free);
  const spell = slot0.ok ? atSlot(spell0, slot0.slotLevel) : spell0;
  const m = spell.mechanics;
  let target: Combatant = actor;
  // Kuyruk A7 (Magic Weapon, `touchBuff`): dokunulan (dostun) silahı; büyücünün kendisi de olabilir.
  if (m.ward || m.touchBuff) {
    const t = cmd.targetId ? state.combatants[cmd.targetId] : actor;
    if (!t) return fail('Hedef bulunamadı.');
    if ((t.side !== actor.side && !(crossOk(cmd) && !needsWilling(spell0.name))) || !isTargetable(t) || t.hp <= 0) return fail('Yalnızca ayaktaki bir dosta (ya da kendine).');
    if (t.id !== actor.id) {
      const r = checkReach(state, actor, t, spellReach(spell, actor));
      if (!r.ok) return r;
    }
    target = t;
  }
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const events: BattleEvent[] = [...slot.events, ...concentrationEvent(state, actor, spell, slot.slotLevel, m.ward ? { targetId: target.id } : {})];
  events.push({ type: 'spell_cast', actorId: actor.id, targetId: target.id, label: spell.name, slotLevel: slot.slotLevel, note: spell.text });
  if (m.selfBuff) {
    const b = m.selfBuff;
    // Kuyruk A7: dokunulan silah; yeniden yapınca önceki silahtaki biter.
    const to = m.touchBuff ? target : actor;
    if (m.touchBuff) for (const c of Object.values(state.combatants)) if (c.id !== to.id && (c.buffs ?? []).some((x) => x.source === spell.name && x.by === actor.id)) events.push({ type: 'buff_removed', targetId: c.id, source: spell.name });
    // Kuyruk S1 (sürüm 40, `enchantOne`): tek silah (komutun seçimi ya da seçim istemi; öneri ilk silah); başka bir
    // Magic Weapon'ın büyülediği silah yeniden büyülenmez.
    let enchantBy: string | undefined;
    if (m.enchantOne) {
      const taken = new Set((to.buffs ?? []).filter((x) => x.enchantBy && x.by !== actor.id).map((x) => x.enchantBy));
      const ws = [...new Map(to.weaponOptions.filter((o) => o.weaponId && o.weaponId !== 'unarmed-strike' && !o.spell && !taken.has(o.weaponId)).map((o) => [o.weaponId as string, o])).values()];
      // Silah kimliği olmayan savaşçıda (canavar, eski kayıt) güçlendirme bütün silah saldırılarına (eski davranış).
      enchantBy = !ws.length ? undefined : cmd.choice && ws.some((o) => o.weaponId === cmd.choice) ? cmd.choice
        : !rng ? ws[0]?.weaponId : askChoice(rng, { actorId: actor.id, label: `${spell.name}: silah`, options: ws.map((o) => ({ id: o.weaponId as string, label: o.label })), suggested: ws[0]?.weaponId ?? null }) ?? ws[0]?.weaponId;
    }
    events.push({ type: 'buff_added', targetId: to.id, buff: {
      source: spell.name, by: actor.id, until: state.round + b.rounds - 1, ...(enchantBy ? { enchantBy } : {}),
      ...(b.attackBonus ? { attackBonus: b.attackBonus } : {}), ...(b.damageBonus ? { damageBonus: b.damageBonus } : {}),
      ...(b.extraDamage ? { extraDamage: b.upcastDice && (slot.slotLevel ?? spell.level) > spell.level
        ? formatDice(parseDice(b.extraDamage).count + parseDice(b.upcastDice).count * ((slot.slotLevel ?? spell.level) - spell.level), parseDice(b.extraDamage).sides) : b.extraDamage, damageType: b.damageType ?? '' } : {}),
      ...(b.anyAttack ? { anyAttack: true } : {}), ...(b.withinFt ? { withinFt: b.withinFt } : {}), ...(b.extraTypes ? { extraTypes: b.extraTypes } : {}),
    } });
  }
  // Kuyruk 19: büyücüye bağlı yürüyen alan (Conjure Minor Elementals: düşmanlara zorlu arazi).
  if (m.buffZone && state.map) {
    events.push({ type: 'zone_created', zone: {
      id: newZoneId(state, spell.id, actor.id), spellId: spell.id, name: spell.name, casterId: actor.id, side: actor.side,
      dc: actor.spellSaveDc ?? 10, slotLevel: slot.slotLevel ?? spell.level, hexes: [], anchorId: actor.id, radius: m.buffZone.anchorSelf ?? 3,
      ...(spell.concentration ? { concentration: spell.name } : {}), ...(m.buffZone.rounds !== undefined ? { until: state.round + m.buffZone.rounds - 1 } : {}),
    } });
  }
  return finish(state, events);
}

/** Görev MORA-GUC-BAGLA B3: büyünün başarısız kurtulması yalnız hasar mı (durum, süren etki, itme, alan, tekrar… yok). */
const PURE_DAMAGE_KEYS = new Set(['kind', 'save', 'damage', 'damageType', 'halfOnSave', 'scalesWithLevel', 'upcast', 'approx', 'damageChoices', 'split']);
function pureDamageSpell(m: object): boolean {
  // Sürüm blokları (`a6`, `m83`, `k19`…) `mechanicsAt` ile birleşmiş; anahtarları etki değil.
  return Object.entries(m).every(([k, v]) => v === undefined || PURE_DAMAGE_KEYS.has(k) || /^[a-z]{1,4}\d+$/.test(k));
}
