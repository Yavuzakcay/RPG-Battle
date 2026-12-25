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
 * - 190+ (BOYUT-GERCEK-2): iksirler ve paketin `boyut` ilkeli de bu yoldan; +2 kademe isteyen güç yer darsa +1'le yetinir. Uzayan kılığın
 *   (`ActiveEffect.uzun`) dikey boyu `Combatant.boyFt`: tavan ya da üstteki döşeme alçaksa ona dek; kendi yolunu, uçuşunu ve sığmasını
 *   etkilemez (`altitude.ts` `govdeBoyFt`).
 * - Binek: binici ile bineğin boyları artık uymuyorsa binici save'siz, bineğin yanına iner (`mounted.ts` `riderCleanup`, yer `inisYeri`).
 */
import jeton from '../../data/token-sizes.json';
import { distance, hexKey, neighbors, sameHex, withinRange, type Offset } from '../rules/hex';
import { footprintDistance } from '../rules/footprint';
import { adjacentHexes } from '../rules/hexScale';
import { enterCost } from '../map/terrain';
import { ceilingFt, ceilingOver, govdeBoyFt } from './altitude';
import { bodyAt, covers } from './body';
import { adimliBoyut, asilBoyut, boyRank, boyut2On, boyutGrubu, boyutOn, gercekBoyut, golgeKaldir } from './boyutSurum';
import { diggable } from './burrow';
import { moverBand } from './cells';
import { isTargetable } from './common';
import { hovers, isAirborne } from './flight';
import { heightMoveRule, isCliff } from './heights';
import { blockingOccupant, cageCrossed, placeProblem, stackFitProblem, terrainAt } from './movement';
import { riderOnMount, riderStackFt } from './riderCore';
import { slabAbove, slabsAt, standHeights, standingOn } from './stand';
import type { ActiveEffect, BattleState, Combatant } from './types';

const IRK = jeton.race as Record<string, number>;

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
  const alt = c.altitudeFt ?? 0, boy = govdeBoyFt(c), bant = moverBand(state, c);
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
 * Süren etkiye boyut kademesini yazar (189+, yalnız gerçek boyut kaynakları: `boyutSurum.ts` `gercekBoyut`). `dar`: istenen kademe
 * sığmadı (190+ +2 isteyen +1'le yetinir); `yersiz`: hiç büyüyecek yer yok, etki kademe 0 ile döner (öteki yararları işler). 188 ve
 * altında ve öteki etkilerde etki aynen.
 */
export function boyutluEtki(state: BattleState, target: Combatant, effect: ActiveEffect): { effect: ActiveEffect; yersiz: boolean; dar: boolean } {
  if (!boyutOn(state) || !gercekBoyut(state, effect)) return { effect, yersiz: false, dar: false };
  const adim = effect.size as 2 | 1 | -1, grup = boyutGrubu(effect);
  // Aynı etki sayılan (iksir, Enlarge/Reduce) önceki etki yerini bırakır; aynı alt sınıfın öteki kademesi kalır (büyüğü geçerli).
  const kalan = (target.effects ?? []).filter((e) => e.id !== effect.id && !(boyut2On(state) && !effect.k109?.sizeGrup && boyutGrubu(e) === grup));
  const kademe = (step: 2 | 1 | 0 | -1): ActiveEffect => ({ ...effect, k109: { ...effect.k109, sizeStep: step, ...(boyut2On(state) ? { sizeGrup: grup } : {}) } });
  for (let n: number = adim; n !== 0; n -= Math.sign(adim)) {
    const e = kademe(n as 2 | 1 | -1);
    const to = adimliBoyut(asilBoyut(target), [...kalan, e]);
    const yer = yerBul(state, target, to);
    if (yer) return { effect: { ...e, k109: { ...e.k109, sizeTo: to, ...(yer.at ? { sizeAt: yer.at } : {}) } }, yersiz: false, dar: n !== adim };
  }
  return { effect: kademe(0), yersiz: true, dar: true };
}
/** Yer darlığının günlük notu (yoksa boş). */
export const darNotu = (ad: string, hedef: string, r: { yersiz: boolean; dar: boolean }): Array<{ type: 'map_note'; text: string }> => (!r.dar ? []
  : [{ type: 'map_note', text: r.yersiz ? `${ad}: ${hedef} için büyüyecek yer yok, boyutu değişmedi.` : `${ad}: ${hedef} için yer dar, bir kademe büyüdü.` }]);

/**
 * Uzayan kılığın (190+) şu anki dikey boyu: tavan, üstteki döşeme ya da tam üstünde uçan yaratık alçaksa ona dek (eğilir), kendi
 * boyundan kısa değil; başka biçimdeyken (Wild Shape) o biçimin boyu, kılık bitince undefined.
 */
function uzunBoy(state: BattleState, c: Combatant): number | undefined {
  const boy = Math.max(0, ...(c.effects ?? []).map((e) => e.uzun?.boyFt ?? 0));
  if (!boy) return undefined;
  if (c.shape) return govdeBoyFt(c);
  const alt = c.altitudeFt ?? 0, tavan = state.map ? ceilingOver(state, c) : null;
  const govde = state.map && c.pos ? bodyAt(state, c, c.pos) : [];
  const ucan = Object.values(state.combatants).filter((o) => o.id !== c.id && o.pos && (o.altitudeFt ?? 0) > alt && isTargetable(o) && govde.some((h) => covers(state, o, h)));
  const ust = [tavan, ...govde.map((h) => slabAbove(state, h, alt)), ...ucan.map((o) => o.altitudeFt ?? 0)].filter((x): x is number => x !== null);
  return Math.max(govdeBoyFt(c), Math.min(boy, ...ust.map((x) => x - alt)));
}

/** Uzayan kılık (190+, Korku Kılığı): dikey boy = 5 ft × ırk ölçeği (`data/token-sizes.json`) × `boy`, en yakın 5 ft; boyut kademelerinden bağımsız. */
export const uzunKilik = (c: Pick<Combatant, 'raceId'>, boy: number, en = 1): NonNullable<ActiveEffect['uzun']> =>
  ({ boyFt: Math.max(5, 5 * Math.round(((IRK[c.raceId ?? ''] ?? 1) * boy * 5) / 5)), en, boy });

/** Boyut = asıl + süren kademeler; büyüyüp sığmayan en yakın sığan yere geçer, haritada hiç yer yoksa boyu kalır. */
function boyutuEsitle(state: BattleState, c0: Combatant): Combatant {
  const effects = c0.effects && golgeKaldir(c0.effects);
  const c = effects === c0.effects ? c0 : { ...c0, effects };
  const size = adimliBoyut(c.boyutAsil as Boy, c.effects);
  let boy = size, pos = c.pos;
  if (boyRank(size) > boyRank(c.size) && state.map && c.pos && c.life !== 'dead' && !yutulmus(c) && !(c.riding && riderOnMount(state, c))) {
    const yer = donusYeri(state, c, size);
    if (yer) pos = yer; else boy = c.size;
  }
  const bitti = boy === c.boyutAsil && !c.effects?.some((e) => e.k109?.sizeStep !== undefined);
  if (boy === c.size && pos === c.pos && !bitti) return c;
  const { boyutAsil: asil, ...oteki } = c;
  return { ...oteki, size: boy, pos, ...(bitti ? {} : { boyutAsil: asil }) } as Combatant;
}

/** Reducer eşitlemesi: boyutu etkiyle değişmiş yaratıkların boyutu ve yeri, uzayan kılığın dikey boyu. */
export function boyutEsitle(state: BattleState): BattleState {
  let next = state;
  const yaz = (c: Combatant) => { next = { ...next, combatants: { ...next.combatants, [c.id]: c } }; };
  for (const id in state.combatants) {
    let c = state.combatants[id] as Combatant;
    if (c.boyutAsil !== undefined) { const y = boyutuEsitle(next, c); if (y !== c) yaz(c = y); }
    if (c.boyFt === undefined) continue;
    const { boyFt, ...oteki } = c, yeni = uzunBoy(next, c);
    if (yeni !== boyFt) yaz((yeni === undefined ? oteki : { ...oteki, boyFt: yeni }) as Combatant);
  }
  return next;
}
