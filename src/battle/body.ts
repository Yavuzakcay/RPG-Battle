/**
 * Görev A6: yaratığın haritadaki gövdesi (çok altıgenli boyut). `BattleState.multiHex` açıkken Large, Huge ve
 * Gargantuan yaratıklar birden çok altıgen kaplar (`src/rules/footprint.ts`, harita/belgeler/COKLU-ALTIGEN.md); kapalıyken
 * (varsayılan) ve Medium ve altında gövde tek altıgendir: bu modülün bütün yardımcıları eski hesapla birebir aynıdır.
 */
import { footprint, footprintDistance, isMultiSize, shapesFor, sizeGap, type FootprintSize } from '../rules/footprint';
import { HEX_FEET_DEFAULT, hexFeetOf } from '../rules/hexScale';
import { distance, offsetToAxial, sameHex, type Offset } from '../rules/hex';
import { ruleVersion } from './ruleVersion';
import { binekMb4On } from './binekSurum';
import type { BattleState, Combatant } from './types';
import { MESAFE166_VERSION } from './mesafe166Surum';

/** Kuyruk K69: test sayacı: çok altıgen yoluna kaç kez girildi (bayrak kapalıyken hiç artmamalı: hızlı yol). */
export const bodyStats = { multi: 0 };

/** Çok altıgen bayrakları (Kuyruk 43: `multiHexMax` klasik haritada Gargantuan'ı Huge şekline indirir). */
type MH = Pick<BattleState, 'multiHex' | 'multiHexMax'> & Partial<Pick<BattleState, 'hexFeet'>>;

/** Yaratığın bu savaştaki ayak izi boyutu. */
export function bodySize(state: MH, c: Pick<Combatant, 'size'>): FootprintSize {
  return c.size === 'G' && state.multiHexMax === 'H' ? 'H' : (c.size as FootprintSize);
}

/** Çok altıgen kuralı bu yaratıkta geçerli mi. */
export function isMultiHex(state: MH, c: Pick<Combatant, 'size'>): boolean {
  if (!state.multiHex) return false;
  // Kuyruk MB4 (72+, ⚠ karar): bineğinin üstündeki binici tek altıgen (bineğin çapası): hedefleme, menzil, görüş, siper, alan.
  if ((c as Partial<Combatant>).riding && binekMb4On(state as Pick<BattleState, 'kuralSurumu' | 'multiHex'>)) return false;
  // Görev V2-HARITA B2: çok altıgenli boyutlar ızgara ölçeğine göre `data/ayak-izi.json`'dan (5 ft: L/H/G).
  const big = isMultiSize(c.size as FootprintSize, hexFeetOf(state));
  if (big) bodyStats.multi++;
  return big;
}

/** Yaratık `at` çapasında dursaydı kaplayacağı altıgenler. */
export function bodyAt(state: MH, c: Pick<Combatant, 'size'>, at: Offset): Offset[] {
  return isMultiHex(state, c) ? footprint(at, bodySize(state, c), hexFeetOf(state)) : [at];
}

/** Yaratığın kapladığı altıgenler (konumsuzsa boş). */
export function bodyOf(state: MH, c: Pick<Combatant, 'size' | 'pos'>): Offset[] {
  return c.pos ? bodyAt(state, c, c.pos) : [];
}

/** Görev V2-YZ-HIZ: şeklin çapaya göre eksenel farkları (ızgara ölçeği × boyut başına bir kez). */
const DELTAS = new Map<string, ReadonlySet<number>>();
const deltaKey = (dq: number, dr: number): number => dq * 1024 + dr;
function shapeDeltas(hexFeet: number, size: FootprintSize): ReadonlySet<number> {
  const k = `${hexFeet}:${size}`;
  let s = DELTAS.get(k);
  if (!s) { s = new Set(shapesFor(hexFeet)[size].map((d) => deltaKey(d.q, d.r))); DELTAS.set(k, s); }
  return s;
}

/**
 * Altıgen bu yaratığın gövdesinde mi. Görev V2-YZ-HIZ: çok altıgende ayak izi dizisi kurulmaz; altıgenin çapaya eksenel farkı
 * şeklin içinde mi (ofset ↔ eksenel birebir: `bodyOf(…).some(sameHex)` ile aynı sonuç).
 */
export function covers(state: MH, c: Pick<Combatant, 'size' | 'pos'>, h: Offset): boolean {
  if (!c.pos) return false;
  if (!isMultiHex(state, c)) return sameHex(c.pos, h);
  const a = offsetToAxial(c.pos);
  const b = offsetToAxial(h);
  const dq = b.q - a.q;
  const dr = b.r - a.r;
  if (Math.abs(dq) > 64 || Math.abs(dr) > 64) return false;
  return shapeDeltas(hexFeetOf(state), bodySize(state, c)).has(deltaKey(dq, dr));
}

/**
 * Görev V2-YZ-HIZ: altıgeni gövdesiyle kaplayan konumlu yaratıklar, `Object.values(state.combatants)` sırasıyla (her
 * `Object.values(…).find((c) => c.pos !== null && covers(state, c, h) && …)` taraması bunun `.find(…)`'ıyla aynı ilk sonucu
 * verir). Dizin durumun savaşçı nesnesi başına bir kez kurulur (durum değişmez: yeni durum yeni nesne); çok altıgen bayrakları,
 * ölçek ve kural sürümü anahtarda.
 */
const OCC = new WeakMap<object, { multi?: boolean; max?: BattleState['multiHexMax']; ft?: number; surum?: number; map: Map<number, Combatant[]> }>();
const NONE: readonly Combatant[] = [];
export function coveringAt(state: MH & Pick<BattleState, 'combatants'> & Partial<Pick<BattleState, 'kuralSurumu'>>, h: Offset): readonly Combatant[] {
  let o = OCC.get(state.combatants);
  if (!o || o.multi !== state.multiHex || o.max !== state.multiHexMax || o.ft !== state.hexFeet || o.surum !== state.kuralSurumu) {
    const map = new Map<number, Combatant[]>();
    for (const c of Object.values(state.combatants)) {
      if (c.pos === null) continue;
      for (const x of bodyOf(state, c)) {
        const k = (x.col + 1024) * 4096 + (x.row + 1024);
        const list = map.get(k);
        if (list) list.push(c); else map.set(k, [c]);
      }
    }
    o = { multi: state.multiHex, max: state.multiHexMax, ft: state.hexFeet, surum: state.kuralSurumu, map };
    OCC.set(state.combatants, o);
  }
  return o.map.get((h.col + 1024) * 4096 + (h.row + 1024)) ?? NONE;
}

/** İki yaratık arasındaki mesafe (altıgen): gövdelerin en yakın iki altıgeni arası; tek altıgenlide `distance`. */
export function gap(state: MH, a: Pick<Combatant, 'size' | 'pos'>, b: Pick<Combatant, 'size' | 'pos'>): number {
  if (!a.pos || !b.pos) return Infinity;
  const ma = isMultiHex(state, a);
  const mb = isMultiHex(state, b);
  if (!ma && !mb) return distance(a.pos, b.pos);
  return sizeGap(hexFeetOf(state), ma ? bodySize(state, a) : null, a.pos, mb ? bodySize(state, b) : null, b.pos);
}

/** Görev YZ-HIZ: `a` `at` çapasında dursaydı `b` ile gövdeler arası mesafe (`gap`'in varsayımsal konumlu hâli). */
export function gapFromAt(state: MH, a: Pick<Combatant, 'size'>, at: Offset, b: Pick<Combatant, 'size' | 'pos'>): number {
  if (!b.pos) return Infinity;
  return sizeGap(hexFeetOf(state), isMultiHex(state, a) ? bodySize(state, a) : null, at, isMultiHex(state, b) ? bodySize(state, b) : null, b.pos);
}

/** Yaratığın `at` çapasındaki gövdesi ile bir altıgen arası (`from`/`to` adımları için). */
export function gapAt(state: MH, c: Pick<Combatant, 'size'>, at: Offset, h: Offset): number {
  return isMultiHex(state, c) ? sizeGap(hexFeetOf(state), bodySize(state, c), at, null, h) : distance(at, h);
}

// --- Kuyruk K69 (kural sürümü 53): ortak ayak izi çözücüsü ------------------------------------------------------------
// Bütün yeni gövde denetimleri buradan geçer; bayrak kapalıyken ya da sürüm < 53'te çapa altıgeni (eski hesap aynen).

type MHV = MH & Pick<BattleState, 'kuralSurumu'>;

/** Çok altıgen K69 kuralları bu yaratıkta geçerli mi (bayrak açık, sürüm 53+, Large ve üstü). */
export const isMultiHex53 = (state: MHV, c: Pick<Combatant, 'size'>): boolean => !!state.multiHex && ruleVersion(state) >= 53 && isMultiHex(state, c);

/** Etkiye açık altıgenler: K69'da gövde, değilse yalnız çapa. */
export function footprintOf(state: MHV, c: Pick<Combatant, 'size' | 'pos'>): Offset[] {
  if (!c.pos) return [];
  return isMultiHex53(state, c) ? bodyAt(state, c, c.pos) : [c.pos];
}

/** Yaratık bu altıgen kümesine (`col,row` anahtarları) değiyor mu: K69'da gövdenin herhangi bir altıgeni, değilse çapa. */
export function touches(state: MHV, c: Pick<Combatant, 'size' | 'pos'>, keys: ReadonlySet<string>): boolean {
  if (!c.pos) return false;
  if (!isMultiHex53(state, c)) return keys.has(`${c.pos.col},${c.pos.row}`);
  return bodyAt(state, c, c.pos).some((h) => keys.has(`${h.col},${h.row}`));
}

/** Yaratığın bir altıgene uzaklığı (altıgen): K69'da gövdenin en yakın altıgeninden, değilse çapadan. */
export function reachToHex(state: MHV, c: Pick<Combatant, 'size' | 'pos'>, h: Offset): number {
  if (!c.pos) return Infinity;
  return isMultiHex53(state, c) ? sizeGap(hexFeetOf(state), bodySize(state, c), c.pos, null, h) : distance(c.pos, h);
}

/** Yaratık bu altıgenlerden birine değiyor mu (`touches`'ın altıgen listesi biçimi). */
export const touchesHexes = (state: MHV, c: Pick<Combatant, 'size' | 'pos'>, hexes: readonly Offset[]): boolean =>
  touches(state, c, new Set(hexes.map((h) => `${h.col},${h.row}`)));

/**
 * Aura uzaklığı (altıgen): K69'da (sürüm 53, çok altıgen) auranın merkezi sahibinin çapa altıgeni (Huge/Gargantuan'da orta,
 * Large'da sol üst), kapsama hedefin ayak izi (yürüyen alanlarla aynı ölçü); değilse eski `gap` (gövdeler arası).
 */
export function auraGap(state: MHV, owner: Pick<Combatant, 'size' | 'pos'>, c: Pick<Combatant, 'size' | 'pos'>): number {
  if (!owner.pos || !c.pos) return Infinity;
  if (!isMultiHex53(state, owner) && !isMultiHex53(state, c)) return gap(state, owner, c);
  // MESAFE-GOVDE-2 (166+ ince ızgara): aura sahibinin gövdesinin kenarından (SRD Emanation); öncesinde ve 5 ft'te çapadan.
  if (ruleVersion(state) >= MESAFE166_VERSION && hexFeetOf(state) < HEX_FEET_DEFAULT) return gap(state, owner, c);
  return footprintDistance([owner.pos], footprintOf(state, c));
}
