/**
 * Savaş yapay zekâsı (Adım 9; Adım 11'de partiye genişletildi). Sırası gelen savaşçı için bir
 * sonraki komutu seçer; tur, `end_turn` dönene kadar adım adım oynanır (her komuttan sonra
 * durum yeniden okunur). Kurallar kopyalanmaz: bir komutun yapılıp yapılamayacağı ve neyi
 * etkileyeceği motorda zarsız denenerek bulunur.
 *
 * Haritalı savaşta: (1) batağa saplandıysa Çık; yakalandıysa kaçmayı dener, yerdeyse kalkar; (2) bulunduğu yerden yapabileceği en iyi
 * eylemi yapar; (3) yapamıyorsa yapabileceği en ucuz ve en güvenli altıgene yürür; (4) o da
 * yoksa en yakın hedefe yaklaşır; (5) turu bitirir. Lavdan, lav kenarından, alevden, bataktan,
 * buzdan, bilinen tuzaktan ve lav uyarısı olan altıgenlerden kaçınır.
 *
 * Düşmanlar: yenilenen save saldırısı > Multiattack > ilk uygun saldırı; hedef en yakın, eşitse
 * HP oranı düşük. Parti: ölmekte olan müttefiki iyileştirme > en az iki düşmanı vuran ve hiç
 * müttefik vurmayan alan büyüsü > en yüksek ortalama hasarlı saldırı (slotlu büyü yalnızca
 * hedefin HP'si yüksekse). Masumlar hiçbir şey yapmaz.
 *
 * Sınıf özellikleri (bonus eylem önce): yaralıyken (HP yarı veya altı) Second Wind; saldırıdan
 * önce Hunter's Mark, işaretli hedef düşünce işareti taşıma; Spiritual Weapon'ı sonraki turlarda
 * sürdürme. Eylemini saldırıyla harcayıp hâlâ vurabileceği hedef varsa Action Surge. Haydut
 * Sneak Attack koşulunun (avantaj ya da hedefin yanında müttefik) tuttuğu hedefi ve yeri yeğler;
 * fırsat saldırısı yiyecek yürüyüşten önce bonus eylemle ayrılır (Cunning Action). Konsantre
 * olan büyücü yeni bir konsantrasyon büyüsü yapmaz.
 */
import { yoldasCagirKarari } from './duduk';
import { cagriliYoldas } from './dudukSurum';
import { gemImzaAiCommand } from './gemImza';
import { gemOmegaTekTur, gemSpec } from './gemImzaCore';
import { dalisAiCommand, dalisSpec } from './dalis';
import { ownDroppedNear } from './heldItems';
import { mideOn } from './mideSurum';
import { TRANSMUTE_TYPES } from './sorcerer';
import { buyucu93On } from './buyucu93Surum';
import { dengeSifirOn } from './dengeSifirSurum';
import { s161On } from './s161Surum';
import { gemDogrulaOn } from './gemDogrulaSurum';
import { omegaHolds } from './gemTam2Core';
import { B94_KINDS, druidChoice94, paladinChoice94, rangerChoice94 } from './ai/b94';
import { ws92On } from './ws92Surum';
import { limitsOn, liftPlan } from './nesneAgirlik';
import { canAirMove } from './airMove';
import { bandGap, bandOf, cellsOn, heightLevels, levelOf, levelToFt } from './cells';
import { foeField, wallClimbCommand } from './ai/climbAi';
import { bodyUnfit, riderStays } from './ai/binekMb5';
import { mountDecision } from './ai/k75';
import { binekEylemSirasi, controlledMountOf } from './binekMb2';
import { ruzgardaUcamaz, ruzgarIndirir } from './ruzgar225';
import { approachField, engaged, highGroundBonus, k73aOn, K73A, landingWanted, riseFt, concentrationFlight } from './ai/k73a';
import { K73B } from './ai/k73b';
import { K73C } from './ai/k73c';
import { K73E, K73F } from './ai/k73e';
import { k73eOn } from './k73eSurum';
import { k73fOn } from './k73fSurum';
import { k73cOn } from './k73cSurum';
import { breathesWater, breathLimit, deepWaterHex, inWater, mapHasDeepWater, submerged } from './underwaterCore';
import { BURROW_DEPTH_FT, canBurrow, diggable, tremorsenseFt } from './burrow';
import { hasSwimSpeed } from './deepWater';
import { kanca122On } from './kanca122Surum';
import { k73bOn } from './adjacency';
import { cageAim, freeShapeAim, freeShapeFor, freeShapeOf, wallAim, wallPathOf } from './freeShape';
import { fissureAim, fissureBudget, fissureClimbCommand } from './fissure';
import { quakeForecast } from './quake';
import { aiLeaveWanted, controlConditions, possessSpecOf, possessionProblem } from './possession';
import { nextMindTarget, zihinSpecOf } from './zihinAtlama';
import { YARIM, parseDice } from '../rules/dice';
import { alanSuzgeci, nedensizDene, saldiriSuzgeci, SUZULDU, yzHiz, zeminSuzgeci, type AlanSuzgec, type SaldiriOnu, type SaldiriSuzgec, type ZeminSuzgec } from './yzSuzgec';
import { homeSide } from './allegiance';
import { possessorAt, possessorDisabled } from './possessionCore';
import { hiddenFromTruesight, truesightRange } from './sight';
import { areaOfMechanics, heldFollow, mechanicsAt } from './spellVersion';
import { breathOf } from './breath';
import { isIncapacitated } from '../rules/conditions';
import { adjustDamage } from '../rules/damage';
import { monsters, spells, buyuAdiyla, buyuKimlikle } from '../data';
import { availableForms, wildShapeFeature } from './druid';
import { costsFrom, distance, hexKey, neighbors, offsetToAxial, sameHex, withinRange, type Offset } from '../rules/hex';
import { effectImmune } from './srdD3';
import type { BattleEvent, UsableFeature } from './types';
import { adjacentFt, adjacentHexes, dikeyFtWithin, dikeyHexes, ftToHex, hexesWithin, hexToFt, withinFt } from '../rules/hexScale';
import { execute } from './commands';
import { canSneak, meleeOf, spellOf } from './features';
import { standUpProblem } from './grapple';
import { itilmez, itmeKisalma, itmeyeDirencli } from './itmeKoruma';
import { pushOutcome, shoveDc, shoveHex, sizeRank } from './forced';
import { cunningOptions, hasTrait } from './classTraits';
import { jumpTargets, lavaOver } from './jumprisk';
import { ejderhaYaninda, sleepingDragon, turnKey, wakeRule, wakesDragon } from './dragon';
import { currentActorId, damageProfile, isTargetable } from './common';
import { canSee, hasDarkness, isRiskyHex, perceivedLevel, ruleOf, saplandi } from './maprules';
import { danceLinked, isCombined } from './danceLights';
import { masteryMechanic } from '../rules/mastery';
import { lineOfFire, hatBellegiAc, heightOf } from './cover';
import { canavarKimligi, formMonsterId } from './shapeMonsterCore';
import { attackConditions, riderOf } from './riders';
import { a2Of } from './ridersA2';
import { gucOf } from './katalog109Data';
import { heightAt, heightCombatRule, katmanOn } from './heights';
import { climbOdds, surfaceAt, surfacesNear } from './climbing';
import { hasStandData, katlarOf, stairsAt, standAlt, standingOn, surTop } from './stand';
import { absBand, k9On } from './vertical';

/** Kuyruk K71d: irtifası 0 olmayan (havada, yüzde, yarıkta) yaratık. */
const s0Aloft = (c: Combatant): boolean => (c.altitudeFt ?? 0) !== 0;
import { ruleVersion } from './ruleVersion';
import { panelId, panelOf, panelStats } from './walls';
import { zoneKnownBy } from './hiddenZones';
import { profileIn, zoneSpecOf } from './zones';
import { climbTargets } from './climb';
import { dropTargets } from './drop';
import { rageProblem, recklessProblem } from './rage';
import { activeBuffs } from './divine';
import { offhandProblem } from './offhand';
import { bodyFitProblem, kenarOnizleme, islandJumpProblem, moveCostFn, occupantAt, speedHexes, terrainAt } from './movement';
import { kenarDc, kenardaYurur, kenarPuani, kenarRiski, kenarsiz, kenarVerisi, kenarYeri } from './darKenar';
import { bonusOptionsOf, freeCast } from './economy';
import { areaHarmlessTo, bestAim, monsterAreaOf, pickArea } from './areaAttack';
import { govde158On } from './govde158Surum';
import { gumusKilitOn } from './gumusKilitSurum';
import { multiSpecOf, multiTotal } from './monsters';
import { imzaEkOrt, imzaSilahOfKey } from './imzaSilah';
import { esyaIsinlanmalari, esyaYerKarari } from './ai/esyaAi';
import { esya180On } from './esya180Surum';
import { kabukPayi } from './elmasKabuk';
import { eldivenPuani } from './eldiven';
import { itemHitsFor } from './itemEffects';
import { abilitiesOf, abilityReady } from './monsterAbilities';
import { checkReach as reachOk, monsterAttackReach as atkReach } from './range';
import type { CombatantAttack, MapObject, MultiStep } from './types';
import { center as hexCenter } from '../rules/area';
import { nesneUzakligi, objectAttackCommand, objectRisk } from './objects';
import { goalStatus, leafGoals } from './goals';
import { ALARM, notices as noticesHero, patrolOf } from './alarm';
import { hideCheck } from './stealth';
import { OBJECTS, kegRadius } from './objectData';
import { houseRule } from './houseRules';
import { STEAM_PENALTY, isWater, surfaceRisk, surfacesReact } from './surfaces';
import { reactionHurtsSide } from './hexResolver';
import { terrainEndangersSide } from './terrainSpell';
import type { Spell } from '../data/types';
import aiData from '../../data/yapay-zeka.json';
import { kapiKolOn } from './kapiKolSurum';
import { yzBagisikOn } from './yzBagisikSurum';
import { bosSaldiri, geriDonus, tureBagisik, izde, silahaBagisik, yerdenBagimsizBos } from './ai/bagisik170';
import { boss176 } from './duvarIzi176';
import { duvarAdaylari, duvarBuyusu, takildi, Y176 } from './ai/duvar176';
import { hazirliklar, olumSozuVar, TIME_STOP, zamanda, zamanDegeri, zamaniBozar, type Hazirlik } from './ai/zaman176';
import { kilitli, kilitYolu, olumculYol, yolHasari } from './ai/kilit173';
import { omegaYzOn } from './omegaYzSurum';
import { menzilliSaldiri, ucusYz152On } from './ucusYz152Surum';
import { govdeYzOn } from './govdeYzSurum';
import { moduleSlots } from './moduleHooks';

/** Kuyruk 41b: yenilenen hedefe ateş/asit (yenilenmeyi keser) seçeneğinin puan çarpanı. */
const REGEN_CUT: number = aiData.yenilenmeKesme;
/** Görev DENGE-SIFIR (138+): yalnız büyüye inmiş Multiattack'ta saldırı yerine yürüme (`data/yapay-zeka.json` `dengeSifir`). */
const DS = aiData.dengeSifir;
const cutsRegen = (type: string | undefined): boolean => type === 'fire' || type === 'acid';
/** YENILENME-151: hedefin yenilenmesini ateş/asit keser mi (151+ yalnız Troll ailesi; alan yoksa eski davranış). */
const regenCuttable = (t: Combatant): boolean => t.regeneration > 0 && t.regenAtesAsit !== false;
import { resourceLeft, type AttackOption, type BattleState, type Combatant, type Command, type CommandContext, type CunningOption } from './types';
import { climbs, fliesOrHovers, flySpeed, groundBound, isAirborne } from './flight';
import { lavaGirer, lavIsisizi } from './lavCore';
import { lavaItilince, type LavSonucu } from './lav';
import { biyom224On } from './biyom224Surum';
import { suzulmeKotuYerde, suzulmeYasak } from './suzulme';
import { bossSuzulur, KANAT_ID } from './suzulmeCore';
import { altitudeCapFt, altitudeOf, climbCapFt, climbingAloft, wallHex } from './altitude';
import { bossEfsanevi } from './boss';
import { bodyAt, bodyOf, gap, gapAt, gapFromAt, isMultiHex, touchesHexes } from './body';
import { whirlpoolCast, whirlpoolSize } from './girdap';
import { gap165 } from './mesafe165';
import { handReaches } from './arcaneHand';
import { globalRule } from './ruleControl';
import { teleportHexes } from './teleport';
import { steerableSummon, carpar, steerHexes } from './summons';
import { steedActions } from './steed';
import { IMZA_SPECS } from './imza';
import { imzaHintCmds } from './imzaAi';
import { ritimYuruyusu, ucAdimi, type UcYardim } from './ai/uc228';
import { glarginMi, yutulur } from './glarginCore';
import { hasImza } from './imzaCore';
import { ANA_KEY, anaZamani, GAZE_KEY, SPIDER_KEY } from './karadul';
import { karadulAna } from './karadulBicim';
import { actionDescriptors, candidatesFor, registerAction, type AiHelpers, type Candidate } from './ai/actions';
import { bossItemRank, bossSpellRank, difficultyOf, evaluateCandidates, meleeMinded, pickByDifficulty, roleOf, type EnIyi } from './ai/evaluate';
import { bossEsya113On } from './bossEsya113Surum';
import { ikiFormPuani } from './ikiForm214';
import { moraDengeOn } from './moraDengeSurum';
import { yz114On } from './yz114Surum';
import { aiKip, upcastLevels, Y114 } from './yz114';
import { guardFactor, spellImmuneTo, sufficientSlot } from './bossSavunma';
import aiRoles from '../../data/yz-roller.json';
import { bonusPoolCands } from './ai/behaviors';
import { aiStats, iyimserOnizleme, previewCommand } from './ai/preview';
import { kalan100On } from './kalan100Surum';
import { yzDashOn } from './yzDashSurum';
import { nefesSec } from './ai/nefesSec';
import { sarjBekler } from './nefesKip';
import { sheetFoe } from './create';
import { izliGizli, karanlikAdimi } from './ai/karanlik194';
import { erteleCikis, lanetAdimi, sisAdimi } from './ai/kucukMotor202';
import { agAdimi, okAdimi } from './ai/ok211';
import { konumAdimi } from './ai/esya212';
import { aramaAdimi, bulduYaklas, gizlenAdimi, menzilOf, siperYeri, uzakci, type GizliAraclari } from './ai/gizli191';
import { yz121On } from './yz121Surum';
import { kenarMi, yeniOzel } from './yeniImzaCore';
import { SAVUNMA, sakinCuggul } from './cuggulCore';
import { temizlikOn } from './temizlikSurum';
import { cmpCode } from '../rules/order';
import { areaNeedsSight } from './seenTargets';
import { matrisOn } from './matrisSurum';
import { cevre166, uzak166 } from './mesafe166';
import { ayak169, govde169On, nesneUzak169, uzak169, yakinCapalar169 } from './govde169';

const noRoll = YARIM;
/** Görev YZ-HIZ: varsayımsal konum durumu (`at`) → türediği durum (yalnız bu yaratığın yeri ve irtifası farklı). */
const tabanDurum = new WeakMap<BattleState, BattleState>();
const ctxOf = (c: Combatant): CommandContext =>
  c.side === 'enemies' || c.civilian ? { playerId: 'gm', isGm: true } : { playerId: c.ownerId, isGm: false };
/**
 * Görev DUSMAN-KAGIT-1: sınıf özelliği sezgileri kâğıt düşmanı (`sheetFoe`) parti üyesi gibi oynar; harita/hedef
 * sezgileri (sızma, çadır, hedef koşucusu, uyuyan ejderha) tarafa bağlı kalır.
 */
/** Sınıf özelliği sezgilerinin kapısı: parti ya da kâğıt düşman (kâğıt düşman yoksa eski `side === 'party'`). */
// Görev YOLDAS-DUDUK (215+): düdükle çağrılan yoldaş canavar gibi oynar (saldırı, Multiattack, nefes, yetenek); 214 ve altında yoldaş
// karakter dalına düşüyor, kâğıt silahı olmadığı için hiç saldırmıyordu.
const pcSide = (c: Combatant): boolean => (c.side === 'party' && !cagriliYoldas(c)) || sheetFoe(c);
/** Büyüyle ya da güçle çağrılan sıradan yaratık (yoldaş değil). */
const siradanCagri = (c: Combatant): boolean => !!c.summon && !cagriliYoldas(c);
/**
 * Y2 G2: aynı durumda aynı komutun deneme sonucu önbellekte (durum değişmez nesne; `noRoll` deterministik): karar
 * içinde ve ardışık kararlarda (metamagic, Usta ileri bakışı, hareket yeri taraması) tekrar eden `execute` çağrıları.
 */
const tryCache = new WeakMap<BattleState, Map<string, ReturnType<typeof execute>>>();
/** Görev YZ-HIZ: taban durum başına, hiçbir yerden işe yaramayan (bağışık hedefe boş) saldırılar. */
const bosBellek = new WeakMap<BattleState, Set<string>>();
const tryKey = (actor: Combatant, cmd: Command): string => `${actor.side}|${actor.civilian ? 1 : 0}|${actor.ownerId}|${JSON.stringify(cmd)}`;
const tryCmd = (state: BattleState, actor: Combatant, cmd: Command, suz: { alan?: AlanSuzgec; siper?: AlanSuzgec; saldiri?: SaldiriSuzgec; zemin?: ZeminSuzgec } = {}, k = tryKey(actor, cmd)) => {
  let m = tryCache.get(state);
  if (!m) { m = new Map(); tryCache.set(state, m); }
  const hit = m.get(k);
  aiStats.tries++;
  if (hit) return hit;
  aiStats.tryMisses++;
  // Görev YZ-HIZ: yer taramasında bu saldırı başka bir yerden denenip yer değişince değişmeyen nedenle boş çıktıysa yeniden denenmez.
  const taban = cmd.type === 'attack' && yzHiz.acik ? tabanDurum.get(state) : undefined;
  if (taban && bosBellek.get(taban)?.has(k)) { const yok = { ok: false as const, error: 'yz170' }; m.set(k, yok); return yok; }
  // MAHSER-YOL-A PR3b: canavar tabanlı boss (170'in süzgecinden geçen) bir saldırı yapabiliyorken dostuna destek için hamle harcamaz.
  const calis = () => nedensizDene(() => execute(state, cmd, ctxOf(actor), noRoll));
  let r = tabanDestek(state, actor, cmd) ? { ok: false as const, error: TABAN_DESTEK } : suz.alan ? alanSuzgeci(suz.alan, calis) : suz.siper ? alanSuzgeci(suz.siper, calis, false) : suz.saldiri ? saldiriSuzgeci(suz.saldiri, calis) : suz.zemin ? zeminSuzgeci(suz.zemin, calis) : calis();
  // Görev YZ-HIZ: süzgecin bitirdiği deneme komutun kendi sonucu değildir: önbelleğe yazılmaz.
  if (!r.ok && r.error === SUZULDU) return r;
  // Görev YZ-BAGISIKLIK (170+): bağışık hedefe boş saldırı ve bu tur bırakılan yere dönüş yapay zekâ için geçersiz.
  if (r.ok && yzBagisikOn(state) && (geriDonus(actor, cmd) || bosSaldiri(state, actor, cmd, r.events))) {
    if (taban && yerdenBagimsizBos(state, actor, cmd, r.events)) {
      let b = bosBellek.get(taban);
      if (!b) { b = new Set(); bosBellek.set(taban, b); }
      b.add(k);
    }
    r = { ok: false, error: 'yz170' };
  }
  // Görev YZ-DUVAR-ZAMAN (176+, boss profilli kâğıt): durmuş zamanda (son ek tur hariç) Time Stop'u bozan komut geçersiz.
  if (r.ok && state.timeStop && zamaniBozar(state, actor, r.events)) r = { ok: false, error: 'yz176' };
  // Görev MALEK-CAGIRMA (185+): süzülen boss kendi hareketiyle lav, uçurum, asit üstünde ya da partinin ulaşamadığı yerde durmaz.
  if (r.ok && bossSuzulur(actor) && suzulmeDurak(state, actor, r.state.combatants[actor.id]?.pos ?? null)) r = { ok: false, error: 'yz185' };
  m.set(k, r);
  return r;
};
/** Hamle süzülen bossu yasak bir yere mi taşıyor (zaten kötü zemindeyse çıkışı kısıtlanmaz). */
const suzulmeDurak = (state: BattleState, actor: Combatant, to: Offset | null): boolean =>
  !!to && !!actor.pos && (to.col !== actor.pos.col || to.row !== actor.pos.row) && !suzulmeKotuYerde(state, actor) && suzulmeYasak(state, actor, to);
const TABAN_DESTEK = 'Yapay zekâ: saldırabilecekken dostuna destek yok.';
/** Komut dostunu (kendisi dışında) hedefleyen büyü, özellik, eşya ya da Yardım mı ve boss bu tur bir düşmana erişebiliyor mu. */
function tabanDestek(state: BattleState, actor: Combatant, cmd: Command): boolean {
  if (!actor.tabanId || actor.summon || !('actorId' in cmd) || cmd.actorId !== actor.id || !DESTEK.has(cmd.type)) return false;
  const x = cmd as { targetId?: string; targetIds?: string[] };
  const dost = [x.targetId, ...(x.targetIds ?? [])].some((id) => !!id && id !== actor.id && state.combatants[id]?.side === actor.side);
  return dost && tabanSaldirabilir(state, actor);
}
/** Aday listesinden dost desteğini çıkarır (yalnız canavar tabanlı boss; diğerlerinde aynı liste). */
const destekSiz = <T extends { cmd: Command }>(state: BattleState, actor: Combatant, list: T[]): T[] =>
  (actor.tabanId ? list.filter((c) => !tabanDestek(state, actor, c.cmd)) : list);
const DESTEK = new Set<Command['type']>(['cast_spell', 'use_feature', 'use_item', 'help', 'spell_followup', 'steed_action', 'moral_rally', 'stabilize']);

/**
 * Kuyruk K48 (ev kuralı, basit kural): Karadul. Biçimde değilken menzildeki en güçlü uygun düşmana Büyüleyici Bakış;
 * büyülü düşman varsa (ya da slot kalmadıysa) Örümcek Biçimi; dönüşülen turda büyülü hedef erişimdeyse sürpriz vuruş.
 * Görev KARADUL-BICIM (221+): zorlu savaşta önce Veshrathul Vidua; biçim canı bitene dek bırakılmaz, erişimdeki en zayıf düşmana önce ısırık,
 * sonra bacak darbeleri (elinde yanan alevi atmaz, itmez).
 */
function karadulAi(state: BattleState, actor: Combatant): Command | null {
  const gaze = actor.features?.find((f) => f.key === GAZE_KEY);
  const spider = actor.features?.find((f) => f.key === SPIDER_KEY);
  if (!gaze && !spider) return null;
  const foes = foesOf(state, actor).sort((a, b) => b.hp - a.hp);
  const charmed = foes.filter((f) => f.effects?.some((e) => e.id === `karadul:gaze:${actor.id}`));
  const bonusFree = !actor.economy.bonus;
  if (spider && actor.shape?.spider && actor.traitTurns?.['karadul-transform'] === turnKey(state)) {
    const bite = actor.weaponOptions[0];
    for (const t of charmed) {
      const cmd: Command | null = bite ? { type: 'attack', actorId: actor.id, targetId: t.id, option: bite } : null;
      if (cmd && tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  if (karadulAna(actor) && (!actor.economy.action || actor.economy.attacksLeft > 0)) {
    const zayif = [...foes].reverse();
    for (const option of actor.weaponOptions) for (const t of zayif) {
      const cmd: Command = { type: 'attack', actorId: actor.id, targetId: t.id, option };
      if (tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  const ana = actor.features?.find((f) => f.key === ANA_KEY);
  if (ana && !actor.shape && bonusFree && anaZamani(state, actor)) {
    const cmd: Command = { type: 'use_feature', actorId: actor.id, feature: ana.key };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  if (!actor.shape && gaze && (gaze.type === 'bonus' ? bonusFree : !actor.economy.action) && !charmed.length) {
    for (const t of foes) {
      const cmd: Command = { type: 'use_feature', actorId: actor.id, feature: gaze.key, targetId: t.id };
      if (tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  // Biçimde kalmanın tek nedeni tuzak ısırığı ya da slotsuzluk: tuzak turu değilse ve slot duruyorsa biçimi bırak (büyüye dön).
  const slotsLeft = actor.spellSlots.some((n) => n > 0);
  if (spider && actor.shape?.spider && !karadulAna(actor) && actor.traitTurns?.['karadul-transform'] !== turnKey(state) && slotsLeft && !actor.economy.action) {
    const cmd: Command = { type: 'use_feature', actorId: actor.id, feature: spider.key };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  if (!actor.shape && spider && bonusFree && (charmed.length || !slotsLeft)) {
    const cmd: Command = { type: 'use_feature', actorId: actor.id, feature: spider.key };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  return null;
}
/**
 * Kuyruk K50: imza alt sınıf eylemleri (basit kural). Bonus eylemliler bonus boşken; eylemliler yalnızca çok hedefli
 * (2+) ya da kontrol (durum veren) olduğunda. İyileştirme yalnız yaralıya (≤ %60), işaret/bağ zaten varsa tekrarlanmaz.
 */
function imzaAi(state: BattleState, actor: Combatant): Command | null {
  const feats = (actor.features ?? []).filter((f) => f.key.startsWith('imza:'));
  if (!feats.length) return null;
  const allies = Object.values(state.combatants).filter((c) => c.side === actor.side && c.hp > 0 && c.life !== 'dead' && !c.summon?.gone);
  const foes = foesOf(state, actor).sort((a, b) => a.hp - b.hp);
  const wounded = [...allies].filter((c) => c.hp <= c.maxHp * 0.6).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
  for (const f of feats) {
    const spec = IMZA_SPECS[f.key];
    if (!spec) continue;
    if (spec.tur === 'bonus' ? actor.economy.bonus : actor.economy.action) continue;
    // Y1: eylem harcayan imza özellikleri değerlendiricide (büyüyle aynı puanla; `eski:imza` açıklayıcısı).
    if (spec.tur === 'action' && !state.yz?.eski) continue;
    // Kuyruk K54b: özel sezgiseller (slot dursa da; `spec.yz`).
    if (spec.yz) {
      for (const cmd of imzaHintCmds(state, actor, f.key, spec, foes, allies)) if (tryCmd(state, actor, cmd).ok) return cmd;
      continue;
    }
    // Büyücü slotu dururken eylem harcayan imza özelliği büyünün yerine geçmez (Ninni, Zemin Yeniden Yaz, Kuyruklu Yıldız…); havuz hariç.
    if (spec.tur === 'action' && spec.ozel !== 'havuz' && actor.spellSlots.some((n) => n > 0)) continue;
    const marked = (id: string) => Object.values(state.combatants).some((c) => c.effects?.some((e) => e.id === `${id}:${actor.id}`));
    if ((spec.tek || spec.bag) && marked(f.key)) continue;
    let cands: Array<string | undefined> = [undefined];
    if (spec.hedef === 'enemy' || spec.hedef === 'areaEnemies') cands = foes.map((c) => c.id);
    else if (spec.iyilestir) cands = spec.hedef === 'allies' ? (wounded.length >= 2 ? [undefined] : []) : wounded.map((c) => c.id);
    else if (spec.hedef === 'ally' || spec.hedef === 'allyOrSelf') cands = spec.temizle ? allies.filter((c) => c.conditions.some((x) => spec.temizle?.includes(x))).map((c) => c.id)
      : allies.filter((c) => c.id !== actor.id).sort((a, b) => b.hp - a.hp).map((c) => c.id);
    for (const targetId of cands.slice(0, 6)) {
      const cmd: Command = { type: 'use_feature', actorId: actor.id, feature: f.key, ...(targetId ? { targetId } : {}) };
      const r = tryCmd(state, actor, cmd);
      if (!r.ok) continue;
      if (spec.tur === 'action') {
        const hits = new Set(r.events.filter((e) => e.type === 'save_resolved' || e.type === 'effect_added' || e.type === 'healed').map((e) => ('targetId' in e ? e.targetId : '')));
        const control = !!spec.etki && Array.isArray(spec.etki.grants);
        if (hits.size < 2 && !control && spec.ozel !== 'havuz') continue;
      }
      return cmd;
    }
  }
  return null;
}
/**
 * Görev YZ-HIZ: saldırı komutu geçerli mi ve ilk saldırısı hangi koşullarda (kip, siper, otomatik ıska): zar, hasar, tepki ve komut
 * sonu hesaplanmadan. Yalnız yanıt tam çalıştırmayla kesin aynıysa; değilse null (çağıran `tryCmd`'ye döner): komut daha önce tam
 * denenmişse, hedef hasar türüne ya da büyüsüz silaha bağışıksa (170+ boş saldırı sorusu olaylara bakar), koruma (Sanctuary), büyü
 * seviyesi bağışıklığı ya da durmuş zaman varken; Multiattack'ta ayrıca büyülü plan ve otomatik ıska olabilecek haritada.
 */
const onCache = new WeakMap<BattleState, Map<string, SaldiriOnu>>();
const ON_TUR = new Set<Command['type']>(['attack', 'cast_spell', 'monster_attack', 'multiattack']);
function saldiriOnu(state: BattleState, actor: Combatant, cmd: Command): SaldiriOnu | null {
  if (!yzHiz.acik || !ON_TUR.has(cmd.type) || state.timeStop) return null;
  const x = cmd as { targetId?: string; targetIds?: string[]; plan?: MultiStep[] };
  for (const id of [x.targetId, ...(x.targetIds ?? []), ...(x.plan ?? []).map((s) => s.targetId)]) {
    const t = id ? state.combatants[id] : undefined;
    if (t && t.side !== actor.side && (t.effects?.some((e) => e.sanctuary) || (cmd.type === 'cast_spell' && t.buyuSeviyeBagisik !== undefined))) return null;
  }
  // Saldırı zarı olmayan büyüde sorulacak bir şey yok.
  if (cmd.type === 'cast_spell' && buyuAdiyla(cmd.spellName)?.mechanics.kind !== 'attack') return null;
  if (cmd.type === 'multiattack' && (cmd.plan?.some((s) => s.spell) || state.map?.zones?.some((z) => zoneSpecOf(z)?.windWall) || mapHasDeepWater(state))) return null;
  const k = tryKey(actor, cmd);
  if (tryCache.get(state)?.has(k)) return null;
  let m = onCache.get(state);
  if (!m) { m = new Map(); onCache.set(state, m); }
  const hit = m.get(k);
  if (hit) return hit;
  let on: SaldiriOnu | null = null;
  const r = tryCmd(state, actor, cmd, { saldiri: (o) => {
    const t = state.combatants[o.targetId];
    if (!t || t.side === actor.side || t.buyusuzSilah === 'bagisik' || (!!o.damageType && tureBagisik(state, actor, t, o.damageType))) return false;
    on = o;
    return true;
  } }, k);
  if (!on || r.ok || r.error !== SUZULDU) return null;
  m.set(k, on);
  return on;
}

/** CILA: komut yapılabilir ve boşa gitmez (rüzgâr duvarından geçen menzilli saldırı otomatik ıskalar). */
const worthIt = (state: BattleState, actor: Combatant, cmd: Command): boolean => {
  const on = saldiriOnu(state, actor, cmd);
  if (on) return !on.autoMiss;
  const r = tryCmd(state, actor, cmd);
  return r.ok && !r.events.some((e) => e.type === 'attack_resolved' && !!e.autoMiss);
};

/** Komut yapılabilir mi (`tryCmd(…).ok`; saldırıda zar atılmadan). */
const yapilir = (state: BattleState, actor: Combatant, cmd: Command): boolean => !!saldiriOnu(state, actor, cmd) || tryCmd(state, actor, cmd).ok;

/** Zar ifadesinin ortalaması ("2d6+3" → 10). */
function avg(dice: string | undefined): number {
  if (!dice) return 0;
  if (/^-?\d+$/.test(dice.replace(/\s/g, ''))) return Number(dice.replace(/\s/g, '')); // sabit hasar (Görev F)
  const m = /^(\d+)d(\d+)([+-]\d+)?$/.exec(dice.replace(/\s/g, ''));
  if (!m) return 0;
  return Number(m[1]) * (Number(m[2]) + 1) / 2 + Number(m[3] ?? 0);
}

/** Saldırılabilir karşı taraf: ayakta, gizlenmemiş, görülen. */
function foesOf(state: BattleState, actor: Combatant): Combatant[] {
  const other = actor.side === 'enemies' ? 'party' : 'enemies';
  const all = Object.values(state.combatants).filter(
    (c) => c.side === other && c.hp > 0 && isTargetable(c) && !hiddenFromTruesight(state, actor, c) && !c.asleep && canSee(state, actor, c) && !(c.summon?.intangible && !c.summon.gone)
      // Görev S4: açık bir sızma hedefi (ulaş, yok et, al) varken parti habersiz düşmana dokunmaz.
      && !(c.unaware && sneaking(state))
      // Görev TEMIZLIK-DND (137+): Old Friend kılığındaki yaratığa asıl dostları dokunmaz (onu tanırlar).
      && !(c.allegiance?.side === actor.side && c.effects?.some((e) => e.sahteDost)),
  );
  // Kuyruk K48 (Karadul, basit kural): dostun büyülediği düşmana (Tatlı Tuzak bekliyor) başka hedef varken dokunulmaz.
  const spared = all.filter((c) => !c.effects?.some((e) => e.id.startsWith('karadul:gaze:') && e.sourceId !== actor.id && state.combatants[e.sourceId]?.side === actor.side));
  return spared.length ? spared : all;
}

/**
 * Kuyruk 41b: 0 HP'de yenilenmeyi bekleyen düşman (Troll): ateş ya da asit hasarı yenilenmeyi keser ve onu öldürür.
 * Partide böyle bir seçenek varsa önce o vurulur (yoksa hedef listesine girmez; başka hasar işe yaramaz).
 */
function finishRegen(state: BattleState, actor: Combatant): Command | null {
  const other = actor.side === 'enemies' ? 'party' : 'enemies';
  const down = Object.values(state.combatants).filter((c) => c.side === other && c.hp <= 0 && c.regenPending && !c.regenBlocked
    && c.life !== 'dead' && isTargetable(c) && !hiddenFromTruesight(state, actor, c) && canSee(state, actor, c));
  for (const t of down) {
    for (const o of partyOptions(actor, t, state)) {
      const type = o.cmd.type === 'attack' ? o.cmd.option.damageType
        : o.cmd.type === 'cast_spell' ? (o.cmd.choice ?? spells.find((s) => s.name === (o.cmd as { spellName: string }).spellName)?.mechanics.damageType) : undefined;
      if (cutsRegen(type) && tryCmd(state, actor, o.cmd).ok) return o.cmd;
    }
  }
  return null;
}

/** Görev S4: açık sızma hedefi (ulaş, yok et, al ve çıkar) var mı. */
const sneaking = (state: BattleState): boolean =>
  !!state.goals && leafGoals(state.goals.list).some((g) => g.kind !== 'defeat' && g.kind !== 'protect' && g.kind !== 'survive' && goalStatus(state, g) === 'open');

function byPriority(actor: Combatant, foes: Combatant[], state?: BattleState): Combatant[] {
  // Kuyruk 43: uzaklık gövdeler arası (`gap`; çok altıgen kapalıyken `distance` ile aynı).
  const d = (c: Combatant) => (actor.pos && c.pos ? (state ? gap(state, actor, c) : distance(actor.pos, c.pos)) : 0);
  // Yakalayan önce yakaladığına vurur (kaçmasın; Restrained ise avantajlı).
  const held = (c: Combatant) => (c.grapple?.by === actor.id ? 0 : 1);
  // Vex işaretli hedef (bir sonraki saldırı avantajlı) öne geçer.
  const vexed = (c: Combatant) => (actor.marks?.some((m) => m.kind === 'vex' && m.targetId === c.id) ? 0 : 1);
  // Çağrılmış yaratık (Görev R3) sahibini korur: sahibine bitişik düşman öne geçer.
  const owner = actor.summon ? state?.combatants[actor.summon.by] : undefined;
  const guard = (c: Combatant) => (owner?.pos && c.pos && adjacentFt(state ? gap(state, owner, c) : distance(owner.pos, c.pos), state) ? 0 : 1);
  // Kuyruk 16 K16D: düşman, hedefi taşıyanı ya da çıkışa en yakın kahramanı (açık ulaş/al-çıkar hedefi varken) önce vurur.
  const runner = state && actor.side === 'enemies' && aiOn(state, 'aiCutRunner') ? objectiveRunner(state) : null;
  const key = (c: Combatant) => (runner?.id === c.id ? 0 : 1);
  // Kuyruk K54b (İnfazcı): hükümlü öne geçer (gizli saldırı fırsatı: yanında dost varsa daha da önde).
  const verdict = (c: Combatant) => (hasImza(actor, 'imza_infazci') && c.effects?.some((e) => e.id === `imza:imza_infazci/verdict:${actor.id}`)
    ? (state && c.pos && Object.values(state.combatants).some((x) => x.id !== actor.id && x.side === actor.side && x.hp > 0 && x.pos && adjacentFt(gapYz(state, x, c), state)) ? 0 : 1) : 2);
  return [...foes].sort((a, b) => key(a) - key(b) || held(a) - held(b) || verdict(a) - verdict(b) || vexed(a) - vexed(b) || guard(a) - guard(b) || d(a) - d(b) || a.hp / a.maxHp - b.hp / b.maxHp);
}


/**
 * Görev GOVDE-YZ-157: `at` çapasında duran `actor` ile `f` arası, altıgen (157+ gövdeden `gap`; 156 ve altı çapa–çapa). Tek altıgenli
 * iki yaratıkta ikisi aynı.
 */
function gapFromSpot(state: BattleState, actor: Combatant, at: Offset, f: Pick<Combatant, 'size' | 'pos'>): number {
  if (!f.pos) return Infinity;
  if (!govdeYzOn(state)) return distance(at, f.pos);
  return gap(state, { size: actor.size, pos: at, riding: actor.riding } as Pick<Combatant, 'size' | 'pos' | 'riding'>, f);
}

/** Görev GOVDE-YZ-157: iki yaratık arası, altıgen (157+ gövdeden; 156 ve altı çapa–çapa). */
function gapYz(state: BattleState, a: Combatant, b: Combatant): number {
  if (!a.pos || !b.pos) return Infinity;
  return govdeYzOn(state) ? gap(state, a, b) : distance(a.pos, b.pos);
}
/** Düşmanın saldırı komutları, öncelik sırasıyla. */
function monsterCommands(actor: Combatant, targetId: string, mapped = false): Command[] {
  const ready = actor.attacks
    .map((a, i) => ({ a, i }))
    .filter(({ a, i }) => a.damageDice !== undefined && !sarjBekler(actor, i))
    // Haritalı savaşta alanlı saldırı (nefes, koni, çizgi) hedef altıgeniyle ayrıca seçilir (`areaAttack`; Görev R4).
    .filter(({ a }) => !(mapped && a.area));
  const breath = ready.filter(({ a }) => a.recharge !== undefined && a.save !== undefined);
  const rest = ready.filter(({ a }) => !(a.recharge !== undefined && a.save !== undefined));
  return [
    ...breath.map(({ i }) => ({ type: 'monster_attack', actorId: actor.id, targetId, attackIndex: i }) as Command),
    ...(actor.multiattack ? [{ type: 'multiattack', actorId: actor.id, targetId } as Command] : []),
    ...rest.map(({ i }) => ({ type: 'monster_attack', actorId: actor.id, targetId, attackIndex: i }) as Command),
  ];
}

/**
 * Bilinen ve slotu olan büyüler; konsantre olan yeni konsantrasyon büyüsü yapmaz. Yapay zekâ slot seviyesi
 * yazmaz: büyü en düşük uygun slotla (Favored Enemy'de slotsuz) atılır (Görev N).
 */
function castable(actor: Combatant) {
  // Görev K9d: eğitimsiz zırh büyüyü engeller.
  if (actor.effects?.some((e) => e.noCast)) return [];
  return actor.spellNames
    .map((n) => buyuAdiyla(n))
    .filter((s): s is NonNullable<typeof s> => s !== undefined)
    .filter((s) => !(s.concentration && actor.concentration))
    // Tepki büyüleri (Shield, Counterspell, Hellish Rebuke, Feather Fall) tetikle yapılır (Görev R1).
    .filter((s) => s.castingTime !== 'reaction')
    // Çağırma büyülerini yapay zekâ yapmaz (Görev R3: çağrılan birimi yalnızca oynatır); ritüel savaşta yapılmaz.
    .filter((s) => s.mechanics.kind !== 'summon' && s.castingTime !== 'ritual')
    // Kuyruk 40: "çalışmıyor" büyüler savaşta yapılamaz.
    .filter((s) => !s.mechanics.unsupported)
    // Kuyruk G6: savaş dışı ilan edilen büyüler (Animal Shapes, Enhance Ability) yapay zekâda yok.
    .filter((s) => !s.mechanics.battleHidden)
    .filter((s) => s.level === 0 || actor.spellSlots.slice(s.level - 1).some((n) => n > 0)
      || freeCast(actor, s.name));
}

/** Sneak Attack'ın tutacağı saldırıysa ortalama ek hasar. */
function sneakBonus(state: BattleState, actor: Combatant, cmd: Command): number {
  if (actor.sneakAttackDice === 0 || cmd.type !== 'attack') return 0;
  const target = state.combatants[cmd.targetId];
  const on = saldiriOnu(state, actor, cmd);
  if (on && target) return canSneak(state, actor, target, cmd.option, on.mode) ? actor.sneakAttackDice * 3.5 : 0;
  const r = tryCmd(state, actor, cmd);
  const ev = r.ok ? r.events.find((e) => e.type === 'attack_resolved') : undefined;
  if (!target || ev?.type !== 'attack_resolved') return 0;
  return canSneak(state, actor, target, cmd.option, ev.mode) ? actor.sneakAttackDice * 3.5 : 0;
}

/** Partinin bir hedefe karşı seçenekleri ve ortalama hasar tahmini (yüksekten düşüğe). */
function partyOptions(actor: Combatant, target: Combatant, state?: BattleState): Array<{ cmd: Command; score: number }> {
  const out: Array<{ cmd: Command; score: number }> = [];
  for (const o of actor.weaponOptions) {
    // Silah ustalığı: ortalama hasara verideki öncelik puanı eklenir (data/class-features.json "masteries" ai).
    const mastery = o.mastery ? masteryMechanic(o.mastery)?.ai ?? 0 : 0;
    // Yan el: bu saldırı Light ek saldırısını açıyorsa (yan el silahından farklı Light silah) onun ortalama hasarı da sayılır.
    const off = actor.offHandOption;
    const opens = !!off && !!o.light && o.weaponId !== off.weaponId && !actor.economy.offhandUsed && (!!actor.nickOffhand || !actor.economy.bonus);
    // K13: Attack eylemi pact silahıyla başlarsa Thirsting Blade'in ek saldırıları da gelir.
    const pactExtra = o.pact && actor.economy.attacksLeft <= 0 ? Math.max(0, (actor.pactAttacks ?? 0) - actor.attacksPerAction) * avg(o.damage) : 0;
    // Görev BOSS-ATOLYESI (124+): büyüsüz silaha bağışık/dirençli hedefe büyüsüz silahın puanı 0 / yarı (büyülü silah öne geçer).
    // Görev MAHSER-YOL-A PR2: imza silahının ek zarı ve hedefin Elmas Kabuk'u (yalnız onlarda; başka hedefte çarpan 1).
    // Görev HEX-TAKIM (214): iki formlu silahın ek zarları; sarmalı çözecek satır geriye düşer.
    const imzaEk = imzaEkOrt(o.weaponId) + (o.ikiForm ? ikiFormPuani(state, actor, target, o, damageProfile(target), aiData.hexTakim.birakma) : 0);
    // ELDIVEN-AILESI (234+): eldivenli savaşçıda silahların taşı da puana girer (yumruk ile elindeki silah aynı ölçüyle).
    const tas = eldivenPuani(actor, () => itemHitsFor(actor, o, target));
    const base = (avg(o.damage) + imzaEk + tas + mastery + pactExtra + (opens && off ? avg(off.damage) : 0)) * (state ? guardFactor(state, actor, target, o) : 1) * kabukPayi(target, avg(o.damage) + imzaEk, o.damageType);
    out.push({ cmd: { type: 'attack', actorId: actor.id, targetId: target.id, option: o }, score: regenCuttable(target) && cutsRegen(o.damageType) ? base * REGEN_CUT : base });
  }
  for (const s of castable(actor)) {
    const m = s.mechanics;
    if (s.area || !m.damage || (m.kind !== 'attack' && m.kind !== 'auto' && m.kind !== 'save')) continue;
    if (s.level > 0 && target.hp < 12) continue; // slotu küçük hedefe harcama
    // Görev BOSS-ATOLYESI (124+): büyü seviyesi bağışıklığına takılan büyü (yukarı slot adayı `withUpcast`'te).
    if (state && (spellImmuneTo(state, target, actor.side, s.level) || yutulur(state, target, actor.id, s.level, { ad: s.name }))) continue;
    // Eldritch Blast'in ışınları seviyeyle; Agonizing Blast (Görev WARLOCK) her ışına büyü yeteneği.
    const rays = m.raysByLevel ? 1 + (actor.level >= 5 ? 1 : 0) + (actor.level >= 11 ? 1 : 0) + (actor.level >= 17 ? 1 : 0) : (m as { rays?: number }).rays ?? 1;
    const scale = m.scalesWithLevel && actor.level >= 5 ? 2 : 1;
    const agon = actor.cantripMods?.[s.name]?.ability ? Math.max(0, actor.spellMod) : 0;
    // Görev SORCERER: seçilebilen hasar türünde hedefe en çok işleyeni (eşitse verideki tür).
    const choice = m.damageChoices ? bestChoice(m.damageChoices, m.damageType, target) : undefined;
    const base = ((avg(m.damage) + agon) * rays * scale + s.level) * kabukPayi(target, (avg(m.damage) + agon) * (m.raysByLevel ? 1 : scale), choice ?? m.damageType);
    // Görev K13B: suda duran hedefe ateş buhar bırakır (1 tur yoğun örtü: hedef görülmez, dostların saldırıları
    // dezavantajlı); hedefi öldürmeyecekse puan yarıya iner (yine de en iyi seçenekse atılır).
    const fire = (choice ?? m.damageType) === 'fire';
    const steam = !!state && fire && surfacesReact(state) && ayak169(state, target).some((h) => isWater(state, h)) && avg(m.damage) * rays * scale < target.hp;
    const regen = regenCuttable(target) && cutsRegen(choice ?? m.damageType) ? REGEN_CUT : 1;
    out.push({ cmd: { type: 'cast_spell', actorId: actor.id, spellName: s.name, targetId: target.id, ...(choice ? { choice } : {}) },
      score: (steam ? base * STEAM_PENALTY : base) * regen });
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Görev YZ-DUVAR-ZAMAN (hız; boss profilli kâğıt): alanın boyu + 1 altıgen içinde ikiden az düşman (alan iki düşmanı kapsayamaz). */
const azDusman = (state: BattleState, actor: Combatant, foes: Combatant[], yer: Pick<Combatant, 'size' | 'pos'>, boyFt: number): boolean =>
  boss176(state, actor) && foes.filter((f) => f.pos && gap(state, yer, f) <= Math.floor(ftToHex(boyFt, state)) + 1).length < 2;
/**
 * Görev YZ-DUVAR-ZAMAN (hız; karar aynı, boss profilli kâğıt): noktadan çıkan alan büyüsü bu altıgende `areaSpell` koşulunu yalnız
 * geometriyle karşılamıyor mu: alana giren karşı taraf ikiden az (kesin üst sınır; görülmeyen ve masum da sayılır). Alandaki dosta
 * bakılmaz: Careful Spell, irtifa ya da görüş onu koruyabilir, kararı motor verir.
 */
function bosAlan(state: BattleState, actor: Combatant, s: Spell, aim: Offset): boolean {
  if (!state.map || !boss176(state, actor) || s.area?.origin !== 'point' || s.area.shape === 'wall') return false;
  const m = mechanicsAt(state, s);
  if (m.freeShape || m.cloud || m.multiPoint) return false;
  const p = pickArea(state, actor, areaOfMechanics(m, s.area) ?? s.area, s.rangeFt, aim, 'büyü');
  return 'ok' in p || p.reached.filter(({ c }) => c.side !== actor.side).length < 2;
}

/**
 * Görev YZ-HIZ: varsayımsal yer taramasında (`at`) yalnız büyücünün yeri değişir. Noktadan çıkan alanın altıgenleri, siperi ve
 * etkilediği öteki yaratıklar büyücünün yerinden bağımsızdır; yapımda kimseye save attırmayan yayılım (83+ Spirit Guardians) da.
 * Bu nedenlerle elenen nişan aynı taban durumda her yerden elenir: küme taban durum ve yaratık başına (`büyü|nişan`).
 * Yere bağlı olabilecek büyülerde (görüş isteyen, duvar, serbest şekil, çok nokta, bulut, büyücüyle yürüyen alan) null.
 */
const sabitRet = new WeakMap<BattleState, Map<string, Set<string>>>();
function sabitAlan(state: BattleState, actor: Combatant, s: Spell): Set<string> | null {
  if (!yzHiz.acik || !state.map || !s.area || state.combatants[actor.id]?.traits !== actor.traits) return null;
  const m = mechanicsAt(state, s);
  const sessiz = m.lingering === 'aura' && s.area.origin === 'self' && matrisOn(state);
  if (!sessiz && (s.area.origin !== 'point' || s.area.shape === 'wall')) return null;
  if (m.freeShape || m.multiPoint || m.cloud || areaNeedsSight(state, s) || state.map.zones?.some((z) => z.anchorId === actor.id)) return null;
  const taban = tabanDurum.get(state) ?? state;
  let t = sabitRet.get(taban);
  if (!t) { t = new Map(); sabitRet.set(taban, t); }
  const k = `${actor.id}|${dostKorur(actor) ? 1 : 0}`;
  let out = t.get(k);
  if (!out) { out = new Set(); t.set(k, out); }
  return out;
}
const dostKorur = (actor: Combatant): boolean => !!actor.traits?.some((x) => x === 'sculpt-spells' || x === 'mm-careful');
/**
 * Alan ikiden az düşmana save attırdı ve başka yaratığa save yok (zincir patlama, sıçrama): yer değişince de böyle. Büyücünün kendi
 * save'i (Counterspell, karşılık) yalnız ret nedenidir, sayılmaz.
 */
function azEtkilenen(state: BattleState, actor: Combatant, events: BattleEvent[]): boolean {
  const alan = events.find((e) => e.type === 'spell_cast' && e.area);
  if (alan?.type !== 'spell_cast' || !alan.area) return false;
  const saves = events.flatMap((e) => (e.type === 'save_resolved' && e.targetId !== actor.id ? [e.targetId] : []));
  // Büyü seviyesine bağışık hedef (`spell_immune`) save atmaz; bağışıklığı büyücünün yerine bakmaz.
  const bagisik = new Set(events.flatMap((e) => (e.type === 'spell_immune' ? [e.targetId] : [])));
  const ids = (alan.area.targetIds ?? []).filter((id) => id !== actor.id && !bagisik.has(id));
  return saves.length === ids.length && saves.every((id) => ids.includes(id)) && saves.filter((id) => state.combatants[id]?.side !== actor.side).length < 2;
}

/**
 * Alan büyüsü: en az iki düşman, hiç müttefik vurmuyorsa (motorda denenerek). Haritasız savaşta
 * yalnızca yayılım (Spirit Guardians: büyücüyle aynı yükseklikteki düşmanlar).
 */
function areaSpell(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  const usable = castable(actor).filter((x) => x.area && x.mechanics.damage && (state.map || x.mechanics.lingering === 'aura'));
  const karsi = Object.values(state.combatants).filter((c) => c.side !== actor.side);
  for (const s of usable.sort((a, b) => b.level - a.level)) {
    // Yaratıktan çıkan koni ve çizgi (Görev R4): en çok düşmanı kapsayan, dost vurmayan yön. Noktadan çıkan alan
    // (Fireball, Acid Splash) eskisi gibi aşağıda düşmanların altıgenine (akıllı nokta araması kapalı; DECISIONS.md).
    if (state.map && s.area && s.area.origin === 'self' && s.area.shape !== 'emanation') {
      if (azDusman(state, actor, foes, actor, s.area.sizeFt)) continue;
      const visible = new Set(foes.map((f) => f.id));
      const best = bestAim(state, actor, s.area, s.rangeFt, (c) => visible.has(c.id), { enAz: 2 });
      if (!best?.aim || best.allies > 0 || best.foes < 2) continue;
      const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: s.name, targetHex: best.aim };
      const r0 = tryCmd(state, actor, cmd);
      // Kuyruk K55: tepkime zinciri (tutuşan gres, patlama, suda yıldırım) dostu yakacaksa seçme.
      // Kuyruk K56: arazi etkisi (tutuşan ot, donan su) dostun altında ya da yanında yüzey bırakacaksa seçme.
      if (r0.ok && !reactionHurtsSide(state, r0.events, actor.side) && !terrainEndangersSide(state, r0.events, actor.side)) return cmd;
      continue;
    }
    // Kuyruk K57 (Meteor Swarm, `multiPoint`): en çok düşmanı kapsayan, dost vurmayan en çok N nokta (açgözlü).
    const multi = state.map ? mechanicsAt(state, s).multiPoint ?? 0 : 0;
    if (multi > 1 && s.area) {
      const pts = multiPointAim(state, actor, s.area, s.rangeFt, foes, multi);
      if (pts) {
        const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: s.name, targetHex: pts[0] as Offset, targetHexes: pts };
        const r = tryCmd(state, actor, cmd);
        if (r.ok && !reactionHurtsSide(state, r.events, actor.side) && !terrainEndangersSide(state, r.events, actor.side)) return cmd;
      }
      continue;
    }
    for (const f of state.map ? foes : foes.slice(0, 1)) {
      const cmd: Command = state.map
        ? { type: 'cast_spell', actorId: actor.id, spellName: s.name, targetHex: f.pos as Offset }
        : { type: 'cast_spell', actorId: actor.id, spellName: s.name };
      if (f.pos && s.area?.origin === 'point' && s.area.shape !== 'wall' && azDusman(state, actor, karsi, f, s.area.sizeFt)) continue;
      if (f.pos && bosAlan(state, actor, s, f.pos)) continue;
      // Görev YZ-HIZ: alanda dost varsa deneme yarıda kesilir (aşağıda zaten elenir); yer değişince değişmeyen ret bir kez hesaplanır.
      const sabit = f.pos ? sabitAlan(state, actor, s) : null;
      const yer = `${s.name}|${s.area?.origin === 'point' ? `${f.pos?.col},${f.pos?.row}` : ''}`;
      if (sabit?.has(yer)) continue;
      const r = tryCmd(state, actor, cmd, !yzHiz.acik ? {} : { alan: (etkilenen, alan) => {
        if (!etkilenen.some((c) => c.side === actor.side)) return false;
        // Korunacak dostlar (Sculpt/Careful Spell) büyücü de alandayken başka seçilir: o ret yere bağlı.
        if (etkilenen.some((c) => c.side === actor.side && c.id !== actor.id) && (!dostKorur(actor) || !alan.some((c) => c.id === actor.id))) sabit?.add(yer);
        return true;
      } });
      if (!r.ok) continue;
      if (sabit && azEtkilenen(state, actor, r.events)) { sabit.add(yer); continue; }
      const hit = r.events.filter((e) => e.type === 'save_resolved').map((e) => (e.type === 'save_resolved' ? e.targetId : ''));
      const sides = hit.map((id) => state.combatants[id]?.side);
      // Görev K13B: alan buhar bırakacaksa (suda ateş) en az üç düşman gerekir (buhar dostların görüşünü de keser).
      const steams = r.events.some((e) => e.type === 'surface_reacted' && e.reaction === 'steam');
      // Kuyruk 19: büyü yapan canavar da kullanır (taraflar büyücüye göre).
      const foeSide = actor.side === 'enemies' ? 'party' : 'enemies';
      if (sides.filter((x) => x === foeSide).length >= (steams ? 3 : 2) && !sides.includes(actor.side) && !reactionHurtsSide(state, r.events, actor.side) && !terrainEndangersSide(state, r.events, actor.side)) return cmd;
    }
  }
  return null;
}

/**
 * Kuyruk K57: çok noktalı alan (Meteor Swarm) için noktalar. Adaylar düşmanların altıgenleri; her adımda henüz kapsanmamış
 * en çok düşmanı ekleyen, hiç dost/masum kapsamayan nokta seçilir (SRD: alanlar birleşir, her yaratık bir kez). Toplam en az
 * iki düşman yoksa null.
 */
export function multiPointAim(state: BattleState, actor: Combatant, area: NonNullable<Spell['area']>, rangeFt: number, foes: Combatant[], max: number): Offset[] | null {
  const foeIds = new Set(foes.map((f) => f.id));
  const cands = foes.flatMap((f) => {
    if (!f.pos) return [];
    const p = pickArea(state, actor, area, rangeFt, f.pos, 'büyü');
    if ('ok' in p) return [];
    if (p.reached.some((x) => x.c.side === actor.side || x.c.civilian)) return [];
    return [{ at: f.pos, ids: p.reached.filter((x) => foeIds.has(x.c.id) && x.c.hp > 0).map((x) => x.c.id) }];
  });
  const covered = new Set<string>();
  const pts: Offset[] = [];
  while (pts.length < max) {
    let best: (typeof cands)[number] | null = null;
    let gain = 0;
    for (const c of cands) {
      if (pts.some((p) => p.col === c.at.col && p.row === c.at.row)) continue;
      const g = c.ids.filter((id) => !covered.has(id)).length;
      if (g > gain) { gain = g; best = c; }
    }
    if (!best) break;
    pts.push(best.at);
    for (const id of best.ids) covered.add(id);
  }
  return covered.size >= 2 ? pts : null;
}

/**
 * Görev BARD (basit kural): hasarsız alan kontrol büyüsü (Hypnotic Pattern, Fear: başarısız save'de durum): konsantre
 * değilken, alanda en az üç düşman ve hiç dost yoksa; düşmanların altıgenlerine nişan.
 */
function controlArea(state: BattleState, actor: Combatant): Command | null {
  if (actor.concentration || !state.map) return null;
  // DENGE-4: en yüksek seviyeli kontrol büyüsü önce (Hypnotic Pattern, Faerie Fire'dan önce); listedeki ilk büyü değil.
  const list = castable(actor).filter((s) => s.area && !s.mechanics.damage && !!s.mechanics.failEffect && s.area.origin !== 'self')
    .sort((a, b) => b.level - a.level);
  for (const spell of list) {
    for (const f of foesOf(state, actor)) {
      if (!f.pos) continue;
      const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: spell.name, targetHex: f.pos, ...spareAllies(state, actor, spell) };
      const r = tryCmd(state, actor, cmd);
      if (!r.ok) continue;
      const ids = r.events.filter((e) => e.type === 'save_resolved').map((e) => (e.type === 'save_resolved' ? e.targetId : ''));
      const sides = ids.map((id) => state.combatants[id]?.side);
      // Denge turu (K20 ölçümü, Drow): aynı büyünün etkisi zaten üstünde olan düşman sayılmaz (dört Drow aynı düşmanlara
      // sırayla Faerie Fire atıp eylemlerini harcıyordu).
      const fresh = ids.filter((id) => state.combatants[id]?.side !== actor.side && !(state.combatants[id]?.effects ?? []).some((x) => x.name === spell.name));
      // Yeni hedef en az üç ve hedeflerin çoğu (yoksa aynı büyünün tekrarı).
      if (fresh.length >= 3 && fresh.length * 2 > ids.length && !sides.includes(actor.side)) return cmd;
    }
  }
  return null;
}

/**
 * CILA (basit kural): kalıcı zemin büyüsü (Entangle, Web, Grease, Spike Growth, Sleet Storm, Stinking Cloud): alanda
 * en az iki düşman, hiç dost yoksa (büyücü `notCaster` ya da yalnızca düşmanlara işleyen alanda sayılmaz); düşmanların
 * altıgenlerine nişan, en çok düşman kapsayan. Görüş/örtü alanları (Fog Cloud, Darkness, Silence) ve duvar yapılmaz.
 */
/** Kuyruk S2 (sürüm 41, Plant Growth `excludable`): dostların altıgenleri alanın dışında bırakılır. */
function spareAllies(state: BattleState, actor: Combatant, spell: (typeof spells)[number]): { excludeHexes?: Offset[] } {
  if (ruleVersion(state) < 41 || !mechanicsAt(state, spell).excludable) return {};
  const hexes = Object.values(state.combatants).filter((c) => c.side === actor.side && c.hp > 0 && c.pos).map((c) => c.pos as Offset);
  return hexes.length ? { excludeHexes: hexes } : {};
}

/**
 * Kuyruk K66b (sürüm 50): Earthquake'in yapı çöküşü (`quakeForecast`): dostu (ya da masumu) vuracak çöküş varsa `null`
 * (büyü seçilmez), yoksa çöküşün vuracağı ve alanın dışında kalan düşman sayısı (alanın içindekiler zaten sayılır: 0).
 */
export function quakeCollapseValue(state: BattleState, actor: Combatant, spell: (typeof spells)[number], hexes: Offset[]): number | null {
  const spec = mechanicsAt(state, spell).zone?.structures;
  if (!spec || ruleVersion(state) < 50) return 0;
  const f = quakeForecast(state, actor, hexes, spec);
  if (f.friends.length) return null;
  const keys = new Set(hexes.map((h) => `${h.col},${h.row}`));
  return f.foes.filter((c) => c.pos && !ayak169(state, c).some((h) => keys.has(`${h.col},${h.row}`))).length;
}

/**
 * Görev YZ-HIZ: alan büyüsü yapılabiliyorsa kuracağı alanın altıgenleri (yoksa null): alan kurulup save'leri, tepkileri ve komut sonu
 * hesaplanmadan. Sonucu tam denemenin olayları belirleyebiliyorsa (alandaki hasara bağışık düşman, büyü seviyesi bağışıklığı, durmuş zaman)
 * tam denenir.
 */
function kurulacakZemin(state: BattleState, actor: Combatant, cmd: Command): Offset[] | null {
  const bulunan: { hexes?: Offset[] } = {};
  const ucuz = yzHiz.acik && !state.timeStop && !Object.values(state.combatants).some((c) => c.side !== actor.side && c.buyuSeviyeBagisik !== undefined);
  const r = tryCmd(state, actor, cmd, !ucuz ? {} : { zemin: (hexes) => {
    for (const c of Object.values(state.combatants)) {
      if (c.side === actor.side || !c.pos || !touchesHexes(state, c, hexes)) continue;
      const p = profileIn(state, c, true, actor);
      if (p.immuneAll || p.immunities.length || c.buyusuzSilah) return false;
    }
    bulunan.hexes = hexes;
    return true;
  } });
  if (bulunan.hexes) return bulunan.hexes;
  const made = r.ok ? r.events.find((e) => e.type === 'zone_created') : undefined;
  return made?.type === 'zone_created' ? made.zone.hexes : null;
}

/**
 * Görev YZ-HIZ: noktaya kurulan kalıcı alanın (duvar, kafes, seçmeli alan, çöken yapı dışında) altıgenleri, içindeki düşmanlar ve
 * büyücü dışındaki dostlar büyücünün yerinden bağımsız: taban durum ve yaratık başına bir kez.
 */
interface SabitZemin { hexes: Offset[]; deger: boolean; dusman: number; dost: boolean; kendi: boolean }
const sabitZeminler = new WeakMap<BattleState, Map<string, Map<string, SabitZemin>>>();
function sabitZemin(state: BattleState, actor: Combatant, s: Spell): Map<string, SabitZemin> | null {
  if (!yzHiz.acik || s.area?.origin !== 'point' || s.area.shape === 'wall') return null;
  const m = mechanicsAt(state, s);
  if (m.freeShape || m.excludable || m.wallPath || m.zone?.cage || m.zone?.structures || m.zone?.anchorSelf || state.map?.zones?.some((z) => z.anchorId === actor.id)) return null;
  const taban = tabanDurum.get(state) ?? state;
  let t = sabitZeminler.get(taban);
  if (!t) { t = new Map(); sabitZeminler.set(taban, t); }
  let out = t.get(actor.id);
  if (!out) { out = new Map(); t.set(actor.id, out); }
  return out;
}

function zoneSpell(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  if (!state.map) return null;
  const usable = castable(actor).filter((x) => x.area && x.mechanics.zone && x.mechanics.kind !== 'summon' && !x.mechanics.zone.windWall
    && (x.mechanics.zone.save || x.mechanics.zone.damage));
  let best: { cmd: Command; foes: number } | null = null;
  for (const s of usable) {
    const z = s.mechanics.zone;
    for (const f of foes) {
      if (!f.pos) continue;
      const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: s.name, targetHex: f.pos, ...spareAllies(state, actor, s) };
      // Görev YZ-HIZ: alan bu taban durumda daha önce kurulduysa altıgenleri aynı: seçilemeyecek nişan denenmez.
      const once = sabitZemin(state, actor, s);
      const yer = `${s.name}|${f.pos.col},${f.pos.row}`;
      const hazir = once?.get(yer);
      if (hazir && (!hazir.deger || hazir.dost || (best && hazir.dusman <= best.foes) || (hazir.kendi && touchesHexes(state, actor, hazir.hexes)))) continue;
      const hexes = kurulacakZemin(state, actor, cmd);
      if (!hexes) continue;
      const inside = Object.values(state.combatants).filter((c) => c.hp > 0 && c.pos && !c.summon?.intangible
        && touchesHexes(state, c, hexes));
      const foesIn = inside.filter((c) => c.side !== actor.side && !c.civilian);
      // Kuyruk K66b (sürüm 50, Earthquake): çökecek yapıların vuracağı dost varsa seçilmez; vuracağı düşmanlar sayılır.
      const collapse = quakeCollapseValue(state, actor, s, hexes);
      if (collapse === null) continue;
      const enemies = foesIn.length + collapse;
      const friends = inside.filter((c) => (c.side === actor.side || c.civilian) && !(z?.notCaster && c.id === actor.id) && z?.targets !== 'enemies').length;
      // Görev DRUID: hasar veren alan (Moonbeam) tek güçlü (20+ HP) düşmana da.
      const worth = enemies >= 2 || (!!z?.damage && foesIn.some((c) => c.hp >= 20));
      // Kuyruk Y1: yalnız ölçümde (`yz.deprem`) Earthquake dost varken de (en az 2 düşman). Varsayılan: alanda dost yok.
      const loose = !!state.yz?.deprem && s.id === 'earthquake' && enemies >= 2;
      once?.set(yer, { hexes, deger: worth, dusman: enemies, kendi: !z?.notCaster && z?.targets !== 'enemies',
        dost: z?.targets !== 'enemies' && inside.some((c) => c.id !== actor.id && (c.side === actor.side || c.civilian)) });
      if (worth && (friends === 0 || loose) && (!best || enemies > best.foes)) best = { cmd, foes: enemies };
    }
  }
  return best?.cmd ?? null;
}

/**
 * Control Water girdabı (kural sürümü 84, anahtar açıkken; `k84:girdap`): en çok düşmanı kapsayan, alanda dost (kendisi dahil,
 * masumlar) olmayan düşmanın altıgeni; motorun seçeceği en düşük slotun yarıçapıyla. En az iki düşman ya da 20+ HP'li tek düşman.
 * Değer önceliği `kuralOnceligi['k84:girdap']`.
 */
function whirlpoolCommand(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  if (!state.map || !actor.pos) return null;
  const sp = castable(actor).find((x) => whirlpoolCast(state, x));
  if (!sp) return null;
  const level = actor.spellSlots.findIndex((n, i) => n > 0 && i + 1 >= sp.level) + 1;
  if (level <= 0) return null;
  const { radius } = whirlpoolSize(sp, level, state);
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  let best: { cmd: Command; n: number } | null = null;
  for (const f of foes) {
    if (!f.pos) continue;
    const hexes = withinRange(f.pos, radius, size);
    const inside = Object.values(state.combatants).filter((c) => c.hp > 0 && c.pos && !c.summon?.intangible && !c.offFloor && touchesHexes(state, c, hexes));
    const enemies = inside.filter((c) => c.side !== actor.side && !c.civilian).length;
    if (inside.some((c) => c.side === actor.side || c.civilian) || !(enemies >= 2 || f.hp >= 20)) continue;
    const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: sp.name, targetId: f.id };
    if ((!best || enemies > best.n) && tryCmd(state, actor, cmd).ok) best = { cmd, n: enemies };
  }
  return best?.cmd ?? null;
}

/** Kuyruk K67b: ışık kuralı verisi (`data/yz-roller.json` `isikBuyuleri`). */
const LIGHT_AI = aiRoles.isikBuyuleri as { sira: string[]; uzaklikFt: number };

/** Görmeyen dost–düşman çiftleri (ağırlıklı): `uzaklikFt` içinde dostun gördüğü seviye karanlıksa 2 (görmez), loşsa 1 (Algı −5). */
function blindPairs(state: BattleState, allyIds: string[], side: Combatant['side']): number {
  const foes = Object.values(state.combatants).filter((c) => c.side !== side && !c.civilian && c.pos && c.hp > 0 && !c.offFloor);
  let n = 0;
  const far = hexesWithin(LIGHT_AI.uzaklikFt, state);
  for (const id of allyIds) {
    const a = state.combatants[id];
    if (!a?.pos || a.hp <= 0) continue;
    for (const f of foes) {
      if (uzak169(state, a, f) > far) continue;
      const lv = perceivedLevel(state, a, f.pos as Offset);
      n += lv === 'dark' ? 2 : lv === 'dim' ? 1 : 0;
    }
  }
  return n;
}

/** Büyücünün süren bir ışığı var mı (etki, alan, nesne). */
function ownsLight(state: BattleState, actor: Combatant): boolean {
  const ids = new Set(LIGHT_AI.sira);
  if (Object.values(state.combatants).some((c) => c.effects?.some((e) => e.sourceId === actor.id && (e.light !== undefined || !!e.lightDim) && e.id.startsWith('spells:') && ids.has(e.id.slice(7))))) return true;
  if ((state.map?.zones ?? []).some((z) => z.casterId === actor.id && ids.has(z.spellId))) return true;
  return (state.map?.objects ?? []).some((o) => o.lightBy === actor.id && !!o.lightSpell && ids.has(o.lightSpell));
}

/**
 * Kuyruk K67b (sürüm 51, basit kural `k67:isik`): karanlıkta görmeyen dost (gördüğü düşmanın altıgeni loş ya da karanlık)
 * varken ışık büyüsü bir kez (büyücünün süren ışığı yokken). Büyüler ve sıra `isikBuyuleri`: alan ışıkları (Daylight,
 * Dancing Lights) görmeyenin düşmanlarının üstüne, Light/Continual Flame büyücüye. Komut kuru çalıştırmada görmeyen
 * çiftleri azaltmalı. Darkness'ın taktik kullanımı yok. Değer `kuralOnceligi['k67:isik']`.
 */
function lightCommand(state: BattleState, actor: Combatant, allies: Combatant[]): Command | null {
  if (!state.map || !actor.pos || ruleVersion(state) < 51 || !hasDarkness(state)) return null;
  const known = castable(actor).filter((s) => LIGHT_AI.sira.includes(s.id));
  if (!known.length || ownsLight(state, actor)) return null;
  const ids = allies.map((a) => a.id);
  const before = blindPairs(state, ids, actor.side);
  if (!before) return null;
  const foes = Object.values(state.combatants).filter((c) => c.side !== actor.side && !c.civilian && c.pos && c.hp > 0 && !c.offFloor)
    .sort((a, b) => uzak169(state, actor, a) - uzak169(state, actor, b));
  for (const id of LIGHT_AI.sira) {
    const s = known.find((x) => x.id === id);
    if (!s) continue;
    const m = mechanicsAt(state, s);
    const cmds: Command[] = [];
    if (m.zone) {
      const inRange = foes.filter((f) => hexToFt(uzak166(state, actor, f), state) <= s.rangeFt).map((f) => f.pos as Offset);
      const first = inRange[0];
      if (!first) continue;
      if (m.lightPoints) {
        // Dancing Lights: en yakın düşmandan başlayarak her biri seçilmiş bir ışığın 20 ft içinde, en çok N düşmanın üstü.
        const pts: Offset[] = [first];
        for (const p of inRange.slice(1)) if (pts.length < m.lightPoints && pts.some((q) => danceLinked(q, p, state)) && !pts.some((q) => q.col === p.col && q.row === p.row)) pts.push(p);
        cmds.push({ type: 'cast_spell', actorId: actor.id, spellName: s.name, targetHex: first, targetHexes: pts });
      } else cmds.push({ type: 'cast_spell', actorId: actor.id, spellName: s.name, targetHex: first });
    } else cmds.push({ type: 'cast_spell', actorId: actor.id, spellName: s.name, targetId: actor.id });
    for (const cmd of cmds) {
      const r = tryCmd(state, actor, cmd);
      if (r.ok && blindPairs(r.state, ids, actor.side) < before) return cmd;
    }
  }
  return null;
}

/**
 * Kuyruk Y1 (sürüm 55, kural `y1:isik-tasi`): Dancing Lights yerleştirildikten sonra taşıma. Büyücünün Dancing Lights
 * alanı varken görmeyen dost–düşman çifti kaldıysa ışıklar (`spell_followup` + `targetHexes`, bonus eylem) yeniden
 * düşmanların üstüne: `lightCommand`'ın yerleşim kuralı; birleşik biçimde tek altıgen. Komut görmeyen çiftleri azaltmalı.
 * Değer `kuralOnceligi['y1:isik-tasi']`.
 */
function lightMoveCommand(state: BattleState, actor: Combatant, allies: Combatant[]): Command | null {
  if (!state.map || !actor.pos || ruleVersion(state) < 55 || !hasDarkness(state) || actor.economy.bonus) return null;
  const z = (state.map.zones ?? []).find((x) => x.casterId === actor.id && x.spellId === 'dancing-lights');
  const s = z ? spellOf(z.name.replace(/ \(birleşik\)$/, '')) ?? buyuKimlikle('dancing-lights') : undefined;
  if (!z || !s) return null;
  const ids = allies.map((a) => a.id);
  const before = blindPairs(state, ids, actor.side);
  if (!before) return null;
  const m = mechanicsAt(state, s);
  const inRange = Object.values(state.combatants).filter((c) => c.side !== actor.side && !c.civilian && c.pos && c.hp > 0 && !c.offFloor)
    .sort((a, b) => uzak169(state, actor, a) - uzak169(state, actor, b))
    .filter((f) => hexToFt(uzak166(state, actor, f), state) <= s.rangeFt).map((f) => f.pos as Offset);
  const first = inRange[0];
  if (!first) return null;
  // Ayrı ayrı: ışık sayısı aynı kalır (motor bunu ister); bağlı düşmanlar, eksik kalırsa ilk düşmanın çevresi.
  const count = z.hexes.length;
  const pts: Offset[] = [first];
  const key = (q: Offset) => `${q.col},${q.row}`;
  if (!isCombined(z)) {
    for (const p of inRange.slice(1)) if (pts.length < Math.min(count, m.lightPoints ?? 4) && pts.some((q) => danceLinked(q, p, state)) && !pts.some((q) => key(q) === key(p))) pts.push(p);
    for (const p of neighbors(first, { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length })) if (pts.length < count && !pts.some((q) => key(q) === key(p))) pts.push(p);
  }
  const tries: Command[] = [
    ...(!isCombined(z) && pts.length === count ? [{ type: 'spell_followup', actorId: actor.id, targetId: actor.id, targetHex: first, targetHexes: pts } as Command] : []),
    // Hepsi birlikte ötelenir: ilk ışık ilk düşmanın üstüne.
    { type: 'spell_followup', actorId: actor.id, targetId: actor.id, targetHex: first } as Command,
  ];
  for (const cmd of tries) {
    const r = tryCmd(state, actor, cmd);
    if (r.ok && blindPairs(r.state, ids, actor.side) < before) return cmd;
  }
  return null;
}

/**
 * Kuyruk K66a (sürüm 50, basit kural): Earthquake'in yapıldığı turda yarık yerleştirme (`fissureAim`: dost ve masum içermeyen,
 * en çok düşmanı kesen; dostların düşmana yürüme yolunu kesen hat seçilmez). Değer önceliği `kuralOnceligi['k66:yarik']`.
 */
function fissureCommand(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  const aim = fissureAim(state, actor, foes);
  const b = aim ? fissureBudget(state, actor) : null;
  if (!aim || !b) return null;
  const cmd: Command = { type: 'spell_followup', actorId: actor.id, targetId: b.quake.id, targetHex: aim.at, choice: `fissure:${aim.dir}` };
  return tryCmd(state, actor, cmd).ok ? cmd : null;
}

/**
 * Kuyruk K62-ACIK: panele saldırı: silah seçenekleri ve canavar saldırıları; panelin bağışık olduğu türler elenir, beklenen hasar
 * (zayıflıkta iki kat: Wall of Ice'a ateş) en yüksek ve erişimde olan seçilir.
 */
function panelSaldirisi(state: BattleState, actor: Combatant, z: Parameters<typeof panelId>[0], x: Offset): Command | null {
  const id = panelId(z, x);
  if (!panelOf(state, id)) return null;
  const stats = panelStats(z);
  const d = hexToFt(uzak169(state, actor, x), state);
  const pick = [...actor.weaponOptions, ...actor.attacks.filter((a) => a.damageDice && !a.save && !a.area).map(monsterOption)]
    .filter((o) => !stats.immune.includes(o.damageType ?? 'bludgeoning'))
    .map((o) => ({ o, dmg: avg(o.damage) * (stats.vuln.includes(o.damageType ?? 'bludgeoning') ? 2 : 1) }))
    .sort((a, b) => b.dmg - a.dmg)
    .find(({ o }) => (o.ranged ? d <= (o.range?.[1] ?? 0) : d <= (o.reachFt ?? 5)));
  return pick ? { type: 'attack_object', actorId: actor.id, objectId: id, option: pick.o } : null;
}

/** YZ-DONUK-HAVA (173+): kilitli yaratığın sağ kalacağı en ucuz yol; yapay zekânın yasak saydığı zemin (risk ≥ 50) kapalı. */
const kilitYoluOf = (state: BattleState, actor: Combatant, foes: Combatant[]) =>
  kilitYolu(state, actor, foes, (h) => risk(state, actor, h) >= 50);

/** Kilitli yaratığın yolunu kesen, erişimindeki panele saldırı (kendi tarafının duvarı da). */
function kilitPaneli(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  for (const id of kilitYoluOf(state, actor, foes)?.paneller ?? []) {
    const p = panelOf(state, id);
    const cmd = p && panelSaldirisi(state, actor, p.zone, p.hex);
    if (cmd && tryCmd(state, actor, cmd).ok) return cmd;
  }
  return null;
}

/** YZ-DONUK-HAVA (173+): kilit kırıcı: yolu kesen paneli kırar, yoksa yolun açık kısmında hareketi yettiğince ilerler. */
function kilitAdimi(state: BattleState, actor: Combatant, foes: Combatant[], canAct: boolean): Command | null {
  if (!kilitli(state, actor) || actor.civilian || siradanCagri(actor)) return null;
  const kir = canAct ? kilitPaneli(state, actor, foes) : null;
  if (kir) return kir;
  const yol = kilitYoluOf(state, actor, foes);
  if (!yol?.acik.length) return null;
  const yerler = new Map(reachable(state, actor).filter((s) => s.kind === 'move').map((s) => [hexKey(s.to), s]));
  for (const h of [...yol.acik].reverse()) {
    const yer = yerler.get(hexKey(h));
    const cmd = yer ? firstMove(state, actor, [yer]) : null;
    if (cmd?.type !== 'move') continue;
    const r = tryCmd(state, actor, cmd);
    const ev = r.ok ? r.events.find((e) => e.type === 'moved') : undefined;
    if (ev?.type === 'moved' && yolHasari(state, actor, ev.path).enCok < actor.hp + (actor.tempHp ?? 0)) return guardMove(state, actor, cmd);
  }
  return null;
}

/**
 * Kuyruk Y1 (sürüm 55, kural `y1:duvar`): yolu kesen düşman duvarını açma. Karşı tarafın panelli duvarı (Wall of Ice,
 * Wall of Stone) ya da Wall of Force en yakın düşmana yürüme yolunu kesiyorsa (duvarsız yol en az `DUVAR_FARK` altıgen
 * kısa ya da duvarla yol yok) ve yaratık bu tur hiçbir düşmana saldıramıyorsa: Wall of Force'a Disintegrate (K70), ya da
 * erişimdeki panele silah saldırısı (`attack_object`, panel kimliği). Kuru çalıştırma değeri vermez (panel düşman değil):
 * öncelik `kuralOnceligi['y1:duvar']`. Yeni taktik değil: yolu açmak.
 */
const DUVAR_FARK = 3;
/** Kuyruk K62-ACIK: canavar saldırısı nesne/panel saldırısı seçeneği olarak (`attack_object`). */
const monsterOption = (a: Combatant['attacks'][number]): AttackOption => ({ label: a.name, attackBonus: a.bonus, damage: a.damageDice as string,
  ...(a.damageType ? { damageType: a.damageType } : {}), ranged: !!a.ranged, spell: false, tag: a.name, reachFt: a.reachFt ?? 5, ...(a.range ? { range: a.range } : {}) });
function wallBreakCands(state: BattleState, actor: Combatant, h: { foes: Combatant[]; canAct: boolean; ok: (c: Command) => boolean }): Command[] {
  if (ruleVersion(state) < 55 || !state.map || !actor.pos || !h.canAct || siradanCagri(actor)) return [];
  const kilit = kilitli(state, actor);
  const walls = (state.map.zones ?? []).filter((z) => (kilit || z.side !== actor.side) && (z.spellId === 'wall-of-force' || z.hexes.some((x) => panelOf(state, panelId(z, x)))));
  if (!walls.length) return [];
  const foes = h.foes.filter((c) => c.pos && c.hp > 0);
  if (!foes.length) return [];
  // Bu tur bir düşmana saldırabiliyorsa duvarla uğraşmaz.
  const strikes = foes.some((f) => actor.weaponOptions.some((o) => h.ok({ type: 'attack', actorId: actor.id, targetId: f.id, option: o } as Command)));
  if (strikes) return [];
  // YZ-DONUK-HAVA (173+): kilitli yaratık en yakın paneli değil, en ucuz yolunu kesen paneli kırar (`kilitAdimi`).
  const kir = kilit ? kilitPaneli(state, actor, foes) : null;
  if (kir) return [kir];
  const yolVar = kilit && kilitYoluOf(state, actor, foes) !== null;
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const ids = new Set(walls.map((z) => z.id));
  const open: BattleState = { ...state, map: { ...state.map, zones: (state.map.zones ?? []).filter((z) => !ids.has(z.id)) } };
  const toFoe = (st: BattleState): number => {
    const costs = costsFrom(actor.pos as Offset, size, moveCostFn(st, actor), 60);
    let best = Infinity;
    for (const f of foes) for (const n of govde169On(state) ? yakinCapalar169(state, actor, f, size) : neighbors(f.pos as Offset, size)) best = Math.min(best, costs.get(hexKey(n)) ?? Infinity);
    return best;
  };
  const withWall = toFoe(state);
  const without = toFoe(open);
  if (!Number.isFinite(without) || withWall - without < DUVAR_FARK) return [];
  const out: Command[] = [];
  for (const z of walls) {
    const hexes = [...z.hexes].sort((a, b) => uzak169(state, actor, a) - uzak169(state, actor, b));
    if (z.spellId === 'wall-of-force') {
      const dis = castable(actor).find((s) => mechanicsAt(state, s).destroysForce?.includes('wall-of-force'));
      if (!dis) continue;
      for (const x of hexes) {
        const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: dis.name, targetHex: x };
        if (h.ok(cmd)) { out.push(cmd); break; }
      }
      continue;
    }
    if (yolVar) continue;
    for (const x of hexes.slice(0, 6)) {
      const cmd = panelSaldirisi(state, actor, z, x);
      if (cmd && h.ok(cmd)) { out.push(cmd); break; }
    }
  }
  return out;
}

/** Kuyruk K66a: yarıktaki yaratık tırmanır (hareket yetiyorsa düşmana en yakın kenara çıkar). `kuralOnceligi['k66:tirman']`. */
function fissureClimbCmd(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  const c = fissureClimbCommand(state, actor, foes);
  if (!c) return null;
  const cmd: Command = { type: 'vertical_move', actorId: actor.id, toFt: c.toFt, ...(c.to ? { to: c.to } : {}) };
  return tryCmd(state, actor, cmd).ok ? cmd : null;
}

/**
 * Kuyruk K68b (sürüm 52, basit kural `k68:tirman`): tırmanma hızı olan (Spider Climb…) büyü yapan yaratık, yerdeki bir
 * düşmana bitişikken ve duvara bitişikken yakın dövüş erişiminden çıkacak kadar (en az 10 ft) duvara/tavana tırmanır
 * (hareketin ve tavanın izin verdiği en yükseğe). Uçan ve tırmanan düşmanlar sayılmaz. `kuralOnceligi['k68:tirman']`.
 */
function climbAwayCmd(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  if (ruleVersion(state) < 52 || !actor.pos || !actor.spellNames.length || actor.summon || isAirborne(actor) || !climbs(actor, state)) return null;
  const alt = actor.altitudeFt ?? 0;
  if (alt < 0 || !wallHex(state, actor.pos)) return null;
  const me = actor.pos;
  const melee = foes.filter((f) => f.pos && f.hp > 0 && !isAirborne(f) && (f.altitudeFt ?? 0) <= 0 && adjacentFt(gapFromSpot(state, actor, me, f), state));
  if (!melee.length) return null;
  const left = speedHexes(actor, state) - actor.movementUsed;
  // PR-B3: kalan altıgen → ft, dikey düzey 5 ft'in katına (5 ft ızgarada left * 5).
  const to = Math.min(climbCapFt(state, actor), alt + Math.floor(hexToFt(left, state) / 5) * 5);
  if (to < 10 || to <= alt) return null;
  const cmd: Command = { type: 'vertical_move', actorId: actor.id, toFt: to };
  return tryCmd(state, actor, cmd).ok ? cmd : null;
}

/**
 * Kuyruk K65c (sürüm 49, basit kural): panelli duvar (Wall of Stone/Ice/Force) serbest yolla: büyücüyle en yakın düşman
 * arasına, düşmanlara bakan halka yayı (`wallAim`; dost ve yaratık altıgenine girmez). En az iki düşman 6 altıgen içinde,
 * en yakını en az 3 altıgen uzakta ve büyücüye bitişik düşman yokken. Değer önceliği `kuralOnceligi['k65:duvar']`.
 */
function wallCommand(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  if (!state.map || !actor.pos || ruleVersion(state) < 49 || boss176(state, actor)) return null;
  const close = foes.filter((f) => f.pos && f.hp > 0 && withinFt(uzak166(state, actor, f), 30, state));
  if (close.length < 2 || close.some((f) => uzak166(state, actor, f) < hexesWithin(15, state))) return null;
  for (const s of castable(actor)) {
    const m = mechanicsAt(state, s);
    const wp = wallPathOf(m, state);
    if (!m.pathRules || !wp) continue;
    const path = wallAim(state, actor, s, wp, m.pathRules, foes);
    if (!path || path.length < 4) continue;
    const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: s.name, targetHex: path[0] as Offset, targetHexes: path, choice: 'far' };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  return null;
}

/**
 * Kuyruk K65a (sürüm 49, basit kural): serbest şekilli alan büyüsü (Fire Storm): `freeShapeAim` (en kalabalık düşman
 * grubundan dostsuz en kısa yollarla büyür). En az iki düşman ya da kapsanan düşmanların canı 40+ ise. Değer önceliği
 * `data/yz-roller.json` `kuralOnceligi['k65:firtina']` (7. seviye slot maliyetini aşar; K62 ile aynı).
 */
function freeShapeCommand(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  if (!state.map || !actor.pos || ruleVersion(state) < 49) return null;
  for (const s of castable(actor)) {
    const fs = freeShapeOf(state, s);
    // Kuyruk K65b: Forcecage'in serbest şekli kendi kuralında (`cageSpell`).
    if (!fs || mechanicsAt(state, s).zone?.cage) continue;
    const aim = freeShapeAim(state, actor, s, fs, foes);
    if (!aim || (aim.covered.length < 2 && aim.covered.reduce((n, c) => n + c.hp, 0) < 40)) continue;
    const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: s.name, targetHex: aim.hexes[0] as Offset, targetHexes: aim.hexes };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  return null;
}

/** Görev ZIHIN-ATLAMA-2: yapay zekânın zihin atlama ayarları (`data/yapay-zeka.json` `zihin`). */
const ZIHIN_AI = (aiData as unknown as { zihin: { donCanOrani: number; yerAday: number; zincirBitinceDon: boolean; bedenDegerCarpani: number } }).zihin;

/** Görev ZIHIN-ATLAMA-2: zincir sürebiliyorsa `mind_jump` (motor hedefi seçer; save başarılı ya da tavan doluysa motor reddeder). */
function mindJumpCommand(state: BattleState, actor: Combatant): Command | null {
  if (!zihinSpecOf(state, actor)) return null;
  const cmd: Command = { type: 'mind_jump', actorId: actor.id };
  return tryCmd(state, actor, cmd).ok ? cmd : null;
}

/** Saldırının beklenen hasarı (isabet olasılığı × ortalama zar; kritik yok sayılır). */
function expectedHit(bonus: number, dice: string | undefined, ac: number): number {
  if (!dice) return 0;
  let avg = 0;
  try { const d = parseDice(dice); avg = (d.count * (d.sides + 1)) / 2 + d.bonus; } catch { avg = Number(dice) || 0; }
  const p = Math.min(0.95, Math.max(0.05, (21 - (ac - bonus)) / 20));
  return Math.max(0, avg) * p;
}

/** Konağın şu an yapabildiği en çok hasarlı saldırısı (yalnız asıl dostlarına; motorun kabul ettiği). */
function hostBestAttack(state: BattleState, host: Combatant): { cmd: Command; v: number } | null {
  if (host.economy.action && host.economy.attacksLeft <= 0) return null;
  const allies = Object.values(state.combatants).filter((t) => t.id !== host.id && homeSide(t) === homeSide(host) && !t.civilian && t.hp > 0 && !!t.pos)
    .sort((a, b) => a.hp - b.hp || cmpCode(a.id, b.id));
  let best: { cmd: Command; v: number } | null = null;
  for (const t of allies) {
    const opts: Array<{ cmd: Command; v: number }> = [
      ...host.weaponOptions.map((o) => ({ cmd: { type: 'attack', actorId: host.id, targetId: t.id, option: o } as Command, v: expectedHit(o.attackBonus, o.damage, t.ac) })),
      ...host.attacks.map((a, i) => ({ cmd: { type: 'monster_attack', actorId: host.id, targetId: t.id, attackIndex: i } as Command, v: expectedHit(a.bonus, a.damageDice ?? undefined, t.ac) })),
    ].sort((a, b) => b.v - a.v);
    for (const o of opts) {
      if (best && o.v <= best.v) break;
      if (o.v > 0 && tryCmd(state, host, o.cmd).ok) { best = o; break; }
    }
  }
  return best;
}

/**
 * Görev ZIHIN-ATLAMA-2 (116, basit kural): zihni konaktaki zihin atlayanın turu. Konağın penceresinde önce saldırı (dostlarına en çok
 * beklenen hasar), saldıramıyorsa saldırabileceği en iyi yere yürür; sonra zinciri sürdürür (motor sıradakini seçer). Zincir
 * süremiyorsa: konağın canı azsa ya da atlanacak kimse yoksa bedenine döner; yoksa turu bitirir.
 */
function mindAiStep(state: BattleState, actor: Combatant): Command | null {
  const host = state.combatants[actor.zihin?.konak ?? ''];
  if (!host || !zihinSpecOf(state, actor)) return null;
  const back: Command = { type: 'mind_return', actorId: actor.id };
  if (actor.zihin?.pencere && host.hp > 0) {
    const hit = hostBestAttack(state, host);
    // Görev MORA-DENGE (a): konağın penceresi henüz kullanılmadıysa (turun başı) ve bedenin büyü/eylem turu daha değerliyse önce bedenine
    // döner; bedenin turu biterken zincir yeniden başlar (`mindJumpCommand`). Yalnız YZ kararı.
    if (!host.economy.action && !actor.economy.action && host.movementUsed === 0) {
      const r = tryCmd(state, actor, back);
      if (r.ok) {
        const me = r.state.combatants[actor.id];
        const own = me ? scoredCandidates(r.state, me, false, true).scored[0]?.score ?? 0 : 0;
        if (own > (hit?.v ?? 0) * ZIHIN_AI.bedenDegerCarpani) return back;
      }
    }
    if (hit) return hit.cmd;
    if (!host.economy.action || host.economy.attacksLeft > 0) {
      let go: { sp: Spot; v: number } | null = null;
      const spots = reachable(state, host).filter((sp) => sp.kind === 'move').sort((a, b) => a.cost - b.cost).slice(0, ZIHIN_AI.yerAday);
      for (const sp of spots) {
        const there = at(state, host, sp.to);
        const b = hostBestAttack(there, there.combatants[host.id] as Combatant);
        const v = (b?.v ?? 0) - sp.cost * 0.01;
        if (b && (!go || v > go.v)) go = { sp, v };
      }
      const mv = go ? firstMove(state, host, [go.sp]) : null;
      if (mv) return mv;
    }
  }
  const jump = mindJumpCommand(state, actor);
  if (jump) return jump;
  // Görev MORA-DENGE (a): zincir kesilince bedenine döner (büyü, efsanevi eylem ve tepki bedende); kapalıysa eski kural.
  const low = host.hp <= Math.max(1, Math.floor(host.maxHp * ZIHIN_AI.donCanOrani));
  if (ZIHIN_AI.zincirBitinceDon || low || !nextMindTarget(state, actor)) {
    if (tryCmd(state, actor, back).ok) return back;
  }
  return null;
}

/**
 * Kuyruk K64a (sürüm 48, basit kural): ele geçirme (Ghost Possession): şarjlıysa 5 ft içindeki geçerli hedefe
 * (Humanoid, görülen, bağışık değil, PfEG'siz) kullanır; en çok canı olan önce. Değer önceliği
 * `data/yz-roller.json` `kuralOnceligi['k64:ele-gecir']`. Geçersiz hedefe hiç denemez (eylem boşa gitmez).
 */
function possessCommand(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  const spec = possessSpecOf(state, actor);
  if (!spec || actor.possessing) return null;
  const i = actor.attacks.findIndex((a) => a.name === spec.attack);
  if (i < 0 || sarjBekler(actor, i)) return null;
  const t = foes.filter((f) => !possessionProblem(state, actor, f, spec)).sort((a, b) => b.hp - a.hp || cmpCode(a.id, b.id))[0];
  return t ? { type: 'monster_attack', actorId: actor.id, targetId: t.id, attackIndex: i } : null;
}

/**
 * Kuyruk K62 (sürüm 46, basit kural): Forcecage: en çok canı olan (20+ HP) görünen düşmanı, dost kapsamadan, kutuya kapatır.
 * Değer önceliği `data/yz-roller.json` `kuralOnceligi['k62:kafes']` (7. seviye slot maliyetini aşar).
 */
function cageSpell(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  if (!state.map || ruleVersion(state) < 46) return null;
  let best: { cmd: Command; hp: number } | null = null;
  for (const s of castable(actor)) {
    if (!mechanicsAt(state, s).zone?.cage) continue;
    // Kuyruk K65b (sürüm 49, serbest şekil): kutu (≤ 4 altıgen), sığmazsa kafes (≤ 19): en güçlü düşmanın bütün gövdesi,
    // sınır izin verdikçe bitişik öteki düşmanlar; dost içeren küme kurulmaz (`cageAim`).
    const fs = freeShapeOf(state, s);
    if (fs) {
      const strong = foes.filter((f) => f.pos && f.hp >= 20).sort((a, b) => b.hp - a.hp || cmpCode(a.id, b.id));
      for (const f of strong) {
        for (const choice of ['box', 'cage']) {
          const hexes = cageAim(state, actor, s, freeShapeFor(fs, choice), f, foes);
          if (!hexes) continue;
          const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: s.name, targetHex: hexes[0] as Offset, targetHexes: hexes, choice };
          if (tryCmd(state, actor, cmd).ok) return cmd;
        }
      }
      continue;
    }
    for (const f of foes) {
      if (!f.pos || f.hp < 20 || (best && best.hp >= f.hp)) continue;
      const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: s.name, targetHex: f.pos, choice: 'box' };
      const r = tryCmd(state, actor, cmd);
      const made = r.ok ? r.events.find((e) => e.type === 'zone_created') : undefined;
      if (made?.type !== 'zone_created') continue;
      const inside = Object.values(state.combatants).filter((c) => c.hp > 0 && c.pos && touchesHexes(state, c, made.zone.hexes));
      if (inside.every((c) => c.side !== actor.side && !c.civilian) && inside.some((c) => c.id === f.id)) best = { cmd, hp: f.hp };
    }
  }
  return best?.cmd ?? null;
}

/**
 * Kuyruk K62 (sürüm 46, basit kural): Delayed Blast Fireball: boncuğu en çok düşmanı kapsayan (en az 2 ya da 30+ HP bir),
 * dost kapsamayan noktaya koyar; konsantrasyon sürdükçe başka konsantrasyon büyüsü yapılmaz, böylece patlamaya kadar tutulur.
 * Değer önceliği `data/yz-roller.json` `kuralOnceligi['k62:boncuk']`.
 */
function beadSpell(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  if (!state.map || ruleVersion(state) < 46 || actor.concentration) return null;
  let best: { cmd: Command; n: number } | null = null;
  for (const s of castable(actor)) {
    if (!mechanicsAt(state, s).zone?.bead) continue;
    for (const f of foes) {
      if (!f.pos) continue;
      const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: s.name, targetHex: f.pos };
      const r = tryCmd(state, actor, cmd);
      const made = r.ok ? r.events.find((e) => e.type === 'zone_created') : undefined;
      if (made?.type !== 'zone_created') continue;
      const inside = Object.values(state.combatants).filter((c) => c.hp > 0 && c.pos && touchesHexes(state, c, made.zone.hexes));
      if (inside.some((c) => c.side === actor.side || c.civilian)) continue;
      if ((inside.length >= 2 || f.hp >= 30) && (!best || inside.length > best.n)) best = { cmd, n: inside.length };
    }
  }
  return best?.cmd ?? null;
}

/**
 * Dragonborn Breath Weapon (Görev R4; basit kural): kullanımı varsa, en az iki görünen düşmanı kapsayan ve dost vurmayan
 * koni ya da çizgi (hangisi daha çok düşman kapsıyorsa).
 */
function breathWeapon(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  const bo = breathOf(actor);
  const b = bo?.spec;
  if (!b || !state.map || (!bo.spell && (actor.resources[b.resource] ?? 0) <= 0)) return null;
  const visible = new Set(foes.map((f) => f.id));
  let best: { cmd: Command; foes: number } | null = null;
  for (const s of b.shapes) {
    const aim = bestAim(state, actor, { shape: s.shape, sizeFt: s.sizeFt, origin: 'self', targets: 'all', ...(s.widthFt ? { widthFt: s.widthFt } : {}) }, 0, (c) => visible.has(c.id), { enAz: 2 });
    if (!aim?.aim || aim.allies > 0 || aim.foes < 2 || (best && best.foes >= aim.foes)) continue;
    best = { cmd: { type: 'breath_weapon', actorId: actor.id, shape: s.shape, targetHex: aim.aim }, foes: aim.foes };
  }
  return best && tryCmd(state, actor, best.cmd).ok ? best.cmd : null;
}

/** Ölmekte olan (ya da çok yaralı) müttefiki iyileştir. */
function healAlly(state: BattleState, actor: Combatant): Command | null {
  const heals = castable(actor).filter((s) => s.mechanics.kind === 'heal');
  if (heals.length === 0) return null;
  const hurt = Object.values(state.combatants)
    .filter((c) => c.side === (sheetFoe(actor) ? 'enemies' : 'party') && !c.civilian && !c.summon && c.life !== 'dead' && (c.life === 'dying' || c.hp < c.maxHp * 0.25))
    .sort((a, b) => a.hp - b.hp);
  for (const ally of hurt) {
    // Görev UC-ALT-SINIF (228+): Glargin'e dostun iyileştirmesi işlemez.
    if (yutulur(state, ally, actor.id, Math.min(...heals.map((s) => s.level)))) continue;
    for (const s of heals.sort((a, b) => (a.castingTime === 'bonus' ? -1 : 1) - (b.castingTime === 'bonus' ? -1 : 1))) {
      const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: s.name, targetId: ally.id };
      if (tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  return null;
}

/**
 * Görev YZ-HIZ: alan büyüsünün etkilediği biri 3/4 siper arkasında mı (hasar, tepki ve komut sonu hesaplanmadan). Aynı komutta
 * başka saldırı ya da siperli kurtarma doğabilecekse (hazırlanmış eylem, karşı tarafın hasar veren tepkisi, paket tepkisi ve patlaması,
 * alanda büyücünün tarafından biri, bekleyen ateş topu boncuğu) yanıt yok (null): tam denenir. Büyücünün tarafı zarar görmeyince
 * tepkileri işlemez. "Var" yalnız kalıcı alanda kesin (`AlanSuzgec` `tur`); hepsi bağışıksa komut zaten geçersizdir, tam denenir.
 */
const ZARARSIZ_TEPKI = new Set<string>(['counterspell', 'shield', 'parry', 'halve']);
const ZARAR_TEPKISI = new Set<string>(['hasarAldim', 'banaIsabet', 'dostaIsabet']);
function alanSiperi(state: BattleState, actor: Combatant, cmd: Command): boolean | null {
  if (!yzHiz.acik || cmd.type !== 'cast_spell' || state.timeStop || !buyuAdiyla(cmd.spellName)?.area) return null;
  if (tryCache.get(state)?.has(tryKey(actor, cmd)) || state.map?.zones?.some((z) => z.bead)) return null;
  if (Object.values(state.combatants).some((c) => {
    const kendi = c.side === actor.side;
    return c.readied || (c.imza && c.id !== actor.id) || (!kendi && c.reactions?.some((r) => !ZARARSIZ_TEPKI.has(r.kind)))
      || c.paket?.ozellikler.some((z) => z.ilkeller.some((i) => (i.tur === 'tepki' && !(kendi && ZARAR_TEPKISI.has(String(i.olay)))) || (!kendi && i.patlama !== undefined)));
  })) return null;
  // Süzgeç hiç sorulmadan süzülen büyü Counterspell'le durdurulmuştur: kimseyi etkilemez, siperi de yoktur.
  const bul = { siper: false };
  const r = tryCmd(state, actor, cmd, { siper: (e, _a, s, tur) => {
    if (e.some((c) => c.side === actor.side)) return false;
    bul.siper = s >= 5;
    return s < 5 || (tur !== undefined && e.every((c) => c.buyuSeviyeBagisik === undefined) && e.some((c) => !tur || !tureBagisik(state, actor, c, tur)));
  } });
  return !r.ok && r.error === SUZULDU ? bul.siper : null;
}

/** Eylem kötü koşullarda mı (dezavantajlı saldırı ya da 3/4 siper arkasındaki hedef). */
function poorOdds(state: BattleState, actor: Combatant, cmd: Command): boolean {
  if (cmd.type === 'move' || cmd.type === 'end_turn') return false;
  const siper = alanSiperi(state, actor, cmd);
  if (siper !== null) return siper;
  const on = saldiriOnu(state, actor, cmd);
  if (on && (on.mode === 'disadvantage' || on.cover >= 5)) return true;
  const r = tryCmd(state, actor, cmd);
  if (!r.ok) return false;
  return r.events.some((e) => (e.type === 'attack_resolved' && (e.mode === 'disadvantage' || (e.cover ?? 0) >= 5))
    || (e.type === 'save_resolved' && (e.cover ?? 0) >= 5));
}

/**
 * İtme fırsatı: bitişik düşmanın arkası lav, uçurum, derin batak (saplanır, boğulabilir) ya da
 * en az 20 ft düşüşse ve düşmanın
 * save'ini kaçırma şansı en az %30 ise (DC − en iyi STR/DEX save ≥ 6) onu iter.
 */
function deadlyShove(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  if (!state.map || !actor.pos || actor.civilian) return null;
  // Görev BIYOM-BINEK (224+): kıyısız lava itme öldürücüdür, önce o denenir; kıyıya yanmadan çıkan fırsat sayılmaz.
  const lavda = (f: Combatant): LavSonucu | null => { const to = shoveHex(actor, f, state); const out = to && f.pos ? pushOutcome(state, f, f.pos, to) : null; return to && out?.ok && out.kind === 'lava' ? lavaItilince(state, f, to) : null; };
  const sirali = biyom224On(state) ? [...foes].sort((a, b) => Number(lavda(b) === 'olur') - Number(lavda(a) === 'olur')) : foes;
  for (const f of sirali) {
    const to = shoveHex(actor, f, state);
    if (!to || !f.pos) continue;
    const out = pushOutcome(state, f, f.pos, to);
    if (out.ok && out.kind === 'lava' && lavaItilince(state, f, to) === 'kiyi') continue;
    if (!out.ok || !(out.kind === 'lava' || out.kind === 'chasm' || out.kind === 'bog' || out.kind === 'stairwell'
      || (out.kind === 'fall' && out.fallFeet >= 20))) continue;
    // PR E (206+): itilme korumalı hedefte aynı eşik (avantajlı kurtarmayı %30 kaçırmak için fark 12); 5 ft'i kısalan hiç itilmez.
    if (shoveDc(actor) - Math.max(f.saves.str, f.saves.dex) < (itmeyeDirencli(state, f) ? 12 : 6) || itilmez(state, f) || itmeKisalma(state, f) >= 5) continue;
    const cmd: Command = { type: 'shove', actorId: actor.id, targetId: f.id, effect: 'push' };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  return null;
}

/** Parti komutunun beklenen değeri (ortalama hasar; Sneak Attack dahil). Saldırı olmayan komut 0. */
function commandScore(state: BattleState, actor: Combatant, cmd: Command): number {
  if (actor.tabanId && !actor.summon) return tabanKaba(state, actor, cmd);
  if (cmd.type !== 'attack' && cmd.type !== 'cast_spell') return 0;
  const target = 'targetId' in cmd && cmd.targetId ? state.combatants[cmd.targetId] : undefined;
  if (!target) return 0;
  const same = partyOptions(actor, target, state).find((o) => o.cmd.type === cmd.type
    && (cmd.type === 'attack' ? o.cmd.type === 'attack' && o.cmd.option.label === cmd.option.label
      : o.cmd.type === 'cast_spell' && o.cmd.spellName === cmd.spellName));
  return (same?.score ?? 0) + sneakBonus(state, actor, cmd);
}

/**
 * Görev YZ-DUVAR-ZAMAN (hız; karar aynı): `commandScore`'u eşiğe ulaşabilecek hedefli seçenekler (yer değişince puan değişmez; alan,
 * iyileştirme ve itme komutlarının puanı 0). Bir yerden hiçbiri yapılamıyorsa oradaki en iyi eylem eşiği geçemez, aranmaz.
 * Canavar tabanlı kâğıtta ölçü farklı (`tabanKaba`): null (süzme yok).
 */
function esikSecenekleri(state: BattleState, actor: Combatant, esik: number): Command[] | null {
  if (actor.tabanId && !actor.summon) return null;
  const sneak = actor.sneakAttackDice * 3.5;
  return Object.values(state.combatants).filter((c) => c.id !== actor.id && c.hp > 0)
    .flatMap((t) => partyOptions(actor, t, state).filter((o) => o.score + sneak >= esik).map((o) => o.cmd));
}

/**
 * Şu an yapılabilen en iyi eylem (eski kural zinciri). Y2 G2: (durum, yaratık) başına önbellekte; yaratık durumdaki
 * kaydın kendisi ya da `at` ile kopyası (aynı ekonomi, can, konum) olmalı.
 */
const bestCache = new WeakMap<BattleState, Map<string, Command | null>>();
function bestNow(state: BattleState, actor: Combatant): Command | null {
  const cur = state.combatants[actor.id];
  const same = !!cur && (cur === actor || (cur.economy === actor.economy && cur.hp === actor.hp && cur.movementUsed === actor.movementUsed
    && cur.pos?.col === actor.pos?.col && cur.pos?.row === actor.pos?.row));
  if (!same) return bestNowUncached(state, actor);
  let m = bestCache.get(state);
  if (!m) { m = new Map(); bestCache.set(state, m); }
  if (m.has(actor.id)) return m.get(actor.id) ?? null;
  const r = bestNowUncached(state, actor);
  m.set(actor.id, r);
  return r;
}

/**
 * Görev MAHSER-YOL-A PR2: canavar tabanlı kâğıtta bir eylemin kabaca beklenen hasarı (Attack'ta kalan bütün saldırılar, Multiattack'ta
 * plan). Yer karşılaştırması (`commandScore`) ile seçim aynı ölçüyü kullanır: farklı ölçüyle iki altıgen arasında ileri-geri yürüyordu.
 */
function tabanKaba(state: BattleState, actor: Combatant, cmd: Command): number {
  const vur = (dice: string | undefined, key: string | undefined) => avg(dice) + imzaEkOrt(key);
  if (cmd.type === 'attack') return vur(cmd.option.damage, cmd.option.weaponId) * Math.max(1, actor.economy.attacksLeft || actor.attacksPerAction);
  if (cmd.type === 'monster_attack') return vur(actor.attacks[cmd.attackIndex]?.damageDice, actor.attacks[cmd.attackIndex]?.imzaSilah);
  if (cmd.type === 'multiattack') return (cmd.plan ?? []).reduce((n, st) => { const a = actor.attacks.find((x) => x.name === st.attack); return n + vur(a?.damageDice, a?.imzaSilah); }, 0) || monsterAttackScore(actor);
  if (cmd.type !== 'cast_spell' && cmd.type !== 'monster_ability' && cmd.type !== 'breath_weapon') return 0;
  const r = tryCmd(state, actor, cmd);
  return r.ok ? r.events.reduce((n, e) => n + ((e.type === 'save_resolved' || e.type === 'attack_resolved') && state.combatants[e.targetId]?.side !== actor.side ? e.appliedDamage : 0), 0) : 0;
}

/** Tabanlı kâğıdın saldırı yeri taramasında en çok yer (bitişik ve öteki, ayrı ayrı). */
const TABAN_YER = 24;
/**
 * PR3b + YZ-BAGISIKLIK (170+): bossun bu düşmana boşa gitmeyen bir vuruşu var mı. Ucuz soru ana hasar türüne bakar; hepsi bağışıksa
 * hedef yanındaymış gibi denenir (ek hasar ve Multiattack 170'in kendi süzgecinden geçer). 169 ve altı: her düşman sayılır.
 */
function tabanIseYarar(state: BattleState, actor: Combatant, f: Combatant): boolean {
  if (!yzBagisikOn(state) || actor.weaponOptions.some((o) => !silahaBagisik(state, actor, f, o))) return true;
  const yan = actor.pos ? neighbors(actor.pos as Offset, { cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 })[0] : undefined;
  const taze: Combatant = { ...actor, economy: { ...actor.economy, action: false, attacksLeft: 0 } };
  const st: BattleState = { ...state, combatants: { ...state.combatants, [actor.id]: taze, [f.id]: yan ? { ...f, pos: yan } : f } };
  const komutlar: Command[] = [...actor.weaponOptions.map((option): Command => ({ type: 'attack', actorId: actor.id, targetId: f.id, option })), { type: 'multiattack', actorId: actor.id, targetId: f.id }];
  return komutlar.some((c) => { const r = execute(st, c, ctxOf(taze), noRoll); return r.ok && !bosSaldiri(st, taze, c, r.events); });
}
/**
 * MAHSER-YOL-A pilot: canavar tabanlı kâğıt bu tur güçlü bir saldırı eylemi yapabilir mi: hazır eylem yeteneği (Hellfire) ya da
 * yürüyerek/uçarak erişebileceği (ya da menzilindeki) bir düşman. Kaba soru: kuş uçuşu mesafe, kuru çalıştırma yok.
 */
function tabanSaldirabilir(state: BattleState, actor: Combatant): boolean {
  if (!actor.tabanId || actor.summon) return false;
  const yol = Math.max(0, speedHexes(actor, state) - actor.movementUsed);
  const erisim = Math.max(1, ...actor.weaponOptions.map((o) => Math.floor(ftToHex(o.ranged ? o.range?.[0] ?? 0 : o.reachFt ?? 5, state))));
  return foesOf(state, actor).some((f) => (!state.map || gap(state, f, actor) <= yol + erisim) && tabanIseYarar(state, actor, f)) || (!actor.economy.action && !!abilityCommand(state, actor));
}

/**
 * MAHSER-YOL-A pilot: Abjure Foes'un yeni hedefi var mı: kendi etkisi hiçbir düşmanda sürmüyor, menzilinde Frightened olmayan ve
 * ona bağışık olmayan en az iki düşman (tek düşman kaldıysa bir) var.
 */
function abjureYeni(state: BattleState, actor: Combatant, foes: Combatant[], f: UsableFeature): boolean {
  if (f.effect.kind !== 'abjure') return false;
  const ft = f.effect.rangeFt, id = `${f.key}-${actor.id}`;
  if (Object.values(state.combatants).some((c) => c.side !== actor.side && c.hp > 0 && c.effects?.some((e) => e.id === id))) return false;
  const yeni = foes.filter((c) => (!state.map || withinFt(gap(state, c, actor), ft, state)) && !c.conditions.includes('Frightened') && !effectImmune(state, c, 'Frightened', actor.id));
  return yeni.length >= Math.min(2, foes.length) && yeni.length > 0;
}

/**
 * PR2b (YZ süresi): tabanlı kâğıtta eski kural zincirinin yerine yalnız ucuz soru: buradan silahla (yakın ya da menzilli) hangi
 * düşmana vurulur, yoksa Multiattack. Alan, Hellfire, nefes ve sınıf büyüleri değerlendiricinin kendi adayları (`eski:alan`,
 * `eski:yetenek`, `eski:zemin`…); burada ikinci kez denenmez, yer de değiştirtmez.
 */
function tabanDeneme(state: BattleState, actor: Combatant): Command | null {
  const foes = byPriority(actor, foesOf(state, actor), state);
  const silah = [...actor.weaponOptions].filter((o) => !o.spell).sort((a, b) => Number(!!a.ranged) - Number(!!b.ranged));
  for (const option of silah) for (const t of foes) {
    if (!option.ranged && t.pos && hexToFt(gap(state, actor, t), state) > 15) continue;
    const cmd: Command = { type: 'attack', actorId: actor.id, targetId: t.id, option };
    if (worthIt(state, actor, cmd)) return cmd;
  }
  return multiPlanCommand(state, actor, foes);
}

function bestNowUncached(state: BattleState, actor: Combatant): Command | null {
  if (!actor.tabanId || actor.summon) return bestNowCore(state, actor);
  return tabanDeneme(state, actor);
}

function bestNowCore(state: BattleState, actor: Combatant): Command | null {
  const foes = byPriority(actor, foesOf(state, actor), state);
  const shove = deadlyShove(state, actor, foes);
  if (shove) return shove;
  if (pcSide(actor) && !actor.summon) {
    const heal = healAlly(state, actor);
    if (heal) return heal;
    const cut = finishRegen(state, actor);
    if (cut) return cut;
    const area = areaSpell(state, actor, foes);
    if (area) return area;
    // Kuyruk 19 (görev 3): Power Word Kill (100 HP ve altı) ve Stun (150 HP ve altı), Mass Heal (iki ya da daha çok yaralı dost).
    const pw = powerWordCommand(state, actor, foes);
    if (pw) return pw;
    const zone = zoneSpell(state, actor, foes);
    if (zone) return zone;
    const breath = breathWeapon(state, actor, foes);
    if (breath) return breath;
    if (actor.sneakAttackDice > 0) {
      // Haydut: Sneak Attack'ın tuttuğu hedef öne geçer (eşitse öncelik sırası).
      let best: { cmd: Command; score: number } | null = null;
      for (const t of foes) {
        for (const o of partyOptions(actor, t, state)) {
          if (!worthIt(state, actor, o.cmd)) continue;
          const score = o.score + sneakBonus(state, actor, o.cmd);
          if (!best || score > best.score) best = { cmd: o.cmd, score };
        }
      }
      return best?.cmd ?? null;
    }
    for (const t of foes) {
      for (const o of partyOptions(actor, t, state)) if (worthIt(state, actor, o.cmd)) return o.cmd;
    }
    return null;
  }
  // Kuyruk 19 (srdK19): SRD canavar yetenekleri (bonus eylemler önce; eylemler yalnızca saldırıdan iyiyse).
  const ab = abilityCommand(state, actor);
  if (ab) return ab;
  const area = areaAttack(state, actor);
  if (area) return area;
  // CILA: büyü listesi olan düşman tarafı (çağrılmış ya da Game Master'ın büyücüsü) da zemin büyüsünü kullanır.
  if (actor.spellNames.length > 0 && !actor.summon) {
    const zone = zoneSpell(state, actor, foes);
    if (zone) return zone;
  }
  // Kuyruk 19 (SRD canavar büyüleri): alan büyüsü (en az iki düşman, dost yok), sonra saldırılarından iyiyse tek hedef büyüsü.
  if (actor.monsterId && actor.spellNames.length > 0 && !actor.summon) {
    const areaS = areaSpell(state, actor, foes);
    if (areaS) return areaS;
    const base = monsterAttackScore(actor);
    for (const t of foes) {
      const o = partyOptions(actor, t, state).find((x) => x.cmd.type === 'cast_spell' && worthIt(state, actor, x.cmd));
      if (o && o.score > base) return o.cmd;
    }
  }
  // Kuyruk 19 (srdK19): SRD Multiattack planı (bileşim, yerine nefes/büyü, ek kullanım, saldırılar arasında hedef değişimi).
  const plan = multiPlanCommand(state, actor, foes);
  if (plan && worthIt(state, actor, plan)) return plan;
  for (const t of foes) for (const cmd of monsterCommands(actor, t.id, !!state.map)) if (worthIt(state, actor, cmd)) return cmd;
  return null;
}

/** Görev METIN-DUZELT PR B: saldırının bütün zarlarının ortalaması (ek hasar, ikinci hasar, yutulanın tur hasarı), hedef sayısı ve yutup yutmadığı. */
function planOrt(state: BattleState, actor: Combatant, n: string, dice: string | undefined): { ort: number; hedef: number; yutar: boolean } {
  const mid = formMonsterId(actor);
  const guc = gucOf(state, mid);
  const yut = a2Of(state, mid, n)?.swallow;
  const ek = [...(riderOf(mid, n, ruleVersion(state))?.extra ?? []), ...(guc?.saveEk?.[n] ?? [])].reduce((t, p) => t + avg(p.dice), 0);
  return { ort: avg(dice) + ek + avg(yut?.dice) + avg(yut?.dice2), hedef: guc?.hedefSayisi?.[n] ?? 1, yutar: !!yut };
}

/**
 * Kuyruk 19: Multiattack planı kurar: (1) yerine geçen alan saldırısı (en az iki düşman, dost yok) ya da erişimde düşman
 * yokken yerine geçen büyü; (2) kalan saldırılar her adımda erişimdeki en yüksek ortalamalı saldırı, hedef beklenen
 * hasarla düşünce sıradaki düşmana; (3) ek kullanımlar (erişimdeki ilk düşmana ya da alanın en iyi altıgenine).
 */
function multiPlanCommand(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  const spec = multiSpecOf(state, actor);
  if (!spec || !actor.multiattack || !foes.length) return null;
  const idx = (n: string) => actor.attacks.findIndex((a) => a.name === n);
  const ready = (n: string) => { const i = idx(n); const a = actor.attacks[i]; return a && !sarjBekler(actor, i) ? a : undefined; };
  // Erişim ve boşluk saldırı–hedef başına bir kez (durum değişmiyor; aşağıda her adımda yeniden sorulur).
  const birKez = (fn: (n: string, f: Combatant) => boolean) => {
    const m = new Map<string, boolean>();
    return (n: string, f: Combatant): boolean => { const k = `${n}|${f.id}`; let v = m.get(k); if (v === undefined) { v = fn(n, f); m.set(k, v); } return v; };
  };
  const inReach = birKez((n, f) => { const a = ready(n); return !!a && !a.area && reachOk(state, actor, f, atkReach(a)).ok; });
  const visible = new Set(foes.map((f) => f.id));
  const steps: MultiStep[] = [];
  let left = multiTotal(spec, actor, state);
  for (const r of spec.replace ?? []) {
    if (r.cost > left) continue;
    const a = r.name ? ready(r.name) : undefined;
    if (a?.area && state.map) {
      const best = bestAim(state, actor, a.area, a.area.rangeFt ?? 0, (c) => visible.has(c.id), { enAz: 2 });
      if (best?.aim && best.allies === 0 && best.foes >= 2) { steps.push({ attack: r.name, targetHex: best.aim }); left -= r.cost; break; }
    }
    if (r.spell && !foes.some((f) => (spec.names ?? []).some((n) => inReach(n, f)))) { steps.push({ spell: r.spell, targetId: foes[0]!.id }); left -= r.cost; break; }
  }
  const hpLeft = new Map(foes.map((f) => [f.id, f.hp]));
  // Görev YZ-BAGISIKLIK (170+): bağışık hedefe boş saldırı plana girmez (tek saldırı olarak denenir).
  const bos = birKez((n, f) => {
    if (!yzBagisikOn(state)) return false;
    const cmd: Command = { type: 'monster_attack', actorId: actor.id, targetId: f.id, attackIndex: idx(n) };
    if (saldiriOnu(state, actor, cmd)) return false;
    const r = tryCmd(state, actor, cmd);
    return !r.ok && r.error === 'yz170';
  });
  const per: Record<string, number> = {};
  // Görev METIN-DUZELT PR B (201+): bizim yaratıkların yerine geçen tek hedefli eylemleri (`yerineEnCok`): ulaştığı hedeflerle ortalaması,
  // yerine geçtiği saldırınınkini aşıyorsa, büyükten küçüğe. Yutma sona kalır (yutulan artık vurulamaz).
  const yutma: MultiStep[] = [];
  if (spec.yerineEnCok) {
    const guc = (n: string) => planOrt(state, actor, n, ready(n)?.damageDice);
    const vurus = Math.max(0, ...(spec.names ?? []).filter((n) => foes.some((f) => inReach(n, f))).map((n) => guc(n).ort));
    const aday = (spec.replace ?? []).flatMap((r) => {
      const n = r.name ?? '';
      const a = ready(n);
      if (!a || a.area) return [];
      const kime = foes.filter((f) => inReach(n, f) && !bos(n, f) && yapilir(state, actor, { type: 'monster_attack', actorId: actor.id, targetId: f.id, attackIndex: idx(n) }));
      const g = guc(n);
      return kime.length ? [{ n, f: kime[0]!, cost: r.cost, yutar: g.yutar, v: g.ort * Math.min(kime.length, g.hedef) }] : [];
    }).filter((x) => x.v > vurus).sort((x, y) => y.v - x.v || cmpCode(x.n, y.n));
    let hak = spec.yerineEnCok;
    for (const x of aday) {
      if (x.cost > Math.min(left, hak)) continue;
      left -= x.cost; hak -= x.cost;
      (x.yutar ? yutma : steps).push({ attack: x.n, targetId: x.f.id });
    }
  }
  for (let k = 0; k < left; k++) {
    let best: { n: string; f: Combatant; v: number } | null = null;
    for (const f of foes) {
      if ((hpLeft.get(f.id) ?? 0) <= 0) continue;
      for (const n of spec.names ?? []) {
        if (spec.max?.[n] !== undefined && (per[n] ?? 0) >= spec.max[n]!) continue;
        if (!inReach(n, f) || bos(n, f)) continue;
        const v = avg(ready(n)?.damageDice);
        if (!best || v > best.v) best = { n, f, v };
      }
      if (best) break; // öncelik sırasındaki ilk ulaşılan düşman
    }
    if (!best) break;
    per[best.n] = (per[best.n] ?? 0) + 1;
    hpLeft.set(best.f.id, (hpLeft.get(best.f.id) ?? 0) - best.v);
    steps.push({ attack: best.n, targetId: best.f.id });
  }
  steps.push(...yutma);
  for (const n of spec.extra ?? []) {
    const a = ready(n);
    if (!a || a.damageDice === undefined && !a.save) continue;
    // Görev METIN-DUZELT PR B (201+): saldırılardan önceki bakış: henüz etkilenmemiş, ulaşılan ilk düşman; hasarsız bakış herkes
    // etkilenmişse yinelenmez.
    if (spec.ekOnce) {
      const durum = attackConditions(formMonsterId(actor), n);
      const yeter = foes.filter((x) => (a.area ? withinFt(gap(state, actor, x), a.area.sizeFt, state) : reachOk(state, actor, x, atkReach(a)).ok && !bos(n, x)));
      const kime = yeter.find((x) => !durum.length || !durum.every((c) => x.conditions.includes(c))) ?? (a.damageDice ? yeter[0] : undefined);
      if (kime) steps.unshift(a.area ? { attack: n, targetHex: kime.pos as Offset } : { attack: n, targetId: kime.id });
      break;
    }
    const f = foes.find((x) => a.area ? true : reachOk(state, actor, x, atkReach(a)).ok && !bos(n, x));
    if (!f) continue;
    steps.push(a.area ? { attack: n, targetHex: f.pos as Offset } : { attack: n, targetId: f.id });
    if (!spec.extraTwice) break;
  }
  // K59 (duman bulgusu): erişim denetimi görüşü (kar, duvar) ve çok altıgen erişimini bilmiyordu; motorun reddedeceği
  // plan seçilmez: geçersiz adımlar sırayla düşülür (geçerli bir plan kalmazsa null).
  let plan = steps;
  const cmdOf = (p: MultiStep[]): Command => ({ type: 'multiattack', actorId: actor.id, targetId: p.find((x) => x.targetId)?.targetId ?? foes[0]!.id, plan: p });
  while (plan.length && !yapilir(state, actor, cmdOf(plan))) {
    const keep: MultiStep[] = [];
    for (const st of plan) if (yapilir(state, actor, cmdOf([...keep, st]))) keep.push(st);
    plan = keep.length < plan.length ? keep : [];
  }
  return plan.length ? cmdOf(plan) : null;
}

/**
 * Kuyruk 19: canavar yeteneği komutu. Bonus eylemli yetenekler (Charge, Leap, Petrifying Gaze, War Cry, Moan…) her
 * uygun turda; eylemli yetenekler yalnızca save/çağırma/yutma/büyü/ışınlanma türünde. Ethereal ve kendine aç/kapa
 * yetenekleri yapay zekâ kullanmaz (Game Master seçer).
 */
function abilityCommand(state: BattleState, actor: Combatant): Command | null {
  for (const a of abilitiesOf(state, actor)) {
    if (!abilityReady(actor, a) || a.kind === 'ethereal' || a.kind === 'gemImza' || a.toggle || (a.kind === 'grant' && !a.jumpFt && !a.grant?.includes('dash'))) continue;
    if (a.cost === 'action' && !['save', 'summon', 'swallow', 'spell', 'teleport'].includes(a.kind)) continue;
    if (a.kind === 'grant' && a.grant?.includes('dash') && foesOf(state, actor).some((f) => f.pos && actor.pos && adjacentFt(gap(state, f, actor), state))) continue;
    const cmd: Command = { type: 'monster_ability', actorId: actor.id, abilityId: a.id };
    if (worthIt(state, actor, cmd)) return cmd;
  }
  return null;
}

function powerWordCommand(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  const can = new Set(castable(actor).map((x) => x.name));
  const tries: Command[] = [];
  if (can.has('Power Word Kill')) for (const f of foes) if (f.hp <= 100 && f.hp >= 30) tries.push({ type: 'cast_spell', actorId: actor.id, spellName: 'Power Word Kill', targetId: f.id });
  if (can.has('Power Word Stun')) for (const f of foes) if (f.hp <= 150 && f.hp >= 40 && !f.conditions.includes('Stunned')) tries.push({ type: 'cast_spell', actorId: actor.id, spellName: 'Power Word Stun', targetId: f.id });
  const hurt = Object.values(state.combatants).filter((c) => c.side === actor.side && c.hp > 0 && c.hp < c.maxHp / 2).length;
  if (can.has('Mass Heal') && hurt >= 2) tries.push({ type: 'cast_spell', actorId: actor.id, spellName: 'Mass Heal' });
  return tries.find((c) => worthIt(state, actor, c)) ?? null;
}

/** Canavarın bir eylemde saldırılarıyla ortalama hasarı (Multiattack'ta tekrar sayılarıyla). */
function monsterAttackScore(actor: Combatant): number {
  const each = actor.attacks.filter((a) => !a.area && !a.bonusAction).map((a) => ({ v: avg(a.damageDice), n: a.repeat }));
  if (!each.length) return 0;
  return actor.multiattack ? Math.max(each.reduce((t, a) => t + a.v * a.n, 0), ...each.map((a) => a.v)) : Math.max(...each.map((a) => a.v));
}

/**
 * Canavarın alanlı saldırısı (Görev R4): en çok düşmanı kapsayan, dost vurmayan yön/nokta (`bestAim`). Recharge'lı nefes
 * bir düşman için bile kullanılır (eskiden olduğu gibi önce nefes); Recharge'sız alan saldırısı en az iki düşmanda.
 */
function areaAttack(state: BattleState, actor: Combatant): Command | null {
  if (!state.map || !actor.pos) return null;
  const foes = foesOf(state, actor);
  if (foes.length === 0) return null;
  const visible = new Set(foes.map((f) => f.id));
  const gruplar = new Set<string>();
  for (const [i, a] of actor.attacks.entries()) {
    if (!a.area || !a.save || a.damageDice === undefined || sarjBekler(actor, i)) continue;
    // Görev NEFES-IKI-KIP (171+): ortak şarjlı kipler ve eylemler birlikte değerlendirilir (hasar + iyileştirme en yüksek olan).
    if (a.sarj) {
      if (gruplar.has(a.sarj)) continue;
      gruplar.add(a.sarj);
      const cmd = nefesSec(state, actor, a.sarj, visible);
      if (cmd && tryCmd(state, actor, cmd).ok) return cmd;
      continue;
    }
    // Multiattack'ın içindeki alanlı saldırı (Draconic Spirit) Multiattack'la yapılır.
    if (actor.multiattack && a.repeat > 0 && a.recharge === undefined) continue;
    // Görev KATALOG-F0: Faz 2'nin büyüttüğü alan (`areaScale`) aynı kaynaktan; faz bloğu yoksa veri alanı aynen.
    const area = monsterAreaOf(actor, i, state)?.spec ?? a.area;
    const reach = Math.floor(ftToHex(area.sizeFt, state)) + Math.floor(ftToHex(area.rangeFt ?? 0, state)) + 1;
    if (!foes.some((f) => f.pos && gap(state, f, actor) <= reach)) continue;
    // Görev GOVDE-158: alanın zarar vermediği dost (hasar türüne bağışık, ek etkisiz) vurulan dost sayılmaz.
    // Görev ALPHAZAR-HAREKET-SETI (127+): işaretli canavarın nefesi konide en az `nefesEnAzHedef` düşmanda (yoksa yakın dövüş).
    const minFoes = a.recharge !== undefined ? dalisSpec(state, actor)?.nefesEnAzHedef ?? 1 : 2;
    const best = bestAim(state, actor, area, area.rangeFt ?? 0, (c) => visible.has(c.id), { enAz: minFoes, ...(govde158On(state) ? { harmless: (c: Combatant) => areaHarmlessTo(state, actor, i, c) } : {}) });
    if (!best || best.allies > 0 || best.foes < minFoes) continue;
    const cmd: Command = { type: 'monster_attack', actorId: actor.id, targetId: '', attackIndex: i, ...(best.aim ? { targetHex: best.aim } : {}) };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  return null;
}

/** Bir altıgende durmanın riski. */
function risk(state: BattleState, actor: Combatant, h: Offset): number {
  let r = dragonRisk(state, actor, h);
  // Görev Y1: tehlikeli yüzey (alev, yanan ağ, zehir bulutu, buz) maliyet olarak; 50'nin altında: kazanç yeterliyse girilir.
  // Kuyruk U1a: süzülen yer yüzeylerinden ve zemin alanlarından etkilenir (`groundBound`).
  // MESAFE-GOVDE-3 (169+ ince ızgara): gövdenin bütün altıgenleri; her tehlike türü yaratık başına bir kez (en kötüsü).
  const ayak = ayak169(state, { ...actor, pos: h });
  const enKotu = (f: (x: Offset) => number) => ayak.reduce((m, x) => Math.max(m, f(x)), 0);
  if (ayak.length === 1 || state.map?.zones?.length) r += enKotu((x) => surfaceRisk(state, x, !groundBound(actor)));
  // Görev S2: patlayacak barut fıçısının yanı (ev kuralı açıksa).
  r += enKotu((x) => objectRisk(state, x));
  // Kuyruk S2 (sürüm 41): bilinen düşman hasar alanı (Spike Growth); gizli ve fark edilmemişse bilinmez, kaçınılmaz.
  if (ruleVersion(state) >= 41) for (const z of state.map?.zones ?? []) {
    if (z.side === actor.side || !zoneKnownBy(z, actor) || !z.hexes.some((x) => ayak.some((b) => x.col === b.col && x.row === b.row))) continue;
    const sp = zoneSpecOf(z);
    if (sp?.damage && (sp.on ?? []).some((t) => t === 'move' || t === 'enter') && !(sp.ground && !groundBound(actor))) r += 20;
  }
  if (!groundBound(actor)) return r;
  if (ayak.some((x) => isRiskyHex(state, x, actor))) r += 50;
  // Dar kenar (145+): düşme olasılığı kadar risk.
  r += kenarRiski(state, actor, h);
  if (state.map?.lavaWarning?.hexes.some((w) => ayak.some((x) => w.col === x.col && w.row === x.row))) r += 100;
  const size = { cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 };
  if (ruleOf(state, 'lavaEdge') && !lavIsisizi(state, actor) && ayak.some((x) => neighbors(x, size).some((n) => terrainAt(state, n).movement === 'deadly'))) r += 8;
  // Kuyruk 41b: kayalık çukura girmek (hasar + tur kaybı) büyük risk.
  if (ruleOf(state, 'pitFall') && ayak.some((x) => terrainAt(state, x).rule === 'pitFall')) r += 40;
  // Kuyruk K73c (sürüm 64+): yüzme hızı olmayan derin suya yalnız zorunluysa girer (su altı savaşı cezası).
  if (k73cOn(state) && mapHasDeepWater(state) && ayak.some((x) => deepWaterHex(state, x)) && !hasSwimSpeed(actor, state)) r += K73C.suRiski;
  return r;
}

/**
 * Uyuyan ejderha: bitişik altıgen onu uyandırır (herkes için büyük risk; uyandırmaya giden düşman
 * hariç). Parti, tur sonu Algı menzilinde (25 ft) kalmaktan da kaçınır.
 */
function dragonRisk(state: BattleState, actor: Combatant, h: Offset): number {
  const d = sleepingDragon(state);
  if (!d?.pos || d.id === actor.id || rousing(state, actor)) return 0;
  const dist = uzak169(state, { ...actor, pos: h }, d);
  if (state.map?.izgara === 2 ? ejderhaYaninda(state, d, actor, h) : adjacentFt(dist, state)) return 60;
  return actor.side === 'party' && hexToFt(dist, state) <= wakeRule(state).perceptionFt ? 25 : 0;
}

/** `dragonWake: chance`: bu tur eğilim zarı tuttu, ejderhayı uyandırmaya gidiyor. */
function rousing(state: BattleState, actor: Combatant): boolean {
  return state.map?.dragon?.mode === 'chance' && actor.rouseHit === true && actor.rouseTurn === turnKey(state);
}

/** Yapay zekâ düşmanı ejderhayı uyandıracak hiçbir şey yapmamalı mı (`never`, `gm`, ya da `chance` tutmadıysa). */
function mustNotWake(state: BattleState, actor: Combatant): boolean {
  // V2-HARITA-MEKANIK: v2 haritada ejderhanın gövdesi büyüktür, alan büyüsü kolay değer; parti de uyandırmaz.
  return (actor.side === 'enemies' || state.map?.izgara === 2) && !actor.civilian && sleepingDragon(state) !== undefined && !rousing(state, actor);
}

/** Parti (v2 harita): ejderhayı uyandıran büyü yerine, o büyü listede yokmuş gibi seçilen hamle (en çok 4 büyü elenir). */
function sessizHamle(state: BattleState, actor: Combatant, ilk: Command, end: Command): Command | null {
  let cmd = ilk;
  let me = actor;
  for (let i = 0; i < 4 && cmd.type === 'cast_spell'; i++) {
    const ad = cmd.spellName;
    me = { ...me, spellNames: me.spellNames.filter((x) => x !== ad) };
    const s = { ...state, combatants: { ...state.combatants, [me.id]: me } };
    cmd = withMetamagic(s, me, decide(s, me, end), end);
    const r = tryCmd(state, actor, cmd);
    if (cmd.type === 'end_turn' || (r.ok && !wakesDragon(r.events))) return cmd;
  }
  return null;
}

/** Kuyruk K71c: `toFt` verilirse birleşik uçuş (o irtifaya, `move.toFt`). */
type Spot = { to: Offset; cost: number; kind: 'move' | 'jump'; toFt?: number };

/** Ada atlamasında (lav üstünden) en az bu kadar güvenli iniş şansı aranır; altı "DC çok yüksek". */
const MIN_JUMP_SAFE = 0.6;

/**
 * Atlanabilen altıgenler: lavsız kanal/yarık için 5e uzun atlama (en çok 4 altıgen öteye, motorda
 * denenerek) ve Volkan'da ada atlaması (`lavJump`, mesafe sınırsız, hareketin yerine). Ada atlaması
 * riskli: HP %40 ve altındaysa hiç, değilse yalnızca güvenli iniş şansı yeterliyse (DC çok yüksek
 * değil) ve risk kadar ek maliyetle; yürüyerek benzer yere varılabiliyorsa yürür. Doğal 1 her
 * atlamada %5 ölüm demek: bu yüzden atlama, yürüyüşün ulaştıramadığı bir değer (yaklaşma, saldırı
 * yeri) olmadıkça seçilmez (çağıranlar yalnızca yaklaştıran/saldırtan yerleri seçer).
 */
function jumps(state: BattleState, actor: Combatant): Spot[] {
  if (!actor.pos || !state.map) return [];
  const from = actor.pos;
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const out: Spot[] = [];
  const critical = actor.hp <= actor.maxHp * 0.4;
  // Ada atlaması: arayüzle aynı kaynak (`jumpTargets`); hareketin yerine geçer (bu tur yürünmemiş olmalı).
  if (ruleOf(state, 'lavJump') !== undefined && actor.movementUsed === 0 && speedHexes(actor, state) > 0) {
    for (const t of jumpTargets(state, actor)) {
      if (t.risk && (critical || t.risk.pSafe < MIN_JUMP_SAFE)) continue;
      // Uyuyan ejderhanın yanına (herkes) ya da Algı menziline (parti) atlamaz.
      if (dragonRisk(state, actor, t.to) > 0) continue;
      // Maliyet: aşılan mesafe (lav + iniş) ve risk (doğal 1 ölümü 40, yanma 6 ağırlıkla).
      const penalty = t.risk ? 4 + Math.round(40 * t.risk.pFall + 6 * t.risk.pBurn) : 2;
      out.push({ to: t.to, cost: t.lava + 1 + penalty, kind: 'jump' });
    }
  }
  // Lavsız kanal/yarık: 5e uzun atlama (en çok 4 altıgen öteye, motorda denenerek).
  for (let row = 0; row < size.rows; row++) {
    for (let col = 0; col < size.cols; col++) {
      const to = { col, row };
      if (distance(from, to) < hexesWithin(10, state) || !withinFt(distance(from, to), 20, state) || lavaOver(state, from, to).length > 0) continue;
      const r = tryCmd(state, actor, { type: 'jump', actorId: actor.id, to });
      const ev = r.ok ? r.events.find((e) => e.type === 'jumped') : undefined;
      if (ev?.type === 'jumped') out.push({ to, cost: ev.cost, kind: 'jump' });
    }
  }
  return out;
}

/** Yürünebilen boş altıgenler ve tahmini maliyetleri (tek Dijkstra) ve atlamalar. */
const reachCache = new WeakMap<BattleState, Map<Combatant, Spot[]>>();
function reachable(state: BattleState, actor: Combatant): Spot[] {
  // Aynı karar içinde birçok kez sorulur: (durum, yaratık nesnesi) başına bir kez hesaplanır (YZ süresi; durum değişmez nesne).
  let m = reachCache.get(state);
  if (!m) { m = new Map(); reachCache.set(state, m); }
  let v = m.get(actor);
  if (!v) { v = reachableUncached(state, actor); m.set(actor, v); }
  return v.map((s) => ({ ...s }));
}
function reachableUncached(state: BattleState, actor: Combatant): Spot[] {
  if (!actor.pos || !state.map) return [];
  // Kuyruk MB5 (sürüm 73+): binici bineğin hareketiyle taşınır, kendi yürüyüş/atlama yeri yok.
  if (riderStays(state, actor)) return [];
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const budget = speedHexes(actor, state) - actor.movementUsed;
  if (budget <= 0) return [];
  const costs = costsFrom(actor.pos, size, moveCostFn(state, actor), budget);
  // Görev BIYOM-BINEK (224+): lav canlısı lavda durur.
  const lavG = lavaGirer(state, actor);
  const out: Spot[] = [];
  for (const [key, cost] of costs) {
    if (cost === 0) continue;
    const [col, row] = key.split(',').map(Number) as [number, number];
    const to = { col, row };
    if (occupantAt(state, to, actor.id) || (terrainAt(state, to).movement === 'deadly' && !lavG) || terrainAt(state, to).movement === 'blocked') continue;
    // Kuyruk MB5 (73+): gövdesi sığmayan çapa (dar geçit, gövde altıgeninde dost) aday sayılmaz; motor zaten reddederdi.
    if (bodyUnfit(state, actor, to)) continue;
    if (izde(actor, to)) continue;
    // Görev MALEK-CAGIRMA (185+): süzülen boss lavın, uçurumun, asidin üstünde ya da partinin ulaşamadığı yerde durmaz.
    if (bossSuzulur(actor) && suzulmeYasak(state, actor, to)) continue;
    out.push({ to, cost, kind: 'move' });
  }
  kenarBedeli(state, actor, size, budget, out);
  const walk = new Set(out.map((x) => hexKey(x.to)));
  // Kuyruk K73e (sürüm 65+): batıkken ve yer altındayken atlama adayı yok (motor batık atlamada varış hücresini denetlemiyor:
  // aynı −5 ft hücreye iniş; K73E-DENETIM.md).
  if (k73eOn(state) && (actor.burrowed || submerged(state, actor))) return out;
  // MALEK-CAGIRMA (YZ süresi): sade birim yalnız yürür.
  if (actor.summon?.basit) return out;
  // MAHSER-YOL-A PR2b (YZ süresi): uçan tabanlı boss atlamaz.
  if (actor.tabanId && flySpeed(actor) > 0) return out;
  return [...out, ...jumps(state, actor).filter((j) => !walk.has(hexKey(j.to)) && !izde(actor, j.to))];
}

/** Dar kenar (145+): kenardan geçmeden varılamayan yerlere yolun en düşük kenar DC'sinin puanı maliyet olarak eklenir. */
function kenarBedeli(state: BattleState, actor: Combatant, size: { cols: number; rows: number }, budget: number, spots: Spot[]): void {
  if (!kenarVerisi(state) || !kenardaYurur(actor) || !actor.pos) return;
  const cost = moveCostFn(state, actor);
  const dc = (h: Offset): number => kenarYeri(state, actor, h)?.dc ?? 0;
  let kalan = spots.filter((s) => s.kind === 'move');
  for (const sinir of [...new Set([0, ...kalan.map((s) => dc(s.to)), ...[80, 60, 30, 10].map((p) => kenarDc(state, p) ?? 0)])].sort((a, b) => a - b)) {
    if (!kalan.length) return;
    const var1 = costsFrom(actor.pos, size, (h, prev) => (dc(h) > sinir ? null : cost(h, prev)), budget);
    const puan = kenarPuani(actor, sinir);
    kalan = kalan.filter((s) => { if (!var1.has(hexKey(s.to))) return true; if (sinir > 0) s.cost += Math.max(0, puan - kenarRiski(state, actor, s.to)); return false; });
  }
}
/** Kenardan geçen yürüyüş: hareket yetiyorsa dikkatli (iki kat maliyet, avantaj). */
function dikkatliYuru(state: BattleState, actor: Combatant, cmd: Command): Command {
  if (cmd.type !== 'move' || cmd.toFt !== undefined) return cmd;
  return kenarOnizleme(state, actor.id, cmd.to)?.dikkatliP !== undefined ? { ...cmd, dikkatli: true } : cmd;
}

/** Sıradaki yerlerden motorun kabul ettiği ilk yürüyüş veya atlama. */
function firstMove(state: BattleState, actor: Combatant, order: Spot[]): Command | null {
  // Ejderhayı uyandırmaması gereken düşman, yolu ejderhanın yanından geçen yerleri de atlar.
  const careful = mustNotWake(state, actor);
  for (const { to, kind } of order) {
    if (kind === 'jump') {
      const cmd: Command = { type: 'jump', actorId: actor.id, to };
      const r = tryCmd(state, actor, cmd);
      if (r.ok && !(careful && wakesDragon(r.events))) return cmd;
      continue;
    }
    const toFt = order.find((s) => s.to === to)?.toFt;
    const cmd: Command = toFt === undefined ? { type: 'move', actorId: actor.id, to } : { type: 'move', actorId: actor.id, to, toFt };
    const r = tryCmd(kenarsiz(state, actor.id), actor, cmd);
    if (careful && r.ok && wakesDragon(r.events)) continue;
    // Kuyruk K71c: birleşik uçuş kendi yerinde (yalnız düzey) da geçerli; varış irtifası olayda.
    if (toFt !== undefined && r.ok) {
      const me = r.state.combatants[actor.id];
      if (me?.pos && hexKey(me.pos) === hexKey(to) && (me.altitudeFt ?? 0) === toFt) return cmd;
      continue;
    }
    const ev = r.ok ? r.events[0] : undefined;
    const last = ev?.type === 'moved' ? ev.path[ev.path.length - 1] : undefined;
    // YZ-DONUK-HAVA (173+): beklenen alan hasarı canını bitirecek yola girmez.
    if (last && ev?.type === 'moved' && olumculYol(state, actor, ev.path)) continue;
    if (last && hexKey(last) === hexKey(to)) return dikkatliYuru(state, actor, cmd);
  }
  return null;
}

/** Kuyruk K71c: uçan düşman YZ'sinin hava yeri sayacı (ölçüm; uçansız savaşta artmaz). */
export const airAiStats = { calls: 0 };

/**
 * Kuyruk K71c (sürüm 58+, Görev 3; yeni taktik yok, K73): uçan düşmanın sınırlı düzey seçimi: yer (0) ve "düşük" (yerdeki
 * düşmanların boyunun hemen üstü: üstlerinden geçer, 5 ft'ten yakın dövüş). Havadaki uçanın yer/düşük yerleri şimdiki
 * irtifadaki erişimden türer (maliyet max(yatay, düzey farkı): çapraz adım tek adım; ek Dijkstra yok); yerdeki uçanın düşük
 * düzey yerleri yalnız yerden saldırı yeri yoksa (`airLowSpots`). Kesin yol `tryCmd` ile (`airMove.ts` A*). Parti ve çağrı
 * değişmez.
 */
function airSpots(state: BattleState, actor: Combatant, ground: Spot[]): Spot[] {
  if (!airSide(state, actor) || actor.civilian || !actor.pos || !state.map || !canAirMove(state, actor)) return [];
  const cur = levelOf(actor.altitudeFt ?? 0);
  if (cur <= 0) return [];
  airAiStats.calls++;
  const budget = speedHexes(actor, state) - actor.movementUsed;
  if (budget <= 0) return [];
  const cap = levelOf(altitudeCapFt(state, actor));
  const low = Math.min(cap, lowLevel(state, actor));
  const strike = strikeAt(state, actor);
  if (!strike) return [];
  const out: Spot[] = [];
  // Havadaki uçan: yer ve düşük düzey yerleri şimdiki irtifadaki erişimden (yatay maliyet, düzey farkı: çapraz adım tek adım;
  // ek Dijkstra yok). Kendi altıgeninde iniş de aday.
  const here: Spot = { to: actor.pos, cost: 0, kind: 'move' };
  // Görev ZEMIN-SRD (225+): şiddetli rüzgârda yalnız yere inen yerler.
  for (const l of ruzgardaUcamaz(state, actor) ? [0] : [...new Set([0, low])]) {
    if (l === cur) continue;
    const ft = levelToFt(l);
    const band = bandOf(actor, ft);
    for (const s of [here, ...ground]) {
      if (s.kind !== 'move') continue;
      const cost = Math.max(s.cost, Math.abs(l - cur));
      if (cost > budget) continue;
      const t = terrainAt(state, s.to);
      if (t.movement === 'blocked' || (l === 0 && t.movement === 'deadly') || !strike(s.to, ft) || occupantAt(state, s.to, actor.id, band)) continue;
      // 169+ ince ızgara: o irtifada gövde sığmalı.
      if (govde169On(state) && bodyFitProblem(state, { ...actor, altitudeFt: ft }, s.to, [actor.id])) continue;
      out.push({ to: s.to, cost, kind: 'move', toFt: ft });
    }
  }
  return out;
}

/**
 * Hava yeri yalnız yakın dövüş içindir: `ft` irtifasında `h`'den bir düşman 3B erişimde mi (yatay gövde aralığı ve bant aralığı
 * erişimi aşmaz). Yakın dövüşü olmayan uçanın hava yeri yok (menzilli uçan şimdiki irtifasından saldırır).
 */
function strikeAt(state: BattleState, actor: Combatant): ((h: Offset, ft: number) => boolean) | null {
  const melee = meleeOf(actor);
  if (!melee) return null;
  const r = Math.max(1, Math.floor(ftToHex(melee.reachFt, state)));
  // Dikey erişim düzeyi (prizma düzeyi 5 ft; altıgen ölçeğinden bağımsız).
  const rLvl = Math.max(1, Math.floor(melee.reachFt / 5));
  const foes = foesOf(state, actor).filter((f) => f.pos && f.hp > 0);
  // Kuyruk K71d (sürüm 59+, K9): katmanlı haritada bantlar mutlak yükseklikten (zemin + irtifa).
  const k9 = k9On(state);
  return (h, ft) => {
    const b = k9 ? absBand(state, actor, h, ft) : bandOf(actor, ft);
    return foes.some((f) => gapFromAt(state, actor, h, f) <= r && bandGap(b, k9 ? absBand(state, f) : bandOf(f)) <= rLvl);
  };
}

/**
 * Hava yeri kararını kim kullanır: 61 ve altında yalnız düşman (çağrı hariç); Kuyruk K73a (sürüm 62+) parti ve çağrılan
 * uçan da (yakın dövüşçü uçan hedefe iner, yaklaşamayan seyir düzeyinde uçar).
 */
const airSide = (state: BattleState, actor: Combatant): boolean => !yalnizSuzulur(actor) && ((actor.side === 'enemies' && !actor.summon) || k73aOn(state));
/** Görev MALEK-CAGIRMA: yalnız süzülen boss (kendi turunda uçuşu yok): hava yeri aranmaz. */
const yalnizSuzulur = (c: Combatant): boolean => bossSuzulur(c) && !c.effects?.some((e) => e.id === KANAT_ID);

/** Yerdeki düşmanların boyunun hemen üstü (düşük düzey; en az 1). */
const lowLevel = (state: BattleState, actor: Combatant): number =>
  Math.max(1, ...foesOf(state, actor).filter((f) => f.pos && (f.altitudeFt ?? 0) <= 0).map((f) => heightLevels(f)));

/**
 * Kuyruk K71c: yerdeki uçan düşmanın düşük düzey yerleri (tek bütçeli Dijkstra o irtifada; yalnız yerden saldırı yeri
 * bulunamazsa çağrılır). Yerden varılabilen altıgenler eklenmez.
 */
function airLowSpots(state: BattleState, actor: Combatant, ground: Spot[]): Spot[] {
  if (!airSide(state, actor) || actor.civilian || !actor.pos || !state.map || !canAirMove(state, actor) || ruzgardaUcamaz(state, actor)) return [];
  airAiStats.calls++;
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const budget = speedHexes(actor, state) - actor.movementUsed;
  const l = Math.min(levelOf(altitudeCapFt(state, actor)), lowLevel(state, actor));
  if (budget <= 0 || l <= 0) return [];
  const ft = levelToFt(l);
  const band = bandOf(actor, ft);
  const strike = strikeAt(state, actor);
  if (!strike) return [];
  const seen = new Set(ground.map((s) => hexKey(s.to)));
  const costs = costsFrom(actor.pos, size, moveCostFn(state, { ...actor, altitudeFt: ft }), budget);
  const out: Spot[] = [];
  for (const [key, c] of costs) {
    const cost = Math.max(c, l);
    if (cost > budget || seen.has(key)) continue;
    const [col, row] = key.split(',').map(Number) as [number, number];
    const to = { col, row };
    if (terrainAt(state, to).movement === 'blocked' || !strike(to, ft) || occupantAt(state, to, actor.id, band)) continue;
    if (govde158On(state) && isMultiHex(state, actor) && bodyFitProblem(state, { ...actor, altitudeFt: ft }, to, [actor.id])) continue;
    out.push({ to, cost, kind: 'move', toFt: ft });
  }
  return out;
}

/**
 * Kuyruk K71c (sürüm 58+): "seyir" düzeyi: uçan düşman yerden ve düşük düzeyden düşmana yaklaşamıyorsa (duvar, kalabalık)
 * seyir irtifasında (en çok 30 ft, üst sınır) en çok yaklaştıran altıgene uçar; sonraki turda yer/düşük yerlerinden iner.
 */
function cruiseMove(state: BattleState, actor: Combatant, near: (h: Offset) => number, here: number): Command | null {
  if (!airSide(state, actor) || actor.civilian || !actor.pos || !state.map || !canAirMove(state, actor) || ruzgardaUcamaz(state, actor)) return null;
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const budget = speedHexes(actor, state) - actor.movementUsed;
  const cur = levelOf(actor.altitudeFt ?? 0);
  // Kuyruk K73a (sürüm 62+): konsantrasyonlu uçuşta (Fly) düşme riski sınırı.
  const concCap = k73aOn(state) && concentrationFlight(actor) ? levelOf(K73A.konsantrasyonUstFt) : 6;
  const l = Math.min(levelOf(altitudeCapFt(state, actor)), 6, concCap);
  if (budget <= 0 || l <= cur) return null;
  const ft = levelToFt(l);
  const band = bandOf(actor, ft);
  const costs = costsFrom(actor.pos, size, moveCostFn(state, { ...actor, altitudeFt: ft }), budget);
  const spots: Spot[] = [];
  for (const [key, c] of costs) {
    const cost = Math.max(c, l - cur);
    if (cost > budget) continue;
    const [col, row] = key.split(',').map(Number) as [number, number];
    const to = { col, row };
    if (near(to) >= here || (bossSuzulur(actor) && suzulmeYasak(state, actor, to)) || terrainAt(state, to).movement === 'blocked' || occupantAt(state, to, actor.id, band)) continue;
    spots.push({ to, cost, kind: 'move', toFt: ft });
  }
  spots.sort((a, b) => near(a.to) - near(b.to) || a.cost - b.cost);
  // Görev GOVDE-158 (158+): çok altıgenli gövdenin sığmadığı çapalar aday değil (eskiden en yakın altısı da reddedilince boş tur).
  const fits = govde158On(state) && isMultiHex(state, actor) ? spots.filter((sp) => !bodyFitProblem(state, { ...actor, altitudeFt: ft }, sp.to, [actor.id])) : spots;
  return firstMove(state, actor, fits.slice(0, 6));
}

/**
 * Varsayımsal konum durumu. Y2 G2: aynı (durum, yaratık, altıgen) için aynı nesne döner; böylece hareket yeri
 * taramaları (daha iyi yer, Sneak Attack yeri, kötü koşul, tehlikeden çıkış) aynı karar içinde `tryCmd`/`bestNow`
 * önbelleklerini paylaşır.
 */
const atCache = new WeakMap<BattleState, Map<string, BattleState>>();
const at = (state: BattleState, actor: Combatant, to: Offset, altFt?: number): BattleState => {
  let m = atCache.get(state);
  if (!m) { m = new Map(); atCache.set(state, m); }
  const k = altFt === undefined ? `${actor.id}|${to.col},${to.row}` : `${actor.id}|${to.col},${to.row}|${altFt}`;
  const cur = state.combatants[actor.id];
  // Önbellek yalnız durumdaki yaratığın kendisinden türetilen konumlar için (geçici ekonomi değişikliği yok).
  const plain = cur === actor;
  const hit = plain ? m.get(k) : undefined;
  if (hit) return hit;
  const out: BattleState = { ...state, combatants: { ...state.combatants, [actor.id]: { ...actor, pos: to, ...(altFt === undefined ? {} : { altitudeFt: altFt }) } } };
  if (plain) { m.set(k, out); tabanDurum.set(out, state); hatBellegiAc(out); }
  return out;
};

/**
 * Bonus eylemle yapılacak sınıf özelliği veya büyü sürdürme: Second Wind (HP yarı veya altı),
 * düşen hedeften Hunter's Mark'ı taşıma, saldırabilecekken Hunter's Mark, Spiritual Weapon
 * saldırısı. Yoksa null.
 */
function bonusFeature(state: BattleState, actor: Combatant, canAct: boolean): Command | null {
  if (!pcSide(actor) || actor.civilian || actor.economy.bonus) return null;
  const id = actor.id;
  const ok = (cmd: Command) => tryCmd(state, actor, cmd).ok;
  if (resourceLeft(actor, 'secondWind') > 0 && actor.hp <= actor.maxHp / 2 && ok({ type: 'second_wind', actorId: id })) {
    return { type: 'second_wind', actorId: id };
  }
  // İyileştirme havuzu (Lay On Hands; basit kural): yanındaki düşmüş dostu yarı HP'sine dek kaldırır; yoksa kendi
  // HP'si üçte birin altındaysa kendini iyileştirir.
  const pool = (actor.features ?? []).find((f) => f.effect.kind === 'healPool');
  const poolLeft = pool?.resource ? resourceLeft(actor, pool.resource) : 0;
  if (pool && poolLeft > 0) {
    const downed = Object.values(state.combatants).filter((c) => c.side === actor.side && !c.civilian && c.life !== 'dead' && c.hp <= 0);
    for (const c of downed) {
      const cmd: Command = { type: 'use_feature', actorId: id, feature: pool.key, targetId: c.id, amount: Math.min(poolLeft, Math.max(1, Math.ceil(c.maxHp / 2))) };
      if (ok(cmd)) return cmd;
    }
    if (actor.hp <= actor.maxHp / 3) {
      const cmd: Command = { type: 'use_feature', actorId: id, feature: pool.key, targetId: id, amount: Math.min(poolLeft, actor.maxHp - actor.hp) };
      if (ok(cmd)) return cmd;
    }
  }
  // Kuyruk K20 (ev kuralı, basit kural): Celestial Şifa Eli: bitişikte düşmüş dost, yoksa HP'si üçte birin altındaki dost ya da kendisi.
  const touch = (actor.features ?? []).find((f) => f.effect.kind === 'celestialHeal');
  if (touch) {
    const hurt = Object.values(state.combatants).filter((c) => c.side === actor.side && !c.civilian && c.life !== 'dead' && c.hp < c.maxHp)
      .sort((a, b) => (a.hp <= 0 ? -1 : 0) - (b.hp <= 0 ? -1 : 0) || a.hp / a.maxHp - b.hp / b.maxHp);
    for (const c of hurt.filter((x) => x.hp <= 0 || x.hp <= x.maxHp / 3)) {
      const cmd: Command = { type: 'use_feature', actorId: id, feature: touch.key, targetId: c.id };
      if (ok(cmd)) return cmd;
    }
  }
  const foes = byPriority(actor, foesOf(state, actor), state);
  // Rage (basit kural): yaralıysa ya da 10 ft içinde düşman varsa öfkelenir; sürüyorsa ve bu tur saldıramadıysa
  // (eylem bitti, uzatılmadı) bonus eylemle uzatır.
  if (actor.rageDamage && rageProblem(actor) === null && ok({ type: 'rage', actorId: id })) {
    const close = foes.some((f) => (state.map ? !!f.pos && !!actor.pos && withinFt(gap(state, f, actor), 10, state)
      : heightOf(state, f) === heightOf(state, actor)));
    if (!actor.rage && (actor.hp < actor.maxHp || close)) return { type: 'rage', actorId: id };
    if (actor.rage && !actor.rage.refreshed && !canAct) return { type: 'rage', actorId: id };
  }
  // Kuyruk 19: Animate Objects: bonus eylemle nesnelere emir (yoksa yalnızca Kaçın yaparlar).
  if (!actor.economy.bonus && !actor.economy.summonCommand && Object.values(state.combatants).some((c) => c.summon?.by === id && c.summon.commandBonus && !c.summon.gone && c.hp > 0)) {
    const cmd: Command = { type: 'command_summons', actorId: id };
    if (ok(cmd)) return cmd;
  }
  const conc = actor.concentration;
  // Kuyruk A6: sürüme göre mekanik (`a4`/`a6`).
  const spell0 = spellOf(conc?.spell);
  const spell = spell0 ? { ...spell0, mechanics: mechanicsAt(state, spell0) } : spell0;
  // Görev B1: süreli tekrar (Heat Metal bonus eylemle; Call Lightning, Vampiric Touch eylemle): dost vurmayan ilk hedef.
  const rep = spell?.mechanics.repeat;
  // Kuyruk 19: Dispel Evil and Good: bitişik türden düşmana Dismissal.
  if (conc && spell?.mechanics.endFunctions && canAct) {
    for (const f of foes) {
      const cmd: Command = { type: 'spell_followup', actorId: id, targetId: f.id };
      if (f.hp >= 20 && ok(cmd)) return cmd;
    }
  }
  if (conc && spell && rep?.direction) {
    // Kuyruk 19: Compulsion: büyülenenleri kendi tarafından uzaklaştıran yönü seçen yaratık (yönün çıkış noktası büyücü).
    const charmed = Object.values(state.combatants).filter((c) => c.pos && c.hp > 0 && (c.effects ?? []).some((e) => e.sourceId === id && e.compel));
    const mine = Object.values(state.combatants).filter((c) => c.pos && c.hp > 0 && c.side === actor.side);
    let best: { cmd: Command; score: number } | null = null;
    for (const t of Object.values(state.combatants)) {
      if (!t.pos || !actor.pos || t.id === id || t.hp <= 0) continue;
      const a = offsetToAxial(actor.pos); const b = offsetToAxial(t.pos);
      const v = { q: b.q - a.q, r: b.r - a.r };
      const score = charmed.reduce((sum, c) => {
        const cp = offsetToAxial(c.pos as Offset);
        return sum + mine.reduce((m, f) => { const fp = offsetToAxial(f.pos as Offset); const w = { q: cp.q - fp.q, r: cp.r - fp.r }; return m + w.q * v.q + w.r * v.r + (-w.q - w.r) * (-v.q - v.r); }, 0);
      }, 0);
      const cmd: Command = { type: 'spell_followup', actorId: id, targetId: t.id };
      if (score > 0 && (!best || score > best.score) && ok(cmd)) best = { cmd, score };
    }
    if (best) return best.cmd;
  } else if ((conc && spell && rep && (rep.cost === 'bonus' || canAct)) || (canAct && heldFollow(state, actor))) {
    for (const f of foes) {
      const cmd: Command = { type: 'spell_followup', actorId: id, targetId: f.id };
      const r = tryCmd(state, actor, cmd);
      if (r.ok && !r.events.some((e) => (e.type === 'save_resolved' || e.type === 'pushed') && state.combatants[e.targetId]?.side === actor.side)) return cmd;
    }
  }
  if (conc && spell && (spell.mechanics.kind === 'mark' || spell.mechanics.lingering === 'weapon')) {
    // İşaret taşıma: tercihen saldırabileceği hedefe.
    const ranked = spell.mechanics.kind === 'mark'
      ? [...foes].sort((a, b) => Number(bestNowAgainst(state, actor, b)) - Number(bestNowAgainst(state, actor, a)))
      : foes;
    for (const f of ranked) {
      const cmd: Command = { type: 'spell_followup', actorId: id, targetId: f.id };
      if (ok(cmd)) return cmd;
    }
  }
  if (canAct && !conc) {
    // Spiritual Weapon bonus eylemle önce (turda tek slot: eyleme cantrip kalır); Spirit
    // Guardians en az iki düşmanı alacaksa o yeğlenir (ikisi de konsantrasyon).
    const weapon = castable(actor).find((s) => s.mechanics.lingering === 'weapon');
    if (weapon && !areaSpell(state, actor, foes)) {
      for (const f of foes) {
        const cmd: Command = { type: 'cast_spell', actorId: id, spellName: weapon.name, targetId: f.id };
        if (ok(cmd) && !concBlocks114(state, actor, cmd)) return cmd;
      }
    }
    const mark = castable(actor).find((s) => s.mechanics.kind === 'mark');
    if (mark) {
      // Görev WARLOCK: işaret büyü saldırısına da ek zar verir (Hex + Eldritch Blast).
      const spellAttacker = castable(actor).some((s) => s.level === 0 && s.mechanics.kind === 'attack' && !!s.mechanics.damage);
      for (const f of foes) {
        if (!spellAttacker && !bestNowAgainst(state, actor, f)) continue;
        const cmd: Command = { type: 'cast_spell', actorId: id, spellName: mark.name, targetId: f.id };
        if (ok(cmd) && !concBlocks114(state, actor, cmd)) return cmd;
      }
    }
  }
  return null;
}

/**
 * Görev YZ-DUZELT (114+): bonus eylemin konsantrasyon büyüsü (Hex, Hunter's Mark, Spiritual Weapon) o turun eylem adaylarındaki en
 * iyi konsantrasyon büyüsünü eleyecek mi: o adayın puanı, bonus büyüden sonraki en iyi eylem puanını (`yz114.bonusKonsantrasyon.esik`
 * üstü) aşıyorsa evet (bonus büyü atılmaz; eylem önce). 113 ve altı: hayır.
 */
function concBlocks114(state: BattleState, actor: Combatant, bonusCmd: Command): boolean {
  if (!yz114On(state) || (bonusCmd.type === 'cast_spell' && !buyuAdiyla(bonusCmd.spellName)?.concentration)) return false;
  const best = scoredCandidates(state, actor).scored.find((c) => c.cmd.type === 'cast_spell' && !!spells.find((s) => s.name === (c.cmd as { spellName: string }).spellName)?.concentration);
  if (!best || best.score <= 0) return false;
  const r = tryCmd(state, actor, bonusCmd);
  const next = r.ok ? r.state.combatants[actor.id] : undefined;
  if (!r.ok || !next) return false;
  const esik = Y114.bonusKonsantrasyon.esik;
  const after = scoredCandidates(r.state, next, false, { yeter: best.score - esik }).scored[0]?.score ?? 0;
  return best.score > after + esik;
}

/** Bu hedefe şu an bir saldırı seçeneği var mı. */
function bestNowAgainst(state: BattleState, actor: Combatant, target: Combatant): boolean {
  return actor.weaponOptions.some((o) => tryCmd(state, actor, { type: 'attack', actorId: actor.id, targetId: target.id, option: o }).ok);
}

/** Steady Aim: özelliği var, bu tur yürümedi, bonus eylemi boş, şimdiki saldırı avantajsız (Sneak Attack tutmuyor). */
function steadyAimFirst(state: BattleState, actor: Combatant, now: Command | null): Command | null {
  if (!now || now.type !== 'attack' || !pcSide(actor) || !hasTrait(actor, 'steady-aim') || actor.movementUsed > 0 || actor.economy.bonus) return null;
  if (actor.steadyAim === turnKey(state)) return null;
  // Bitişikte düşman varken nişan almaz (yerinde kalır, yakın dövüşte; önce ayrılıp yer değiştirmeyi seçer).
  if (Object.values(state.combatants).some((c) => c.side !== actor.side && !c.civilian && c.hp > 0 && c.pos && actor.pos && gap(state, c, actor) === adjacentHexes(state))) return null;
  const r = tryCmd(state, actor, now);
  const ev = r.ok ? r.events.find((e) => e.type === 'attack_resolved') : undefined;
  if (ev?.type === 'attack_resolved' && ev.mode === 'advantage') return null;
  const cmd: Command = { type: 'steady_aim', actorId: actor.id };
  const nisan = tryCmd(state, actor, cmd);
  // Görev HARIS-ESYA (180+, tabanlı kâğıt): nişan vuruşu avantajlı yapmıyorsa (zaten avantajlı, uzun menzil söndürüyor; Elusive hedef)
  // bonus eylem ve hareket harcanmaz.
  if (nisan.ok && ev?.type === 'attack_resolved' && actor.tabanId && esya180On(state)) {
    const sonra = tryCmd(nisan.state, nisan.state.combatants[actor.id] as Combatant, now);
    if (!sonra.ok || !sonra.events.some((e) => e.type === 'attack_resolved' && e.mode !== ev.mode)) return null;
  }
  return nisan.ok ? cmd : null;
}

/**
 * Cunning Strike (basit kural): Sneak Attack tutacaksa ve en az 3d6 ise, hedef yerde değilse ve yanında bir dost varsa
 * Trip (dost yakın dövüşte avantaj kazanır); yakın dövüşte HP yarının altındaysa Withdraw.
 */
function withCunning(state: BattleState, actor: Combatant, cmd: Command): Command {
  if (cmd.type !== 'attack' || cmd.cunning || cunningOptions(actor).max === 0 || actor.sneakAttackDice < 3 || sneakBonus(state, actor, cmd) === 0) return cmd;
  const t = state.combatants[cmd.targetId];
  if (!t) return cmd;
  const allyNear = Object.values(state.combatants).some((c) => c.side === actor.side && c.id !== actor.id && c.hp > 0 && !c.civilian
    && c.pos && t.pos && uzak166(state, c, t) === adjacentHexes(state));
  const picks: CunningOption[] = [];
  if (allyNear && !t.conditions.includes('Prone') && sizeRank(t.size) <= sizeRank('L')) picks.push('trip');
  else if (!cmd.option.ranged && actor.hp < actor.maxHp / 2) picks.push('withdraw');
  const next: Command = { ...cmd, cunning: picks };
  return picks.length && tryCmd(state, actor, next).ok ? next : cmd;
}

/**
 * Kuyruk 18 H3: Brutal Strike (basit kural): Reckless turunda, hedef 20+ HP'liyken ilk STR saldırısında avantajdan
 * vazgeçer; hedef bitişikteki tek düşmansa Forceful Blow (iter), değilse Hamstring Blow.
 */
function withBrutal(state: BattleState, actor: Combatant, cmd: Command): Command {
  if (cmd.type !== 'attack' || cmd.brutal || !actor.traits?.includes('brutal-strike') || cmd.option.ability !== 'str') return cmd;
  const t = state.combatants[cmd.targetId];
  if (!t || t.hp < 20) return cmd;
  const adjacentFoes = foesOf(state, actor).filter((f) => f.hp > 0 && f.pos && actor.pos && uzak166(state, f, actor) === adjacentHexes(state)).length;
  const next: Command = { ...cmd, brutal: adjacentFoes === 1 ? 'forceful' : 'hamstring' };
  const r = tryCmd(state, actor, next);
  return r.ok && r.events.some((e) => e.type === 'attack_resolved' && e.brutal) ? next : cmd;
}

/** Horde Breaker: bu tur saldırdığı yaratığın 5 ft yakınındaki başka bir düşmana en iyi silahıyla. */
function hordeBreakerCmd(state: BattleState, actor: Combatant): Command | null {
  if (!pcSide(actor) || !hasTrait(actor, 'horde-breaker') || !actor.economy.lastTargetId) return null;
  const options = [...actor.weaponOptions].filter((o) => !o.spell).sort((a, b) => avg(b.damage) - avg(a.damage));
  for (const f of byPriority(actor, foesOf(state, actor), state)) {
    for (const option of options) {
      const cmd: Command = { type: 'horde_breaker', actorId: actor.id, targetId: f.id, option };
      if (tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  return null;
}

/** Eylemini kullandı, Action Surge'ü duruyor ve hâlâ vurabileceği hedef var: bir eylem daha. */
function surge(state: BattleState, actor: Combatant): Command | null {
  const e = actor.economy;
  if (resourceLeft(actor, 'actionSurge') <= 0 || e.surged || !e.action || e.attacksLeft > 0) return null;
  const cmd: Command = { type: 'action_surge', actorId: actor.id };
  const r = tryCmd(state, actor, cmd);
  if (!r.ok) return null;
  const next = bestNow(r.state, r.state.combatants[actor.id] as Combatant);
  return next?.type === 'attack' ? cmd : null;
}

/** CILA: Haste'in ek eylemi: eylemini kullandı ve hâlâ vurabileceği hedef var (tek saldırı). */
function hasteNow(state: BattleState, actor: Combatant): Command | null {
  const e = actor.economy;
  if (!actor.effects?.some((x) => x.extraAction) || e.hasteUsed || !e.action || e.attacksLeft > 0) return null;
  const cmd: Command = { type: 'haste_action', actorId: actor.id };
  const r = tryCmd(state, actor, cmd);
  if (!r.ok) return null;
  const next = bestNow(r.state, r.state.combatants[actor.id] as Combatant);
  return next?.type === 'attack' ? cmd : null;
}

/**
 * CILA (basit kural): bonus eylemle taşınan çağrı (Flaming Sphere, ruh sürüsü). Çarpabilen küre en düşük HP'li bitişik
 * düşmana çarptırılır; sürü alanında en çok düşmanı toplayan yere (eşitse en yakın düşmana yakın) gider. İyileşme yoksa
 * taşınmaz.
 */
function steerCommand(state: BattleState, actor: Combatant): Command | null {
  if (actor.economy.bonus || !state.map) return null;
  const s = steerableSummon(state, actor);
  if (!s?.pos || !s.summon?.ownerBonus) return null;
  const foes = foesOf(state, actor).filter((f) => f.pos);
  if (foes.length === 0) return null;
  const hexes = steerHexes(state, actor);
  const radius = (state.map.zones ?? []).find((z) => z.anchorId === s.id)?.radius ?? 1;
  const near = (h: Offset) => Math.min(...foes.map((f) => uzak169(state, { ...s, pos: h }, f)));
  // 165+ ince ızgara: alan çağrının gövdesinden (motor `zones.ts` ile aynı ölçü); değilse iki çapa arası.
  const covered = (h: Offset) => foes.filter((f) => gap165(state, { ...s, pos: h }, f) <= radius).length;
  // Kuyruk 19: Arcane Hand: yakaladığını ezer, yoksa en düşük HP'li düşmanın yanına gidip yumruk atar.
  if (s.summon.hand) {
    const held = foes.find((f) => f.grapple?.by === s.id);
    const crush: Command | null = held ? { type: 'summon_move', actorId: actor.id, to: s.pos, ramId: held.id, hand: 'crush' } : null;
    if (crush && tryCmd(state, actor, crush).ok) return crush;
    for (const f of [...foes].sort((a, b) => a.hp - b.hp)) {
      const spot = [s.pos, ...hexes].filter((h) => handReaches(state, h, f)).sort((a, b) => distance(a, s.pos as Offset) - distance(b, s.pos as Offset))[0];
      const cmd: Command | null = spot ? { type: 'summon_move', actorId: actor.id, to: spot, ramId: f.id, hand: 'fist' } : null;
      if (cmd && tryCmd(state, actor, cmd).ok) return cmd;
    }
    return null;
  }
  if (s.summon.ownerBonus.ram) {
    for (const f of [...foes].sort((a, b) => a.hp - b.hp)) {
      const spot = hexes.filter((h) => carpar(state, s, h, f)).sort((a, b) => distance(a, s.pos as Offset) - distance(b, s.pos as Offset))[0];
      const cmd: Command | null = spot ? { type: 'summon_move', actorId: actor.id, to: spot, ramId: f.id } : null;
      if (cmd && tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  const here = { n: covered(s.pos), d: near(s.pos) };
  const best = hexes.map((h) => ({ h, n: covered(h), d: near(h) })).sort((a, b) => b.n - a.n || a.d - b.d)[0];
  if (!best || best.n < here.n || (best.n === here.n && best.d >= here.d)) return null;
  const cmd: Command = { type: 'summon_move', actorId: actor.id, to: best.h };
  return tryCmd(state, actor, cmd).ok ? cmd : null;
}

/** Yürüyüş fırsat saldırısı yedirecekse ve bonus eylemle ayrılabiliyorsa önce ayrıl. */
function guardMove(state: BattleState, actor: Combatant, cmd: Command | null): Command | null {
  // Kuyruk 19: serbest kayma hakkı varsa ve hedef bütçe içindeyse fırsat saldırısı almadan kay.
  if (cmd?.type === 'move' && (actor.economy.shiftLeft ?? 0) > 0) {
    const shift: Command = { type: 'shift_move', actorId: actor.id, to: cmd.to };
    if (tryCmd(state, actor, shift).ok) return shift;
  }
  if (!cmd || cmd.type !== 'move' || actor.economy.disengaged || actor.economy.bonus || !bonusOptionsOf(actor).includes('disengage')) return cmd;
  const r = tryCmd(state, actor, cmd);
  const provokes = r.ok && r.events.some((e) => e.type === 'attack_resolved' && e.opportunity);
  return provokes ? { type: 'disengage', actorId: actor.id, bonus: true } : cmd;
}

/** Görev HARIS-ESYA: `esyaYerKarari`'nın yardımcıları. */
const ESYA_ARAC: Parameters<typeof esyaYerKarari>[4] = {
  dene: (s, a, c) => tryCmd(s, a, c), konumda: (s, a, to) => at(s, a, to), yerler: (s, a) => reachable(s, a), yuru: (s, a, sira) => guardMove(s, a, firstMove(s, a, sira)),
  aralik: (s, a, h, f) => gapFromSpot(s, a, h, f), risk: (s, a, h) => risk(s, a, h), ort: (o) => avg(o.damage) + imzaEkOrt(o.weaponId),
  dusmanlar: (s, a) => byPriority(a, foesOf(s, a), s),
};

/** Görev YZ-GIZLI: `ai/gizli191.ts`'in yardımcıları. */
const GIZLI_ARAC: GizliAraclari = {
  dene: (s, a, c) => tryCmd(s, a, c), konumda: (s, a, to) => at(s, a, to), yerler: (s, a) => reachable(s, a), yuru: (s, a, sira) => firstMove(s, a, sira), koru: (s, a, c) => guardMove(s, a, c),
  aralik: (s, a, h, f) => gapFromSpot(s, a, h, f), risk: (s, a, h) => risk(s, a, h), yol: (s, a, hedef) => approachField(s, a, hedef), ort: (d) => avg(d), menzilli: (c, s, a) => rangedCommand(c, s, a),
};

/** Sırası gelen savaşçı için bir sonraki komut. */
export function chooseCommand(state: BattleState): Command {
  if (yzHiz.acik) hatBellegiAc(state);
  return kararSec(state);
}
/**
 * Görev YZ-HIZ: soğuk başlangıç. Sayfadaki ilk kararlar, motor kodu daha hiç çalışmadığı için aynı kararın ısınmışından 1,5–2 kat uzun
 * sürer. Her adım yapay zekânın oynayacağı bir düşmanın (türü başına bir) tek aday kuralı ya da tek komut denemesidir; arayüz adımları savaş açılınca boş
 * anlarda yürütür (`ui/yzIsitma.ts`). Saf: durum, zar ve sonraki kararlar değişmez, sonuçlar atılır.
 */
export function* yzIsitma(state: BattleState): Generator<void, void, void> {
  const gorulen = new Set<string>();
  for (const [turnIndex, id] of state.order.entries()) {
    const c = state.combatants[id];
    const tur = (c && canavarKimligi(c)) ?? id;
    if (state.status !== 'active' || !c || c.side !== 'enemies' || c.hp <= 0 || gorulen.has(tur)) continue;
    gorulen.add(tur);
    const st: BattleState = { ...state, turnIndex };
    const h = aiHelpers(st, c);
    for (const d of actionDescriptors()) {
      if (d.side && d.side !== c.side) continue;
      let cmds: ReturnType<typeof d.gen> = [];
      try { cmds = d.gen(st, c, h); } catch { /* aday üretilemedi (`candidatesFor` ile aynı) */ }
      yield;
      for (const cmd of cmds) if (cmd) { tryCmd(st, c, cmd); yield; }
    }
  }
}
function kararSec(state: BattleState): Command {
  const cmd = kararVer(state);
  const actor = state.combatants[currentActorId(state)];
  if (cmd.type !== 'end_turn' || !actor?.tabanId || actor.summon || !duvarVar(state) || actor.economy.action || actor.hp <= 0 || isIncapacitated(controlConditions(actor))) return cmd;
  // MAHSER-YOL-A PR3b: duvarın ardına ulaşacak yer bulunamadıysa eylem boşa gitmez, süzgeçsiz en iyi aday.
  const en = scoredCandidates(state, actor, true, true).scored[0];
  return en && en.score > 0 ? en.cmd : cmd;
}
function kararVer(state: BattleState): Command {
  const actorId = currentActorId(state);
  const actor = state.combatants[actorId];
  const end: Command = { type: 'end_turn', actorId };
  if (!actor || state.status !== 'active' || actor.hp <= 0 || actor.asleep) return end;
  // Kuyruk 16 K16D: devriyedeki habersiz üye rotadaki sıradaki noktaya yürür (durakta bekler); diğer habersizler bekler.
  if (actor.unaware) return patrolCommand(state, actor) ?? end;
  // Incapacitated (Stunned, Paralyzed…): eylem yok; yapay zekâ yürümeyi de denemez, turunu bitirir (Görev H).
  // Kuyruk K64a: ele geçirilmiş bedeni ele geçiren yönetir (ev sahibinin Incapacitated'ı sayılmaz); bedendeki ele geçiren bekler.
  if (isIncapacitated(controlConditions(actor)) || actor.possessing || possessorDisabled(state, actor, isIncapacitated)) return end;
  // Görev ZIHIN-ATLAMA-2 (116): zihni konaktaki zihin atlayan konağı oynatır, sonra zinciri sürdürür ya da bedenine döner.
  if (actor.zihin?.konak) return mindAiStep(state, actor) ?? end;
  // Kuyruk K64b: ele geçiren bedeni bırakır (can azaldı ya da beden düşmanların arasında tek başına; `aiLeaveWanted`).
  if (aiLeaveWanted(state, actor)) { const leave: Command = { type: 'possession_leave', actorId }; if (tryCmd(state, actor, leave).ok) return leave; }
  // Görev TEMIZLIK-DND (137+): Old Friend kılığında: ihanete dek dost gibi davranır (eski dostunun yanına yürür, eylem yapmaz).
  // Görev YZ-DUVAR-ZAMAN (176+, boss profilli kâğıt): durmuş zamanda yalnız hazırlık; duvarının ardında takılınca duvarı bırakır.
  if (zamanda(state, actor)) return zamanHamlesi(state, actor) ?? end;
  const birak = duvariBirak(state, actor);
  if (birak) return birak;
  const fake = fakeFriendStep(state, actor);
  if (fake) return fake;
  // Görev CUGGUL-KAYIT (181+): sakin Cuggul saldırmaz, uzaklaşır; sıkıştıysa (null) alttaki olağan kararla savunur.
  const sakin = cuggulAdimi(state, actor);
  if (sakin) return sakin;
  // Görev YAKINDA-SIFIR Tur 7 (136+): Kidnap: kaçırıcı masumu yakalar, harita kenarına taşır ve orada turunu bitirir.
  const kidnap = kidnapStep(state, actor);
  if (kidnap) return kidnap;
  const conf = state.map?.dragon;
  const dragon = sleepingDragon(state);
  if (dragon && conf && actor.side === 'enemies' && !actor.civilian) {
    // `chance`: tur başında uyandırma eğilimi zarı; tutarsa ejderhanın yanına gider.
    if (conf.mode === 'chance' && actor.rouseTurn !== turnKey(state)) return { type: 'rouse_dragon', actorId };
    if (rousing(state, actor)) {
      const go = rouseMove(state, actor, dragon);
      if (go) return go;
    }
  }
  // Parti: ejderha uyurken Algı menzilindeyse önce menzilden çıkar (sonraki adımda saldırır).
  // Yakın dövüşe girmiş (bitişiğinde düşman olan) karakter yerinde kalır: Algı zarını göze alır.
  const engaged = actor.pos && foesOf(state, actor).some((f) => f.pos && actor.pos && gap(state, f, actor) === adjacentHexes(state));
  if (dragon?.pos && actor.side === 'party' && !actor.civilian && actor.pos && !actor.hidden && !engaged
    && hexToFt(uzak166(state, actor, dragon), state) <= wakeRule(state).perceptionFt) {
    const away = reachable(state, actor)
      .filter((s) => hexToFt(uzak166(state, { ...actor, pos: s.to }, dragon), state) > wakeRule(state).perceptionFt && risk(state, actor, s.to) < 50)
      .sort((a, b) => a.cost - b.cost);
    const go = firstMove(state, actor, away);
    if (go) return go;
  }
  // Kuyruk 33: uçan boss saldırdıktan sonra kalan hareketiyle yer düşmanlarının erişiminden çıkar (lav üstü tercih).
  const lift = bossFlightMove(state, actor);
  if (lift) return lift;
  // Kuyruk K75 (79+): yakın dövüşçü bitişik eğitimli bineğe biner; ağır yaralı bineğinden iner (mevcut komutlar).
  const mountCmd = mountDecision(state, actor, (c) => tryCmd(state, actor, c).ok);
  if (mountCmd) return mountCmd;
  // Görev KARAR104-KALAN A7 (104+): bayılınca düşen kendi silahını yerden alır (turda serbest nesne etkileşimi).
  // GLARGIN-MIDE (229+): Glargin silah kuşanmaz (boş eller Aç El zarını büyütür).
  const dropped = mideOn(state) && glarginMi(state, actor) ? undefined : ownDroppedNear(state, actor);
  if (dropped) { const pick: Command = { type: 'pick_up', actorId, objectId: dropped }; if (tryCmd(state, actor, pick).ok) return pick; }
  // Görev MALEK-CAGIRMA (185+): Çekirdek Kulu gibi sade birim (`summon.basit`) kısa yoldan karar verir (telefonda karar süresi).
  // Görev ZEMIN-SRD (225+): şiddetli rüzgârda havadaysa hareketi varken önce iner (turu havada bitiren düşer).
  const inis = ruzgarIndirir(state, actor) ? landCommand(state, actor) : null;
  if (inis) return inis;
  const karar0 = withMetamagic(state, actor, basitAdim(state, actor, end) ?? decide(state, actor, end), end);
  // Görev KUCUK-MOTOR 3 (202+): savaş boyu görünmezlik (Düşün Sisi), saldırı ya da tur sonu yerine.
  const cmd0 = ['attack', 'end_turn'].includes(karar0.type) ? sisAdimi(state, actor, karar0.type === 'end_turn' || (actor.sneakAttackDice > 0 && sneakBonus(state, actor, karar0) === 0),
    () => foesOf(state, actor), (c) => threatOf(state, c), (c) => tryCmd(state, actor, c).ok) ?? karar0 : karar0;
  // Kuyruk K73a (sürüm 62+): turu bitirmeden önce uçuşu bu tur bitenin (süre, zorunlu iniş) ya da konsantrasyonlu uçuşta canı
  // azalanın inişi (düşme riski yok).
  const cmd1 = cmd0.type === 'end_turn' && k73aOn(state) ? landCommand(state, actor) ?? cmd0 : cmd0;
  // Kuyruk MB2 (74+): binici bu adımda bir şey yapamıyorsa kontrollü bineğini yürütür (binicinin turunda, binicinin kararıyla).
  // Görev ZEMIN-SRD (225+): binici önce uçan bineğini indirir.
  const binek = cmd1.type === 'end_turn' && actor.riding ? state.combatants[actor.riding] : undefined;
  const cmd1b = binek?.controlledBy === actor.id && ruzgarIndirir(state, binek) ? landCommand(state, binek) ?? cmd1 : cmd1;
  const cmd2 = cmd1b.type === 'end_turn' ? controlledMountStep(state, actor) ?? cmd1b : cmd1b;
  // Görev KALAN100 (100+): yaklaşırken bütün hareketini harcamış, eylemi boş ve düşmana yetişemeyen yaratık Dash yapar.
  const cmd2b = cmd2.type === 'end_turn' ? ritimYuruyusu(state, actor, ucYardim(state, actor)) ?? cmd2 : cmd2;
  const cmd3 = cmd2b.type === 'end_turn' && kalan100On(state) ? dashCommand(state, actor) ?? cmd2b : cmd2b;
  // Görev ZIHIN-ATLAMA-2 (116): kendi saldırısından sonra (turu bitirecekken) zihin zincirini başlatır.
  const cmd4 = cmd3.type === 'end_turn' ? mindJumpCommand(state, actor) ?? cmd3 : cmd3;
  // Görev MALEK-CAGIRMA (185+): lav, uçurum ya da asit üstüne itilmiş süzülen boss turu bitirmeden çıkar.
  const cmd5 = cmd4.type === 'end_turn' ? suzulmeCikis(state, actor) ?? cmd4 : cmd4;
  // Görev KUCUK-MOTOR 3 (202+): ertelediği vuruş bu turun sonunda gelecekse o altıgenden güvenle çıkar (Kader Saptırma).
  const cmd = cmd5.type === 'end_turn' ? erteleKacis(state, actor) ?? cmd5 : cmd5;
  // Ejderhayı uyandırmaması gereken düşman: komut yine de uyandırıyorsa (gürültülü saldırı gibi) yapmaz.
  if (cmd.type !== 'end_turn' && mustNotWake(state, actor)) {
    const r = tryCmd(state, actor, cmd);
    if (r.ok && wakesDragon(r.events)) return (actor.side === 'party' ? sessizHamle(state, actor, cmd, end) : null) ?? end;
  }
  return cmd;
}

/** Görev KUCUK-MOTOR 3 (202+): `erteleCikis` için aday yerler, güvenlik ölçüsü ve deneme. */
function erteleKacis(state: BattleState, actor: Combatant): Command | null {
  const komsu = (h: Offset) => foesOf(state, actor).filter((f) => f.pos && adjacentFt(gapFromAt(state, actor, h, f), state)).length;
  return erteleCikis(state, actor, () => reachable(state, actor).filter((s) => s.kind === 'move' && s.toFt === undefined),
    (h) => risk(state, actor, h) <= risk(state, actor, actor.pos as Offset) && komsu(h) <= komsu(actor.pos as Offset),
    (c) => { const r = tryCmd(kenarsiz(state, actor.id), actor, c); return r.ok ? r.events : null; });
}

/**
 * Görev KALAN100 (sürüm 100+; GENEL-SAVAS-DENETIM A45): yapay zekânın Dash'i. Turu bitirecekken bu tur yürümüş ve bütün
 * hareketini harcamış, eylemi boş, Dash yapmamış ve bitişiğinde düşman olmayan yaratık Dash yapar; sonraki adım ek hareketi
 * kendi kuralıyla (yaklaşma, kaçış) kullanır. Sivil ve hareketsiz/bekleyen yaratık (bu tur yürümemiş) yapmaz.
 */
function dashCommand(state: BattleState, actor: Combatant): Command | null {
  if (actor.civilian || !actor.pos || actor.economy.action || actor.economy.dashes > 0 || actor.movementUsed <= 0) return null;
  const sp = speedHexes(actor, state);
  if (sp <= 0 || actor.movementUsed < sp) return null;
  const foes = foesOf(state, actor).filter((f) => f.pos && f.hp > 0);
  if (!foes.length || foes.some((f) => adjacentFt(gap(state, f, actor), state))) return null;
  const cmd: Command = { type: 'dash', actorId: actor.id };
  return tryCmd(state, actor, cmd).ok ? cmd : null;
}

/**
 * Kuyruk 43: yapay zekânın basit Metamagic kullanımı (bedeller `actor.metamagic`, puan `sorceryPoints`).
 * - Twinned Spell: yukarı slotta ek hedef alan büyüde; çok hedefli yukarı slot kararı bir alt slota iner, tek hedefliye
 *   aynı taraftan en yakın ikinci hedef eklenir.
 * - Quickened Spell: eylem harcanmış, bonus eylem boşken (ve kararı tur sonuysa) eylem boşmuş gibi verilen karar eylemle
 *   yapılan bir büyüyse bonus eylemle yapılır (slot kuralı motorda: turda tek slotlu büyü).
 * Her ek komut denetimden geçmezse karar olduğu gibi kalır.
 */
/** Kuyruk Y1: Heightened Spell eşikleri (puan başına beklenen hasar; başarısızlık olasılığı artışı). */
const HEIGHT_DMG = 3;
const HEIGHT_FAIL = 0.15;
function withMetamagic(state: BattleState, actor: Combatant, cmd: Command, end: Command): Command {
  const c = withMetamagic0(state, actor, cmd, end);
  return buyucu93On(state) ? withMetamagic93(state, actor, c) : c;
}

/**
 * Görev B93 (sürüm 93+): yapay zekânın ek Metamagic seçimleri. Seçeneksiz yapımda Careful (alanda dosta hasar azalıyorsa,
 * önizlemeyle) ya da Transmuted (hedef türe dirençli/bağışıksa, en çok hasar veren tür önizlemeyle, en az %25 kazanç);
 * her yapımda Seeking (saldırı zarlı büyü; bedel yalnız ıskada) ve Empowered (hasar zarlı 1+ seviye büyü) puan yedeği
 * (`MM_RESERVE`) kalıyorsa. Distant, Extended, Subtle ertelendi (hedef/menzil kararı, süre değeri, karşı büyü tehdidi).
 */
const MM_RESERVE = 2;
function withMetamagic93(state: BattleState, actor: Combatant, cmd: Command): Command {
  const mm = actor.metamagic;
  if (!mm || cmd.type !== 'cast_spell') return cmd;
  const spell = spellOf(cmd.spellName);
  if (!spell) return cmd;
  const m = mechanicsAt(state, spell);
  let out: Extract<Command, { type: 'cast_spell' }> = cmd;
  const spent = () => (out.metamagic ?? []).reduce((n, x) => n + (mm[x] ?? 0), 0);
  const left = () => resourceLeft(actor, 'sorceryPoints') - spent();
  const add = (id: string, extra: Partial<Extract<Command, { type: 'cast_spell' }>> = {}) => {
    const next = { ...out, ...extra, metamagic: [...(out.metamagic ?? []), id] };
    if (tryCmd(state, actor, next).ok) out = next;
  };
  // Görev YZ-HIZ: yalnız ortalama hasar ve kurtulma olasılığı okunur: en düşük/en yüksek zar kolları koşulmaz (ortalama aynı).
  const onizle = (c: Command) => previewCommand(state, c, undefined, { range: false });
  const foeDmg = (p: ReturnType<typeof previewCommand>) => (p.ok ? p.targets.filter((t) => !t.ally && !t.self).reduce((n, t) => n + t.damage.avg, 0) : 0);
  const allyDmg = (p: ReturnType<typeof previewCommand>) => (p.ok ? p.targets.filter((t) => t.ally || t.self).reduce((n, t) => n + t.damage.avg, 0) : 0);
  const counted = (out.metamagic ?? []).filter((x) => x !== 'empowered' && x !== 'seeking').length;
  if (counted === 0 && mm.careful !== undefined && left() >= mm.careful && spell.area && m.save) {
    const base = onizle(out);
    const c2 = { ...out, metamagic: [...(out.metamagic ?? []), 'careful'] };
    if (allyDmg(base) > 0 && allyDmg(onizle(c2)) < allyDmg(base)) add('careful');
  } else if (counted === 0 && mm.transmuted !== undefined && left() >= mm.transmuted && m.damageType && TRANSMUTE_TYPES.includes(m.damageType)) {
    const base = foeDmg(onizle(out));
    let best: { type: string; dmg: number } | null = null;
    // Görev YZ-HIZ: tür değişince isabet ve kurtulma olasılığı aynıdır; en iyi kolda bile düşmanlara daha çok vermeyen tür kazanamaz.
    const enCok = (c: Command) => (yzHiz.acik ? iyimserOnizleme(state, c, { range: false }) : null);
    const asil = enCok(out);
    for (const ty of TRANSMUTE_TYPES.filter((x) => x !== m.damageType)) {
      const donmus: Command = { ...out, metamagic: [...(out.metamagic ?? []), 'transmuted'], transmute: ty };
      const kol = asil && enCok(donmus);
      if (asil && kol && foeDmg(kol) <= foeDmg(asil)) continue;
      const d = foeDmg(onizle(donmus));
      if (!best || d > best.dmg) best = { type: ty, dmg: d };
    }
    if (best && best.dmg >= base * 1.25 + 1) add('transmuted', { transmute: best.type });
  }
  if (m.kind === 'attack' && mm.seeking !== undefined && left() >= mm.seeking + MM_RESERVE) add('seeking');
  if (spell.level >= 1 && (m.damage || m.split?.length) && mm.empowered !== undefined && left() >= mm.empowered + MM_RESERVE) add('empowered');
  return out;
}

function withMetamagic0(state: BattleState, actor: Combatant, cmd: Command, end: Command): Command {
  const mm = actor.metamagic;
  if (!mm) return cmd;
  const points = resourceLeft(actor, 'sorceryPoints');
  if (cmd.type === 'cast_spell' && !cmd.metamagic?.length && mm.twinned !== undefined && points >= mm.twinned) {
    const spell = spellOf(cmd.spellName);
    const first = cmd.targetId ?? (cmd.targetIds?.length === 1 ? cmd.targetIds[0] : undefined);
    const t = first ? state.combatants[first] : undefined;
    // Yukarı slotla çok hedef seçilmişse Twinned bir slot seviyesi kazandırır: aynı hedefler bir alt slotla.
    const lvl = cmd.slotLevel ?? spell?.level ?? 0;
    if (spell?.mechanics.upcast?.applied && spell.mechanics.upcast.targets && (cmd.targetIds?.length ?? 0) > 1 && lvl > spell.level) {
      const cheaper: Command = { ...cmd, slotLevel: lvl - 1, metamagic: ['twinned'] };
      if (tryCmd(state, actor, cheaper).ok) return cheaper;
    }
    if (spell?.mechanics.upcast?.applied && spell.mechanics.upcast.targets && t?.pos && actor.pos) {
      const others = Object.values(state.combatants)
        .filter((c) => c.id !== t.id && c.side === t.side && c.hp > 0 && c.pos && isTargetable(c))
        .sort((a, b) => gap(state, a, t) - gap(state, b, t));
      for (const o of others.slice(0, 3)) {
        const { targetId: _drop, ...rest } = cmd;
        const twin: Command = { ...rest, targetIds: [t.id, o.id], metamagic: ['twinned'] };
        if (tryCmd(state, actor, twin).ok) return twin;
      }
    }
  }
  // Kuyruk Y1 (sürüm 55): Heightened Spell yalnız kuru çalıştırma kazanç gösterirse (önizleme hedefin kurtulma
  // dezavantajını analitik puanlar): düşmanlara beklenen hasar en az bedel × `HEIGHT_DMG`, ya da başarısızlık
  // olasılığı toplamı en az `HEIGHT_FAIL` artmalı. Bedel ve puan `actor.metamagic`.
  if (ruleVersion(state) >= 55 && cmd.type === 'cast_spell' && !cmd.metamagic?.length && mm.heightened !== undefined && points >= mm.heightened) {
    const spell = spellOf(cmd.spellName);
    if (spell && spell.level >= 1 && mechanicsAt(state, spell).save) {
      const hi: Command = { ...cmd, metamagic: ['heightened'] };
      const a = previewCommand(state, cmd, undefined, { range: false });
      const b = previewCommand(state, hi, undefined, { range: false });
      if (a.ok && b.ok) {
        const foeT = (p: typeof a) => p.targets.filter((t) => !t.ally && !t.self);
        const dmg = (p: typeof a) => foeT(p).reduce((n, t) => n + t.damage.avg, 0);
        const fail = (p: typeof a) => foeT(p).reduce((n, t) => n + (t.saveP !== undefined ? 1 - t.saveP : 0), 0);
        if (dmg(b) - dmg(a) >= mm.heightened * HEIGHT_DMG || fail(b) - fail(a) >= HEIGHT_FAIL) return hi;
      }
    }
  }
  if (cmd.type === end.type && mm.quickened !== undefined && points >= mm.quickened && actor.economy.action && !actor.economy.bonus
    && actor.economy.attacksLeft <= 0) {
    const free: BattleState = { ...state, combatants: { ...state.combatants, [actor.id]: { ...actor, economy: { ...actor.economy, action: false } } } };
    const alt = decide(free, free.combatants[actor.id] as Combatant, end, true);
    if (alt.type === 'cast_spell' && spellOf(alt.spellName)?.castingTime === 'action') {
      const quick: Command = { ...alt, metamagic: [...(alt.metamagic ?? []), 'quickened'] };
      if (tryCmd(state, actor, quick).ok) return quick;
    }
  }
  return cmd;
}

/** Görev MALEK-CAGIRMA: süzülen boss kötü zeminin üstündeyse en yakın uygun yere; yetişemiyorsa ona en çok yaklaşan yere. */
function suzulmeCikis(state: BattleState, actor: Combatant): Command | null {
  if (!actor.pos || !state.map || !suzulmeKotuYerde(state, actor)) return null;
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const budget = speedHexes(actor, state) - actor.movementUsed;
  if (budget <= 0) return null;
  const hepsi = [...costsFrom(actor.pos, size, moveCostFn(state, actor), budget * 4)]
    .map(([key, cost]) => { const [col, row] = key.split(',').map(Number) as [number, number]; return { to: { col, row }, cost }; })
    .filter((x) => x.cost > 0 && !occupantAt(state, x.to, actor.id) && terrainAt(state, x.to).movement !== 'deadly' && !bodyFitProblem(state, actor, x.to, [actor.id]));
  const iyi = hepsi.filter((x) => !suzulmeYasak(state, actor, x.to)).sort((a, b) => a.cost - b.cost || a.to.row - b.to.row || a.to.col - b.to.col);
  const hedef = iyi[0];
  if (!hedef) return null;
  const spots = hedef.cost <= budget ? iyi.filter((x) => x.cost <= budget)
    : hepsi.filter((x) => x.cost <= budget && distance(x.to, hedef.to) < distance(actor.pos as Offset, hedef.to)).sort((a, b) => distance(a.to, hedef.to) - distance(b.to, hedef.to) || a.cost - b.cost);
  return firstMove(state, actor, spots.slice(0, 6).map((x) => ({ ...x, kind: 'move' as const })));
}

/**
 * Kuyruk 33 (`bossFlight`, kural sürümü 11): efsanevi eylemli uçan boss eylemini harcadıktan sonra kalan hareketiyle
 * yerdeki düşmanların bitişiğinden kalkar: erişim dışı, tercihen lav üstü (uçan lava düşmez), en yakın düşmana 6 altıgen
 * içinde (nefes/ışın menzili). Zaten erişim dışındaysa ya da yer yoksa null; eylemden önce normal karar (yaklaşma = iniş).
 */
function bossFlightMove(state: BattleState, actor: Combatant): Command | null {
  if (!globalRule(state, 'bossFlight') || !actor.pos || !state.map || !isAirborne(actor) || !bossEfsanevi(state, actor)) return null;
  // Görev DUSMAN-KAGIT-2 (A): profilin YZ bayrağı (`yz.ucus: false` kapatır; canavar bosslarda profil yok).
  // Görev MALEK-CAGIRMA (185+): süzülen boss turunu lav ya da uçurum üstünde bitirmez, vurup kaçmaz.
  if (actor.bossProfil?.yz?.ucus === false || bossSuzulur(actor)) return null;
  if (!actor.economy.action || actor.economy.attacksLeft > 0) return null;
  const ground = foesOf(state, actor).filter((f) => f.pos && !isAirborne(f));
  if (!ground.length) return null;
  // Görev UCUS-YZ-152 (152+): tehdit gövdeden (çok altıgenli gövdeye bitişik düşman); 151 ve altı merkezden.
  const threat = ucusYz152On(state)
    ? (h: Offset) => ground.some((f) => adjacentFt(gapFromAt(state, actor, h, f), state))
    : (h: Offset) => ground.some((f) => adjacentFt(distance(f.pos as Offset, h), state));
  if (!threat(actor.pos)) return null;
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const budget = speedHexes(actor, state) - actor.movementUsed;
  if (budget <= 0) return null;
  const near = (h: Offset) => Math.min(...ground.map((f) => uzak169(state, { ...actor, pos: h }, f)));
  // MESAFE-GOVDE-3 (169+ ince ızgara): gövdenin sığmadığı çapa aday değil.
  const sigar = (h: Offset) => !govde169On(state) || !bodyFitProblem(state, actor, h, [actor.id]);
  const spots = [...costsFrom(actor.pos, size, moveCostFn(state, actor), budget)]
    .map(([key, cost]) => { const [col, row] = key.split(',').map(Number) as [number, number]; return { to: { col, row }, cost }; })
    .filter((x) => x.cost > 0 && !occupantAt(state, x.to, actor.id) && terrainAt(state, x.to).movement !== 'blocked' && !threat(x.to) && withinFt(near(x.to), 30, state) && sigar(x.to))
    .map((x) => ({ ...x, lava: terrainAt(state, x.to).movement === 'deadly' ? 1 : 0 }))
    .sort((a, b) => b.lava - a.lava || a.cost - b.cost || a.to.col - b.to.col || a.to.row - b.to.row);
  for (const sp of spots.slice(0, 12)) {
    const cmd: Command = { type: 'move', actorId: actor.id, to: sp.to };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  return null;
}

/** Kuyruk 16 K16D: devriye yürüyüşü (kendi hızıyla, rotadaki sıradaki noktaya; `waitUntil` turuna dek durakta). */
function patrolCommand(state: BattleState, actor: Combatant): Command | null {
  if (!aiOn(state, 'aiPatrol')) return null;
  const g = patrolOf(state, actor);
  if (!g?.route?.length || state.round < (g.waitUntil ?? 0) || isIncapacitated(actor.conditions)) return null;
  const target = g.route[(g.routeIndex ?? 0) % g.route.length] as Offset;
  const go = moveToward(state, actor, [target]);
  return go && tryCmd(state, actor, go).ok ? go : null;
}

/** Uyandırmaya giden düşman: ejderhaya bitişik (ya da en yakın) ulaşılabilir altıgene yürür. */
function rouseMove(state: BattleState, actor: Combatant, dragon: Combatant): Command | null {
  if (!dragon.pos) return null;
  const spots = reachable(state, actor)
    .map((s) => ({ ...s, d: uzak169(state, { ...actor, pos: s.to }, dragon) }))
    .filter((s) => actor.pos && s.d < uzak169(state, actor, dragon) && risk(state, actor, s.to) < 50)
    .sort((a, b) => a.d - b.d || a.cost - b.cost);
  return firstMove(state, actor, spots);
}

/**
 * Kuyruk MB2 (74+): kontrollü bineğin adımı. Binicinin turunda binici o an bir şey yapamıyorsa (saldırı yeri erişimde değil),
 * bineğin kendi kararı (yaklaşma, kaçış, Dash, Disengage, Dodge) bineğe uygulanır; binicinin saldırısı bineğin gittiği yerden
 * sonraki adımda. Bineğin saldırı ve diğer eylemleri motor reddeder (`controlledCommandProblem`), aday olamaz.
 */
const MOUNT_STEPS = new Set<string>(['move', 'jump', 'dash', 'disengage', 'dodge', 'vertical_move', 'climb', 'stand_up']);
function controlledMountStep(state: BattleState, rider: Combatant): Command | null {
  const m = controlledMountOf(state, rider);
  if (!m || m.hp <= 0) return null;
  // Görev BINEK-DENIZ-HAVA (223+): bağın bonus eylem saldırısı (Tazyikli Su): dost vurmadan en az bir düşmanı kapsayan en iyi yön.
  const i = binekEylemSirasi(state, m), alan = i >= 0 && !m.economy.bonus && !sarjBekler(m, i) ? monsterAreaOf(m, i, state)?.spec : undefined;
  if (alan) {
    const gorunen = new Set(foesOf(state, rider).map((f) => f.id));
    const best = bestAim(state, m, alan, alan.rangeFt ?? 0, (x) => gorunen.has(x.id), { enAz: 1 });
    if (best && best.allies === 0 && best.foes > 0) {
      const cmd: Command = { type: 'monster_attack', actorId: m.id, targetId: '', attackIndex: i, ...(best.aim ? { targetHex: best.aim } : {}) };
      if (tryCmd(state, m, cmd).ok) return cmd;
    }
  }
  const c = decide(state, m, { type: 'end_turn', actorId: m.id });
  return MOUNT_STEPS.has(c.type) && tryCmd(state, m, c).ok ? c : null;
}

/** Görev UC-ALT-SINIF (228+): yeni alt sınıf adımlarının (`ai/uc228.ts`) yardımcıları. */
const ucYardim = (state: BattleState, actor: Combatant): UcYardim => ({
  foes: () => byPriority(actor, foesOf(state, actor), state), tehdit: (c) => threatOf(state, c),
  dene: (c) => { const r = tryCmd(state, actor, c); return r.ok ? r.events : null; },
  yerler: () => reachable(state, actor).filter((s) => s.kind !== 'jump' && s.toFt === undefined && risk(state, actor, s.to) < 50),
});

/** `yalnizBuyu`: çağıran yalnız büyü yanıtını kullanır (Quickened yoklaması); yürüyüşle bitecek yer taraması yapılmaz (YZ süresi). */
function decide(state: BattleState, actor: Combatant, end: Command, yalnizBuyu = false): Command {
  const actorId = actor.id;
  const canAct = !actor.economy.action || actor.economy.attacksLeft > 0;
  // Görev UC-ALT-SINIF (228+): Dans, Binbir Suret ve Glargin'in bonus/serbest adımları.
  const uc = ucAdimi(state, actor, ucYardim(state, actor));
  if (uc) return uc;
  const feature = bonusFeature(state, actor, canAct);
  if (feature) return feature;
  // Kuyruk K48 (Karadul, basit kural): bakış → dönüşüm → büyülü hedefe sürpriz vuruş.
  const widow = karadulAi(state, actor);
  if (widow) return widow;
  // Kuyruk K50: imza alt sınıf eylemleri (basit kural). Y1: bonus/serbest imza özellikleri ve G3 havuzu puanlanır.
  const sig = state.yz?.eski ? imzaAi(state, actor) : bonusEvaluated(state, actor);
  if (sig) return sig;
  // Görev KUCUK-MOTOR 3 (202+): Lanetle (Kargış Bağı) saldırıdan önce.
  const lanet = lanetAdimi(state, actor, () => byPriority(actor, foesOf(state, actor), state), (c) => tryCmd(state, actor, c).ok);
  if (lanet) return lanet;
  // Görev METIN-DUZELT PR H (211 eşya verisi): özel oku takar ve doğru hedefe atar.
  const ozelOk = okAdimi(state, actor, Math.max(0, hexToFt(speedHexes(actor, state) - actor.movementUsed, state)), () => byPriority(actor, foesOf(state, actor), state),
    (f) => partyOptions(actor, f, state).map((x) => x.cmd).find((c) => c.type === 'attack' && c.option.ranged && !c.option.spell && worthIt(state, actor, c) && !poorOdds(state, actor, c)) ?? null, (c) => tryCmd(state, actor, c).ok);
  if (ozelOk) return ozelOk;
  const ag = agAdimi(state, actor, () => byPriority(actor, foesOf(state, actor), state), (c) => { const r = tryCmd(state, actor, c); const z = r.ok ? r.events.find((e) => e.type === 'zone_created') : undefined; return z?.type === 'zone_created' ? z.zone.hexes : null; });
  if (ag) return ag;
  // Görev METIN-DUZELT PR G (212 eşya verisi): canı azalınca yanındaki tek düşmanı başka yere ışınlar.
  const konum = konumAdimi(state, actor, () => foesOf(state, actor), (c) => tryCmd(state, actor, c).ok);
  if (konum) return konum;
  // Kuyruk K48 (Moral tam modu, basit kural): eylemi duruyorsa menzildeki çökmüş dostu toparla.
  if (!actor.economy.action && actor.moralMax !== undefined) {
    for (const c of Object.values(state.combatants)) {
      if (c.id === actorId || !c.effects?.some((e) => e.id === 'moral:cokmus')) continue;
      const cmd: Command = { type: 'moral_rally', actorId, targetId: c.id };
      if (tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  // Kuyruk A6 (sürüm 35): eylemi duruyorsa bitişik, uyutulmuş/büyülenmiş dostu sarsarak uyandır (Sleep, Hypnotic Pattern).
  if (!actor.economy.action) {
    for (const c of Object.values(state.combatants)) {
      if (c.id === actorId || c.side !== actor.side || c.summon || c.hp <= 0) continue;
      if (!c.effects?.some((e) => e.shakeable || e.escapeCheck?.allyHelp) && !(c.conditionTimers ?? []).some((t) => t.wakeOnDamage && c.conditions.includes(t.condition))) continue;
      const cmd: Command = { type: 'help', actorId, targetId: c.id };
      if (tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  const surged = canAct ? null : surge(state, actor);
  if (surged) return surged;
  const hasted = canAct ? null : hasteNow(state, actor);
  if (hasted) return hasted;
  // CILA: bonus eylemle çağrıyı taşı (eylemden sonra, bonus eylem boşsa).
  const steer = canAct ? null : steerCommand(state, actor);
  if (steer) return steer;
  // Horde Breaker (Görev F): saldırdığı yaratığın yanındaki başka bir düşmana ek saldırı (turda bir kez).
  const horde = hordeBreakerCmd(state, actor);
  if (horde) return horde;
  // Yan el ek saldırısı: Nick varsa hemen (Attack eyleminin içinde), yoksa eylem bitince bonus eylem boşsa.
  if (pcSide(actor) && actor.offHandOption && offhandProblem(actor) === null && (actor.nickOffhand || (!canAct && !actor.economy.bonus))) {
    for (const f of byPriority(actor, foesOf(state, actor), state)) {
      const cmd: Command = { type: 'offhand_attack', actorId, targetId: f.id };
      if (tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  // Smite (basit kural): yakın dövüş isabetinden sonra bonus eylem boşsa; slotsuz kullanım (Paladin's Smite) hep,
  // slotla yalnızca kritik vuruşta ya da hedef 10 HP'den fazlaysa.
  if (pcSide(actor) && actor.economy.meleeHit && !actor.economy.bonus) {
    const hit = actor.economy.meleeHit;
    const target = state.combatants[hit.targetId];
    const smites = castable(actor).filter((s) => s.mechanics.kind === 'smite').sort((a, b) => Number(freeCast(actor, b.name)) - Number(freeCast(actor, a.name)) || a.level - b.level);
    for (const s of target && target.hp > 0 ? smites : []) {
      if (!freeCast(actor, s.name) && !hit.critical && (target?.hp ?? 0) <= 10) continue;
      const cmd: Command = { type: 'cast_spell', actorId, spellName: s.name, targetId: hit.targetId };
      if (tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  // Görev WARLOCK (basit kural): pact silahı isabetinden sonra Eldritch Smite, kritikte ya da hedef 20+ HP'liyse.
  if (actor.traits?.includes('eldritch-smite') && actor.economy.meleeHit?.pact) {
    const t = state.combatants[actor.economy.meleeHit.targetId];
    const cmd: Command = { type: 'eldritch_smite', actorId };
    if (t && (t.hp >= 20 || actor.economy.meleeHit.critical) && tryCmd(state, actor, cmd).ok) return cmd;
  }
  // Monk (basit kurallar, veriden): Monk silahı isabetinden sonra Stunning Strike (hedef 15 HP'den fazlaysa ya da
  // kritikse); Attack eylemi bitince Flurry of Blows (Focus varsa) ya da Martial Arts'ın bonus vuruşu.
  if (pcSide(actor) && actor.stunning && actor.economy.meleeHit) {
    const hit = actor.economy.meleeHit;
    const target = state.combatants[hit.targetId];
    const cmd: Command = { type: 'stunning_strike', actorId, targetId: hit.targetId };
    if (target && target.hp > 0 && (target.hp > 15 || hit.critical) && !target.conditions.includes(actor.stunning.condition)
      && tryCmd(state, actor, cmd).ok) return cmd;
  }
  if (pcSide(actor) && actor.bonusStrike) {
    const foes = byPriority(actor, foesOf(state, actor), state);
    const strike = (): Command | null => {
      for (const f of foes) {
        const cmd: Command = { type: 'bonus_strike', actorId, targetId: f.id, technique: 'topple' };
        if (tryCmd(state, actor, cmd).ok) return cmd;
      }
      return null;
    };
    if ((actor.economy.flurryLeft ?? 0) > 0) { const s = strike(); if (s) return s; }
    if (!canAct && !actor.economy.bonus) {
      const flurry = (actor.focusActions ?? []).find((a) => a.strikes);
      const cmd: Command | null = flurry ? { type: 'focus_action', actorId, action: flurry.id } : null;
      if (cmd && strike() && tryCmd(state, actor, cmd).ok) return cmd;
      const s = strike(); if (s) return s;
    }
  }
  // Kuyruk 19: Divine Sense: gizlenmiş Celestial/Fiend/Undead düşman varken ve etki yokken.
  if (canAct && !actor.economy.bonus && !(actor.effects ?? []).some((e) => e.senseTypes)) {
    for (const f of (actor.features ?? []).filter((x) => x.effect.kind === 'divineSense')) {
      const types = (f.effect as { types: string[] }).types;
      const cmd: Command = { type: 'use_feature', actorId, feature: f.key };
      // Kuyruk K62-ACIK: gizlenmiş düşman `foesOf`'ta yoktur (Truesight'sız elenir): bütün yaşayan düşmanlara bakılır.
      const other = actor.side === 'enemies' ? 'party' : 'enemies';
      if (Object.values(state.combatants).some((c) => c.side === other && c.hp > 0 && c.hidden && c.creatureType && types.includes(c.creatureType)) && tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  // Süren güçlendirme özelliği (Sacred Weapon; basit kural): saldırabilecekken, etkin değilse ve yakında düşman varsa.
  if (pcSide(actor) && canAct) {
    for (const f of (actor.features ?? []).filter((x) => x.effect.kind === 'buff')) {
      if (activeBuffs(state, actor).some((b) => b.source === f.name)) continue;
      const near = foesOf(state, actor).some((c) => (state.map ? !!c.pos && !!actor.pos && withinFt(gap(state, c, actor), 10, state) : heightOf(state, c) === heightOf(state, actor)));
      const cmd: Command = { type: 'use_feature', actorId, feature: f.key };
      if (near && tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  // Kuyruk K20 (ev kuralı, basit kural): Göksel Uyanış: bonus eylem boşken 10 ft içinde düşman varsa.
  if (!actor.economy.bonus) {
    const wake = (actor.features ?? []).find((f) => f.effect.kind === 'celestialAwakening');
    const near = foesOf(state, actor).some((c) => (state.map ? !!c.pos && !!actor.pos && withinFt(gap(state, c, actor), 10, state) : heightOf(state, c) === heightOf(state, actor)));
    const cmd: Command | null = wake ? { type: 'use_feature', actorId, feature: wake.key } : null;
    if (cmd && near && tryCmd(state, actor, cmd).ok) return cmd;
  }
  // Görev SORCERER (basit kural): Innate Sorcery, eylemi duruyorsa ve menzilde düşman varken büyü yapabiliyorsa.
  if (canAct && !actor.economy.bonus) {
    const innate = (actor.features ?? []).find((f) => f.effect.kind === 'innate');
    const cmd: Command | null = innate ? { type: 'use_feature', actorId, feature: innate.key } : null;
    if (cmd && castable(actor).some((s) => s.mechanics.damage && (s.mechanics.kind === 'attack' || s.mechanics.kind === 'save'))
      && foesOf(state, actor).length > 0 && tryCmd(state, actor, cmd).ok) return cmd;
  }
  // Görev CLERIC (basit kurallar, veriden): Channel Divinity ve Sanctuary.
  {
    const cmd = clericChoice(state, actor, canAct);
    if (cmd) return cmd;
  }
  // Görev B94 (94+, basit kurallar): Land's Aid, Nature's Sanctuary.
  {
    // Yalnız ilgili özelliği olan savaşçıda (YZ süresi): düşman listesi ve denemeler gereksiz yere hesaplanmaz.
    const kinds94 = new Set<string>((actor.features ?? []).map((f) => f.effect.kind));
    if (B94_KINDS.some((k) => kinds94.has(k))) {
      const foes94 = foesOf(state, actor);
      const ok94 = (c: Command) => tryCmd(state, actor, c).ok;
      const cmd = druidChoice94(state, actor, foes94, canAct, ok94) ?? paladinChoice94(state, actor, foes94, canAct, ok94) ?? rangerChoice94(state, actor, foes94, canAct, ok94);
      if (cmd) return cmd;
    }
  }
  // Görev YOLDAS-DUDUK (215+, basit kural): ciddi savaşın ilk iki turunda düdükle yoldaş çağırır.
  if (canAct && actor.duduk && !actor.duduk.cagrildi) {
    const cmd = yoldasCagirKarari(state, actor, foesOf(state, actor));
    if (cmd && tryCmd(state, actor, cmd).ok) return cmd;
  }
  // Kuyruk S1: Plane Shift ile geri çekilme (son çare).
  if (canAct) {
    const cmd = retreatChoice(state, actor);
    if (cmd) return cmd;
  }
  // Görev WIZARD (basit kural): felç eden save büyüsü (Hold Person) güçlü düşmanlara; yukarı slotta ek hedef.
  if (canAct && state.yz?.eski) {
    const cmd = holdChoice(state, actor) ?? blindChoice(state, actor) ?? sphereGuard(state, actor) ?? banishChoice(state, actor) ?? wallChoice(state, actor)
      // Denge turu (K20 ölçümü): üç+ düşmana hasar veren alan büyüsü (Fireball) varken kontrol alanı (Faerie Fire) beklemeli.
      ?? (areaSpell(state, actor, foesOf(state, actor)) ? null : controlArea(state, actor));
    if (cmd) return cmd;
  }
  // Görev DRUID (basit kural): slotu kalmamış ve konsantre olmayan Druid bonus eylemle en güçlü bilinen biçime girer.
  if (!actor.economy.bonus && !actor.shape && !actor.concentration && foesOf(state, actor).length > 0 && actor.spellSlots.every((n) => n <= 0)) {
    const forms = availableForms(monsters, actor, state.kuralSurumu ?? 1);
    const crNum = (cr: string): number => (cr.includes('/') ? Number(cr.split('/')[0]) / Number(cr.split('/')[1]) : Number(cr));
    // Görev WS92 (92+): seçili biçimler arasında da en güçlüsü (CR, sonra HP); eskiden veri sırasındaki ilki.
    const form = (ws92On(state) ? [...forms].sort((a, b) => crNum(b.cr) - crNum(a.cr) || b.hp - a.hp) : forms)[0];
    const cmd: Command | null = form ? { type: 'wild_shape', actorId, form: form.id } : null;
    if (cmd && tryCmd(state, actor, cmd).ok) return cmd;
  }
  // Görev WS92 (92+, basit kural): Wild Shape biçimindeki Druid, biçimin geçici HP'si bitmiş ve slotu varken (Beast Spells
  // yoksa) bonus eylemle normal hâline döner (büyüyle devam etsin).
  if (ws92On(state) && !actor.economy.bonus && actor.shape && !actor.shape.polymorph && !actor.shape.possession && (actor.tempHp ?? 0) <= 0
    && actor.spellSlots.some((n) => n > 0) && !actor.traits?.includes('beast-spells') && wildShapeFeature(actor)) {
    const cmd: Command = { type: 'wild_shape', actorId };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  // Görev BARD (basit kural): bonus eylemle Bardic Inspiration; en çok saldıran, zarı olmayan, menzildeki dosta.
  if (!actor.economy.bonus && foesOf(state, actor).length > 0) {
    const insp = (actor.features ?? []).find((f) => f.effect.kind === 'inspire');
    // DENGE-4: yapay zekâ Font of Inspiration'la slot harcamaz (slotlar Hypnotic Pattern, Slow gibi büyülere kalır);
    // yalnızca kullanım varken. Oyuncu slotla ilhamı elle seçebilir.
    if (insp && (!insp.resource || resourceLeft(actor, insp.resource) > 0)) {
      const allies = Object.values(state.combatants).filter((c) => c.side === actor.side && c.id !== actor.id && !c.civilian && c.hp > 0 && !c.summon
        && !c.effects?.some((e) => e.inspire)).sort((a, b) => b.attacksPerAction - a.attacksPerAction || b.level - a.level);
      for (const a of allies) {
        const cmd: Command = { type: 'use_feature', actorId, feature: insp.key, targetId: a.id };
        if (tryCmd(state, actor, cmd).ok) return cmd;
      }
    }
  }
  // Saldırı zarı güçlendirmesi (Bless; basit kural, veriden: dostlara saldırı zarı eklentisi veren etki büyüsü): eylemi
  // duruyorsa, konsantre değilse ve sürdürülen daha güçlü konsantrasyon büyüsü (Spirit Guardians, Spiritual Weapon)
  // yoksa; menzildeki dostlar (önce kendisi), hedef sayısı kadar. Konsantrasyonu bozmaz (`castable` süzer).
  // MAHSER-YOL-A pilot: canavar tabanlı kâğıtta yalnız bu tur saldıramıyorsa (eylemini dost güçlendirmesine harcamaz).
  if (pcSide(actor) && !actor.economy.action && !actor.concentration && foesOf(state, actor).length > 0 && !tabanSaldirabilir(state, actor)) {
    const lingering = castable(actor).some((s) => s.concentration && !!s.mechanics.lingering);
    const buff = lingering ? undefined : castable(actor).find((s) => s.mechanics.kind === 'effect' && s.mechanics.effect?.side === 'ally'
      && s.mechanics.effect.dice?.on.includes('attack'));
    if (buff) {
      const allies = Object.values(state.combatants).filter((c) => c.side === actor.side && !c.civilian && c.hp > 0
        && (c.id === actor.id || !state.map || (!!c.pos && !!actor.pos && hexToFt(gap(state, c, actor), state) <= buff.rangeFt)))
        .sort((a, b) => Number(b.id === actor.id) - Number(a.id === actor.id));
      const cmd: Command = { type: 'cast_spell', actorId, spellName: buff.name, targetIds: allies.slice(0, buff.mechanics.effect?.targets ?? 1).map((c) => c.id) };
      if (allies.length >= 2 && tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  // Reckless Attack (basit kural): HP yarıdan fazlaysa ve şu an yapılacak en iyi şey STR ile silah saldırısıysa.
  if (pcSide(actor) && actor.canReckless && actor.hp > actor.maxHp / 2 && recklessProblem(actor) === null) {
    const first = bestNow(state, actor);
    // Görev DENGE-DUZELT 1 (121+): yalnız yakın dövüş ve saldırı zaten avantajlı değilse.
    const melee121 = (c: Command) => {
      if (!yz121On(state)) return true;
      if (c.type !== 'attack' || c.option.ranged) return false;
      const r = tryCmd(state, actor, c);
      const ev = r.ok ? r.events.find((e) => e.type === 'attack_resolved') : undefined;
      return !ev || ev.type !== 'attack_resolved' || ev.mode !== 'advantage';
    };
    if (first?.type === 'attack' && first.option.ability === 'str' && !first.option.spell && melee121(first)) return { type: 'reckless', actorId };
  }

  // Haritasız savaş: düşman en düşük HP oranlıya saldırır; parti en iyi seçeneği seçer.
  if (!state.map || !actor.pos) {
    if (actor.side === 'enemies' && !sheetFoe(actor)) {
      if (!canAct) return end;
      const target = Object.values(state.combatants)
        .filter((c) => c.side === 'party' && c.hp > 0 && !hiddenFromTruesight(state, actor, c))
        .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (!target) return end;
      return monsterCommands(actor, target.id, false).find((cmd) => tryCmd(state, actor, cmd).ok) ?? end;
    }
    return evaluatedNow(state, actor) ?? end;
  }

  if (saplandi(state, actor)) return canAct && tryCmd(state, actor, { type: 'escape', actorId }).ok ? { type: 'escape', actorId } : end;
  // Yakalanmış: önce eylemiyle kaçmayı dener. Yerdeyse (hareketi yetiyorsa) önce ayağa kalkar.
  const escape: Command = { type: 'escape_grapple', actorId };
  if (actor.grapple && !actor.economy.action && tryCmd(state, actor, escape).ok) return escape;
  // CILA: büyünün tuttuğu yaratık (Entangle, Web) da önce eylemiyle kurtulmayı dener.
  const free: Command = { type: 'escape', actorId };
  if (actor.effects?.some((e) => e.escapeCheck) && !actor.economy.action && tryCmd(state, actor, free).ok) return free;
  if (actor.conditions.includes('Prone') && standUpProblem(actor, state) === null) return { type: 'stand_up', actorId };

  // Masum: hiçbir şey yapmaz (sırası motor tarafından atlanır).
  if (actor.civilian) return end;
  // Saldıramayan çağrılmış yaratık (familiar): sahibinin yanında kalır, Yardım ya da Kaçın.
  if (actor.summon?.noAttack) return familiarCommand(state, actor, canAct, end);
  // Görev B2: dokunulamaz çağrı (Flaming Sphere, ruh sürüsü): alanına en çok düşman (en az dost) alan yere, sonra çarpma.
  if (actor.summon?.intangible) return companionCommand(state, actor, canAct, end);
  // Kuyruk 19: Find Steed atının bonus eylemleri: yarı canın altındaki bitişik dosta Healing Touch; görülen en güçlü düşmana Fell Glare.
  if (!actor.economy.bonus && steedActions(state, actor).length) {
    const kinds = steedActions(state, actor);
    const hurt = Object.values(state.combatants).filter((c) => c.side === actor.side && !c.summon && c.hp > 0 && c.hp < c.maxHp / 2 && c.pos && actor.pos && adjacentFt(gap(state, c, actor), state))[0];
    const glare = foesOf(state, actor).sort((a, b) => b.hp - a.hp)[0];
    const pick: Command | null = kinds.includes('healing-touch') && hurt ? { type: 'steed_action', actorId, kind: 'healing-touch', targetId: hurt.id }
      : kinds.includes('fell-glare') && glare ? { type: 'steed_action', actorId, kind: 'fell-glare', targetId: glare.id } : null;
    if (pick && tryCmd(state, actor, pick).ok) return pick;
  }

  // Kuyruk 14 K14A: düşman, yolundaki kapalı (kilitsiz) kapıyı tek etkileşimle açar (kırmaz, kilidi açmaz).
  const door = enemyDoor(state, actor);
  if (door) return door;
  // Görev V2-KILIT A (148+): yolu kesen kapı: iki taraf elle açar, kendi tarafındaki kolu çeker ya da kapıya saldırır.
  const gate = kapiKolOn(state) ? blockingGateCommand(state, actor, canAct) : null;
  if (gate) return gate;
  // Kuyruk 16 K16D: barut fıçısı (alanında ≥ 2 kahraman, hiç müttefik yok) ve hedef taşıyıcısını/çıkışı kesme.
  const keg = canAct && aiOn(state, 'aiKeg') ? enemyKeg(state, actor) : null;
  if (keg) return keg;
  const cut = aiOn(state, 'aiCutRunner') ? enemyObjective(state, actor, canAct) : null;
  if (cut) return cut;
  // Kuyruk 18 H5: Ork Kampı takviyesi (hornReinforce) sürerken parti çadırları hedefler (çadır ayakta kaldıkça dalga gelir).
  const tent = canAct && aiOn(state, 'aiTentTarget') ? partyTent(state, actor) : null;
  if (tent) return tent;
  // Görev S3: hedef (ulaş, yok et, al ve çıkar) savaştan önce gelir.
  const goal = goalCommand(state, actor, canAct);
  if (goal) return goal;
  // Görev S1: kıstırılmış menzilli büyücü ışınlanır (Misty Step).
  const blink = teleportEscape(state, actor);
  if (blink) return blink;
  // Y1 G2 (arazi farkındalığı): tehlikeli altıgende (alev, zehir bulutu, lav kıyısı…) duruyorsa önce daha güvenli bir
  // yere yürür (orada da eylem yapabiliyorsa o yer önce; yoksa en güvenlisi).
  const leave = state.yz?.eski ? null : leaveHazard(state, actor);
  if (leave) return leave;
  // Görev ALPHAZAR-DALIS (126+): işaretli canavar batıksa turunun başında yüzeye çıkar, eylemini kullandıysa bonus eylemle dalar.
  const dalis = dalisAiCommand(state, actor, (c) => tryCmd(state, actor, c).ok);
  if (dalis) return dalis;
  // Görev GEM-IMZA-HAREKET (130+): taş ejderha imzası (Sigma/Gamma turun başında; Omega/Delta saldırı için iner, sonra kazar/yükselir).
  // Görev OMEGA-YZ-150 (150+): yer altındaki Omega saldırmak için (ya da art arda yer altı sınırında) çıkamıyorsa (hücre dolu)
  // yer altında en yakın çıkılabilir yere yürür; sınırdaysa bu tur imzayla yeniden kazmaz.
  const up150 = omegaYzOn(state) ? omegaUp150(state, actor) : null;
  if (up150) return up150;
  const gem = gemImzaAiCommand(state, actor, (c) => tryCmd(state, actor, c).ok);
  if (gem && !(gem.type === 'monster_ability' && forcedUp150(state, actor))) return gem;
  const now = devamSaldiri(state, actor) ?? evaluatedNow(state, actor);
  // Görev HARIS-ESYA (180+): eşyayla ışınlanan tabanlı boss (Misty Step, Gölge Adımı): vuruş yeri ve kaçış.
  const esya = esyaYerKarari(state, actor, now, canAct, ESYA_ARAC);
  if (esya) return esya;
  // Kuyruk K73a (sürüm 62+): menzilli uçan parti üyesi yerdeki yakın dövüşçülerin erişiminin üstüne yükselir; menzilli
  // yürüyen sur tepesine tırmanır (uçan konar): saldırmadan önce, bitişikte düşman yokken, oradan da saldırabiliyorsa.
  const lifted = k73aOn(state) ? riseCommand(state, actor, now, canAct) ?? perchCommand(state, actor, now, canAct) : null;
  if (lifted) return lifted;
  // Kuyruk K73b (sürüm 63+): yüksekteki (sur tepesi, kat, duvar yüzü) uçmayan, yürüyerek saldıramıyorsa ya da kıstırılmışsa
  // aşağı atlar (canı en kötü düşme hasarını kaldırıyorsa).
  const dropped = k73bOn(state) ? dropCommand(state, actor, now, canAct) : null;
  if (dropped) return dropped;
  // Görev KANCA-122 B3 (122+): Dalgıç derin suda yüzeyde, 30 ft içinde suda düşman varken dalar (yalnız Dalgıç).
  const dove = dalgicDive(state, actor);
  if (dove) return dove;
  // Kuyruk K73c (sürüm 64+): batık nefesi tükenmeden ya da saldıramıyorsa yüzeye; kazan düşman yalnız hedefe ulaşmak için kazar.
  // Kuyruk K73e (sürüm 65+): YZ kazma (yaklaşma, kaçış, çıkış) ve dalış (kaçınma, yaklaşma, nefes sınırının yarısında çıkış).
  // Görev ALPHAZAR-DALIS (126+): işaretli canavarda K73e dalışı kapalı (yukarıdaki döngü yerine geçer).
  // Görev GEM-KADIM-DENGE (131+): imzayla kazmış (eylemi kullanılmış) Omega Kadim bu tur yer altında kalır (genel çıkış kararı yok).
  const gemHold = actor.burrowed && !!actor.economy.action && gemOmegaTekTur(state, actor);
  const k73c = gemHold ? null : k73eOn(state) ? (dalisSpec(state, actor) ? null : waterCommand65(state, actor, now)) ?? burrowCommand65(state, actor, now, canAct)
    : k73cOn(state) ? waterCommand(state, actor, now) ?? burrowCommand(state, actor, now, canAct) : null;
  if (k73c) return k73c;
  // Parti: bu tur yürüyerek çok daha iyi bir saldırı yapabiliyorsa (en az %25 fazla ortalama
  // hasar; örn. savaşçı arbalet yerine kılıç) önce oraya yürür. Güvenli ve en ucuz yerler.
  if (now && canAct && pcSide(actor) && !actor.civilian && actor.movementUsed < speedHexes(actor, state)) {
    // Y2: karşılaştırma iki uçta aynı ölçüyle (`bestNow`): değerlendiricinin buradaki seçimi ile eski kuralın oradaki
    // seçimi farklı komutlar olunca iki altıgen arasında ileri-geri yürüyordu (Mağara beraberlikleri; YZ-DENETIM Y2).
    const legacyHere = state.yz?.eski ? null : bestNow(state, actor);
    const here = Math.max(commandScore(state, actor, now), legacyHere ? commandScore(state, actor, legacyHere) : 0);
    // Görev YZ-DUZELT (114+): tekil yakın dövüşçü menzilli partiye kapanır (eşik `yz114.tekil`; tank rolünde daha düşük), yalnız
    // yakın dövüş saldırısı yapacağı yere. 113 ve altı ve grup: eski eşik (%25 daha iyi).
    // MAHSER-YOL-A PR2: tabanlı kâğıt zaten bir düşmana bitişikse kapanma aramaz (eşit puanlı iki yer arasında gidip geliyordu).
    const closer = aiKip(state, actor) === 'tekil' && meleeMinded(actor);
    const temas = !!actor.tabanId && meleeMinded(actor) && foesOf(state, actor).some((f) => f.pos && adjacentFt(gap(state, f, actor), state));
    const factor = closer ? (roleOf(actor) === 'tank' ? Y114.tekil.tankKapanOran : Y114.tekil.kapanOran) : 1.25;
    if (here > 0 && !temas) {
      const foesNow = closer ? foesOf(state, actor).filter((f) => f.pos) : [];
      const spots = reachable(state, actor)
        .filter((sp) => risk(state, actor, sp.to) < 50)
        // YZ-DUZELT (114, tekil kapanma): yalnız bir düşmana bitişik yerler (en ucuz 24'ü; uzaktaki parti listeye girer).
        .filter((sp) => !closer || foesNow.some((f) => adjacentFt(gapFromSpot(state, actor, sp.to, f), state)))
        .sort((a, b) => a.cost - b.cost)
        .slice(0, actor.tabanId ? TABAN_YER / 2 : 24);
      // Yerler sırayla denenir, ilk geçerli yerde durulur (YZ süresi; sonuç bütün listeyi süzmekle aynı).
      const esik = esikSecenekleri(state, actor, here * factor);
      for (const sp of spots) {
        const there = at(state, actor, sp.to);
        const mover = { ...actor, pos: sp.to };
        if (esik && !esik.some((c) => tryCmd(there, mover, c).ok)) continue;
        const cmd = bestNow(there, mover);
        if (!(cmd !== null && !poorOdds(there, mover, cmd) && commandScore(there, mover, cmd) >= here * factor
          && (!closer || (cmd.type === 'attack' && !cmd.option.ranged) || (!!actor.tabanId && cmd.type === 'multiattack')))) continue;
        const go = guardMove(state, actor, firstMove(state, actor, [sp]));
        if (go) return go;
      }
    }
  }
  // Görev DENGE-SIFIR (138+): Multiattack'ı erişimde düşman olmadığı için yalnız yerine geçen büyüye inmiş canavar (Yetişkin/Kadim
  // ejderhaların Acid Arrow, Shatter, Mind Spike… değişimi) saldırılarını yapabileceği yere yürür: düşmana bitişik, güvenli, en ucuz
  // yerlerde değerlendiricinin en iyi adayı şimdikinin %25 fazlasıysa. Eskiden her tur uzaktan tek büyüyle yetiniyordu.
  const spellOnly = dengeSifirOn(state) && now?.type === 'multiattack' && canAct && !pcSide(actor) && !!actor.monsterId && !actor.civilian
    && !!actor.pos && (now.plan ?? []).length > 0 && (now.plan ?? []).every((st) => !!st.spell && !st.attack)
    && actor.movementUsed < speedHexes(actor, state);
  // Görev GOVDE-158 (158+): çok altıgenli gövdeli, Multiattack'ı olan canavar temas yokken yalnız tek (uzun erişimli ya da menzilli)
  // saldırı yapabiliyorsa aynı kuralla Multiattack'ı yapabileceği yere yürür (Alpha: 20 ft Tail erişiminde durup her tur tek Tail
  // atıyordu). Tek altıgenli yaratık değişmez (158 = 157).
  const multiYakin = !spellOnly && govde158On(state) && isMultiHex(state, actor) && !!now && now.type !== 'multiattack' && canAct && !pcSide(actor) && !!actor.monsterId
    // Görev YOLDAS-DUDUK: yoldaşın nefesi zaten en iyi hamlesi: yakın yerler ayrıca denenmez (karar süresi).
    && !(cagriliYoldas(actor) && now.type === 'monster_attack' && !!actor.attacks[now.attackIndex]?.area)
    && !actor.civilian && !!actor.pos && !!actor.multiattack && actor.movementUsed < speedHexes(actor, state)
    && !foesOf(state, actor).some((f) => f.pos && adjacentFt(gap(state, actor, f), state));
  // Görev GUMUS-KILIT-160 (160+): Multiattack'ı erişimde düşman olmadığı için yalnız yerine geçen kullanıma (büyü olmayan alan
  // saldırısı ya da ek kullanım; Gümüş ejderhanın Paralyzing Breath'i) inmiş canavar da aynı kuralla yürür. Eskiden ne DENGE-SIFIR
  // (yalnız büyü) ne GOVDE-158 (Multiattack olmayan hamle) kapsıyordu: Gümüş Kadim yerinde kalıp her tur yalnız felç ediyordu.
  const yerineOnly = !spellOnly && gumusKilitOn(state) && now?.type === 'multiattack' && canAct && !pcSide(actor) && !!actor.monsterId
    && !actor.civilian && !!actor.pos && (now.plan ?? []).length > 0 && actor.movementUsed < speedHexes(actor, state)
    && !(now.plan ?? []).some((st) => !!st.attack && (multiSpecOf(state, actor)?.names ?? []).includes(st.attack));
  if (spellOnly || multiYakin || yerineOnly) {
    const here = scoredCandidates(state, actor, false, true).scored[0]?.score ?? 0;
    const foes0 = foesOf(state, actor).filter((f) => f.pos);
    const spots = reachable(state, actor).filter((sp) => sp.kind === 'move' && risk(state, actor, sp.to) < 50
      && foes0.some((f) => adjacentFt(gapFromSpot(state, actor, sp.to, f), state))).sort((a, b) => a.cost - b.cost).slice(0, DS.yerAday);
    // GUMUS-KILIT-160: yerine geçen kullanım yakında da planda kalır (Paralyzing Breath + Rend'ler), eşik şimdikinden iyi olmak.
    const yeter = Math.max(here, 0) * (yerineOnly ? DS.yerineOran : DS.oran) + 1;
    // Görev YZ-HIZ: yerler sırayla: eşiği geçen ve motorun kabul ettiği ilk yer seçilir, sonrakiler puanlanmaz.
    for (const sp of spots) {
      const there = at(state, actor, sp.to);
      if ((scoredCandidates(there, there.combatants[actor.id] as Combatant, false, { yeter }).scored[0]?.score ?? 0) < yeter) continue;
      const m = firstMove(state, actor, [sp]);
      if (!m) continue;
      const go = guardMove(state, actor, m);
      if (go) return go;
      break;
    }
  }
  // K59 (Dunganga, veride `yzYaklas`): yakın menzilli imza eylemi (Ninni 30 ft yarıçap, Sepet 30 ft) yalnız oradan
  // yapılabildiği için büyücü uzakta kalınca hiç seçilmiyordu. Temas yokken, eylem duruyorken: güvenli, düşmana
  // bitişik olmayan yerlerde değerlendiricinin en iyi imza adayı şimdiki en iyi hamleden iyiyse önce oraya yürür.
  // Yalnız işaretli eylemi olan yaratık (diğer alt sınıflar ve canavarlar değişmez).
  const near = nearImzaMove(state, actor, canAct, now);
  if (near) return near;
  // K59 (Usta, iki taraf): temas yokken (bitişik düşman yok: fırsat saldırısı yok) yetişilebilen başka bir hedefin
  // değerlendirici puanı şimdikinin `yerDegistir` katıysa önce oraya yürür (odaklı saldırı: yaralı/öldürülebilir hedef).
  // Ölçüm (K59): düşman tarafında zayıflattı (parti %72,8 → %75,3), parti tarafında güçlendirdi (+5): veride taraf listesi.
  const ustaNow = !state.yz?.eski && difficultyOf(state, actor.side) === 'usta' && USTA.yerDegistirTaraf.includes(actor.side) ? USTA : null;
  if (ustaNow && now && canAct && !actor.civilian && actor.pos && actor.movementUsed < speedHexes(actor, state)
    && !foesOf(state, actor).some((f) => f.pos && adjacentFt(gap(state, f, actor), state))) {
    const here = scoredCandidates(state, actor, false, true).scored[0]?.score ?? 0;
    if (here > 0) {
      const seen = new Set<string>();
      const spots: Spot[] = [];
      for (const sp of reachable(state, actor).filter((x) => risk(state, actor, x.to) < 50).sort((a, b) => a.cost - b.cost).slice(0, 30)) {
        const tgt = foesOf(state, actor).filter((f) => f.pos && adjacentFt(gapFromSpot(state, actor, sp.to, f), state)).map((f) => f.id).sort().join(',');
        if (!tgt || seen.has(tgt)) continue;
        seen.add(tgt);
        spots.push(sp);
        if (spots.length >= ustaNow.yerAday) break;
      }
      const best = spots.length ? ustaSpotOrder(state, actor, spots, ustaNow)[0] : undefined;
      if (best) {
        const there = at(state, actor, best.to);
        const v = scoredCandidates(there, there.combatants[actor.id] as Combatant).scored[0]?.score ?? 0;
        const go = v >= here * ustaNow.yerDegistir ? guardMove(state, actor, firstMove(state, actor, [best])) : null;
        if (go) return go;
      }
    }
  }
  // Steady Aim (Görev F): hareket etmeden, bu saldırı avantajsızsa (Sneak Attack tutmuyorsa) önce bonus eylemle nişan al.
  const aim = steadyAimFirst(state, actor, now);
  if (aim) return aim;
  // Haydut: buradan Sneak Attack tutmuyorsa, tutacağı (güvenli) bir yere yürür.
  // Y2: eski kural burada Sneak Attack buluyorsa yürümez (değerlendiricinin seçimi farklı olsa da; ileri-geri yürüme).
  const sneakHere = (): boolean => { const l = state.yz?.eski ? null : bestNow(state, actor); return !!l && sneakBonus(state, actor, l) > 0; };
  if (now && canAct && actor.sneakAttackDice > 0 && actor.sneakTurn !== `${state.round}:${state.turnIndex}` && sneakBonus(state, actor, now) === 0 && !sneakHere()) {
    const better = reachable(state, actor)
      .filter((s) => risk(state, actor, s.to) < 50)
      .sort((a, b) => a.cost - b.cost)
      .slice(0, 20)
      .filter((s) => {
        const there = at(state, actor, s.to);
        const mover = { ...actor, pos: s.to };
        const cmd = bestNow(there, mover);
        return cmd !== null && sneakBonus(there, mover, cmd) > 0 && !poorOdds(there, mover, cmd);
      });
    const go = guardMove(state, actor, firstMove(state, actor, better));
    if (go) return go;
  }
  // Kötü koşullu atışta önce daha iyi bir yere yürü (siper arkasından karşılıklı dezavantajlı
  // atışla savaşın kilitlenmemesi için); öyle bir yer yoksa yine de yap.
  // Y2: değerlendiricinin seçimi kötü koşullu (dezavantaj, yoğun siper) ama eski kural burada iyi koşullu bir eylem
  // buluyorsa yer değiştirmez: seçim olasılığı zaten içeriyor; yalnız ikisi de kötüyse daha iyi yere yürür (yoksa
  // değerlendirici ile eski kural farklı hedef seçince iki altıgen arasında ileri-geri yürüyordu; YZ-DENETIM Y2).
  const poorNow = now !== null && canAct && poorOdds(state, actor, now);
  const legacyNow = poorNow && !state.yz?.eski ? bestNow(state, actor) : null;
  const poor = poorNow && !(legacyNow && !poorOdds(state, actor, legacyNow));
  // Görev YZ-GIZLI (191+): menzilli düşman isabet şansı eşit yerlerden siperli olanına geçip saldırır.
  if (now && !poor) return (canAct ? siperYeri(state, actor, now, () => foesOf(state, actor), GIZLI_ARAC) : null) ?? withBrutal(state, actor, withCunning(state, actor, now));
  const foes = foesOf(state, actor);
  // Görev YZ-KARANLIK (194+): karanlıkta hiç düşman görmeyen yaratık karşı tarafı arayarak yürür (eylemi bitmiş olsa da).
  const karanlik = (): Command | null => (foes.length || yalnizBuyu ? null : karanlikAdimi(state, actor, GIZLI_ARAC, (a) => foesOf(state, a)));
  // Görev YZ-GIZLI (191+): eylemi biten, bonus eylemle gizlenebilen yaratık sipere çekilip gizlenir; arama turu kalan hareketle sürer.
  if (!canAct) return now ?? gizlenAdimi(state, actor, foes, GIZLI_ARAC) ?? bulduYaklas(state, actor, foes, GIZLI_ARAC) ?? (actor.economy.dashes > 0 ? aramaAdimi(state, actor, foes, GIZLI_ARAC) ?? dashYaklas(state, actor, foes) : null) ?? karanlik() ?? end;

  // Görev YZ-GIZLI (191+): görünen düşman yok, gizlenen var: son görüldüğü yerde arar.
  if (foes.length === 0) {
    // Yeri bilinen gizlenmiş düşman varsa önce o; yoksa önce karanlıkta görülmeyenler.
    const izli = izliGizli(state, actor);
    return now ?? (izli ? null : karanlik()) ?? (yalnizBuyu ? null : aramaAdimi(state, actor, foes, GIZLI_ARAC)) ?? (izli ? karanlik() : null) ?? end;
  }
  // Bundan sonra büyü yalnız uçuş büyüsünden ya da kilit açmadan gelebilir.
  if (yalnizBuyu && !now && !kilitli(state, actor) && !castable(actor).some((s) => s.mechanics.kind === 'effect' && (s.mechanics.effect?.fly ?? 0) > 0)) return end;
  // Kuyruk K71c: uçan düşmanın yer ve düşük düzey yerleri (birleşik uçuş).
  const spots0 = reachable(state, actor);
  let spots = cellsOn(state) ? [...spots0, ...airSpots(state, actor, spots0)] : spots0;
  // MAHSER-YOL-A PR2: imza silahı fırlatılabilen yakın dövüşçü boss "menzilli" sayılmaz (bitişikten kaçınmaz).
  // Görev YZ-BAGISIKLIK (170+): görünen bütün düşmanların bağışık olduğu menzilli silah yaratığı "menzilli" yapmaz (yaklaşır).
  const yarar = (o: AttackOption) => !yzBagisikOn(state) || foes.some((f) => !silahaBagisik(state, actor, f, o));
  const ranged = pcSide(actor) && actor.weaponOptions.some((o) => o.ranged && yarar(o)) && !(actor.tabanId && meleeMinded(actor));
  // Kuyruk 43: `h` çapasındaki gövdeden hedefin gövdesine (çok altıgen kapalıyken `distance`).
  const gapFrom = (h: Offset, t: Combatant) => gapFromAt(state, actor, h, t);
  const enemyNear = (h: Offset) => foes.some((f) => f.pos && gapFrom(h, f) === adjacentHexes(state));

  // Eylem yapabileceği en ucuz ve en güvenli altıgen (menzilli parti üyesi bitişikten kaçınır).
  // Y1 G2: menzilli yaratık yükseklik kuralı açıkken yüksek zemini tercih eder (seviye başına 1 maliyet indirimi).
  // Kuyruk K71d (sürüm 59+, K8): havadaki/yüzdeki yaratık yüksek zemin sayılmaz (tercih yok).
  const lift0 = (h: Offset) => (!state.yz?.eski && heightCombatRule(state) && !(katmanOn(state) && (s0Aloft(actor))) && (ranged || actor.weaponOptions.some((o) => o.ranged && yarar(o)) || actor.attacks.some((a) => a.ranged)) ? heightAt(state, h) : 0);
  // Kuyruk K73a (sürüm 62+): menzilli yaratık K8 yüksek zemini (mutlak zemin + duruş yüksekliği, en yakın düşmandan ≥ 10 ft)
  // ek indirimle tercih eder (katmansız haritada sur tepesi/kat da); havadaki/süzülen için yok (K8 vermez).
  const rangedAny = ranged || actor.weaponOptions.some((o) => o.ranged && yarar(o)) || actor.attacks.some((a) => a.ranged);
  const k73 = k73aOn(state) && rangedAny;
  const lift = (h: Offset, alt?: number) => lift0(h) + (k73 ? highGroundBonus(state, actor, foes, h, alt ?? altitudeOf(actor)) : 0);
  const scoreOf = (list: Spot[]) => list
    .map((s) => ({ ...s, score: s.cost + risk(state, actor, s.to) + (ranged && enemyNear(s.to) ? 3 : 0) - lift(s.to, s.toFt) }))
    .sort((a, b) => a.score - b.score);
  let scored = scoreOf(spots);
  // Kuyruk K71c: yerdeki uçan düşman yerden saldıramıyorsa (kalabalık, kuşatılmış hedef) düşük düzey yerleri (düşmanların
  // üstü) tembel olarak eklenir (tek Dijkstra; yerden saldırabilen uçan için hiç hesaplanmaz).
  const lowLater = cellsOn(state) && (actor.altitudeFt ?? 0) === 0 ? () => airLowSpots(state, actor, spots0) : null;
  // K59 (Usta): saldırı yeri adayları çoğaltılır ve oradaki en iyi değerlendirici puanına göre sıralanır (yakın olan değil,
  // en değerli hedef: yaralı, öldürülebilir, tehlikeli); Normal/Kolay eskisi gibi en ucuz üç yer.
  const usta = !state.yz?.eski && difficultyOf(state, actor.side) === 'usta' ? USTA : null;
  let attackSpots: Spot[] = [];
  // Usta: hedef başına en ucuz yer (aynı hedefin yanındaki yerler tek aday), en çok `yerAday` hedef.
  const targetsSeen = new Set<string>();
  for (let pass = 0; pass < 2; pass++) {
  if (pass === 1) {
    const low = attackSpots.length === 0 && lowLater ? lowLater() : [];
    if (!low.length) break;
    spots = [...spots, ...low];
    scored = scoreOf(low);
  }
  // MAHSER-YOL-A PR2 (YZ süresi): uçan, hızlı tabanlı bossta yüzlerce yer var: önce düşmana bitişik en iyi 24, sonra kalanların en iyi 24'ü.
  const tarama = !actor.tabanId ? scored : [...scored.filter((s) => enemyNear(s.to)).slice(0, TABAN_YER), ...scored.filter((s) => !enemyNear(s.to)).slice(0, TABAN_YER)];
  for (const s of tarama) {
    const there = at(state, actor, s.to, s.toFt);
    const mover = { ...actor, pos: s.to, ...(s.toFt === undefined ? {} : { altitudeFt: s.toFt }) };
    const cmd = bestNow(there, mover);
    if (cmd && (!poor || !poorOdds(there, mover, cmd))) {
      if (usta) {
        const near = foes.filter((f) => f.pos && adjacentFt(gapFrom(s.to, f), state)).map((f) => f.id).sort().join(',') || ((cmd as { targetId?: string }).targetId ?? '');
        if (targetsSeen.has(near)) continue;
        targetsSeen.add(near);
      }
      attackSpots.push(s);
      if (attackSpots.length >= (usta ? usta.yerAday : 3)) break;
    }
  }
  }
  if (usta && attackSpots.length > 1) attackSpots = ustaSpotOrder(state, actor, attackSpots, usta);
  const go = guardMove(state, actor, firstMove(state, actor, attackSpots));
  if (go) return go;
  if (now) return now;
  // Görev S1: yürüyerek hiçbir düşmana yetişemiyorsa ve uçarak yetişebilecekse kendine Fly.
  const fly = flyToReach(state, actor, attackSpots.length > 0);
  if (fly) return fly;
  // YZ-DONUK-HAVA (173+): art arda sonuçsuz turlar geçiren yaratık en ucuz sağ kalınan yoldan ilerler.
  const kilit = kilitAdimi(state, actor, foes, canAct);
  if (kilit) return kilit;
  // Görev YZ-GIZLI (191+): bu tur kimseye vuramıyor: ağır yaralı goblin türü gizlenir; gizlenenin son görüldüğü yer görünen
  // düşmanlardan yakınsa önce orası aranır.
  const gizli = gizlenAdimi(state, actor, foes, GIZLI_ARAC, true) ?? aramaAdimi(state, actor, foes, GIZLI_ARAC);
  if (gizli) return gizli;

  return yaklasAdimi(state, actor, foes, spots0, spots) ?? end;
}

/** Görünen düşmana yaklaşma: kat merdiveni, duvar tırmanışı, yol mesafesini en çok kısaltan yürüyüş, yukarı tırmanma, seyir uçuşu. */
function yaklasAdimi(state: BattleState, actor: Combatant, foes: Combatant[], spots0: Spot[], spots: Spot[]): Command | null {
  const pos = actor.pos as Offset;
  // Kuyruk K72 (sürüm 60+): bütün düşmanlar başka katta duruyorsa merdivene yürür, merdivende kat değiştirir (yol bulma; yeni
  // taktik değil).
  const katGo = floorRoute(state, actor, foes, spots0);
  if (katGo) return katGo;
  // Kuyruk K71b (sürüm 57+, K15): Çeviklik tırmanıcısı duvarsız yol yoksa ya da tırmanma yolunun iki katıysa duvara tırmanır;
  // duvardayken tırmanmayı sürdürür, öte yana geçer ya da iner (yeni taktik yok: yalnız yol bulma).
  const climbWall = wallClimbCommand(state, actor, foes, tryCmd);
  if (climbWall) return climbWall;
  // Yaklaş: en yakın hedefe mesafeyi en çok kısaltan güvenli altıgen.
  const nearest = (h: Offset) => Math.min(...foes.map((t) => gapFromAt(state, actor, h, t)));
  const here = nearest(pos);
  // Kuyruk K73a (sürüm 62+): yaklaşma yol mesafesiyle (düşmanın yanına yürüyüş alanı): düz mesafe engel arkasındaki cepte
  // yerel minimumda kalıyordu (Buzul — Kamp kilitlenmesi). Buradan yürüyerek yetişilemiyorsa eski ölçü (düz mesafe).
  const field = k73aOn(state) ? approachField(state, actor, foes) : null;
  const fHere = field ? field(pos) : Infinity;
  const metric = field && Number.isFinite(fHere) ? field : nearest;
  const mHere = field && Number.isFinite(fHere) ? fHere : here;
  const approach = spots
    .filter((s) => metric(s.to) < mHere)
    .map((s) => ({ ...s, score: metric(s.to) * 10 + risk(state, actor, s.to) + s.cost }))
    .sort((a, b) => a.score - b.score);
  // K17 G5: yürüyerek yaklaşamıyorsa yukarı tırman (kural sürümü 13).
  // Kuyruk K71c: uçan düşman yaklaşamıyorsa seyir düzeyinde uçar.
  return guardMove(state, actor, firstMove(state, actor, approach)) ?? climbToward(state, actor, nearest, here) ?? (cellsOn(state) ? cruiseMove(state, actor, nearest, here) : null);
}

/**
 * Görev YZ-DASH (192+): eylemiyle koşan ve bu tur saldırmayan yaratık, ek hareketiyle yaklaşmayı aynı kurallarla sürdürür (yol
 * mesafesi, tehlikeli zemin puanı, fırsat saldırısına karşı bonus Disengage). Menzilli yaratık düşmanın yanına koşmaz: normal
 * menzilinde hattı açık ilk yerde durur. Bu tur düşmandan uzaklaşmışsa (kaçış) ek hareketi yaklaşmaya harcamaz.
 */
function dashYaklas(state: BattleState, actor: Combatant, foes: Combatant[]): Command | null {
  if (!yzDashOn(state) || !actor.pos || !foes.length || !actor.economy.action || actor.economy.lastTargetId || actor.movementUsed >= speedHexes(actor, state)) return null;
  const temas = (h: Offset): boolean => foes.some((f) => f.pos && adjacentFt(gapFromAt(state, actor, h, f), state));
  if (temas(actor.pos)) return null;
  const kilit = kilitAdimi(state, actor, foes, false);
  if (kilit) return kilit;
  const bas = actor.turIzi?.[0], alan = bas ? approachField(state, actor, foes) : null;
  if (alan && bas && Number.isFinite(alan(actor.pos)) && alan(actor.pos) > alan(bas)) return null;
  const spots0 = reachable(state, actor);
  const spots = cellsOn(state) ? [...spots0, ...airSpots(state, actor, spots0)] : spots0;
  if (!uzakci(actor, GIZLI_ARAC)) return yaklasAdimi(state, actor, foes, spots0, spots);
  const menzil = menzilOf(actor);
  const atis = (h: Offset): boolean => foes.some((f) => f.pos && hexToFt(gapFromAt(state, actor, h, f), state) <= menzil && !lineOfFire(state, { ...actor, pos: h }, f).blocked);
  if (atis(actor.pos)) return null;
  const uzak = spots.filter((s) => !temas(s.to));
  const yer: Spot[] = [];
  for (const s of [...uzak].sort((a, b) => a.cost - b.cost)) { if (atis(s.to) && risk(state, actor, s.to) < 50) yer.push(s); if (yer.length >= 6) break; }
  return guardMove(state, actor, firstMove(state, actor, yer)) ?? yaklasAdimi(state, actor, foes, spots0.filter((s) => !temas(s.to)), uzak);
}

/**
 * Kuyruk 14 K14A: düşmanın kapı açması. Yalnızca nesneli haritalarda: bitişikteki kapalı (kilitli değil) kapı, en yakın
 * görünen kahramana düşmandan daha yakınsa (yolunun üstünde) açılır. Açma serbest etkileşim; kapı bir kez açılınca kalır.
 */
function enemyDoor(state: BattleState, actor: Combatant): Command | null {
  const objs = state.map?.objects;
  if (actor.side !== 'enemies' || actor.civilian || !actor.pos || !objs?.length) return null;
  const pos = actor.pos;
  const doors = objs.filter((o) => OBJECTS[o.kind]?.door && o.state === 'closed' && !o.carriedBy && (state.map?.izgara ? nesneUzakligi(state, actor, o) <= 1 : distance(o.at, pos) === adjacentHexes(state)));
  if (!doors.length) return null;
  // Kuyruk K62-ACIK: gizlenmiş kahraman Truesight menzilinde görülür (K63 tek sorgu).
  const foes = Object.values(state.combatants).filter((c) => c.side === 'party' && !c.civilian && c.hp > 0 && c.pos && !hiddenFromTruesight(state, actor, c));
  if (!foes.length) return null;
  const nearest = (u: Combatant | Offset) => Math.min(...foes.map((f) => uzak169(state, u, f)));
  const door = doors.find((d) => nearest(d.at) < nearest(actor));
  if (!door) return null;
  const cmd: Command = { type: 'object_use', actorId: actor.id, objectId: door.id, action: 'open' };
  return tryCmd(state, actor, cmd).ok ? cmd : null;
}

/**
 * Görev V2-KILIT A (kural sürümü 148; `kapiKolSurum.ts`): yolu kesen kapı. Kapalı kapı (OBJECTS `door`: kapı, kale kapısı)
 * yaratığın en yakın düşmana yürüme yolunu kesiyorsa (kapı açıkken maliyet en az `k148.farkFt` kısa ya da kapalıyken hiç yol
 * yok) sırayla: (1) kilitli değilse elle açar (serbest etkileşim; bu tur bitişik bir yere yürüyebiliyorsa önce oraya); (2) kapıya bağlı kol (`gateLever`) kendi
 * tarafındaysa (kapı kapalıyken yürünerek ulaşılıyor) bitişikse çeker, değilse ona yürür; (3) kol yoksa ya da erişilemiyorsa
 * kapıya saldırır (silah ya da canavar saldırısı; nesnenin bağışık olduğu tür elenir, beklenen hasarı en yüksek), erişimde
 * değilse saldırabileceği yere, o da yoksa kapıya yürür. İki taraf. Bu tur yürüyerek düşmana ulaşabilen ya da saldırabilen
 * karışmaz. Kapıyı kapatmaz; büyüyle kırmaz.
 */
const K148 = (aiData as unknown as { k148: { farkFt: number; aramaFt: number; saldiriYeri: number } }).k148;

const K150 = (aiData as unknown as { k150: { yerAltiTur: number; adayEnCok: number } }).k150;

/** Görev OMEGA-YZ-150: turunu art arda `k150.yerAltiTur` kez yer altında bitirmiş (parti o turlarda vuramadı): bu tur yüzeyde kalır. */
const forcedUp150 = (state: BattleState, actor: Combatant): boolean => omegaYzOn(state) && (actor.yerAltiTur ?? 0) >= K150.yerAltiTur;

/**
 * Görev OMEGA-YZ-150: yüzeye çıkar; çıkış engelliyse (gövdenin üstündeki hücre dolu) yer altında en ucuz yerden başlayarak
 * çıkılabilir ilk yere yürür (çıkış sonraki adımda). Yoksa null.
 */
function surfaceOrWalk150(state: BattleState, actor: Combatant): Command | null {
  const up: Command = { type: 'vertical_move', actorId: actor.id, toFt: 0 };
  if (tryCmd(state, actor, up).ok) return up;
  const left = speedHexes(actor, state) - actor.movementUsed;
  if (left <= 0) return null;
  const spots = reachable(state, actor).filter((sp) => sp.kind !== 'jump' && sp.cost <= left)
    .sort((a, b) => a.cost - b.cost || a.to.row - b.to.row || a.to.col - b.to.col).slice(0, K150.adayEnCok);
  for (const sp of spots) {
    const go: Command = { type: 'move', actorId: actor.id, to: sp.to };
    const r = tryCmd(state, actor, go);
    if (!r.ok) continue;
    const me = r.state.combatants[actor.id];
    if (me && me.burrowed && tryCmd(r.state, me, up).ok) return go;
  }
  return null;
}

/** Görev OMEGA-YZ-150: yer altındaki Omega eylemi duruyorsa (ya da sınırdaysa) çıkar; çıkış engelliyse çıkılabilir yere yürür. */
function omegaUp150(state: BattleState, actor: Combatant): Command | null {
  if (!actor.burrowed || !actor.pos || gemSpec(state, actor)?.hat !== 'omega') return null;
  if (actor.economy.action && !forcedUp150(state, actor)) return null;
  return surfaceOrWalk150(state, actor);
}
const OBJECT_IMMUNE = new Set(['poison', 'psychic']);
function blockingGateCommand(state: BattleState, actor: Combatant, canAct: boolean): Command | null {
  const map = state.map;
  if (!map || !actor.pos || actor.civilian || riderStays(state, actor)) return null;
  const objs = map.objects ?? [];
  const gates = objs.filter((o) => OBJECTS[o.kind]?.door && o.state !== 'open' && !o.carriedBy);
  if (!gates.length) return null;
  const foes = foesOf(state, actor).filter((f) => f.pos && f.hp > 0);
  if (!foes.length) return null;
  const me = actor.pos;
  const size = { cols: map.tiles[0]?.length ?? 0, rows: map.tiles.length };
  const limit = ftToHex(K148.aramaFt, state);
  const toFoe = (st: BattleState): number => {
    const costs = costsFrom(me, size, moveCostFn(st, actor), limit);
    let best = Infinity;
    for (const f of foes) for (const n of govde169On(state) ? yakinCapalar169(state, actor, f, size) : neighbors(f.pos as Offset, size)) best = Math.min(best, costs.get(hexKey(n)) ?? Infinity);
    return best;
  };
  const budget = speedHexes(actor, state) - actor.movementUsed;
  const closed = toFoe(state);
  // Bu tur yürüyerek düşmana ulaşır ya da şimdi saldırabilir: normal akış.
  if (closed <= budget) return null;
  const attackNow = (c: Combatant, st: BattleState) => foes.some((f) => monsterCommands(c, f.id, true).some((cmd) => tryCmd(st, c, cmd).ok)
    || c.weaponOptions.some((o) => tryCmd(st, c, { type: 'attack', actorId: c.id, targetId: f.id, option: o } as Command).ok));
  if (canAct && attackNow(actor, state)) return null;
  const fark = ftToHex(K148.farkFt, state);
  const hasMove = budget > 0;
  for (const g of [...gates].sort((a, b) => nesneUzak169(state, actor, a) - nesneUzak169(state, actor, b))) {
    const open: BattleState = { ...state, map: { ...map, objects: objs.map((o) => (o.id === g.id ? { ...o, state: 'open' as const } : o)) } };
    const without = toFoe(open);
    if (!Number.isFinite(without) || (Number.isFinite(closed) && closed - without < fark)) continue;
    // (1) Elle aç (kilitsiz; bitişik, serbest etkileşim).
    const openCmd: Command = { type: 'object_use', actorId: actor.id, objectId: g.id, action: 'open' };
    if (g.state !== 'locked' && tryCmd(state, actor, openCmd).ok) return openCmd;
    // Bu tur kapıya bitişik bir yere yürüyebiliyorsa önce oraya (açmak saldırmaktan ucuz).
    if (g.state !== 'locked' && hasMove) {
      const near = reachable(state, actor).filter((sp) => sp.kind === 'move' && adjacentFt(nesneUzakligi(at(state, actor, sp.to), { ...actor, pos: sp.to }, g), state))
        .sort((a, b) => a.cost - b.cost);
      const go = firstMove(state, actor, near);
      if (go) return go;
    }
    // (2) Kapıya bağlı kol kendi tarafındaysa.
    const rule = ruleOf(state, 'gateLever');
    const lever = rule && rule.gate === g.id ? objs.find((o) => o.id === rule.lever && o.kind === 'lever' && !o.carriedBy) : undefined;
    if (lever) {
      const fromLever = costsFrom(lever.at, size, moveCostFn(state, actor), limit);
      if (Number.isFinite(fromLever.get(hexKey(me)) ?? Infinity)) {
        const pull: Command = { type: 'object_use', actorId: actor.id, objectId: lever.id, action: 'pull' };
        if (canAct && tryCmd(state, actor, pull).ok) return pull;
        if (adjacentFt(nesneUzakligi(state, actor, lever), state) || !hasMove) return null;
        const here = fromLever.get(hexKey(me)) ?? Infinity;
        const spots = reachable(state, actor).filter((sp) => sp.kind === 'move' && (fromLever.get(hexKey(sp.to)) ?? Infinity) < here)
          .sort((a, b) => (fromLever.get(hexKey(a.to)) ?? Infinity) - (fromLever.get(hexKey(b.to)) ?? Infinity) || a.cost - b.cost);
        return firstMove(state, actor, spots);
      }
    }
    // (3) Kapıya saldır (kale gece kapısı gibi saldırılamayan kapıda yok).
    if (moduleSlots.gate?.attackProblem(state, g)) continue;
    const options = [...actor.weaponOptions, ...actor.attacks.filter((a) => a.damageDice && !a.save && !a.area).map(monsterOption)]
      .filter((o) => !OBJECT_IMMUNE.has(o.damageType ?? 'bludgeoning'))
      .sort((a, b) => avg(b.damage) - avg(a.damage));
    if (!options.length) continue;
    const strike = (c: Combatant, st: BattleState): Command | null => {
      for (const o of options) {
        const cmd: Command = { type: 'attack_object', actorId: c.id, objectId: g.id, option: o };
        if (tryCmd(st, c, cmd).ok) return cmd;
      }
      return null;
    };
    if (canAct) {
      const hit = strike(actor, state);
      if (hit) return hit;
    }
    if (!hasMove || (!canAct && adjacentFt(nesneUzakligi(state, actor, g), state))) return null;
    const spots = reachable(state, actor).filter((sp) => sp.kind === 'move');
    const fromGate = costsFrom(g.at, size, moveCostFn(open, actor), limit);
    const gd = (h: Offset) => fromGate.get(hexKey(h)) ?? Infinity;
    const attackSpots = canAct ? [...spots].sort((a, b) => a.cost - b.cost).slice(0, K148.saldiriYeri)
      .filter((sp) => strike({ ...actor, pos: sp.to }, at(state, actor, sp.to)) !== null) : [];
    const toward = spots.filter((sp) => gd(sp.to) < gd(me)).sort((a, b) => gd(a.to) - gd(b.to) || a.cost - b.cost);
    return firstMove(state, actor, [...attackSpots, ...toward]);
  }
  return null;
}

/**
 * Kuyruk 16 K16D: açık "al ve çıkar" hedefinde nesneyi taşıyan kahraman; yoksa açık "ulaş" ya da "al ve çıkar" hedefinin
 * çıkış altıgenine en yakın (12 altıgen içinde) kahraman ve o çıkış. Hedefi olmayan haritada null (eski davranış).
 */
export function objectiveRunner(state: BattleState): (Combatant & { exit: Offset[] }) | null {
  const open = leafGoals(state.goals?.list ?? []).filter((g) => (g.kind === 'retrieve' || g.kind === 'reach') && g.hexes?.length && goalStatus(state, g) === 'open');
  if (!open.length) return null;
  const heroes = Object.values(state.combatants).filter((c) => c.side === 'party' && !c.civilian && !c.summon && c.hp > 0 && c.pos);
  for (const g of open) {
    if (g.kind !== 'retrieve' || !g.objectId) continue;
    const ob = state.map?.objects?.find((o) => o.id === g.objectId);
    const carrier = ob?.carriedBy ? heroes.find((c) => c.id === ob.carriedBy) : undefined;
    if (carrier) return { ...carrier, exit: g.hexes as Offset[] };
  }
  let best: (Combatant & { exit: Offset[] }) | null = null;
  // PR-B3: koşucu en çok 60 ft uzakta izlenir (5 ft ızgarada 12 altıgen).
  let bestD = hexesWithin(60, state) + 1;
  for (const g of open) {
    for (const c of heroes) {
      const d = Math.min(...(g.hexes as Offset[]).map((h) => uzak169(state, c, h)));
      if (d < bestD) { bestD = d; best = { ...c, exit: g.hexes as Offset[] }; }
    }
  }
  return best;
}

/**
 * Kuyruk 16 K16D: taşıyıcıyı ve çıkışı kesme. Bu tur yürüyüp koşucuya saldırabiliyorsa oraya; bitişiğinde başka kahraman
 * yoksa koşucuyla çıkış arasına (koşucuya ya da çıkışa en yakın) yürür. Saldırı seçimi `byPriority` ile koşucuya öncelik verir.
 */
function enemyObjective(state: BattleState, actor: Combatant, canAct: boolean): Command | null {
  if (actor.side !== 'enemies' || actor.civilian || actor.summon || !actor.pos) return null;
  const runner = objectiveRunner(state);
  if (!runner?.pos) return null;
  if (canAct) {
    for (const cmd of monsterCommands(actor, runner.id, !!state.map)) if (tryCmd(state, actor, cmd).ok) return null; // şimdi vurabilir: normal akış (byPriority) vurur
    const spots = reachable(state, actor).filter((sp) => risk(state, actor, sp.to) < 50).sort((a, b) => a.cost - b.cost).slice(0, 30)
      .filter((sp) => monsterCommands({ ...actor, pos: sp.to }, runner.id, true).some((c) => tryCmd(at(state, actor, sp.to), { ...actor, pos: sp.to }, c).ok));
    const go = firstMove(state, actor, spots);
    if (go) return go;
  }
  const engaged = Object.values(state.combatants).some((c) => c.side === 'party' && c.hp > 0 && c.pos && uzak166(state, c, actor) === adjacentHexes(state));
  if (engaged) return null;
  // Yol kapatma: koşucunun çıkışa giden yolunda, koşucuya yakın altıgenler (çıkış altıgenleri ve koşucunun yanı).
  const exit = runner.exit.reduce((b, h) => (uzak169(state, runner, h) < uzak169(state, runner, b) ? h : b), runner.exit[0] as Offset);
  return moveToward(state, actor, [runner.pos, exit], undefined, govde169On(state) ? (h) => Math.min(uzak169(state, { ...actor, pos: h }, runner), distance(h, exit)) : undefined);
}

/**
 * Kuyruk 16 K16D: düşman barut fıçısını hedefler: patlama yarıçapında (veri) en az `kegMinFoes` kahraman ve hiç müttefik
 * (kendisi dahil) yoksa, menzildeki fıçıya saldırır. Yalnızca patlama ev kuralı (`barutPatlama`) açıkken.
 */
function enemyKeg(state: BattleState, actor: Combatant): Command | null {
  const objs = state.map?.objects;
  if (actor.side !== 'enemies' || actor.civilian || actor.summon || !actor.pos || !objs?.length || !houseRule(state, 'barutPatlama')) return null;
  const r = kegRadius(state);
  for (const ob of objs) {
    if (!OBJECTS[ob.kind]?.explodes || ob.carriedBy || ob.hp <= 0) continue;
    const inBlast = (c: Combatant) => !!c.pos && c.hp > 0 && uzak166(state, c, ob.at) <= r;
    const foes = Object.values(state.combatants).filter((c) => c.side === 'party' && !c.civilian && inBlast(c)).length;
    const friends = Object.values(state.combatants).filter((c) => c.side === 'enemies' && inBlast(c)).length;
    if (foes < ALARM.kegMinFoes || friends > 0) continue;
    const cmd = objectAttackCommand(actor, ob, state);
    if (cmd && tryCmd(state, actor, cmd).ok) return cmd;
  }
  return null;
}

/** Kuyruk 18 H5: yapay zekâ hedef davranışlarının Game Master anahtarları (global; kapalıysa davranış yok). */
const aiOn = (state: BattleState, id: string): boolean => !!globalRule(state, id);

/**
 * Kuyruk 18 H5: Ork Kampı sürekli takviyesi (`hornReinforce`) varken parti yapay zekâsı ayakta çadırı hedefler: bitişikteki
 * çadırı tutuşturur (tentFire); 4 altıgen içinde düşman yoksa ve en çok iki düşman görüyorsa menzildeki çadıra saldırır ya
 * da en yakın çadıra yürür (kalabalıkta önce dövüş; ilk ölçümde koşulsuz hedefleme kazanmayı %93'ten %43'e düşürdü).
 */
function partyTent(state: BattleState, actor: Combatant): Command | null {
  if (actor.side !== 'party' || actor.civilian || actor.summon || !actor.pos || !state.map || !ruleOf(state, 'hornReinforce')) return null;
  const tents = (state.map.objects ?? []).filter((o) => o.kind === 'tent' && o.hp > 0 && o.state !== 'burning');
  if (!tents.length) return null;
  const pos = actor.pos;
  const near = [...tents].sort((a, b) => nesneUzak169(state, actor, a) - nesneUzak169(state, actor, b));
  // Bitişikteki çadır tutuşturulur (çadır yangını kuralı; eylem): dövüşte bile değer, çadır ve yanındakiler yanar.
  for (const t of near.filter((x) => adjacentFt(govdeYzOn(state) ? gapAt(state, actor, pos, x.at) : distance(x.at, pos), state))) {
    const cmd: Command = { type: 'object_use', actorId: actor.id, objectId: t.id, action: 'ignite' };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  // Saldırı ve yürüme yalnızca 4 altıgen içinde görülen düşman yokken ve en çok iki düşman görülürken.
  const foes = foesOf(state, actor);
  if (foes.length > 2 || foes.some((f) => f.pos && withinFt(uzak166(state, f, actor), 20, state))) return null;
  for (const t of near) {
    const cmd = objectAttackCommand(actor, t, state);
    if (cmd && tryCmd(state, actor, cmd).ok) return cmd;
  }
  const first = near[0];
  return first ? moveToward(state, actor, [first.at], undefined, nesneye169(state, actor, first)) : null;
}

/**
 * Görev YAKINDA-SIFIR Tur 7 (136+; `yeniOzel` sürüme bakar): Kidnap davranışı. Masum yakalıysa kenardaysa turu bitirir (komut sonu
 * kancası ikisini savaştan çıkarır), değilse kenara yürür; yakalı değilse bitişik masuma yakalayan ilk saldırısıyla vurur ya da ona
 * yaklaşır. Masum yoksa ya da bir adım yapılamıyorsa null (olağan yapay zekâ).
 */
function kidnapStep(state: BattleState, actor: Combatant): Command | null {
  if (!yeniOzel(state, actor)?.kacir || !actor.pos || !state.map) return null;
  const civ = Object.values(state.combatants).filter((o) => o.civilian && o.hp > 0 && o.pos && o.side !== actor.side && !o.offFloor);
  const held = civ.find((o) => o.grapple?.by === actor.id);
  if (held) {
    if (ayak169(state, actor).some((h) => kenarMi(state, h))) return { type: 'end_turn', actorId: actor.id };
    const cols = state.map.tiles[0]?.length ?? 0;
    const rows = state.map.tiles.length;
    const edge: Offset[] = [];
    for (let col = 0; col < cols; col++) edge.push({ col, row: 0 }, { col, row: rows - 1 });
    for (let row = 1; row < rows - 1; row++) edge.push({ col: 0, row }, { col: cols - 1, row });
    return moveToward(state, actor, edge, undefined, govde169On(state) ? (h) => Math.min(...ayak169(state, { ...actor, pos: h }).map((b) => Math.min(b.col, b.row, cols - 1 - b.col, rows - 1 - b.row))) : undefined);
  }
  if (!civ.length) return null;
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  for (const o of civ) {
    if (gap(state, o, actor) !== adjacentHexes(state)) continue;
    const i = actor.attacks.findIndex((a) => !a.save && !a.ranged);
    const hit: Command = { type: 'monster_attack', actorId: actor.id, targetId: o.id, attackIndex: Math.max(0, i) };
    if (tryCmd(state, actor, hit).ok) return hit;
  }
  return moveToward(state, actor, civ.flatMap((o) => neighbors(o.pos as Offset, size)), undefined, yaratiga169(state, actor, civ));
}

/**
 * Görev TEMIZLIK-DND (137+): Old Friend kılığındaki yaratık (`sahteDost`) ihanet turuna dek saldırmaz, büyü yapmaz: kılığın kaynağı
 * olan rakibin (eski dostunun) yanına yürür, yanındaysa turunu bitirir. Kılık yoksa null.
 */
function fakeFriendStep(state: BattleState, actor: Combatant): Command | null {
  const fx = temizlikOn(state) ? actor.effects?.find((e) => e.sahteDost) : undefined;
  if (!fx) return null;
  const end: Command = { type: 'end_turn', actorId: actor.id };
  const src = state.combatants[fx.sourceId];
  if (!src?.pos || !actor.pos || !state.map || gap(state, src, actor) <= adjacentHexes(state)) return end;
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  return moveToward(state, actor, neighbors(src.pos, size), undefined, yaratiga169(state, actor, [src])) ?? end;
}

/**
 * Görev MALEK-CAGIRMA (185+): sade birimin kararı (`summon.basit`; birim kaydı `basitYz`): menzilindeki en yakın düşmana vurur, menzilinde
 * kimse yoksa en yakın düşmana yürür (yaklaşma yol mesafesiyle; Dash'i `dashCommand` ekler). Atlama, tırmanma, yer değiştirme, itme gibi
 * adayları denemez. Hızı 0 (yakalanmış, ağa takılmış) ya da gördüğü düşman yoksa null: olağan karar.
 */
function basitAdim(state: BattleState, actor: Combatant, end: Command): Command | null {
  if (!actor.summon?.basit || !actor.pos || !state.map) return null;
  if (actor.conditions.includes('Prone') && standUpProblem(actor, state) === null) return { type: 'stand_up', actorId: actor.id };
  const foes = foesOf(state, actor).filter((f) => f.pos).sort((a, b) => gapYz(state, actor, a) - gapYz(state, actor, b) || a.hp - b.hp);
  if (!foes.length) return null;
  const vurusFt = Math.max(...actor.attacks.map((a) => a.reachFt ?? 5));
  const menzilde = (h: Offset, f: Combatant): boolean => hexToFt(gapFromSpot(state, actor, h, f), state) <= vurusFt || adjacentFt(gapFromSpot(state, actor, h, f), state);
  const yakin = foes.filter((f) => menzilde(actor.pos as Offset, f));
  if (yakin.length && actor.economy.action) return end;
  for (const f of yakin) for (const cmd of monsterCommands(actor, f.id, true)) if (tryCmd(state, actor, cmd).ok) return cmd;
  // Yanındaki ama vuramadığı (bağışık, tam siperde) düşman hedef sayılmaz.
  const hedefler = foes.filter((f) => !yakin.includes(f));
  if (!hedefler.length) return speedHexes(actor, state) <= 0 ? null : end;
  if (speedHexes(actor, state) <= 0) return null;
  const vurur = (h: Offset): boolean => hedefler.some((f) => menzilde(h, f));
  const dene = (l: Spot[]): Command | null => {
    const secilen: Spot[] = [];
    for (const x of l) { if (risk(state, actor, x.to) < 50) secilen.push(x); if (secilen.length >= BASIT_YER) break; }
    return firstMove(state, actor, secilen);
  };
  // Bu tur vurabileceği en yakın yer.
  const yerler = reachable(state, actor);
  const vurus = dene(yerler.filter((x) => vurur(x.to)).sort((a, b) => a.cost - b.cost));
  if (vurus) return vurus;
  // Yoksa vurabileceği en yakın yere giden yolun bu tur varılan en ileri altıgeni.
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const cost = moveCostFn(state, actor), yol = costsFrom(actor.pos, size, cost);
  const parse = (k: string): Offset => { const [c, r] = k.split(',').map(Number); return { col: c ?? 0, row: r ?? 0 }; };
  const durulur = (h: Offset): boolean => (terrainAt(state, h).movement !== 'deadly' || lavaGirer(state, actor)) && terrainAt(state, h).movement !== 'blocked' && !occupantAt(state, h, actor.id) && !bodyUnfit(state, actor, h);
  let son: Offset | null = null, enAz = Infinity;
  for (const [k, c] of yol) if (c > 0 && c < enAz && vurur(parse(k)) && durulur(parse(k))) { son = parse(k); enAz = c; }
  const ileri: Spot[] = [];
  for (let h = son; h && !sameHex(h, actor.pos);) {
    const burada = h, c = yol.get(hexKey(h)) as number, s = yerler.find((x) => sameHex(x.to, burada));
    if (s) ileri.push(s);
    h = neighbors(burada, size).find((n) => { const p = yol.get(hexKey(n)), adim = p === undefined ? null : cost(burada, n); return adim !== null && Math.abs((p as number) + adim - c) < 1e-9; }) ?? null;
  }
  if (son) return dene(ileri) ?? end;
  // Yürüme yolu yok (yarık, kapalı kapı): kuş uçuşu yaklaşır.
  const duz = (h: Offset): number => Math.min(...hedefler.map((f) => gapFromSpot(state, actor, h, f))), simdi = duz(actor.pos);
  return dene(yerler.filter((x) => duz(x.to) < simdi).sort((a, b) => duz(a.to) - duz(b.to) || a.cost - b.cost)) ?? end;
}
/** Sade birimin denediği en çok yer. */
const BASIT_YER = 6;

/**
 * Görev CUGGUL-KAYIT (181+): sakin Cuggul'un turu. `kacFt` içinde gördüğü düşman yoksa bekler. Varsa (bitişikse önce Disengage) en
 * uzağa yürür; bu tur yürüdü ve hâlâ yakınsa Dash ile sürdürür. Kaçacak daha uzak yeri olmayan ve yerinden vurabileceği düşman olan
 * Cuggul sıkışmıştır: null (olağan karar; saldırısı ağını uyandırır, `cuggul.ts`). Vuramıyorsa Dodge. Kök yerini tutar (`bolgeSavun`). Sakin Cuggul değilse null.
 */
function cuggulAdimi(state: BattleState, actor: Combatant): Command | null {
  const y = sakinCuggul(state, actor);
  if (!y || !actor.pos || !state.map) return null;
  const end: Command = { type: 'end_turn', actorId: actor.id };
  const foes = foesOf(state, actor).filter((f) => f.pos);
  const uzak = (h: Offset): number => Math.min(...foes.map((f) => hexToFt(uzak166(state, { ...actor, pos: h }, f), state)));
  const simdi = foes.length ? uzak(actor.pos) : Infinity;
  if (simdi > (y.bolgeFt ?? y.kacFt)) return end;
  const olur = (cmd: Command): Command | null => (!actor.economy.action && tryCmd(state, actor, cmd).ok ? cmd : null);
  if (y.bolgeFt !== undefined) return bolgeSavun(state, actor) ?? olur({ type: 'dodge', actorId: actor.id }) ?? end;
  const yerler = reachable(state, actor).map((s) => ({ s, ft: uzak(s.to) })).filter(({ s, ft }) => s.kind === 'move' && ft > simdi && risk(state, actor, s.to) < 50)
    .sort((a, b) => b.ft - a.ft || a.s.cost - b.s.cost).map(({ s }) => s);
  const git = firstMove(state, actor, yerler);
  if (git) return (foes.some((f) => gap(state, f, actor) <= adjacentHexes(state)) && !actor.economy.disengaged ? olur({ type: 'disengage', actorId: actor.id }) : null) ?? git;
  if (actor.movementUsed > 0) return olur({ type: 'dash', actorId: actor.id }) ?? end;
  const vurusFt = Math.max(...actor.attacks.map((a) => (a.area ? a.area.sizeFt : a.reachFt ?? 5)));
  return simdi <= vurusFt && !actor.economy.action ? null : olur({ type: 'dodge', actorId: actor.id }) ?? end;
}

/**
 * Kök Cuggulu (`bolgeFt`): bölgesine giren düşmana olağan kararın saldırısı, ama yerinden kıpırdamadan (karar, hareketi bitmiş ve
 * savunmadaki kendisiyle verilir). Olağan karar saldırı değilse null.
 */
function bolgeSavun(state: BattleState, actor: Combatant): Command | null {
  if (actor.conditions.includes('Prone') && standUpProblem(actor, state) === null) return { type: 'stand_up', actorId: actor.id };
  const yerinde: Combatant = { ...actor, movementUsed: 999, effects: [...(actor.effects ?? []), { id: SAVUNMA, name: SAVUNMA, sourceId: actor.id }] };
  const cmd = kararVer({ ...state, combatants: { ...state.combatants, [actor.id]: yerinde } });
  return SALDIRI_KOMUTU.has(cmd.type) && tryCmd(state, actor, cmd).ok ? cmd : null;
}
const SALDIRI_KOMUTU = new Set<Command['type']>(['monster_attack', 'multiattack']);

/** MESAFE-GOVDE-3 (169+ ince ızgara): `moveToward` ölçüsü gövdeden (yaratıklara / nesneye); kapı kapalıysa yok (çapa ölçüsü). */
const yaratiga169 = (state: BattleState, actor: Combatant, hedef: Combatant[]): ((h: Offset) => number) | undefined =>
  (govde169On(state) ? (h) => Math.min(...hedef.map((o) => uzak169(state, { ...actor, pos: h }, o))) : undefined);
const nesneye169 = (state: BattleState, actor: Combatant, o: Pick<MapObject, 'at' | 'kaplar'>): ((h: Offset) => number) | undefined =>
  (govde169On(state) ? (h) => nesneUzak169(state, { ...actor, pos: h }, o) : undefined);

/** Görev S3: hedef altıgenlerinden birine en çok yaklaştıran güvenli yer (yaklaştırmıyorsa yok). */
function moveToward(state: BattleState, actor: Combatant, targets: Offset[], ok: (h: Offset) => boolean = () => true, uzaklik?: (h: Offset) => number): Command | null {
  if (!actor.pos || !targets.length) return null;
  const near = uzaklik ?? ((h: Offset) => Math.min(...targets.map((t) => distance(h, t))));
  const here = near(actor.pos);
  const lift = (h: Offset) => (heightCombatRule(state) ? heightAt(state, h) : 0);
  const spots = reachable(state, actor)
    .filter((sp) => near(sp.to) < here && risk(state, actor, sp.to) < 50 && ok(sp.to))
    // Kuyruk 26: yükseklik katmanında eşit uzaklıkta yüksek zemin tercih edilir (hafif; katmansız haritada 0).
    .sort((a, b) => near(a.to) - near(b.to) || lift(b.to) - lift(a.to) || a.cost - b.cost);
  return firstMove(state, actor, spots) ?? climbToward(state, actor, near, here);
}

/**
 * Kuyruk K72 (sürüm 60+): kat geçişi yol bulmada kenar. Uçmayan yaratığın bütün düşmanları başka bir katta (duruş yüksekliği)
 * duruyorsa: merdiven altıgenindeyse en yakın düşmanın katına `vertical_move`; değilse o iki katı bağlayan en yakın
 * merdivene yürür. Havadaki/duvardaki düşman ya da aynı katta düşman varsa null.
 */
function floorRoute(state: BattleState, actor: Combatant, foes: Combatant[], ready?: Spot[]): Command | null {
  const katlar = katlarOf(state);
  if (!katlar.length || !actor.pos || fliesOrHovers(actor)) return null;
  const here = standAlt(state, actor);
  if (here === null) return null;
  const live = foes.filter((f) => f.pos && f.hp > 0);
  const levels = live.map((f) => standAlt(state, f));
  const pos = actor.pos;
  const nearest = [...live].sort((a, b) => uzak169(state, actor, a) - uzak169(state, actor, b))[0] as Combatant;
  // Kuyruk K73a (sürüm 62+, Görev 3): en yakın düşman başka bir kattaysa (aynı katta daha uzak düşman olsa da) onun katına;
  // 61 ve altında yalnız bütün düşmanlar başka kattaysa.
  if (!live.length || (k73aOn(state) ? (standAlt(state, nearest) === null || standAlt(state, nearest) === here) : levels.some((l) => l === null || l === here))) return null;
  const want = standAlt(state, nearest) as number;
  if ([0, ...stairsAt(state, pos)].includes(want) && [0, ...stairsAt(state, pos)].includes(here) && stairsAt(state, pos).length) {
    const cmd: Command = { type: 'vertical_move', actorId: actor.id, toFt: want };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  const parse = (k: string): Offset => { const [c, r] = k.split(',').map(Number); return { col: c ?? 0, row: r ?? 0 }; };
  const stairs = katlar.filter((k) => [0, k.ft].includes(here) && [0, k.ft].includes(want)).flatMap((k) => (k.merdiven ?? []).map(parse));
  if (!stairs.length) return null;
  const near = (h: Offset) => Math.min(...stairs.map((x) => distance(h, x)));
  const now = near(pos);
  if (now === 0) return null;
  // Kuyruk K73a: `decide`'ın hesapladığı yürüyüş yerleri (aynı liste; yeniden Dijkstra ve atlama taraması yok).
  const spots = (ready ?? reachable(state, actor)).filter((sp) => sp.toFt === undefined && near(sp.to) < now).sort((a, b) => near(a.to) - near(b.to) || a.cost - b.cost);
  return firstMove(state, actor, spots);
}

/**
 * K17 G5 (kural sürümü 13): yürüyerek yaklaşılamıyorsa yukarı tırmanma (Atletizm, `climb`): hedefe yaklaştıran, daha
 * yüksek ve tehlikesiz komşu uçurum altıgeni. Aşağı atlamaz (düşme hasarı).
 */
function climbToward(state: BattleState, actor: Combatant, near: (h: Offset) => number, here: number): Command | null {
  if (ruleVersion(state) < 13 || !actor.pos) return null;
  const from = heightAt(state, actor.pos);
  const opts = climbTargets(state, actor).filter((h) => heightAt(state, h) > from && near(h) < here && risk(state, actor, h) < 50)
    .sort((a, b) => near(a) - near(b) || a.col - b.col || a.row - b.row);
  for (const to of opts) {
    const cmd: Command = { type: 'climb', actorId: actor.id, to };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  // Kuyruk K71d (sürüm 59+): SRD maliyeti bu tura yetmiyorsa uçurumun yüzünde hareketin yettiği kadar yükselir (yeni taktik
  // değil: aynı tırmanışın turlara bölünmesi); sonraki tur `climb` kalanı tamamlar.
  if (katmanOn(state) && opts.length) {
    const face = surfacesNear(state, actor).filter((s) => s.cliff && opts.some((o) => sameHex(o, s.hex))).sort((a, b) => a.carpan - b.carpan)[0];
    const left = speedHexes(actor, state) - actor.movementUsed;
    const alt = actor.altitudeFt ?? 0;
    if (face) {
      const toFt = Math.min(face.topFt, alt + dikeyFtWithin(left, face.carpan, state));
      if (toFt > alt) {
        const cmd: Command = { type: 'vertical_move', actorId: actor.id, toFt };
        if (tryCmd(state, actor, cmd).ok) return cmd;
      }
    }
  }
  return null;
}

/**
 * Görev S3: parti yapay zekâsının hedef davranışı. Açık hedefler sırayla: al ve çıkar (sandığa en yakın üye alır,
 * taşıyan çıkışa yürür), ulaş (bu tur ulaşabiliyorsa), yok et (vurabiliyorsa vurur; düşmanla boğuşmuyorsa yanına
 * yürür). Düşmanlar için hedef davranışı yok: masumlara yönelme (protect) eskisi gibi.
 */
function goalCommand(state: BattleState, actor: Combatant, canAct: boolean): Command | null {
  if (!state.goals || actor.side !== 'party' || actor.summon || actor.civilian || !actor.pos || !state.map) return null;
  const engaged = foesOf(state, actor).some((f) => f.pos && uzak166(state, f, actor) === adjacentHexes(state));
  // Kuyruk 14 K14A: sızma (uyuyan/habersiz grup varken ve açık sızma hedefi varken): gözcü yakındaysa gizlenir, gizli
  // ilerler; habersiz ya da uyuyan bir gözcünün fark edeceği altıgenlerden kaçınır (SRD 5.2.1 Hide).
  const watchers = ALARM.aiHide !== false && (state.groups ?? []).some((g) => g.state !== 'alarmed') && sneaking(state)
    ? Object.values(state.combatants).filter((c) => c.side === 'enemies' && (c.asleep || c.unaware) && c.hp > 0 && c.pos) : [];
  const unseen = (h: Offset): boolean => {
    const me = { ...actor, pos: h };
    return !watchers.some((w) => noticesHero(state, w, me));
  };
  if (watchers.length && !engaged) {
    const close = watchers.some((w) => hexToFt(uzak166(state, w, actor), state) <= ALARM.calmSightFt + hexToFt(speedHexes(actor, state), state));
    if (close && !actor.hidden) {
      const hide: Command = { type: 'hide', actorId: actor.id, ...(actor.economy.action && bonusOptionsOf(actor).includes('hide') ? { bonus: true } : {}) };
      if (hideCheck(state, actor).ok && tryCmd(state, actor, hide).ok) return hide;
      // Buradan gizlenilemiyorsa: fark edilmeyen bir gizlenme yerine yürü (sonra gizlenir).
      if (!actor.economy.action && actor.movementUsed < speedHexes(actor, state)) {
        const spots = reachable(state, actor)
          .filter((sp) => risk(state, actor, sp.to) < 50 && unseen(sp.to) && hideCheck(at(state, actor, sp.to), { ...actor, pos: sp.to }).ok)
          .sort((a, b) => a.cost - b.cost);
        const go = firstMove(state, actor, spots);
        if (go) return go;
      }
    }
  }
  const sneak = watchers.length ? unseen : undefined;
  const party = Object.values(state.combatants).filter((c) => c.side === 'party' && !c.summon && !c.civilian && c.hp > 0 && c.pos);
  for (const g of leafGoals(state.goals.list)) {
    if (goalStatus(state, g) !== 'open') continue;
    const ob = g.objectId ? state.map.objects?.find((x) => x.id === g.objectId) : undefined;
    if (g.kind === 'retrieve' && ob && g.hexes?.length) {
      if (ob.carriedBy === actor.id) { const go = moveToward(state, actor, g.hexes, sneak); if (go) return go; continue; }
      if (ob.carriedBy) continue;
      // Kuyruk KQ3 NA1 (sürüm 80): yapay zekâ taşıyamayacağı nesneyi seçmez; ortak taşıma koordinasyonu yok (yardımcı gerekiyorsa vazgeçer).
      if (limitsOn(state)) { const plan = liftPlan(state, actor, ob); if ('problem' in plan || plan.helpers.length) continue; }
      const closest = [...party].sort((a, b) => nesneUzak169(state, a, ob) - nesneUzak169(state, b, ob))[0];
      if (closest?.id !== actor.id) continue;
      if (adjacentFt(nesneUzakligi(state, actor, ob), state)) return { type: 'object_use', actorId: actor.id, objectId: ob.id, action: 'take' };
      const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
      const go = moveToward(state, actor, neighbors(ob.at, size), undefined, nesneye169(state, actor, ob));
      if (go) return go;
    }
    if (g.kind === 'reach' && g.hexes?.length) {
      const keys = new Set(g.hexes.map(hexKey));
      const there = reachable(state, actor).filter((sp) => keys.has(hexKey(sp.to)) && risk(state, actor, sp.to) < 50 && (!sneak || sneak(sp.to))).sort((a, b) => a.cost - b.cost);
      const go = firstMove(state, actor, there);
      if (go) return go;
      if (!engaged) { const near = (sneak && moveToward(state, actor, g.hexes, sneak)) || moveToward(state, actor, g.hexes); if (near) return near; }
    }
    if (g.kind === 'destroy' && ob && !ob.carriedBy) {
      const hit = canAct ? objectAttackCommand(actor, ob, state) : null;
      if (hit && tryCmd(state, actor, hit).ok) return hit;
      if (canAct && !engaged && !adjacentFt(nesneUzakligi(state, actor, ob), state)) {
        const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
        const go = (sneak && moveToward(state, actor, neighbors(ob.at, size), sneak, nesneye169(state, actor, ob))) || moveToward(state, actor, neighbors(ob.at, size), undefined, nesneye169(state, actor, ob));
        if (go) return go;
      }
    }
  }
  return null;
}

/**
 * Işınlanma kaçışı (Görev S1; basit kural): HP yarının altında, bitişiğinde düşman olan ve menzilli saldırısı olan
 * büyücü, bonus eylemi duruyorsa ışınlanma büyüsüyle düşmanlardan en uzak (eşitse oradan saldırabileceği) altıgene.
 */
function teleportEscape(state: BattleState, actor: Combatant): Command | null {
  if (!state.map || !actor.pos || actor.hp >= actor.maxHp / 2 || actor.economy.bonus) return null;
  // Görev HARIS-ESYA (180+): eşyayla ışınlanan tabanlı boss yerini `esyaYerKarari` ile seçer.
  if (actor.tabanId && esya180On(state) && esyaIsinlanmalari(actor).length) return null;
  const foes = foesOf(state, actor).filter((f) => f.pos);
  if (!foes.some((f) => gap(state, f, actor) === adjacentHexes(state))) return null;
  const rangedSpell = castable(actor).some((s) => s.rangeFt > 5 && (s.mechanics.kind === 'attack' || s.mechanics.kind === 'save') && !!s.mechanics.damage);
  if (!rangedSpell && !actor.weaponOptions.some((o) => o.ranged)) return null;
  const spell = castable(actor).find((s) => s.mechanics.kind === 'teleport' && s.castingTime === 'bonus');
  if (!spell?.mechanics.teleport) return null;
  const far = (h: Offset) => Math.min(...foes.map((f) => uzak169(state, { ...actor, pos: h }, f)));
  // En uzak yer; eşit uzaklıkta saldırabildiği yer, sonra satır ve sütun. Saldırı yalnız en uzak yerlerde sırayla aranır (YZ süresi).
  const hexes = teleportHexes(state, actor, spell.mechanics.teleport)
    .map((h) => ({ h, d: far(h) }))
    .filter((x) => !adjacentFt(x.d, state))
    .sort((a, b) => b.d - a.d || a.h.row - b.h.row || a.h.col - b.h.col);
  const uzaklar = hexes.filter((x) => x.d === hexes[0]?.d);
  const best = uzaklar.length < 2 ? uzaklar[0] : uzaklar.find(({ h }) => bestNow(at(state, actor, h), { ...actor, pos: h }) !== null) ?? uzaklar[0];
  if (!best) return null;
  const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: spell.name, targetHex: best.h };
  return tryCmd(state, actor, cmd).ok ? cmd : null;
}

/**
 * Uçarak yetişme (Görev S1; basit kural): bu tur yürüyerek saldırabileceği yer yoksa ve uçuş hızıyla olsaydı, eylemiyle
 * kendine uçuş büyüsü yapar (sonra uçarak yürür).
 */
function flyToReach(state: BattleState, actor: Combatant, canReachOnFoot: boolean): Command | null {
  if (canReachOnFoot || !state.map || actor.economy.action || isAirborne(actor)) return null;
  const spell = castable(actor).find((s) => s.mechanics.kind === 'effect' && (s.mechanics.effect?.fly ?? 0) > 0);
  if (!spell) return k73aOn(state) ? featureFlight(state, actor) : null;
  const flier: Combatant = { ...actor, effects: [...(actor.effects ?? []), { id: 'ai:fly', name: spell.name, sourceId: actor.id, fly: spell.mechanics.effect?.fly ?? 0 }] };
  const sky: BattleState = { ...state, combatants: { ...state.combatants, [actor.id]: flier } };
  const reach = reachable(sky, flier).some((sp) => bestNow(at(sky, flier, sp.to), { ...flier, pos: sp.to }) !== null);
  if (!reach) return null;
  const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: spell.name, targetIds: [actor.id] };
  return tryCmd(state, actor, cmd).ok ? cmd : null;
}

/**
 * Kuyruk K73a (sürüm 62+): özellikle uçuş (Draconic Flight `selfEffect`, paket `ucus` düğmesi): kaynak yalnız fayda varsa
 * harcanır: yürüyerek hiçbir düşmana yetişilemiyor ama uçarak yetişilebiliyorsa (`flyToReach` ile aynı ölçü).
 */
function featureFlight(state: BattleState, actor: Combatant): Command | null {
  const cands: Array<{ cmd: Command; fly: number }> = [];
  for (const f of actor.features ?? []) {
    if (f.type === 'bonus' && actor.economy.bonus) continue;
    const e = f.effect as { kind: string; effect?: { fly?: number } };
    if (e.kind === 'selfEffect' && (e.effect?.fly ?? 0) > 0) cands.push({ cmd: { type: 'use_feature', actorId: actor.id, feature: f.key }, fly: e.effect?.fly ?? 0 });
    if (e.kind === 'paket' && f.key.startsWith('pk:') && (actor.paket?.ozellikler ?? []).some((o) => f.key.startsWith(`pk:${o.key}:`) && o.ilkeller.some((p) => p.tur === 'ucus'))) {
      cands.push({ cmd: { type: 'use_feature', actorId: actor.id, feature: f.key }, fly: actor.speed });
    }
  }
  for (const { cmd, fly } of cands) {
    if (!tryCmd(state, actor, cmd).ok) continue;
    const flier: Combatant = { ...actor, effects: [...(actor.effects ?? []), { id: 'ai:fly', name: 'uçuş', sourceId: actor.id, fly }] };
    const sky: BattleState = { ...state, combatants: { ...state.combatants, [actor.id]: flier } };
    if (reachable(sky, flier).some((sp) => bestNow(at(sky, flier, sp.to), { ...flier, pos: sp.to }) !== null)) return cmd;
  }
  return null;
}

/** Komut menzilli mi (menzilli silah saldırısı ya da menzili 5 ft'ten uzun büyü): yükselme ve sur kararı için. */
function rangedCommand(cmd: Command | null, state?: BattleState, actor?: Combatant): boolean {
  if (!cmd) return false;
  if (cmd.type === 'attack') return !!cmd.option.ranged;
  if (cmd.type === 'cast_spell') return (spellOf(cmd.spellName)?.rangeFt ?? 0) > 5;
  // Kuyruk K73b (sürüm 63+): canavar saldırısı (düşman tarafındaki uçan okçu): saldırının kendisi ya da Multiattack planının
  // bütün saldırıları menzilli; plansız Multiattack'ta hedef bitişik değilse.
  if (state && actor && k73bOn(state)) {
    // Görev UCUS-YZ-152 (152+): hat biçimli alan saldırısı (hat nefesi; veride `ranged: false`) da menzilli.
    const uzak = (a: CombatantAttack | undefined): boolean => menzilliSaldiri(state, a);
    if (cmd.type === 'monster_attack') return uzak(actor.attacks[cmd.attackIndex]);
    if (cmd.type === 'multiattack') {
      const steps = (cmd.plan ?? []).filter((x) => x.attack);
      if (steps.length) return steps.every((x) => uzak(actor.attacks.find((a) => a.name === x.attack)));
      const t = state.combatants[cmd.targetId];
      return !!t?.pos && !!actor.pos && !adjacentFt(gap(state, actor, t), state);
    }
  }
  return false;
}

/**
 * Kuyruk K73a (sürüm 62+, Görev 1): menzilli uçan parti üyesi (Fly, Wild Shape uçan biçim, `ucus` ilkeli, Draconic Flight;
 * K73b sürüm 63+: düşman tarafındaki uçan menzilli de)
 * kendisine bir sonraki turunda yetişebilecek uçmayan yakın dövüşçülerin erişim bandının hemen üstüne yükselir (`riseFt`):
 * şimdiki en iyi hamlesi menzilliyse, bitişikte/erişimde düşman yokken (fırsat saldırısı yok) ve oradan da saldırabiliyorsa.
 * Konsantrasyonlu uçuşta en çok `konsantrasyonUstFt`; uçuşun kendi sınırı (süzülme 5 ft) yetmiyorsa yükselmez.
 */
function riseCommand(state: BattleState, actor: Combatant, now: Command | null, canAct: boolean): Command | null {
  // Kuyruk K73b (sürüm 63+, Görev 5): düşman tarafındaki uçan menzilli de (aynı parametreler).
  if (!canAct || ruzgardaUcamaz(state, actor) || yalnizSuzulur(actor) || (actor.side !== 'party' && !k73bOn(state)) || actor.civilian || !actor.pos || !state.map || !canAirMove(state, actor) || !rangedCommand(now, state, actor)) return null;
  const foes = foesOf(state, actor);
  if (engaged(state, actor, foes)) return null;
  const ft = riseFt(state, actor, foes);
  if (ft === null) return null;
  const cmd: Command = { type: 'vertical_move', actorId: actor.id, toFt: ft };
  const r = tryCmd(state, actor, cmd);
  if (!r.ok) return null;
  const up = r.state.combatants[actor.id] as Combatant;
  if (up.economy.action && up.economy.attacksLeft <= 0) return null;
  const after = bestNow(r.state, up);
  return after && rangedCommand(after, r.state, up) && !poorOdds(r.state, up, after) ? cmd : null;
}

/**
 * Kuyruk K73a (sürüm 62+, Görev 3): menzilli yaratık sur tepesini (`dikey.surUstu`) tutar: yürüyen bitişik sura tırmanır
 * (K72 `climb`; Çeviklik başarı olasılığı en az `surBasari`, maliyet bu tura sığmalı), uçan yakındaki sur tepesine konar
 * (`move.toFt`). Yalnız bitişikte/erişimde düşman yokken, oradan saldırabiliyorsa, tepe en yakın düşmana K8 yüksek zemin
 * veriyorsa ve oradaki hamle şimdikinden kötü değilse. Zaten yüksek zemindeyse yok.
 */
function perchCommand(state: BattleState, actor: Combatant, now: Command | null, canAct: boolean): Command | null {
  // Kuyruk K73b (sürüm 63+): yüzde tutunan menzilli tırmanışı sürdürür (çok turlu).
  const v63 = k73bOn(state);
  if (!canAct || actor.civilian || !actor.pos || !state.map || !hasStandData(state) || standingOn(state, actor) || (climbingAloft(actor) && !v63)) return null;
  // Canavar saldırısı burada menzilli sayılmaz (K73a gibi): K73b düşman tarafına yalnız uçan menzillinin yükselmesini açar.
  const rangedish = actor.weaponOptions.some((o) => o.ranged) || actor.attacks.some((a) => a.ranged) || rangedCommand(now);
  if (!rangedish || (now && !rangedCommand(now))) return null;
  if (climbingAloft(actor)) return v63 ? perchContinue(state, actor) : null;
  const foes = foesOf(state, actor);
  if (!foes.length || engaged(state, actor, foes) || highGroundBonus(state, actor, foes, actor.pos, altitudeOf(actor)) > 0) return null;
  const pos = actor.pos;
  const cur = now ? commandScore(state, actor, now) : 0;
  const cands: Command[] = [];
  const flier = canAirMove(state, actor);
  if (flier) {
    const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
    const near: Array<{ h: Offset; top: number; d: number }> = [];
    const surMesafe = hexesWithin(K73A.surMesafeFt, state);
    for (let row = Math.max(0, pos.row - surMesafe); row <= Math.min(size.rows - 1, pos.row + surMesafe); row++) {
      for (let col = Math.max(0, pos.col - surMesafe); col <= Math.min(size.cols - 1, pos.col + surMesafe); col++) {
        const h = { col, row };
        const d = distance(pos, h);
        const top = d <= surMesafe ? surTop(state, h) : null;
        if (top !== null && top <= altitudeCapFt(state, actor)) near.push({ h, top, d });
      }
    }
    near.sort((a, b) => a.d - b.d || a.h.row - b.h.row || a.h.col - b.h.col);
    for (const x of near.slice(0, 6)) cands.push({ type: 'move', actorId: actor.id, to: x.h, toFt: x.top });
  } else if (!fliesOrHovers(actor)) {
    for (const h of climbTargets(state, actor)) {
      const top = surTop(state, h);
      const surf = top !== null ? surfaceAt(state, h) : null;
      if (!surf || climbOdds(actor, surf.dc, state) < K73A.surBasari) continue;
      // Kuyruk K73b (sürüm 63+): bu tura sığmayan tırmanış çok turlu başlar (tepe getirisi varsayımsal durumda ölçülür).
      if (v63 && top !== null && 1 + dikeyHexes(top - altitudeOf(actor), surf.carpan, state) > speedHexes(actor, state) - actor.movementUsed) {
        const multi = perchMulti(state, actor, h, top, surf.carpan, cur);
        if (multi) return multi;
        continue;
      }
      cands.push({ type: 'climb', actorId: actor.id, to: h });
    }
  }
  for (const cmd of cands) {
    const r = tryCmd(state, actor, cmd);
    if (!r.ok) continue;
    const me = r.state.combatants[actor.id] as Combatant;
    if (!me.pos || !standingOn(r.state, me) || highGroundBonus(r.state, me, foesOf(r.state, me), me.pos, altitudeOf(me)) <= 0) continue;
    if (me.economy.action && me.economy.attacksLeft <= 0) continue;
    const after = bestNow(r.state, me);
    if (!after || poorOdds(r.state, me, after) || commandScore(r.state, me, after) < cur) continue;
    return cmd;
  }
  return null;
}

/**
 * Kuyruk K73c (sürüm 64+, Görev 2): batık yaratık: su solumayanın nefesi bir tura indiyse yüzeye çıkar; buradan saldıramıyorsa
 * yüzeye doğru yükselir (hareketinin yettiği kadar). Yeni uzun taktik yok: YZ kendiliğinden dalmaz.
 */
function waterCommand(state: BattleState, actor: Combatant, now: Command | null): Command | null {
  if (!submerged(state, actor)) return null;
  const alt = altitudeOf(actor);
  const air = !breathesWater(actor) && breathLimit(actor) - (actor.mapStatus.breath ?? 0) <= 1;
  if (!air && now) return null;
  for (let ft = 0; ft > alt; ft -= 5) {
    const cmd: Command = { type: 'vertical_move', actorId: actor.id, toFt: ft };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  return null;
}

/**
 * Kuyruk K73c (sürüm 64+, Görev 1): kazma hızı olan düşman. Yer altındayken: bir düşmanın bitişiğinde (yatay) yüzeye çıkar
 * (sonra saldırır); değilse yer altında en yakın düşmana yaklaşır (yüzeye çıkmaya 1 altıgen bırakarak), ilerleyemiyorsa yüzeye
 * çıkar. Yerdeyken yalnız hedefe ulaşmak için kazar: yürüyerek hiçbir düşmana yol yoksa ve kazılabilir zemindeyse.
 */
function burrowCommand(state: BattleState, actor: Combatant, now: Command | null, canAct: boolean): Command | null {
  if (actor.side !== 'enemies' || !actor.pos || !canBurrow(state, actor)) return null;
  const foes = foesOf(state, actor).filter((f) => f.pos && !f.burrowed);
  if (!foes.length) return null;
  const pos = actor.pos;
  const surface: Command = { type: 'vertical_move', actorId: actor.id, toFt: 0 };
  if (actor.burrowed) {
    const near = (h: Offset) => Math.min(...foes.map((f) => uzak169(state, { ...actor, pos: h }, f)));
    if (adjacentFt(near(pos), state)) return tryCmd(state, actor, surface).ok ? surface : null;
    const left = speedHexes(actor, state) - actor.movementUsed;
    const spots = reachable(state, actor).filter((sp) => sp.cost <= left - 1 && near(sp.to) < near(pos))
      .sort((a, b) => near(a.to) - near(b.to) || a.cost - b.cost);
    const go = firstMove(state, actor, spots);
    if (go) return go;
    return tryCmd(state, actor, surface).ok ? surface : null;
  }
  if (now || !canAct || altitudeOf(actor) !== 0) return null;
  if (Number.isFinite(approachField(state, actor, foes)(pos))) return null;
  const dig: Command = { type: 'vertical_move', actorId: actor.id, toFt: -BURROW_DEPTH_FT };
  return tryCmd(state, actor, dig).ok ? dig : null;
}

/** Kuyruk K73e: YZ kazma/dalış sayaçları (yalnız ölçüm; kararı etkilemez). */
export const k73eStats = { digApproach: 0, digFlee: 0, surface: 0, diveAvoid: 0, diveApproach: 0, airUp: 0, digRetreat: 0 };

/** Yaratığın menzilli saldırısı var mı (silah, canavar saldırısı ya da büyü). */
const hasRangedOption = (c: Combatant): boolean => c.weaponOptions.some((o) => o.ranged) || c.attacks.some((a) => a.ranged) || c.spellNames.length > 0;

/**
 * Kuyruk K73e (sürüm 65+): yüzeydeki yaratığa menzilli tehdit: suyun dışında (`inWater` değil), menzilli saldırısı olan,
 * `tehditMenzilFt` içinde bir düşman.
 */
function rangedThreat(state: BattleState, actor: Combatant): boolean {
  if (!actor.pos) return false;
  return foesOf(state, actor).some((f) => f.pos && !inWater(state, f) && hasRangedOption(f) && withinFt(uzak166(state, f, actor), K73E.tehditMenzilFt, state));
}

/** Yer altını sezebilen (tremorsense ya da kazma hızı) düşman var mı. */
const someoneSensesUnder = (foes: Combatant[]): boolean => foes.some((f) => (f.burrowFt ?? 0) > 0 || tremorsenseFt(f) > 0);

/**
 * Kuyruk K73e (sürüm 65+): yer altı yolu: düşmanın yanındaki (çıkılabilir) altıgenlere kazılabilir altıgenlerden uzaklık
 * (altıgen; `foeField` + kazma adımı). Duvar, kaya, su, döşeme ve Forcecage sınırı kazılmaz (motorun `moveCostFn`'iyle aynı).
 */
const BURROW_FIELD = new WeakMap<BattleState, Map<string, Map<string, number>>>();
function burrowField(state: BattleState, actor: Combatant, foes: Combatant[]): (h: Offset) => number {
  let m = BURROW_FIELD.get(state);
  if (!m) { m = new Map(); BURROW_FIELD.set(state, m); }
  const key = `${actor.id}|${foes.map((f) => f.id).join(',')}`;
  let f = m.get(key);
  if (!f) {
    const cost = moveCostFn(state, { ...actor, burrowed: true, altitudeFt: -BURROW_DEPTH_FT });
    f = foeField(state, actor, foes.filter((x) => x.pos && x.hp > 0), cost);
    m.set(key, f);
  }
  const field = f;
  return (h) => field.get(hexKey(h)) ?? Infinity;
}

/**
 * Kuyruk K73e (sürüm 65+, Görev 1): kazma hızı olan yaratığın kazma kararı. Yalnız üç durum:
 * - (c) ÇIKIŞ: yer altında, bir düşmanın yatayda bitişiğinde: yüzeye çıkar (ardından saldırır). Yer altında ilerlerken en yakın
 *   düşmanın yanına (çıkışa bir altıgen bırakarak) gider; ilerleyemiyorsa yüzeye çıkar.
 * - (b) KAÇIŞ: canı ≤ `kacisCan` ve yüzeyde yakın ya da menzilli tehdit altında, düşmanlardan kimse yer altını sezemiyorsa
 *   (tremorsense, kazma hızı) ve turun başındaysa (bu tur hareket ve eylem yok) kazar, o tur yer altında kalır (hedeflenemez). Sonraki tur
 *   (c) ile çıkıp saldırır ve o tur yüzeyde kalır; yeniden kazmak ondan sonraki tur.
 *   ⚠ 65: aynı tur yer altında uzaklaşma yok (kazdığı tur bitişikteki (c) ile hemen çıkıyordu).
 *   66+ (K73f Görev 4): kaçış kipinde (can ≤ eşik, sezen yok) bu tur hareket etmişse yalnız uzaklaşır (en uzak yer altı
 *   altıgeni) ya da yer altında kalır; turun başında yer altındaysa çıkar. Karar konum, can eşiği ve motorun kalan hareketi
 *   (`movementUsed`); YZ'de tur içi sayaç yok.
 * - (a) YAKLAŞMA: bu tur saldıramıyor ve yürüyerek hiçbir düşmanın yanına yol yok ya da yer altından ulaşma süresi (kazma
 *   + yol + çıkış, kazma hızıyla) yürüme süresinin en çok `kazmaOrani` katı.
 * Kazılamayan altıgende aday üretilmez.
 */
function burrowCommand65(state: BattleState, actor: Combatant, now: Command | null, canAct: boolean): Command | null {
  if (!actor.pos || !canBurrow(state, actor) || actor.civilian) return null;
  const foes = foesOf(state, actor).filter((f) => f.pos && !f.burrowed);
  if (!foes.length) return null;
  const pos = actor.pos;
  const surface: Command = { type: 'vertical_move', actorId: actor.id, toFt: 0 };
  const near = (h: Offset) => Math.min(...foes.map((f) => uzak169(state, { ...actor, pos: h }, f)));
  // Kuyruk K73f (sürüm 66+, Görev 4): kaçış kipi: canı `k73f.kacisCan` (65'te `k73e.kacisCan`) altında ve kimse yer altını sezemiyor.
  const v66 = k73fOn(state);
  const low = actor.hp <= actor.maxHp * (v66 ? K73F.kacisCan : K73E.kacisCan);
  const sensed = someoneSensesUnder(foes);
  const fleeing = v66 && low && !sensed;
  const v150 = omegaYzOn(state);
  if (actor.burrowed) {
    // Görev OMEGA-YZ-150: art arda yer altı sınırında yüzeye (engelliyse çıkılabilir yere yürüyerek).
    if (v150 && forcedUp150(state, actor)) return surfaceOrWalk150(state, actor);
    if (fleeing) {
      // Turun başında (bu tur hareket yok) yer altındaysa çıkar ve dövüşür: kovalanırken sonsuz kaçış (zaman aşımı) yok.
      // OMEGA-YZ-150: turu yer altında başladıysa (`yerAltiTur`) çıkış niyeti tur boyunca sürer; engelliyse çıkılabilir yere yürür.
      if (v150 && (actor.movementUsed === 0 || (actor.yerAltiTur ?? 0) >= 1)) return surfaceOrWalk150(state, actor);
      if (actor.movementUsed === 0) { if (tryCmd(state, actor, surface).ok) { k73eStats.surface++; return surface; } return null; }
      // Bu tur kazdı ya da yer altında yürüdü: yalnız uzaklaşır (en uzak), uzaklaşamıyorsa yer altında kalır (yaklaşma ve
      // çıkış yok: aynı tur kaz-çık ya da kaç-yaklaş salınımı olmaz).
      const left = speedHexes(actor, state) - actor.movementUsed;
      const away = reachable(state, actor).filter((sp) => sp.cost <= left && near(sp.to) > near(pos))
        .sort((a, b) => near(b.to) - near(a.to) || a.cost - b.cost || a.to.row - b.to.row || a.to.col - b.to.col);
      const go = firstMove(state, actor, away);
      if (go) k73eStats.digRetreat++;
      return go;
    }
    if (adjacentFt(near(pos), state)) {
      if (v150) return surfaceOrWalk150(state, actor);
      if (tryCmd(state, actor, surface).ok) { k73eStats.surface++; return surface; } return null;
    }
    const left = speedHexes(actor, state) - actor.movementUsed;
    const spots = reachable(state, actor).filter((sp) => sp.cost <= left - 1 && near(sp.to) < near(pos))
      .sort((a, b) => near(a.to) - near(b.to) || a.cost - b.cost);
    const go = firstMove(state, actor, spots);
    if (go) return go;
    if (v150) return surfaceOrWalk150(state, actor);
    if (tryCmd(state, actor, surface).ok) { k73eStats.surface++; return surface; }
    return null;
  }
  if (altitudeOf(actor) !== 0 || !diggable(state, pos, actor)) return null;
  // Görev OMEGA-YZ-150: art arda yer altı sınırına gelmiş yaratık bu tur yeniden kazmaz.
  if (v150 && forcedUp150(state, actor)) return null;
  // GEM-IMZA-DOGRULA (140+): Omega yutacağı rakibi tutarken kazmaz (kazı yakalamayı bitirir).
  if (gemDogrulaOn(state) && omegaHolds(state, actor)) return null;
  const dig: Command = { type: 'vertical_move', actorId: actor.id, toFt: -BURROW_DEPTH_FT };
  // (b) kaçış
  // Yalnız turun başında (bu tur hareket ve eylem yok): çıkıp saldırdığı tur yüzeyde kalır, yeniden kazmak sonraki tur.
  if (low && !sensed && !actor.economy.action && actor.movementUsed === 0 && (engaged(state, actor, foes) || rangedThreat(state, actor))) {
    if (tryCmd(state, actor, dig).ok) { k73eStats.digFlee++; return dig; }
  }
  // (a) yaklaşma (66+: kaçış kipinde yaklaşmak için kazmaz; yer altında uzaklaşma kipine girerdi)
  if (now || !canAct || fleeing) return null;
  const walk = approachField(state, actor, foes)(pos);
  const walkTurns = walk / Math.max(1, speedHexes({ ...actor, burrowed: undefined }, state));
  const digHexes = Math.max(1, Math.floor(ftToHex(actor.burrowFt ?? 0, state)));
  // Erken çıkış: yer altı yolu en az en yakın düşmana uzaklık − 1 (alan hesabı gerekmez).
  if (Number.isFinite(walk) && (near(pos) - 1 + 2) / digHexes > walkTurns * K73E.kazmaOrani) return null;
  const under = burrowField(state, actor, foes)(pos);
  if (!Number.isFinite(under)) return null;
  const digTurns = (under + 2) / digHexes;
  if (Number.isFinite(walk) && digTurns > walkTurns * K73E.kazmaOrani) return null;
  if (tryCmd(state, actor, dig).ok) { k73eStats.digApproach++; return dig; }
  return null;
}

/**
 * Kuyruk K73e (sürüm 65+, Görev 2): dalış ve yüzeye çıkış. Derin su yoksa hiçbir şey.
 * - Batıkken: su soluyamayan nefes sınırının `nefesOrani`na gelince yüzeye çıkar. Saldıracak hedefi yoksa ve suda (derin su
 *   altıgeninde) hiç düşman yoksa çıkar (kıyıya gitmek için); suda düşman varsa ya da yüzücüye menzilli tehdit sürüyorsa batık kalır.
 * - Yüzeyde, yüzme hızı olan (yalnız onlar dalar): (a) KAÇINMA: suyun dışından menzilli tehdit varsa dalar (su altı menzilli
 *   kuralı batık hedefte dezavantaj/ıska); (b) YAKLAŞMA: en yakın düşman batıksa dalar.
 * Süzülen ve uçan su altı sayılmaz (`inWater`).
 */
/** Görev KANCA-122 B3: Dalgıç dalışı (122+): derin suda yüzeyde, yüzme hızlı, 30 ft içinde suda bir düşman varken −5 ft. */
function dalgicDive(state: BattleState, actor: Combatant): Command | null {
  if (!hasImza(actor, 'imza_dalgic') || !kanca122On(state) || !actor.pos || !mapHasDeepWater(state)) return null;
  if (!inWater(state, actor) || altitudeOf(actor) !== 0 || !hasSwimSpeed(actor, state)) return null;
  if (!foesOf(state, actor).some((f) => f.pos && inWater(state, f) && withinFt(uzak166(state, f, actor), 30, state))) return null;
  const dive: Command = { type: 'vertical_move', actorId: actor.id, toFt: -5 };
  return tryCmd(state, actor, dive).ok ? dive : null;
}

/** GEM-IMZA-DOGRULA (140+): menzilli tehditten dalış yalnız kaçışta (can ≤ `kacisCan`); 139 ve altı her zaman. */
const swimFlees = (state: BattleState, actor: Combatant): boolean => !gemDogrulaOn(state) || actor.hp <= actor.maxHp * K73E.kacisCan;

/**
 * BATIK-KILIT-161 (161+): kaçan (yaralı) yüzücü art arda `k161.batikTur` turunu batık bitirdiyse bu tur yüzeye çıkar, dövüşür ve yeniden dalmaz
 * (batık düşman varken ve batık dövüşen Dalgıç'ta sınır yok). OMEGA-YZ-150'nin yer altı sınırının su altı karşılığı: savaş batıkta kilitlenmez.
 */
const K161 = (aiData as unknown as { k161: { batikTur: number } }).k161;
const batikSinir = (state: BattleState, actor: Combatant): boolean => s161On(state) && (actor.batikTur ?? 0) >= K161.batikTur
  && swimFlees(state, actor) && !hasImza(actor, 'imza_dalgic') && !foesOf(state, actor).some((f) => submerged(state, f));

function waterCommand65(state: BattleState, actor: Combatant, now: Command | null): Command | null {
  if (!actor.pos || !mapHasDeepWater(state)) return null;
  if (submerged(state, actor)) {
    const alt = altitudeOf(actor);
    const up = (): Command | null => {
      for (let ft = 0; ft > alt; ft -= 5) {
        const cmd: Command = { type: 'vertical_move', actorId: actor.id, toFt: ft };
        if (tryCmd(state, actor, cmd).ok) return cmd;
      }
      return null;
    };
    const air = !breathesWater(actor) && (actor.mapStatus.breath ?? 0) >= breathLimit(actor) * K73E.nefesOrani;
    if (air) { const c = up(); if (c) k73eStats.airUp++; return c; }
    if (batikSinir(state, actor)) { const c = up(); if (c) return c; }
    if (now) return null;
    const foes = foesOf(state, actor);
    if (foes.some((f) => inWater(state, f))) return null;
    // Menzilli tehditten dalan yüzücü tehdit sürerken batık kalır (çıkıp yeniden dalma salınımı yok).
    // GEM-IMZA-DOGRULA (140+): yalnız kaçarken; saldıramayan yüzücü yüzeye çıkar (Alphadust savaşı batıkta boş geçiriyordu).
    if (hasSwimSpeed(actor, state) && rangedThreat(state, actor) && swimFlees(state, actor)) return null;
    return up();
  }
  if (!inWater(state, actor) || altitudeOf(actor) !== 0 || !hasSwimSpeed(actor, state)) return null;
  const dive: Command = { type: 'vertical_move', actorId: actor.id, toFt: -5 };
  if (rangedThreat(state, actor) && swimFlees(state, actor)) {
    if (batikSinir(state, actor)) return null; // bu tur yüzeye çıkan yeniden dalmaz
    if (tryCmd(state, actor, dive).ok) { k73eStats.diveAvoid++; return dive; }
    return null;
  }
  const foes = foesOf(state, actor).filter((f) => f.pos);
  if (!foes.length) return null;
  const nearest = foes.reduce((a, b) => (uzak169(state, a, actor) <= uzak169(state, b, actor) ? a : b));
  if (submerged(state, nearest) && tryCmd(state, actor, dive).ok) { k73eStats.diveApproach++; return dive; }
  return null;
}

/**
 * Kuyruk K73b (sürüm 63+, Görev 3): gönüllü düşme kararı (yeni uzun taktik yok). Yalnız duruş yüzeyinde (sur tepesi, kat)
 * ya da duvar yüzünde tutunan, uçmayan yaratık; canı en kötü düşme hasarından (`dusmeCanPayi` × zar × 6) fazlaysa:
 * - hedefe ulaşmak (yalnız duruş yüzeyinde; duvardakinin yolu K15 kuralında): buradan ve yürüyerek bu tur saldıramıyor;
 *   atlayınca saldırabiliyor ya da düşmana yol mesafesi kısalıyor;
 * - kaçmak: bitişikte düşman var, canı üçte birin altında, inişte bitişik düşman yok.
 * En az düşülen ft önce.
 */
function dropCommand(state: BattleState, actor: Combatant, now: Command | null, canAct: boolean): Command | null {
  if (!actor.pos || actor.civilian || !state.map || (isAirborne(actor) && !actor.climbing)) return null;
  const standing = altitudeOf(actor) > 0 && standingOn(state, actor);
  if (!standing && !(altitudeOf(actor) > 0 && climbingAloft(actor))) return null;
  const foes = foesOf(state, actor);
  if (!foes.length) return null;
  const flee = engaged(state, actor, foes) && actor.hp <= actor.maxHp / 3;
  // Duvarda tutunanın yolu K15 kuralında (in / ilerle / tepeye çık); bırakma yalnız kaçarken.
  if (!flee && (now || !canAct || !standing)) return null;
  const plans = dropTargets(state, actor).filter((p) => actor.hp > K73B.dusmeCanPayi * 6 * (p.ft >= 10 ? Math.min(20, Math.floor(p.ft / 10)) : 0))
    .sort((a, b) => a.ft - b.ft || a.to.row - b.to.row || a.to.col - b.to.col);
  if (!plans.length) return null;
  if (!flee && reachable(state, actor).some((sp) => bestNow(at(state, actor, sp.to), { ...actor, pos: sp.to }) !== null)) return null;
  const field = approachField(state, actor, foes);
  const here = Math.min(...reachable(state, actor).map((sp) => field(sp.to)), field(actor.pos));
  for (const p of plans) {
    const cmd: Command = { type: 'jump_down', actorId: actor.id, to: p.to };
    const r = tryCmd(state, actor, cmd);
    if (!r.ok) continue;
    const me = r.state.combatants[actor.id] as Combatant;
    if (!me.pos || me.hp <= 0) continue;
    if (flee) {
      if (!engaged(r.state, me, foesOf(r.state, me))) return cmd;
      continue;
    }
    if (bestNow(r.state, me) !== null || approachField(r.state, me, foesOf(r.state, me))(me.pos) < here) return cmd;
  }
  return null;
}

/**
 * Kuyruk K73b (sürüm 63+, Görev 1): yürüyen menzillinin sur tepesine çok turlu tırmanışı. Tepeye en çok `surTurSiniri` turda
 * (bu tur dahil) varılacaksa ve tepe getirisi varsa başlar: yürüyerek aynı sürede hiçbir düşmanın yanına varılamıyor (yol
 * mesafesi), tepede (varsayımsal: hareketi bitmiş, tepede duran) en yakın düşmana K8 yüksek zemin ve oradan saldırı (zayıf
 * olasılıklı değil, şimdikinden kötü değil). Bu tur en az 5 ft yükselmeli.
 * Bitişikte/erişimde düşman yokken (`perchCommand` önce eler).
 */
function perchMulti(state: BattleState, actor: Combatant, h: Offset, top: number, carpan: number, cur: number): Command | null {
  const speed = speedHexes(actor, state);
  const left = speed - actor.movementUsed;
  const need = 1 + dikeyHexes(top - altitudeOf(actor), carpan, state);
  const turns = 1 + Math.ceil((need - left) / speed);
  if (left < dikeyHexes(5, carpan, state) || speed <= 0 || turns > K73B.surTurSiniri) return null;
  // Getiri: yürüyerek aynı sürede bir düşmanın yanına varılabiliyorsa tırmanmaz (yol mesafesi, K73a alanı).
  if (actor.pos && approachField(state, actor, foesOf(state, actor))(actor.pos) <= left + speed * (turns - 1)) return null;
  const me: Combatant = { ...actor, pos: h, altitudeFt: top, climbing: undefined, movementUsed: speed };
  const hyp: BattleState = { ...state, combatants: { ...state.combatants, [actor.id]: me } };
  if (highGroundBonus(hyp, me, foesOf(hyp, me), h, top) <= 0) return null;
  const after = bestNow(hyp, me);
  if (!after || poorOdds(hyp, me, after) || commandScore(hyp, me, after) < cur) return null;
  const cmd: Command = { type: 'climb', actorId: actor.id, to: h };
  return tryCmd(state, actor, cmd).ok ? cmd : null;
}

/**
 * Kuyruk K73b (sürüm 63+): sur yüzünde tutunan menzilli tırmanışı sürdürür (kalan hareketle tepeye ya da yettiği kadar).
 * Bitişikte/erişimde düşman varsa sürdürmez (dikey hareket 3B erişimden çıkar, fırsat saldırısı).
 */
function perchContinue(state: BattleState, actor: Combatant): Command | null {
  if (engaged(state, actor, foesOf(state, actor))) return null;
  const alt = altitudeOf(actor);
  for (const h of climbTargets(state, actor)) {
    const top = surTop(state, h);
    if (top === null || top <= alt) continue;
    const cmd: Command = { type: 'climb', actorId: actor.id, to: h };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  return null;
}

/**
 * Kuyruk K73a (sürüm 62+, Görev 1): turunu bitiren uçanın inişi: uçuşu bu tur bitiyorsa (süre, zorunlu iniş alt etkisi) ya
 * da konsantrasyonlu uçuşta canı eşiğin altındaysa alttaki en yüksek duruş yüzeyine iner; hareketi yetmezse yettiği kadar
 * alçalır (düşme yüksekliği azalır).
 */
function landCommand(state: BattleState, actor: Combatant): Command | null {
  // Görev MALEK-CAGIRMA: süzülen boss tur sonunda kendiliğinden süzülme yüksekliğine iner (`suzulme.ts`).
  if (bossSuzulur(actor)) return null;
  const to = landingWanted(state, actor);
  if (to === null) return null;
  const alt = altitudeOf(actor);
  for (let ft = to; ft < alt; ft += 5) {
    const cmd: Command = { type: 'vertical_move', actorId: actor.id, toFt: ft };
    if (tryCmd(state, actor, cmd).ok) return cmd;
  }
  return null;
}

/**
 * Familiar (Görev R3; basit kural): saldıramaz. Bitişiğindeki, bir dostla yakın dövüşteki düşmana Yardım eder (dostun
 * saldırısı avantajlı); yoksa sahibinin yanına gider ve Kaçın eylemi yapar.
 */
function familiarCommand(state: BattleState, actor: Combatant, canAct: boolean, end: Command): Command {
  const owner = actor.summon ? state.combatants[actor.summon.by] : undefined;
  const fighting = (f: Combatant) => Object.values(state.combatants).some((a) => a.side === actor.side && a.id !== actor.id && !a.summon
    && a.hp > 0 && a.pos && f.pos && gap(state, a, f) === adjacentHexes(state));
  if (canAct && !actor.economy.action) {
    for (const f of foesOf(state, actor).filter(fighting)) {
      const help: Command = { type: 'help', actorId: actor.id, targetId: f.id };
      if (tryCmd(state, actor, help).ok) return help;
    }
  }
  if (owner?.pos && actor.pos && !adjacentFt(gapYz(state, owner, actor), state)) {
    const spots = reachable(state, actor)
      .filter((s) => owner.pos && gapFromSpot(state, actor, s.to, owner) === adjacentHexes(state) && risk(state, actor, s.to) < 50)
      .sort((a, b) => risk(state, actor, a.to) - risk(state, actor, b.to) || a.cost - b.cost);
    const go = firstMove(state, actor, spots);
    if (go) return go;
  }
  const dodge: Command = { type: 'dodge', actorId: actor.id };
  return !actor.economy.action && tryCmd(state, actor, dodge).ok ? dodge : end;
}

/**
 * Görev B2: yürüyen alanlı çağrı (Flaming Sphere, ruh sürüsü). Alanına (yarıçap) giren düşman sayısı en çok, dost sayısı
 * en az olan altıgene yürür (eşitlikte ucuz olan); ardından bitişik düşmana çarpar (Flaming Sphere'in Ram'i).
 */
function companionCommand(state: BattleState, actor: Combatant, canAct: boolean, end: Command): Command {
  const zone = state.map?.zones?.find((z) => z.anchorId === actor.id);
  const radius = zone?.radius ?? 1;
  const enemyOnly = zone ? spellOf(zone.name)?.mechanics.zone?.targets === 'enemies' : false;
  const foes = foesOf(state, actor);
  const friends = Object.values(state.combatants).filter((c) => c.side === actor.side && c.id !== actor.id && c.hp > 0 && c.pos && !(c.summon?.intangible));
  const score = (h: Offset) => foes.filter((f) => f.pos && gap165(state, { ...actor, pos: h }, f) <= radius).length * 10
    - (enemyOnly ? 0 : friends.filter((f) => f.pos && gap165(state, { ...actor, pos: h }, f) <= radius).length * 15)
    - (foes.length ? Math.min(...foes.map((f) => uzak169(state, { ...actor, pos: h }, f))) : 0) * 0.1;
  if (actor.pos && actor.movementUsed < speedHexes(actor, state)) {
    const here = score(actor.pos);
    const spots = reachable(state, actor).filter((sp) => sp.kind === 'move').map((sp) => ({ ...sp, s: score(sp.to) }))
      .filter((sp) => sp.s > here).sort((a, b) => b.s - a.s || a.cost - b.cost);
    const go = firstMove(state, actor, spots);
    if (go) return go;
  }
  if (canAct && !actor.economy.action) {
    for (const f of byPriority(actor, foes, state)) {
      const cmd = monsterCommands(actor, f.id, !!state.map).find((c) => tryCmd(state, actor, c).ok);
      if (cmd) return cmd;
    }
  }
  return end;
}

/** Yalnızca düşman sırasında karar verir (GM'in "Düşmanı oynat" düğmesi). */
export function chooseEnemyCommand(state: BattleState): Command {
  const actor = state.combatants[currentActorId(state)];
  if (!actor || actor.side !== 'enemies') return { type: 'end_turn', actorId: currentActorId(state) };
  // Kuyruk 19 (srdK19): hareket veren bonus eylem yetenekleri (Charge, Leap, Aquatic Charge) yürümeden önce, düşman yanında değilken.
  if (!actor.economy.bonus && actor.movementUsed === 0 && !foesOf(state, actor).some((f) => f.pos && actor.pos && adjacentFt(gap(state, f, actor), state))) {
    for (const a of abilitiesOf(state, actor)) {
      if (a.cost !== 'bonus' || !abilityReady(actor, a) || !(a.moveOnly || a.jumpFt || a.leapFt)) continue;
      const cmd: Command = { type: 'monster_ability', actorId: actor.id, abilityId: a.id };
      if (worthIt(state, actor, cmd)) return cmd;
    }
  }
  return chooseCommand(state);
}

export { avg as averageDamage };

/** Görev SORCERER: seçilebilen hasar türlerinden hedefe en çok işleyeni (direnç/bağışıklık/zafiyet; eşitse varsayılan). */
function bestChoice(choices: string[], fallback: string | undefined, target: Combatant): string | undefined {
  const profile = { resistances: target.resistances, immunities: target.immunities, vulnerabilities: target.vulnerabilities };
  const score = (t: string) => adjustDamage(10, t, profile).amount;
  const best = [...choices].sort((a, b) => score(b) - score(a) || Number(b === fallback) - Number(a === fallback))[0];
  return best && best !== fallback ? best : undefined;
}

/**
 * Görev CLERIC: Channel Divinity ve Sanctuary için basit sezgiler (veriden: etki türleri). Eylem varken: iki ya da daha
 * çok Bloodied dost (ya da biri çeyrek HP'nin altında) → Preserve Life; 30 ft içinde Undead → Turn Undead; düşmüş dost
 * → Divine Spark ile kaldır. Bonus eylem varken: kendisi üçte bir HP'nin altında ve yakında düşman varsa Sanctuary.
 */
function clericChoice(state: BattleState, actor: Combatant, canAct: boolean): Command | null {
  const actorId = actor.id;
  const feats = actor.features ?? [];
  const near = (c: Combatant, ft: number) => !state.map || (!!c.pos && !!actor.pos && hexToFt(gap(state, c, actor), state) <= ft);
  const allies = Object.values(state.combatants).filter((c) => c.side === actor.side && !c.civilian && c.life !== 'dead' && !c.summon);
  if (canAct) {
    const preserve = feats.find((f) => f.effect.kind === 'preserveLife');
    if (preserve) {
      const bloodied = allies.filter((c) => c.hp < c.maxHp / 2 && near(c, 30));
      const cmd: Command = { type: 'use_feature', actorId, feature: preserve.key };
      if ((bloodied.length >= 2 || bloodied.some((c) => c.hp < c.maxHp / 4)) && tryCmd(state, actor, cmd).ok) return cmd;
    }
    const turn = feats.find((f) => f.effect.kind === 'turnUndead');
    if (turn) {
      // Kuyruk K64b: bedendeki Undead ele geçiren de (bedenin altıgeninden; Turn Undead onu hedef alabilir).
      const inBody = Object.values(state.combatants).flatMap((c) => { const at = c.side !== actor.side ? possessorAt(state, c) : null; return at ? [{ ...c, pos: at }] : []; });
      const undead = [...foesOf(state, actor), ...inBody].filter((c) => (c.creatureType ?? '').toLowerCase() === 'undead' && near(c, 30) && !c.conditions.includes('Incapacitated'));
      const cmd: Command = { type: 'use_feature', actorId, feature: turn.key };
      if (undead.length > 0 && undead.reduce((n, c) => n + c.hp, 0) >= 15 && tryCmd(state, actor, cmd).ok) return cmd;
    }
    const spark = feats.find((f) => f.effect.kind === 'divineSpark');
    if (spark) {
      const down = allies.find((c) => c.hp <= 0 && near(c, 30));
      const cmd: Command | null = down ? { type: 'use_feature', actorId, feature: spark.key, targetId: down.id, choice: 'heal' } : null;
      if (cmd && tryCmd(state, actor, cmd).ok) return cmd;
    }
  }
  if (!actor.economy.bonus && actor.hp > 0 && actor.hp < actor.maxHp / 3 && !actor.effects?.some((e) => e.sanctuary)) {
    const sanct = castable(actor).find((sp) => sp.mechanics.effect?.sanctuary);
    const threatened = foesOf(state, actor).some((c) => near(c, 10));
    const cmd: Command | null = sanct ? { type: 'cast_spell', actorId, spellName: sanct.name, targetIds: [actorId] } : null;
    if (cmd && threatened && tryCmd(state, actor, cmd).ok) return cmd;
  }
  return null;
}

/**
 * Kuyruk S1 (sürüm 40, Plane Shift `retreat`): son çare: tarafın ayakta kalanlarının canı toplamın %20'sinin altında,
 * karşı tarafınki %50'nin üstündeyken büyücü bitişik (zincirle) dostlarıyla haritadan ayrılır.
 */
function retreatChoice(state: BattleState, actor: Combatant): Command | null {
  if (ruleVersion(state) < 40) return null;
  const sp = castable(actor).find((x) => mechanicsAt(state, x).retreat);
  if (!sp) return null;
  const side = (c: Combatant) => c.allegiance?.side ?? c.side;
  const members = (s: string) => Object.values(state.combatants).filter((c) => side(c) === s && !c.summon && !c.civilian && !c.offFloor);
  const frac = (cs: Combatant[]) => cs.reduce((n, c) => n + Math.max(0, c.hp), 0) / Math.max(1, cs.reduce((n, c) => n + c.maxHp, 0));
  const mine = members(side(actor));
  const theirs = Object.values(state.combatants).filter((c) => side(c) !== side(actor) && !c.summon && !c.civilian && !c.offFloor);
  if (frac(mine) >= 0.2 || frac(theirs) <= 0.5) return null;
  const max = mechanicsAt(state, sp).retreat?.max ?? 8;
  const chain = [actor.id];
  for (let grew = true; grew && chain.length <= max;) {
    grew = false;
    for (const c of mine) {
      if (chain.includes(c.id) || c.hp <= 0 || chain.length > max) continue;
      if (chain.some((id) => adjacentFt(gap(state, c, state.combatants[id] as Combatant), state))) { chain.push(c.id); grew = true; }
    }
  }
  const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: sp.name, targetIds: chain };
  return tryCmd(state, actor, cmd).ok ? cmd : null;
}

/**
 * K17 G1: Banishment: en az iki ayakta düşman varken en çok HP'li (30+) düşmanı sürgün eder (tek düşmanı sürmek savaşı
 * yalnızca erteler). Konsantrasyon sürerken ya da güçlü sürdürülen büyü varken yapmaz (Hold Person kuralı).
 */
function banishChoice(state: BattleState, actor: Combatant): Command | null {
  // Kuyruk 18 H2: aynı kuralla Dominate Person/Beast (yönetilen düşman bizim için savaşır), Polymorph (düşman zayıf
  // Beast olur) ve Resilient Sphere (güçlü düşman kürede yalıtılır). Öncelik: Dominate > Polymorph > Banishment > küre.
  // Kuyruk Y1 (sürüm 55): sürümlü mekanik okunur (`mechanicsAt`: Charm Person'ın G6 `dominate`'i); konsantrasyonsuz büyü
  // (Charm Person) konsantrasyon sürerken de seçilebilir. 54 ve altında ham mekanik ve eski konsantrasyon kuralı.
  const v55 = ruleVersion(state) >= 55;
  const mech = (s: Spell) => (v55 ? mechanicsAt(state, s) : s.mechanics);
  const busy = !!actor.concentration || castable(actor).some((s) => s.concentration && !!s.mechanics.lingering);
  if (busy && !v55) return null;
  const foes = foesOf(state, actor).filter((c) => c.hp > 0);
  if (foes.length < 2) return null;
  const rank = (s: Spell) => { const e = mech(s).effect; return e?.dominate ? 0 : e?.polymorph ? 1 : e?.banished ? 2 : 3; };
  const list = castable(actor).filter((s) => mech(s).kind === 'effect' && !(busy && s.concentration)
    && (!!mech(s).effect?.banished || !!mech(s).effect?.dominate || !!mech(s).effect?.polymorph || !!mech(s).effect?.sealed))
    .sort((a, b) => rank(a) - rank(b));
  for (const spell of list) {
    const types = mech(spell).effect?.onlyTypes;
    const target = foes.filter((c) => c.hp >= 30 && !c.shape && !c.effects?.some((e) => e.banished || e.dominate || e.polymorph || e.sealed)
      && (!types || types.includes(c.creatureType ?? 'humanoid')))
      .sort((a, b) => b.hp - a.hp)[0];
    if (!target) continue;
    const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: spell.name, targetId: target.id };
    if (worthIt(state, actor, cmd)) return cmd;
  }
  return null;
}

/**
 * Kuyruk 18 H2: Resilient Sphere ile koruma: çok yaralı (en çok HP'sinin ≤ %25'i), düşmana bitişik ayakta dost (büyücünün
 * kendisi değil) küreye alınır: içerideyken hasar almaz. Konsantrasyon sürerken yapılmaz.
 */
function sphereGuard(state: BattleState, actor: Combatant): Command | null {
  const spell = castable(actor).find((s) => s.mechanics.kind === 'effect' && !!s.mechanics.effect?.sealed);
  if (!spell || actor.concentration) return null;
  const foes = foesOf(state, actor).filter((c) => c.hp > 0 && c.pos);
  const ally = Object.values(state.combatants)
    .filter((c) => c.side === actor.side && c.id !== actor.id && !c.summon && !c.civilian && c.hp > 0 && c.pos && c.hp <= c.maxHp * 0.25
      && !c.effects?.some((e) => e.sealed) && foes.some((f) => adjacentFt(gap(state, f, c), state)))
    .sort((a, b) => a.hp - b.hp)[0];
  if (!ally) return null;
  const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: spell.name, targetId: ally.id };
  return tryCmd(state, actor, cmd).ok ? cmd : null;
}

/**
 * Kuyruk 18 H2: Wall of Force / Wall of Stone ile bölme: duvar büyücüden düşmana doğru çizginin dik açısıyla, bir düşmanın
 * bize yakın yanına kurulur. Duvarın öte yanında en az iki ayakta düşman kalmalı ve hiç dost olmamalı; duvarın altıgenlerinde yaratık olmamalı. En çok düşmanı öteye ayıran duvar seçilir. Yalnızca 3+
 * düşmanda ve konsantrasyon yokken.
 */
function wallChoice(state: BattleState, actor: Combatant): Command | null {
  if (!state.map || !actor.pos || actor.concentration || boss176(state, actor)) return null;
  const walls = castable(actor).filter((s) => s.area?.shape === 'wall' && !!s.mechanics.zone?.solid);
  if (walls.length === 0) return null;
  const foes = foesOf(state, actor).filter((c) => c.hp > 0 && c.pos);
  if (foes.length < 3) return null;
  const allies = Object.values(state.combatants).filter((c) => c.side === actor.side && c.hp > 0 && c.pos);
  const me = hexCenter(actor.pos);
  let best: { cmd: Command; beyond: number } | null = null;
  for (const spell of walls) {
    for (const f of foes) {
      const fp = f.pos as Offset;
      // Düşmandan büyücüye doğru bir adım: duvar onun önüne iner.
      const boyut = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
      const step = (govde169On(state) ? cevre166(state, f, fp, 1, boyut).filter((h) => uzak169(state, f, h) === 1) : neighbors(fp, boyut))
        .sort((a, b) => distance(a, actor.pos as Offset) - distance(b, actor.pos as Offset))[0];
      if (!step || uzak169(state, actor, step) < hexesWithin(10, state)) continue;
      const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: spell.name, targetHex: step };
      const r = tryCmd(state, actor, cmd);
      const made = r.ok ? r.events.find((e) => e.type === 'zone_created') : undefined;
      if (made?.type !== 'zone_created') continue;
      const hexes = made.zone.hexes;
      if (Object.values(state.combatants).some((c) => c.hp > 0 && c.pos && touchesHexes(state, c, hexes))) continue;
      const a = hexCenter(step);
      const dir = { x: a.x - me.x, y: a.y - me.y };
      const side = (c: Combatant) => { const p = hexCenter(c.pos as Offset); return (p.x - a.x) * dir.x + (p.y - a.y) * dir.y > 0; };
      const beyond = foes.filter(side).length;
      if (beyond < 2 || allies.some(side)) continue;
      if (!best || beyond > best.beyond) best = { cmd, beyond };
    }
  }
  return best && worthIt(state, actor, best.cmd) ? best.cmd : null;
}

/**
 * Kuyruk 19: seçimli durum büyüsü (Blindness/Deafness): en güçlü (≥ 20 HP), henüz kör olmayan düşmana. Görüşe dayanmayan
 * (Blindsight/Truesight/Tremorsense) hedefte Blinded işe yaramaz: Deafened; yoksa Blinded (saldırısı dezavantajlı, ona
 * saldırı avantajlı). Kalabalıkta (4+) alan büyüsü öncelikli. Anahtar `aiBlindness` (sürüm 16).
 */
export function blindChoice(state: BattleState, actor: Combatant): Command | null {
  if (!globalRule(state, 'aiBlindness')) return null;
  const spell = castable(actor).find((s) => s.mechanics.kind === 'save' && !s.area && (s.mechanics.conditionChoices ?? []).includes('Blinded'));
  if (!spell) return null;
  if (foesOf(state, actor).filter((c) => c.hp > 0).length > 3) return null;
  const foe = foesOf(state, actor).filter((c) => c.hp >= 20 && !c.conditions.includes('Blinded') && !c.conditions.includes('Deafened'))
    .sort((a, b) => b.hp - a.hp)[0];
  if (!foe) return null;
  // Kuyruk K62-ACIK: Truesight tek kaynaktan (`truesightRange`: kendi duyusu, True Seeing, paket, Epic Boon).
  const sees = !!(foe.senses?.blindsight || foe.senses?.tremorsense || truesightRange(state, foe) > 0);
  const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: spell.name, targetId: foe.id, choice: sees ? 'Deafened' : 'Blinded' };
  return worthIt(state, actor, cmd) ? cmd : null;
}

/**
 * Görev WIZARD: Paralyzed veren tek hedefli save büyüsü (Hold Person): türü uygun (humanoid), en az 20 HP'li, felçli
 * olmayan düşmanlar; yukarı slotta hedef sayısı kadar (en yüksek uygun slot), komut denetiminden geçen ilk birleşim.
 */
function holdChoice(state: BattleState, actor: Combatant): Command | null {
  const spell = castable(actor).find((s) => s.mechanics.kind === 'save' && !s.area && (s.mechanics.conditions ?? []).includes('Paralyzed'));
  // Konsantrasyon sürerken yeniden yapmak tutulanları bırakır; daha güçlü sürdürülen konsantrasyon büyüsü (Spirit
  // Guardians, Spiritual Weapon) varsa onu bırakmaz (Bless kuralıyla aynı).
  if (!spell || actor.concentration || castable(actor).some((s) => s.concentration && !!s.mechanics.lingering)) return null;
  // Kalabalık düşmanda (4+) alan büyüsü ve hasar daha değerli: felç yalnızca az sayıda güçlü düşmana.
  if (foesOf(state, actor).filter((c) => c.hp > 0).length > 3) return null;
  const foes = foesOf(state, actor).filter((c) => (c.creatureType ?? 'humanoid') === 'humanoid' && c.hp >= 20 && !c.conditions.includes('Paralyzed'))
    .sort((a, b) => b.hp - a.hp);
  if (foes.length === 0) return null;
  for (let slot = 9; slot >= spell.level; slot--) {
    if ((actor.spellSlots[slot - 1] ?? 0) <= 0) continue;
    const n = Math.min(foes.length, 1 + (slot - spell.level) * (spell.mechanics.upcast?.applied ? spell.mechanics.upcast.targets ?? 0 : 0));
    const cmd: Command = n > 1
      ? { type: 'cast_spell', actorId: actor.id, spellName: spell.name, targetIds: foes.slice(0, n).map((c) => c.id), slotLevel: slot }
      : { type: 'cast_spell', actorId: actor.id, spellName: spell.name, targetId: (foes[0] as Combatant).id, slotLevel: slot };
    if (worthIt(state, actor, cmd)) return cmd;
    break;
  }
  return null;
}


// ---------------------------------------------------------------------------------------------------------------
// Y1 G2: ortak değerlendirici bağlantısı. Eski kural zincirinin üreticileri açıklayıcı olarak kaydedilir; karar
// noktasında (`bestNow`'un yeri) bütün adaylar kuru çalıştırmayla puanlanır. `state.yz.eski` eski zinciri çalıştırır.

const threatCache = new WeakMap<BattleState, Map<string, number>>();
/** Yaratığın bir turluk tehdidi (beklenen hasar; canavar saldırıları, silah × saldırı sayısı, en iyi hasar büyüsü). */
function threatOf(state: BattleState, c: Combatant): number {
  let m = threatCache.get(state);
  if (!m) { m = new Map(); threatCache.set(state, m); }
  const hit = m.get(c.id);
  if (hit !== undefined) return hit;
  const mon = c.attacks.length ? monsterAttackScore(c) : 0;
  const weapon = c.weaponOptions.reduce((x, o) => Math.max(x, avg(o.damage)), 0) * Math.max(1, c.attacksPerAction);
  const spell = castable(c).reduce((x, s) => Math.max(x, s.mechanics.damage ? avg(s.mechanics.damage) * (s.area ? 2 : 1) : 0), 0);
  const v = Math.max(1, mon, weapon, spell);
  m.set(c.id, v);
  return v;
}

/** Görev YZ-DUVAR-ZAMAN (176+): duvar adayları (motorla denenmiş). */
const duvarlar176 = (state: BattleState, actor: Combatant, h: AiHelpers) => duvarAdaylari(state, actor, castable(actor), h, (cmd) => tryCmd(state, actor, cmd));

/** Görev YZ-DUVAR-ZAMAN (176+): Time Stop'u bozmayan hazırlıklar (değer sırasıyla). */
function hazirlik176(state: BattleState, actor: Combatant, h: AiHelpers): Hazirlik[] {
  return hazirliklar(state, actor, castable(actor), h, duvarlar176(state, actor, h), actor.economy.action ? null : beadSpell(state, actor, h.foes), (cmd) => tryCmd(state, actor, cmd));
}

/** Görev YZ-DUVAR-ZAMAN (176+): Time Stop'un değeri; aday değilse 0. */
function zamanAdayi176(state: BattleState, actor: Combatant, h: AiHelpers): number {
  if (!boss176(state, actor) || !state.map || actor.economy.action || state.timeStop || state.timeStopTurn || !h.foes.length) return 0;
  const can = castable(actor);
  if (!can.some((s) => s.name === TIME_STOP) || olumSozuVar(actor, can, h.foes, (cmd) => tryCmd(state, actor, cmd))) return 0;
  const yakin = h.foes.filter((f) => f.pos && withinFt(uzak169(state, f, actor), 10, state)).reduce((n, f) => n + h.threat(f), 0);
  return zamanDegeri(hazirlik176(state, actor, h), yakin);
}

/** Görev YZ-DUVAR-ZAMAN (176+): durmuş zamanda bu adımın komutu: en iyi hazırlık, sonra bir kez düşmanlardan uzaklaşma; yoksa tur biter. */
function zamanHamlesi(state: BattleState, actor: Combatant): Command | null {
  const h = aiHelpers(state, actor);
  const best = hazirlik176(state, actor, h)[0];
  if (best) return best.cmd;
  if (!state.map || !actor.pos || actor.movementUsed > 0) return null;
  const foes = h.foes.filter((f) => f.pos);
  const enYakin = (to: Offset) => Math.min(...foes.map((f) => hexToFt(uzak169(state, f, { ...actor, pos: to }), state)));
  const simdi = foes.length ? enYakin(actor.pos) : Infinity;
  if (simdi >= Y176.zaman.cekilFt) return null;
  const spots = reachable(state, actor).filter((s) => s.kind === 'move' && s.toFt === undefined && risk(state, actor, s.to) < 20)
    .map((s) => ({ s, d: Math.min(Y176.zaman.uzakFt, enYakin(s.to)) })).filter((x) => x.d > simdi)
    .sort((a, b) => b.d - a.d || a.s.cost - b.s.cost).slice(0, 12).map((x) => x.s);
  return firstMove(state, actor, spots);
}

/**
 * Görev YZ-DUVAR-ZAMAN (176+): kendi duvarının ardında art arda `takilma` tur hasar verememiş ve şimdi kimseyi hedefleyemeyen boss:
 * hedef göreceği bir yere yürüyebiliyorsa yürür; yoksa başka bir konsantrasyon büyüsü yaparak (varsa cantrip) duvarı bırakır.
 */
function duvariBirak(state: BattleState, actor: Combatant): Command | null {
  if (!boss176(state, actor) || !actor.duvarBos || actor.economy.action) return null;
  const h = aiHelpers(state, actor);
  if (!h.foes.length || !takildi(state, actor, h.foes)) return null;
  const gorur = (to: Offset) => { const there = at(state, actor, to); return !takildi(there, there.combatants[actor.id] as Combatant, h.foes); };
  const yer = reachable(state, actor).filter((s) => risk(state, actor, s.to) < 20 && gorur(s.to)).sort((a, b) => a.cost - b.cost);
  const git = yer.length ? firstMove(state, actor, yer.slice(0, 12)) : null;
  if (git) return git;
  const serbest = castable({ ...actor, concentration: null }).filter((s) => s.concentration && !duvarBuyusu(state, s)).sort((a, b) => a.level - b.level);
  for (const s of serbest) {
    const base = { type: 'cast_spell' as const, actorId: actor.id, spellName: s.name };
    for (const cmd of [{ ...base, targetId: actor.id }, { ...base, targetHex: actor.pos as Offset }, base] as Command[]) {
      const r = tryCmd(state, actor, cmd);
      if (r.ok && r.state.combatants[actor.id]?.concentration?.spell !== actor.concentration?.spell) return cmd;
    }
  }
  return null;
}

function aiHelpers(state: BattleState, actor: Combatant): AiHelpers {
  const canAct = !actor.economy.action || actor.economy.attacksLeft > 0;
  return {
    foes: byPriority(actor, foesOf(state, actor), state),
    allies: Object.values(state.combatants).filter((c) => c.side === actor.side && c.hp > 0 && c.life !== 'dead' && !c.civilian && !c.summon?.gone),
    ok: (cmd) => tryCmd(state, actor, cmd).ok,
    threat: (c) => threatOf(state, c),
    risk: (c, h) => risk(state, c, h),
    priorityKeys: (c) => {
      const keys: string[] = [];
      if (c.grapple?.by === actor.id) keys.push('yakalanan');
      if (actor.side === 'enemies' && aiOn(state, 'aiCutRunner') && objectiveRunner(state)?.id === c.id) keys.push('kosucu');
      if (hasImza(actor, 'imza_infazci') && c.effects?.some((e) => e.id === `imza:imza_infazci/verdict:${actor.id}`)) keys.push('hukumlu');
      if (actor.marks?.some((m) => m.kind === 'vex' && m.targetId === c.id)) keys.push('vex');
      const owner = actor.summon ? state.combatants[actor.summon.by] : undefined;
      if (owner?.pos && c.pos && adjacentFt(gap(state, owner, c), state)) keys.push('sahipKoruma');
      return keys;
    },
    canAct,
    ...(boss176(state, actor) ? { zaman176: function (this: AiHelpers) { return zamanAdayi176(state, actor, this); } } : {}),
  };
}

const partyBranch = (a: Combatant) => pcSide(a) && !a.summon;
/** Görev MAHSER-YOL-A PR2: canavar tabanlı kâğıtta iki küme de aday (sınıf: `partyBranch`, taban: canavar dalı). */
const monsterBranch = (a: Combatant) => !partyBranch(a) || !!a.tabanId;

/** Eylem (ya da bonus/serbest) harcayan imza özelliklerinin adayları (ipucu sezgiselleri kapısız, yoksa hedef listesi). */
function imzaActionCands(state: BattleState, actor: Combatant, h: AiHelpers, tur: 'action' | 'bonus' = 'action', hints: boolean | 'only' | 'gated' = true): Command[] {
  if (tur === 'action' ? actor.economy.action : false) return [];
  const out: Command[] = [];
  const foes = [...h.foes].sort((a, b) => a.hp - b.hp);
  const wounded = h.allies.filter((c) => c.hp <= c.maxHp * 0.6).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
  for (const f of (actor.features ?? []).filter((x) => x.key.startsWith('imza:'))) {
    const spec = IMZA_SPECS[f.key];
    if (!spec) continue;
    if (tur === 'action' ? spec.tur !== 'action' : (spec.tur === 'action' || (spec.tur === 'bonus' && actor.economy.bonus)
      || (spec.tur !== 'bonus' && actor.economy.action))) continue;
    if (spec.yz) { if (hints) out.push(...imzaHintCmds(state, actor, f.key, spec, foes, h.allies, { gate: hints === 'gated' }).slice(0, 3)); continue; }
    if (hints === 'only' || hints === 'gated') continue;
    const marked = Object.values(state.combatants).some((c) => c.effects?.some((e) => e.id === `${f.key}:${actor.id}`));
    if ((spec.tek || spec.bag) && marked) continue;
    let cands: Array<string | undefined> = [undefined];
    if (spec.hedef === 'enemy' || spec.hedef === 'areaEnemies') cands = foes.map((c) => c.id);
    else if (spec.iyilestir) cands = spec.hedef === 'allies' ? (wounded.length >= 1 ? [undefined] : []) : wounded.map((c) => c.id);
    else if (spec.hedef === 'ally' || spec.hedef === 'allyOrSelf') cands = spec.temizle ? h.allies.filter((c) => c.conditions.some((x) => spec.temizle?.includes(x))).map((c) => c.id)
      : h.allies.filter((c) => c.id !== actor.id).sort((a, b) => b.hp - a.hp).map((c) => c.id);
    for (const targetId of cands.slice(0, 3)) out.push({ type: 'use_feature', actorId: actor.id, feature: f.key, ...(targetId ? { targetId } : {}) });
  }
  return out;
}

registerAction({ id: 'eski:itme', rule: true, kind: 'damage', note: 'ölümcül itme (lav, uçurum, batak, 20+ ft)', gen: (s, a, h) => [deadlyShove(s, a, h.foes)] });
registerAction({ id: 'eski:iyilestir', rule: true, kind: 'heal', note: 'ölmekte olan / çok yaralı dosta iyileştirme büyüsü', gen: (s, a) => (partyBranch(a) ? [healAlly(s, a)] : []) });
registerAction({ id: 'eski:yenilenme', rule: true, kind: 'damage', note: 'yerdeki yenilenen düşmana ateş/asit', gen: (s, a) => (partyBranch(a) ? [finishRegen(s, a)] : []) });
registerAction({ id: 'eski:alan', rule: true, kind: 'damage', note: 'alan hasar büyüsü (2+ düşman, dost yok)', gen: (s, a, h) => (partyBranch(a) || (a.monsterId && a.spellNames.length && !a.summon) ? [areaSpell(s, a, h.foes)] : []) });
registerAction({ id: 'eski:soz', rule: true, kind: 'damage', note: 'Power Word Kill/Stun, Mass Heal', gen: (s, a, h) => (partyBranch(a) ? [powerWordCommand(s, a, h.foes)] : []) });
registerAction({ id: 'y1:isik-tasi', rule: true, kind: 'support', note: 'Dancing Lights ışıklarını görmeyen dostun düşmanlarının üstüne taşı (bonus eylem, sürüm 55)', gen: (s, a, h) => (a.spellNames.length && !a.summon ? [lightMoveCommand(s, a, h.allies)] : []) });
registerAction({ id: 'k67:isik', rule: true, kind: 'support', note: 'karanlıkta görmeyen dost varken ışık büyüsü (bir kez)', gen: (s, a, h) => (a.spellNames.length && !a.summon ? [lightCommand(s, a, h.allies)] : []) });
registerAction({ id: 'y1:duvar', rule: true, kind: 'move', note: 'yolu kesen düşman duvarı: panele saldırı ya da Wall of Force\'a Disintegrate (sürüm 55)', gen: (s, a, h) => wallBreakCands(s, a, h) });
registerAction({ id: 'k66:yarik', rule: true, kind: 'control', note: 'Earthquake yarığı: dostsuz, düşman kesen, yol kesmeyen hat', gen: (s, a, h) => [fissureCommand(s, a, h.foes)] });
registerAction({ id: 'k66:tirman', rule: true, kind: 'move', note: 'yarıktan tırmanma', gen: (s, a, h) => [fissureClimbCmd(s, a, h.foes)] });
registerAction({ id: 'k68:tirman', rule: true, kind: 'move', note: 'tırmanıcı büyücü bitişik yerdeki düşmandan duvara/tavana tırmanır', gen: (s, a, h) => [climbAwayCmd(s, a, h.foes)] });
registerAction({ id: 'k65:duvar', rule: true, kind: 'control', note: 'panelli duvar: büyücüyle düşman grubu arasına serbest yol', gen: (s, a, h) => (a.spellNames.length && !a.summon ? [wallCommand(s, a, h.foes)] : []) });
registerAction({ id: 'k65:firtina', rule: true, kind: 'damage', note: 'Fire Storm: serbest şekil, en kalabalık gruptan dostsuz bitişik yollarla', gen: (s, a, h) => (a.spellNames.length && !a.summon ? [freeShapeCommand(s, a, h.foes)] : []) });
registerAction({ id: 'k64:ele-gecir', rule: true, kind: 'control', note: 'Ghost Possession: 5 ft içindeki geçerli Humanoid hedefi ele geçir', gen: (s, a, h) => (a.monsterId && !a.summon ? [possessCommand(s, a, h.foes)] : []) });
registerAction({ id: 'k62:boncuk', rule: true, kind: 'control', note: 'Delayed Blast Fireball: boncuğu düşmanların üstüne koy', gen: (s, a, h) => (a.spellNames.length && !a.summon ? [beadSpell(s, a, h.foes)] : []) });
registerAction({ id: 'k62:kafes', rule: true, kind: 'control', note: 'Forcecage: güçlü düşmanı kutuya kapat', gen: (s, a, h) => (a.spellNames.length && !a.summon ? [cageSpell(s, a, h.foes)] : []) });
registerAction({ id: 'k84:girdap', rule: true, kind: 'control', note: 'Control Water girdabı: en çok düşmanı kapsayan, dostsuz düşman altıgeni', gen: (s, a, h) => (a.spellNames.length && !a.summon ? [whirlpoolCommand(s, a, h.foes)] : []) });
registerAction({ id: 'eski:zemin', rule: true, kind: 'control', note: 'kalıcı zemin büyüsü (Entangle, Web, Spike Growth…)', gen: (s, a, h) => (partyBranch(a) || (a.spellNames.length && !a.summon) ? [zoneSpell(s, a, h.foes)] : []) });
registerAction({ id: 'eski:nefes', rule: true, kind: 'damage', note: 'Dragonborn nefesi', gen: (s, a, h) => (partyBranch(a) ? [breathWeapon(s, a, h.foes)] : []) });
/**
 * MAHSER-YOL-A PR2b (YZ süresi): tabanlı bossun tek hedefli adayları: silahla en çok iki hedef (beklenen hasarı en yüksek, öldürebileceği
 * öne; yakın vuruş geçerliyse menzillisi denenmez) ve en iyi seviyeli büyü. Silah vuramıyorsa cantrip de.
 */
function tabanTek(s: BattleState, a: Combatant, foes: Combatant[]): Command[] {
  const silah: Array<{ cmd: Command; v: number }> = []; const buyu: Array<{ cmd: Command; v: number; cantrip: boolean }> = [];
  const n = Math.max(1, a.economy.attacksLeft || a.attacksPerAction);
  for (const t of foes) {
    const opts = partyOptions(a, t, s);
    const vur = opts.filter((o) => o.cmd.type === 'attack').sort((x, y) => Number(!!(x.cmd as { option: AttackOption }).option.ranged) - Number(!!(y.cmd as { option: AttackOption }).option.ranged) || y.score - x.score)
      .find((o) => tryCmd(s, a, o.cmd).ok);
    if (vur?.cmd.type === 'attack') {
      const v = expectedHit(vur.cmd.option.attackBonus, vur.cmd.option.damage, t.ac) + imzaEkOrt(vur.cmd.option.weaponId);
      silah.push({ cmd: vur.cmd, v: Math.min(v * n, t.hp) + (v * n >= t.hp ? v : 0) });
    }
    for (const o of opts) if (o.cmd.type === 'cast_spell') buyu.push({ cmd: o.cmd, v: Math.min(o.score, t.hp), cantrip: spells.find((x) => x.name === (o.cmd as { spellName: string }).spellName)?.level === 0 });
  }
  silah.sort((x, y) => y.v - x.v); buyu.sort((x, y) => y.v - x.v);
  const iyi = buyu.find((b) => (!b.cantrip || !silah.length) && tryCmd(s, a, b.cmd).ok);
  return [...silah.slice(0, TABAN_HEDEF).map((x) => x.cmd), ...(iyi ? [iyi.cmd] : [])];
}
const TABAN_HEDEF = 2;
/** Tabanın plansız Multiattack'ı: öncelik sırasında yapılabildiği ilk düşmana tek aday (tek canavar saldırısı Attack ve Multiattack'ın altında kalır). */
function tabanCoklu(s: BattleState, a: Combatant, foes: Combatant[]): Command[] {
  if (multiSpecOf(s, a)) return [];
  for (const t of foes) for (const c of monsterCommands(a, t.id, !!s.map)) if (c.type === 'multiattack' && tryCmd(s, a, c).ok) return [c];
  return [];
}
registerAction({
  id: 'eski:tek', kind: 'damage', note: 'tek hedefli silah/büyü (öncelikli 4 düşman × en iyi 3 seçenek)',
  gen: (s, a, h) => {
    if (!partyBranch(a) && !(a.monsterId && a.spellNames.length && !a.summon)) return [];
    const out: Command[] = [];
    if (a.tabanId) return tabanTek(s, a, h.foes);
    for (const t of h.foes.slice(0, 4)) {
      const opts = partyOptions(a, t, s).filter((o) => partyBranch(a) || o.cmd.type === 'cast_spell');
      out.push(...opts.slice(0, 3).map((o) => o.cmd));
    }
    return out;
  },
});
/**
 * Görev MORA-CUBBE-VE-DENGE 3a (yalnız YZ kararı): profilinde `yz.buyuOnceligi` olan bossun öncelikli kontrol büyüleri, savaşın ilk
 * `turEnCok` turunda her görülen düşmana (alanlı büyüde düşmanın altıgenine, dostlar alan dışı bırakılabiliyorsa bırakılarak) aday
 * olur; puanı kuru çalıştırmadan (`bossYzParts` `bossBuyu`). Geçersiz aday (menzil, hedef türü) değerlendirmede düşer.
 */
function bossSpellCands(state: BattleState, actor: Combatant, h: AiHelpers): Command[] {
  const p = actor.bossProfil?.yz?.buyuOnceligi;
  if (!p?.buyuler.length || !h.canAct || !moraDengeOn(state) || (p.turEnCok !== undefined && state.round > p.turEnCok)) return [];
  const out: Command[] = [];
  const can = castable(actor);
  for (const name of p.buyuler) {
    const sp = can.find((x) => x.name === name);
    // Görev YZ-DUVAR-ZAMAN (176+): duvarın yerini `yz176:duvar`, Time Stop'u `yz176:zaman` seçer.
    if (!sp || (boss176(state, actor) && (duvarBuyusu(state, sp) || sp.name === TIME_STOP))) continue;
    for (const f of h.foes) {
      if (!f.pos) continue;
      out.push(sp.area && sp.area.origin !== 'self'
        ? { type: 'cast_spell', actorId: actor.id, spellName: sp.name, targetHex: f.pos, ...spareAllies(state, actor, sp) }
        : { type: 'cast_spell', actorId: actor.id, spellName: sp.name, targetId: f.id });
    }
  }
  return out;
}
registerAction({
  id: 'yz176:duvar', kind: 'control', note: 'boss profilli kâğıt: partiyi bölen panelli duvar (176+)',
  gen: (s, a, h) => (boss176(s, a) && h.canAct ? duvarlar176(s, a, h).map((d) => d.cmd) : []),
});
registerAction({
  id: 'yz176:zaman', kind: 'support', note: "boss profilli kâğıt: Time Stop (176+; Power Word Kill'e uygun düşman yokken)",
  gen: (s, a, h) => (zamanAdayi176(s, a, h) > 0 ? [{ type: 'cast_spell', actorId: a.id, spellName: TIME_STOP }] : []),
});
registerAction({ id: 'boss:buyu', kind: 'control', note: 'boss profilinin öncelikli kontrol büyüleri (yz.buyuOnceligi; ilk turlarda her düşmana)', gen: (s, a, h) => bossSpellCands(s, a, h) });
registerAction({
  id: 'eski:kontrol', rule: true, kind: 'control', note: 'Hold Person, Blindness, Resilient Sphere, Banishment/Dominate/Polymorph, Wall, kontrol alanı',
  gen: (s, a, h) => (h.canAct ? [holdChoice(s, a), blindChoice(s, a), sphereGuard(s, a), banishChoice(s, a), wallChoice(s, a), controlArea(s, a)] : []),
});
registerAction({ id: 'eski:imzaIpucu', rule: true, kind: 'control', note: 'imza ipucu sezgiselleri (K54b/K54c `yz`, slot kapısıyla: kural önceliği)', gen: (s, a, h) => imzaActionCands(s, a, h, 'action', 'gated') });
registerAction({ id: 'eski:imzaIpucuKapisiz', kind: 'control', note: 'imza ipucu sezgiselleri (kapısız: yalnız puanıyla)', gen: (s, a, h) => imzaActionCands(s, a, h, 'action', 'only') });
registerAction({ id: 'eski:imza', kind: 'control', note: 'eylem harcayan imza alt sınıf özellikleri (ipucusuz)', gen: (s, a, h) => imzaActionCands(s, a, h, 'action', false) });
registerAction({ id: 'eski:yetenek', rule: true, kind: 'damage', note: 'SRD canavar yetenekleri', gen: (s, a) => (monsterBranch(a) ? [abilityCommand(s, a)] : []) });
registerAction({ id: 'eski:alanSaldiri', rule: true, kind: 'damage', note: 'canavar alanlı saldırısı / nefes', gen: (s, a) => (monsterBranch(a) ? [areaAttack(s, a)] : []) });
registerAction({
  id: 'taban:abjure', kind: 'control', note: 'canavar tabanlı Paladin: Abjure Foes (kontrol puanıyla; MAHSER-YOL-A PR2)',
  gen: (s, a, h) => (a.tabanId && h.canAct
    ? (a.features ?? []).filter((f) => f.effect.kind === 'abjure' && abjureYeni(s, a, h.foes, f)).map((f): Command => ({ type: 'use_feature', actorId: a.id, feature: f.key })) : []),
});
registerAction({ id: 'eski:coklu', rule: true, kind: 'damage', note: 'SRD Multiattack planı', gen: (s, a, h) => (monsterBranch(a) ? [multiPlanCommand(s, a, h.foes)] : []) });
registerAction({
  id: 'eski:saldiri', kind: 'damage', note: 'canavar saldırıları (öncelikli 3 düşman)',
  gen: (s, a, h) => (!monsterBranch(a) ? [] : a.tabanId && a.multiattack ? tabanCoklu(s, a, h.foes) : h.foes.slice(0, 3).flatMap((t) => monsterCommands(a, t.id, !!s.map))),
});

/** Rol türetmesi için büyü sayıları (iyileştirme, durum veren). */
function spellKinds(actor: Combatant): { heal: number; control: number } {
  const cs = castable(actor);
  return {
    heal: cs.filter((x) => x.mechanics.kind === 'heal').length,
    control: cs.filter((x) => !!x.mechanics.failEffect || (x.mechanics.conditions ?? []).length > 0 || !!x.mechanics.zone).length,
  };
}

const MAX_CANDIDATES = 24;
const LEGACY: Candidate['desc'] = { id: 'eski:zincir', kind: 'utility', note: 'Y1 öncesi kural zincirinin seçimi', gen: () => [] };

/**
 * Görev BOSS-ESYA-KANCA (113+): profilinde `yz.esyaOnceligi` olan bossun imza eşya düğmeleri aday kesiminden önce öne alınır
 * (en çok `bossYz113.aday`; eşya sırasıyla). Profilsiz ya da 112 ve altı: sıra aynen.
 */
function bossFirst(state: BattleState, actor: Combatant, cands0: Candidate[]): Candidate[] {
  // Görev YZ-DUVAR-ZAMAN (176+): duvar ve Time Stop adayları aday kesiminde düşmesin.
  const cands = boss176(state, actor) ? [...cands0].sort((a, b) => Number(b.desc.id.startsWith('yz176:')) - Number(a.desc.id.startsWith('yz176:'))) : cands0;
  const y = actor.bossProfil?.yz;
  if ((!y?.esyaOnceligi?.length && !y?.buyuOnceligi?.buyuler.length) || !bossEsya113On(state)) return cands;
  const B = (aiRoles as unknown as { bossYz113: { aday: number; buyuAday?: number } }).bossYz113;
  const items = cands.map((c, i) => ({ c, i, r: bossItemRank(actor, c.cmd) })).filter((x) => x.r >= 0).sort((a, b) => a.r - b.r || a.i - b.i).slice(0, B.aday);
  // Görev MORA-CUBBE-VE-DENGE 3a: öncelikli kontrol büyülerinin adayları da (büyü sırasıyla, en çok `buyuAday`).
  const spellsFirst = cands.map((c, i) => ({ c, i, r: bossSpellRank(state, actor, c.cmd) })).filter((x) => x.r >= 0).sort((a, b) => a.r - b.r || a.i - b.i).slice(0, B.buyuAday ?? 0);
  const front = [...items, ...spellsFirst].map((x) => x.c);
  if (!front.length) return cands;
  const pick = new Set(front);
  return [...front, ...cands.filter((c) => !pick.has(c))];
}

/**
 * Görev YZ-DUZELT (114+): yuva seviyesi seçimi. Yuvası belirtilmemiş, yukarı slot etkisi uygulanan (`mechanics.upcast.applied`)
 * seviyeli büyü adayına, kalan en yüksek `yz114.yuva.adayYuva` yuva seviyesiyle kopya adaylar eklenir (puan kuru çalıştırmadan:
 * yukarı slot etkisi + kalan yuvaya göre maliyet). 113 ve altı: aynen.
 */
function withUpcast(state: BattleState, actor: Combatant, cands: Candidate[]): Candidate[] {
  if (!yz114On(state)) return cands;
  const extra: Candidate[] = [];
  const seen = new Set(cands.map((c) => JSON.stringify(c.cmd)));
  for (const c of cands) {
    if (c.cmd.type !== 'cast_spell' || c.cmd.slotLevel !== undefined) continue;
    const sp = spells.find((s) => s.name === (c.cmd as { spellName: string }).spellName);
    if (!sp || sp.level < 1 || !(sp.mechanics.upcast as { applied?: boolean } | undefined)?.applied) continue;
    for (const l of upcastLevels(actor, sp.level)) {
      const cmd = { ...c.cmd, slotLevel: l } as Command;
      const k = JSON.stringify(cmd);
      if (!seen.has(k)) { seen.add(k); extra.push({ cmd, desc: c.desc }); }
    }
  }
  // Görev BOSS-ATOLYESI (124+): büyü seviyesi bağışıklığı olan hedefe yetecek en ucuz slot (yukarı slot etkisi olmasa da).
  for (const c of cands) {
    if (c.cmd.type !== 'cast_spell' || c.cmd.slotLevel !== undefined) continue;
    const sp = spells.find((s) => s.name === (c.cmd as { spellName: string }).spellName);
    const tid = (c.cmd as { targetId?: string }).targetId;
    const targets = tid ? [state.combatants[tid]].filter((x): x is Combatant => !!x) : Object.values(state.combatants).filter((x) => x.hp > 0 && x.side !== actor.side);
    const l = sp ? sufficientSlot(state, actor, sp.level, targets) : null;
    if (l === null) continue;
    const cmd = { ...c.cmd, slotLevel: l } as Command;
    const k = JSON.stringify(cmd);
    if (!seen.has(k)) { seen.add(k); extra.push({ cmd, desc: c.desc }); }
  }
  return [...cands, ...extra];
}

/** Adayların puanlı listesi (testler ve K58 açıklaması için de). */
/** Görev YZ-BAGISIKLIK (170+): boş saldırı ve geri dönüş adayları düşer (`tryCmd`); motorun başka nedenle reddettiği aday eskisi gibi değerlendirmede düşer. */
const adaylar170 = (state: BattleState, actor: Combatant, cands: Candidate[]): Candidate[] => (!yzBagisikOn(state) ? cands
  : cands.filter((c) => { const r = tryCmd(state, actor, c.cmd); return r.ok || r.error !== 'yz170'; }));
/**
 * `enIyi`: çağıran yalnız ilk sıradakini okur (Görev YZ-HIZ: kazanamayacak aday tam önizlenmez, listede bulunmaz); `yeter` verilirse yalnız onun
 * bu puana ulaşıp ulaşmadığını.
 */
export function scoredCandidates(state: BattleState, actor: Combatant, suzgecsiz = false, enIyi: boolean | { yeter: number } = false) {
  const legacy = bestNow(state, actor);
  const h = aiHelpers(state, actor);
  const temel = bossFirst(state, actor, adaylar170(state, actor, candidatesFor(state, actor, h))).slice(0, MAX_CANDIDATES);
  const olc = (list: Candidate[], bol?: EnIyi) => evaluateCandidates(state, actor, destekSiz(state, actor, list), h, roleOf(actor, spellKinds(actor)), legacy, difficultyOf(state, actor.side), enIyi && bol ? { ...bol, ...(enIyi === true ? {} : enIyi) } : undefined);
  const ekle = (list: Candidate[]) => { if (legacy && !list.some((c) => JSON.stringify(c.cmd) === JSON.stringify(legacy))) list.push({ cmd: legacy, desc: LEGACY }); return list; };
  if (!actor.tabanId || actor.summon) return { legacy, helpers: h, scored: olc(ekle(withUpcast(state, actor, temel)), {}) };
  // MAHSER-YOL-A PR3b (karar süresi): büyücü bossun yukarı yuva kopyaları yalnız taban puanı en iyi birkaç büyüye açılır.
  // Duvar varken bütün liste okunur (hasar veren aday var mı).
  const yalin = (c: Candidate) => c.cmd.type === 'cast_spell' && c.cmd.slotLevel === undefined;
  const duvarli = duvarVar(state);
  const ilk = olc(ekle([...temel]), duvarli ? undefined : { koru: { mi: yalin, adet: TABAN_YUKARI } });
  const iyi = ilk.filter((x) => x.cmd.type === 'cast_spell' && x.cmd.slotLevel === undefined && x.score > 0).slice(0, TABAN_YUKARI).map((x) => ({ cmd: x.cmd, desc: x.desc }));
  const ust = withUpcast(state, actor, iyi).slice(iyi.length);
  const hepsi = ust.length ? [...ilk, ...olc(ust, duvarli ? undefined : { taban: ilk[0]?.score })].sort((x, y) => y.score - x.score) : ilk;
  // Haritada duvar varken (dostunki de olabilir: Ice Devil'ın Wall of Ice'ı) hasar veren aday yoksa zayıflatma tekrarlanmaz: düşman duvarı kırılır, yoksa karar yer değiştirmeye kalır.
  return { legacy, helpers: h, scored: !suzgecsiz && h.canAct && duvarli && !hepsi.some((x) => (x.parts.hasar ?? 0) > 0) ? hepsi.filter((x) => x.desc.id === 'y1:duvar') : hepsi };
}
const duvarVar = (state: BattleState): boolean => (state.map?.zones ?? []).some((z) => z.spellId === 'wall-of-force' || z.hexes.some((x) => panelOf(state, panelId(z, x))));
/** Tabanlı bossta yukarı yuvası denenen büyü sayısı. */
const TABAN_YUKARI = 2;

/** K59: `yzYaklas` işaretli imza eylemi için yaklaşma (bkz. `decide`). */
function nearImzaMove(state: BattleState, actor: Combatant, canAct: boolean, now: Command | null): Command | null {
  // Tabanlı boss imza alanına girmek için yer aramaz: menzilli ve uçan taban zaten yaklaşır (karar süresi).
  if (actor.tabanId) return null;
  if (!canAct || state.yz?.eski || actor.civilian || !actor.pos || !state.map || actor.movementUsed >= speedHexes(actor, state)) return null;
  const keys = (actor.features ?? []).filter((f) => (IMZA_SPECS[f.key] as { yzYaklas?: boolean } | undefined)?.yzYaklas).map((f) => f.key);
  if (!keys.length) return null;
  const foes = foesOf(state, actor);
  if (foes.some((f) => f.pos && adjacentFt(gap(state, f, actor), state))) return null;
  const imzaBest = (s: BattleState, c: Combatant) => scoredCandidates(s, c).scored
    .filter((x) => x.cmd.type === 'use_feature' && keys.includes((x.cmd as { feature: string }).feature))[0]?.score ?? 0;
  const here = Math.max(now ? commandScore(state, actor, now) : 0, scoredCandidates(state, actor).scored[0]?.score ?? 0);
  if (imzaBest(state, actor) >= here) return null;
  let best: { sp: Spot; v: number } | null = null;
  const spots = reachable(state, actor).filter((sp) => sp.kind === 'move' && risk(state, actor, sp.to) < 20
    && !foes.some((f) => f.pos && adjacentFt(gapFromSpot(state, actor, sp.to, f), state)) && foes.some((f) => f.pos && withinFt(gapFromSpot(state, actor, sp.to, f), 30, state)))
    .sort((a, b) => a.cost - b.cost).slice(0, 12);
  for (const sp of spots) {
    const there = at(state, actor, sp.to);
    const v = imzaBest(there, there.combatants[actor.id] as Combatant) - sp.cost * NEAR_COST;
    if (v > here && (!best || v > best.v)) best = { sp, v };
  }
  return best ? guardMove(state, actor, firstMove(state, actor, [best.sp])) : null;
}
/** Yaklaşmada altıgen başına puan cezası. */
const NEAR_COST = 0.5;

/** K59: Usta'nın yer seçimi parametreleri (`data/yz-roller.json` `zorluk.usta`). */
const USTA = aiRoles.zorluk.usta as { yerAday: number; yerMaliyet: number; yerDegistir: number; yerDegistirTaraf: string[] };
/**
 * K59 (Usta): saldırı yeri adaylarını oradaki en iyi değerlendirici adayının puanına göre sıralar (eşitlikte ucuz olan);
 * yer maliyeti (yürüme + risk) `yerMaliyet` ile düşülür. Kuru çalıştırma; durum değişmez.
 */
function ustaSpotOrder(state: BattleState, actor: Combatant, spots: Array<Spot & { score?: number }>, u: typeof USTA): Spot[] {
  const ranked = spots.map((s, i) => {
    const there = at(state, actor, s.to);
    const mover = there.combatants[actor.id] as Combatant;
    const best = scoredCandidates(there, mover).scored[0];
    return { s, i, v: (best?.score ?? 0) - u.yerMaliyet * (s.score ?? s.cost) };
  });
  return ranked.sort((a, b) => b.v - a.v || a.i - b.i).map((r) => r.s);
}

/** Usta: komut uygulandıktan sonra aynı yaratığın en iyi sonraki komutunun puanı (ileri bakış yok). */
function followScore(state: BattleState, actor: Combatant, cmd: Command): number {
  const r = tryCmd(state, actor, cmd);
  if (!r.ok || r.state.status !== 'active') return 0;
  const next = r.state.combatants[actor.id];
  if (!next || next.hp <= 0 || currentActorId(r.state) !== actor.id) return 0;
  const { scored } = scoredCandidates(r.state, next);
  return scored[0]?.score ?? 0;
}

/**
 * Y1 G3: bonus/serbest eylem seçimi (imza bonus özellikleri, Zihin Gücü kipleri, Yetişen Yol Adımı, Cloud's Jaunt /
 * Blink Steps kaçışı, iyileştirme iksiri). Olumlu puanlı en iyi aday; yoksa eski kural (ilk geçerli imza bonus özelliği).
 */
export function bonusScored(state: BattleState, actor: Combatant) {
  const legacy = imzaAi(state, actor);
  if (actor.civilian) return { legacy, scored: [] };
  const h = aiHelpers(state, actor);
  const cmds = [...imzaActionCands(state, actor, h, 'bonus'), ...bonusPoolCands(state, actor, h)];
  if (!cmds.length) return { legacy, scored: [] };
  const desc: Candidate['desc'] = { id: 'g3:bonus', kind: 'support', note: 'bonus/serbest havuz', gen: () => [] };
  return { legacy, scored: evaluateCandidates(state, actor, cmds.map((cmd) => ({ cmd, desc })), h, roleOf(actor, spellKinds(actor)), legacy, difficultyOf(state, actor.side)) };
}
function bonusEvaluated(state: BattleState, actor: Combatant): Command | null {
  const { legacy, scored } = bonusScored(state, actor);
  const best = scored[0];
  return best && best.score > 0 ? best.cmd : legacy;
}

/** Y1 G2: şu an yapılacak eylem (değerlendirici). Eski zincirde `bestNow`. Olumlu puanlı aday yoksa null. */
/**
 * MAHSER-YOL-A PR2b (YZ süresi): tabanlı bossun Attack eylemi sürerken kalan saldırılar yeniden tartılmaz: son vurduğu düşmana, düşmüşse
 * ya da vurulamıyorsa sıradakine (öncelik sırası). Eylem zaten harcandığı için başka seçenek yok; ilk saldırıda tam değerlendirme.
 */
function devamSaldiri(state: BattleState, actor: Combatant): Command | null {
  if (!actor.tabanId || actor.summon || !actor.economy.action || actor.economy.attacksLeft <= 0) return null;
  const son = actor.economy.lastTargetId;
  const foes = byPriority(actor, foesOf(state, actor), state).sort((a, b) => Number(b.id === son) - Number(a.id === son));
  for (const t of foes) for (const o of partyOptions(actor, t, state)) if (o.cmd.type === 'attack' && worthIt(state, actor, o.cmd) && !poorOdds(state, actor, o.cmd)) return o.cmd;
  return null;
}

function evaluatedNow(state: BattleState, actor: Combatant): Command | null {
  if (state.yz?.eski) return bestNow(state, actor);
  const { legacy, scored } = scoredCandidates(state, actor, false, true);
  const diff = difficultyOf(state, actor.side);
  const pick = pickByDifficulty(state, actor, scored, diff, diff === 'usta' ? (cmd) => followScore(state, actor, cmd) : undefined);
  if (!pick) return legacy;
  return pick.score > 0 ? pick.cmd : null;
}

/** Y1 G2: tehlikeli altıgenden çıkış (risk ≥ 20): eylem yapılabilen daha güvenli yer önce, yoksa en güvenli yer. */
function leaveHazard(state: BattleState, actor: Combatant): Command | null {
  if (!state.map || !actor.pos || actor.civilian || actor.movementUsed >= speedHexes(actor, state)) return null;
  const here = risk(state, actor, actor.pos);
  if (here < 20) return null;
  const safer = reachable(state, actor).filter((sp) => sp.kind === 'move' && risk(state, actor, sp.to) < here / 2)
    .map((sp) => ({ ...sp, r: risk(state, actor, sp.to) }))
    .sort((a, b) => a.r - b.r || a.cost - b.cost).slice(0, 12);
  if (!safer.length) return null;
  const canAct = !actor.economy.action || actor.economy.attacksLeft > 0;
  const acting = canAct ? safer.filter((sp) => bestNow(at(state, actor, sp.to), { ...actor, pos: sp.to }) !== null) : [];
  return firstMove(state, actor, [...acting, ...safer]);
}
