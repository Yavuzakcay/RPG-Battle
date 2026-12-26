/**
 * Görev MENU-HASAR-HAK (yalnız arayüz): menü satırının sayıları, hedef seçilmeden önce. İkinci bir hasar hesabı yok: komut, motorun
 * kendi çözücüsüyle (`execute`) düz bir sahnede **kukla** hedefe karşı kuru çalıştırılır ve sayılar olaylardan okunur (isabet bonusu,
 * zarlar, sabit ek, tür, DC). Seviye, yetenek, eşya, süren etki ve slot bu yüzden kendiliğinden hesaptadır.
 *
 * - Sahne: savaşın kopyası; zemin düz, alan, nesne, hava ve harita kuralı yok; düşmanlar sahnede yok, dostlar yerinde (auraları için).
 * - Zar: saldırı tutar ve kritik değildir, kurtarma başarısızdır. Hasar zarları bir en düşük, bir en yüksek yüzle atılır: en yüksek
 *   koşuda her zar kendi yüz sayısını gösterir (zar ifadesi oradan). En düşük koşuda 1'den büyük kalan zar (Great Weapon Fighting)
 *   yüz yüz denenir. Ortalama, parçaların ortalamalarının toplamıdır.
 * - Koşullu ek: elverişli sahnede (yanında dost, yaralı ve senin işaretini taşıyan hedef, Rage açık) çıkıp yalın sahnede çıkmayan ya da
 *   aynı turun ikinci isabetinde kaybolan parça; ana ortalamaya girmez.
 * - Hasarı ve iyileştirmesi olmayan komutta sayı uydurulmaz: parça listesi boş döner, satır kısa açıklama yazar.
 *
 * Saf: durum değişmez, dışarıdan zar istemez, oyuna komut göndermez.
 */
import type { DiceRequest, Rng } from '../rules/dice';
import type { ReactHook } from '../rules/reactionChoice';
import type { Spell } from '../data';
import type { Ability } from '../rules/abilities';
import { neighbors, type Offset } from '../rules/hex';
import { hexesWithin } from '../rules/hexScale';
import { getMap, haritaSecimi } from '../map/maps';
import { bodyFitProblem } from '../battle/movement';
import { civilianCombatant } from '../battle/create';
import { uzak166 } from '../battle/mesafe166';
import { execute, type BattleEvent, type BattleState, type Combatant, type Command } from '../battle';
import { mechanicsAt } from '../battle/spellVersion';
import { FRESH_ECONOMY } from '../battle/types';
import { contextFor } from './session';

/** Bir hasar ya da iyileştirme parçası: `kat` × (`sayi`d`yuz` + `sabit`) `tur`. */
export interface Parca {
  sayi: number; yuz: number; sabit: number;
  /** Hasar türü (motor kimliği); iyileştirmede ''. */
  tur: string;
  /** Aynı parçadan kaç tane (Magic Missile'ın okları, Multiattack). */
  kat: number;
  /** Tek parçanın ortalaması (en az değer, en iyi atış… dahil). */
  ort: number;
  /** Ek hasarın adı (Sneak Attack, Rage…; motor metni). */
  etiket?: string;
}
export interface MenuOzet {
  hasar: Parca[];
  can: Parca[];
  geciciCan: Parca[];
  /** Koşula ya da turda bire bağlı ek hasar. */
  kosullu: Parca[];
  /** Saldırı zarına eklenen sabit (Bless gibi eklenti zarları hariç). */
  isabet?: number;
  dc?: { yetenek: Ability; dc: number };
  /** Hedefte kalan durumlar (Paralyzed, Prone…). */
  durumlar: string[];
  /** Hasar yapıldığı anda değil, sonra (kalıcı alan, süregelen etki). */
  herTur?: true;
}

const KUKLA = 'menu:kukla';
/** Bütün parçaların ortalaması. */
export const ortalama = (p: Parca[]): number => p.reduce((n, x) => n + x.kat * x.ort, 0);

// --- Sahne ---

const DOLU = 100_000;
/** Kendisi yaralı olsa da sahnede eylem yapabilen, turu taze savaşçı. */
function taze(c: Combatant, dolu: boolean): Combatant {
  return {
    ...c, movementUsed: 0, economy: { ...FRESH_ECONOMY }, rechargeUsed: [], altitudeFt: 0,
    ...(dolu ? { resources: { ...c.resources, ...Object.fromEntries(Object.entries(c.resourceCaps ?? {}).map(([k, v]) => [k, Math.max(v, c.resources[k] ?? 0)])) } } : {}),
  };
}
export interface SahneSecimi {
  /** Kukla dost mu (iyileştirme, güçlendirme). */
  dost?: boolean;
  /** Kuklanın uzaklığı (ft); varsayılan bitişik. */
  uzakFt?: number;
  /** Bitmiş hakları dolu say (bitmiş gücün ortalaması da görünsün). */
  dolu?: boolean;
  /** Kuklanın türü (yalnız Beast'e işleyen büyü). */
  tur?: string;
  /** Koşullu eklerin çıkacağı sahne. */
  elverisli?: boolean;
}

/** Komutun deneneceği düz sahne; kukla aktörün yanında. Aktör haritada değilse null. */
export function sahne(state: BattleState, actorId: string, s: SahneSecimi = {}): BattleState | null {
  const ben = state.combatants[actorId];
  const map = state.map;
  if (!ben?.pos || !map) return null;
  const v = getMap(map.id, haritaSecimi(map)).variants;
  const kapali = Object.fromEntries((v.find((x) => x.id === map.variantId) ?? v[0])?.rules?.map((r) => [r.id, false]) ?? []);
  const { heights: _h, ramps: _r, weather: _w, ...rest } = map;
  const duz: BattleState = {
    ...state,
    map: { ...rest, tiles: map.tiles.map((r) => '.'.repeat([...r].length)), objects: [], zones: [], ruleToggles: { ...map.ruleToggles, ...kapali } } as BattleState['map'],
  };
  const size = { cols: [...(map.tiles[0] ?? '')].length, rows: map.tiles.length };
  const ham = civilianCombatant(0, { hp: DOLU, ac: s.dost ? 10 : -100 });
  const { civilian: _c, gorselId: _g, ...sade } = ham;
  const isaretler = s.elverisli ? Object.values(state.combatants).filter((c) => c.side !== ben.side).flatMap((c) => c.effects ?? []).filter((e) => e.sourceId === actorId) : [];
  const yarali = s.dost || s.elverisli;
  const kukla: Combatant = {
    ...sade, id: KUKLA, name: 'kukla', side: s.dost ? ben.side : ben.side === 'party' ? 'enemies' : 'party', maxHp: yarali ? DOLU * 2 : DOLU, metalArmor: true, ...(s.tur ? { creatureType: s.tur } : {}),
    saves: { str: -50, dex: -50, con: -50, int: -50, wis: -50, cha: -50 },
    ...(isaretler.length ? { effects: isaretler.filter((e, i) => isaretler.findIndex((x) => x.id === e.id) === i) } : {}),
  } as Combatant;
  const adaylar: Offset[] = [];
  if (s.uzakFt) {
    const n = hexesWithin(s.uzakFt, duz);
    for (const [dc, dr] of [[n, 0], [-n, 0], [0, n], [0, -n]] as const) adaylar.push({ col: ben.pos.col + dc, row: ben.pos.row + dr });
  } else {
    // Gövdesi çok altıgenli aktörde kukla gövdenin dışına: halka halka en yakın boş altıgen.
    let halka: Offset[] = [ben.pos];
    const gorulen = new Set([`${ben.pos.col},${ben.pos.row}`]);
    for (let i = 0; i < 6; i++) {
      halka = halka.flatMap((h) => neighbors(h, size)).filter((h) => { const k = `${h.col},${h.row}`; if (gorulen.has(k)) return false; gorulen.add(k); return true; });
      adaylar.push(...halka.filter((h) => uzak166(duz, ben, { ...kukla, pos: h }) >= 1));
    }
  }
  const digerleri = Object.fromEntries(Object.values(state.combatants).filter((c) => c.id !== actorId)
    .map((c) => [c.id, c.side === ben.side && c.pos && c.hp > 0 ? { ...c, reactions: [] } : { ...c, pos: null }]));
  for (const at of adaylar) {
    if (at.col < 0 || at.row < 0 || at.col >= size.cols || at.row >= size.rows) continue;
    // Kuklanın çevresindeki dostlar sahneden çıkar: koşullu ek (yanında dost) yalnız elverişli sahnede.
    const yakin = Object.fromEntries(Object.entries(digerleri).map(([id, c]) => [id, c.pos && uzak166(duz, c as Combatant, { ...kukla, pos: at }) <= 2 ? { ...c, pos: null } : c]));
    const st: BattleState = { ...duz, combatants: { ...yakin, [actorId]: taze(ben, !!s.dolu), [KUKLA]: { ...kukla, pos: at } } as BattleState['combatants'] };
    if (bodyFitProblem(st, st.combatants[KUKLA] as Combatant, at, [KUKLA])) continue;
    if (!s.elverisli) return st;
    // Elverişli sahne: kuklanın öbür yanında bir dost.
    const yan = neighbors(at, size).find((h) => uzak166(duz, ben, h) >= 1 && !(h.col === ben.pos?.col && h.row === ben.pos?.row));
    if (!yan) return st;
    const dost = { ...sade, id: 'menu:dost', name: 'dost', side: ben.side, pos: yan } as Combatant;
    return { ...st, combatants: { ...st.combatants, 'menu:dost': dost } };
  }
  return null;
}

// --- Zorlanmış zar ---

/** Hasar/iyileştirme zarları `yuz`e zorlanır (küçük zarda kendi en yükseği); saldırı 10, kurtarma 1 (`kurtarir`: 20). */
function zar(yuz: number, tepki: boolean, istek: DiceRequest[], kurtarir = false): Rng {
  const rng = (() => 0.5) as Rng & { durumsuz?: true; dice?: (r: DiceRequest) => number[]; react?: ReactHook };
  rng.durumsuz = true;
  rng.dice = (r) => {
    const sabit = r.kind === 'damage' || r.kind === 'heal' ? null
      : r.sides === 20 ? (r.kind === 'save' ? (kurtarir ? 20 : 1) : 10) : r.sides === 100 || r.kind === 'percent' ? 50 : null;
    if (sabit === null) istek.push(r);
    return Array.from({ length: r.count }, () => sabit ?? Math.min(yuz, r.sides));
  };
  rng.react = (req) => (req.trigger === 'choice' || tepki ? req.suggested : null);
  return rng;
}
const kos = (st: BattleState, cmd: Command, yuz: number, tepki = false, istek: DiceRequest[] = [], kurtarir = false): { state: BattleState; events: BattleEvent[] } | null => {
  try {
    const r = execute(st, cmd, contextFor(st, 'actorId' in cmd ? cmd.actorId : ''), zar(yuz, tepki, istek, kurtarir));
    return r.ok ? r : null;
  } catch { return null; }
};

// --- Olaylardan parçalara ---

interface Ham { tur: string; rolls: number[] | null; raw: number; etiket?: string; tip: 'hasar' | 'can' | 'gecici'; iyisi?: boolean }
interface Okunan { ham: Ham[]; isabet?: number; dc?: MenuOzet['dc']; durumlar: string[] }

/** Kuklaya (iyileştirmede seçilen hedefe) değen olaylar. */
function oku(events: BattleEvent[], kime: string): Okunan {
  const o: Okunan = { ham: [], durumlar: [] };
  // Biçim değiştirmenin (Polymorph) geçici canı iyileştirme değildir.
  const bicim = events.some((e) => e.type === 'shape_changed' && e.actorId === kime);
  const durum = (list: readonly string[] | undefined) => { for (const c of list ?? []) if (!o.durumlar.includes(c)) o.durumlar.push(c); };
  for (const e of events) {
    if (!('targetId' in e) || e.targetId !== kime) continue;
    if (e.type === 'attack_resolved') {
      if (e.d20.length) o.isabet ??= e.total - e.natural - (e.bonusDice ?? []).reduce((n, b) => n + b.value, 0);
      if (!e.hit) continue;
      o.ham.push({ tip: 'hasar', tur: e.damageType, rolls: e.damageRolls, raw: e.rawDamage, ...(e.savage ? { iyisi: true } : {}) });
      for (const x of e.extra ?? []) o.ham.push({ tip: 'hasar', tur: x.type, rolls: x.rolls, raw: x.raw, etiket: x.label });
    } else if (e.type === 'save_resolved') {
      o.dc ??= { yetenek: e.ability, dc: e.dc };
      durum(e.conditionsAdded);
      if (e.rawDamage > 0) o.ham.push({ tip: 'hasar', tur: e.damageType, rolls: e.damageRolls, raw: e.rawDamage });
      if (e.secondary) o.ham.push({ tip: 'hasar', tur: e.secondary.type, rolls: e.secondary.rolls, raw: e.secondary.raw });
    } else if (e.type === 'condition_save') { o.dc ??= { yetenek: e.ability, dc: e.dc };
    } else if (e.type === 'extra_damage') o.ham.push({ tip: 'hasar', tur: e.damageType, rolls: e.rolls, raw: e.raw, etiket: e.label });
    else if (e.type === 'effect_tick') { if (e.appliedDamage > 0) o.ham.push({ tip: 'hasar', tur: e.damageType, rolls: e.damageRolls, raw: e.appliedDamage }); if (e.save) o.dc ??= { yetenek: e.save.ability, dc: e.save.dc };
    } else if (e.type === 'map_effect' && e.damage) o.ham.push({ tip: 'hasar', tur: e.damage.type, rolls: e.damage.rolls, raw: e.damage.raw });
    else if (e.type === 'healed') { if (e.amount > 0 && e.amount < DOLU) o.ham.push({ tip: 'can', tur: '', rolls: e.rolls ?? null, raw: e.amount }); }
    else if (e.type === 'temp_hp') { if (e.amount > 0 && !bicim) o.ham.push({ tip: 'gecici', tur: '', rolls: null, raw: e.amount }); }
    else if (e.type === 'effect_added') durum(e.effect.grants);
  }
  return o;
}

/** En iyi iki atışın büyüğünün beklenen değeri (Savage Attacker): `yuzler` zar başına olası değerler. */
function iyisininOrtalamasi(yuzler: number[][]): number {
  let p = new Map<number, number>([[0, 1]]);
  for (const y of yuzler) {
    const n = new Map<number, number>();
    for (const [t, q] of p) for (const v of y) n.set(t + v, (n.get(t + v) ?? 0) + q / y.length);
    p = n;
  }
  let alt = 0, e = 0;
  for (const [t, q] of [...p].sort((a, b) => a[0] - b[0])) { e += t * ((alt + q) ** 2 - alt ** 2); alt += q; }
  return e;
}

/**
 * En yüksek yüzde bir zar daha atılan `n` zarın (en çok `m` ek zar) beklenen ek zar sayısı: P(ek ≥ j) = P(ilk n + j − 1 zarda en az j
 * tane en yüksek yüz).
 */
function ekZarSayisi(n: number, s: number, m: number): number {
  let e = 0;
  for (let j = 1; j <= m; j++) {
    const d = n + j - 1;
    let az = 0, p = (1 - 1 / s) ** d;
    for (let i = 0; i < j; i++) { az += p; p *= ((d - i) / (i + 1)) / (s - 1); }
    e += Math.max(0, 1 - az);
  }
  return e;
}

const YUZ = 100;
interface Kosu { parcalar: Array<Parca & { tip: Ham['tip'] }>; okunan: Okunan; son: BattleState }
/** Komutu en düşük ve en yüksek zarla koşup parçalara ayırır; motor reddederse null. */
function olc(st: BattleState, cmd: Command, kime: string, topla: (r: { state: BattleState; events: BattleEvent[] }, yuz: number) => BattleEvent[] = (r) => r.events, tepki = false): Kosu | null {
  const istek: [DiceRequest[], DiceRequest[]] = [[], []];
  const kosu = (yuz: number) => { const r = kos(st, cmd, yuz, tepki, istek[yuz === YUZ ? 1 : 0]); return r ? { o: oku(topla(r, yuz), kime), son: r.state } : null; };
  const alt = kosu(1);
  if (!alt) return null;
  if (!alt.o.ham.length) return { parcalar: [], okunan: alt.o, son: alt.son };
  const ust = kosu(YUZ);
  if (!ust) return { parcalar: [], okunan: alt.o, son: alt.son };
  // Yalnız en yüksek zarda çıkan parça (Sorcerous Burst'ün patlayan zarı) kendinden öncekinin ek zarıdır.
  const ekZar = new Map<number, number>();
  const ayni = (a: Ham | undefined, b: Ham) => !!a && a.tip === b.tip && a.tur === b.tur && a.etiket === b.etiket;
  ust.o.ham = ust.o.ham.reduce<Ham[]>((l, u) => { if (ayni(alt.o.ham[l.length], u)) l.push(u); else ekZar.set(l.length - 1, (u.rolls ?? []).length); return l; }, []);
  if (ust.o.ham.length !== alt.o.ham.length) return { parcalar: [], okunan: alt.o, son: alt.son };
  // Great Weapon Fighting ve benzeri: en düşük zar 1 değil; o zaman bütün yüzler denenir.
  const zorlu = alt.o.ham.some((h) => h.rolls?.some((r) => r > 1));
  const enCok = Math.max(1, ...ust.o.ham.flatMap((h) => h.rolls ?? []));
  const ara = zorlu ? Array.from({ length: enCok }, (_, i) => (i === 0 ? alt : i + 1 === enCok ? ust : kosu(i + 1))) : null;
  const parcalar = alt.o.ham.flatMap((a, i) => {
    const u = ust.o.ham[i] as Ham;
    const ek = { tip: a.tip, tur: a.tur, kat: 1, ...(a.etiket ? { etiket: a.etiket } : {}) };
    // Zarı olayda yazmayan sonuç (iyileştirme, geçici can): iki ucun ortası.
    if (!a.rolls || !u.rolls) {
      const ort = (a.raw + u.raw) / 2;
      if (a.raw === u.raw) return [{ ...ek, sayi: 0, yuz: 0, sabit: a.raw, ort }];
      // İstenen zarlardan farkı tam veren grup (2d8 → 14): zar ifadesi odur.
      const z = istek[1].find((r) => r.sides > 1 && r.count * (r.sides - 1) === u.raw - a.raw);
      return [{ ...ek, sayi: z?.count ?? 0, yuz: z?.sides ?? 0, sabit: z ? a.raw - z.count : 0, ort }];
    }
    const top = (r: number[]) => r.reduce((n, x) => n + x, 0);
    const sabit = a.raw - top(a.rolls);
    // Aynı parçada iki tür zar (1d8 + 1d6) ayrı yazılır; sabit ilkine.
    const gruplar = new Map<number, number>();
    a.rolls.forEach((_, j) => { const s = u.rolls?.[j] ?? 1; gruplar.set(s, (gruplar.get(s) ?? 0) + 1); });
    const degerler = (j: number): number[] => { const s = u.rolls?.[j] ?? 1; return ara ? Array.from({ length: s }, (_, f) => ara[f]?.o.ham[i]?.rolls?.[j] ?? f + 1) : Array.from({ length: s }, (_, f) => f + 1); };
    const ortZar = (j: number) => { const d = degerler(j); return top(d) / d.length; };
    // Patlayan zar (en yüksek yüzde bir zar daha): en yüksek koşuda zar artar.
    const patlar = u.rolls.length - a.rolls.length + (ekZar.get(i) ?? 0);
    const fazla = a.iyisi ? iyisininOrtalamasi(a.rolls.map((_, j) => degerler(j))) - top(a.rolls.map((_, j) => ortZar(j))) : 0;
    if (!gruplar.size) return [{ ...ek, sayi: 0, yuz: 0, sabit, ort: sabit }];
    return [...gruplar].map(([s, n], g) => {
      const zarlar = top((a.rolls as number[]).flatMap((_, j) => ((u.rolls?.[j] ?? 1) === s ? [ortZar(j)] : [])));
      return { ...ek, sayi: n, yuz: s, sabit: g === 0 ? sabit : 0, ort: zarlar * (patlar && s > 1 ? 1 + ekZarSayisi(n, s, patlar) / n : 1) + (g === 0 ? sabit + fazla : 0) };
    });
  });
  return { parcalar, okunan: alt.o, son: alt.son };
}

// --- Özet ---

const anahtar = (p: Parca) => `${p.etiket ?? ''}|${p.tur}|${p.sayi}d${p.yuz}|${p.sabit}|${p.ort}`;
/** Aynı parçalar tek satırda ("3 × 1d4+1"). */
function grupla(list: Parca[]): Parca[] {
  const out: Parca[] = [];
  for (const p of list) {
    const eski = out.find((x) => anahtar(x) === anahtar(p));
    if (eski) eski.kat += p.kat; else out.push({ ...p });
  }
  return out;
}
/** `a`da olup `b`de olmayan parçalar (çoklu küme farkı). */
function fark(a: Parca[], b: Parca[]): Parca[] {
  const kalan = b.map(anahtar);
  return a.filter((p) => { const i = kalan.indexOf(anahtar(p)); if (i < 0) return true; kalan.splice(i, 1); return false; });
}
const sade = ({ tip: _t, ...p }: Kosu['parcalar'][number]): Parca => p;
const sec = (k: Kosu, tip: Ham['tip']): Parca[] => k.parcalar.filter((p) => p.tip === tip).map(sade);

function ozet(k: Kosu, kosullu: Parca[] = [], birKez: Parca[] = [], herTur = false): MenuOzet {
  return {
    hasar: grupla(fark(sec(k, 'hasar'), birKez)), can: grupla(sec(k, 'can')), geciciCan: grupla(sec(k, 'gecici')), kosullu: grupla([...birKez, ...kosullu]), durumlar: k.okunan.durumlar,
    ...(k.okunan.isabet !== undefined ? { isabet: k.okunan.isabet } : {}), ...(k.okunan.dc ? { dc: k.okunan.dc } : {}), ...(herTur ? { herTur: true as const } : {}),
  };
}

/** Özetin çıktığı sahne ve komut (açıklama kartı aynı komutu yeniden dener: eylem bedeli, tutan kurtarma). */
export interface Deneme { st: BattleState; cmd: Command; kime: string; herTur?: true }
const denemeler = new WeakMap<MenuOzet, Deneme>();
const denemeli = (o: MenuOzet, st: BattleState, cmd: Command, kime: string): MenuOzet => { denemeler.set(o, { st, cmd, kime, ...(o.herTur ? { herTur: true as const } : {}) }); return o; };
export const denemeOf = (o: MenuOzet | null): Deneme | undefined => (o ? denemeler.get(o) : undefined);
/** Denemeyi en yüksek zarla koşar (her tur vuran etkide iki tur sonu da); `kurtarir`: kukla kurtarmasını tutturur. */
export function denemeKos(d: Deneme, kurtarir = false): { state: BattleState; events: BattleEvent[] } | null {
  const k = d.st.combatants[d.kime] as Combatant;
  const st = kurtarir ? { ...d.st, combatants: { ...d.st.combatants, [d.kime]: { ...k, saves: { str: 60, dex: 60, con: 60, int: 60, wis: 60, cha: 60 } } } } : d.st;
  const actorId = 'actorId' in d.cmd ? d.cmd.actorId : '';
  const r = kos(d.herTur ? { ...st, order: [actorId, d.kime], turnIndex: 0 } : st, d.cmd, YUZ, false, [], kurtarir);
  if (!r || !d.herTur) return r;
  let son = r;
  for (const id of [actorId, d.kime]) { const n = kos(son.state, { type: 'end_turn', actorId: id }, YUZ, false, [], kurtarir); if (n) son = { state: n.state, events: [...son.events, ...n.events] }; }
  return son;
}

/** Aynı turda bir daha: ekonomi tazelenir, "bu tur kullanıldı" kayıtları kalır. */
const birDaha = (st: BattleState, id: string): BattleState => ({ ...st, combatants: { ...st.combatants, [id]: { ...(st.combatants[id] as Combatant), economy: { ...FRESH_ECONOMY } } } });

/** Saldırı zarı atan komutun özeti: yalın, ikinci isabet ve elverişli sahne karşılaştırılarak koşullu ekler ayrılır. */
function saldiriOlc(state: BattleState, actorId: string, cmd: Command, uzakFt?: number): MenuOzet | null {
  const secim = uzakFt ? { uzakFt } : {};
  const st = sahne(state, actorId, secim);
  const yalin = st && olc(st, cmd, KUKLA);
  if (!yalin) return null;
  const hasar = sec(yalin, 'hasar');
  const ikinci = hasar.some((p) => p.etiket) ? olc(birDaha(yalin.son, actorId), cmd, KUKLA) : null;
  const birKez = ikinci ? fark(hasar, sec(ikinci, 'hasar')).filter((p) => p.etiket) : [];
  let iyi = sahne(state, actorId, { ...secim, elverisli: true });
  const ofke = iyi && !state.combatants[actorId]?.rage && state.combatants[actorId]?.rageDamage ? kos(iyi, { type: 'rage', actorId }, 1) : null;
  if (ofke) iyi = birDaha(ofke.state, actorId);
  const e = iyi && olc(iyi, cmd, KUKLA, undefined, true);
  const kosullu: Parca[] = [];
  if (e) {
    const h = sec(e, 'hasar');
    kosullu.push(...fark(h.filter((p) => p.etiket), hasar));
    const ana = hasar.find((p) => !p.etiket), ana2 = h.find((p) => !p.etiket);
    const ek = ana && ana2 ? ana2.sabit - ana.sabit : 0;
    if (ana && ek > 0) kosullu.unshift({ sayi: 0, yuz: 0, sabit: ek, tur: ana.tur, kat: 1, ort: ek, ...(ofke ? { etiket: 'Rage' } : {}) });
  }
  return denemeli(ozet(yalin, kosullu, birKez), st as BattleState, cmd, KUKLA);
}

/** Silahın ya da canavar saldırısının özeti (kukla: menzilli silahta 15 ft uzakta). */
export function silahOzeti(state: BattleState, actorId: string, make: (targetId: string) => Command, menzilli: boolean): MenuOzet | null {
  return onbellekli(state, `silah:${JSON.stringify(make(KUKLA))}`, () => saldiriOlc(state, actorId, make(KUKLA), menzilli ? 15 : undefined) ?? (menzilli ? saldiriOlc(state, actorId, make(KUKLA)) : null));
}

type Hedef = 'dusman' | 'hayvan' | 'uzak' | 'dost' | 'kendi';
const SECIM: Record<Hedef, SahneSecimi> = { dusman: {}, hayvan: { tur: 'beast' }, uzak: { uzakFt: 30 }, dost: { dost: true }, kendi: {} };

/**
 * Hedefi belli olmayan komut (büyü, güç, eşya): hedef biçimleri sırayla denenir; ilk sayı veren kazanır, yoksa ilk geçerli olan (durum ve DC).
 * `sonra`: komut anında hasar yoksa kalıcı alanın ya da süregelen etkinin ilk hasarı (aktörün tur sonu, hedefin turu).
 */
function hedefsizOlc(state: BattleState, actorId: string, kimlere: Hedef[], bicimler: (kime: string, at: Offset) => Command[], ek: { dolu?: boolean; sonra?: boolean; hazirla?: (st: BattleState) => BattleState } = {}): MenuOzet | null {
  let bos: MenuOzet | null = null;
  for (const h of kimlere) {
    const ham = sahne(state, actorId, { ...SECIM[h], ...(ek.dolu ? { dolu: true } : {}) });
    if (!ham) continue;
    const st = ek.hazirla ? ek.hazirla(ham) : ham;
    const kime = h === 'kendi' ? actorId : KUKLA;
    const at = st.combatants[kime]?.pos;
    if (!at) continue;
    // Kendine iyileştirme tam candayken de ölçülür.
    const s = h !== 'kendi' ? st : { ...st, combatants: { ...st.combatants, [actorId]: { ...(st.combatants[actorId] as Combatant), hp: 1, maxHp: DOLU * 2, tempHp: 0 } } };
    for (const cmd of bicimler(kime, at)) {
      const k = olc(s, cmd, kime);
      if (!k) continue;
      if (k.parcalar.length) {
        if (k.okunan.isabet !== undefined && kime === KUKLA && !ek.hazirla) return saldiriOlc(state, actorId, cmd, h === 'uzak' ? 30 : undefined) ?? denemeli(ozet(k), s, cmd, kime);
        return denemeli(ozet(k), s, cmd, kime);
      }
      if (ek.sonra && kime === KUKLA && h !== 'dost') {
        const sonra = olc({ ...s, order: [actorId, KUKLA], turnIndex: 0 }, cmd, kime, (r, yuz) => {
          const bir = kos(r.state, { type: 'end_turn', actorId }, yuz);
          if (!bir || oku(bir.events, kime).ham.length) return [...r.events, ...(bir?.events ?? [])];
          return [...r.events, ...bir.events, ...(kos(bir.state, { type: 'end_turn', actorId: KUKLA }, yuz)?.events ?? [])];
        });
        if (sonra?.parcalar.length) return denemeli(ozet(sonra, [], [], true), s, cmd, kime);
        // Sonraki turların eylemiyle vuran büyü (Produce Flame, Flame Blade, Heat Metal).
        const surdur = cmd.type === 'cast_spell' ? olc(birDaha(k.son, actorId), { type: 'spell_followup', actorId, targetId: KUKLA }, kime) : null;
        if (surdur?.parcalar.length) return denemeli(ozet(surdur, [], [], true), s, cmd, kime);
      }
      bos ??= denemeli(ozet(k), s, cmd, kime);
    }
  }
  return bos;
}

const bellek = new WeakMap<BattleState, Map<string, MenuOzet | null>>();
function onbellekli(state: BattleState, k: string, f: () => MenuOzet | null): MenuOzet | null {
  let m = bellek.get(state);
  if (!m) bellek.set(state, (m = new Map()));
  const v = m.get(k);
  if (v !== undefined) return v;
  const y = f();
  m.set(k, y);
  return y;
}

/** Büyünün özeti. `slot`: seçilen slot alanları (`slotLevel`, `pact`, `free`); yoksa motorun kendi seçimi (en düşük dolu slot). */
export function buyuOzeti(state: BattleState, actorId: string, sp: Spell, slot: Partial<Extract<Command, { type: 'cast_spell' }>> = {}, choice?: string | null): MenuOzet | null {
  return onbellekli(state, `buyu:${sp.name}:${JSON.stringify(slot)}:${choice ?? ''}`, () => {
    const m = mechanicsAt(state, sp);
    const c = choice ?? m.conditionChoices?.[0] ?? m.damageChoices?.[0] ?? m.restoreChoices?.[0] ?? m.abilityChoices?.[0] ?? m.effect?.choices?.[0];
    const iyi = m.kind === 'heal' || !!m.healTargets || !!m.revive;
    return hedefsizOlc(state, actorId, iyi ? ['dost', 'kendi'] : [m.effect?.onlyTypes && !m.effect.onlyTypes.includes('humanoid') ? 'hayvan' : 'dusman', 'uzak', 'dost', 'kendi'], (kime, at) => {
      const ortak = { type: 'cast_spell' as const, actorId, spellName: sp.name, ...slot };
      const hedefler = [{ targetId: kime }, { targetHex: at }, { targetIds: [kime] }, { targetId: kime, targetHex: at }, {}];
      return hedefler.flatMap((h) => [...(c ? [{ ...ortak, ...h, choice: c }] : []), { ...ortak, ...h }]);
    }, {
      sonra: true,
      ...(m.kind === 'smite' ? { hazirla: vurmus(actorId) } : {}),
    });
  });
}

/** Bu tur yakın dövüşte vurmuş savaşçı: isabetten sonra kullanılan güçler (Divine Smite, Eldritch Smite) de ölçülebilsin. */
const vurmus = (actorId: string) => (st: BattleState): BattleState => ({ ...st, combatants: { ...st.combatants, [actorId]: { ...(st.combatants[actorId] as Combatant),
  economy: { ...FRESH_ECONOMY, lastTargetId: KUKLA, meleeHit: { targetId: KUKLA, critical: false, unarmed: true, martialArts: true, pact: true } } } } });

/**
 * Sınıf gücü, eşya, canavar yeteneği ve nefesin özeti. `bicimler`: denenecek komutlar (hedefe, altıgene ya da kendine). Hakkı bitmiş güçte
 * de sayı çıkar (yalnız sahnede dolu sayılır). Düşmana hasar, dosta can veren güçte (Land's Aid) ikisi birlikte.
 */
export function komutOzeti(state: BattleState, actorId: string, ad: string, bicimler: (kime: string, at: Offset) => Command[]): MenuOzet | null {
  return onbellekli(state, `komut:${ad}`, () => {
    const ek = { dolu: true, hazirla: vurmus(actorId) };
    const d = hedefsizOlc(state, actorId, ['dusman'], bicimler, ek);
    const i = hedefsizOlc(state, actorId, ['dost', 'kendi'], bicimler, ek);
    if (!d || !i) return d ?? i;
    const x = denemeOf(d) as Deneme;
    return denemeli({ ...d, can: d.can.length ? d.can : i.can, geciciCan: d.geciciCan.length ? d.geciciCan : i.geciciCan }, x.st, x.cmd, x.kime);
  });
}
