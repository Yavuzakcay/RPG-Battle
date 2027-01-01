/**
 * Haritalı savaşta menzil: yakın dövüş erişimi, menzilli silahların normal ve uzun
 * menzili, büyü menzili. Haritasız savaşta (veya konumu olmayan savaşçıda) hiçbir şey
 * denetlenmez, eski davranış aynen sürer. Mesafe altıgen cinsinden (1 altıgen = 5 ft).
 */
import { kalan100On } from './kalan100Surum';
import { burrowTargetProblem } from './burrow';
import { gemSigmaGizli, gemSpec } from './gemImzaCore';
import { sigmaGorunmezOn } from './sigmaGorunmezSurum';
import { SU_ALTI } from './dalisCore';
import { suAlti127On } from './suAlti127Surum';
import { submerged } from './underwaterCore';
import { adjacent3D, k73bOn, separated } from './adjacency';
import { cageBoxBlock } from './forcecage';
import { inProtectiveAura } from './ruleVersion';
import { kanca122On } from './kanca122Surum';
import { yakindaOn } from './yakindaSurum';

/** Görev YAKINDA-SIFIR Tur 4 (136+, paket `buyuGucu.yakinDezYok`): yanında düşman varken menzilli büyü saldırısı dezavantajsız. */
const spellNoAdjDis136 = (state: BattleState, c: Combatant): boolean => yakindaOn(state)
  && !!c.paket?.ozellikler.some((f) => f.ilkeller.some((p) => p.tur === 'buyuGucu' && p.yakinDezYok === true));
import { matrisOn } from './matrisSurum';
import { canSeeTarget, knowsWhere, truesightRange } from './sight';
import { genel96On } from './genel96Surum';
import { rangeBonusFt } from './heights';
import { stormRangeBonusFt } from './desert';
import { againstStrongWind } from './forest';
import { havaArada } from './hava';
import { zemin225On } from './zemin225Surum';
import { kozmik5On } from './kozmik5Surum';
import { yeniOzel } from './yeniImzaCore';
import { gap } from './body';
import { reachFt } from './altitude';
import { k9Ft } from './vertical';
import { isIncapacitated } from '../rules/conditions';
import { distance } from '../rules/hex';
import { highJumpReachFt } from './movement';
import type { ModeSource } from '../rules/modes';
import type { Cover } from '../map/terrain';
import { fail, isIntangible, isTargetable, type Failure } from './common';
import { zoneAttackSources } from './zones';
import { lineOfFire, solidWallBetween } from './cover';
import { lightLevelAt, mapAttackSources, siddetliRuzgar } from './maprules';
import { zulmetGizli } from './yeniImzaCore';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import type { BattleState, Combatant } from './types';
import { hexToFt, adjacentHexes, type HexScaleSrc } from '../rules/hexScale';

/** Bir saldırının veya etkinin ulaşabildiği uzaklık. */
export type Reach =
  /** Yakın dövüş (ft): 5 = 1 altıgen, uzun erişim 10 = 2 altıgen. */
  | { kind: 'melee'; reachFt: number }
  /** Saldırı zarlı menzilli saldırı: normal menzil ötesi dezavantaj, uzun menzil ötesi yok. */
  | { kind: 'ranged'; normalFt: number; longFt: number; spell?: boolean; /** Kuyruk S2: saldırının adı (Wind Wall kuşatma mermisi). */ label?: string;
    /** KANCA-122 (122+): yanında düşman varken dezavantaj yok (paket Tek Atım). */ noAdjacentDis?: boolean }
  /** Saldırı zarı olmayan etki (save'li büyü, nefes, iyileştirme): yalnızca menzil sınırı. */
  | { kind: 'effect'; rangeFt: number; /** Mekanik matris K01 (sürüm 83): hedefe zarar vermeyen büyü (`spellHarms`). */ harmless?: boolean };

/** Saldıranın yanında (1 altıgen) aksiyon yapabilen bir düşman var mı? */
export function enemyAdjacent(state: BattleState, c: Combatant): boolean {
  if (!c.pos) return false;
  const pos = c.pos;
  const g96 = genel96On(state);
  return Object.values(state.combatants).some(
    (o) => o.side !== c.side && o.pos !== null && isTargetable(o) && o.hp > 0 && !isIncapacitated(o.conditions) && !isIntangible(o)
      // Kuyruk K73b (sürüm 63+): 3B bitişiklik (hemen üstteki/altındaki aynı altıgende de; döşeme keser).
      && (k73bOn(state) ? adjacent3D(state, c, o) : gap(state, { ...c, pos }, o) === adjacentHexes(state) && reachFt(state, c, o, 5) <= 5)
      // GENEL96 C8 (sürüm 96+; SRD 5.2.1 s. 15 "within 5 feet of an enemy who can see you"): seni göremeyen (Blinded,
      // görünmezliğini göremeyen) düşman dezavantaj vermez.
      && (!g96 || canSeeTarget(state, o, c)),
  );
}

/**
 * Görev B3: büyülenen (`charm` etkisi; Charm Person, Suggestion…) büyüleyene saldıramaz/onu hedef alamaz. Aura of Devotion
 * içinde ve Calm Emotions bastırmasında (Kuyruk S1) yasak işlemez. `checkReach` ve Arcane Hand yumruğu (B22) ortak.
 */
export function charmedAgainst(state: BattleState, attacker: Combatant, target: Combatant): boolean {
  // Görev KALAN100 (100+; SRD 5.2.1 s. 178 Charmed "You can't attack the charmer or target the charmer with damaging abilities
  // or magical effects"): saldırı ekinden (süreli durum sayacı, kaynağı `sourceId`) gelen Charmed da büyüleyene karşı.
  const timer = kalan100On(state) && attacker.conditions.includes('Charmed')
    && !!attacker.conditionTimers?.some((t) => t.condition === 'Charmed' && t.sourceId === target.id);
  // Görev METIN-DUZELT PR B (201+): eşya ve paket güçlerinin verdiği Charmed (`grants`, `charm` işareti yok) da büyüleyene karşı.
  const veren = metinDuzelt2On(state) && attacker.conditions.includes('Charmed');
  return (timer || !!attacker.effects?.some((e) => (e.charm || (veren && e.grants?.includes('Charmed'))) && e.sourceId === target.id)) && !inProtectiveAura(state, attacker, 'aura-of-devotion')
    && !attacker.effects?.some((e) => e.suppressed?.some((x) => x.condition === 'Charmed'));
}

const feetText = (hexes: number, s: HexScaleSrc) => `${hexes} altıgen (${hexToFt(hexes, s)} ft)`;

export interface Targeting {
  ok: true;
  /** Menzilden gelen avantaj/dezavantaj kaynakları. */
  sources: ModeSource[];
  /** Hedefin siperi: saldırıda AC'ye, DEX save'ine eklenir. */
  cover: Cover;
  /** CILA: saldırı otomatik ıskalar (nedeni; Wind Wall: menzilli silah saldırısı duvardan geçerken). */
  autoMiss?: string;
  /** Kuyruk K68c (sürüm 52): görüş hattı bu engelin üstünden geçiyor (irtifa; arayüz notu). */
  over?: string;
}

/**
 * Menzili, görüş hattını ve siperi denetler. Geçerliyse menzilden gelen avantaj/dezavantaj
 * kaynaklarını ve hedefin siperini döndürür; haritasız savaşta hiçbir şey denetlenmez.
 */
export function checkReach(
  state: BattleState, attacker: Combatant, target: Combatant, reach: Reach,
): Targeting | Failure {
  // Görev B2: dokunulamaz çağrı (Flaming Sphere, ruh sürüsü) hedef alınmaz.
  if (isIntangible(target)) return fail(`${target.name} dokunulamaz: hedef alınamaz.`);
  // Görev B3: büyülenen (Charm Person, Animal Friendship, Suggestion) büyüleyene saldıramaz ve onu hedef alamaz.
  // Kuyruk A6 (Calm Emotions): kayıtsız yaratık büyücünün tarafına saldırmaz.
  if (attacker.effects?.some((e) => e.indifferentTo && e.indifferentTo === target.side)) return fail(`${attacker.name} kayıtsız (Calm Emotions): ${target.name} hedef alınamaz.`);
  if (charmedAgainst(state, attacker, target)
    // Mekanik matris K01 (kullanıcı kararı, sürüm 83): SRD 5.2.1 Charmed "You can't attack the charmer or target the charmer
    // with damaging abilities or magical effects." Yalnız saldırı ve zarar veren etki yasak; zarar vermeyen büyü serbest.
    && !(reach.kind === 'effect' && reach.harmless && matrisOn(state))) return fail(`${attacker.name} büyülenmiş (Charmed): ${target.name} hedef alınamaz.`);
  // Görev SIGMA-GORUNMEZ (159+, SRD 5.2.1 s. 14 "Unseen Attackers and Targets"): gizlenmiş Sigma'ya yer tahminiyle saldırılır,
  // dezavantajlı (motorda gizlenmiş yaratık yürüyünce açığa çıktığından tahmin edilen yer gizlendiği altıgendir). Başka yaratık aynen.
  const tahmin = !!target.hidden && target.side !== attacker.side && !knowsWhere(state, attacker, target)
    && sigmaGorunmezOn(state) && gemSpec(state, target)?.hat === 'sigma';
  if (target.hidden && target.side !== attacker.side && !knowsWhere(state, attacker, target) && !tahmin) {
    return fail(`${target.name} gizlenmiş: hedef alınamaz, önce Ara ile bulunmalı.`);
  }
  const tahminSrc: ModeSource[] = tahmin ? [{ effect: 'disadvantage', reason: 'Yer tahmini (görülmeyen hedef)' }] : [];
  // Görev GEM-KADIM-DENGE (131+): görünmez Sigma'nın yeri açığa çıkmamışsa (saldırı/nefes sonraki turuna dek açar) karşı taraf
  // hedef seçemez; onu gören (See Invisibility, Truesight, Blindsight, Faerie Fire) seçer. Alan hasarı bu yoldan geçmez.
  if (target.side !== attacker.side && gemSigmaGizli(state, target) && !canSeeTarget(state, attacker, target)) {
    return fail(`${target.name} görünmez ve yeri bilinmiyor: hedef seçilemez.`);
  }
  // Görev YAKINDA-SIFIR Tur 7 (136+): Zulmet (Lightless) karanlık altıgende Blindsight/Truesight menzili dışından hedef alınamaz.
  if (target.side !== attacker.side && zulmetGizli(state, attacker, target, (h) => lightLevelAt(state, h), truesightRange(state, attacker))) {
    return fail(`${target.name} karanlıkta: ışıksız (Lightless), hedef alınamaz.`);
  }
  if (!state.map || !attacker.pos || !target.pos) return { ok: true, sources: tahminSrc, cover: 0 };
  // Kuyruk K73c (sürüm 64+): yer altındaki saldıramaz; yer altındakini yalnız kazan ya da tremorsense'i olan hedefler.
  const dig = burrowTargetProblem(state, attacker, target, reachFt(state, attacker, target, hexToFt(gap(state, attacker, target), state)));
  if (dig) return fail(dig);
  // Görev ALPHAZAR-HAREKET-SETI (127+): batık hedefe yakın dövüş saldırısı yalnız batık saldırgandan (menzilli/büyü K73c aynen).
  if (reach.kind === 'melee' && suAlti127On(state) && SU_ALTI.yakinBatikSart && submerged(state, target) && !submerged(state, attacker)) {
    return fail(`${target.name} su altında: yalnız batık bir saldırgan yakın dövüş saldırısı yapabilir.`);
  }
  // Kuyruk K73b (sürüm 63+): kat döşemesi ya da Forcecage kutusu iki yaratığı ayırıyorsa erişim ve menzil yok.
  if (k73bOn(state) && separated(state, attacker, target)) return fail(`${target.name}: arada kat döşemesi ya da Forcecage kutusu var.`);
  // Görev P6: ek paket erişim eki (`boyut.erisimFt`; süren etki `reachPlus`) yakın dövüşe.
  const plus = reach.kind === 'melee' ? (attacker.effects ?? []).reduce((n, e) => n + (e.reachPlus ?? 0), 0) : 0;
  if (plus) reach = { kind: 'melee', reachFt: (reach as { reachFt: number }).reachFt + plus };
  // Görev A6: çok altıgenli gövdelerde en yakın iki altıgen arası.
  const d = gap(state, attacker, target);
  // Kuyruk S2 (sürüm 41): irtifa farkı (yatay uzaklıkla büyüğü).
  // Kuyruk K68b (sürüm 52): bu tur yerinde yüksek zıplayan (Jump) yakın dövüşte yukarıdakine zıplama yüksekliği kadar yaklaşır.
  const hj = reach.kind === 'melee' ? highJumpReachFt(state, attacker) : 0;
  // Kuyruk K71d (sürüm 59+, K9): mutlak yükseklik farkı (katmanlı haritada zemin dahil).
  const up = k9Ft(state, target) - k9Ft(state, attacker);
  const ft = hj && up > 0 ? Math.max(hexToFt(d, state), up - hj) : reachFt(state, attacker, target, hexToFt(d, state));
  const sources: ModeSource[] = [...tahminSrc];
  // Gizlenmiş saldıran görünmez sayılır: saldırı zarında avantaj (ardından ortaya çıkar).
  // KOZMIK-BESLI (232+): açık gözlü yaratıktan saklanılamaz (Karabasan'ın ikinci biçimi).
  if (attacker.hidden && !(kozmik5On(state) && (target.faz ?? 1) >= 2 && yeniOzel(state, target)?.acikGoz)) sources.push({ effect: 'advantage', reason: 'Gizlenmiş saldıran' });
  if (reach.kind === 'melee') {
    if (ft > reach.reachFt) return fail(`Hedef erişim dışında: ${feetText(d, state)}, erişim ${reach.reachFt} ft.`);
  } else if (reach.kind === 'effect') {
    if (ft > reach.rangeFt) return fail(`Hedef menzil dışında: ${feetText(d, state)}, menzil ${reach.rangeFt} ft.`);
  } else {
    if (ft > reach.longFt) return fail(`Hedef menzil dışında: ${feetText(d, state)}, en uzak menzil ${reach.longFt} ft.`);
    // Kuyruk 26: 2+ seviye üstten menzilli saldırıda normal menzil uzar (yükseklik katmanı, yüksek zemin anahtarı).
    if (ft > reach.normalFt + rangeBonusFt(state, attacker.pos, target.pos, { a: attacker, t: target }) + stormRangeBonusFt(state, attacker.pos, target.pos)
      // Görev METIN-DUZELT PR B (201+): Star Mark taşıyan hedef uzaklığıyla dezavantaj veremez.
      && !(metinDuzelt2On(state) && target.effects?.some((e) => e.k109?.starMark))) sources.push({ effect: 'disadvantage', reason: 'Uzun menzil' });
    if (enemyAdjacent(state, attacker) && !(reach.noAdjacentDis && kanca122On(state)) && !(reach.spell && spellNoAdjDis136(state, attacker))) sources.push({ effect: 'disadvantage', reason: 'Yanında düşman (menzilli saldırı)' });
    // Gece kuyruğu 2 (K28 ortak): şiddetli rüzgâra karşı menzilli saldırı (Game Master: rüzgâr şiddeti; kural sürümü 7).
    // Görev ZEMIN-SRD (225+; SRD "Strong Wind"): silahla menzilli saldırı her yönde dezavantajlı (iki uç da tavan altında değilse).
    if (zemin225On(state)) {
      if (!reach.spell && siddetliRuzgar(state) && havaArada(state, attacker.pos, target.pos)) sources.push({ effect: 'disadvantage', reason: 'Şiddetli rüzgâr' });
    } else if (againstStrongWind(state, attacker.pos, target.pos)) sources.push({ effect: 'disadvantage', reason: 'Şiddetli rüzgâra karşı' });
  }
  const lof = lineOfFire(state, attacker, target);
  if (lof.blocked) return fail(`Hedef görülemiyor: arada ${lof.blockedBy ?? 'engel'} var.`);
  const wall = solidWallBetween(state, attacker, target);
  if (wall) return fail(`Hedefe ulaşılamıyor: arada ${wall} var.`);
  // Kuyruk K62 (sürüm 46): Forcecage kutusu görüşü ve içeri/dışarı hedeflemeyi keser (kafeste geçer).
  const boxed = cageBoxBlock(state, attacker.pos, target.pos);
  if (boxed) return fail(`Hedefe ulaşılamıyor: arada ${boxed} var.`);
  // Harita kuralları: kum fırtınası, fırtına, karanlık, mazgal (Adım 8).
  const map = mapAttackSources(state, attacker, target, reach.kind === 'ranged');
  if ('ok' in map) return map;
  // Görev B2: büyü alanları: yoğun örtü (Fog Cloud…), rüzgâr duvarı (menzilli silah saldırısı geçemez).
  const zone = reach.kind === 'effect' ? { sources: [] } : zoneAttackSources(state, attacker, target, reach.kind === 'ranged', reach.kind === 'ranged' && !!reach.spell, reach.kind === 'ranged' ? reach.label : undefined);
  return { ok: true, sources: [...sources, ...map.sources, ...zone.sources], cover: Math.max(lof.cover, map.cover) as Cover,
    ...(zone.autoMiss ? { autoMiss: zone.autoMiss } : {}), ...(lof.over ? { over: lof.over } : {}) };
}

/** Karakter saldırı seçeneğinin erişimi. Menzil bilgisi olmayan menzilli seçenek sınırsız sayılır. */
export function optionReach(o: { ranged: boolean; reachFt?: number; range?: [number, number]; label?: string; noAdjacentDis?: boolean }): Reach {
  if (!o.ranged) return { kind: 'melee', reachFt: o.reachFt ?? 5 };
  const [normalFt, longFt] = o.range ?? [Infinity, Infinity];
  return { kind: 'ranged', normalFt, longFt, ...(o.label ? { label: o.label } : {}), ...(o.noAdjacentDis ? { noAdjacentDis: true } : {}) };
}

/** Canavar saldırısının erişimi: save'li etki, menzilli saldırı veya yakın dövüş. */
export function monsterAttackReach(a: { save?: unknown; ranged: boolean; reachFt?: number; range?: [number, number]; name?: string; imzaSilah?: string }): Reach {
  if (a.save) return { kind: 'effect', rangeFt: a.range?.[1] ?? Infinity };
  if (a.ranged) return { kind: 'ranged', normalFt: a.range?.[0] ?? Infinity, longFt: a.range?.[1] ?? Infinity, ...(a.name ? { label: a.name } : {}), ...(a.imzaSilah ? { noAdjacentDis: true } : {}) };
  return { kind: 'melee', reachFt: a.reachFt ?? 5 };
}

/**
 * Tek hedefli büyünün erişimi: menzili 5 ft'ten uzun saldırı büyüsü menzilli saldırıdır
 * (yanında düşman dezavantajı); diğerleri yalnızca menzil sınırı.
 */
export function spellReach(spell: { rangeFt: number; level?: number; mechanics: HarmMechanics & { lingering?: string } },
  caster?: { k19Traits?: boolean; traits?: string[] }): Reach {
  // Spiritual Weapon: güç menzil içinde belirip yanındakine yakın dövüş büyü saldırısı yapar.
  if (spell.mechanics.lingering === 'weapon') return { kind: 'melee', reachFt: spell.rangeFt + 5 };
  const range = spell.rangeFt + potentRangeFt(spell, caster);
  return spell.mechanics.kind === 'attack' && range > 5
    ? { kind: 'ranged', normalFt: range, longFt: range, spell: true }
    : { kind: 'effect', rangeFt: range, ...(spellHarms(spell.mechanics) ? {} : { harmless: true }) };
}

/** `spellHarms`'ın okuduğu mekanik alanları. */
export type HarmMechanics = { kind: string; damage?: unknown; drain?: unknown; ongoing?: unknown; effect?: { curseDamage?: unknown; sourceTurnDamage?: unknown } };
/**
 * Mekanik matris K01 (kullanıcı kararı, sürüm 83): büyü hedefine zarar veriyor mu (SRD 5.2.1 Charmed: "target the charmer
 * with damaging abilities or magical effects"). Saldırı büyüsü, otomatik isabet, işaret (Hex, Hunter's Mark: ek hasar),
 * smite, hasar zarı, can emme, süregelen hasar ve hasar veren süren etki (Phantasmal Force, Bestow Curse hasar seçeneği)
 * zarar verir; geri kalanı (Hold Person, Bane, Command, iyileştirme…) vermez.
 */
export function spellHarms(m: HarmMechanics): boolean {
  return m.kind === 'attack' || m.kind === 'auto' || m.kind === 'mark' || m.kind === 'smite' || !!m.damage || !!m.drain || !!m.ongoing
    || !!m.effect?.curseDamage || !!m.effect?.sourceTurnDamage;
}

/**
 * Kuyruk 19 (11–20): Improved Elemental Fury (Druid 15, Potent Spellcasting seçildiyse): 10 ft ve üstü menzilli
 * cantrip'lere +300 ft (`featuresK19`: savaşçıda `k19Traits`).
 */
export function potentRangeFt(spell: { rangeFt: number; level?: number }, caster?: { k19Traits?: boolean; traits?: string[] }): number {
  return caster?.k19Traits && spell.level === 0 && spell.rangeFt >= 10 && !!caster.traits?.includes('potent-spellcasting')
    && !!caster.traits.includes('improved-primal-strike') ? 300 : 0;
}
