/**
 * Gizlenme (haritalı savaş, Görev K). Kurallar veriden: `data/stealth.json` (genel: DC, çalılık `g` +2, kum tepesi `d`)
 * ve haritanın `hide` alanı (kendi harfleri: çöl kumu, ağaç `a`, direk `m`, sandık `x` arkası…). Gizlenme yeri SRD'deki
 * "yoğun örtü ya da 3/4 siper arkası" şartının haritadaki karşılığıdır.
 *
 * SRD 5.2.1 Hide: DC 15 Dexterity (Stealth); düşmanın görüş hattı dışında olmalı. Başarıda Invisible; toplam, bulmak
 * için gereken Wisdom (Perception) DC'sidir. Ses, bulunma, saldırı ya da sözlü büyü bitirir. Buradaki sapmalar
 * (DECISIONS.md, Görev K): toplam ayrıca seni görebilen düşmanların en yüksek pasif Algısını geçmeli; bitişikteki
 * düşman seni her zaman fark eder (gizlenemezsin, gizliysen turunun başında bulur); 187 ve altında yürüyünce de ortaya çıkarsın.
 * Gece (`night` kuralı): ışıksız altıgende karanlık görüşü olmayan gözcünün pasif Algısı düşer, Stealth avantajlı.
 *
 * Görev SIPER-GIZLEN (188+, `siperGizlenSurum.ts`): yer şartı harita listesinden değil hattan: seni gören her düşmana göre arada
 * arazi siperi (yarım dahil; SRD ¾ ister, bilinçli sapma) ya da hiçbirinin görmediği herhangi bir yer. Üstünde durulan gizlenme
 * zeminleri (`terrain`: çalılık, kum, kar) ve Naturally Stealthy aynen. Kendi hareketi bittiği yerde denetlenir (`hareketIfsasi`).
 */
import { GEM2, gemStormVeilOn } from './gemTam2Core';
import { sizeRank } from './forced';
import { adjacentFt, hexToFt, withinFt } from '../rules/hexScale';
import { checkBase, checkBasePasif, ruleVersion } from './ruleVersion';
import { ilkKontrol } from './ilkZar';
import { gemCheckAdv, soyCheckDis } from './soyEtki';
import { searchZoneEvents } from './hiddenZones';
import { extrasTotal, rollExtras } from '../rules/attack';
import { finishCheck } from './effectDice';
import stealthJson from '../../data/stealth.json';
import s2rules from '../../data/s2-kurallar.json';
import { lightlyObscured, zoneAttackSources } from './zones';
import { getMap, haritaSecimi, type HideCover } from '../map/maps';
import { rollD20, rollTag, type Rng } from '../rules/dice';
import { isIncapacitated } from '../rules/conditions';
import { checkMode, skillBonus, strCheckAdvantage } from '../rules/skills';
import { genel96On } from './genel96Surum';
import { fail, type CommandResult } from './common';
import { araziSiperi, lineOfFire, type LineOfFire } from './cover';
import { near5v64 } from './adjacency';
import { siperGizlenOn } from './siperGizlenSurum';
import { globalRule } from './ruleControl';
import { havaArada } from './hava';
import { zemin225On } from './zemin225Surum';
import { canSeeTarget, knowsWhere, sightSenseFt } from './sight';
import { beceriToplami, tuzakBul } from './ornekTuzak';
import { canSee, darkvisionOf, dimLightOn, isUnlit, litHexes, mapAttackSources, mapHideSources, nightStealth, perceivedLevel, ruleNumber, ruleOf, trapHexes, yogunYagis } from './maprules';
import { line, neighbors, sameHex, type Offset } from '../rules/hex';
import { hexGap165 } from './mesafe165';
import { combineModes } from '../rules/modes';
import { terrainAt } from './movement';
import { applyEvents } from './reduce';
import type { BattleEvent, BattleState, Combatant, Command } from './types';
import { te99On } from './te99Surum';
import { karar104On } from './karar104Surum';
import { yakindaOn } from './yakindaSurum';
import { registerGorulenYer, registerPassivePerception, registerYagis } from './moduleHooks';
import { menzil166, uzak166 } from './mesafe166';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import { auraYutulur } from './auras';

/** SRD 5.2.1 Hide eyleminin zorluğu (data/stealth.json). */
export const HIDE_DC: number = stealthJson.dc;

interface HideRules { terrain: Record<string, number>; adjacentTo: Record<string, number>; cover: Record<string, HideCover> }

/** Genel kurallar ve haritanınkiler birleşik (aynı harf haritada ezilir). */
export function hideRulesOf(state: BattleState): HideRules {
  const own = state.map ? getMap(state.map.id, haritaSecimi(state.map)).hide : {};
  return {
    terrain: { ...stealthJson.terrain, ...(own.terrain ?? {}) } as Record<string, number>,
    adjacentTo: { ...stealthJson.adjacentTo, ...(own.adjacentTo ?? {}) } as Record<string, number>,
    cover: { ...stealthJson.cover, ...(own.cover ?? {}) } as Record<string, HideCover>,
  };
}

/** Altıgen gizlenme yeriyse Stealth bonusu ve dayanağı (zemin ya da bitişik engel), değilse null. */
export function hideSpot(state: BattleState, at: Offset): { bonus: number; char: string; adjacent: boolean } | null {
  if (!state.map) return null;
  const t = terrainAt(state, at);
  if (t.movement === 'blocked' || t.movement === 'deadly') return null;
  const rules = hideRulesOf(state);
  const own = rules.terrain[t.char];
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  let best: { bonus: number; char: string; adjacent: boolean } | null = own !== undefined ? { bonus: own, char: t.char, adjacent: false } : null;
  for (const h of neighbors(at, size)) {
    const ch = terrainAt(state, h).char;
    const b = rules.adjacentTo[ch];
    if (b !== undefined && (!best || b > best.bonus)) best = { bonus: b, char: ch, adjacent: true };
  }
  return best;
}

/** Altıgen gizlenme yeriyse Stealth bonusu, değilse null. */
export function hideSpotBonus(state: BattleState, at: Offset): number | null {
  return hideSpot(state, at)?.bonus ?? null;
}

/** Gözcü olabilecek (uyanık, aklı başında) bir düşman mı. */
const watching = (w: Combatant, of: Combatant): boolean =>
  w.side !== of.side && !w.civilian && w.hp > 0 && !w.asleep && !!w.pos && !isIncapacitated(w.conditions);

/**
 * Görev HAVA-H3 / HAVA-H3-EK (125+): yağmur havasının görmeye dayalı Algı cezası (hafif örtü gibi, 5): pasifte puandan, aktif
 * Aramada zara. Gözcü ile yer arasında hava yoksa (ikisi de tavan altında) ya da yer gözcünün Blindsight/Truesight (`sightSenseFt`)
 * menzilindeyse 0.
 */
export function rainPenalty(state: BattleState, watcher: Combatant, at: Offset): number {
  if (!yogunYagis(state) || !havaArada(state, watcher.pos, at)) return 0;
  const ft = watcher.pos ? sightSenseFt(state, watcher) : 0;
  return ft > 0 && watcher.pos && hexToFt(hexGap165(state, watcher, watcher.pos, at), state) <= ft ? 0 : s2rules.hafifOrtu.passivePenalty;
}

/** Gözcünün pasif Algısı (10 + Algı); gece ışıksız altıgendeki hedefe karşı karanlık görüşsüzse ceza. */
export function passivePerception(state: BattleState, watcher: Combatant, at: Offset, lit = litHexes(state)): number {
  const night = nightStealth(state);
  const dark = night && darkvisionOf(watcher) === 0 && isUnlit(state, at, lit) ? night.penalty : 0;
  // Kuyruk 41b: Dikkat dağıt etkisi (en büyüğü).
  const distracted = Math.max(0, ...(watcher.effects ?? []).map((e) => e.perceptionPenalty ?? 0));
  // Kuyruk S2 (sürüm 41, Web): hedef hafif örtülü alanda: görmeye dayalı Algı dezavantajlı (pasif −5).
  const web = ruleVersion(state) >= 41 && lightlyObscured(state, at) ? s2rules.hafifOrtu.passivePenalty : 0;
  // Kuyruk K67a (sürüm 51): gözcünün gördüğü loş ışık (karanlık görüşle karanlık da loş) hafif örtü: görmeye dayalı Algı
  // dezavantajı (pasif −5); Web gibi öteki hafif örtüyle birikmez.
  const dim = dimLightOn(state) && perceivedLevel(state, watcher, at) === 'dim' ? s2rules.hafifOrtu.passivePenalty : 0;
  // Görev HAVA-H3 (125+): yağmur havası (Yağmur, Fırtına) görmeye dayalı Algı dezavantajı (pasif −5); hafif örtü gibi, birikmez.
  // HAVA-H3-EK: iki uç da tavan altındaysa ya da Blindsight/Truesight menzilindeyse yok (`rainPenalty`).
  // Görev GEM-TAM Faz 2 (134+): Delta Storm Veil içindeki (Delta'nın düşmanı) gözcüye fırtına havası gibi.
  const rain = Math.max(rainPenalty(state, watcher, at), gemStormVeilOn(state, watcher) ? GEM2.ortu.algiCeza : 0);
  const light = Math.max(web, dim, rain);
  // Kuyruk AS1b (sürüm 71+ alt soy etkisi): Algı kontrolü dezavantajı pasif Algıyı 5 düşürür (SRD).
  const soyDis = soyCheckDis(state, watcher, 'perception') ? s2rules.hafifOrtu.passivePenalty : 0;
  // GENEL96 F11 (sürüm 96+; SRD 5.2.1 s. 186 Passive Perception): Algı kontrolündeki avantaj +5, dezavantaj −5; kaynaklar tek
  // kipte birleşir (görmeye dayalı hafif örtü/loş, alt soy, Poisoned, Frightened; Enhance Ability, Rage gibi avantajlar).
  if (genel96On(state)) {
    const mode = checkMode(watcher, 'perception', checkBasePasif(state, watcher, light > 0 ? 'disadvantage' : 'normal', 'perception'));
    return stealthJson.passivePerceptionBase + skillBonus(watcher, 'perception') - dark - distracted + (mode === 'advantage' ? 5 : mode === 'disadvantage' ? -5 : 0);
  }
  return stealthJson.passivePerceptionBase + skillBonus(watcher, 'perception') - dark - distracted - light - soyDis;
}

// Görev BECERI-SRD (144+, D6): tuzak ve gizli nesne pasif Algısı aynı hesaptan (`moduleHooks.ts`; döngüsüz).
// Görev ZEMIN-SRD (225+; SRD 5.2.1 "Heavy Precipitation"): yağışın altındakinin Algı zarı dezavantajlı (pasif −5 yukarıda; birikmez).
registerYagis((state, c) => zemin225On(state) && !!c.pos && rainPenalty(state, c, c.pos) > 0);
registerPassivePerception((state, watcher, at) => passivePerception(state, watcher, at));

export interface HideSpot {
  bonus: number; char: string; adjacent: boolean;
  /** 188+: dayanağı: üstünde durulan gizlenme zemini, büyük yaratığın arkası (Naturally Stealthy), siper ya da hiçbir düşmanın görmemesi. */
  tur?: 'zemin' | 'yaratik' | 'siper' | 'gorunmez';
}
export interface HideCheck {
  /** Burada gizlenilebilir mi; değilse neden (`reason`; `exposed` 188+: `exposedTo` seni siper olmadan görüyor). */
  ok: boolean;
  reason: 'noMap' | 'notSpot' | 'adjacentEnemy' | 'exposed' | null;
  /** Gizlenme yeri bonusu (yer değilse null) ve dayanağı. */
  spot: HideSpot | null;
  /** Geçilmesi gereken toplam: DC 15 ya da seni görebilen düşmanların en yüksek pasif Algısı. */
  dc: number;
  /** En keskin gözcü (varsa). */
  watcher: { id: string; passive: number } | null;
  /** Gece ışıksız altıgen: Stealth avantajlı mı. */
  advantage: boolean;
  unlit: boolean;
  /** Bitişikteki (fark eden) düşman. */
  adjacentId: string | null;
  exposedTo: string | null;
}

/** Bir savaşçının gözcüleri ve haritanın ışığı: çok altıgen sorulurken (arayüz) bir kez hesaplanır. */
export interface GizlenBaglami { lit: Set<string>; foes: Combatant[]; hat: Map<string, LineOfFire> }
/** `gorunen`: yerini `actor`'ın bilmediği gizlenmiş düşman listede yok (arayüz onu ele vermesin). */
export function gizlenBaglami(state: BattleState, actor: Combatant, gorunen = false): GizlenBaglami {
  const v188 = siperGizlenOn(state);
  return { lit: litHexes(state), hat: new Map(), foes: Object.values(state.combatants).filter((w) => w.id !== actor.id && watching(w, actor)
    && !(v188 && (w.offFloor || w.summon?.gone)) && !(gorunen && w.hidden && !knowsWhere(state, actor, w))) };
}

/** Kuyruk 19 (Halfling Naturally Stealthy): en az bir boy büyük bir yaratığın yanında da gizlenebilir. */
const buyukYaninda = (state: BattleState, actor: Combatant, at: Offset): boolean =>
  !!actor.traits?.includes('naturally-stealthy') && Object.values(state.combatants).some((o) => o.id !== actor.id && o.hp > 0 && !!o.pos
    && adjacentFt(uzak166(state, o, { ...actor, pos: at }), state) && sizeRank(o.size) > sizeRank(actor.size));

/**
 * 188+: gözcü `me`'yi görüyorsa arazi siperi (0, 2, 5), görmüyorsa null: karanlık, görünmezlik, Blinded gözcü, engel, yoğun örtü
 * (Fog Cloud) ya da görüşü kısaltan hava (saldırının görüş ölçüleriyle aynı işlevler).
 */
function gorusSiperi(state: BattleState, w: Combatant, me: Combatant, { lit, hat }: Pick<GizlenBaglami, 'lit' | 'hat'>): 0 | 2 | 5 | null {
  if ((me.burrowed && !w.burrowed) || !canSee(state, w, me, lit) || !canSeeTarget(state, w, me)) return null;
  const s = araziSiperi(state, w, me, hat);
  if (s.blocked || zoneAttackSources(state, w, me, false, false).sources.some((x) => x.effect === 'disadvantage')
    || 'ok' in mapAttackSources(state, w, me, false)) return null;
  return s.cover;
}

/**
 * YZ-GIZLI (191+): bu turun yolunda (`turYolu`) ve durduğu yerde bir düşmanın onu en son görebildiği altıgen; hiçbiri görmediyse
 * tura başladığı yer (gizlenmemiş yaratığın yeri bilinir).
 */
registerGorulenYer((state, me) => {
  if (!me.pos) return null;
  const b = gizlenBaglami(state, me), yol = [...(me.turYolu ?? []), me.pos];
  for (let i = yol.length - 1; i >= 0; i--) {
    const orada = { ...me, pos: yol[i] as Offset };
    if (b.foes.some((w) => gorusSiperi(state, w, orada, b) !== null)) return orada.pos;
  }
  return yol[0] as Offset;
});

/** `actor` `at` altıgeninde gizlenebilir mi ve hangi zorlukla (arayüz önizlemesi ve Gizlen komutu aynı hesap). */
export function hideCheck(state: BattleState, actor: Combatant, at: Offset | null = actor.pos, baglam?: GizlenBaglami): HideCheck {
  const base: HideCheck = { ok: false, reason: 'noMap', spot: null, dc: HIDE_DC, watcher: null, advantage: false, unlit: false, adjacentId: null, exposedTo: null };
  if (!state.map || !at) return base;
  const v188 = siperGizlenOn(state);
  const b = baglam ?? gizlenBaglami(state, actor);
  const { lit, foes } = b;
  const buyuk = (): HideSpot | null => (buyukYaninda(state, actor, at) ? { bonus: 0, char: 'creature', adjacent: true, ...(v188 ? { tur: 'yaratik' as const } : {}) } : null);
  const unlit = isUnlit(state, at, lit);
  const night = nightStealth(state);
  const me = { ...actor, pos: at };
  const adjacent = stealthJson.adjacentEnemyNotices
    ? foes.find((w) => adjacentFt(uzak166(state, w, me), state) && canSee(state, w, me, lit)) : undefined;
  let spot: HideSpot | null;
  let exposedTo: string | null = null;
  if (v188) {
    const t = terrainAt(state, at);
    const own = hideRulesOf(state).terrain[t.char];
    // Durulamayan altıgen yer değildir (sur tepesinde ya da havada zaten orada duran hariç).
    if ((t.movement === 'blocked' || t.movement === 'deadly') && !(actor.pos && sameHex(actor.pos, at))) return { ...base, reason: 'notSpot', unlit };
    spot = own !== undefined ? { bonus: own, char: t.char, adjacent: false, tur: 'zemin' } : buyuk();
  } else spot = hideSpot(state, at) ?? buyuk();
  let watcher: HideCheck['watcher'] = null;
  let goren = false;
  for (const w of foes) {
    if (v188) {
      const siper = gorusSiperi(state, w, me, b);
      if (siper === null) continue;
      goren = true;
      if (!spot && siper < 2) { exposedTo = w.id; break; }
    } else if (!canSee(state, w, me, lit) || lineOfFire(state, w, me).blocked) continue;
    const passive = passivePerception(state, w, at, lit);
    if (!watcher || passive > watcher.passive) watcher = { id: w.id, passive };
  }
  if (v188 && !spot && !exposedTo) spot = { bonus: 0, char: terrainAt(state, at).char, adjacent: false, tur: goren ? 'siper' : 'gorunmez' };
  const dc = Math.max(HIDE_DC, watcher?.passive ?? 0);
  const reason = v188 ? (adjacent ? 'adjacentEnemy' : exposedTo ? 'exposed' : null) : !spot ? 'notSpot' : adjacent ? 'adjacentEnemy' : null;
  return { ok: reason === null, reason, spot, dc, watcher, advantage: !!night?.advantage && unlit, unlit, adjacentId: adjacent?.id ?? null, exposedTo };
}

/** Görev B5: bu yaratık bir dostun Stealth aurasında mı (Pass without Trace: taşıyanın `stealthAura` altıgen içi). */
export function stealthAuraFor(state: BattleState, c: Combatant): boolean {
  if (!c.pos) return false;
  return Object.values(state.combatants).some((o) => o.side === c.side && o.hp > 0 && o.pos
    && (o.effects ?? []).some((e) => e.stealthAura !== undefined && !auraYutulur(state, c, o.id, e.name) && uzak166(state, o, c) <= menzil166(state, e.stealthAura * 5)));
}

export function executeHide(state: BattleState, actor: Combatant, rng: Rng): CommandResult {
  if (!state.map || !actor.pos) return fail('Gizlenme yalnızca haritalı savaşta yapılır.');
  if (actor.hidden) return fail('Zaten gizlenmiş.');
  const check = hideCheck(state, actor);
  if (check.reason === 'notSpot') return fail(`Burada gizlenilemez (${terrainAt(state, actor.pos).name}).`);
  if (check.reason === 'adjacentEnemy') return fail(`Gizlenilemez: ${state.combatants[check.adjacentId ?? '']?.name ?? 'bir düşman'} hemen yanında, seni görüyor.`);
  if (check.reason === 'exposed') {
    const w = state.combatants[check.exposedTo ?? ''];
    return fail(`Gizlenilemez: ${!w || (w.hidden && !knowsWhere(state, actor, w)) ? 'görmediğin bir düşman' : w.name} seni görüyor, arada siper yok.`);
  }
  // Görev B5: Pass without Trace (30 ft içindeki dostun aurası) Stealth'e +10.
  const bonus = (check.spot?.bonus ?? 0) + (stealthAuraFor(state, actor) ? 10 : 0);
  const mode = combineModes([
    ...(checkMode(actor, 'stealth') === 'advantage' && !strCheckAdvantage(actor, 'stealth') ? [{ effect: 'advantage' as const, reason: 'Enhance Ability' }] : []),
    ...(actor.stealthDisadvantage ? [{ effect: 'disadvantage' as const, reason: 'Zırh' }] : []),
    // Görev TE99 (99+, SRD 5.2.1 s. 92): DEX kontrol dezavantajı (eğitimsiz zırh, ağır yük) Gizlen'de de.
    ...(te99On(state) && checkMode(actor, 'stealth') === 'disadvantage'
      ? [{ effect: 'disadvantage' as const, reason: (actor.effects ?? []).find((e) => e.checkDis?.includes('dex'))?.name ?? 'Dezavantaj' }] : []),
    // Kuyruk 16 K16E (kural sürümü 2): korkan yaratık (kaynak görüş hattında) yetenek kontrolünde dezavantajlı.
    ...(checkBasePasif(state, actor) === 'disadvantage' ? [{ effect: 'disadvantage' as const, reason: 'Frightened' }] : []),
    // Görev METIN-DUZELT (200+): Yıldız Falı'nın ilk zarı Gizlen'de de.
    ...ilkKontrol(actor),
    // Kuyruk AS1b (sürüm 71+ alt soy etkisi): Gizlen kontrolü dezavantajı (Blue, Storm; karanlıkta Parlayan Ruh).
    ...(soyCheckDis(state, actor, 'stealth') ? [{ effect: 'disadvantage' as const, reason: 'Alt soy' }] : []),
    // Görev GEM-TAM Faz 1 (132+): Alfa Sea Camouflage (suda Gizlen avantajı; süren etkinin `checkAdvSkill` kaydı).
    ...((() => { const camo = gemCheckAdv(state, actor, 'stealth'); return camo ? [{ effect: 'advantage' as const, reason: camo }] : []; })()),
    ...mapHideSources(state, actor.pos),
    ...(check.advantage ? [{ effect: 'advantage' as const, reason: 'Karanlık (gece)' }] : []),
    // Rage + Primal Knowledge: Stealth STR ile yapılırsa Strength avantajı.
    ...(strCheckAdvantage(actor, 'stealth') ? [{ effect: 'advantage' as const, reason: 'Rage' }] : []),
  ]);
  const roll = rollD20(mode, rollTag(rng, { kind: 'check', by: actor.id, bonus: skillBonus(actor, 'stealth') + bonus }));
  // Zar eklentisi (Guidance: Stealth; Görev R2).
  const { total, extra } = finishCheck(actor, 'stealth', roll.kept, skillBonus(actor, 'stealth') + bonus, check.dc, mode, rng);
  const events: BattleEvent[] = [{
    type: 'hide_attempted', actorId: actor.id, mode, d20: roll.rolls, natural: roll.kept, total, bonus,
    dc: check.dc, success: total >= check.dc, ...(extra.length ? { bonusDice: extra } : {}),
    ...(check.watcher && check.watcher.passive > HIDE_DC ? { watcherId: check.watcher.id } : {}),
  }];
  return { ok: true, state: applyEvents(state, events), events };
}

/**
 * Bitişikteki düşman fark eder (Görev K): sırası gelen yaratığın yanındaki, onu görebileceği gizli düşmanlar
 * turunun başında bulunur. Gecede ve gündüzde aynı: karanlık uzaktan gizlenmeyi kolaylaştırır, yanı başından değil.
 */
export function noticeEvents(state: BattleState, c: Combatant): BattleEvent[] {
  if (!stealthJson.adjacentEnemyNotices || !state.map || !c.pos) return [];
  if (!Object.values(state.combatants).some((h) => h.hidden)) return [];
  const lit = litHexes(state);
  return Object.values(state.combatants)
    .filter((h) => h.hidden && h.pos && watching(c, h) && adjacentFt(uzak166(state, h, c), state) && canSee(state, c, h, lit))
    .map((h) => ({ type: 'revealed', actorId: h.id, reason: `${c.name} yanı başında fark etti` }));
}

/**
 * Arama: Wisdom (Perception) zarı; görüş hattındaki gizlenmiş düşmanlardan bulunma DC'si
 * toplamı aşmayanlar bulunur.
 */
export function executeSearch(state: BattleState, actor: Combatant, rng: Rng): CommandResult {
  if (!state.map || !actor.pos) return fail('Arama yalnızca haritalı savaşta yapılır.');
  const pmode = checkMode(actor, 'perception', checkBase(state, actor, 'normal', 'perception'));
  const roll = rollD20(pmode, rollTag(rng, { kind: 'check', by: actor.id, bonus: skillBonus(actor, 'perception') }));
  const { total, extra } = finishCheck(actor, 'perception', roll.kept, skillBonus(actor, 'perception'), null, pmode, rng);
  // Görev HAVA-H3-EK (125+, kullanıcı kararı 2026-12-05): yağmur havasında görmeye dayalı aktif Algı −5 (aranan yere göre:
  // tavan altı ve Blindsight/Truesight menzili muaf). Olaydaki toplam zarın toplamı; ceza karşılaştırmada.
  // Görev ZEMIN-SRD (225+): −5 yerine gerçek dezavantaj: yağışın altındaki arayan zarı baştan dezavantajlı atar (`checkBase`);
  // tavan altındaki ya da kör görüşlü arayan için yalnız yağıştaki yerler ikinci zarın düşüğüyle.
  const v225 = zemin225On(state);
  const islak = v225 && rainPenalty(state, actor, actor.pos) > 0;
  const yagisli = (at: Offset | null | undefined) => v225 && !islak && !!at && rainPenalty(state, actor, at) > 0;
  const rainAt = (at: Offset | null | undefined) => (at && !v225 ? rainPenalty(state, actor, at) : 0);
  // Kuyruk S2 (sürüm 41, Web): hafif örtülü alandaki gizlenen için Arama dezavantajlı (ikinci zarın düşüğü).
  // Kuyruk K67a (sürüm 51): gözcünün gördüğü loş ışıktaki gizlenen de (birikmez: tek ikinci zar).
  const obscured = (at: Offset) => !islak && (yagisli(at) || lightlyObscured(state, at) || (dimLightOn(state) && perceivedLevel(state, actor, at) === 'dim'));
  const lowTotal = ruleVersion(state) >= 41 && !islak && ((v225 && yogunYagis(state)) || Object.values(state.combatants).some((c) => c.hidden && c.pos && obscured(c.pos)))
    ? Math.min(total, rollD20('normal', rollTag(rng, { kind: 'check', by: actor.id })).kept + (total - roll.kept)) : total;
  const yerde = (at: Offset | null | undefined) => (yagisli(at) ? lowTotal : total) - rainAt(at);
  const found = Object.values(state.combatants)
    .filter((c) => c.side !== actor.side && c.hidden && c.hidden.dc <= (c.pos && lowTotal !== total && obscured(c.pos) ? lowTotal : total) - rainAt(c.pos) && !lineOfFire(state, actor, c).blocked)
    .map((c) => c.id);
  const events: BattleEvent[] = [{ type: 'searched', actorId: actor.id, natural: roll.kept, total, found, ...(extra.length ? { bonusDice: extra } : {}) }];
  // Kuyruk S2 (sürüm 41): gizli alanlar (Spike Growth) da aranır.
  if (ruleVersion(state) >= 41) events.push(...searchZoneEvents(state, actor, yerde(actor.pos)));
  // Tuzaklar (Adım 8): 6 altıgen içindeki, bulunmamış ve tetiklenmemiş tuzak Perception DC'sine karşı.
  const trap = ruleOf(state, 'trap');
  const known = new Set([...(state.map.trapsFound ?? []), ...(state.map.trapsSprung ?? [])]);
  for (const h of trapHexes(state)) {
    if (trap && !known.has(`${h.col},${h.row}`) && withinFt(uzak166(state, actor, h), 30, state) && yerde(h) >= ruleNumber(trap, 'perceptionDc')) {
      events.push({ type: 'map_note', text: `${actor.name} bir tuzak buldu (${h.col + 1},${h.row + 1}).`, trapFound: h });
    }
  }
  // Görev SRD-KALAN: Game Master'ın koyduğu örnek tuzaklar.
  const cevir = beceriToplami(actor, total);
  events.push(...tuzakBul(state, actor, 30, (sk, h) => cevir(sk) - (total - yerde(h)), (h) => `${actor.name} bir tuzak buldu (${h.col + 1},${h.row + 1}).`));
  return { ok: true, state: applyEvents(state, events), events };
}

/** Gizlenmiş yaratığı ortaya çıkaran komutlar ve sebepleri. */
const REVEALING: Partial<Record<Command['type'], string>> = {
  attack: 'saldırdı',
  monster_attack: 'saldırdı',
  multiattack: 'saldırdı',
  attack_gate: 'kapıya saldırdı',
  shove: 'itti',
  cast_spell: 'büyü yaptı',
  move: 'yürüdü',
  jump: 'atladı',
};

/**
 * GENEL96 C12 (sürüm 96+; SRD 5.2.1 s. 183 Hide "the condition ends … if you … make an attack roll"; s. 14): komut
 * içinde saldırı zarı atan (`attack_resolved`) her gizlenmiş yaratık açığa çıkar: Martial Arts/Flurry vuruşu, takip
 * saldırısı, tepki ve Ready saldırısı dahil. Komutu verenin `revealEvent`'le açığa çıkışı ayrıca sayılmaz.
 */
export function attackRevealEvents(before: BattleState, after: BattleState, events: BattleEvent[], skip?: string): BattleEvent[] {
  if (!genel96On(before) || after.status !== 'active') return [];
  const ids = new Set(events.filter((e) => e.type === 'attack_resolved').map((e) => (e as { actorId: string }).actorId));
  const out: BattleEvent[] = [];
  for (const id of ids) {
    if (id === skip || !before.combatants[id]?.hidden || !after.combatants[id]?.hidden) continue;
    if (yakindaOn(before) && keepsHidden136(after, id, events)) continue;
    out.push({ type: 'revealed', actorId: id, reason: 'saldırdı' });
  }
  return out;
}

/**
 * Görev YAKINDA-SIFIR (136+): eşya gücü `gizliKal`: bu tur güç tetiklendiyse (`p136:gizliKal` işareti) ya da pasif `iskalarsa`
 * gücü varken bu komuttaki bütün saldırılar ıskaladıysa saldırı gizliliği bozmaz (yorum: silah ayrımı yok; olayda silah kimliği yok).
 */
function keepsHidden136(state: BattleState, id: string, events: BattleEvent[]): boolean {
  const c = state.combatants[id];
  if (!c) return false;
  if (c.traitTurns?.['p136:gizliKal'] === stealthTurnKey(state)) return true;
  const mine = events.filter((e) => e.type === 'attack_resolved' && e.actorId === id) as Array<Extract<BattleEvent, { type: 'attack_resolved' }>>;
  return (c.paket?.ozellikler ?? []).some((f) => f.ilkeller.some((p) => p.tur === 'gizliKal' && (p.tetik ?? 'pasif') === 'pasif' && p.iskalarsa === true)
    && mine.length > 0 && mine.every((e) => !e.hit));
}

const SNEAK = 'supreme-sneak';
/** `economy.ts` `turnKey` ile aynı (döngüsel içe aktarma olmasın diye burada). */
const stealthTurnKey = (state: BattleState) => `${state.round}:${state.turnIndex}${state.timeStopTurn ? `:t${state.timeStopTurn}` : ''}`;

/**
 * Görev KARAR104-KALAN A6 (104+): bu tur Stealth Attack yapan gizlenmiş Thief, turunu bitirirken görüş hattı olan her canlı
 * düşmana göre ¾ ya da tam siperde değilse açığa çıkar (SRD "behind Three-Quarters Cover or Total Cover"; Hide'ın "hiçbir
 * düşmanın görüş hattı" yorumuyla aynı taraf: bütün düşmanlar). Siper `lineOfFire` (görüş kesik = tam siper).
 */
export function supremeSneakEndEvents(state: BattleState, id: string): BattleEvent[] {
  const me = state.combatants[id];
  if (!karar104On(state) || !me?.hidden || !me.pos || me.traitTurns?.[SNEAK] !== stealthTurnKey(state)) return [];
  const open = Object.values(state.combatants).find((w) => w.side !== me.side && w.hp > 0 && !!w.pos && !w.summon?.gone && !w.offFloor
    && (() => { const l = lineOfFire(state, w, me); return !l.blocked && l.cover < 5; })());
  return open ? [{ type: 'revealed', actorId: id, reason: `${open.name}: siper yok (Supreme Sneak)` }] : [];
}

/** Hareketin ele vermesi: kim (`id`) ve neden: yanından geçti, bittiği yer siperi olmadan görülüyor, pasif Algısı DC'ye yetti. */
export interface HareketIfsasi { id: string; neden: 'yaninda' | 'acikta' | 'algi' }

/**
 * Gizli `me` (varış yerinde) kendi hareketiyle ortaya çıkıyor mu; `path` girilen altıgenler. Motor ve arayüz önizlemesi aynı hesap.
 *
 * - Uyuyan/habersiz gruplu harita (Kuyruk 14 K14A, SRD 5.2.1 Hide): yalnız uyanık bir düşmanın görüş hattından pasif Algısı (≥ DC);
 *   habersiz ve uyuyan gözcüler alarm yolundan (`alarm.ts`).
 * - Görev SIPER-GIZLEN (188+, öteki haritalar): yol boyunca 5 ft yakınından, onun görüşünde geçilen düşman fark eder; bittiği yerde
 *   gören bir düşmana göre siper yoksa (kum ve kar gibi gömülme zemini siper değildir) ortaya çıkar; siperdeyse pasif Algı.
 *   Supreme Sneak kullanılan turda bitiş yeri yalnız tur sonunda, kendi kuralıyla denetlenir (`supremeSneakEndEvents`).
 */
export function hareketIfsasi(state: BattleState, me: Combatant, path: Offset[], b: GizlenBaglami): HareketIfsasi | null {
  const { lit, foes } = b;
  const at = me.pos;
  if (!me.hidden || !at) return null;
  const dc = me.hidden.dc;
  if (state.groups?.length) {
    const found = foes.find((w) => !w.unaware && canSee(state, w, me, lit) && !lineOfFire(state, w, me).blocked && passivePerception(state, w, at, lit) >= dc);
    return found ? { id: found.id, neden: 'algi' } : null;
  }
  for (const h of path) {
    const orada = { ...me, pos: h };
    const w = foes.find((x) => near5v64(state, x, orada) && gorusSiperi(state, x, orada, b) !== null);
    if (w) return { id: w.id, neden: 'yaninda' };
  }
  if (me.traitTurns?.[SNEAK] === stealthTurnKey(state)) return null;
  const buyuk = buyukYaninda(state, me, at);
  let algi: HareketIfsasi | null = null;
  for (const w of foes) {
    const siper = gorusSiperi(state, w, me, b);
    if (siper === null) continue;
    if (siper < 2 && !buyuk) return { id: w.id, neden: 'acikta' };
    if (!algi && passivePerception(state, w, at, lit) >= dc) algi = { id: w.id, neden: 'algi' };
  }
  return algi;
}

/** Kendi hareketi sayılan komutlar (188+): bittikleri yerde denetlenir. */
const HAREKET: ReadonlySet<Command['type']> = new Set(['move', 'jump', 'shift_move', 'climb', 'vertical_move', 'jump_down']);

/** Komutta kendi hareketiyle (ya da bineğiyle) girilen altıgenler; atlamada üstünden geçilenler de. */
export function hareketYolu(me: Combatant, events: readonly BattleEvent[]): Offset[] {
  const mine = (id: string) => id === me.id || id === me.riding;
  return events.flatMap((e) => (e.type === 'moved' && mine(e.actorId) ? e.path : e.type === 'jumped' && mine(e.actorId) ? line(e.from, e.to).slice(1) : []));
}

/** Başarılı bir komuttan sonra, komutu veren gizlenmişse ortaya çıkma olayı. */
export function revealEvent(before: BattleState, after: BattleState, cmd: Command, events: readonly BattleEvent[] = []): BattleEvent | null {
  if (!('actorId' in cmd)) return null;
  const v188 = siperGizlenOn(before) && HAREKET.has(cmd.type);
  const reason = REVEALING[cmd.type];
  const was = before.combatants[cmd.actorId];
  if ((!reason && !v188) || !was?.hidden) return null;
  const me = after.combatants[cmd.actorId];
  if (after.status !== 'active' || !me?.hidden) return null;
  // Görev METIN-DUZELT PR B (201+): "gizliliğin bozulmaz" diyen eşya gücü (Sessiz Kesim) saldırı komutunda da; eskiden yalnız tepki ve ek vuruşta.
  if (metinDuzelt2On(before) && cmd.type !== 'cast_spell' && events.some((e) => e.type === 'attack_resolved' && e.actorId === cmd.actorId) && keepsHidden136(after, cmd.actorId, [...events])) return null;
  // Kuyruk 18 H3: Supreme Sneak (Stealth Attack): hedefe göre ¾ ya da tam siperde saldıran gizli kalır (SRD: turun
  // sonunda siper; yaklaşık: saldırı anında). Anahtar supremeSneak (kural sürümü 14).
  if (cmd.type === 'attack' && cmd.cunning?.includes('stealth') && globalRule(before, 'supremeSneak')) {
    // Görev KARAR104-KALAN A6 (104+, SRD 5.2.1 s. 64 "if you end the turn behind Three-Quarters Cover or Total Cover"): saldırı
    // anında açığa çıkmaz; turun sonunda siper denetlenir (`supremeSneakEndEvents`). İşaret `traitTurns['supreme-sneak']`;
    // olay çağırana "açığa çıkma yerine" döner (aynı komutun saldırı açığa çıkışı da atlanır, `attackRevealEvents` skip).
    if (karar104On(before)) return { type: 'trait_turn', actorId: cmd.actorId, trait: SNEAK, key: stealthTurnKey(after) };
    const t = after.combatants[cmd.targetId];
    const lof = t ? lineOfFire(after, t, me) : null;
    if (lof && (lof.blocked || lof.cover >= 5)) return null;
  }
  const gruplu = !!before.groups?.length;
  if (gruplu ? cmd.type === 'move' || cmd.type === 'jump' : v188) {
    const path = hareketYolu(me, events);
    if (!gruplu && !path.length && (was.altitudeFt ?? 0) === (me.altitudeFt ?? 0)) return null;
    const f = hareketIfsasi(after, me, path, gizlenBaglami(after, me));
    if (!f) return null;
    const ad = after.combatants[f.id]?.name ?? '';
    return { type: 'revealed', actorId: cmd.actorId, reason: f.neden === 'yaninda' ? `${ad} yanı başında fark etti` : f.neden === 'acikta' ? `${ad} görüyor, siper yok` : `${ad} fark etti` };
  }
  return reason ? { type: 'revealed', actorId: cmd.actorId, reason } : null;
}
