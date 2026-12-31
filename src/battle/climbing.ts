/**
 * Kuyruk K71b (kural sürümü 57+; `harita/belgeler/K71-PLAN.md` §4.1, K68 karar 9 geri alındı): herkes için duvara tırmanma.
 *
 * - **Kim:** uçmayan, süzülmeyen ve tırmanma hızı olmayan herkes ("Çeviklik tırmanıcısı"). Tırmanma hızı olan (Spider Climb,
 *   `climber`, Roving) K68b kuralıyla zarsız ve ek maliyetsiz tırmanır (`altitude.ts` `climbMove`).
 * - **Yüzey:** bitişik, geçilmez, tepesi bilinen (`obstacleTopFt` sonlu) ve tırmanılabilir engel (`data/dikey.json` `tirmanma`:
 *   sınıf kaba DC 10 / duvar DC 12 / pürüzsüz DC 15, çarpan 2/2/3; `tirmanilmaz` listesi). Tavana tutunma yok.
 * - **Zar:** tırmanışa başlarken (yerden ilk yükseliş) bir kez Çeviklik kontrolü: d20 + DEX değiştiricisi (beceri yetkinliği yok;
 *   Akrobasi değil). Görev BECERI-SRD (144+): Strength (Athletics) kontrolü, yetkinlik uygulanır (`climbCheckEvent`). Tutmazsa düşme yok; yerinde kalır, o tırmanış adımının (5 ft) hareketi (çarpan altıgen) yanar.
 * - **Maliyet:** 5 ft dikey ya da duvarda bir altıgen = çarpan altıgen. Duvar tepesine (engel tepesi) dek; tepede DURULMAZ
 *   (K5): yalnız üstünden öte yana geçilir (`movement.ts`), sonra inilir.
 * Saf; zar `rng` ile (zar defteri ve replay aynen).
 */
import { duvarKurali } from './donukHavaSurum';
import { kucukEsya } from './zemin226';
import dikeyData from '../../data/dikey.json';
import { isIncapacitated, speedZero } from '../rules/conditions';
import { rollD20, rollTag, type Rng } from '../rules/dice';
import { neighbors, type Offset } from '../rules/hex';
import { dikeyHexes } from '../rules/hexScale';
import { ALT, altitudeCapFt, altitudeOf, ceilingOver } from './altitude';
import { bodyAt, isMultiHex53 } from './body';
import { fail, finish, type CommandResult } from './common';
import { obstacleTopFt } from './cover';
import { finishCheck } from './effectDice';
import { climbs, effectSpeedZero, fliesOrHovers } from './flight';
import { terrainAt } from './movement';
import { objectAt } from './objectData';
import { speedHexes } from './reduce';
import { checkBase, ruleVersion } from './ruleVersion';
import { buyuKimlikle } from '../data';
import { dikeyOf } from './vertical';
import { heightDelta, heightMoveRule, isCliff, katmanOn, levelFeet } from './heights';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';
import { helpBase, helpFor, helpUsed } from './helpCheck';
import type { TerrainType } from '../map/terrain';
import { binekMb3On } from './binekSurum';
import { beceriSrdOn } from './beceriSrdSurum';
import { beceriKalanOn } from './beceriKalanSurum';
import { checkMode, skillBonus, SKILLS } from '../rules/skills';

/** Kuyruk K71b: herkes için tırmanmanın kural sürümü. */
export const CLIMB_VERSION = 57;
export const climbOn = (s: Pick<BattleState, 'kuralSurumu'>): boolean => ruleVersion(s) >= CLIMB_VERSION;

interface ClimbClass { dc: number; carpan: number; tr: string; en: string }
const T = dikeyData.tirmanma;
export const CLIMB_CLASSES = T.siniflar as Record<string, ClimbClass>;
type Table = 'harf' | 'nesne' | 'buyu' | 'engel';
const MAP: Record<Table, Record<string, string>> = { harf: T.harf, nesne: T.nesne, buyu: T.buyu, engel: T.engel };
const NO: Record<Table, Set<string>> = {
  harf: new Set(T.tirmanilmaz.harf), nesne: new Set(T.tirmanilmaz.nesne), buyu: new Set(T.tirmanilmaz.buyu), engel: new Set(T.tirmanilmaz.engel),
};
const pick = (table: Table, key: string | undefined): string | null => (!key || NO[table].has(key) ? null : MAP[table][key] ?? null);

/** Tırmanılabilir yüzey (sınıf, DC, çarpan, tepe). Kuyruk K71d: `cliff` katman uçurumunun yüzü (tepe = zemin farkı). */
export interface ClimbSurface { sinif: string; dc: number; carpan: number; topFt: number; hex: Offset; cliff?: true }

/**
 * Kuyruk K71d (sürüm 59+): katman uçurumu yüzeyinin sınıfı (`climb` komutu ve uçurum yüzü). Varış altıgeninin harfi için varyant
 * `dikey.yuzey` ezmesi (`tirmanilmaz`: null), yoksa `katmanUcurum` (kaba); varış zorlu araziyse çarpan en az `zorluCarpan` (SRD:
 * zorlu arazide her ft 2 ek ft).
 */
export function cliffClass(state: BattleState, to: Offset, c?: Pick<Combatant, 'size'>): { sinif: string; dc: number; carpan: number; tr: string } | null {
  const ch = state.map?.tiles[to.row]?.[to.col];
  const over = ch ? dikeyOf(state)?.yuzey?.[ch] : undefined;
  if (over === 'tirmanilmaz') return null;
  const sinif = over && CLIMB_CLASSES[over] ? over : T.katmanUcurum;
  const k = CLIMB_CLASSES[sinif];
  if (!k) return null;
  const rough = terrainAt(state, to).movement === 'difficult' && !(c && kucukEsya(state, c, to));
  return { sinif, dc: k.dc, carpan: rough ? Math.max(k.carpan, T.zorluCarpan) : k.carpan, tr: k.tr };
}

/**
 * Tırmanışın başlangıç zarı (K71b iç işlevi; duvar, uçurum yüzü ve katman `climb` komutu ortak): Çeviklik kontrolü; tutmazsa düşme
 * yok, ilk 5 ft'in hareketi (5 ft × çarpan, kalan hareketle sınırlı) yanar. `what`: günlük metninin başı.
 */
export function climbAttempt(state: BattleState, actor: Combatant, cls: { dc: number; carpan: number; tr: string }, what: string, left: number, rng: Rng):
  { ok: boolean; event: Extract<BattleEvent, { type: 'map_effect' }>; /** Görev BECERI-SRD (144+): kullanılan kontrole yardım biter. */ extra: BattleEvent[] } {
  const help = helpFor(state, actor, 'athletics');
  const check = climbCheckEvent(state, actor, cls.dc, `${what} (${cls.tr}, DC ${cls.dc})`, rng, help);
  const extra = helpUsed(actor, help);
  if (check.roll?.success) return { ok: true, event: check, extra };
  const burn = Math.min(left, dikeyHexes(ALT.stepFt, cls.carpan, state));
  return { ok: false, event: { ...check, text: `${check.text}: tutunamadı (yerinde kaldı, ${burn} altıgen hareket yandı)`, burnMove: burn }, extra };
}

const same = (a: Offset, b: Offset): boolean => a.col === b.col && a.row === b.row;

/** Altıgendeki engelin yüzey sınıfı (yoksa ya da tırmanılmazsa null). */
function surfaceClass(state: BattleState, h: Offset): string | null {
  for (const z of state.map?.zones ?? []) {
    if (z.surface || !z.hexes.some((x) => same(x, h))) continue;
    if (z.cage) return null;
    if (z.barrier?.blocksMove) return pick('engel', z.barrier.kind);
    const zone = duvarKurali(state, z, buyuKimlikle(z.spellId)?.mechanics.zone);
    if (zone?.solid) return pick('buyu', z.spellId);
    if (zone?.occupy) return null;
  }
  const obj = state.map?.objects?.length ? objectAt(state, h) : undefined;
  if (obj) return pick('nesne', obj.kind);
  const ch = state.map?.tiles[h.row]?.[h.col];
  const over = ch ? dikeyOf(state)?.yuzey?.[ch] : undefined;
  if (over) return over === 'tirmanilmaz' ? null : (CLIMB_CLASSES[over] ? over : null);
  return pick('harf', ch);
}

/** Altıgendeki tırmanılabilir yüzey (sürümden bağımsız okuma; çağıran sürümü denetler). */
export function surfaceAt(state: BattleState, h: Offset, t: TerrainType = terrainAt(state, h)): ClimbSurface | null {
  if (t.movement !== 'blocked' || t.outOfBounds || t.flyersPass) return null;
  const top = obstacleTopFt(state, h, t);
  if (!Number.isFinite(top) || top <= 0) return null;
  const sinif = surfaceClass(state, h);
  const k = sinif ? CLIMB_CLASSES[sinif] : undefined;
  return sinif && k ? { sinif, dc: k.dc, carpan: k.carpan, topFt: Math.min(top, ALT.maxFt), hex: h } : null;
}

/** Çeviklik tırmanıcısı (sürüm 57+): uçmayan, süzülmeyen, tırmanma hızı olmayan. */
// Kuyruk MB3 (69+, B14): binicisi üstündeki binek Çeviklik tırmanışı yapmaz.
export const dexClimber = (state: BattleState, c: Combatant): boolean => climbOn(state) && !fliesOrHovers(c) && !climbs(c, state) && !(c.rider && binekMb3On(state));

const gridOf = (state: BattleState) => ({ cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 });

/**
 * Yaratığın (gövdesinin) bitişiğindeki tırmanılabilir yüzeyler. Kuyruk K71d (sürüm 59+, `heightMove` açık): katman uçurumunun
 * yüzü de (bitişik altıgen 2+ seviye yüksek, rampasız; tepe = zemin farkı, sınıf `cliffClass`): duvar gibi tırmanılır, yüzde
 * tutunulur; üste çıkış `climb` komutuyla.
 */
export function surfacesNear(state: BattleState, c: Combatant, at: Offset | null = c.pos): ClimbSurface[] {
  if (!at || !state.map) return [];
  const size = gridOf(state);
  const body = isMultiHex53(state, c) ? bodyAt(state, c, at) : [at];
  const cliffs = katmanOn(state) && !!heightMoveRule(state);
  const out: ClimbSurface[] = [];
  const seen = new Set<string>();
  for (const b of body) for (const n of neighbors(b, size)) {
    const k = `${n.col},${n.row}`;
    if (seen.has(k) || body.some((x) => same(x, n))) continue;
    seen.add(k);
    const s = surfaceAt(state, n);
    if (s) out.push(s);
    else if (cliffs && isCliff(state, b, n) && heightDelta(state, b, n) > 0) {
      const cls = cliffClass(state, n);
      if (cls) out.push({ sinif: cls.sinif, dc: cls.dc, carpan: cls.carpan, topFt: heightDelta(state, b, n) * levelFeet(state), hex: n, cliff: true });
    }
  }
  return out;
}

/** İrtifadaki tırmanıcının tutunduğu en kolay yüzey (tepesi en az irtifa kadar); yoksa null. */
export function holdSurface(state: BattleState, c: Combatant, at: Offset | null = c.pos, alt = altitudeOf(c)): ClimbSurface | null {
  const ok = surfacesNear(state, c, at).filter((s) => s.topFt >= alt);
  return ok.sort((a, b) => a.carpan - b.carpan || a.dc - b.dc)[0] ?? null;
}

/**
 * Tırmanma kontrolünün başarı olasılığı. 143 ve altı (ya da durumsuz çağrı): d20 + DEX ≥ DC, avantaj sayılmaz. Görev BECERI-SRD
 * (144+): d20 + Athletics bonusu ≥ DC, kontrolün kipiyle (avantaj 1 − (1 − p)², dezavantaj p²; Rage, Remarkable Athlete,
 * Poisoned…). Görev BECERI-KALAN (146+): dostun kontrole yardımı (Help, `helpCheck`) da avantaj sayılır (atışla aynı `helpBase`).
 */
export function climbOdds(c: Combatant, dc: number, state?: BattleState): number {
  const p1 = (bonus: number): number => Math.max(0, Math.min(1, (21 - dc + bonus) / 20));
  if (!state || !beceriSrdOn(state)) return p1(c.modifiers.dex);
  const p = p1(skillBonus(c, 'athletics'));
  const base = beceriKalanOn(state) ? helpBase(helpFor(state, c, 'athletics')) : 'normal';
  const mode = checkMode(c, 'athletics', checkBase(state, c, base, 'athletics'));
  return mode === 'advantage' ? 1 - (1 - p) ** 2 : mode === 'disadvantage' ? p * p : p;
}

/**
 * Tırmanma kontrolü: `map_effect` (kural `climb`), zar olayda. 143 ve altı yetkinliksiz Çeviklik kontrolü; Görev BECERI-SRD (144+)
 * Strength (Athletics) kontrolü, ortak beceri yolu (`maprules.ts` `checkEffect` ile aynı: yetkinlik/uzmanlık, Jack of All Trades,
 * Rage/Remarkable Athlete avantajı, Poisoned/Frightened, Reliable Talent, Guidance, Exhaustion).
 */
export function climbCheckEvent(state: BattleState, c: Combatant, dc: number, what: string, rng: Rng, help?: ActiveEffect): Extract<BattleEvent, { type: 'map_effect' }> {
  if (beceriSrdOn(state)) {
    // Kontrole yardım (Help, 144+): avantaj; tüketen olay çağıranda (`helpUsed`).
    const mode = checkMode(c, 'athletics', checkBase(state, c, helpBase(help), 'athletics'));
    const bonus = skillBonus(c, 'athletics');
    const d = rollD20(mode, rollTag(rng, { by: c.id, kind: 'check', bonus }));
    const r = finishCheck(c, 'athletics', d.kept, bonus, dc, mode, rng);
    return { type: 'map_effect', rule: 'climb', targetId: c.id, text: what,
      roll: { label: SKILLS.athletics.name, dc, d20: d.rolls, natural: d.kept, total: r.total, success: r.total >= dc, mode },
      ...(r.extra.length ? { bonusDice: r.extra } : {}) };
  }
  const ab = 'dex';
  const adv = !!c.effects?.some((e) => e.checkAdv?.includes(ab));
  const dis = !!c.effects?.some((e) => e.checkDis?.includes(ab));
  const base0 = adv && !dis ? 'advantage' : dis && !adv ? 'disadvantage' : 'normal';
  const mode = checkBase(state, c, base0);
  const bonus = c.modifiers.dex;
  const d = rollD20(mode, rollTag(rng, { by: c.id, kind: 'check', bonus }));
  const r = finishCheck(c, ab, d.kept, bonus, dc, mode, rng);
  return { type: 'map_effect', rule: 'climb', targetId: c.id, text: what,
    roll: { label: 'Çeviklik', dc, d20: d.rolls, natural: d.kept, total: r.total, success: r.total >= dc, mode },
    ...(r.extra.length ? { bonusDice: r.extra } : {}) };
}

const cannotHold = (c: Combatant): boolean => c.conditions.includes('Prone') || isIncapacitated(c.conditions) || speedZero(c.conditions) || effectSpeedZero(c);

/** İrtifadaki Çeviklik tırmanıcısı duvarda tutunuyor mu (Prone/Incapacitated/hız 0 düşürür; tavana tutunmaz). */
export function dexClimberHolds(state: BattleState, c: Combatant): boolean {
  if (!c.pos || cannotHold(c)) return false;
  return holdSurface(state, c) !== null;
}

/** Çeviklik tırmanıcısının dikey hareketi (`vertical_move`, sürüm 57+). */
export function dexClimbMove(state: BattleState, actor: Combatant, from: number, to: number, rng: Rng): CommandResult {
  if (!actor.pos) return fail('Hedef bulunamadı.');
  if (from < 0) return fail('Yarıktan çıkmak için yarık tırmanışını kullan.');
  if (cannotHold(actor)) return fail('Tırmanamaz: hızı 0, Prone ya da Incapacitated.');
  const near = surfacesNear(state, actor);
  if (!near.length) return fail('Tırmanılacak yüzey yok (bitişikte tepesi bilinen, tırmanılabilir engel olmalı).');
  const capTop = Math.max(...near.map((s) => s.topFt));
  const cap = ceilingOver(state, actor) === null ? capTop : Math.min(capTop, altitudeCapFt(state, actor));
  if (to > cap) return fail(`Engel tepesi ${cap} ft: daha yükseğe tırmanılmaz.`);
  // Yükselişte hedef irtifaya uzanan en kolay yüzey; inişte şimdiki irtifada tutunulan.
  const s = holdSurface(state, actor, actor.pos, Math.max(from, to));
  if (!s) return fail('Bu irtifada tutunacak yüzey yok.');
  const d = Math.abs(to - from);
  const cost = dikeyHexes(d, s.carpan, state);
  const left = speedHexes(actor, state) - actor.movementUsed;
  if (cost > left) return fail(`Yeterli hareket yok (${d} ft tırmanma = ${cost} altıgen).`);
  const events: BattleEvent[] = [];
  if (from <= 0 && to > 0) {
    const r = climbAttempt(state, actor, { dc: s.dc, carpan: s.carpan, tr: CLIMB_CLASSES[s.sinif]?.tr ?? s.sinif }, `${actor.name} tırmanmaya başlıyor`, left, rng);
    if (!r.ok) return finish(state, [r.event, ...r.extra]);
    events.push(r.event, ...r.extra);
  }
  events.push({ type: 'altitude_changed', targetId: actor.id, altitudeFt: to, label: to > from ? 'Tırmanma' : 'İniş (tırmanarak)', cost, byId: actor.id, gentle: false, ...(to > 0 ? { climb: true as const } : {}) });
  return finish(state, events);
}

/** Arayüz ve YZ: yerdeki Çeviklik tırmanıcısının tırmanma bilgisi (DC, çarpan, tepe) ya da null. */
export function climbStartInfo(state: BattleState, c: Combatant): { dc: number; carpan: number; topFt: number; sinif: string } | null {
  if (!dexClimber(state, c) || !c.pos || altitudeOf(c) !== 0 || cannotHold(c)) return null;
  const near = surfacesNear(state, c);
  if (!near.length) return null;
  const best = [...near].sort((a, b) => a.dc - b.dc || a.carpan - b.carpan)[0] as ClimbSurface;
  return { dc: best.dc, carpan: best.carpan, topFt: Math.max(...near.map((s) => s.topFt)), sinif: best.sinif };
}
