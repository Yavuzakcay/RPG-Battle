/** Haritalı savaş: yerleştirme, savaşı başlatma ve yürüme. */
import { tuzakGiris } from './ornekTuzak';
import { var209 } from './etki209';
import { itilmez } from './itmeKoruma';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import { govde158On } from './govde158Surum';
import { kalan100On } from './kalan100Surum';
import { karar101On } from './karar101Surum';
import { sinif97On } from './sinif97Surum';
import { getMonster } from '../data';
import { formMonsterId } from './shapeMonsterCore';
import { plantChar, soyPlantWalker } from './altSoySurum';
import { afterStepEvents } from './turnHooks';
import { groundWardFn } from './groundWard';
import { toprakYolu } from './yoldas179Core';
import { solidBarrierAt } from './barriers';
import { sizeRank } from './forced';
import { genel96On } from './genel96Surum';
import { rollSkillCheck } from './checks';
import { omuzTepkisi } from './effectDice';
import { interposeCost } from './arcaneHand';
import { globalRule } from './ruleControl';
import { buyuKimlikle } from '../data';
import { fearBlocksStep, ruleVersion, srdConditions } from './ruleVersion';
import { phaseOf } from './phase';
import { objectAt, onObject, withObject } from './objectData';
import { bodyAt, covers, isMultiHex, isMultiHex53 } from './body';
import { leashBlocks, leashOf } from './leash';
import { getMap, haritaSecimi } from '../map/maps';
import { dikkatliCarpan, kenarAdimi, kenarDc, kenardaYurur, kenarDusmeP, kenarOlaylari, kenarVerisi, kenarYeri } from './darKenar';
import { enterCost, terrainOf, type TerrainType } from '../map/terrain';
import { isIncapacitated, speedZero } from '../rules/conditions';
import {
  AXIAL_DIRECTIONS, axialToOffset, directionTo, distance, findPath, type EnterCost, hexKey, isInside, neighbors, offsetToAxial, sameHex,
  type Offset,
} from '../rules/hex';
import { canControl, fail, finish, isIntangible, isTargetable, type CommandResult, type Failure } from './common';
import { vortexBlocks, zoneMoveCost, zoneStepEvents } from './zones';
import { monsterStepEvents } from './monsterSteps';
import { applyEvents, speedHexes } from './reduce';
import { havaOn } from './havaSurum';
import { havaKapali } from './hava';
import { dikRampada, kucukEsya } from './zemin226';
import { zemin226On } from './zemin226Surum';
import { burnEffect, enterHexEvents, isRiskyHex, mapEnterCost, ruleOf, stuckInBog, stormNow, zeminOf } from './maprules';
import { islandOf, jumpPath, jumpRisk, lavaLine, lavaOver, rollJump } from './jumprisk';
import { auraSlows, auraStepEvents, opportunityAttacks, withPos } from './features';
import { deepWaterBlocks, isLiquidTile, waterWalks } from './deepWater';
import { gemToprakBukme } from './gemImzaCore';
import { yuzmeOn } from './yuzmeSurum';
import { waterHexAt, swimTile } from './yuzme';
import type { Rng } from '../rules/dice';
import type { BattleEvent, BattleState, MapState, Combatant, CommandContext } from './types';
import { climbs, flySpeed, hovers, isAirborne, spellJumpFt } from './flight';
import { batmaz, buzdaYurur, karYurur, kolayZemin, yurtOf } from './biyom';
import { lavaGeldi } from './lav';
import { biyom224On } from './biyom224Surum';
import { lavaBagli, lavaGirer, lavKaro, lavVar, stuckInLava } from './lavCore';
import { riderStackFt, seatedRider } from './riderCore';
import { esnekKapat } from './boyutSurum';
import { binekMb3On, binekMb4On } from './binekSurum';
import { altitudeCapFt, altitudeOf, atCeiling, govdeBoyFt, ceilingFt, climbingAloft, wallHex } from './altitude';
import { k9On, dikeyOn, hasHexCeilings } from './vertical';
import { floorsAt, hasStandData, katlarOf, slabsAt, standHeights, standingOn, surTop } from './stand';
import { k73cOn } from './k73cSurum';
import { k73fOn } from './k73fSurum';
import { k62acikOn } from './k62acikSurum';
import { wardStepBlocked } from './possessionCore';
import { submerged } from './underwaterCore';
import { obstacleTopFt } from './cover';
import { climbOn, holdSurface, surfaceAt } from './climbing';
import { bandOf, cellsOn, fillsBand, GROUND_BAND, type Band } from './cells';
import { heightAt, heightDelta, heightMoveRule, bodyHeightStepFn, heightStepFn, layerActive, levelFeet } from './heights';
import { mechanicsAt } from './spellVersion';
import s2rules from '../../data/s2-kurallar.json';
import { usedThisTurn } from './classTraits';
import { turnKey } from './economy';
import { conveyorBlocks, conveyorFlow, conveyorSlideEvents, isUphillStep } from './conveyor';
import { diggable } from './burrow';
import { swarm95On } from './swarm95Surum';
import { isSwarm, swarmShareOk } from './swarmShare';
import { karar104On } from './karar104Surum';
import { ftToHex, hexToFt, adjacentFt, adjacentHexes, costHexes } from '../rules/hexScale';
import { ayak169, govde169On } from './govde169';
import { duvarKurali } from './donukHavaSurum';
import { nedenGerekmez } from './yzSuzgec';

/** Kullanıcıya gösterilen 1 tabanlı konum metni. */
export const hexLabel = (o: Offset): string => `sütun ${o.col + 1}, satır ${o.row + 1}`;

/** Savaştaki haritanın o anki altıgeni (ızgara dışı oyun alanı dışı sayılır). */
export function terrainAt(state: BattleState, o: Offset): TerrainType {
  const map = state.map;
  const ch = map?.tiles[o.row]?.[o.col];
  if (!map || ch === undefined || (!map.zones?.length && !map.objects?.length)) return zeminOf(state, ch ?? '#');
  // Görev YZ-HIZ: etkin zemin yalnız haritanın zemini, alanları, nesneleri, kural anahtarları ve sürümüne bağlı: harita başına bellek.
  let b = zeminBellek.get(map);
  if (!b || b.zones !== map.zones || b.nz !== map.zones?.length || b.objects !== map.objects || b.no !== map.objects?.length || b.surum !== state.kuralSurumu
    || b.toggles !== map.ruleToggles || b.params !== map.ruleParams) {
    b = { zones: map.zones, nz: map.zones?.length, objects: map.objects, no: map.objects?.length, surum: state.kuralSurumu, toggles: map.ruleToggles, params: map.ruleParams, hex: [] };
    zeminBellek.set(map, b);
  }
  const i = o.row * (map.tiles[0]?.length ?? 0) + o.col;
  const hit = b.hex[i];
  if (hit && hit.ch === ch) return hit.t;
  const t = terrainAtUncached(state, o);
  b.hex[i] = { ch, t };
  return t;
}
const zeminBellek = new WeakMap<MapState, Pick<MapState, 'zones' | 'objects'> & { nz?: number; no?: number; surum?: number; toggles: MapState['ruleToggles']; params: MapState['ruleParams'];
  hex: Array<{ ch: string; t: TerrainType } | undefined> }>();
function terrainAtUncached(state: BattleState, o: Offset): TerrainType {
  const t = zeminOf(state, state.map?.tiles[o.row]?.[o.col] ?? '#');
  // K17 G1: geçilmez büyü duvarı (Wall of Force, Wall of Stone) altıgeni engel yapar (hareket, siper, görüş/hat).
  const wall = state.map?.zones?.length ? solidWallAt(state, o) : null;
  if (wall) return { ...t, name: wall, movement: 'blocked', cover: 5, blocksSight: !transparentWallAt(state, o) };
  // Kuyruk K53 S4: herkese kapalı geçici engel (Çizili Duvar).
  const bar = state.map?.zones?.length ? solidBarrierAt(state, o) : null;
  if (bar) return { ...t, name: bar.name, movement: 'blocked', cover: 5, blocksSight: bar.blocksSight };
  // Kuyruk 19: alanın kapladığı merkez (Guardian of Faith): geçilmez, görüşü kesmez.
  const held = state.map?.zones?.find((z) => z.center && z.center.col === o.col && z.center.row === o.row && buyuKimlikle(z.spellId)?.mechanics.zone?.occupy);
  if (held) return { ...t, name: held.name, movement: 'blocked' };
  // Görev S2: altıgendeki nesne etkin zemini değiştirir (hareket, örtü, görüş).
  const obj = state.map?.objects?.length ? objectAt(state, o) : undefined;
  return obj ? withObject(t, obj) : t;
}

/** Kuyruk 19: görünmez duvar (Wall of Force) görüşü kesmez. */
function transparentWallAt(state: BattleState, h: Offset): boolean {
  return (state.map?.zones ?? []).some((z) => z.hexes.some((x) => x.col === h.col && x.row === h.row) && !!buyuKimlikle(z.spellId)?.mechanics.zone?.transparent
    && globalRule(state, 'spellsK19'));
}

/** K17 G1: geçilmez büyü duvarı bu altıgende mi (alan verisinde `solid`; 173+ alanın kendi kuralı: donuk hava duvar değil); varsa duvarın adı. */
export function solidWallAt(state: BattleState, h: Offset): string | null {
  for (const z of state.map?.zones ?? []) {
    if (z.surface || !z.hexes.some((x) => x.col === h.col && x.row === h.row)) continue;
    if (duvarKurali(state, z, buyuKimlikle(z.spellId)?.mechanics.zone)?.solid) return z.name;
  }
  return null;
}

export { speedHexes };

/** Altıgende duran başka bir savaşçı (ölüler yer kaplamaz). */
export function occupantAt(state: BattleState, at: Offset, exceptId?: string, band?: Band): Combatant | undefined {
  return Object.values(state.combatants).find(occupies(state, at, exceptId, band));
}

/** Altıgeni (hücre bandında) kaplayan savaşçı yüklemi (`occupantAt`, `occupantsAt`). */
function occupies(state: BattleState, at: Offset, exceptId?: string, band?: Band): (c: Combatant) => boolean {
  // Kuyruk K71c (sürüm 58+): hücre doluluğu: yalnız `band` düzeylerini (verilmezse yer, düzey 0) kaplayan yaratık.
  const probe = band ?? (cellsOn(state) ? GROUND_BAND : undefined);
  // Kuyruk MB1 (68+): bineğinin üstündeki binici hücre kaplamaz (bineğin hücreleri yığının hücreleri).
  return (c) => c.id !== exceptId && c.pos !== null && !c.summon?.noSpace && !(c.riding && seatedRider(state, c)) && covers(state, c, at) && isTargetable(c) && fillsBand(state, c, probe);
}

/** Görev SWARM95: altıgendeki bütün savaşçılar (sürü paylaşımında birden çok olabilir). */
export function occupantsAt(state: BattleState, at: Offset, exceptId?: string, band?: Band): Combatant[] {
  return Object.values(state.combatants).filter(occupies(state, at, exceptId, band));
}

/**
 * Görev KARAR104-KALAN A8 (104+, SRD 5.2.1 Swarm "can occupy another creature's space and vice versa"; yalnız gönüllü
 * hareketle sınırlı değil): ışınlanma, zorla hareket (itme/çekme) ve Game Master yerleştirmesi varışında da sürü paylaşımı
 * (`blockingOccupant`). 103 ve altı: `occupantAt` (sürünün altıgeni dolu).
 */
export function arrivalOccupant(state: BattleState, actor: Combatant, at: Offset, band?: Band): Combatant | undefined {
  return karar104On(state) ? blockingOccupant(state, actor, at, band) : occupantAt(state, at, actor.id, band);
}

/**
 * Görev SWARM95 (95+, SRD Swarm): `actor`ın `at` altıgeninde durmasını engelleyen savaşçı (yoksa undefined). Sürü herkesin
 * altıgeninde durur; sürü olmayan yalnız altıgendeki herkes sürüyse (`swarmShareOk`). 94 ve altı: `occupantAt` aynen.
 */
export function blockingOccupant(state: BattleState, actor: Combatant, at: Offset, band?: Band): Combatant | undefined {
  const first = occupantAt(state, at, actor.id, band);
  if (!first || !swarm95On(state)) return first;
  return swarmShareOk(state, actor, occupantsAt(state, at, actor.id, band)) ? undefined : first;
}

/**
 * GM'in yerleştirebileceği altıgen mi: harita içinde, engel, lav, derin su ve oyun alanı dışı değil.
 * (Doluluk ayrıca denetlenir.) Alev ve tuzak gibi tehlikeler GM'in kararıdır.
 */
export function placeProblem(state: BattleState, at: Offset, actor?: Pick<Combatant, 'swimFt'> & Partial<Pick<Combatant, 'monsterId' | 'tabanId' | 'shape'>>): string | null {
  if (!isInside(at, sizeOf(state))) return 'Harita dışı.';
  const t = terrainAt(state, at);
  if (t.outOfBounds || t.movement === 'blocked') return `${hexLabel(at)} engel (${t.name}).`;
  // Görev BIYOM-BINEK (224+): lavda yüzen/yürüyen canlı lava konabilir.
  if (t.movement === 'deadly' && !lavaGirer(state, actor)) return `${hexLabel(at)} uygun değil (${t.name}).`;
  // KQ6-8 (sürüm 82): yüzücü canavar su altıgenine konabilir.
  if (t.rule === 'deepWater' && !(actor?.swimFt && yuzmeOn(state))) return `${hexLabel(at)} su (${t.name}).`;
  return null;
}

/**
 * Kuyruk K69 (sürüm 53, çok altıgen açıkken): yaratığın gövdesi `at` çapasına sığıyor mu (her gövde altıgeni harita içinde,
 * engel/lav/derin su değil, başka yaratık yok). Sorun metni ya da null; tek altıgenli yaratık ve bayrak kapalıyken her zaman
 * null (çağıran kendi tek altıgen denetimini yapar). Çağırma, ışınlanma, atlama ve sürükleme varışı bu tek denetimden geçer.
 */
/** Kuyruk K73c: Forcecage sınırı kazarken de geçilmez (kafes/kutu altıgen kümesinin içi ile dışı arası). */
export function cageCrossed(state: BattleState, a: Offset, b: Offset): boolean {
  for (const z of state.map?.zones ?? []) {
    if (!z.cage) continue;
    if (z.hexes.some((h) => sameHex(h, a)) !== z.hexes.some((h) => sameHex(h, b))) return true;
  }
  return false;
}

export function bodyFitProblem(state: BattleState, c: Pick<Combatant, 'id' | 'name' | 'size'> & { altitudeFt?: number; swimFt?: number; esnek?: Combatant['size'] } & Partial<Pick<Combatant, 'monsterId' | 'tabanId' | 'shape'>>, at: Offset, ignore: readonly string[] = []): string | null {
  // Görev BOYUT-ALT-SINIF (193+): kalıcı büyümüş yaratığın yolu ve varışı kendi boyuyla.
  if (c.esnek !== undefined) c = { ...c, size: c.esnek, esnek: undefined };
  if (!isMultiHex53(state, c)) return null;
  // Kuyruk K73c (sürüm 64+): kat döşemesini aşan gövde yerleştirilemez: gövdenin bandını bir döşeme kesiyorsa ya da gövde bir
  // döşemede duruyorken ayak izinin bir altıgeninde o döşeme yoksa (yarısı boşlukta).
  if (k73cOn(state) && katlarOf(state).length) {
    const alt = c.altitudeFt ?? 0;
    const top = alt + govdeBoyFt(c);
    const onFloor = alt > 0 && floorsAt(state, at).includes(alt);
    for (const h of bodyAt(state, c, at)) {
      if (slabsAt(state, h).some((f) => f > alt && f < top)) return `${c.name}: gövde ${hexLabel(at)} çapasında kat döşemesini aşıyor (${hexLabel(h)}).`;
      if (onFloor && !floorsAt(state, h).includes(alt)) return `${c.name}: gövde ${hexLabel(at)} çapasında döşemenin kenarından taşıyor (${hexLabel(h)}).`;
    }
  }
  // Görev GOVDE-158: derin su yüzücü yaratığa açık (kurulum yerleştirmesiyle ve yürüyüşle aynı; KQ6-8). 157 ve altında herkese kapalı.
  const swimmer = govde158On(state) ? c : undefined;
  for (const h of bodyAt(state, c, at)) {
    const why = placeProblem(state, h, swimmer);
    if (why) return `${c.name}: gövde ${hexLabel(at)} çapasına sığmıyor (${why})`;
    // Kuyruk K71c (sürüm 58+): gövdenin bandı (havadaki büyük gövde yerdekinin üstüne sığar).
    const other = occupantAt(state, h, c.id, cellsOn(state) ? bandOf(c) : undefined);
    if (other && !ignore.includes(other.id)) return `${c.name}: gövde ${hexLabel(at)} çapasına sığmıyor (${hexLabel(h)} dolu: ${other.name}).`;
  }
  return null;
}

/** Görev A6: çok altıgenli yaratığın bütün gövdesi geçerli altıgenlerde olmalı. */
const govdeYeriSorunu = (state: BattleState, c: Combatant, at: Offset): string | null => {
  for (const h of bodyAt(state, c, at)) { const why = placeProblem(state, h, c); if (why) return why; }
  // Görev BIYOM-BINEK (224+): lavdan çıkamayan yaratık lavı olan haritada karaya konmaz (yerleştirme ve düdük).
  return lavaBagli(state, c) && lavVar(state) && !lavKaro(state, at) ? `${c.name} yalnız lava konur.` : null;
};
const govdeDoluSorunu = (state: BattleState, c: Combatant, at: Offset): string | null => {
  for (const h of bodyAt(state, c, at)) { const other = arrivalOccupant(state, c, h); if (other) return `${hexLabel(h)} dolu (${other.name}).`; }
  return null;
};
/** Yaratık bu çapaya konabilir mi (kurulum yerleştirmesinin denetimi; savaşın aşamasına bakmaz). Olmazsa nedeni. */
export const yerlesmeSorunu = (state: BattleState, c: Combatant, at: Offset): string | null => govdeYeriSorunu(state, c, at) ?? govdeDoluSorunu(state, c, at);

/**
 * Kurulumda yerleştirme. GM herkesi (karakterler dahil) haritanın herhangi bir geçerli altıgenine
 * koyar; oyuncu yalnızca kendi karakterini kendi başlangıç bölgesine. Varsayılan yerleşim
 * (`createMapBattle`) oyuncu bağlamıyla bölgelere yapılır, değişmedi.
 */
export function executePlace(state: BattleState, actorId: string, at: Offset, ctx: CommandContext): CommandResult {
  if (state.status !== 'setup' || !state.map) return fail('Yerleştirme yalnızca kurulum aşamasında yapılır.');
  const actor = state.combatants[actorId];
  if (!actor) return fail('Savaşçı bulunamadı.');
  if (!ctx.isGm && !canControl(actor, ctx)) return fail('Bu savaşçıyı yönetme yetkin yok.');
  const yer = govdeYeriSorunu(state, actor, at);
  if (yer) return fail(yer);
  if (!ctx.isGm) {
    const map = getMap(state.map.id, { mirrored: state.map.mirrored, variantId: state.map.variantId, ...haritaSecimi(state.map) });
    const zone = actor.side === 'party' ? map.startZones.players : map.startZones.enemies;
    // KQ6-8 (sürüm 82): yüzücü canavar bölgeye bitişik su altıgenine de konabilir.
    const swimNear = !!actor.swimFt && yuzmeOn(state) && waterHexAt(state, at) && zone.some((h) => adjacentFt(distance(h, at), state));
    if (!zone.some((h) => sameHex(h, at)) && !swimNear) return fail(`${hexLabel(at)} kendi başlangıç bölgende değil.`);
  }
  const dolu = govdeDoluSorunu(state, actor, at);
  if (dolu) return fail(dolu);
  const events: BattleEvent[] = [{ type: 'placed', actorId: actor.id, at }];
  return { ok: true, state: applyEvents(state, events), events };
}

export function executeStartBattle(state: BattleState, ctx: CommandContext): CommandResult {
  if (!ctx.isGm) return fail('Savaşı yalnızca GM başlatabilir.');
  if (state.status !== 'setup') return fail('Savaş zaten başladı.');
  // HATA-FAMILIAR: kaybolmuş çağrılar (eski kayıtlarda kalan artıklar) haritada olmadığı için yerleşmeyen sayılmaz.
  const missing = Object.values(state.combatants).filter((c) => c.pos === null && !c.summon?.gone);
  if (missing.length > 0) return fail(`Henüz yerleşmeyenler var: ${missing.map((c) => c.name).join(', ')}.`);
  const events: BattleEvent[] = [{ type: 'combat_started' }];
  return { ok: true, state: applyEvents(state, events), events };
}

const sizeOf = (state: BattleState) => ({ cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 });

/** Yürüme ve atlamanın ortak ön koşulları: harita, konum, hareket engeli, harita içi hedef. */
export function checkMover(state: BattleState, actor: Combatant, to: Offset): Offset | Failure {
  if (!state.map || !actor.pos) return fail('Bu savaşta harita yok.');
  if (actor.conditions.includes('Dazed') && (actor.economy.action || actor.economy.bonus)) {
    return fail('Dazed: bu tur eylem ya da bonus eylem yaptıktan sonra hareket edemez.');
  }
  if (speedZero(actor.conditions)) {
    return fail(`Hareket edemiyor: hızı 0 (${actor.conditions.filter((c) => ['Restrained', 'Grappled', 'Paralyzed', 'Petrified', 'Unconscious'].includes(c)).join(', ')}).`);
  }
  if (!isInside(to, sizeOf(state))) return fail('Harita dışına çıkılamaz.');
  if (stuckInBog(state, actor)) return fail('Batağa saplandı: çıkmak için Athletics (Çık) ya da bir müttefik çekmeli.');
  if (stuckInLava(state, actor)) return fail('Lava saplandı: çıkmak için Athletics (Çık) ya da bir müttefik çekmeli.');
  // Kuyruk K66a (sürüm 50): yarıktaki (eksi irtifa) uçmayan yaratık önce tırmanır (`vertical_move`).
  if ((actor.altitudeFt ?? 0) < 0 && !isAirborne(actor) && ruleVersion(state) >= 50
    // Kuyruk K73c (sürüm 64+): yer altındaki (kazan) ve derin sudaki batık yürür (kendi kurallarıyla).
    && !(k73cOn(state) && (!!actor.burrowed || (!!actor.pos && terrainAt(state, actor.pos).rule === 'deepWater')))) return fail('Yarıktasın: önce tırman.');
  return actor.pos;
}

/**
 * Bu savaşçı için bir altıgene girmenin maliyeti (yürüyüş ve yapay zekâ ortak kullanır).
 * SRD 5.2.1 s. 14 "Moving around Other Creatures": müttefikin altıgeninden normal geçilir;
 * Incapacitated düşmanın altıgeninden geçilir ama orası zorlu zemindir (2); diğer düşmanların
 * altıgeninden geçilmez. Dolu altıgende durulmaz (komut ayrıca denetler). Tiny ve iki boy
 * fark kuralları boyut modellenmediği için yok. Düşman Spirit Guardians yayılımında hız yarıya
 * iner: oradaki altıgenler iki kat maliyetli. Yakaladığını sürükleyenin her adımı da iki kat.
 */
export function moveCostFn(state: BattleState, actor: Combatant, dyn?: AltRef): EnterCost {
  // Görev V2-HARITA-MEKANIK: aynı durumun adım maliyetleri bir kez hesaplanır (menzil ve yol denemeleri aynı adımları yüzlerce
  // kez sorar; geniş haritada saniyeler). Durum ve savaşçı değişmez, sonuç aynı.
  if (dyn) return moveCostRaw(state, actor, dyn);
  let m = ADIM.get(state);
  if (!m) { m = new WeakMap(); ADIM.set(state, m); }
  const eski = m.get(actor);
  if (eski) return eski;
  let ham: ((h: Offset, prev: Offset) => number | null) | null = null;
  const sutun = sizeOf(state).cols + 2, bellek = new Map<number, number | null>();
  const fn: EnterCost = (h: Offset, prev: Offset): number | null => {
    const k = ((h.row + 1) * sutun + h.col + 1) * 9 + (h.col - prev.col + 1) * 3 + (h.row - prev.row + 1);
    if (Math.abs(h.col - prev.col) > 1 || Math.abs(h.row - prev.row) > 1) return (ham ??= moveCostRaw(state, actor))(h, prev);
    let v = bellek.get(k);
    if (v === undefined) { v = (ham ??= moveCostRaw(state, actor))(h, prev); bellek.set(k, v); }
    return v;
  };
  // Görev BIYOM-BINEK (224+; SRD "Speed": hız değişince harcanan yeni hızdan düşülür): lav hızıyla yola çıkan karaya yürüme hızı kadar girer.
  // Yalnız bu turun bütçesiyle aramada (`maxCost`); çok turluk mesafe tahminlerinde sınır yok.
  if (actor.lavHizi !== undefined) {
    const lav = speedHexes(actor, state) - actor.movementUsed, kara = speedHexes({ ...actor, lavHizi: undefined }, state) - actor.movementUsed;
    if (kara < lav) fn.sinir = (h, enCok) => (enCok > lav || lavKaro(state, h) ? Infinity : kara);
  }
  m.set(actor, fn);
  return fn;
}
const ADIM = new WeakMap<BattleState, WeakMap<Combatant, EnterCost>>();
const RISK = new WeakMap<BattleState, Map<string, boolean>>();
/** `isRiskyHex` durum başına bir kez (yol aramalarının ortak sorusu). */
function riskliHex(state: BattleState, h: Offset): boolean {
  let m = RISK.get(state);
  if (!m) { m = new Map(); RISK.set(state, m); }
  const k = hexKey(h);
  let v = m.get(k);
  if (v === undefined) { v = isRiskyHex(state, h); m.set(k, v); }
  return v;
}

function moveCostRaw(state: BattleState, actor: Combatant, dyn?: AltRef): (h: Offset, prev: Offset) => number | null {
  actor = esnekKapat(actor);
  // Kuyruk MB3 (69+, B11 ⚠): binicisi üstündeki binek yığın boyu (binek + binici) sığmayan altıgene giremez (tavan, döşeme).
  const fn0 = moveCostFlat(state, actor, dyn);
  if (!actor.rider || !binekMb3On(state) || !riderStackFt(state, actor)) return fn0;
  return (h, prev) => (stackFitProblem(state, actor, h, dyn ? dyn.ft : altitudeOf(actor)) ? null : fn0(h, prev));
}

/**
 * Kuyruk MB3 (69+, B11 ⚠ yorum): binicisi üstündeki binek `at` altıgeninde `alt` irtifasında yığınıyla (bineğin boyu + binicinin
 * boyu; MB1: binicinin tam boyu) sığıyor mu: altıgenin tavanı ve kat döşemeleri. Sığıyorsa ya da binici yoksa null.
 */
export function stackFitProblem(state: BattleState, mount: Combatant, at: Offset, alt: number = altitudeOf(mount)): string | null {
  if (!mount.rider || !binekMb3On(state)) return null;
  mount = esnekKapat(mount);
  const extra = riderStackFt(state, mount);
  if (!extra) return null;
  const top = alt + govdeBoyFt(mount) + extra;
  // Kuyruk MB4 (72+, çok altıgen): yığın gövdenin bütün altıgenlerinde sığmalı (MB3: yalnız çapa).
  for (const h of binekMb4On(state) && isMultiHex53(state, mount) ? bodyAt(state, mount, at) : [at]) {
    const ceil = ceilingFt(state, h);
    if (ceil !== null && top > ceil) return `Tavan alçak (${ceil} ft): ${mount.name} binicisiyle ${hexLabel(h)} altıgenine sığmaz.`;
    for (const f of slabsAt(state, h)) if (f > alt && f < top) return `Kat döşemesi alçak (${f} ft): ${mount.name} binicisiyle ${hexLabel(h)} altıgenine sığmaz.`;
  }
  return null;
}

function moveCostFlat(state: BattleState, actor: Combatant, dyn?: AltRef): (h: Offset, prev: Offset) => number | null {
  // Kuyruk K62-ACIK (sürüm 67+): Magic Circle / Hallow: seçilen tür alana isteyerek giremez (ters Magic Circle'dan çıkamaz).
  const fn = moveCostInner(state, actor, dyn);
  if (!k62acikOn(state) || !actor.creatureType || !(state.map?.zones ?? []).some((z) => z.ward)) return fn;
  return (h, prev) => (wardStepBlocked(state, actor, prev, h) ? null : fn(h, prev));
}

function moveCostInner(state: BattleState, actor: Combatant, dyn?: AltRef): (h: Offset, prev: Offset) => number | null {
  // Kuyruk K73c (sürüm 64+): yer altındaki (kazan) yalnız kazılabilir altıgenlerde, yaratıkların altından 1'er altıgen; batık
  // (derin suda eksi irtifa) yalnız derin su altıgenlerinde yürür.
  if (k73cOn(state) && actor.burrowed) return (h, prev) => (diggable(state, h, actor) && !cageCrossed(state, prev, h) ? 1 : null);
  const base0 = moveCostBase(state, actor, dyn);
  const base = k73cOn(state) && (actor.altitudeFt ?? 0) < 0 && !!actor.pos && terrainAt(state, actor.pos).rule === 'deepWater'
    ? (h: Offset, prev: Offset) => (terrainAt(state, h).rule === 'deepWater' ? base0(h, prev) : null) : base0;
  // Kuyruk 16 K16E (kural sürümü 2): korkan yaratık korku kaynağına isteyerek yaklaşamaz (SRD 5.2.1 Frightened).
  const fear = fearBlocksStep(state, actor);
  return fear ? (h, prev) => (fear(h, prev) ? null : base(h, prev)) : base;
}

/**
 * Kuyruk K71c (sürüm 58+): değişken irtifalı maliyet: işlev bir kez kurulur, irtifaya bağlı parçalar (engel tepesini aşma,
 * altıgen tavanı, düşman hücresi bandı) her çağrıda `ref.ft`'ten (birleşik uçuş araması; düzey başına yeniden kurulum yok).
 * Yalnız uçuş hızıyla uçan için (tırmanan ve süzülen değişmez).
 */
export interface AltRef { ft: number }

function moveCostBase(state: BattleState, actor: Combatant, dyn?: AltRef): (h: Offset, prev: Offset) => number | null {
  const single = hexCostFn(state, actor, dyn);
  if (!isMultiHex(state, actor)) return single;
  // Görev A6: çok altıgenli yaratıkta çapanın adımı gövdenin bütün altıgenlerinin adımıdır; maliyet en kötüsü
  // (zemin, engel, zorlu zemin, düşman). Gövdenin kendi altıgenleri boş sayılır.
  // Kuyruk K69 (sürüm 53): duvarda tırmanan büyük gövde: varışta gövdenin herhangi bir altıgeni duvar dibinde olmalı.
  const wallBody = climbingAloft(actor) && isMultiHex53(state, actor) && !atCeiling(state, actor);
  return (h: Offset, prev: Offset): number | null => {
    const to = bodyAt(state, actor, h), from = bodyAt(state, actor, prev);
    if (wallBody && !to.some((x) => wallHex(state, x))) return null;
    let worst = 0;
    for (let i = 0; i < to.length; i++) {
      const c = single(to[i] as Offset, from[i] as Offset);
      if (c === null) return null;
      worst = Math.max(worst, c);
    }
    return worst;
  };
}

function hexCostFn(state: BattleState, actor: Combatant, dyn?: AltRef): (h: Offset, prev: Offset) => number | null {
  // Kuyruk K68b (sürüm 52): duvarda/tavanda tırmanan (Spider Climb…) zemin bakımından uçan gibi (zorlu arazi, sıvı, lav
  // ve yer alanları yok); duvarda yalnız duvar altıgenlerine, tavanda her yere yürür. Tırmanıcı olmayana tek bayrak.
  const aloft = climbingAloft(actor);
  const onCeiling = aloft && atCeiling(state, actor);
  const bodyWall = aloft && isMultiHex53(state, actor);
  const flying = isAirborne(actor);
  // Görev ZEMIN-SRD (225+): ırkının yurdu (biçim değiştirmişken yok).
  const yurt = yurtOf(actor);
  // Kuyruk U1a (sürüm 61+): süzülen lav altıgenine girmez (zorlu zemin ve diğer yer etkileri uçan gibi).
  const hov = flying && hovers(actor);
  // Görev ZEMIN-SRD-2 (226+): fırtınada uçuşun iki kat maliyeti yok (şiddetli rüzgârın indirmesi yeter, `ruzgar225.ts`).
  const stormFly = flying && !aloft && !yurt?.ruzgar && !zemin226On(state) && stormNow(state);
  // Görev HAVA-H3-EK (125+): tavan altında fırtına uçuşu yavaşlatmaz.
  const havaUnder = (h: Offset) => stormFly && havaOn(state) && havaKapali(state, h);
  // Second-Story Work (Thief) ve Spider Climb (Görev K9c): tırmanma ek maliyeti yok.
  const climber = climbs(actor, state);
  const slowed = auraSlows(state, actor);
  // Yakaladığını sürükleyen yarı hızla gider (her adım iki kat).
  // Kuyruk 19: Grappler feat'i (Fast Wrestler): kendi boyunda ya da küçüğü sürüklemek ek maliyet istemez.
  const SZ = ['T', 'S', 'M', 'L', 'H', 'G'];
  const sizeRank = (x: string) => SZ.indexOf(x);
  const wrestler = !!actor.traits?.includes('grappler') && !!globalRule(state, 'featuresK19');
  // Kuyruk 19 (Bugbear Abduct): yakaladığını taşımak ek hareket istemez.
  // Görev KALAN100 (100+; SRD 5.2.1 s. 182 Grappled "Movable": "every foot of movement costs it 1 extra foot unless you are Tiny or
  // two or more sizes smaller than it"): Tiny ya da iki+ boy küçük yakalanan ek maliyet istemez.
  const k100 = kalan100On(state);
  // Görev METIN-DUZELT PR B (201+): sırtındaki yapışmış binici sürüklenmiş sayılmaz (Lake Horse).
  const sirtinda = metinDuzelt2On(state);
  const dragging = !actor.traits?.includes('abduct') && Object.values(state.combatants).some((c) => c.grapple?.by === actor.id && !itilmez(state, c) && !(sirtinda && c.riding === actor.id) && !(wrestler && sizeRank(c.size) <= sizeRank(actor.size))
    && !(k100 && (c.size === 'T' || sizeRank(c.size) <= sizeRank(actor.size) - 2)));
  const enemyAt = new Map<string, Combatant>();
  // Kuyruk K71c (sürüm 58+): yalnız yürüyenin düzeylerini (bandını) kaplayan düşman yolu keser; uçan düşmanın üstünden
  // (ya da altından) geçer (K6). Hızlı yol: havada kimse yokken bant hesabı yapılmaz (`fillsBand`). Değişken irtifada
  // (`dyn`) altıgendeki bütün düşmanlar tutulur, bant her çağrıda süzülür.
  const moverBand = cellsOn(state) ? bandOf(actor) : undefined;
  const enemiesAt = dyn ? new Map<string, Combatant[]>() : null;
  const swarm95 = swarm95On(state);
  for (const c of Object.values(state.combatants)) {
    // Dokunulamaz çağrının (ruh sürüsü, Flaming Sphere) içinden geçilir (Görev B2).
    if (c.pos === null || c.side === actor.side || !isTargetable(c) || isIntangible(c)) continue;
    // Görev SWARM95 (95+): sürüyle aynı altıgendeki sürü olmayan düşman yolu keser (sürünün içinden geçilir, onun değil).
    if (enemiesAt) { const k = hexKey(c.pos); enemiesAt.set(k, [...(enemiesAt.get(k) ?? []), c]); }
    else if (fillsBand(state, c, moverBand)) { const k = hexKey(c.pos); const was = enemyAt.get(k); if (!(swarm95 && was && !isSwarm(was))) enemyAt.set(k, c); }
  }
  const enemyFor = (k: string): Combatant | undefined => {
    if (!enemiesAt || !dyn) return enemyAt.get(k);
    const list = enemiesAt.get(k);
    if (!list) return undefined;
    const band = bandOf(actor, dyn.ft);
    if (swarm95) { const m = list.filter((c) => fillsBand(state, c, band)); return m.find((c) => !isSwarm(c)) ?? m[0]; }
    return list.find((c) => fillsBand(state, c, band));
  };
  // Görev B2: büyü alanları (zorlu arazi, Plant Growth, rüzgâr duvarı); zemin maliyetiyle birikmez, büyüğü geçer.
  const zoneCost = zoneMoveCost(state, actor);
  // Görev A2: engelden geçen (Incorporeal Movement, `phase` etkisi) duvar/engel ve yaratık altıgenlerinden geçer.
  // Kuyruk 19: Interposing Hand altıgeni düşmana zorlu arazi.
  const handsOut = Object.values(state.combatants).some((c) => c.effects?.some((e) => e.interpose));
  const phase = phaseOf(actor);
  const through = phase?.difficult ? 2 : 1;
  const g96 = genel96On(state);
  const allyAt = new Set<string>();
  if (phase?.difficult) for (const c of Object.values(state.combatants)) if (c.pos !== null && c.id !== actor.id && c.side === actor.side && isTargetable(c) && fillsBand(state, c, moverBand)) allyAt.add(hexKey(c.pos));
  // Görev A4: tasma: merkezden yarıçap dışına uzaklaşan adım yok.
  const leash = leashOf(state, actor);
  // Kuyruk 21 D2b: çalışan yürüyen merdivende yokuş yukarı kenar yol bulmada geçilmez (yapay zekâ uzun yolu seçer).
  const uphill = conveyorBlocks(state, actor, flying);
  // Kuyruk 20 A2: Prone yaratık yalnızca sürünür (SRD 5.2.1 Crawling: her ft için 1 ek ft); kural sürümü 2.
  const crawling = !flying && actor.conditions.includes('Prone') && srdConditions(state);
  const crawl101 = karar101On(state);
  // Kuyruk 24d: çok derin su (kıyıdan eşikten uzak) yalnızca yüzücü, suda yürüyen ve uçan için (Game Master mekaniği).
  const tooDeep = aloft ? () => false : deepWaterBlocks(state, actor);
  const walker = waterWalks(state, actor);
  // KQ6-8 (sürüm 82): yüzücü canavar için su altıgenleri (derin, sığ, nehir) zorlu zemin değil.
  const swimmer = !!actor.swimFt && yuzmeOn(state);
  const freeMove = !!actor.effects?.some((e) => e.freeMove || e.burrow);
  // Görev ASTROLOG-BURC (231+): Oğlak: zorlu arazi (batak ve derin kar dahil) yavaşlatmaz.
  const zorluYok = !!actor.effects?.some((e) => e.zorluYok);
  // Görev GEM-TAM Faz 1 (132+): Omega Toprak Bükme (yürüyerek): zorlu arazi yok, su/çukur/uçurum yok.
  const earthBend = !flying && !aloft && gemToprakBukme(state, actor);
  // Kuyruk K54b: Mevzi İşareti / Yol aç / Kuşbakışı Plan: korunan altıgende zor zemin yok.
  const ward = groundWardFn(state, actor);
  // Görev YOLDAS-SAVAS (179+): Omega yoldaşın çevresinde partiye zorlu arazi yok.
  const yol = toprakYolu(state, actor);
  // Kuyruk 19 (SRD Ice Walk): buz ve kar zemini zorlu arazi değil.
  const iceWalk = buzdaYurur(actor);
  // Görev BIYOM-BINEK (224+): kara alışık yaratığa şiddetli karda açık kar da zorlu değil.
  const karda = karYurur(actor);
  // Kuyruk AS1b (alt soy etkisi `plantWalker`, Orc Orman): bitkisel zeminin (çalılık, sazlık) zorlu arazisi yok sayılır.
  const plantWalk = soyPlantWalker(actor);
  // KANCA-122 B3 (Dalgıç): etkideki zemin harflerinde zorlu arazi ve batak yürüme maliyeti yok.
  const easyTiles = kolayZemin(actor);
  const kolayNesne = yurt?.nesneler?.length ? (h: Offset) => { const o = objectAt(state, h); return !!o && !!yurt.nesneler?.includes(o.kind); } : null;
  // Görev ZEMIN-SRD-2 (226+): kendinden küçük masa, varil, sandık zorlu değil; 20° ve üstü rampa zorlu.
  const z226 = zemin226On(state), dikler = z226 && !!state.map?.dikRampa?.length;
  // Kuyruk 26: yükseklik katmanı (yalnızca katmanlı haritada): çıkış maliyeti, 2+ seviye uçurum/duvar yürünmez.
  // Kuyruk K73c (sürüm 64+): çok altıgenli gövdede adım maliyeti en yüksek ayak altından (`bodyHeightStepFn`).
  const hstep = k73cOn(state) && isMultiHex53(state, actor) ? bodyHeightStepFn(state, flying || climber, actor) : heightStepFn(state, flying || climber);
  // Kuyruk 19: Control Water girdabındaki yaratık (Athletics ile kaçmadıysa) merkezden uzaklaşamaz.
  const vortex = vortexBlocks(state, actor);
  // Kuyruk S2 (sürüm 41): Gaseous Form yaratık altıgeninden geçer ve kapı aralığından süzülür; Levitate'li yaratık
  // yalnız bitişik duvara/engele tutunarak (tırmanır gibi, iki kat) yer değiştirir.
  const s2 = ruleVersion(state) >= 41;
  const gas = s2 && !!actor.effects?.some((e) => e.shareSpace);
  const squeeze = s2 && !!actor.effects?.some((e) => e.squeeze);
  const grip = s2 && !!actor.effects?.some((e) => e.levitate) && flySpeed(actor) <= 0;
  const size0 = sizeOf(state);
  const wallNear = (h: Offset) => neighbors(h, size0).some((n) => terrainAt(state, n).movement === 'blocked');
  const doorAt = (h: Offset) => (state.map?.objects ?? []).some((o) => (o.kind === 'door' || o.kind === 'gate') && o.state !== 'open' && onObject(o, h));
  const sphere = s2 ? sphereLimit(state, actor) : null;
  // Kuyruk K68b (sürüm 52): tavana değen Levitate'li her yerde tavana itinerek ilerler (SRD "against … a ceiling").
  const gripCeil = grip && atCeiling(state, actor);
  // Kuyruk K71a (sürüm 56+, K68 karar 10 geri alındı): uçuş hızıyla uçan, irtifası engelin tepesine eşit ya da yüksekse
  // duvar/ağaç/çit/sütun altıgeninin üstünden geçer (altıgende duramaz: `executeMove` geçilmez hedefi reddeder).
  // Tavanlı altıgende geçilmez engel tavana dek uzanır. Boy (K16) geçişte sayılmaz. Altıgen başına tavanlı haritada irtifası
  // o altıgenin tavanı − boyu aşan yaratık oraya giremez (çatının içinden geçilmez).
  const v56 = dikeyOn(state);
  const altFt = altitudeOf(actor);
  const flyOver = v56 && flying && !aloft && flySpeed(actor) > 0;
  const roofs = v56 && hasHexCeilings(state);
  const overFt = flyOver && altFt > 0 ? altFt : -1;
  const roofCheck = roofs && altFt > 0;
  const boy = govdeBoyFt(actor);
  // Kuyruk K71b (sürüm 57+, K68 karar 9 geri): duvardaki tırmanıcı irtifası engelin tepesine yetiyorsa engelin üstünden öte
  // yana geçer (tepede duramaz: `executeMove`); tırmanma hızı olmayan (Çeviklik tırmanıcısı) yalnız tırmanılabilir yüzeyde
  // (`climbing.ts` `surfaceAt`) ve tepesi irtifasına yeten yüzeye bitişik altıgende yürür, her adım yüzeyin çarpanı kadar.
  const v57 = aloft && climbOn(state);
  const dexAloft = v57 && !climber;
  const holdAt = new Map<string, number | null>();
  const holdCarpan = (h: Offset): number | null => {
    const k = hexKey(h);
    if (!holdAt.has(k)) holdAt.set(k, holdSurface(state, actor, h, altFt)?.carpan ?? null);
    return holdAt.get(k) ?? null;
  };
  const crossCarpan = (h: Offset, t: TerrainType): number | null => {
    if (t.movement !== 'blocked' || t.outOfBounds || t.flyersPass) return null;
    if (dexAloft) { const s = surfaceAt(state, h, t); return s && altFt >= s.topFt ? s.carpan : null; }
    return altFt >= obstacleTopFt(state, h, t) ? 1 : null;
  };
  // Kuyruk K71d (sürüm 59+, katmanlı harita): yüzde/duvarda tutunan, zemini farklı altıgene yürümez (göreli irtifası mutlak
  // yüksekliğini sıçratırdı); üste çıkış `climb`, iniş dikey hareketle.
  const layerLock = aloft && k9On(state);
  // Kuyruk K72 (sürüm 60+): duruş yüzeyindeki (sur tepesi, kat döşemesi) uçmayan yaratık yalnız aynı yükseklikteki yüzeye
  // yürür (normal maliyet; kenardan yürüyerek inilmez: `climb`, merdiven); zemin harfleri ve yer etkileri sayılmaz.
  const standOn = !flying && standingOn(state, actor);
  // Duvarda tutunan tırmanıcı, irtifası sur tepesine eşitken tepeye adım atar ve orada yürür (K5).
  const topStep = aloft && !standOn && hasStandData(state);
  // Görev BIYOM-BINEK (224+): lav canlısı lava girer (adım başına 1); lava bağlı olan (Köz Pirana) lavdan karaya çıkmaz.
  const lavGir = lavaGirer(state, actor), lavBag = lavGir && lavaBagli(state, actor);
  return (h: Offset, prev: Offset): number | null => {
    if (lavBag && lavKaro(state, prev) && !lavKaro(state, h)) return null;
    if (standOn) {
      if (!standHeights(state, h).includes(altFt) || leashBlocks(leash, h, prev)) return null;
      if (enemyFor(hexKey(h))) return null;
      return (slowed(h) ? 2 : 1) * (dragging ? 2 : 1) * (crawling ? 2 : 1);
    }
    if (topStep && surTop(state, h) === altFt) return enemyFor(hexKey(h)) ? null : 1;
    if (grip && !gripCeil && !wallNear(prev)) return null;
    if (layerLock && heightAt(state, h) !== heightAt(state, prev)) return null;
    // Kuyruk K69 (sürüm 53, çok altıgen): duvar denetimi gövdenin bütününde (`moveCostBase`).
    let climbStep = 1;
    let climbOver = false;
    if (v57 && !onCeiling && !bodyWall) {
      const cross = crossCarpan(h, terrainAt(state, h));
      if (cross !== null) { climbOver = true; climbStep = cross; }
      else if (dexAloft) { const k = holdCarpan(h); if (k === null) return null; climbStep = k; }
      else if (!wallHex(state, h)) return null;
    } else if (aloft && !onCeiling && !bodyWall && !wallHex(state, h)) return null;
    const sph = sphere ? sphere(h, prev) : 'ok';
    if (sph === 'block') return null;
    if (sph === 'jump') return 1;
    if (leashBlocks(leash, h, prev)) return null;
    if (vortex && vortex(h, prev)) return null;
    const lift = hstep ? hstep(h, prev) : 0;
    if (lift === null) return null;
    if (tooDeep(h)) return null;
    if (uphill(h, prev)) return null;
    const t0 = terrainAt(state, h);
    // Kuyruk K71c: değişken irtifada (`dyn`) irtifaya bağlı denetimler çağrı anındaki irtifayla.
    const aF = dyn ? dyn.ft : altFt;
    const oF = dyn ? (flyOver && aF > 0 ? aF : -1) : overFt;
    if (dyn ? roofs && aF > 0 : roofCheck) { const c = ceilingFt(state, h); if (c !== null && aF > Math.max(0, Math.floor((c - boy) / 5) * 5)) return null; }
    const overTop = oF > 0 && t0.movement === 'blocked' && !t0.outOfBounds && !t0.flyersPass && oF >= obstacleTopFt(state, h, t0);
    // Kuyruk 19: Water Walk: sıvı zemin normal zemin gibi.
    // Kuyruk 19: Freedom of Movement: zorlu arazi etkilemez.
    // GEM-TAM Faz 1 (132+): Toprak Bükme suya (sığ, derin, nehir) ve boşluğa (çukur; uçurum zaten kapalı) geçemez; batak çamur topraktır.
    if (earthBend && ((isLiquidTile(t0) && t0.rule !== 'bog') || t0.rule === 'pitFall')) return null;
    const free = freeMove || zorluYok || earthBend || (!!ward && ward(h)) || (!!yol && yol(h));
    const t1 = (walker && isLiquidTile(t0)) || ((free || (iceWalk && (t0.char === 'i' || t0.char === 'q')) || (plantWalk && plantChar(t0.char)) || (swimmer && swimTile(t0.char)) || (!!easyTiles && easyTiles.has(t0.char)) || (!!kolayNesne && kolayNesne(h)) || (z226 && kucukEsya(state, actor, h))) && t0.movement === 'difficult') ? { ...t0, movement: 'normal' as const, ...(walker && isLiquidTile(t0) ? { rule: undefined } : {}) } : t0;
    const t = dikler && !free && t1.movement === 'normal' && dikRampada(state, h) ? { ...t1, movement: 'difficult' as const } : t1;
    const wall = (!!phase && t.movement === 'blocked' && !t.outOfBounds && !t.flyersPass && enterCost(t, flying) === null) || (squeeze && doorAt(h));
    const terrain = wall ? through : overTop || climbOver ? 1 : lavGir && t.movement === 'deadly' ? 1 : hov && t.movement === 'deadly' ? null : enterCost(t, flying);
    const base0 = terrain === null || flying || wall || (walker && isLiquidTile(t0)) ? terrain : mapEnterCost(state, prev, h, terrain, climber || !!hstep, zorluYok || (!!easyTiles && easyTiles.has(t0.char)), zorluYok || karda);
    const base = base0 === null ? null : base0 + lift;
    const enemy = enemyFor(hexKey(h));
    const zc0 = handsOut ? (((z) => (z === null ? null : Math.max(z, interposeCost(state, actor, h))))(zoneCost(h))) : zoneCost(h);
    const zc = free && zc0 !== null ? 1 : zc0;
    const ground0 = base === null || zc === null ? null : Math.max(base, zc);
    const ground = ground0 !== null && allyAt.has(hexKey(h)) ? Math.max(through, ground0) : ground0;
    // Kuyruk 19 (Halfling Nimbleness): en az bir boy büyük yaratığın altıgeninden geçer (zorlu arazi gibi).
    const nimble = !!enemy && ((!!actor.traits?.includes('halfling-nimbleness') && sizeRank(enemy.size) > sizeRank(actor.size))
      // Kuyruk 19 (Swarm, Air/Water/Fire Form): yaratık altıgenlerinden geçer; sürünün altıgeninden de herkes geçer.
      || !!actor.effects?.some((e) => e.passCreatures) || !!enemy.effects?.some((e) => e.passCreatures && e.noHeal) || gas);
    // GENEL96 E23/E24 (sürüm 96+; SRD 5.2.1 s. 14 Moving around Other Creatures): Tiny düşmanın altıgeninden geçilir ve
    // zorlu arazi değildir; iki boy büyük ya da küçük düşmanın altıgeninden zorlu arazi olarak geçilir. 95 ve altı: geçilmez.
    const tinyPass = g96 && !!enemy && enemy.size === 'T';
    const sizePass = g96 && !!enemy && Math.abs(sizeRank(enemy.size) - sizeRank(actor.size)) >= 2;
    const cost = ground === null || !enemy ? ground : phase || nimble ? Math.max(through, ground) : tinyPass ? ground
      : isIncapacitated(enemy.conditions) || sizePass ? Math.max(2, ground) : null;
    // Kuyruk 19 (stormRules): fırtınada uçmak iki kat hareket (225 ve altı).
    // KARAR101 (sürüm 101+; SRD 5.2.1 s. 179 Crawling "each foot of movement costs 1 extra foot (2 extra feet in Difficult
    // Terrain)"; parantezdeki 2 ek ft zorlu arazinin kendi ekini içerir): sürünme zemine 1 ekler (normal 1 → 2, zorlu 2 → 3);
    // 100 ve altı ×2 (zorluda 4).
    const crawlAdd = crawling && crawl101;
    const slow = (slowed(h) ? 2 : 1) * (dragging ? 2 : 1) * (crawling && !crawlAdd ? 2 : 1) * (stormFly && !havaUnder(h) ? 2 : 1);
    const c101 = cost !== null && crawlAdd ? cost + 1 : cost;
    return c101 === null ? null : c101 * slow * (grip ? 2 : 1) * climbStep;
  };
}

/**
 * Kuyruk S2 (sürüm 41, Flaming Sphere `sphereTerrain`): küre 5 ft'ten yüksek basamağa çıkamaz ve 10 ft'ten geniş çukuru
 * (ölümcül/uçurum zemini, düz çizgide art arda altıgen) aşamaz; daha dar çukurun üstünden atlar ('jump'). Küre değilse null.
 */
function sphereLimit(state: BattleState, actor: Combatant): ((h: Offset, prev: Offset) => 'ok' | 'jump' | 'block') | null {
  const sp = actor.summon ? buyuKimlikle(actor.summon?.spellId) : undefined;
  if (!sp || !mechanicsAt(state, sp).sphereTerrain) return null;
  const lim = s2rules.flamingSphere;
  const size = sizeOf(state);
  const pit = (h: Offset) => isInside(h, size) && (terrainAt(state, h).movement === 'deadly' || !!terrainAt(state, h).flyersPass);
  const lvl = levelFeet(state);
  return (h, prev) => {
    if ((heightAt(state, h) - heightAt(state, prev)) * lvl > lim.maxClimbFt) return 'block';
    if (!pit(h)) return 'ok';
    const a = offsetToAxial(prev); const b = offsetToAxial(h);
    const d = { q: b.q - a.q, r: b.r - a.r };
    let run = 1;
    for (let k = 1, x = prev; k < 6 && pit(x); k++) { run++; const ax = offsetToAxial(x); x = axialToOffset({ q: ax.q - d.q, r: ax.r - d.r }); }
    for (let k = 1, x = axialToOffset({ q: b.q + d.q, r: b.r + d.r }); k < 6 && pit(x); k++) { run++; const ax = offsetToAxial(x); x = axialToOffset({ q: ax.q + d.q, r: ax.r + d.r }); }
    return hexToFt(run, state) <= lim.maxGapFt ? 'jump' : 'block';
  };
}

/**
 * Yürüyüşün yolu: önce tehlikeli altıgenlerden (alev, batak, buz, bilinen tuzak) ve dar kenardan geçmeyen yol, yoksa en düşük
 * kenar DC'li, yoksa en ucuzu. Dar kenar yalnız 145+ v2 haritada (`darKenar.ts`); öbür haritada eski iki aşama.
 */
export function walkPath(state: BattleState, actor: Combatant, to: Offset, cost: EnterCost, remaining: number): ReturnType<typeof findPath> {
  const size = sizeOf(state);
  const from = actor.pos as Offset;
  // MESAFE-GOVDE-3 (169+ ince ızgara): tehlikeden kaçınma gövdenin bütün altıgenlerinden (kalkış ve varış gövdesi hariç).
  const g169 = govde169On(state);
  const muaf = new Set(g169 ? [...ayak169(state, actor), ...ayak169(state, { ...actor, pos: to })].map(hexKey) : []);
  // Görev BIYOM-BINEK (224+): batağa alışık yaratık bataktan kaçınmaz.
  const alisik = batmaz(actor), riskliMi = (h: Offset) => (alisik ? isRiskyHex(state, h, actor) : riskliHex(state, h));
  const risky = (h: Offset) => (g169 ? !sameHex(h, to) && ayak169(state, { ...actor, pos: h }).some((b) => !muaf.has(hexKey(b)) && riskliMi(b))
    : !sameHex(h, to) && riskliMi(h));
  const safe: EnterCost = Object.assign((h: Offset, prev: Offset) => (risky(h) ? null : cost(h, prev)), cost.sinir ? { sinir: cost.sinir } : {});
  if (kenarVerisi(state) && kenardaYurur(actor)) {
    const dc = new Map<string, number>();
    const dcAt = (h: Offset): number => { const k = hexKey(h); let v = dc.get(k); if (v === undefined) { v = kenarYeri(state, actor, h)?.dc ?? 0; dc.set(k, v); } return v; };
    const enAz = dcAt(to);
    for (const sinir of [...new Set([0, 1, 2, 3].map((i) => kenarDc(state, [100, 75, 50, 25][i] as number) ?? 0))].sort((a, b) => a - b)) {
      if (sinir < enAz) continue;
      const p = findPath(from, to, size, (h, prev) => (dcAt(h) > sinir ? null : safe(h, prev)), remaining);
      if (p) return p;
    }
  }
  return findPath(from, to, size, safe, remaining) ?? findPath(from, to, size, cost, remaining);
}

/** Dar kenar önizlemesi: bu yürüyüş zar istiyor mu (DC, zemin payı, düşme olasılığı) ve dikkatli yürünebiliyor mu. */
export function kenarOnizleme(state: BattleState, actorId: string, to: Offset): { at: Offset; dc: number; pay: number; ft: number; p: number; dikkatliP?: number } | null {
  const c = state.combatants[actorId];
  if (!c?.pos || !kenarVerisi(state)) return null;
  const cost = moveCostFn(state, c), kalan = speedHexes(c, state) - c.movementUsed;
  const yol = walkPath(state, c, to, cost, kalan);
  const k = yol && kenarAdimi(state, c, yol.path);
  if (!k) return null;
  const carpan = dikkatliCarpan(state);
  return { at: k.at, dc: k.dc, pay: k.pay, ft: k.ft, p: kenarDusmeP(c, k.dc), ...(carpan !== null && yol.cost * carpan <= kalan ? { dikkatliP: kenarDusmeP(c, k.dc, true) } : {}) };
}

export function executeMove(state: BattleState, actor: Combatant, to: Offset, rng: Rng, dikkatli = false): CommandResult {
  const from = checkMover(state, actor, to);
  if ('ok' in from) return from;
  const size = sizeOf(state);
  if (sameHex(from, to)) return fail('Zaten bu altıgende.');
  const flying = isAirborne(actor);
  // Kuyruk U1a (sürüm 61+): süzülen lava gönüllü giremez (yürüyen gibi).
  // Görev BIYOM-BINEK (224+): lavda yüzen/yürüyen canlı lava kendi isteğiyle girer.
  const lavaSafe = (flying && !hovers(actor)) || lavaGirer(state, actor);
  // Görev A6: çok altıgenli yaratıkta gövdenin bütün altıgenleri (tek altıgenlide yalnızca hedef).
  for (const h of bodyAt(state, actor, to)) {
    if (!isInside(h, size)) return fail('Harita dışına çıkılamaz.');
    const target = terrainAt(state, h);
    // Kuyruk K72 (sürüm 60+): irtifasındaki duruş yüzeyine (sur tepesi, kat) varılır; zemin harfi sayılmaz.
    const onTop = altitudeOf(actor) > 0 && standHeights(state, h).includes(altitudeOf(actor));
    if (target.movement === 'deadly' && !lavaSafe && !onTop) return fail(`${hexLabel(h)} lav: gönüllü olarak girilemez.`);
    // Kuyruk S2 (sürüm 41, Gaseous Form): kapı aralığında ve başka yaratığın altıgeninde durabilir.
    const s2gas = ruleVersion(state) >= 41 && actor.effects?.some((e) => e.shareSpace);
    const doorGap = ruleVersion(state) >= 41 && actor.effects?.some((e) => e.squeeze) && (state.map?.objects ?? []).some((o) => (o.kind === 'door' || o.kind === 'gate') && o.state !== 'open' && onObject(o, h));
    if (target.movement === 'blocked' && !doorGap && !onTop) return fail(`${hexLabel(h)} geçilmez (${target.name}).`);
    // Görev SWARM95 (95+): SRD Swarm altıgen paylaşımı (sürü herkesin altıgeninde, herkes sürünün altıgeninde durur).
    const other = blockingOccupant(state, actor, h, cellsOn(state) ? bandOf(actor) : undefined);
    if (other && !s2gas) return fail(`${hexLabel(h)} dolu (${other.name}).`);
  }

  const cost0 = moveCostFn(state, actor);
  // Dar kenar (145+): dikkatli hareket: her altıgen iki kat, kenar kontrolü avantajlı.
  const carpan = dikkatli ? dikkatliCarpan(state) : 1;
  if (carpan === null) return fail('Dikkatli hareket yalnız dar kenarı olan haritada.');
  const cost: EnterCost = carpan === 1 ? cost0 : (h, prev) => { const c = cost0(h, prev); return c === null ? null : c * carpan; };
  const remaining = speedHexes(actor, state) - actor.movementUsed;
  // Önce tehlikeli altıgenlerden (alev, batak, buz, bilinen tuzak, dar kenar) geçmeyen yol; yoksa en ucuzu.
  const path = walkPath(state, actor, to, cost, remaining);
  if (!path) {
    // Kuyruk 21 D2b: bitişik yokuş yukarı yürüyen merdiven basamağına adım: adım atılır, bir altıgen geri kayılır.
    if (!flying && distance(from, to) === adjacentHexes(state) && isUphillStep(state, from, to)) {
      const step = enterCost(terrainAt(state, to), false) ?? 1;
      if (step > remaining) return fail(`Hareket yetmiyor: ${step} altıgen gerekli, ${Math.max(0, remaining)} kaldı.`);
      const moved: BattleEvent = { type: 'moved', actorId: actor.id, path: [to], cost: step };
      return finish(state, [moved, ...conveyorSlideEvents(applyEvents(state, [moved]), actor.id, to, from)]);
    }
    if (nedenGerekmez()) return fail('Hareket yetmiyor.');
    const any = findPath(from, to, size, cost);
    // Kuyruk MB4 (72+, çok altıgen): binicili bineğin gövdesi geçide sığmıyorsa (tek altıgenlik yol varken) açık neden.
    if (!any && actor.rider && binekMb4On(state) && isMultiHex53(state, actor) && findPath(from, to, size, moveCostFn(state, { ...actor, size: 'M' }))) {
      return fail(`Dar geçit: ${actor.name} gövdesiyle ${hexLabel(to)} yoluna sığmıyor.`);
    }
    if (!any) return fail(lavaBagli(state, actor) && !lavKaro(state, to) ? `${actor.name} lavdan çıkamaz.` : `${hexLabel(to)} için yol yok.`);
    if (any.cost <= remaining && cost.sinir) return fail('Hareket yetmiyor: karada yürüme hızı geçerli.');
    return fail(`Hareket yetmiyor: ${any.cost} altıgen gerekli, ${Math.max(0, remaining)} kaldı.`);
  }
  // Adım adım yürü. Her adımdan önce erişiminden çıkılan düşmanlar fırsat saldırısı yapar
  // (düşen yürüyüşü bitirir); girilen altıgenin harita kuralları (alev, buz, batak, tuzak)
  // yürüyüşü kesebilir; yayılıma (Spirit Guardians) giriş save ister. Yalnızca o ana kadarki
  // yol ve maliyeti yazılır.
  const effects: BattleEvent[] = [];
  let walked = 0;
  let spent = 0;
  let prev = from;
  let current = state;
  const down = () => ((current.combatants[actor.id] as Combatant).hp <= 0);
  // Dar kenar (145+): yürüyüş başına tek zar, yoldaki en yüksek DC'li yerde.
  const kenar = kenarAdimi(state, actor, path.path);
  // Hazırla (Ready, sürüm 90): yürüyüş sırasında hazırlanan hareketle yola giren yaratık: önceden bulunan yol artık dolu
  // altıgenden geçemez (düşman) ya da orada bitemez (dost); yürüyüş bir önceki altıgende durur.
  let readyMoved = false;
  for (const [i, step] of path.path.entries()) {
    if (readyMoved) {
      const occ = occupantAt(current, step, actor.id);
      if (occ && (occ.side !== actor.side || i === path.path.length - 1)) break;
    }
    const opportunity = opportunityAttacks(current, actor.id, { from: prev, to: step }, rng);
    effects.push(...opportunity);
    current = applyEvents(current, opportunity);
    if (down()) break;
    // Kuyruk P9 (sürüm 38): fırsat saldırısı hızı 0'a düşürdüyse (ek paket `hizSifir`, yakalama) yürüyüş durur.
    if (opportunity.length && ruleVersion(current) >= 38 && speedHexes(current.combatants[actor.id] as Combatant, state) === 0) break;
    spent += cost(step, prev) ?? 0;
    walked += 1;
    current = withPos(current, actor.id, step);
    const me = current.combatants[actor.id] as Combatant;
    // Kuyruk K73c (sürüm 64+): yer altındaki (kazan) yer üstü zemin, aura, alan ve canavar adımı etkilerinden geçmez.
    if (me.burrowed && k73cOn(current)) { prev = step; continue; }
    if (kenar?.i === i) {
      const k = kenarOlaylari(current, actor.id, kenar, path.path, rng, dikkatli);
      effects.push(...k.events);
      current = applyEvents(current, k.events);
      if (k.dustu) break;
    }
    const entered = bodyEnterEvents(current, current.combatants[actor.id] as Combatant, prev, step, rng);
    effects.push(...entered.events);
    current = applyEvents(current, entered.events);
    const aura = down() ? [] : auraStepEvents(current, actor.id, prev, step, rng);
    effects.push(...aura);
    current = applyEvents(current, aura);
    // Görev B2: büyü alanları (girince, içinde yürüdükçe, yürüyen alan yaklaşınca).
    const zoned = down() ? [] : zoneStepEvents(current, actor.id, prev, step, rng);
    effects.push(...zoned);
    current = applyEvents(current, zoned);
    // Kuyruk 19 (srdK19): Fire Form (girdiği yaratık altıgenine turda bir 1d10 ateş), Water Susceptibility (suda her 5 ft 1d6 soğuk).
    const formed = down() ? [] : monsterStepEvents(current, actor.id, step, rng);
    effects.push(...formed);
    current = applyEvents(current, formed);
    // Kuyruk P10 (sürüm 39): adım sonrası kancaları (ek paket `dusmanYaklasti`); hızı 0 olursa yürüyüş durur.
    const stepped = down() || ruleVersion(current) < 39 ? [] : afterStepEvents(current, actor.id, prev, rng);
    if (stepped.some((e) => e.type === 'moved' && e.reaction)) readyMoved = true;
    effects.push(...stepped);
    current = applyEvents(current, stepped);
    prev = step;
    if (entered.stop || down()) break;
    if (stepped.length && speedHexes(current.combatants[actor.id] as Combatant, state) === 0) break;
  }
  // Görev A2: geçen yaratığın yürüyüşü yarıda kesilirse (fırsat saldırısı, tuzak) engel ya da dolu altıgende kalmaz:
  // geçtiği son boş ve geçilebilir altıgene (ya da başladığı yere) döner.
  // Kuyruk K71b (sürüm 57+): engelin üstünden geçen uçan ya da tırmanan da (K71a'da açık kalan durum).
  if ((phaseOf(actor) || (climbOn(state) && isAirborne(actor))) && walked > 0 && walked < path.path.length) {
    const okEnd = (h: Offset) => (terrainAt(state, h).movement !== 'blocked' || standHeights(state, h).includes(altitudeOf(actor))) && !occupantAt(current, h, actor.id);
    while (walked > 0 && !okEnd(path.path[walked - 1] as Offset)) walked--;
    spent = path.path.slice(0, walked).reduce((n, h, i) => n + (cost(h, i ? path.path[i - 1] as Offset : from) ?? 0), 0);
  }
  const moved: BattleEvent[] = walked > 0 ? [{ type: 'moved', actorId: actor.id, path: path.path.slice(0, walked), cost: spent }] : [];
  // Kuyruk K72 (sürüm 60+): duvarda tutunan sur tepesinde durunca tırmanma işareti kalkar (yerde sayılır).
  const endAt = walked > 0 ? path.path[walked - 1] as Offset : null;
  const stood: BattleEvent[] = endAt && actor.climbing && altitudeOf(actor) > 0 && standHeights(state, endAt).includes(altitudeOf(actor))
    ? [{ type: 'altitude_changed', targetId: actor.id, altitudeFt: altitudeOf(actor), label: 'sur tepesinde', stand: true }] : [];
  return finish(state, [...moved, ...effects, ...stood]);
}

/**
 * Kuyruk 43: girilen altıgenin harita kuralları. Çok altıgenli gövdede (bayrak açık) çapanın yanında gövdenin bu adımda
 * yeni girdiği altıgenler de sayılır; aynı zemin harfi bir adımda bir kez (lav iki altıgenden iki kez yakmaz).
 */
export function bodyEnterEvents(state: BattleState, me: Combatant, prev: Offset | null, step: Offset, rng: Rng): { events: BattleEvent[]; stop: boolean } {
  return tuzakla(state, me, prev, step, bodyEnterTiles(state, me, prev, step, rng), rng);
}

/** Görev SRD-KALAN: zemin olaylarından sonra Game Master'ın koyduğu örnek tuzaklar. */
function tuzakla(state: BattleState, me: Combatant, prev: Offset | null, step: Offset, r: { events: BattleEvent[]; stop: boolean }, rng: Rng): { events: BattleEvent[]; stop: boolean } {
  if (!state.map?.traps?.length || r.stop) return r;
  const s = applyEvents(state, r.events), t = tuzakGiris(s, s.combatants[me.id] as Combatant, prev, step, rng);
  return { events: [...r.events, ...t.events], stop: t.stop };
}

function bodyEnterTiles(state: BattleState, me: Combatant, prev: Offset | null, step: Offset, rng: Rng): { events: BattleEvent[]; stop: boolean } {
  const first = enterHexEvents(state, me, step, rng);
  if (!isMultiHex(state, me)) return first;
  const before = prev ? bodyAt(state, me, prev) : [];
  const fresh = bodyAt(state, me, step).filter((h) => !sameHex(h, step) && !before.some((b) => sameHex(b, h)));
  const letter = (h: Offset) => state.map?.tiles[h.row]?.[h.col] ?? '#';
  const seen = new Set([letter(step)]);
  const events = [...first.events];
  let stop = first.stop;
  let current = applyEvents(state, first.events);
  for (const h of fresh) {
    if (stop || (current.combatants[me.id]?.hp ?? 0) <= 0 || seen.has(letter(h))) continue;
    seen.add(letter(h));
    const more = enterHexEvents(current, current.combatants[me.id] as Combatant, h, rng);
    events.push(...more.events);
    current = applyEvents(current, more.events);
    stop = more.stop;
  }
  return { events, stop };
}

/**
 * MESAFE-GOVDE-3 (169+ ince ızgara): yürümeden varışta (ışınlanma, itme, düşme, tırmanma) girilen altıgenin olayları gövdenin
 * bütün yeni altıgenlerinden, zemin türü başına bir kez (`from` null: gövdenin hepsi yeni); değilse yalnız çapa.
 */
export const arrivalEnterEvents = (state: BattleState, me: Combatant, from: Offset | null, to: Offset, rng: Rng): BattleEvent[] =>
  (govde169On(state) ? bodyEnterEvents(state, me, from, to, rng) : tuzakla(state, me, from, to, enterHexEvents(state, me, to, rng), rng)).events;

/** Kuyruk 21 D2b: atlayışın iniş altıgeni çalışan yürüyen merdivense iniş akış yönünde kayar (uçan muaf). */
function landingSlide(state: BattleState, actor: Combatant, jumped: BattleEvent): BattleEvent[] {
  if (jumped.type !== 'jumped' || isAirborne(actor) || conveyorFlow(state) === null) return [];
  if (state.map?.tiles[jumped.to.row]?.[jumped.to.col] !== 'Y') return [];
  return conveyorSlideEvents(applyEvents(state, [jumped]), actor.id, jumped.to, null);
}

/** Jump büyüsünün tur kaydı anahtarı ve hareket maliyeti (10 ft = 2 altıgen; SRD 5.2.1 s. 143). */
const SPELL_JUMP = 'spell:jump';
const SPELL_JUMP_COST = 2;
/** Kuyruk K68b: yerinde yüksek zıplama (bu tur yakın dövüşte dikey erişim eki) tur kaydı. */
export const HIGH_JUMP = 'spell:jump-high';

/**
 * Kuyruk K68b (sürüm 52, karar 13): Jump etkisindeki yaratığın bu tur yerinde zıplamasıyla yakın dövüş erişimine dikeyde
 * eklenen ft (0: yok). Katmansız haritada, en çok zıplama menzili (30 ft) ve tavan − boy. Havada kalmaz.
 */
export function highJumpReachFt(state: BattleState, c: Combatant): number {
  if (ruleVersion(state) < 52 || !usedThisTurn(state, c, HIGH_JUMP)) return 0;
  // Görev WS92 (92+): Standing Leap'in yüksek atlaması (Frog 5, Giant Frog/Toad 10 ft) da yerinde zıplama erişimi.
  // Görev KALAN100 (100+): büyüsüz High Jump; koşarak yapıldıysa (tur kaydı `HIGH_JUMP_RUN`) tam yükseklik.
  const srd = kalan100On(state) ? srdHighJumpFt(c, usedThisTurn(state, c, HIGH_JUMP_RUN)) : 0;
  return Math.min(Math.max(spellJumpFt(c), leapOf(c)?.high ?? 0, srd + (srd > 0 ? jumpPlus136(c) : 0)), altitudeCapFt(state, c));
}
/** Görev KALAN100: koşarak yapılan büyüsüz yüksek zıplamanın tur kaydı. */
const HIGH_JUMP_RUN = 'kalan100:high-jump-run';
/**
 * Görev KALAN100 (SRD 5.2.1 s. 183 High Jump: "3 plus your Strength modifier (minimum of 0 feet) if you move at least 10 feet on
 * foot immediately before the jump. When you make a standing High Jump, you can jump only half that distance"): ft.
 */
export function srdHighJumpFt(c: Pick<Combatant, 'modifiers' | 'strScore'>, running: boolean): number {
  const mod = c.modifiers?.str ?? Math.floor(((c.strScore ?? 10) - 10) / 2);
  const ft = Math.max(0, 3 + mod);
  return running ? ft : Math.floor(ft / 2);
}
/**
 * Görev KALAN100: koşu sayılır mı: bu tur yürüyerek en az 10 ft (5 ft ızgarada 2 altıgen hareket; PR-B3 `costHexes`) ve son hareketi yürüyüş (`run` kaydı var).
 * ⚠ "immediately before": arada yapılan eylem izlenmez (uzun atlamanın düz çizgi koşusu gibi yön de aranmaz).
 */
const highJumpRunning = (c: Combatant, state?: BattleState): boolean => !isAirborne(c)
  // KARAR101 (101+, "immediately before"): kesintisiz son yürüyüş en az 2 altıgen (`walkStreak`; araya giren iş sıfırlar).
  && (state && karar101On(state) ? (c.walkStreak ?? 0) >= costHexes(10, state) : c.run !== null && c.movementUsed >= costHexes(10, state));
/** Görev KALAN100: yerinde zıplamanın yüksekliği (ft): Jump büyüsü, Standing Leap ya da (100+) büyüsüz High Jump'ın en yükseği. */
/** Görev YAKINDA-SIFIR (136 verisi): eşya gücünün atlama eki (ft; en büyüğü). */
const jumpPlus136 = (c: Pick<Combatant, 'effects'>): number => Math.max(0, ...(c.effects ?? []).map((e) => e.jumpPlus136 ?? 0));
export function highJumpFt(state: BattleState, c: Combatant): number {
  const srd0 = kalan100On(state) ? srdHighJumpFt(c, highJumpRunning(c, state)) : 0;
  const srd = srd0 > 0 || jumpPlus136(c) > 0 ? srd0 + jumpPlus136(c) : 0;
  return Math.max(spellJumpFt(c), leapOf(c)?.high ?? 0, srd);
}
/** Görev WS92: yerinde zıplamanın hareket maliyeti (Jump büyüsü 10 ft; Standing Leap yüksek atlaması ft başına 1 ft). */
const highJumpCost = (c: Combatant, state?: BattleState): number => (spellJumpFt(c) > 0 ? SPELL_JUMP_COST
  : Math.max(1, Math.ceil(ftToHex(Math.max(leapOf(c)?.high ?? 0, state && kalan100On(state) ? srdHighJumpFt(c, highJumpRunning(c, state)) : 0), state))));

/** Yerinde yüksek zıplamanın sorunu (yoksa null): sürüm 52, katmansız harita, Jump etkisi, bu tur zıplanmamış, 10 ft hareket. */
export function highJumpProblem(state: BattleState, actor: Combatant): string | null {
  if (ruleVersion(state) < 52) return 'Zaten bu altıgende.';
  const srdOnly = spellJumpFt(actor) <= 0 && !leapOf(actor)?.high;
  if (srdOnly && !kalan100On(state)) return 'Yerinde zıplamak için Jump etkisi gerekir.';
  // Görev KALAN100 (100+): büyüsüz High Jump (yükseklik 0 ise yok; turda bir yerinde zıplama yeter).
  if (srdOnly && highJumpFt(state, actor) <= 0) return 'Zıplama yüksekliği 0 ft (3 + STR değiştiricisi; durarak yarısı).';
  if (srdOnly && usedThisTurn(state, actor, HIGH_JUMP)) return 'Bu tur zaten yüksek zıpladın.';
  if (layerActive(state)) return 'Yükseklik katmanlı haritada yüksek zıplama komşu yüksek altıgene yapılır.';
  if (isAirborne(actor)) return 'Havadayken zıplanmaz.';
  if (usedThisTurn(state, actor, SPELL_JUMP)) return 'Jump bu tur kullanıldı.';
  if (altitudeCapFt(state, actor) <= 0) return 'Tavan çok alçak.';
  if (highJumpCost(actor, state) > speedHexes(actor, state) - actor.movementUsed) return 'Hareket yetmiyor.';
  return null;
}

/** Uzun atlama menzili (ft): koşarak STR skoru kadar, koşusuz yarısı (aşağı yuvarlanır). */
export function jumpRangeFeet(c: Combatant, running: boolean, state?: Pick<BattleState, 'map' | 'kuralSurumu'>): number {
  // Kuyruk 19 (featuresK19): Thief'in Second-Story Work'ü (Jumper): atlama mesafesi DEX skoruyla da.
  // Görev WS92 (92+): canavar Jumper'ı (Cat) mesafeyi DEX skoruyla belirler; Standing Leap koşusuz da, Running Leap yalnız koşarak `long` ft.
  const leap = leapOf(c);
  const score = leap?.dex ? c.dexScore ?? monsterDex(c) ?? c.strScore
    : state && ((c.traits?.includes('second-story-work') && globalRule(state, 'featuresK19'))
      // Görev B95-B (97+, bizim Thief metni "Jumper: … Dexterity rather than your Strength"): gerçek Thief'in işareti (`jumper-dex`).
      || (c.traits?.includes('jumper-dex') && sinif97On(state))) ? Math.max(c.strScore, c.dexScore ?? 0) : c.strScore;
  const base = (running ? score : Math.floor(score / 2)) + jumpPlus136(c);
  return leap?.long && (running || !leap.running) ? Math.max(base, leap.long) : base;
}
/** Görev WS92: canavar savaşçısının DEX skoru (savaşçıda `dexScore` yalnız karakterde; canavarda stat bloğundan). */
function monsterDex(c: Combatant): number | undefined {
  const id = formMonsterId(c);
  if (!id) return undefined;
  try { return getMonster(id).abilities.dex; } catch { return undefined; }
}
/** Görev WS92 (92+ etkisi): canavarın atlama özelliği (yoksa undefined). */
export const leapOf = (c: Pick<Combatant, 'effects'>): NonNullable<Combatant['effects']>[number]['leap'] =>
  c.effects?.find((e) => e.leap)?.leap;

/**
 * Uzun atlama (5e). Menzil kanal genişliğiyle ölçülür: aradaki altıgen sayısı × 5 ft,
 * menzili aşmamalı; iniş altıgeni mesafeye sayılmaz. Koşu: bu turda atlamayla aynı yönde
 * art arda en az 2 altıgen yürümüş olmak. Hareket maliyeti: aradaki altıgenler + inişin
 * zemin maliyeti. Aradaki altıgenlerde yalnızca engel (sütun, dış kayalık) atlamayı
 * engeller; lav, zemin ve yaratıklar engellemez. İniş lav, engel veya dolu olamaz.
 */
export function executeJump(state: BattleState, actor: Combatant, to: Offset, rng: Rng = () => 0.5): CommandResult {
  const from = checkMover(state, actor, to);
  if ('ok' in from) return from;
  if (sameHex(from, to)) {
    // Kuyruk K68b (sürüm 52): yerinde yüksek zıplama: bu tur yakın dövüşte dikey erişim (havada kalmaz).
    const why = highJumpProblem(state, actor);
    if (why) return fail(why);
    const t = turnKey(state);
    // Görev WS92: Standing Leap (Jump etkisi yokken) Jump büyüsünün tur kaydını harcamaz.
    const spell = spellJumpFt(actor) > 0;
    // Görev KALAN100: koşarak büyüsüz yüksek zıplama tur kaydına (erişim tam yükseklikle).
    const run: Record<string, string> = !spell && kalan100On(state) && highJumpRunning(actor, state) ? { [HIGH_JUMP_RUN]: t } : {};
    return finish(state, [{ type: 'jumped', actorId: actor.id, from, to, gap: 0, cost: highJumpCost(actor, state), running: false, traitTurns: spell ? { [SPELL_JUMP]: t, [HIGH_JUMP]: t } : { [HIGH_JUMP]: t, ...run } }]);
  }
  // METIN-DUZELT PR F (209 eşya verisi, Kaya Kütlesi): uzun atlama yok (yerinde yüksek zıplama serbest).
  if (var209(actor, 'uzunAtlamaz')) return fail('Bu zırhla uzun atlama yapılamaz.');
  // Görev A4: tasma: atlayarak da uzaklaşılmaz.
  if (leashBlocks(leashOf(state, actor), to, from)) return fail('Tasma: bağlı olduğu yaratıktan daha uzağa gidemez.');
  // Kuyruk K73f (sürüm 66+): batık ya da yer altındaki atlayanın varışı kendi katmanında denetlenir (65'te denetlenmiyordu).
  const layered = k73fOn(state) && (!!actor.burrowed || submerged(state, actor));
  const under = layered ? underJumpProblem(state, actor, to) : null;
  if (under) return fail(under);
  // Kuyruk K62-ACIK (sürüm 67+): koruma alanına atlayarak da isteyerek girilmez (ters Magic Circle'dan çıkılmaz).
  const ward = k62acikOn(state) ? wardStepBlocked(state, actor, from, to) : undefined;
  if (ward) return fail(`${ward.name}: ${actor.name} bu alana isteyerek giremez${ward.ward?.reverse ? ' (ya da çıkamaz)' : ''}.`);
  // Görev BIYOM-BINEK (224+): lav canlısı ada atlaması yapmaz (lavda yürür/yüzer); düz atlayışla lava da iner.
  const lavG = lavaGirer(state, actor);
  if (lavG && lavaBagli(state, actor) && lavKaro(state, from) && !lavKaro(state, to)) return fail(`${actor.name} lavdan çıkamaz.`);
  if (!lavG && lavaOver(state, from, to).length > 0) return executeIslandJump(state, actor, from, to, rng);
  const dir = directionTo(from, to);
  if (dir === null) return fail('Atlama düz bir doğrultuda olmalı.');
  const step = AXIAL_DIRECTIONS[dir] as { q: number; r: number };
  const start = offsetToAxial(from);
  const gap = distance(from, to) - 1;
  // Görev K9c: Jump büyüsü (turda bir) 30 ft zıplatır, 10 ft (2 altıgen) harcatır, aradaki tek engel altıgeninin üstünden geçer.
  const spellFt = usedThisTurn(state, actor, SPELL_JUMP) ? 0 : spellJumpFt(actor);
  // Kuyruk A8 (sürüm 37): SRD Jump "up to 30 feet" dikey de geçerli: yükseklik katmanı ve `heightMove` açıkken
  // komşu yüksek altıgene (seviye × levelFt ≤ 30 ft) Atletizmsiz, 10 ft harcatarak zıplanır. Katmansız haritada eski kural.
  const up = gap === 0 && ruleVersion(state) >= 37 && spellFt > 0 && heightMoveRule(state) ? Math.max(0, heightDelta(state, from, to)) * levelFeet(state) : 0;
  if (up > 0 && up <= spellFt && !isAirborne(actor)) {
    const landing0 = terrainAt(state, to);
    if (landing0.movement === 'blocked' || (landing0.movement === 'deadly' && !lavG)) return fail(`${hexLabel(to)} üzerine inilemez (${landing0.name}).`);
    const other0 = blockingOccupant(state, actor, to);
    if (other0) return fail(`${hexLabel(to)} dolu (${other0.name}).`);
    if (SPELL_JUMP_COST > speedHexes(actor, state) - actor.movementUsed) return fail('Hareket yetmiyor.');
    const jumped: BattleEvent = { type: 'jumped', actorId: actor.id, from, to, gap, cost: SPELL_JUMP_COST, running: false, traitTurns: { [SPELL_JUMP]: turnKey(state) } };
    return finish(state, [jumped, ...landingSlide(state, actor, jumped)]);
  }
  if (gap === 0) return fail('Komşu altıgene atlanmaz, yürüyerek geçilir.');
  let blocked = 0;
  // Kuyruk 21 D2b: çalışan yürüyen merdivenin üstünden yokuş yukarı atlanmaz (yukarı ilerleme yalnızca kolla).
  const flow = isAirborne(actor) ? null : conveyorFlow(state);
  for (let i = 1; i <= gap + 1; i++) {
    const h = axialToOffset({ q: start.q + step.q * i, r: start.r + step.r * i });
    const p = axialToOffset({ q: start.q + step.q * (i - 1), r: start.r + step.r * (i - 1) });
    if (flow !== null && isUphillStep(state, p, h, flow)) return fail(`${hexLabel(h)}: yürüyen merdivenden yukarı atlanmaz.`);
  }
  // Kuyruk K71b (sürüm 57+, K7): Long Jump alçak engelin (tepesi atlama mesafesinin dörtte biri ya da altı; SRD "low
  // obstacle") üstünden geçer; SRD'deki isteğe bağlı DC 10 Atletizm zarı atılmaz (⚠). Mesafe: kanal genişliği (gap × 5 ft).
  const lowFt = climbOn(state) ? hexToFt(gap, state) / 4 : -1;
  for (let i = 1; i <= gap; i++) {
    const h = axialToOffset({ q: start.q + step.q * i, r: start.r + step.r * i });
    const t = terrainAt(state, h);
    if (lowFt >= 0 && t.movement === 'blocked' && !t.outOfBounds && obstacleTopFt(state, h, t) <= lowFt) continue;
    // Kuyruk K68a (sürüm 52): uçurum ve yarık (`u`, uçan geçer) engel değil boşluk: Long Jump "across a stream or chasm".
    if (t.movement === 'blocked' && !(t.char === 'u' && ruleVersion(state) >= 52)) {
      blocked++;
      if (spellFt <= 0 || blocked > 1) return fail(`Aradaki ${hexLabel(h)} üstünden atlanamaz (${t.name}).`);
    }
  }
  const landing = terrainAt(state, to);
  if (landing.movement === 'deadly' && !lavG) return fail(`İniş altıgeni ${hexLabel(to)} lav: atlama reddedildi.`);
  if (landing.movement === 'blocked') return fail(`${hexLabel(to)} üzerine inilemez (${landing.name}).`);
  // Kuyruk K73f (66+): batık/yer altındaki atlayanın varışı yalnız kendi katmanında (yukarıda); yüzeydeki yaratık engel değil.
  const other = layered ? undefined : blockingOccupant(state, actor, to);
  if (other) return fail(`${hexLabel(to)} dolu (${other.name}).`);
  // Kuyruk K69 (sürüm 53, çok altıgen): inişte gövde sığmalı.
  const fit = bodyFitProblem(state, actor, to);
  if (fit) return fail(fit);

  const running = actor.run !== null && actor.run.dir === dir && actor.run.hexes >= costHexes(10, state);
  // Kuyruk 19: Step of the Wind bu tur atlama mesafesini iki katına çıkarır.
  const range = jumpRangeFeet(actor, running, state) * (usedThisTurn(state, actor, 'step-of-the-wind') ? 2 : 1);
  const width = hexToFt(gap, state);
  const inisZemini = yaratigaGore226(state, actor, to, landing);
  const walkCost = gap + (enterCost(inisZemini, isAirborne(actor)) ?? 1);
  const remaining = speedHexes(actor, state) - actor.movementUsed;
  // Büyü yalnızca gerekince ya da daha ucuzsa harcanır (engel, menzil ya da maliyet).
  const plain = blocked === 0 && width <= range;
  const useSpell = spellFt > 0 && width <= spellFt && (!plain || SPELL_JUMP_COST < walkCost);
  if (!plain && !useSpell) {
    return fail(
      `Menzil yetmiyor: kanal ${gap} altıgen (${width} ft), atlama menzili ${Math.max(range, spellFt)} ft (${running ? 'koşarak' : 'koşusuz'}).`,
    );
  }
  const cost = useSpell ? SPELL_JUMP_COST : walkCost;
  if (cost > remaining) return fail(`Hareket yetmiyor: ${cost} altıgen gerekli, ${Math.max(0, remaining)} kaldı.`);
  const jumped: BattleEvent = useSpell
    ? { type: 'jumped', actorId: actor.id, from, to, gap, cost, running, traitTurns: { [SPELL_JUMP]: turnKey(state) } }
    : { type: 'jumped', actorId: actor.id, from, to, gap, cost, running };
  const inis = [jumped, ...landingSlide(state, actor, jumped), ...roughLanding(state, actor, inisZemini, rng)];
  return finish(state, [...inis, ...jumpEdge(state, actor, to, inis, rng)]);
}

/** Dar kenar (145+): kenara atlayarak inen yaratığın kontrolü (kullanıcı kararı 5; yürüyüşle aynı kural). */
function jumpEdge(state: BattleState, actor: Combatant, to: Offset, done: BattleEvent[], rng: Rng): BattleEvent[] {
  const k = kenarAdimi(state, actor, [to]);
  const s = k && applyEvents(state, done);
  if (!k || !s || !sameHex(s.combatants[actor.id]?.pos ?? to, to) || (s.combatants[actor.id]?.hp ?? 0) <= 0) return [];
  return kenarOlaylari(s, actor.id, k, [to], rng).events;
}

/** Görev ZEMIN-SRD-2 (226+): zeminin bu yaratığa göre hâli (küçük eşya normal, dik rampa zorlu). */
function yaratigaGore226(state: BattleState, actor: Combatant, h: Offset, t: TerrainType): TerrainType {
  if (t.movement === 'difficult' && kucukEsya(state, actor, h)) return { ...t, movement: 'normal' };
  return t.movement === 'normal' && dikRampada(state, h) ? { ...t, movement: 'difficult' } : t;
}

/**
 * GENEL96 E11/F14 (sürüm 96+; SRD 5.2.1 s. 185 Long Jump "If you land in Difficult Terrain, you must succeed on a DC 10
 * Dexterity (Acrobatics) check or have the Prone condition"): zorunlu kontrol (Game Master seçeneği değil). Uçan muaf.
 */
function roughLanding(state: BattleState, actor: Combatant, landing: { movement: string }, rng: Rng): BattleEvent[] {
  if (!genel96On(state) || landing.movement !== 'difficult' || isAirborne(actor)) return [];
  const check = rollSkillCheck(actor, 'acrobatics', 10, rng, 'Zorlu araziye iniş (Long Jump)', state);
  if (check.type !== 'skill_checked' || check.success || actor.conditions.includes('Prone')) return [check];
  return [check, { type: 'condition_changed', targetId: actor.id, condition: 'Prone', present: true, reason: 'zorlu araziye düştü' }];
}

/**
 * Kuyruk K73f (sürüm 66+): batık (derin suda eksi irtifa) ya da yer altındaki (kazan) yaratığın atlama varışı. Yer düzeyinin
 * doluluğu (`occupantAt` yer bandı) bu katmanı görmez: 65'te batık atlayan, aynı −5 ft hücredeki düşmanın üstüne inebiliyordu
 * (iki yaratık tek hücrede; yüzeye çıkış `verticalCellProblem`'e takılır, nefes biter). Batık yalnız derin suya, yer altındaki
 * yalnız kazılabilir zemine atlar; varış hücresi atlayanın kendi bandında boş olmalı. Yüzeydeki (irtifa 0) atlayanın yer
 * düzeyi denetimi ayrı ve aynen (`executeJump`). Sorun metni ya da null.
 */
export function underJumpProblem(state: BattleState, actor: Combatant, to: Offset): string | null {
  const sub = submerged(state, actor);
  if (!sub && !actor.burrowed) return null;
  if (sub && terrainAt(state, to).rule !== 'deepWater') return `Batıkken yalnız derin suya atlanır (${hexLabel(to)}).`;
  if (actor.burrowed && !diggable(state, to, actor)) return `Yer altındayken yalnız kazılabilir zemine atlanır (${hexLabel(to)}).`;
  const other = occupantAt(state, to, actor.id, bandOf(actor));
  if (other) return `${hexLabel(to)} hücresi dolu (${other.name}, ${actor.altitudeFt ?? 0} ft).`;
  return null;
}

/**
 * Ada atlaması: neden atlanamayacağı (metin) ya da null. Lav üstünden geçen atlama (`lavJump`):
 * mesafe sınırı yok; başka bir adaya arası yalnızca lav olan düz hat olmalı, o adanın herhangi bir boş altıgenine;
 * `foeIsland: "reject"` ise hedef adada (bağlı kara parçası) düşman olmamalı;
 * hareketin yerine geçer (bu tur yürünmemiş olmalı).
 */
export function islandJumpProblem(state: BattleState, actor: Combatant, from: Offset, to: Offset): string | null {
  const landing = terrainAt(state, to);
  if (landing.movement === 'deadly') return `İniş altıgeni ${hexLabel(to)} lav: atlama reddedildi.`;
  if (landing.movement === 'blocked') return `${hexLabel(to)} üzerine inilemez (${landing.name}).`;
  // Ada bazlı (lavaLine): başka bir ada; hatta yalnızca lav, kendi ve hedef adanın karası olabilir.
  if (!lavaLine(state, from, to)) {
    if (islandOf(state, to).has(hexKey(from))) return 'Aynı adaya atlanmaz: yürüyerek gidilir.';
    return 'Hat üçüncü bir adanın ya da kayanın üstünden geçiyor: adayı atlayıp ileri gidilemez.';
  }
  const other = occupantAt(state, to, actor.id);
  if (other) return `${hexLabel(to)} dolu (${other.name}).`;
  const island = ruleOf(state, 'lavJump')?.foeIsland === 'reject' ? islandOf(state, to) : new Set<string>();
  const foe = Object.values(state.combatants).find((c) => c.side !== actor.side && c.life !== 'dead' && c.pos && island.has(hexKey(c.pos)));
  if (foe) return `Hedef adada düşman var (${foe.name}): ada atlaması reddedildi.`;
  if (speedHexes(actor, state) <= 0) return 'Hızın 0: atlanamaz.';
  if (actor.movementUsed > 0) return 'Ada atlaması hareketin yerine geçer: bu tur yürüdükten sonra atlanamaz.';
  return null;
}

function executeIslandJump(state: BattleState, actor: Combatant, from: Offset, to: Offset, rng: Rng): CommandResult {
  const problem = islandJumpProblem(state, actor, from, to);
  if (problem) return fail(problem);
  const gap = (lavaLine(state, from, to) ?? []).length;
  // Hareketin yerine geçer: kalan bütün hareket harcanır.
  const cost = speedHexes(actor, state) - actor.movementUsed;
  const jumped: BattleEvent = { type: 'jumped', actorId: actor.id, from, to, gap, cost, running: false };
  // Uçan zarsız geçer; diğerleri beceri zarı (`lavJump`).
  const risk = jumpRisk(state, actor, from, to);
  if (!risk) return finish(state, [jumped]);
  const roll = rollJump(risk, state, rng, actor);
  const events: BattleEvent[] = [{
    type: 'jump_check', actorId: actor.id, from, to, skill: risk.skill, d20: roll.d20, natural: roll.natural,
    total: roll.total, dc: risk.dc, over: risk.over.length, outcome: roll.outcome,
  }, ...omuzTepkisi(roll.extra)];
  if (roll.outcome === 'fell') {
    // Uzun atlamada yolun ortasında düşer.
    const at = risk.over[Math.floor((risk.over.length - 1) / 2)] as Offset;
    // Görev BIYOM-BINEK (224+): düştüğü lav altıgeninde tek denetim (atlama hareketin yerine geçti).
    if (risk.fall === 'deadly' && biyom224On(state)) {
      const dustu = [...events, { ...jumped, to: at } as BattleEvent];
      return finish(state, [...dustu, ...lavaGeldi(applyEvents(state, dustu), actor.id, at, rng)]);
    }
    events.push(risk.fall === 'deadly'
      ? { type: 'fell_into_lava', actorId: actor.id, at }
      : { type: 'map_effect', rule: 'lavJump', targetId: actor.id, text: 'atlarken düştü', moveTo: at, stopMovement: true });
    return finish(state, events);
  }
  events.push(jumped);
  if (roll.outcome === 'burned') {
    const landed = applyEvents(state, events).combatants[actor.id] as Combatant;
    events.push(burnEffect(landed, risk.onFail, 'kenarda yandı', rng));
  }
  return finish(state, events);
}
