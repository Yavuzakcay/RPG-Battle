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
 * - 193+ (BOYUT-ALT-SINIF) kalıcı büyüme (`esnekEsitle`, reducer sonu): çapa hiç kaymaz; gövde (binicide yığın) bulunduğu yere sığıyorsa
 *   büyük, sığmıyorsa kendi boyunda. Büyük gövde yeni tehlikeli altıgene (alev, batak, zararlı alan) uzanmaz. Hareket komutu kendi boyuyla
 *   yürür (`yuruyenGorunum`, `commands.ts`); kimse sıkışmaz, itilmez, yeri dolan küçülür.
 * - Binek: binici ile bineğin boyları artık uymuyorsa binici save'siz, bineğin yanına iner (`mounted.ts` `riderCleanup`, yer `inisYeri`).
 */
import jeton from '../../data/token-sizes.json';
import { distance, hexKey, neighbors, sameHex, withinRange, type Offset } from '../rules/hex';
import { footprintDistance } from '../rules/footprint';
import { adjacentHexes } from '../rules/hexScale';
import { enterCost } from '../map/terrain';
import { ceilingFt, ceilingOver, govdeBoyFt } from './altitude';
import { bodyAt, covers } from './body';
import { adimliBoyut, asilBoyut, boyRank, boyut2On, boyut3On, boyutGrubu, boyutOn, esnekKapat, gercekBoyut, golgeKaldir, kaliciKademe, kendiBoy } from './boyutSurum';
import { diggable } from './burrow';
import { moverBand } from './cells';
import { isTargetable } from './common';
import { hovers, isAirborne } from './flight';
import { heightMoveRule, isCliff } from './heights';
import { isRiskyHex } from './maprules';
import { blockingOccupant, cageCrossed, placeProblem, stackFitProblem, terrainAt } from './movement';
import { riderOnMount, riderStackFt } from './riderCore';
import { slabAbove, slabsAt, standHeights, standingOn } from './stand';
import type { ActiveEffect, BattleState, Combatant, Command } from './types';
import { zoneHexes, zoneSpecOf } from './zones';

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

/** Binici bu boyuyla bu bineğe binebilir mi (SRD: binek en az bir boy büyük; çağrılan bineğin kendi üst sınırı). Kalıcı büyüme sayılmaz (193+). */
export const binekUyar = (rider: Pick<Combatant, 'size'> & Partial<Pick<Combatant, 'esnek'>>, mount: Combatant): boolean => boyRank(kendiBoy(mount)) > boyRank(kendiBoy(rider))
  && !(mount.summon?.mount?.maxRider && boyRank(kendiBoy(rider)) > boyRank(mount.summon.mount.maxRider));

/** Bineğin yanında (5 ft), binicinin bütün gövdesinin sığdığı en yakın çapa; yoksa null. */
export function inisYeri(state: BattleState, rider: Combatant, mount: Combatant): Offset | null {
  if (!mount.pos) return null;
  const { riding: _r, ...inen } = esnekKapat(rider);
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

/** Wild Shape biçiminin gövdesine yer (193+): yeni çapa (`at`; yer değişmiyorsa yok), sığmıyorsa null. Boyutu değişmeyen ya da küçülen biçim hep sığar. */
export const bicimYeri = (state: BattleState, actor: Combatant, size: Boy): { at?: Offset } | null => yerBul(birimKapat(state, actor.id), esnekKapat(actor), size);

/**
 * Süren etkiye boyut kademesini yazar (189+, yalnız gerçek boyut kaynakları: `boyutSurum.ts` `gercekBoyut`). `dar`: istenen kademe
 * sığmadı (190+ +2 isteyen +1'le yetinir); `yersiz`: hiç büyüyecek yer yok, etki kademe 0 ile döner (öteki yararları işler). 188 ve
 * altında ve öteki etkilerde etki aynen.
 */
export function boyutluEtki(state0: BattleState, target0: Combatant, effect: ActiveEffect): { effect: ActiveEffect; yersiz: boolean; dar: boolean } {
  if (!boyutOn(state0) || !gercekBoyut(state0, effect)) return { effect, yersiz: false, dar: false };
  // 193+: kademe yaratığın (ve bineğinin) kendi boyuna eklenir; kalıcı büyüme üstüne biner.
  const state = birimKapat(state0, target0.id), target = esnekKapat(target0);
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
/** Biçimin boyutu (193+): asıl boydan büyükse kademe kademe (yer darsa sığdığı kadar), küçükse sabit (`sizeTam`). */
export function bicimBoyu(state: BattleState, target: Combatant, effect: ActiveEffect, boy: Boy): { effect: ActiveEffect; yersiz: boolean; dar: boolean } {
  const fark = boyRank(boy) - boyRank(asilBoyut(target));
  if (fark > 0) return boyutluEtki(state, target, { ...effect, size: fark > 1 ? 2 : 1 });
  return { effect: fark < 0 ? { ...effect, k109: { ...effect.k109, sizeStep: 0, sizeTam: boy, sizeTo: boy } } : effect, yersiz: false, dar: false };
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
    if (c.boyutAsil !== undefined) {
      // 193+: etki kademesi kendi boyuyla hesaplanır; değişmediyse kalıcı büyüme olduğu gibi kalır (`esnekEsitle`).
      const k = esnekKapat(c), y = k.boyutAsil === undefined ? k : boyutuEsitle(next, k);
      if (y !== k) yaz(c = y);
    }
    if (c.boyFt === undefined) continue;
    const { boyFt, ...oteki } = c, yeni = uzunBoy(next, c);
    if (yeni !== boyFt) yaz((yeni === undefined ? oteki : { ...oteki, boyFt: yeni }) as Combatant);
  }
  return next;
}

// --- Kalıcı büyüme (193+, Görev BOYUT-ALT-SINIF) ---

/** Yaratık ile bineği ya da binicisi (birlikte büyür ve küçülürler). */
function birim(state: BattleState, id: string): Combatant[] {
  const c = state.combatants[id], o = c && state.combatants[c.riding ?? c.rider ?? ''];
  return !c ? [] : o && (c.riding ? o.rider === id : o.riding === id) ? [c, o] : [c];
}
/** Birimi kendi boyunda gösteren durum (hiçbiri büyümemişse aynı durum). */
export function birimKapat(state: BattleState, id: string, dar = false): BattleState {
  const kapali = birim(state, id).filter((c) => c.esnek !== undefined).map((c) => [c.id, { ...esnekKapat(c), ...(dar ? { dar: c.size } : {}) }]);
  return kapali.length ? { ...state, combatants: { ...state.combatants, ...Object.fromEntries(kapali) } } : state;
}

const YURUYEN: ReadonlySet<Command['type']> = new Set(['move', 'jump', 'shift_move', 'climb', 'vertical_move', 'jump_down', 'explore_move']);
/** Hareket komutunun iç durumu: yürüyen (ve bineği) kendi boyunda, yerleştirmede herkes. Değişen bir şey yoksa null. */
export function yuruyenGorunum(state: BattleState, cmd: Command): BattleState | null {
  if (!boyut3On(state) || !('actorId' in cmd)) return null;
  if (cmd.type === 'place') { const s = Object.keys(state.combatants).reduce((n, id) => birimKapat(n, id, true), state); return s === state ? null : s; }
  if (!YURUYEN.has(cmd.type)) return null;
  const s = birimKapat(state, cmd.actorId, true);
  return s === state ? null : s;
}

/** Alan bu yaratığa zarar verir mi (hasar, kurtarma ya da durum; dostunun yalnız düşmana işleyen alanı ve uçana işlemeyen zemin hariç). */
function zararliAlan(state: BattleState, c: Combatant): Set<string> {
  const out = new Set<string>();
  for (const z of state.map?.zones ?? []) {
    const spec = zoneSpecOf(z);
    if (!spec || z.anchorId === c.id || !(spec.damage || spec.save || spec.conditions) || (spec.ground && isAirborne(c)) || (z.side === c.side && spec.targets === 'enemies')) continue;
    for (const h of zoneHexes(state, z)) out.add(hexKey(h));
  }
  return out;
}

/** Büyük gövde (`buyuk`: boyu büyütülmüş kopya) çapası kaymadan sığıyor mu. `buyuktu`: bu altıgende zaten büyük (yeni tehlike onu küçültmez). */
function buyukSigar(state: BattleState, c: Combatant, buyuk: Combatant, buyuktu: boolean): boolean {
  if (!state.map || !c.pos) return true;
  if (c.life === 'dead') return buyuktu;
  if (yutulmus(c)) return false;
  const pos = c.pos, eski = new Set(eskiGovde(state, c).map(hexKey)), govde = bodyAt(state, buyuk, pos);
  const ust = (c.altitudeFt ?? 0) + govdeBoyFt(buyuk) + riderStackFt(state, buyuk);
  if (govde.some((h) => { const t = ceilingFt(state, h); return t !== null && ust > t; }) || !sigar(state, buyuk, pos, eski, true)) return false;
  const yeni = buyuktu ? [] : govde.filter((h) => !eski.has(hexKey(h)));
  if (!yeni.length) return true;
  const alan = zararliAlan(state, c);
  return !yeni.some((h) => alan.has(hexKey(h)) || (!isAirborne(c) && isRiskyHex(state, h)));
}

const DENGEDE = new WeakSet<BattleState>();
/** Kalıcı büyümenin okuduğu hiçbir şey değişmedi mi (`once` zaten eşitlenmiş durum). */
function ayniYer(once: BattleState, simdi: BattleState): boolean {
  if (once.map !== simdi.map || once.status !== simdi.status) return false;
  if (once.combatants === simdi.combatants) return true;
  for (const id in simdi.combatants) {
    const a = once.combatants[id], b = simdi.combatants[id] as Combatant;
    if (a === b) continue;
    if (!a || a.pos !== b.pos || a.size !== b.size || a.esnek !== b.esnek || a.boyutAsil !== b.boyutAsil || a.effects !== b.effects || a.altitudeFt !== b.altitudeFt || a.life !== b.life || (a.hp > 0) !== (b.hp > 0)
      || a.riding !== b.riding || a.rider !== b.rider || a.shape !== b.shape || a.summon !== b.summon || a.burrowed !== b.burrowed || a.climbing !== b.climbing || a.dar !== b.dar) return false;
  }
  return true;
}

/** Reducer sonu (193+): kalıcı büyüyen yaratıkların şu anki boyu. `once`: olaydan önceki durum. */
export function esnekEsitle(once: BattleState, state: BattleState): BattleState {
  if (!boyut3On(state) || !Object.values(state.combatants).some((c) => c.kaliciBoy)) return state;
  if (DENGEDE.has(once) && ayniYer(once, state)) { DENGEDE.add(state); return state; }
  let next = state;
  const bitti = new Set<string>();
  for (const id in state.combatants) {
    if (bitti.has(id)) continue;
    const b = birim(next, id), kademe = b.map((c) => kaliciKademe(next, c));
    if (b.every((c, i) => !kademe[i] && c.esnek === undefined)) continue;
    // Binici önce gelse de birim bineğin gövdesiyle ölçülür; ayrılmış (itilen, ışınlanan) binici kendi başına.
    const binici = b.find((c) => c.riding && b.length > 1 && riderOnMount(next, c)), uyeler = b.length > 1 && !binici ? [b[0] as Combatant] : b;
    uyeler.forEach((c) => bitti.add(c.id));
    const kapali = uyeler.map(esnekKapat);
    const buyuk = kapali.map((c, i) => {
      const k = kademe[i] as number, size = k ? adimliBoyut(asilBoyut(c), c.effects, k) : c.size;
      return boyRank(size) > boyRank(c.size) ? { ...c, size } : c;
    });
    const govde = binici ? buyuk.findIndex((c) => !c.riding) : 0;
    const dene = { ...next, combatants: { ...next.combatants, ...Object.fromEntries(buyuk.map((c) => [c.id, c])) } };
    const c0 = uyeler[govde] as Combatant, onceki = once.combatants[c0.id];
    const buyuktu = c0.esnek !== undefined && !!onceki?.pos && !!c0.pos && sameHex(onceki.pos, c0.pos);
    const sigdi = buyuk.some((c, i) => c !== kapali[i]) && buyukSigar(dene, kapali[govde] as Combatant, buyuk[govde] as Combatant, buyuktu);
    uyeler.forEach((c, i) => {
      const k = kapali[i] as Combatant, y = buyuk[i] as Combatant;
      const son = sigdi && y !== k ? { ...y, esnek: k.size, boyutAsil: k.boyutAsil ?? k.size } : k;
      if (son.size !== c.size || son.esnek !== c.esnek || son.boyutAsil !== c.boyutAsil) next = { ...next, combatants: { ...next.combatants, [c.id]: son } };
    });
  }
  DENGEDE.add(next);
  return next;
}
