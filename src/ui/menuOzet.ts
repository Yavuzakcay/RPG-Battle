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
import type { Ability } from '../data';
import { neighbors, type Offset } from '../rules/hex';
import { hexesWithin } from '../rules/hexScale';
import { getMap, haritaSecimi } from '../map/maps';
import { bodyFitProblem } from '../battle/movement';
import { civilianCombatant } from '../battle/create';
import { uzak166 } from '../battle/mesafe166';
import { execute, type BattleEvent, type BattleState, type Combatant, type Command } from '../battle';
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
    ...sade, id: KUKLA, name: 'kukla', side: s.dost ? ben.side : ben.side === 'party' ? 'enemies' : 'party', maxHp: yarali ? DOLU * 2 : DOLU,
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

/** Hasar/iyileştirme zarları `yuz`e zorlanır (küçük zarda kendi en yükseği); saldırı 10, kurtarma 1. */
function zar(yuz: number, tepki: boolean): Rng {
  const rng = (() => 0.5) as Rng & { durumsuz?: true; dice?: (r: DiceRequest) => number[]; react?: ReactHook };
  rng.durumsuz = true;
  rng.dice = (r) => {
    const sabit = r.kind === 'damage' || r.kind === 'heal' ? null
      : r.sides === 20 ? (r.kind === 'save' ? 1 : 10) : r.sides === 100 || r.kind === 'percent' ? 50 : null;
    return Array.from({ length: r.count }, () => sabit ?? Math.min(yuz, r.sides));
  };
  rng.react = (req) => (req.trigger === 'choice' || tepki ? req.suggested : null);
  return rng;
}
const kos = (st: BattleState, cmd: Command, yuz: number, tepki = false): { state: BattleState; events: BattleEvent[] } | null => {
  try {
    const r = execute(st, cmd, contextFor(st, 'actorId' in cmd ? cmd.actorId : ''), zar(yuz, tepki));
    return r.ok ? r : null;
  } catch { return null; }
};

// --- Olaylardan parçalara ---

interface Ham { tur: string; rolls: number[] | null; raw: number; etiket?: string; tip: 'hasar' | 'can' | 'gecici'; iyisi?: boolean }
interface Okunan { ham: Ham[]; isabet?: number; dc?: MenuOzet['dc']; durumlar: string[] }

/** Kuklaya (iyileştirmede seçilen hedefe) değen olaylar. */
function oku(events: BattleEvent[], kime: string): Okunan {
  const o: Okunan = { ham: [], durumlar: [] };
  const durum = (list: readonly string[] | undefined) => { for (const c of list ?? []) if (!o.durumlar.includes(c)) o.durumlar.push(c); };
  for (const e of events) {
    if (!('targetId' in e) || e.targetId !== kime) continue;
    if (e.type === 'attack_resolved') {
      o.isabet ??= e.total - e.natural - (e.bonusDice ?? []).reduce((n, b) => n + b.value, 0);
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
    else if (e.type === 'healed') { if (e.amount > 0) o.ham.push({ tip: 'can', tur: '', rolls: e.rolls ?? null, raw: e.amount }); }
    else if (e.type === 'temp_hp') { if (e.amount > 0) o.ham.push({ tip: 'gecici', tur: '', rolls: null, raw: e.amount }); }
    else if (e.type === 'effect_added') durum(e.effect.grants);
  }
  return o;
}
