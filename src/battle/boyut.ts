/**
 * Görev BOYUT-GERCEK (kural sürümü 189+; SRD 5.2.1 Large Form, Enlarge/Reduce): boyutu değişen gövdenin yeri.
 *
 * - Boyut Size Shift'in yolundan değişir: `effect_added` olayındaki `k109.sizeTo` (ikinci yol yok). Farkı: etki bitince asıl boyut döner
 *   (`k109.sizeStep` kademesi ve `Combatant.boyutAsil`; hesap `boyutSurum.ts` `adimliBoyut`).
 * - Büyüme (`boyutluEtki`, komutta): çapa en az kayar, yeni gövde eski gövdeyle kesişir (yaratık yerinden atlamaz; köşede altıgen gövde köşeyi dolduramadığı için çapa örtülmeyebilir); engele, uçuruma, başka yaratığın
 *   üstüne ve boyuna alçak tavanın altına sığmaz, kimseyi itmez. Yer yoksa kademe 0 (Enlarge: SRD "attains the maximum possible size in
 *   the space available"; Large Form komutu reddeder).
 * - Küçülme: çapa yerinde kalır (küçük gövde aynı çapada hep büyüğün içinde).
 * - Bitiş (`boyutEsitle`, reducer): etki nasıl biterse bitsin (süre, konsantrasyon, dispel, ölüm) boyut asıldan yeniden hesaplanır. Büyüyen
 *   gövde yerine sığmıyorsa en yakın sığan yere geçer; haritada hiç yer yoksa yer açılana dek küçük kalır (sıkışan yaratık olmaz).
 * - Binek: binici ile bineğin boyları artık uymuyorsa binici save'siz, bineğin yanına iner (`mounted.ts` `riderCleanup`, yer `inisYeri`).
 */
import { distance, hexKey, neighbors, sameHex, withinRange, type Offset } from '../rules/hex';
import { footprintDistance } from '../rules/footprint';
import { adjacentHexes } from '../rules/hexScale';
import { enterCost } from '../map/terrain';
import { bodyHeightFt, ceilingFt } from './altitude';
import { bodyAt } from './body';
import { adimliBoyut, asilBoyut, boyRank, boyutOn, gercekBoyut } from './boyutSurum';
import { diggable } from './burrow';
import { moverBand } from './cells';
import { hovers, isAirborne } from './flight';
import { heightMoveRule, isCliff } from './heights';
import { blockingOccupant, cageCrossed, placeProblem, stackFitProblem, terrainAt } from './movement';
import { riderOnMount, riderStackFt } from './riderCore';
import { slabsAt, standHeights, standingOn } from './stand';
import type { ActiveEffect, BattleState, Combatant } from './types';

type Boy = Combatant['size'];
const izgara = (s: BattleState) => ({ cols: s.map?.tiles[0]?.length ?? 0, rows: s.map?.tiles.length ?? 0 });
const yutulmus = (c: Combatant): boolean => !!c.effects?.some((e) => e.swallowedBy);

/** Yaratık (yeni boyutuyla) bu altıgenin zemininde durabilir mi (doluluk ayrı). */
function zeminUygun(state: BattleState, c: Combatant, h: Offset): boolean {
  const pos = c.pos as Offset;
  const t = terrainAt(state, h);
  if (t.outOfBounds) return false;
  if (c.burrowed) return diggable(state, h, c);
  const alt = c.altitudeFt ?? 0;
  // Batık ya da yarığın dibinde: yalnız aynı zeminde genişler.
  if (alt < 0) return state.map?.tiles[h.row]?.[h.col] === state.map?.tiles[pos.row]?.[pos.col] && t.movement !== 'blocked';
  if (alt > 0 && standingOn(state, c)) return standHeights(state, h).includes(alt);
  if (isAirborne(c)) return enterCost(t, true) !== null && !(t.movement === 'deadly' && hovers(c));
  return !placeProblem(state, h, c);
}

/** `c`nin gövdesi (boyutu `c.size`) `at` çapasına sığıyor mu. `eski`: şu an kapladığı altıgenler (zemini zaten altında). `tavan`: boyu da sığmalı. */
function sigar(state: BattleState, c: Combatant, at: Offset, eski: ReadonlySet<string>, tavan: boolean): boolean {
  const { cols, rows } = izgara(state);
  const alt = c.altitudeFt ?? 0, boy = bodyHeightFt(c), bant = moverBand(state, c);
  const yigin = tavan ? boy + riderStackFt(state, c) : boy;
  const yerde = !isAirborne(c) && !c.burrowed && !!heightMoveRule(state);
  return bodyAt(state, c, at).every((h) => {
    if (h.col < 0 || h.row < 0 || h.col >= cols || h.row >= rows) return false;
    if (!eski.has(hexKey(h)) && !zeminUygun(state, c, h)) return false;
    // Katmanlı harita: gövde uçurumun (2+ seviye) iki yanına birden yayılmaz. Forcecage: içi ile dışı arasına da.
    if ((yerde && isCliff(state, at, h)) || cageCrossed(state, at, h)) return false;
    if (slabsAt(state, h).some((f) => f > alt && f < alt + yigin)) return false;
    const ceil = tavan ? ceilingFt(state, h) : null;
    if (ceil !== null && yigin > ceil) return false;
    return !blockingOccupant(state, c, h, bant);
  });
}

const eskiGovde = (state: BattleState, c: Combatant): Offset[] => (c.pos ? bodyAt(state, c, c.pos) : []);

/** Büyüyen yaratığın yeni çapası (eski gövdesiyle kesişen, en az kayan; eşitlikte eski gövdesini en çok örten, satır, sütun); yer yoksa null. */
export function buyumeYeri(state: BattleState, c: Combatant, size: Boy): Offset | null {
  const pos = c.pos as Offset;
  const yeni: Combatant = { ...c, size };
  const eski = eskiGovde(state, c), eskiSet = new Set(eski.map(hexKey));
  // Gövdeler çapalarından en çok 3 (Gargantuan, 3 ft) ve 2 altıgen uzanır.
  const adaylar = withinRange(pos, 5, izgara(state)).flatMap((at) => {
    const govde = new Set(bodyAt(state, yeni, at).map(hexKey));
    const acik = eski.filter((h) => !govde.has(hexKey(h))).length;
    return acik < eski.length ? [{ at, d: distance(pos, at), acik }] : [];
  }).sort((a, b) => a.d - b.d || a.acik - b.acik || a.at.row - b.at.row || a.at.col - b.at.col);
  return adaylar.find((x) => sigar(state, yeni, x.at, eskiSet, true))?.at ?? null;
}

/** Etkisi biten yaratığın asıl boyuyla sığdığı en yakın çapa: önce yürünebilir altıgenlerden genişleyerek, yoksa kuş uçuşu en yakın; hiç yoksa null. */
export function donusYeri(state: BattleState, c: Combatant, size: Boy): Offset | null {
  const pos = c.pos as Offset;
  const yeni: Combatant = { ...c, size };
  const eski = new Set(eskiGovde(state, c).map(hexKey));
  const ok = (h: Offset) => sigar(state, yeni, h, eski, false);
  if (ok(pos)) return pos;
  const grid = izgara(state), ucan = isAirborne(c);
  const sira = (a: Offset, b: Offset) => distance(pos, a) - distance(pos, b) || a.row - b.row || a.col - b.col;
  const gorulen = new Set([hexKey(pos)]);
  for (let halka: Offset[] = [pos]; halka.length;) {
    const sonraki: Offset[] = [];
    for (const h of halka) for (const n of neighbors(h, grid)) {
      if (gorulen.has(hexKey(n))) continue;
      gorulen.add(hexKey(n));
      if (enterCost(terrainAt(state, n), ucan) !== null) sonraki.push(n);
    }
    sonraki.sort(sira);
    const yer = sonraki.find(ok);
    if (yer) return yer;
    halka = sonraki;
  }
  return withinRange(pos, grid.cols + grid.rows, grid).sort(sira).find(ok) ?? null;
}

/** Binici bu boyuyla bu bineğe binebilir mi (SRD: binek en az bir boy büyük; çağrılan bineğin kendi üst sınırı). */
export const binekUyar = (rider: Pick<Combatant, 'size'>, mount: Combatant): boolean => boyRank(mount.size) > boyRank(rider.size)
  && !(mount.summon?.mount?.maxRider && boyRank(rider.size) > boyRank(mount.summon.mount.maxRider));

/** Bineğin yanında (5 ft), binicinin bütün gövdesinin sığdığı en yakın çapa; yoksa null. */
export function inisYeri(state: BattleState, rider: Combatant, mount: Combatant): Offset | null {
  if (!mount.pos) return null;
  const { riding: _r, ...inen } = rider;
  const m = mount.pos, binek = bodyAt(state, mount, m), bos: ReadonlySet<string> = new Set();
  return withinRange(m, 8, izgara(state)).filter((h) => { const d = footprintDistance(binek, bodyAt(state, inen, h)); return d >= 1 && d <= adjacentHexes(state); })
    .sort((a, b) => distance(m, a) - distance(m, b) || a.row - b.row || a.col - b.col)
    .find((h) => sigar(state, inen as Combatant, h, bos, true)) ?? null;
}

/** Yaratık bu boya büyüyebiliyor mu: yeni çapası (`at`; yer değişmiyorsa yok) ya da yer yoksa null. */
function yerBul(state: BattleState, c: Combatant, size: Boy): { at?: Offset } | null {
  if (boyRank(size) <= boyRank(c.size) || !state.map || !c.pos) return {};
  if (yutulmus(c)) return null;
  const m = c.riding ? state.combatants[c.riding] : undefined;
  if (m && riderOnMount(state, c)) {
    // Binici: bineğe hâlâ uyuyorsa üstte kalır (yığın tavana sığmalı), uymuyorsa yanına inecek yer gerekir.
    const buyuk: Combatant = { ...c, size };
    if (!binekUyar(buyuk, m)) return inisYeri(state, buyuk, m) ? {} : null;
    return stackFitProblem({ ...state, combatants: { ...state.combatants, [c.id]: buyuk } }, m, m.pos as Offset) ? null : {};
  }
  const at = buyumeYeri(state, c, size);
  return at && (sameHex(at, c.pos) ? {} : { at });
}

/**
 * Süren etkiye boyut kademesini yazar (189+, yalnız `data/boyut.json` kaynakları). `yersiz`: büyüyecek yer yok; etki kademe 0 ile döner
 * (öteki yararları işler). 188 ve altında ve öteki etkilerde etki aynen.
 */
export function boyutluEtki(state: BattleState, target: Combatant, effect: ActiveEffect): { effect: ActiveEffect; yersiz: boolean } {
  if (!boyutOn(state) || !gercekBoyut(effect)) return { effect, yersiz: false };
  const adim = effect.size as 1 | -1;
  const kalan = (target.effects ?? []).filter((e) => e.id !== effect.id);
  const kademe = (step: 1 | 0 | -1): ActiveEffect => ({ ...effect, k109: { ...effect.k109, sizeStep: step } });
  const to = adimliBoyut(asilBoyut(target), [...kalan, kademe(adim)]);
  const yer = yerBul(state, target, to);
  if (!yer) return { effect: kademe(0), yersiz: true };
  const e = kademe(adim);
  return { effect: { ...e, k109: { ...e.k109, sizeTo: to, ...(yer.at ? { sizeAt: yer.at } : {}) } }, yersiz: false };
}

/** Reducer eşitlemesi: boyutu etkiyle değişmiş yaratıklarda boyut = asıl + süren kademeler; büyüyüp sığmayan en yakın sığan yere geçer. */
export function boyutEsitle(state: BattleState): BattleState {
  let next = state;
  for (const id in state.combatants) {
    const c = state.combatants[id] as Combatant;
    if (c.boyutAsil === undefined) continue;
    const size = adimliBoyut(c.boyutAsil, c.effects);
    const suruyor = !!c.effects?.some((e) => e.k109?.sizeStep !== undefined);
    let boy = size, pos = c.pos;
    if (boyRank(size) > boyRank(c.size) && state.map && c.pos && c.life !== 'dead' && !yutulmus(c) && !(c.riding && riderOnMount(state, c))) {
      const yer = donusYeri(next, c, size);
      if (yer) pos = yer; else boy = c.size;
    }
    const bitti = !suruyor && boy === c.boyutAsil;
    if (boy === c.size && pos === c.pos && !bitti) continue;
    const { boyutAsil: asil, ...oteki } = c;
    next = { ...next, combatants: { ...next.combatants, [id]: { ...oteki, size: boy, pos, ...(bitti ? {} : { boyutAsil: asil }) } as Combatant } };
  }
  return next;
}
