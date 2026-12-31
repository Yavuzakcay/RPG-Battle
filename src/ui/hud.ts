/** Harita üstü arayüzün (HUD) saf yardımcıları: yüzen menü ve balon yerleşimi, parlayan hedefler. */
import { crossProbe } from './crossTarget';
import { freeShapeArea, freeShapeFor, freeShapeOf, pathProblem, scaleFreeShape, wallPathOf } from '../battle/freeShape';
import { fissureHexes, fissureProblem } from '../battle/fissure';
import { beadsOf, beadThrowLanding, touchableBeads } from '../battle/bead';
import { DANCE_COMBINED, danceMax, danceMoveHexes, danceProblem } from '../battle/danceLights';
import { breathOf } from '../battle/breath';
import { spells, type Spell } from '../data';
import type { SpellMechanics } from '../data/types';
import { execute, type BattleState, type Combatant, type Command } from '../battle';
import { summonDef } from '../battle/summons';
import { axialToOffset, isInside, offsetToAxial, withinRange, type Offset } from '../rules/hex';
import { ftToHex, hexToFt, type HexScaleSrc } from '../rules/hexScale';
import { areaHealTargets, monsterAreaOf, pickArea, type AreaPick, type AreaTargetSpec } from '../battle/areaAttack';
import { herZayiflikTetikler, sarjBekler } from '../battle/nefesKip';
import { attackLabel } from './attackLabel';
import { mechanicsAt } from '../battle/spellVersion';
import { hedefIster, nisanAlani, nisanIster } from '../battle/hedefSor';
import { ruleVersion } from '../battle/ruleVersion';
import { whirlpoolCast } from '../battle/girdap';
import { GIRDAP_SECENEK } from '../battle/girdapSurum';
import { contextFor } from './session';
import { attackChoices, isAreaSpell, type AttackChoice } from './mapView';
import { teleportHexes } from '../battle/teleport';
import { freeCast } from '../battle/economy';
import { globalRule } from '../battle/ruleControl';
import { airCenterProblem, airSpanFt, cylinderHeightFt, inAirSpan } from '../battle/airArea';
import { cloudOf, cloudPointProblem, stormSourceOf } from '../battle/cloud';
import { uzak166 } from '../battle/mesafe166';

export interface Point {
  x: number;
  y: number;
}
export interface Box {
  w: number;
  h: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Jetonun çevresine dizilen düğmelerin merkezleri (px). Düğmeler, sahnenin içinde kalan açılar
 * arasından jetondan ortaya bakan yöne en yakın yaya, birbirine değmeyecek aralıkla dizilir;
 * böylece kenara yakın jetonda menü sığacak tarafa açılır. Yay sığmazsa yarıçap büyütülür.
 * Hiçbir yarıçap yetmezse düğmeler sahnenin içine itilir.
 */
export function radialLayout(token: Point, count: number, box: Box, radius: number, button: number): Point[] {
  const toCenter = Math.atan2(box.h / 2 - token.y, box.w / 2 - token.x);
  const half = button / 2 + 2;
  const STEP = Math.PI / 90;
  const N = 180;
  const at = (a: number, r: number): Point => ({ x: token.x + r * Math.cos(a), y: token.y + r * Math.sin(a) });
  const fits = (p: Point) => p.x >= half && p.x <= box.w - half && p.y >= half && p.y <= box.h - half;
  for (let r = radius; r <= radius * 4; r += 6) {
    const gap = 2 * Math.asin(Math.min(1, (button + 6) / (2 * r)));
    const spread = gap * (count - 1);
    if (gap * count > 2 * Math.PI) continue; // tam çemberde ilk ve son düğme çakışır
    const ok = Array.from({ length: N }, (_, i) => fits(at(toCenter + (i - N / 2) * STEP, r)));
    // Ortaya bakan yöne en yakın, yeterince uzun sığan aralığı ara (i: yayın başlangıcı).
    let best: number | null = null;
    const need = Math.ceil(spread / STEP);
    for (let i = 0; i + need < N; i++) {
      let all = true;
      for (let k = i; k <= i + need && all; k++) all = ok[k] as boolean;
      if (!all) continue;
      const mid = toCenter + (i + need / 2 - N / 2) * STEP;
      if (best === null || Math.abs(mid - toCenter) < Math.abs(best - toCenter)) best = mid;
    }
    if (best !== null) {
      return Array.from({ length: count }, (_, i) => at(best - spread / 2 + gap * i, r));
    }
  }
  // Tek yay sığmıyor (çok düğme, kenardaki jeton): iç içe halkalara, ortaya bakan yöne yakın
  // ve birbirine değmeyen yerlere sırayla yerleştir.
  const cands: Array<{ p: Point; ring: number; turn: number }> = [];
  for (let ring = 0; ring < 6; ring++) {
    const r = radius + ring * (button + 6);
    const step = 2 * Math.asin(Math.min(1, (button + 6) / (2 * r)));
    for (let k = 0; k * step < 2 * Math.PI; k++) {
      for (const sign of k === 0 ? [1] : [1, -1]) {
        const p = at(toCenter + sign * k * step, r);
        if (fits(p)) cands.push({ p, ring, turn: k * step });
      }
    }
  }
  cands.sort((x, y) => x.ring - y.ring || x.turn - y.turn);
  const picked: Point[] = [];
  for (const c of cands) {
    if (picked.length === count) break;
    if (picked.every((q) => Math.hypot(q.x - c.p.x, q.y - c.p.y) >= button + 4)) picked.push(c.p);
  }
  // Sahne gerçekten küçükse kalanlar kenara (son çare).
  for (let i = picked.length; i < count; i++) {
    const p = at(toCenter - Math.PI / 2 + (Math.PI * i) / Math.max(1, count - 1), radius);
    picked.push({ x: clamp(p.x, half, box.w - half), y: clamp(p.y, half, box.h - half) });
  }
  return picked;
}

/** Balonun sol üst köşesi (px): çapanın sağında, sığmazsa solunda; dikeyde sahnenin içinde. */
export function bubbleAt(anchor: Point, size: Box, box: Box, gap = 12): Point {
  const right = anchor.x + gap;
  const x = right + size.w <= box.w ? right : Math.max(0, anchor.x - gap - size.w);
  return { x, y: clamp(anchor.y - size.h / 2, 0, Math.max(0, box.h - size.h)) };
}

/** Saldırı seçenekleri (silah, canavar saldırısı, Multiattack) ve büyü seçenekleri ayrı. */
export const isSpellChoice = (c: AttackChoice) => c.id.startsWith('s-');

/** "Saldır" kipinde: en az bir saldırıyla vurulabilecek yaratıklar (Görev OYUNCU-HEDEF-DOST: dost da; dokununca onay). Sivil hariç. */
export function attackTargets(state: BattleState, actorId: string): string[] {
  const side = state.combatants[actorId]?.side;
  return Object.values(state.combatants)
    .filter((c) => c.id !== actorId && (c.side !== side || !c.civilian))
    .filter((c) => attackChoices(state, actorId, c.id).some((ch) => !isSpellChoice(ch) && ch.command))
    .map((c) => c.id);
}

/**
 * Tek hedefli büyünün yapılabileceği hedefler. Görev B93: seçili Metamagic (Distant Spell) motorun menziliyle: temel menzil
 * dışındaki hedef, komut seçenekleriyle kuru çalıştırmada geçiyorsa eklenir.
 */
export function spellTargets(state: BattleState, actorId: string, spellName: string, metamagic?: string[]): string[] {
  const base = Object.values(state.combatants)
    .filter((c) => attackChoices(state, actorId, c.id).some((ch) => ch.id === `s-${spellName}` && ch.command))
    .map((c) => c.id);
  if (!metamagic?.includes('distant')) return base;
  const ctx = { playerId: state.combatants[actorId]?.ownerId ?? 'gm', isGm: true };
  const far = Object.values(state.combatants).filter((c) => !base.includes(c.id)
    && execute(state, { type: 'cast_spell', actorId, spellName, targetId: c.id, metamagic }, ctx, () => 0.5).ok).map((c) => c.id);
  return [...base, ...far];
}

/** Görev B93: Distant Spell menzili (motorla aynı: 5+ ft iki katı, dokunuş 30 ft, kendinden değişmez). */
export const distantRange = (rangeFt: number, metamagic?: string[]): number =>
  (metamagic?.includes('distant') && rangeFt > 0 ? (rangeFt <= 5 ? 30 : rangeFt * 2) : rangeFt);

/** Büyü listesi: tek hedefli, alan ve elle uygulanan (hedefsiz) büyüler. */
export function spellMenu(actor: Combatant): Array<{ spell: Spell; kind: 'target' | 'area' | 'self' | 'effect' | 'summon' | 'teleport' }> {
  return actor.spellNames
    .map((n) => spells.find((s) => s.name === n))
    .filter((s): s is Spell => s !== undefined)
    // Tepki büyüleri menüde yok: tetik olunca sorulur (Görev R1).
    .filter((s) => s.castingTime !== 'reaction')
    // Ritüel (Find Familiar) savaşta yapılmaz: kurulumda (Görev R3).
    .filter((s) => s.castingTime !== 'ritual')
    // Kuyruk G6: savaş dışı ilan edilen büyüler savaş listesinde yok (kartta savaş dışı + Game Master notu).
    .filter((s) => !s.mechanics.battleHidden)
    .map((spell) => ({
      spell,
      kind: isAreaSpell(spell) ? 'area' as const
        // Çağırma büyüsü (Find Steed, Summon Dragon; Görev R3): yer ve tür seçimi.
        : spell.mechanics.kind === 'summon' ? 'summon' as const
        // Işınlanma (Misty Step; Görev S1): hedef altıgen seçimi.
        : spell.mechanics.kind === 'teleport' ? 'teleport' as const
        // Etki büyüsü (Bless, Bane, Guidance…; Görev R2): çoklu hedef ve seçim kipinde.
        // Görev B1: çok hedefli iyileştirme (Mass Healing Word) de çoklu hedef kipinde.
        : spell.mechanics.kind === 'effect' || spell.mechanics.healTargets ? 'effect' as const
        // Görev HEDEF-SOR: Power Word Stun, Kill ve Heal hedef sorar.
        : hedefIster(spell) ? 'target' as const
        : spell.mechanics.kind === 'utility' || spell.mechanics.revive === 'revive' || (spell.mechanics.kind === 'buff' && !spell.mechanics.ward) ? 'self' as const : 'target' as const,
    }));
}

/**
 * Görev HEDEF-SOR: büyü menüsünde dokununca hedef, altıgen ya da seçim sorulmadan hemen yapılan büyü mü (menünün öteki dalları sorar).
 * Kilit testi (`src/ui/hedefSorKilit.test.ts`): böyle yapılan hiçbir büyü yuva harcayıp etkisiz kalmaz.
 */
export function hemenYapilir(state: BattleState, spell: Spell, kind: ReturnType<typeof spellMenu>[number]['kind']): boolean {
  const m = spell.mechanics as SpellMechanics & { wish?: boolean };
  return kind === 'self' && !danceMax(state, spell) && !mechanicsAt(state, spell).zone?.cage && !whirlpoolCast(state, spell)
    && !(m.upgrade?.terraform && globalRule(state, 'spellsK19')) && !(m.wish && globalRule(state, 'spells69'));
}

/** Büyünün atılabileceği slot seviyeleri (büyü seviyesi ve üstü, dolu olanlar), küçükten büyüğe. */
export function slotChoices(actor: Combatant, spell: Spell): number[] {
  if (spell.level === 0) return [];
  return actor.spellSlots.map((n, i) => (n > 0 && i + 1 >= spell.level ? i + 1 : 0)).filter((l) => l > 0);
}

/**
 * SD7: tamamen savaş dışı büyü (`offCombat`: etkisi yok, Game Master anlatır) savaş büyü menüsünde görünmez; karakter ekranı, oluşturucu
 * ve büyü defterinde "savaş dışı" etiketiyle durur. Savaşta çalışan kolu olan büyüler (arazi dönüştürme, koruma alanı, binek, diriltme,
 * etki/çağırma/ışınlanma, alan) savaş dışı sayılmaz.
 */
const COMBAT_ARMS = ['upgrade', 'combatIfCast', 'k64', 'mb7', 'revive', 'zone', 'effect', 'teleport', 'summon', 'healTargets'];
export const offCombatOnly = (spell: Spell, m: SpellMechanics = spell.mechanics): boolean =>
  !!m.offCombat && !spell.area && !COMBAT_ARMS.some((k) => (m as unknown as Record<string, unknown>)[k] !== undefined);

/**
 * Control Water seçim menüsü: girdap savaşta açıkken (sürüm 84 + `controlWaterWhirlpool`) dört seçenek (Whirlpool savaşta, diğer
 * üçü Game Master notu); yoksa Kuyruk 19 arazi dönüştürmesinin üçü. Control Water değilse boş.
 */
export function waterChoices(state: Pick<BattleState, 'map' | 'kuralSurumu'>, spell: Spell): string[] {
  if (whirlpoolCast(state, spell)) return [...GIRDAP_SECENEK];
  return spell.mechanics.upgrade?.terraform?.mode === 'controlWater' ? ['whirlpool', 'flood', 'part'] : [];
}

/** Büyü slotu var mı (cantrip her zaman). */
export function hasSlotFor(actor: Combatant, spell: Spell): boolean {
  // F1: slotsuz kullanım hakkı kalan büyü (Magic Initiate, Favored Enemy…) slot olmadan da yapılabilir.
  return spell.level === 0 || actor.spellSlots.some((n, i) => i + 1 >= spell.level && n > 0) || freeCast(actor, spell.name);
}

/** F1: büyü menüsü işareti: Magic Initiate'in "bir kez, slotsuz" hakkı kaldıysa. */
export function onceFree(actor: Combatant, spell: Spell): boolean {
  const id = actor.freeSpells?.[spell.name];
  return spell.level > 0 && !!id && (actor.resources[id] ?? 0) > 0;
}

/**
 * Etki büyüsünün tek tek seçilebilecek hedefleri (Görev R2): motorda zarsız denenerek (dost ya da düşman, menzil).
 */
/** `secim`: Wish'te kopyalanacak büyü (hedefler ona göre). */
export function effectTargets(state: BattleState, actorId: string, spell: Spell, secim?: string | null): string[] {
  const choice = secim ?? spell.mechanics.effect?.choices?.[0];
  // Görev OYUNCU-HEDEF-DOST: karşı taraf da (onaylı `crossSide`; "willing" büyüler motorda reddedilir).
  return Object.values(state.combatants)
    .filter((c) => crossProbe(state, actorId, { type: 'cast_spell', actorId, spellName: spell.name, targetIds: [c.id], ...(choice ? { choice } : {}) }) !== null)
    .map((c) => c.id);
}

/** Çağırma büyüsünün yapılabileceği altıgenler (Görev R3): menzil içinde, motorda zarsız denenerek. */
/** Işınlanılabilecek altıgenler (Görev S1; Misty Step). */
export function teleportTargets(state: BattleState, actorId: string, spell: Spell): Offset[] {
  const actor = state.combatants[actorId];
  return actor && spell.mechanics.teleport ? teleportHexes(state, actor, spell.mechanics.teleport) : [];
}

/** Görev K3: özelliğin ışınlanma hedefleri (Cloud's Jaunt). */
export function featureTeleportHexes(state: BattleState, actorId: string, featureKey: string): Offset[] {
  const actor = state.combatants[actorId];
  const e = actor?.features?.find((f) => f.key === featureKey)?.effect;
  if (actor && e?.kind === 'landsAid' && actor.pos && state.map) {
    // Görev DRUID: Land's Aid: menzildeki her altıgen (nokta seçimi).
    const out: Offset[] = [];
    for (let row = 0; row < state.map.tiles.length; row++) {
      for (let col = 0; col < (state.map.tiles[row]?.length ?? 0); col++) {
        if (hexToFt(uzak166(state, actor, { col, row }), state) <= e.rangeFt) out.push({ col, row });
      }
    }
    return out;
  }
  // Kuyruk 19 (Epic Boon): Blink Steps 30 ft ışınlanma.
  if (actor && e?.kind === 'blinkStep') return teleportHexes(state, actor, { rangeFt: e.rangeFt, sight: true });
  return actor && e?.kind === 'teleport' ? teleportHexes(state, actor, e) : [];
}

export function summonHexes(state: BattleState, actorId: string, spell: Spell, choice?: string | null): Offset[] {
  const actor = state.combatants[actorId];
  const def = summonDef(spell.id);
  if (!actor?.pos || !def || !state.map) return [];
  const out: Offset[] = [];
  const rows = state.map.tiles.length;
  const cols = state.map.tiles[0]?.length ?? 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const at = { col, row };
      if (hexToFt(uzak166(state, actor, at), state) > def.rangeFt) continue;
      const cmd: Command = { type: 'cast_spell', actorId, spellName: spell.name, targetHex: at, ...(choice ? { choice } : {}) };
      if (execute(state, cmd, contextFor(state, actorId), () => 0.5).ok) out.push(at);
    }
  }
  return out;
}

/**
 * Alan eylemi (Görev R4): alan büyüsü, canavarın alanlı saldırısı (nefes, koni, çizgi…) ya da Dragonborn nefesi.
 * Önizleme ve onaylanacak komut aynı veriden (motorun `pickArea`'sı: menzil, görüş, siper).
 */
export type AreaAct = { kind: 'spell'; spell: Spell } | { kind: 'monster'; index: number; /** Saldıran sıradaki yaratık değilse kimliği (kontrollü binek). */ by?: string } | { kind: 'breath'; shape: 'cone' | 'line' }
  /** Kuyruk K66a: Earthquake yarığı yerleştirme (`zoneId` Earthquake alanı; yön `choice` `fissure:<0–5>`). */
  | { kind: 'fissure'; zoneId: string }
  /** Kuyruk K67b: Dancing Lights ışıklarını ayrı ayrı taşıma (`count` ışık sayısı; bonus eylem). */
  | { kind: 'danceMove'; zoneId: string; count: number }
  /** Kuyruk K62-ACIK: Delayed Blast Fireball boncuğunu fırlatma (`zoneId` boncuk alanı; dokunma DEX save'i motorda). */
  | { kind: 'bead'; zoneId: string }
  /** Görev UC-ALT-SINIF: kendinden çıkan alanı olan sınıf gücü (Geri Kusma). */
  | { kind: 'feature'; key: string; label: string; spec: AreaTargetSpec };

/** Kuyruk K57: alan büyüsünün savaşın kural sürümündeki nokta sayısı (Meteor Swarm 4; çoğu büyüde 1). */
export function areaPointCount(state: BattleState, act: AreaAct | null, choice?: string | null, wallShape?: string | null): number {
  if (act?.kind === 'danceMove') return act.count;
  if (act?.kind !== 'spell') return 1;
  const m = mechanicsAt(state, act.spell);
  // Kuyruk K67b (sürüm 51, Dancing Lights): en çok 4 ayrı ışık; birleşik biçim tek nokta.
  if (danceMax(state, act.spell)) return choice === DANCE_COMBINED ? 1 : danceMax(state, act.spell);
  // Kuyruk K65a (sürüm 49, Fire Storm `freeShape`): serbest şekil, altıgen altıgen (en çok `maxHexes`; K65b Forcecage seçime göre).
  if (m.freeShape) return freeShapeFor(scaleFreeShape(m.freeShape, state), choice).maxHexes;
  // Kuyruk S2 (sürüm 41, Wind Wall `wallPath`): serbest duvar yolu, altıgen altıgen. K65c: panelli duvarlarda (`pathRules`)
  // yol yalnızca "Yol" seçilince (düz, yay, kubbe/küre K62 gibi).
  if (m.pathRules && wallShape !== 'path') return 1;
  return Math.max(1, m.multiPoint ?? (ruleVersion(state) >= 41 ? wallPathOf(m, state) ?? 1 : 1));
}

/** Kuyruk K67a (sürüm 51): büyünün ışığı (ft): parlak ve ek loş (yoksa null). Alanın kendisi parlaksa (Daylight) alan boyu. */
export function spellLightFt(state: BattleState, spell: Spell): { bright: number; dim: number } | null {
  if (ruleVersion(state) < 51) return null;
  const m = mechanicsAt(state, spell);
  // Kuyruk K67b: büyücüdeki ışık (Flame Blade, Produce Flame), isabetteki (Starry Wisp), hedefin ışığı (Shining Smite),
  // yalnız loş silindir (Moonbeam: alanın kendisi).
  if (m.selfLightDim) return { bright: hexToFt(m.selfLight ?? 0, state), dim: hexToFt(m.selfLightDim, state) };
  if (m.afterHit?.lightDim) return { bright: 0, dim: hexToFt(m.afterHit.lightDim, state) };
  if (m.wardLight !== undefined) return { bright: hexToFt(m.wardLight, state), dim: 0 };
  if (m.zone && m.zone.light === undefined && m.zone.lightDim === 0) return { bright: 0, dim: spell.area?.sizeFt ?? 5 };
  const src = [m.effect, m.failEffect, m.zone].find((x) => x && (x as { lightDim?: number }).lightDim) as { light?: number; lightDim?: number } | undefined;
  if (!src?.lightDim) return null;
  const bright = src === m.zone && src.light === 0 ? spell.area?.sizeFt ?? 0 : hexToFt(Math.max(0, src.light ?? 0), state);
  return { bright, dim: hexToFt(src.lightDim, state) };
}

/** Kuyruk K65a: alan büyüsünün serbest şekli (sürüm 49; yoksa undefined). */
export const areaFreeShape = (state: BattleState, act: AreaAct | null, choice?: string | null) => {
  const fs = act?.kind === 'spell' ? freeShapeOf(state, act.spell) : undefined;
  return fs ? freeShapeFor(fs, choice) : undefined;
};

/** Kuyruk K65b: Wind Wall serbest yolu (sürüm 41+; en çok N altıgen) ya da undefined. */
export const areaWallPath = (state: BattleState, act: AreaAct | null, wallShape?: string | null): number | undefined => {
  if (act?.kind !== 'spell' || ruleVersion(state) < 41) return undefined;
  const m = mechanicsAt(state, act.spell);
  return m.pathRules && wallShape !== 'path' ? undefined : wallPathOf(m, state);
};

/** Kuyruk K65c: panelli duvarın serbest yol kuralları (sürüm 49; yoksa undefined). */
export const areaPathRules = (state: BattleState, act: AreaAct | null) => (act?.kind === 'spell' ? mechanicsAt(state, act.spell).pathRules : undefined);

/** Kuyruk S2: alandan altıgen çıkarılabilir mi (Plant Growth). */
export const areaExcludable = (state: BattleState, act: AreaAct | null): boolean =>
  act?.kind === 'spell' && ruleVersion(state) >= 41 && !!mechanicsAt(state, act.spell).excludable;

export function areaActSpec(actor: Combatant, act: AreaAct, metamagic?: string[]): { spec: AreaTargetSpec; rangeFt: number; label: string } | null {
  // Kuyruk K66a: yarık seçicisi (alanı hat belirler; yer tutucu 10 ft çizgi).
  if (act.kind === 'fissure') return { spec: { shape: 'line', sizeFt: 10, origin: 'point', targets: 'all' }, rangeFt: 500, label: 'Earthquake' };
  // Kuyruk K62-ACIK: boncuk fırlatma (inişte 20 ft küre; menzil 40 ft, ölçü boncuktan: önizleme `beadThrowLanding`).
  if (act.kind === 'bead') return { spec: { shape: 'sphere', sizeFt: 20, origin: 'point', targets: 'all' }, rangeFt: 40, label: 'Delayed Blast Fireball' };
  // Kuyruk K67b: ışık taşıma seçicisi (nokta; menzil büyünün).
  if (act.kind === 'danceMove') return { spec: { shape: 'sphere', sizeFt: 5, origin: 'point', targets: 'all' }, rangeFt: spells.find((x) => x.id === 'dancing-lights')?.rangeFt ?? 120, label: 'Dancing Lights' };
  // Kuyruk K65b (Forcecage serbest şekil): alan tanımı yok; seçici için 10 ft küp yer tutucusu (şekli seçim belirler).
  if (act.kind === 'spell' && !act.spell.area && (act.spell.mechanics.zone?.cage || act.spell.mechanics.k62?.zone?.cage)) {
    return { spec: { shape: 'cube', sizeFt: 10, origin: 'point', targets: 'all' }, rangeFt: act.spell.rangeFt, label: act.spell.name };
  }
  // Görev B93: Distant Spell noktadan çıkan alanın menzilini artırır (büyücüden çıkan alanda menzil yok).
  if (act.kind === 'spell') return act.spell.area ? { spec: act.spell.area, rangeFt: act.spell.area.origin === 'self' ? act.spell.rangeFt : distantRange(act.spell.rangeFt, metamagic), label: act.spell.name } : null;
  if (act.kind === 'monster') {
    const a = actor.attacks[act.index];
    return a?.area ? { spec: a.area, rangeFt: a.area.rangeFt ?? 0, label: attackLabel(a) } : null;
  }
  if (act.kind === 'feature') return { spec: act.spec, rangeFt: 0, label: act.label };
  const s = breathOf(actor)?.spec.shapes.find((x) => x.shape === act.shape);
  return s ? { spec: { shape: s.shape, sizeFt: s.sizeFt, origin: 'self', targets: 'all', ...(s.widthFt ? { widthFt: s.widthFt } : {}) }, rangeFt: 0, label: 'Breath Weapon' } : null;
}

export function areaActCommand(actorId: string, act: AreaAct, aim: Offset | null, slotLevel?: number | null, wallShape?: 'arc' | 'ring' | null, choice?: string | null, points?: Offset[], exclude?: Offset[], targetFt?: number): Command {
  // Kuyruk K66a: yarık yerleştirme (`spell_followup`, eylem harcamaz).
  if (act.kind === 'fissure') return { type: 'spell_followup', actorId, targetId: act.zoneId, ...(aim ? { targetHex: aim } : {}), choice: choice ?? 'fissure:0' };
  // Kuyruk K62-ACIK: boncuğa dokun ve fırlat (`spell_followup` `choice: 'bead'`; nişan yoksa yalnız dokunma).
  if (act.kind === 'bead') return { type: 'spell_followup', actorId, targetId: act.zoneId, ...(aim ? { targetHex: aim } : {}), choice: 'bead' };
  // Kuyruk K67b: ışıkları taşı (ilk ışık `targetHex`; birden çoksa hepsi sırayla `targetHexes`).
  if (act.kind === 'danceMove') { const to = points?.[0] ?? aim; return { type: 'spell_followup', actorId, targetId: actorId, ...(to ? { targetHex: to } : {}), ...(points && points.length > 1 ? { targetHexes: points } : {}) }; }
  // Kuyruk S2 (Plant Growth): dışarıda bırakılan altıgenler.
  if (act.kind === 'spell' && exclude?.length && !points?.length) return { ...areaActCommand(actorId, act, aim, slotLevel, wallShape, choice), excludeHexes: exclude } as Command;
  // Kuyruk K57 (Meteor Swarm): çok noktalı alanda ilk nokta `targetHex`, hepsi `targetHexes`.
  if (act.kind === 'spell' && points?.length) return { type: 'cast_spell', actorId, spellName: act.spell.name, targetHex: points[0] as Offset, ...(points.length > 1 ? { targetHexes: points } : {}), ...(slotLevel ? { slotLevel } : {}), ...(choice ? { choice } : {}) };
  // Kuyruk K73c (sürüm 64+): havada merkezli küre/silindir ya da Call Lightning şimşek noktasının yüksekliği.
  if (act.kind === 'spell') return { type: 'cast_spell', actorId, spellName: act.spell.name, ...(aim ? { targetHex: aim } : {}), ...(slotLevel ? { slotLevel } : {}), ...(choice ? { choice } : {}),
    ...(wallShape && act.spell.area?.shape === 'wall' ? { wallShape } : {}), ...(targetFt ? { targetFt } : {}) };
  if (act.kind === 'monster') return { type: 'monster_attack', actorId: act.by ?? actorId, targetId: '', attackIndex: act.index, ...(aim ? { targetHex: aim } : {}) };
  if (act.kind === 'feature') return { type: 'use_feature', actorId, feature: act.key, ...(aim ? { to: aim } : {}) };
  return { type: 'breath_weapon', actorId, shape: act.shape, targetHex: aim ?? { col: 0, row: 0 } };
}

/** Önizleme: kaplanan altıgenler, etkilenecek dostlar ve düşmanlar (motorla aynı), yapılamıyorsa nedeni. */
export function areaActPreview(state: BattleState, actor: Combatant, act: AreaAct, aim: Offset | null, wallShape?: 'arc' | 'ring' | null, points?: Offset[], choice?: string | null, targetFt?: number):
  { hexes: Offset[]; friends: Combatant[]; foes: Combatant[]; error: string | null } {
  const s = areaActSpec(actor, act);
  if (!s) return { hexes: [], friends: [], foes: [], error: null };
  // Kuyruk K73c (sürüm 64+): havada merkezli alan: motorla aynı denetim ve dikey aralık (`airArea.ts`).
  if (targetFt && act.kind === 'spell' && aim && !points?.length) return airPreview(state, actor, act.spell, s, aim, targetFt);
  // Kuyruk K62-ACIK: boncuğun inişi motorla aynı yoldan (`beadThrowLanding`); gösterilen altıgenler patlamanın küresi.
  if (act.kind === 'bead') {
    const z = beadsOf(state).find((x) => x.id === act.zoneId);
    if (!z || !aim) return { hexes: [], friends: [], foes: [], error: z ? null : 'Dokunulacak boncuk yok.' };
    if (!touchableBeads(state, actor).some((x) => x.id === z.id)) return { hexes: [], friends: [], foes: [], error: 'Boncuğa dokunmak için yanında olmalısın.' };
    const { hexes } = beadThrowLanding(state, actor, z, aim);
    const keys = new Set(hexes.map((h) => `${h.col},${h.row}`));
    const on = Object.values(state.combatants).filter((c) => c.hp > 0 && c.pos && keys.has(`${c.pos.col},${c.pos.row}`));
    const friend = (c: Combatant) => c.side === actor.side || c.civilian;
    return { hexes, friends: on.filter(friend), foes: on.filter((c) => !friend(c)), error: null };
  }
  // Kuyruk K66a: yarık önizlemesi motorla aynı denetimden (`fissureProblem`); gösterilen altıgenler yarığa dönecekler.
  if (act.kind === 'fissure') {
    const dir = Number((choice ?? 'fissure:0').slice(8));
    const why = fissureProblem(state, actor, aim, dir);
    if (why || !aim) return { hexes: [], friends: [], foes: [], error: why };
    const hexes = fissureHexes(state, actor, aim, dir);
    const on = Object.values(state.combatants).filter((c) => c.hp > 0 && c.pos && hexes.some((h) => h.col === c.pos?.col && h.row === c.pos?.row));
    const friend = (c: Combatant) => c.side === actor.side || c.civilian;
    return { hexes, friends: on.filter(friend), foes: on.filter((c) => !friend(c)), error: null };
  }
  // Kuyruk K67b (sürüm 51, Dancing Lights): ışık noktaları motorla aynı denetimden (`danceProblem`); gösterilen altıgenler
  // ışıkların loş halkası (aydınlanacak yaratıklar dost/düşman sayılarında).
  if (act.kind === 'danceMove' || (act.kind === 'spell' && danceMax(state, act.spell))) {
    const sp = act.kind === 'spell' ? act.spell : spells.find((x) => x.id === 'dancing-lights');
    if (!sp) return { hexes: [], friends: [], foes: [], error: null };
    const combined = act.kind === 'spell' && choice === DANCE_COMBINED;
    const pts = !combined && points?.length ? points : aim ? [aim] : [];
    if (!pts.length) return { hexes: [], friends: [], foes: [], error: null };
    let lights: Offset[] = pts;
    let why: string | null;
    if (act.kind === 'danceMove') {
      const z = state.map?.zones?.find((x) => x.id === act.zoneId);
      if (pts.length < act.count || !z) return { hexes: pts, friends: [], foes: [], error: null };
      const r = danceMoveHexes(state, actor, { ...sp, mechanics: mechanicsAt(state, sp) }, z, pts[0], act.count > 1 ? pts : undefined);
      why = typeof r === 'string' ? r : null;
      if (typeof r !== 'string') lights = r;
    } else why = danceProblem(state, actor, sp, pts, combined);
    const reach = mechanicsAt(state, sp).zone?.lightDim ?? 2;
    const size = { cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 };
    const keys = new Map<string, Offset>();
    for (const p of lights) for (const h of withinRange(p, reach, size)) if (isInside(h, size)) keys.set(`${h.col},${h.row}`, h);
    const hexes = [...keys.values()];
    const on = Object.values(state.combatants).filter((c) => c.hp > 0 && c.pos && keys.has(`${c.pos.col},${c.pos.row}`));
    const friend = (c: Combatant) => c.side === actor.side || c.civilian;
    return { hexes, friends: on.filter(friend), foes: on.filter((c) => !friend(c)), error: why };
  }
  // Görev HEDEF-SOR (Prismatic Spray, Reverse Gravity): alan ve değdikleri motorla aynı (`hedefSor.ts`).
  if (act.kind === 'spell' && nisanIster(act.spell)) {
    const n = nisanAlani(state, actor, act.spell, aim);
    if ('ok' in n) return { hexes: [], friends: [], foes: [], error: n.error };
    const friend = (c: Combatant) => c.side === actor.side || !!c.civilian;
    return { hexes: n.hexes, friends: n.reached.filter(friend), foes: n.reached.filter((c) => !friend(c)), error: null };
  }
  // Kuyruk K65a (serbest şekil): önizleme motorun `freeShapeArea`'sıyla aynı (sınır, menzil, görüş, tek parça).
  const fs = areaFreeShape(state, act, choice);
  if (fs && act.kind === 'spell') {
    const pick = freeShapeArea(state, actor, act.spell, fs, points?.length ? points : aim ? [aim] : []);
    if ('ok' in pick) return { hexes: points ?? [], friends: [], foes: [], error: pick.error };
    const friend = (c: Combatant) => c.side === actor.side || c.civilian;
    return { hexes: pick.hexes, friends: pick.reached.filter((x) => friend(x.c)).map((x) => x.c), foes: pick.reached.filter((x) => !friend(x.c)).map((x) => x.c), error: null };
  }
  // Kuyruk S2 (Wind Wall serbest yol): önizleme yolun kendisi.
  if (act.kind === 'spell' && points?.length && ruleVersion(state) >= 41 && wallPathOf(mechanicsAt(state, act.spell), state)) {
    // Kuyruk K65b: yolun sorunu motorla aynı denetimden (`pathProblem`).
    const why = pathProblem(state, actor, act.spell, points, wallPathOf(mechanicsAt(state, act.spell), state) as number, mechanicsAt(state, act.spell).pathRules);
    if (why) return { hexes: points, friends: [], foes: [], error: why };
    const on = Object.values(state.combatants).filter((c) => c.hp > 0 && c.pos && points.some((p) => p.col === c.pos?.col && p.row === c.pos?.row));
    const friend = (c: Combatant) => c.side === actor.side || c.civilian;
    return { hexes: points, friends: on.filter(friend), foes: on.filter((c) => !friend(c)), error: null };
  }
  const spec = wallShape && s.spec.shape === 'wall' ? { ...s.spec, bend: wallShape } : s.spec;
  const pick0 = pickArea(state, actor, spec, s.rangeFt, points?.length ? points[0] ?? aim : aim);
  if ('ok' in pick0) return { hexes: [], friends: [], foes: [], error: pick0.error };
  let pick: AreaPick = pick0;
  // Kuyruk K57 (Meteor Swarm): noktaların alanları birleşir, her yaratık bir kez (motorun `executeAreaCast`'ı gibi).
  for (const at of (points ?? []).slice(1)) {
    const p2 = pickArea(state, actor, spec, s.rangeFt, at);
    if ('ok' in p2) return { hexes: [], friends: [], foes: [], error: p2.error };
    const seen = new Set(pick.reached.map((x) => x.c.id));
    const keys = new Set(pick.hexes.map((h) => `${h.col},${h.row}`));
    pick = { ...pick, hexes: [...pick.hexes, ...p2.hexes.filter((h) => !keys.has(`${h.col},${h.row}`))], reached: [...pick.reached, ...p2.reached.filter((x) => !seen.has(x.c.id))] };
  }
  const friend = (c: Combatant) => c.side === actor.side || c.civilian;
  return { hexes: pick.hexes, friends: pick.reached.filter((x) => friend(x.c)).map((x) => x.c), foes: pick.reached.filter((x) => !friend(x.c)).map((x) => x.c), error: null };
}

/** Kuyruk K73c: havada merkezli alanın önizlemesi (motorun `executeAreaCast`/`executeZoneCast` denetimleri ve dikey aralığı). */
function airPreview(state: BattleState, actor: Combatant, spell: Spell, s: NonNullable<ReturnType<typeof areaActSpec>>, aim: Offset, targetFt: number):
  { hexes: Offset[]; friends: Combatant[]; foes: Combatant[]; error: string | null } {
  const m = mechanicsAt(state, spell);
  const cl = m.cloud;
  const why = cl ? cloudPointProblem(state, actor, spell, cl, aim, undefined, !!cloudOf(state, actor, spell), { storm: cloudOf(state, actor, spell) ? null : stormSourceOf(state, actor, m), pointFt: targetFt })
    : airCenterProblem(state, actor, spell.area, spell.rangeFt, aim, targetFt, m.zone ?? undefined);
  const pick = pickArea(state, actor, s.spec, s.rangeFt, aim, 'büyü', cl ? undefined : targetFt);
  if ('ok' in pick) return { hexes: [], friends: [], foes: [], error: pick.error };
  if (why) return { hexes: pick.hexes, friends: [], foes: [], error: why };
  const span = cl ? null : airSpanFt(s.spec.sizeFt, cylinderHeightFt(m, m.zone), targetFt);
  const inside = (c: Combatant) => (span ? inAirSpan(state, c, aim, span) : Math.abs((c.altitudeFt ?? 0) - targetFt) <= s.spec.sizeFt);
  const reached = pick.reached.filter((x) => inside(x.c));
  const friend = (c: Combatant) => c.side === actor.side || c.civilian;
  return { hexes: pick.hexes, friends: reached.filter((x) => friend(x.c)).map((x) => x.c), foes: reached.filter((x) => !friend(x.c)).map((x) => x.c), error: null };
}

/**
 * Yön okları (Görev R4; dokunmatikte rahat seçim): yaratıktan çıkan koni/çizgi için altı altıgen yönünde alanın boyu kadar
 * ötedeki nişan noktası (harita dışında kalabilir; yalnızca yön verir). Sıra: saat yönünde, üstten başlayarak.
 */
export function directionAims(from: Offset, sizeFt: number, s: HexScaleSrc): Array<{ dir: number; aim: Offset }> {
  const steps = Math.max(1, Math.floor(ftToHex(sizeFt, s)));
  const a = offsetToAxial(from);
  // Düz üstlü altıgen: üst, sağ üst, sağ alt, alt, sol alt, sol üst (eksenel yönler).
  const dirs = [[0, -1], [1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0]] as const;
  return dirs.map(([dq, dr], i) => ({ dir: i, aim: axialToOffset({ q: a.q + dq * steps, r: a.r + dr * steps }) }));
}

/** Canavarın alanlı saldırıları (kullanılabilir olanlar; Recharge bekleyen işaretli). NEFES-IKI-KIP: ad kipiyle, sıra eylem → kip (Işın, Nefes). */
export function areaAttacksOf(actor: Combatant): Array<{ index: number; name: string; ready: boolean }> {
  const list = actor.attacks.flatMap((a, index) => (a.area && a.save ? [{ index, name: attackLabel(a), ready: !sarjBekler(actor, index), ad: a.name }] : []));
  const first = (ad: string) => list.findIndex((x) => x.ad === ad);
  return list.map((x) => ({ x, k: first(x.ad) })).sort((a, b) => a.k - b.k || a.x.index - b.x.index).map(({ x }) => ({ index: x.index, name: x.name, ready: x.ready }));
}

/**
 * NEFES-IKI-KIP (171+): alan önizlemesinin eki, motorla aynı veriden: iyileşecek ve dirilecek dostlar, kazanacakları HP (`dostIyilestir`),
 * zayıflığı ya da hasar türüne bağlı kurtarma dezavantajı tetiklenen hedefler (`herZayiflik`).
 */
export function areaActExtras(state: BattleState, actor: Combatant, act: AreaAct, aim: Offset | null, foes: Combatant[]): { heals: Array<{ c: Combatant; amount: number; revive: boolean }>; triggers: Combatant[] } {
  const area = act.kind === 'monster' ? monsterAreaOf(actor, act.index, state) : null;
  const heal = area?.save.dostIyilestir;
  return {
    heals: area && heal && aim ? areaHealTargets(state, actor, area.spec, heal, aim) : [],
    triggers: area?.save.herZayiflik ? foes.filter(herZayiflikTetikler) : [],
  };
}
