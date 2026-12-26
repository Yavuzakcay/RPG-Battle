/**
 * Kuyruk S2 (kural sürümü 41): irtifa. Savaşçıda `altitudeFt` (zeminin, yani yükseklik katmanının üstünde; yoksa 0);
 * nesnede de (Levitate). Sürüm 40 ve öncesinde hiçbiri yok (eski kayıt/replay aynen).
 * - Dikey hareket `vertical_move`: kendi uçuş hızı olan, hareketinden öder (5 ft = 1 altıgen); Levitate'i yapan, hedefini
 *   (yaratık ya da nesne) turda en çok 20 ft yukarı/aşağı (hareketsiz).
 * - Erişim/menzil: yatay uzaklıkla dikey fark büyüğü (`reachFt`).
 * - Alanlar: yer alanı (`ground`, yüzey) yalnız zemindekini, diğerleri `heightFt` (silindir; yoksa 20 ft) yüksekliğe dek.
 * - Düşüş (komut sonu): havada tutan şey biterse (Fly bitti, uçan Prone/Incapacitated/hızı 0) SRD düşme hasarı
 *   (10 ft başına 1d6, en çok 20d6) ve Prone; Levitate bitince süzülerek iner (hasarsız). Levitate'li nesne de iner.
 * Saf; zar `rng` ile.
 */
import { gemOmegaTekTur } from './gemImzaCore';
import { fall } from './fall';
import rules from '../../data/s2-kurallar.json';
import { buyuKimlikle } from '../data';
import type { ZoneSpec } from '../data/types';
import { isIncapacitated, speedZero } from '../rules/conditions';
import type { Rng } from '../rules/dice';
import { fail, finish, type CommandResult } from './common';
import { turnKey } from './economy';
import { climbs, effectSpeedZero, fliesOrHovers, flySpeed, isAirborne, ownFlyCapFt } from './flight';
import { u1aOn } from './flightPrim';
import { fallEffect } from './maprules';
import { fallReactions } from './reactions';
import { applyEvents, speedHexes } from './reduce';
import { ruleVersion } from './ruleVersion';
import { registerCommandEnd } from './turnHooks';
import type { BattleEvent, BattleState, Combatant, SpellZone } from './types';
import { neighbors, type Offset } from '../rules/hex';
import { bodyAt, isMultiHex53 } from './body';
import { haritaOf } from '../map/maps';
import { terrainAt } from './movement';
import { absBand, dikeyOn, k9Ft, k9On, tavanEzme } from './vertical';
import { k72On, katmanOn } from './heights';
import { katlarOf, landingFt, slabAbove, slabBetween, slabsAt, stairsAt, standingOn } from './stand';
import { obstacleTopFt } from './cover';
import { climbOn, dexClimbMove, dexClimberHolds } from './climbing';
import { bandGap, bandOf, bandsOverlap, cellsOn, dolulukBandi, levelOf } from './cells';
import { verticalOpportunity } from './verticalHook';
import { k73bOn } from './adjacency';
import { k73cOn } from './k73cSurum';
import { BURROW_DEPTH_FT, canBurrow, diggable } from './burrow';
import { DIVE_MAX_FT, inWater, SWIM_FACTOR } from './underwaterCore';
import { hasSwimSpeed } from './deepWater';
import { covers } from './body';
import { bandSizeOf, fallOffSpot, riderStackFt, seatedRider, seatedRiderOf } from './riderCore';
import { binekMb3On } from './binekSurum';
import { isTargetable } from './common';
import dikeyData from '../../data/dikey.json';
import { shape91On } from './shape91Surum';
import { dikeyHexes } from '../rules/hexScale';

export const ALT = rules.irtifa;
export const altitudeOn = (s: Pick<BattleState, 'kuralSurumu'>): boolean => ruleVersion(s) >= 41;
export const altitudeOf = (c: Pick<Combatant, 'altitudeFt'> | undefined): number => c?.altitudeFt ?? 0;

/** Erişim uzaklığı (ft): yatay uzaklık ile irtifa farkının büyüğü (sürüm 41+; öncesinde yalnız yatay). */
export function reachFt(state: Pick<BattleState, 'kuralSurumu' | 'map'>, a: Combatant, b: Combatant, flatFt: number): number {
  if (!altitudeOn(state)) return flatFt;
  // Kuyruk K71d (sürüm 59+, K9): katmanlı haritada bantlar mutlak yükseklikten (zemin + irtifa): 20 ft'lik uçurumun altı ile
  // üstü arası 20 ft (Medium).
  if (k9On(state)) return Math.max(flatFt, bandGap(absBand(state, a), absBand(state, b)) * 5);
  // Kuyruk K71c (sürüm 58+, K9): dikey bileşen hücre bantları arası düzey aralığı (alt hücre − öbürünün üst hücresi);
  // Medium/Small/Tiny için |Δirtifa| ile aynı, büyük gövde boyunca yakındır.
  // Kuyruk MB3 (69+, B6): binicinin bandı bineğin bandı.
  if (cellsOn(state)) return Math.max(flatFt, bandGap(bandOf(a.riding ? { ...a, size: bandSizeOf(state, a) } : a), bandOf(b.riding ? { ...b, size: bandSizeOf(state, b) } : b)) * 5);
  return Math.max(flatFt, Math.abs(altitudeOf(a) - altitudeOf(b)));
}

/** Alanın tepe yüksekliği (ft): yer alanı ve yüzey 0, gaz bulutu ve diğerleri `heightFt` ya da varsayılan. */
export function zoneTopFt(z: SpellZone, spec: ZoneSpec | null | undefined): number {
  if (spec?.heightFt !== undefined) return spec.heightFt;
  if (spec?.ground) return ALT.groundZoneTopFt;
  if (z.surface && z.surface !== 'steam' && z.surface !== 'poison') return ALT.groundZoneTopFt;
  return ALT.defaultZoneTopFt;
}

/**
 * İrtifadaki yaratık alanın içinde mi (yükseklik bakımından). Sürüm < 41 ya da irtifa 0: her zaman. Kuyruk K73b (sürüm 63+):
 * kat döşemesi alanı keser: alanın tabanı (yürüyen alanda bağlı yaratığın irtifası, değilse yer) ile yaratık arasında
 * yaratığın altıgeninde döşeme varsa dışarıda (SRD alan etkisi: tam siper noktayı alandan çıkarır).
 */
export function altitudeInZone(state: Pick<BattleState, 'kuralSurumu'> & Partial<Pick<BattleState, 'map' | 'combatants'>>, z: SpellZone, spec: ZoneSpec | null | undefined, c: Combatant | undefined): boolean {
  // Kuyruk K73c (sürüm 64+): yer altındaki (kazan) yer üstü alanlardan etkilenmez.
  if (c?.burrowed && k73cOn(state)) return false;
  if (c?.pos && state.map && k73bOn(state) && katlarOf(state as Pick<BattleState, 'map' | 'kuralSurumu'>).length) {
    const anchor = z.anchorId ? state.combatants?.[z.anchorId] : undefined;
    if (slabBetween(state as Pick<BattleState, 'map' | 'kuralSurumu'>, c.pos, anchor ? altitudeOf(anchor) : 0, altitudeOf(c))) return false;
  }
  // Kuyruk K73c (sürüm 64+, Görev 3): havada merkezli alan: prizma düzeyleri zemine göre aralıkla kesişmeli (yerdeki de).
  if (z.air && c && k73cOn(state)) return bandsOverlap(bandOf(c), { lo: levelOf(z.air.loFt), hi: levelOf(z.air.hiFt) });
  const a = altitudeOf(c);
  if (!a || !altitudeOn(state)) return true;
  return a <= zoneTopFt(z, spec);
}

/**
 * Alan büyüsü (küre, küp, silindir, koni, çizgi) bu irtifaya ulaşır mı. Kuyruk K71d (sürüm 59+, K9): `fromFt` alanın çıkış
 * yüksekliği (`areaOriginFt`); fark = yaratığın K9 yüksekliği − çıkış. Yukarıdaki için eski kural (silindir yüksekliği, çizgi
 * 5 ft, diğerleri boyut); aşağıdaki için mutlak fark: küre/küp/koni boyutu, çizgi 5 ft, silindir tabanının altına inmez.
 */
export function areaReachesAltitude(state: Pick<BattleState, 'kuralSurumu' | 'map'>, area: { shape: string; sizeFt: number; heightFt?: number; gokten?: true }, c: Combatant, fromFt?: number): boolean {
  if (area.gokten) return true;
  if (fromFt !== undefined && katmanOn(state)) {
    const off = k9Ft(state, c) - fromFt;
    if (off >= 0) return areaReachesOffset(area, off);
    if (area.heightFt !== undefined) return false;
    return -off <= (area.shape === 'line' ? 5 : area.sizeFt);
  }
  const a = altitudeOf(c);
  if (!a || !altitudeOn(state)) return true;
  if (area.heightFt !== undefined) return a <= area.heightFt;
  if (area.shape === 'line') return a <= 5;
  return a <= area.sizeFt;
}

/**
 * Kuyruk K71d (sürüm 59+): alanın çıkış yüksekliği (ft): yaratıktan çıkan alan (koni, çizgi, yayılım) yaratığın K9 yüksekliği
 * (zemin + irtifa), noktadan çıkan alan noktanın zemini.
 */
export const areaOriginFt = (state: Pick<BattleState, 'kuralSurumu' | 'map'>, actor: Combatant, spec: { origin?: string; shape: string }, origin: Offset): number =>
  (spec.origin === 'point' ? k9Ft(state, { pos: origin, altitudeFt: 0 }) : k9Ft(state, actor));

const areaReachesOffset = (area: { shape: string; sizeFt: number; heightFt?: number }, a: number): boolean => {
  if (!a) return true;
  if (area.heightFt !== undefined) return a <= area.heightFt;
  if (area.shape === 'line') return a <= 5;
  return a <= area.sizeFt;
};

const levitateOn = (c: Combatant | undefined) => c?.effects?.find((e) => e.levitate);

// --- Kuyruk K68b (sürüm 52): tavan, yaratık boyu, duvar ve tırmanma ---------------------------------------------------

const CEILING = new Map<string, number | null>();
/**
 * Haritanın (varyantın) tavan yüksekliği (ft; `tavanFt`, sürüm 52+); açık gökte ya da eski sürümde null.
 * Kuyruk K71a (sürüm 56+, K11): `at` verilirse altıgenin tavanı: varyant `dikey.tavan` / `tavanBolge` ezmesi (0 = açık gök),
 * yoksa varyantın `tavanFt`'i. Sürüm 55 ve altında `at` yok sayılır (harita başına tek tavan).
 */
export function ceilingFt(state: Pick<BattleState, 'kuralSurumu' | 'map'>, at?: Offset | null): number | null {
  if (ruleVersion(state) < 52 || !state.map) return null;
  if (at && dikeyOn(state)) {
    const e = tavanEzme(state, at);
    if (e !== undefined) return e;
  }
  const key = `${state.map.izgara ?? 1}\u0000${state.map.id}\u0000${state.map.variantId}`;
  let v = CEILING.get(key);
  if (v === undefined) {
    const m = haritaOf(state.map);
    v = (m?.variants.find((x) => x.id === state.map?.variantId) ?? m?.variants[0])?.tavanFt ?? null;
    CEILING.set(key, v);
  }
  return v;
}

/**
 * Kuyruk K71a (sürüm 56+): yaratığın üstündeki tavan (ft; yoksa null): çapanın altıgeni; çok altıgende gövdenin en alçak
 * tavanı. Sürüm 55 ve altında harita başına tavan.
 */
export function ceilingOver(state: Pick<BattleState, 'kuralSurumu' | 'map'>, c: Pick<Combatant, 'size'> & { pos?: Offset | null; id?: string }): number | null {
  if (!dikeyOn(state) || !c.pos) return ceilingFt(state);
  const full = state as BattleState;
  const hexes = full.combatants && c.id && full.combatants[c.id] && isMultiHex53(full, full.combatants[c.id] as Combatant) ? bodyAt(full, full.combatants[c.id] as Combatant, c.pos) : [c.pos];
  let low: number | null = null;
  for (const h of hexes) { const v = ceilingFt(state, h); if (v !== null && (low === null || v < low)) low = v; }
  return low;
}

/** Yaratığın boyutundan boyu (ft; ⚠ SRD vermez, K68 karar 3): kendi yolu, uçuş sınırı, sığması, yığını (193+ kalıcı büyüme sayılmaz). */
export const govdeBoyFt = (c: Pick<Combatant, 'size'> & Partial<Pick<Combatant, 'esnek'>>): number => (ALT.boyFt as Record<string, number>)[c.esnek ?? c.size] ?? 5;
/** Yaratığın dikey boyu (ft): göz yüksekliği, siper, görüş; 190+ uzayan kılıkta (Korku Kılığı) `boyFt`. Uçanların geçişi `cells.ts` `dolulukBandi`. */
export const bodyHeightFt = (c: Pick<Combatant, 'size'> & Partial<Pick<Combatant, 'boyFt'>>): number => c.boyFt ?? govdeBoyFt({ size: c.size });

/** Kuyruk K68c: göz yüksekliği (ft): irtifa + boyun yarısı (görüş hattının ucu). */
export const eyeFt = (c: Pick<Combatant, 'size' | 'altitudeFt'> & Partial<Pick<Combatant, 'boyFt'>>): number => altitudeOf(c) + bodyHeightFt(c) / 2;

type CapSubject = Pick<Combatant, 'size'> & { pos?: Offset | null; id?: string; fly?: number; effects?: Combatant['effects']; climbing?: true; altitudeFt?: number; rider?: string };

/** İrtifa üst sınırı (ft, 5'in katı): tavanlı haritada tavan − boy, açık gökte `irtifa.maxFt`. */
export function altitudeCapFt(state: Pick<BattleState, 'kuralSurumu' | 'map'>, c: CapSubject): number {
  const ceil = ceilingOver(state, c);
  // Kuyruk K71c (sürüm 58+): açık gökte uçuş üst sınırı (`ucusUstFt`, yoksa 60 ft); 57 ve altında `irtifa.maxFt`.
  // Kuyruk MB1 (68+, B11 ⚠): binicisi üstündeki binekte yığın boyu (binek + binici) tavanın altına sığmalı.
  const base = ceil === null ? (cellsOn(state) ? flyCapFt(state) : ALT.maxFt) : Math.max(0, Math.floor((ceil - govdeBoyFt(c) - (c.rider ? riderStackFt(state, c) : 0)) / ALT.stepFt) * ALT.stepFt);
  // Kuyruk U1a (sürüm 61+): yaratığın kendi uçuş sınırı (`ucus.azamiIrtifaFt`, süzülme 5 ft); tırmanırken ve duruş
  // yüzeyindeyken (sur tepesi, kat) değil: sınır yalnız o etkiyle uçarken.
  if (!c.effects?.length || !u1aOn(state)) return base;
  const own = ownFlyCapFt({ fly: c.fly ?? 0, effects: c.effects });
  if (own === null || c.climbing || (c.pos && (c.altitudeFt ?? 0) > 0 && standingOn(state, { pos: c.pos, altitudeFt: c.altitudeFt }))) return base;
  return Math.min(base, own);
}

const FLY_CAP = new Map<string, number>();
/** Kuyruk K71c (sürüm 58+): açık gökte uçuş üst sınırı (ft): varyantın `ucusUstFt`'i, yoksa `data/dikey.json` `ucus.ucusUstFt`. */
export function flyCapFt(state: Pick<BattleState, 'map'>): number {
  const m = state.map;
  if (!m) return dikeyData.ucus.ucusUstFt;
  if (m.ucusUstFt !== undefined) return m.ucusUstFt;
  const key = `${m.izgara ?? 1}\u0000${m.id}\u0000${m.variantId}`;
  let v = FLY_CAP.get(key);
  if (v === undefined) {
    const def = haritaOf(m);
    v = (def?.variants.find((x) => x.id === m.variantId) ?? def?.variants[0])?.ucusUstFt ?? dikeyData.ucus.ucusUstFt;
    FLY_CAP.set(key, v);
  }
  return v;
}

/** Tavana değiyor mu (tavanlı harita, irtifa = üst sınır > 0). */
export const atCeiling = (state: Pick<BattleState, 'kuralSurumu' | 'map'>, c: Combatant): boolean => {
  if (ceilingOver(state, c) === null) return false;
  const cap = altitudeCapFt(state, c);
  return cap > 0 && altitudeOf(c) >= cap;
};

/**
 * Dikey yüzey (duvar) altıgeni: engel zeminine (`movement: 'blocked'`; uçanın üstünden geçtiği uçurum/yarık `u` ve coşkun
 * nehir `R` hariç: `flyersPass`) ya da harita kenarına bitişik. Levitate tutunması (S2) kendi eski denetimini kullanır.
 */
export function wallHex(state: BattleState, h: Offset): boolean {
  const size = { cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 };
  if (h.col <= 0 || h.row <= 0 || h.col >= size.cols - 1 || h.row >= size.rows - 1) return true;
  return neighbors(h, size).some((n) => { const t = terrainAt(state, n); return t.movement === 'blocked' && !t.flyersPass; });
}

/** Kuyruk K69 (sürüm 53, çok altıgen): yaratık (ya da `at` çapasındaki gövdesi) duvar dibinde mi: gövdenin herhangi bir altıgeni. */
export function nearWall(state: BattleState, c: Combatant, at: Offset | null = c.pos): boolean {
  if (!at) return false;
  if (!isMultiHex53(state, c)) return wallHex(state, at);
  return bodyAt(state, c, at).some((h) => wallHex(state, h));
}

/** Tırmanma hızıyla duvarda/tavanda duran yaratık (`climbing` işareti yalnız sürüm 52'de; uçmayan, süzülmeyen). */
export const climbingAloft = (c: Combatant): boolean => !!c.climbing && altitudeOf(c) > 0 && !fliesOrHovers(c);

/** Tırmanan duvara/tavana tutunabiliyor mu (Prone, Incapacitated, hız 0 düşürür: SRD "Speed 0 → Climb Speed 0"). */
const climberHolds = (state: BattleState, c: Combatant): boolean => {
  if (!climbs(c, state) || !c.pos) return false;
  if (c.conditions.includes('Prone') || isIncapacitated(c.conditions) || speedZero(c.conditions) || effectSpeedZero(c)) return false;
  return atCeiling(state, c) || nearWall(state, c);
};

/** Tırmanılabilecek en yüksek irtifa (ft): tavanlı haritada üst sınır, açık alanda duvar boyu `irtifa.wallFt`. */
export const climbCapFt = (state: BattleState, c: Combatant): number =>
  ceilingOver(state, c) === null ? Math.min(ALT.maxFt, openWallFt(state, c)) : altitudeCapFt(state, c);

/**
 * Açık alanda tırmanılan duvarın boyu (ft): sürüm 56+ bitişik engellerin en yüksek tepesi (`obstacleTopFt`: harf tablosu,
 * ezme, nesne; harita kenarı ve sonsuz engel `irtifa.maxFt`'e kırpılır), yoksa `irtifa.wallFt` (sürüm 55 ve altı: hep 20).
 */
function openWallFt(state: BattleState, c: Combatant): number {
  if (!dikeyOn(state) || !c.pos || !state.map) return ALT.wallFt;
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  let best = 0;
  for (const n of neighbors(c.pos, size)) { const t = terrainAt(state, n); if (t.movement === 'blocked' && !t.flyersPass) best = Math.max(best, obstacleTopFt(state, n, t)); }
  return best > 0 ? Math.min(best, ALT.maxFt) : ALT.wallFt;
}

/** Kuyruk K68a: altıgendeki açık Earthquake yarığının derinliği (ft; yoksa 0). `fissure.ts`'e bağımlılık olmadan. */
export function fissureDepthAt(state: Pick<BattleState, 'map'>, at: Offset): number {
  const z = (state.map?.zones ?? []).find((x) => x.fissure && !x.fissure.pending && x.hexes.some((h) => h.col === at.col && h.row === at.row));
  return z?.fissure?.depthFt ?? 0;
}

/** Dikey hareket. */
export function executeVerticalMove(state: BattleState, actor: Combatant, cmd: { targetId?: string; objectId?: string; toFt: number }, rng?: Rng): CommandResult {
  if (!altitudeOn(state)) return fail('Dikey hareket bu kural sürümünde yok.');
  // Kuyruk K73c (sürüm 64+): kazma (yer altına iniş/çıkış) ve dalış (derin suda eksi irtifa).
  const k73c = k73cVerticalMove(state, actor, cmd, rng);
  if (k73c) return k73c;
  const to = cmd.toFt;
  if (!Number.isFinite(to) || to < 0 || to % ALT.stepFt !== 0 || to > ALT.maxFt) return fail(`İrtifa 0–${ALT.maxFt} ft, ${ALT.stepFt} ft adımla.`);
  const turn = turnKey(state);
  // Levitate'li nesne: yapan, turda 20 ft'e dek.
  if (cmd.objectId) {
    const o = state.map?.objects?.find((x) => x.id === cmd.objectId);
    if (!o || o.levitatedBy !== actor.id) return fail('Bu nesneyi Levitate ile sen tutmuyorsun.');
    const d = Math.abs(to - (o.altitudeFt ?? 0));
    if (d === 0) return fail('Nesne zaten o irtifada.');
    if (d > ALT.levitatePerTurnFt) return fail(`Levitate turda en çok ${ALT.levitatePerTurnFt} ft.`);
    return finish(state, [{ type: 'altitude_changed', objectId: o.id, altitudeFt: to, label: 'Levitate', byId: actor.id }]);
  }
  const t = state.combatants[cmd.targetId ?? actor.id];
  if (!t || t.hp <= 0 || !t.pos) return fail('Hedef bulunamadı.');
  const from = altitudeOf(t);
  const d = Math.abs(to - from);
  if (d === 0) return fail('Zaten o irtifada.');
  // Kuyruk K71c (sürüm 58+): varış hücreleri boş olmalı; yolda düşmanın hücresinden geçilmez.
  const cellWhy = cellsOn(state) ? verticalCellProblem(state, t, from, to) : null;
  if (cellWhy) return fail(cellWhy);
  // Kuyruk K72 (sürüm 60+): kat döşemesi dikey geçişi keser (merdiven ve delik dışında); gövde döşemenin içinde olamaz.
  const slabWhy = slabProblem(state, t, from, to);
  if (slabWhy) return fail(slabWhy);
  // Kuyruk K68b (sürüm 52): tavan − boy üst sınırı (açık gökte `maxFt`).
  const ceil = ceilingOver(state, t);
  if (ceil !== null && to > from && to > altitudeCapFt(state, t)) return fail(`Tavan ${ceil} ft: ${t.name} en çok ${altitudeCapFt(state, t)} ft yükselir.`);
  const lev = levitateOn(t);
  if (lev && lev.sourceId === actor.id) {
    const used = t.vertTurn?.turn === turn ? t.vertTurn.ft : 0;
    if (used + d > ALT.levitatePerTurnFt) return fail(`Levitate turda en çok ${ALT.levitatePerTurnFt} ft (bu tur ${used} ft).`);
    return finish(state, [{ type: 'altitude_changed', targetId: t.id, altitudeFt: to, label: 'Levitate', turn, moved: d, byId: actor.id, gentle: true }]);
  }
  if (t.id !== actor.id) return fail('Yalnız kendini (uçarak) ya da Levitate hedefini yükseltip alçaltabilirsin.');
  // Kuyruk K72 (sürüm 60+): merdiven altıgeninde katlar arası yürüyerek (5 ft = 1 altıgen, tırmanma değil).
  if (!fliesOrHovers(actor) && stairsAt(state, actor.pos as Offset).length) return stairsMove(state, actor, from, to);
  // Kuyruk K68b (sürüm 52): tırmanma hızı olan (Spider Climb, `climber`, Roving…) duvara bitişikken tırmanır/iner
  // (tırmanma hızıyla ek maliyetsiz: 5 ft = 1 altıgen); üst sınır tavan − boy ya da açık alanda duvar boyu.
  if (!fliesOrHovers(actor) && ruleVersion(state) >= 52 && climbs(actor, state)) return climbMove(state, actor, from, to);
  // Kuyruk K71b (sürüm 57+, K68 karar 9 geri): uçmayan herkes duvara tırmanır (Çeviklik kontrolü, çarpanlı maliyet).
  if (!fliesOrHovers(actor) && climbOn(state)) return rng ? dexClimbMove(state, actor, from, to, rng) : fail('Tırmanma zarı gerekli.');
  if (flySpeed(actor) <= 0) return fail('Uçuş hızın yok.');
  // Kuyruk K71c (sürüm 58+): açık gökte uçuş üst sınırı (`ucusUstFt`, yoksa 60 ft).
  if (cellsOn(state) && to > from && to > altitudeCapFt(state, t)) return fail(`Uçuş üst sınırı ${altitudeCapFt(state, t)} ft.`);
  const cost = dikeyHexes(d, 1, state);
  if (actor.movementUsed + cost > speedHexes(actor, state)) return fail(`Yeterli hareket yok (${d} ft dikey = ${cost} altıgen).`);
  const rise: BattleEvent = { type: 'altitude_changed', targetId: t.id, altitudeFt: to, label: 'Uçuş', cost, byId: actor.id, gentle: false };
  // Kuyruk K71c (sürüm 58+): dikine yükselip/alçalıp 3B erişimden çıkan uçan fırsat saldırısı yer.
  const opportunity = verticalOpportunity();
  if (cellsOn(state) && rng && actor.pos && opportunity) {
    const oa = opportunity(state, actor.id, { from: actor.pos, to: actor.pos, fromAlt: from, toAlt: to }, rng);
    const after = applyEvents(state, oa);
    if ((after.combatants[actor.id]?.hp ?? 0) <= 0) return finish(state, oa);
    return finish(state, [...oa, rise]);
  }
  return finish(state, [rise]);
}

/**
 * Kuyruk K73c (sürüm 64+): kazma ve dalışın dikey hareketi; ilgisizse null (eski yol).
 * - Kazma (`burrow.ts`): kazma hızı olan, yerde (irtifa 0, duruş yüzeyinde değil), kazılabilir altıgende `derinlikFt` aşağı
 *   iner (`altitude_changed.burrow`) ya da yer altından yüzeye çıkar; 5 ft = 1 altıgen kazma hareketi.
 * - Dalış (`underwater.ts`): derin sudaki uçmayan eksi irtifaya iner/çıkar (en çok `suAlti.derinlikFt`); yüzme hızı olmayanın
 *   5 ft'i `yuzmeCarpani` altıgen. Dikey hareket 3B erişimden çıkarsa fırsat saldırısı.
 */
function k73cVerticalMove(state: BattleState, actor: Combatant, cmd: { targetId?: string; objectId?: string; toFt: number }, rng?: Rng): CommandResult | null {
  if (!k73cOn(state) || cmd.objectId || (cmd.targetId && cmd.targetId !== actor.id) || !actor.pos) return null;
  const from = altitudeOf(actor);
  const to = cmd.toFt;
  if (!Number.isFinite(to) || to % ALT.stepFt !== 0) return null;
  const pos = actor.pos;
  const digDown = to < 0 && from === 0 && canBurrow(state, actor) && !isAirborne(actor) && !standingOn(state, actor) && diggable(state, pos, actor);
  // Görev GEM-KADIM-DENGE (131+): Omega Kadim yalnız imzasıyla kazar (art arda bir tur kuralı imzanın işaretine bağlı).
  if (digDown && !actor.burrowed && gemOmegaTekTur(state, actor)) return fail('Bu ejderha yalnız imzasıyla (Toprağa Gömül, bonus eylem) kazar.');
  if (actor.burrowed || digDown) {
    if (to !== 0 && to !== -BURROW_DEPTH_FT) return fail(`Kazarak yalnız ${BURROW_DEPTH_FT} ft yer altına inilir ya da yüzeye çıkılır.`);
    if (to === from) return fail('Zaten orada.');
    const left = speedHexes({ ...actor, burrowed: true }, state) - actor.movementUsed;
    const digCost = dikeyHexes(Math.abs(to - from), 1, state);
    if (left < digCost) return fail('Kazma hareketi kalmadı.');
    const cellWhy = verticalCellProblem(state, actor, from, to);
    if (cellWhy) return fail(cellWhy);
    const ev: BattleEvent = { type: 'altitude_changed', targetId: actor.id, altitudeFt: to, label: to < 0 ? 'kazarak yer altına indi' : 'yüzeye çıktı', cost: digCost, byId: actor.id, gentle: false, ...(to < 0 ? { burrow: true as const } : {}) };
    return finish(state, [ev]);
  }
  if (!inWater(state, actor) || (to >= 0 && from >= 0)) return null;
  if (to > 0) return fail('Sudan yukarı yalnız yüzeye (0 ft) çıkılır.');
  if (to < -DIVE_MAX_FT) return fail(`Su en çok ${DIVE_MAX_FT} ft derin (bu haritada derinlik verisi yok; varsayılan).`);
  if (to === from) return fail('Zaten o derinlikte.');
  const cost = dikeyHexes(Math.abs(to - from), hasSwimSpeed(actor, state) ? 1 : SWIM_FACTOR, state);
  if (actor.movementUsed + cost > speedHexes(actor, state)) return fail(`Yeterli hareket yok (${Math.abs(to - from)} ft yüzme = ${cost} altıgen).`);
  const cellWhy = verticalCellProblem(state, actor, from, to);
  if (cellWhy) return fail(cellWhy);
  const ev: BattleEvent = { type: 'altitude_changed', targetId: actor.id, altitudeFt: to, label: to < from ? `daldı (${-to} ft)` : to === 0 ? 'yüzeye çıktı' : `yükseldi (${-to} ft derinlik)`, cost, byId: actor.id, gentle: false };
  const opportunity = verticalOpportunity();
  if (rng && opportunity) {
    const oa = opportunity(state, actor.id, { from: pos, to: pos, fromAlt: from, toAlt: to }, rng);
    if ((applyEvents(state, oa).combatants[actor.id]?.hp ?? 0) <= 0) return finish(state, oa);
    return finish(state, [...oa, ev]);
  }
  return finish(state, [ev]);
}

/**
 * Kuyruk K71c (sürüm 58+): dikey hareketin hücre sorunu (yoksa null): varış bandı başka bir yaratığın hücresine çakışmaz;
 * geçilen düzeylerde düşman hücresi yoktur (dost hücresinden geçilir, durulmaz).
 */
export function verticalCellProblem(state: BattleState, t: Combatant, from: number, to: number): string | null {
  if (!t.pos) return null;
  const hexes = bodyAt(state, t, t.pos);
  const dest = bandOf(t, to);
  const lo = Math.min(bandOf(t, from).lo, dest.lo);
  const hi = Math.max(bandOf(t, from).hi, dest.hi);
  for (const c of Object.values(state.combatants)) {
    if (c.id === t.id || !c.pos || c.summon?.noSpace || !isTargetable(c) || !hexes.some((h) => covers(state, c, h))) continue;
    // Kuyruk MB3 (69+): bineğinin üstündeki binici hücre kaplamaz (bineğin dikey hareketini, dalışını tıkamaz).
    if (c.riding && binekMb3On(state) && seatedRider(state, c)) continue;
    const b = dolulukBandi(c);
    if (bandsOverlap(b, dest)) return `Hücre dolu: ${c.name} (${b.lo * 5}–${b.hi * 5 + 5} ft).`;
    if (c.side !== t.side && bandsOverlap(b, { lo, hi })) return `${c.name} yolda: düşmanın hücresinden geçilmez.`;
  }
  return null;
}

/** Kuyruk K72 (sürüm 60+): dikey harekette döşeme sorunu (yoksa null). */
export function slabProblem(state: BattleState, t: Combatant, from: number, to: number): string | null {
  if (!t.pos || !katlarOf(state).length) return null;
  if (slabBetween(state, t.pos, from, to)) return 'Arada kat döşemesi var: katlar arası yalnız merdiven ya da delikten.';
  // Kuyruk MB3 (69+, B11 ⚠): binicisi üstündeki binekte yığın boyu (binek + binicinin boyu).
  const top = to + govdeBoyFt(t) + (t.rider ? riderStackFt(state, t) : 0);
  for (const f of slabsAt(state, t.pos)) if (to < f && f < top) return `Döşemenin içinde durulmaz (${f} ft).`;
  return null;
}

/** Kuyruk K72 (sürüm 60+): merdivende kat değiştirme: zemin ve merdivenin bağladığı döşemeler arası, 5 ft = 1 altıgen. */
function stairsMove(state: BattleState, actor: Combatant, from: number, to: number): CommandResult {
  const pos = actor.pos as Offset;
  const levels = [0, ...stairsAt(state, pos)];
  if (!levels.includes(to)) return fail(`Merdiven yalnız şu yüksekliklere çıkar: ${levels.join(', ')} ft.`);
  if (!levels.includes(from) && !standingOn(state, actor) && from !== 0) return fail('Merdivenden yalnız bir kattan öbürüne geçilir.');
  const cost = dikeyHexes(Math.abs(to - from), 1, state);
  if (actor.movementUsed + cost > speedHexes(actor, state)) return fail(`Yeterli hareket yok (${Math.abs(to - from)} ft merdiven = ${cost} altıgen).`);
  const cellWhy = cellsOn(state) ? verticalCellProblem(state, actor, from, to) : null;
  if (cellWhy) return fail(cellWhy);
  return finish(state, [{ type: 'altitude_changed', targetId: actor.id, altitudeFt: to, label: to > from ? 'merdivenden çıktı' : 'merdivenden indi', cost, byId: actor.id, gentle: false, ...(to > 0 ? { stand: true as const } : {}) }]);
}

/** Kuyruk K68b: tırmanma hızıyla duvarda yukarı/aşağı (hareketten öder). */
function climbMove(state: BattleState, actor: Combatant, from: number, to: number): CommandResult {
  if (!actor.pos) return fail('Hedef bulunamadı.');
  if (from < 0) return fail('Yarıktan çıkmak için yarık tırmanışını kullan.');
  if (!climberHolds(state, { ...actor, altitudeFt: to })) {
    if (actor.conditions.includes('Prone') || isIncapacitated(actor.conditions) || speedZero(actor.conditions) || effectSpeedZero(actor)) return fail('Tırmanamaz: hızı 0, Prone ya da Incapacitated.');
    if (to > 0) return fail('Tırmanmak için duvara (engel ya da harita kenarı) bitişik ol.');
  }
  if (from <= 0 && !nearWall(state, actor)) return fail('Tırmanmak için duvara (engel ya da harita kenarı) bitişik ol.');
  if (from > 0 && !nearWall(state, actor)) return fail('İnmek için duvara bitişik ol (tavanın ortasından inilmez).');
  const cap = climbCapFt(state, actor);
  if (to > cap) return fail(ceilingOver(state, actor) === null ? `Duvar boyu ${cap} ft: daha yükseğe tırmanılmaz.` : `Tavan ${ceilingOver(state, actor)} ft: en çok ${cap} ft tırmanılır.`);
  const d = Math.abs(to - from);
  const cost = dikeyHexes(d, 1, state);
  if (actor.movementUsed + cost > speedHexes(actor, state)) return fail(`Yeterli hareket yok (${d} ft tırmanma = ${cost} altıgen).`);
  return finish(state, [{ type: 'altitude_changed', targetId: actor.id, altitudeFt: to, label: to > from ? 'Tırmanma' : 'İniş (tırmanarak)', cost, byId: actor.id, gentle: false, ...(to > 0 ? { climb: true as const } : {}) }]);
}

/** Levitate yükselmesi (büyü yapılınca): etkiyi alan hedef `cmd.altitudeFt` (yoksa 20 ft) yükselir. */
export function levitateRiseEvents(state: BattleState, events: BattleEvent[], wanted?: number): BattleEvent[] {
  if (!altitudeOn(state)) return [];
  const ft = Math.max(ALT.stepFt, Math.min(ALT.levitateRiseFt, Math.round((wanted ?? ALT.levitateRiseFt) / 5) * 5));
  return events.flatMap((e): BattleEvent[] => {
    const c = e.type === 'effect_added' && e.effect.levitate ? state.combatants[e.targetId] : undefined;
    if (!c || e.type !== 'effect_added') return [];
    // Kuyruk K68b (sürüm 52): tavana dek (tavan − boy). Kuyruk K72 (sürüm 60+): üstteki kat döşemesine dek.
    const slab = c.pos ? slabAbove(state, c.pos, altitudeOf(c)) : null;
    const cap = slab === null ? altitudeCapFt(state, c) : Math.min(altitudeCapFt(state, c), Math.max(0, Math.floor((slab - govdeBoyFt(c)) / ALT.stepFt) * ALT.stepFt));
    const to = Math.max(altitudeOf(c), Math.min(ft, cap));
    return to === altitudeOf(c) && ceilingOver(state, c) !== null ? []
      : [{ type: 'altitude_changed', targetId: e.targetId, altitudeFt: to, label: 'Levitate', byId: e.effect.sourceId, gentle: true }];
  });
}

/**
 * Uçan yaratık havada kalabiliyor mu (Fly, uçuş hızı; Prone/Incapacitated/hızı 0 düşürür; Levitate her zaman).
 * Kuyruk K68b (sürüm 52): tırmanma hızı olan duvara bitişikken ya da tavana değerken tutunur.
 */
function staysUp(state: BattleState, c: Combatant): boolean {
  if (levitateOn(c)) return true;
  // Kuyruk K72 (sürüm 60+): duruş yüzeyinde (sur tepesi, kat döşemesi) durur; Prone olsa da düşmez.
  if (standingOn(state, c)) return true;
  // Kuyruk K71b (sürüm 57+): tırmanma hızı olmayan duvardaki tırmanıcı, bitişik tırmanılabilir yüzey (tepesi irtifası kadar) varken tutunur.
  if (climbingAloft(c)) return climberHolds(state, c) || (climbOn(state) && !climbs(c, state) && dexClimberHolds(state, c));
  if (!isAirborne(c)) return false;
  if (flySpeed(c) <= 0) return !!c.effects?.some((e) => e.airborne);
  // Görev WS91 (91+; SRD s. 183 "Flying": "You can stay aloft in those circumstances if you can hover"): Hover'lı canavar.
  if (shape91On(state) && c.hp > 0 && c.traits?.includes('hover')) return true;
  // KUCUK-MOTOR 2 (199+): aura hızı 0 yaptıysa (Korku Aurası) havada kalamaz.
  return !c.conditions.includes('Prone') && !isIncapacitated(c.conditions) && !speedZero(c.conditions) && !c.auraHizSifir;
}

// Komut sonu: düşüş, süzülerek iniş, nesnenin inişi.
registerCommandEnd((before, next, _events, _cmd, rng: Rng) => {
  if (!altitudeOn(next)) return [];
  const out: BattleEvent[] = [];
  let s = next;
  // Kuyruk MB3 (69+, B12): düşecek bineğin binicisi ayrı düşer (önce bineğin 5 ft içine iner, sonra aşağıdaki döngüde kendi
  // düşmesi: ayrı hasar, ayrı düşme tepkileri). Levitate biten binek süzülerek inerse binici üstünde kalır.
  if (binekMb3On(next)) {
    for (const r0 of Object.values(next.combatants)) {
      if (!r0.riding) continue;
      const r = s.combatants[r0.id] as Combatant;
      const m = s.combatants[r0.riding];
      if (!m?.pos || !seatedRider(s, r) || altitudeOf(m) <= 0 || staysUp(s, m)) continue;
      if (m.altitudeGentle || levitateOn(before.combatants[m.id])) continue;
      const evs: BattleEvent[] = [{ type: 'dismounted', actorId: r.id, at: fallOffSpot(s, m.pos, m) ?? m.pos, cost: 0, fell: true }];
      out.push(...evs); s = applyEvents(s, evs);
    }
  }
  for (const c0 of Object.values(next.combatants)) {
    let c = s.combatants[c0.id] as Combatant;
    // Kuyruk MB1 (68+): bineğinin üstündeki binici bineğin irtifasını izler (düşmez, kırpılmaz).
    if (c?.riding && seatedRider(s, c)) continue;
    // Kuyruk K66a: eksi irtifa (yarığın içi) düşüş değil.
    if (altitudeOf(c) <= 0) continue;
    // Kuyruk K68b (sürüm 52): tavanın üstündeki irtifa (boy büyüdü, tavanlı haritaya gelindi) tavana kırpılır (hasarsız).
    // Kuyruk K71c (sürüm 58+): açık gökte de uçuş üst sınırına (tırmanan hariç: duvar boyu kendi sınırı).
    const openSky = ceilingOver(s, c) === null;
    const cap = openSky && !(cellsOn(s) && !climbingAloft(c)) ? null : altitudeCapFt(s, c);
    if (cap !== null && altitudeOf(c) > cap) {
      const evs: BattleEvent[] = [{ type: 'altitude_changed', targetId: c.id, altitudeFt: cap, label: openSky ? `uçuş üst sınırı (${cap} ft)` : `tavan (${ceilingOver(s, c)} ft)` }];
      out.push(...evs); s = applyEvents(s, evs);
      c = s.combatants[c0.id] as Combatant;
      if (cap <= 0) continue;
    }
    if (staysUp(s, c)) continue;
    const feet = altitudeOf(c);
    // Levitate bitti (önceki durumda vardı): süzülerek iner.
    if (c.altitudeGentle || levitateOn(before.combatants[c.id])) {
      // Kuyruk K68a (sürüm 52): yarığın üstündeyse dibine süzülür (hasarsız, Prone yok; SRD "floats gently to the ground").
      const pit = ruleVersion(next) >= 52 && c.pos ? fissureDepthAt(s, c.pos) : 0;
      // Kuyruk K72 (sürüm 60+): alttaki en yüksek duruş yüzeyine (kat döşemesi, sur tepesi) süzülür.
      const floorFt = !pit && c.pos && k72On(s) ? landingFt(s, c.pos, feet) : 0;
      const evs: BattleEvent[] = [{ type: 'altitude_changed', targetId: c.id, altitudeFt: pit ? -pit : floorFt, label: pit ? `Levitate bitti (süzülerek yarığın dibine, ${pit} ft)` : 'Levitate bitti (süzülerek iniş)', ...(floorFt > 0 ? { stand: true as const } : {}) }];
      out.push(...evs); s = applyEvents(s, evs);
      continue;
    }
    // Kuyruk K71b (sürüm 57+): tek düşme işlevi.
    const fr = climbOn(s) ? null : fallReactions(s, c.id, feet, rng);
    // Kuyruk K72 (sürüm 60+): alttaki en yüksek duruş yüzeyine (alt kat döşemesi, sur tepesi) iner.
    const land = c.pos && k72On(s) ? landingFt(s, c.pos, feet) : 0;
    const evs: BattleEvent[] = fr ? [...fr.events, { type: 'altitude_changed', targetId: c.id, altitudeFt: 0, label: 'düştü' },
      ...(c.pos ? [fallEffect(s.combatants[c.id] as Combatant, feet, rng, fr)] : [])]
      : c.pos ? fall(s, c.id, feet - land, 'irtifa', rng, { altitudeTo: land }) : [{ type: 'altitude_changed', targetId: c.id, altitudeFt: 0, label: 'düştü' }];
    out.push(...evs); s = applyEvents(s, evs);
  }
  // Levitate'li nesne: yapanın Levitate konsantrasyonu bittiyse iner.
  const lev = buyuKimlikle('levitate')?.name ?? 'Levitate';
  for (const o of s.map?.objects ?? []) {
    if (!o.levitatedBy) continue;
    if (s.combatants[o.levitatedBy]?.concentration?.spell === lev) continue;
    const evs: BattleEvent[] = [{ type: 'altitude_changed', objectId: o.id, altitudeFt: 0, label: 'Levitate bitti' }, { type: 'object_changed', objectId: o.id, label: 'Levitate bitti', levitatedBy: null }];
    out.push(...evs); s = applyEvents(s, evs);
  }
  return out;
});
