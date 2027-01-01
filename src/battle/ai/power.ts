/**
 * Görev YZ-STRATEJI-1 (plan `harita/belgeler/YZ-STRATEJI-PLAN.md` adım 1): tur başı taraf başına güç değerlendirmesi.
 *
 * Saf ve ucuz (kuru çalıştırma yok): savaşçı alanlarından analitik tahmin. Taraf başına hasar gücü (bir eylemlik beklenen
 * hasar, karşı tarafın ortalama AC'si ve kurtulmalarına karşı), etkin can (HP + geçici HP + iyileştirme, karşı tarafın baskın
 * hasar türüne göre direnç/bağışıklık/zayıflık çarpanı), AC, menzilli hasar payı, hareket (hız, uçan payı, temasa varış),
 * kontrol (durum veren büyü/saldırı) ve iyileştirme. İki taraftan öldürme süreleri ve güç oranı.
 *
 * YZ kararı bunu HENÜZ okumaz (strateji katmanı plan adımı 2, kural sürümü 115 kapısıyla). Bu modülü `ai.ts` içe aktarmaz;
 * ölçüm `src/sim/yzGucRun.ts`, testler `power.test.ts`. Parametreler `data/yapay-zeka.json` `guc`.
 */
import aiData from '../../../data/yapay-zeka.json';
import { spells } from '../../data';
import { adjacentFt, adjacentHexes, ftToHex } from '../../rules/hexScale';
import type { BattleState, Combatant, Side } from '../types';
import { cmpCode } from '../../rules/order';
import { uzak169 } from '../govde169';
import { eldivenEtkin } from '../eldiven';

const P = (aiData as unknown as { guc: GucParams }).guc;

interface GucParams {
  isabetMin: number; isabetMax: number; kritik: number; alanHedef: number; sarjliKullanim: number;
  kontrolTaban: number; kontrolSlot: number; kontrolCanavar: number; iyilestirmeTur: number;
  direnc: number; bagisiklik: number; zayiflik: number; oranTavan: number; yakinMenzilFt: number; temasTavanTur: number;
}

/** Bir savaşçının bu turdaki en iyi eylemi (tahmin). */
export interface ActorPower {
  id: string;
  /** Bir eylemlik beklenen hasar (karşı tarafa göre). */
  dpr: number;
  /** En iyi eylemin hasar türü (yoksa null). */
  damageType: string | null;
  /** En iyi eylem menzilli mi (yakın dövüş erişiminden uzak). */
  ranged: boolean;
  /** Etkin can (karşı tarafın baskın hasar türüne göre). */
  ehp: number;
  /** Kontrol puanı (durum veren seçenekler). */
  control: number;
  /** Kalan iyileştirme havuzu (ortalama HP). */
  heal: number;
}

export interface SidePower {
  side: Side;
  /** Ayakta sayılan savaşçı sayısı. */
  count: number;
  hp: number;
  ehp: number;
  /** Cana göre ağırlıklı ortalama AC. */
  ac: number;
  dpr: number;
  /** Menzilli eylemlerin hasar payı (0–1). */
  rangedShare: number;
  /** Ortalama hız (ft; yürüme ya da uçuşun büyüğü). */
  speedFt: number;
  /** Uçabilenlerin payı (0–1). */
  flyShare: number;
  control: number;
  heal: number;
  /** Karşı tarafın baskın hasar türü (bu tarafın etkin canı buna göre). */
  threatType: string | null;
  /** En yakın karşı tarafa yakın dövüş temasına varış (tur; konum yoksa 0). */
  contactTurns: number;
  actors: ActorPower[];
}

export interface PowerReport {
  round: number;
  party: SidePower;
  enemies: SidePower;
  /** Bu tarafın karşı tarafı öldürme süresi (tur). */
  ttk: Record<Side, number>;
  /** Güç oranı: karşı tarafın bu tarafı öldürme süresi / bu tarafın öldürme süresi (> 1 önde), [1/tavan, tavan]. */
  ratio: Record<Side, number>;
}

const SIDES: Side[] = ['party', 'enemies'];
const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));
const other = (s: Side): Side => (s === 'party' ? 'enemies' : 'party');

/** Zar ifadesinin ortalaması ("2d6+3" → 10; sabit sayı; çözülemezse 0). */
export function diceAvg(dice: string | undefined): number {
  if (!dice) return 0;
  const t = dice.replace(/\s/g, '');
  if (/^-?\d+$/.test(t)) return Number(t);
  let sum = 0;
  for (const part of t.match(/[+-]?[^+-]+/g) ?? []) {
    const sign = part.startsWith('-') ? -1 : 1;
    const body = part.replace(/^[+-]/, '');
    const m = /^(\d*)d(\d+)$/.exec(body);
    if (m) sum += sign * Number(m[1] || 1) * (Number(m[2]) + 1) / 2;
    else if (/^\d+$/.test(body)) sum += sign * Number(body);
    else return 0;
  }
  return Math.max(0, sum);
}
/** Zar kısmının ortalaması (kritikte iki kez atılan; sabit ek hariç). */
const diceOnly = (dice: string | undefined): number => diceAvg(dice?.replace(/[+-]\d+(?![d\d])/g, ''));

/** d20 + bonus ≥ AC olasılığı (doğal 1 ıska, 20 isabet). */
export function hitP(bonus: number, ac: number): number {
  return clamp((21 - (ac - bonus)) / 20, P.isabetMin, P.isabetMax);
}
/** Kurtulmada başarısızlık olasılığı (d20 + bonus < DC). */
export function failP(saveBonus: number, dc: number): number {
  return clamp((dc - saveBonus - 1) / 20, P.isabetMin, P.isabetMax);
}

/** Sayılan savaşçı: ayakta, ölmemiş, masum değil, kaybolmamış ve haritada (bırakılmış kattaki/düzlemdeki sayılmaz). */
export function counts(c: Combatant): boolean {
  return c.hp > 0 && c.life !== 'dead' && !c.civilian && !c.summon?.gone && !c.offFloor;
}

interface Foe { ac: number; save: number; n: number }
/** Karşı tarafın özeti: cana göre ağırlıklı AC ve kurtulma ortalaması. */
function foeStats(list: Combatant[]): Foe {
  if (!list.length) return { ac: 10, save: 0, n: 0 };
  let w = 0, ac = 0, save = 0;
  for (const c of list) {
    const k = Math.max(1, c.hp);
    const s = Object.values(c.saves ?? {}) as number[];
    w += k; ac += k * c.ac; save += k * (s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0);
  }
  return { ac: ac / w, save: save / w, n: list.length };
}

/** Yapılabilen büyüler (slotu ya da cantrip; tepki/ritüel/çağırma/çalışmayan dışarıda; `castable`'ın ucuz eşi). */
function usableSpells(c: Combatant) {
  if (c.effects?.some((e) => e.noCast)) return [];
  const free = c.freeSpells ?? {};
  return c.spellNames
    .map((n) => spells.find((s) => s.name === n))
    .filter((s): s is NonNullable<typeof s> => !!s && s.castingTime !== 'reaction' && s.castingTime !== 'ritual'
      && s.mechanics.kind !== 'summon' && !s.mechanics.unsupported && !s.mechanics.battleHidden)
    .filter((s) => s.level === 0 || c.spellSlots.slice(s.level - 1).some((n) => n > 0) || ((c.pactSlots?.left ?? 0) > 0 && (c.pactSlots?.level ?? 0) >= s.level) || s.name in free);
}

interface Option { dmg: number; type: string | null; ranged: boolean }

/** Bir savaşçının bir eylemlik seçenekleri (beklenen hasar) ve kontrol/iyileştirme puanı. */
export function actorPower(c: Combatant, foes: Foe): Omit<ActorPower, 'ehp'> {
  const opts: Option[] = [];
  const area = Math.max(1, Math.min(P.alanHedef, foes.n));
  // Silah (karakter): saldırı sayısı × (isabet × ortalama + kritik × zar).
  for (const o of c.weaponOptions ?? []) {
    const h = hitP(o.attackBonus, foes.ac);
    // ELDIVEN-AILESI (234+): eldivenin taşı silahsız vuruşta.
    const tas = o.weaponId === 'unarmed-strike' && eldivenEtkin(c) ? c.itemHits?.find((x) => x.eldiven)?.dice : undefined;
    const per = h * (diceAvg(o.damage) + diceAvg(tas)) + P.kritik * (diceOnly(o.damage) + diceOnly(tas));
    const sneak = c.sneakAttackDice > 0 && (o.ranged || o.finesse) ? h * c.sneakAttackDice * 3.5 : 0;
    opts.push({ dmg: per * Math.max(1, c.attacksPerAction) + sneak, type: o.damageType ?? null, ranged: o.ranged });
  }
  // Canavar saldırıları: Multiattack toplamı ya da en iyi tek saldırı; alanlı/save'li ayrı seçenek.
  let multi = 0, multiRanged = 0, multiType: string | null = null, multiBest = 0;
  for (const a of c.attacks ?? []) {
    if (a.bonusAction) continue;
    const avg = diceAvg(a.damageDice);
    const use = a.recharge ? clamp((7 - a.recharge) / 6, 0, 1) * P.sarjliKullanim : 1;
    if (a.save || a.area) {
      const f = failP(foes.save, a.save?.dc ?? 10);
      const v = avg * (f + (a.save?.halfOnSave ? (1 - f) / 2 : 0)) * (a.area ? area : 1) * use;
      opts.push({ dmg: v, type: a.damageType ?? null, ranged: !!a.ranged || !!a.area });
      continue;
    }
    const v = (hitP(a.bonus, foes.ac) * avg + P.kritik * diceOnly(a.damageDice)) * use;
    multi += v * Math.max(1, a.repeat);
    multiRanged += a.ranged ? v * Math.max(1, a.repeat) : 0;
    if (v > multiBest) { multiBest = v; multiType = a.damageType ?? null; }
  }
  if (multi > 0) {
    const total = c.multiattack ? Math.max(multi, multiBest) : multiBest;
    opts.push({ dmg: total, type: multiType, ranged: multiRanged * 2 > multi });
  }
  // Büyüler: saldırı (isabet) ya da kurtulma (başarısızlık, yarı hasar), alan × beklenen hedef.
  let control = 0, heal = 0;
  for (const s of usableSpells(c)) {
    const m = s.mechanics;
    const avg = diceAvg(m.damage) + (m.addCastingMod ? c.spellMod : 0);
    if (m.kind === 'heal') {
      const slots = s.level === 0 ? 1 : c.spellSlots.slice(s.level - 1).reduce((a, b) => a + b, 0) + (c.pactSlots?.left ?? 0);
      heal = Math.max(heal, avg * Math.max(1, m.healTargets ?? 1) * slots);
      continue;
    }
    const dc = c.spellStats?.[s.name]?.dc ?? c.spellSaveDc ?? 10;
    const atk = c.spellStats?.[s.name]?.attack ?? c.spellAttack ?? 0;
    const f = failP(foes.save, dc);
    if ((m.conditions?.length ?? 0) > 0 || m.failEffect || m.zone) control += (P.kontrolTaban + s.level * P.kontrolSlot) * f;
    if (!m.damage) continue;
    const many = s.area ? area : Math.max(1, Math.min(m.rays ?? 1, foes.n || 1));
    const v = m.kind === 'attack' ? (hitP(atk, foes.ac) * avg + P.kritik * diceOnly(m.damage)) * many
      : m.save ? avg * (f + (m.halfOnSave ? (1 - f) / 2 : 0)) * many
        : avg * many;
    opts.push({ dmg: v, type: m.damageType ?? null, ranged: s.rangeFt > P.yakinMenzilFt || !!s.area });
  }
  control += (c.attacks ?? []).filter((a) => !!a.rider || (a.save && !a.damageDice)).length * P.kontrolCanavar;
  const best = opts.reduce<Option | null>((x, o) => (!x || o.dmg > x.dmg ? o : x), null);
  return { id: c.id, dpr: best?.dmg ?? 0, damageType: best?.type ?? null, ranged: !!best?.ranged, control, heal };
}

/** Etkin can: HP + geçici HP; karşı tarafın baskın hasar türüne göre çarpan. */
export function effectiveHp(c: Combatant, threatType: string | null): number {
  const pool = Math.max(0, c.hp) + (c.tempHp ?? 0);
  if (!threatType) return pool;
  if (c.immunities?.includes(threatType)) return pool * P.bagisiklik;
  if (c.resistances?.includes(threatType) || c.rageResist?.includes(threatType)) return pool * P.direnc;
  if (c.vulnerabilities?.includes(threatType)) return pool * P.zayiflik;
  return pool;
}

const speedOf = (c: Combatant): number => Math.max(c.speed ?? 0, c.fly ?? 0);

function sidePower(state: BattleState, side: Side, all: Combatant[]): Omit<SidePower, 'threatType' | 'ehp'> & { raw: Array<Omit<ActorPower, 'ehp'>>; list: Combatant[] } {
  const list = all.filter((c) => c.side === side);
  const foes = foeStats(all.filter((c) => c.side !== side));
  const raw = list.map((c) => actorPower(c, foes));
  const hp = list.reduce((a, c) => a + Math.max(0, c.hp) + (c.tempHp ?? 0), 0);
  const w = list.reduce((a, c) => a + Math.max(1, c.hp), 0) || 1;
  const dpr = raw.reduce((a, r) => a + r.dpr, 0);
  const ranged = raw.reduce((a, r) => a + (r.ranged ? r.dpr : 0), 0);
  const n = list.length || 1;
  // Temas: yakın dövüşçülerin (menzilsiz en iyi eylem) en yakın karşı yaratığa varış süresi (tur), en kısası.
  let contact = list.length ? P.temasTavanTur : 0;
  const foesPos = all.filter((c) => c.side !== side && c.pos);
  for (const c of list) {
    if (!c.pos || !foesPos.length) { contact = Math.min(contact, 0); continue; }
    const near = Math.min(...foesPos.map((f) => uzak169(state, c, f)));
    const sp = ftToHex(speedOf(c), state);
    const t = adjacentFt(near, state) ? 0 : sp > 0 ? Math.ceil((near - adjacentHexes(state)) / sp) : P.temasTavanTur;
    contact = Math.min(contact, t);
  }
  return {
    side, count: list.length, hp,
    ac: list.reduce((a, c) => a + Math.max(1, c.hp) * c.ac, 0) / w,
    dpr, rangedShare: dpr > 0 ? ranged / dpr : 0,
    speedFt: list.reduce((a, c) => a + speedOf(c), 0) / n,
    flyShare: list.filter((c) => (c.fly ?? 0) > 0).length / n,
    control: raw.reduce((a, r) => a + r.control, 0),
    heal: raw.reduce((a, r) => a + r.heal, 0),
    contactTurns: clamp(contact, 0, P.temasTavanTur),
    actors: [], raw, list,
  };
}

/** Hasara göre ağırlıklı baskın hasar türü (bir taraf için). */
function dominantType(raw: Array<Omit<ActorPower, 'ehp'>>): string | null {
  const by = new Map<string, number>();
  for (const r of raw) if (r.damageType && r.dpr > 0) by.set(r.damageType, (by.get(r.damageType) ?? 0) + r.dpr);
  let best: string | null = null, v = 0;
  for (const [k, x] of [...by.entries()].sort((a, b) => cmpCode(a[0], b[0]))) if (x > v) { best = k; v = x; }
  return best;
}

const reportCache = new WeakMap<BattleState, PowerReport>();

/**
 * Tur başı güç raporu (durum nesnesi başına önbellekte; durum değişmez nesne). Strateji katmanı bunu tur başında bir kez
 * okuyacak (adım 2); şimdilik yalnız ölçüm ve test.
 */
export function powerReport(state: BattleState): PowerReport {
  const hit = reportCache.get(state);
  if (hit) return hit;
  const all = Object.values(state.combatants).filter(counts);
  const base = Object.fromEntries(SIDES.map((s) => [s, sidePower(state, s, all)])) as Record<Side, ReturnType<typeof sidePower>>;
  const sides = {} as Record<Side, SidePower>;
  for (const s of SIDES) {
    const b = base[s];
    const threatType = dominantType(base[other(s)].raw);
    const actors = b.raw.map((r, i) => ({ ...r, ehp: effectiveHp(b.list[i] as Combatant, threatType) }));
    const ehp = actors.reduce((a, r) => a + r.ehp, 0) + b.heal / Math.max(1, P.iyilestirmeTur);
    const { raw: _r, list: _l, ...rest } = b;
    sides[s] = { ...rest, threatType, ehp, actors };
  }
  const ttk = {} as Record<Side, number>;
  for (const s of SIDES) {
    const them = sides[other(s)];
    ttk[s] = them.ehp <= 0 ? 0 : sides[s].dpr <= 0 ? Infinity : them.ehp / sides[s].dpr;
  }
  const ratio = {} as Record<Side, number>;
  for (const s of SIDES) {
    const mine = ttk[s], theirs = ttk[other(s)];
    const r = mine === 0 ? P.oranTavan : theirs === 0 ? 1 / P.oranTavan : !Number.isFinite(mine) ? (Number.isFinite(theirs) ? 1 / P.oranTavan : 1)
      : !Number.isFinite(theirs) ? P.oranTavan : theirs / mine;
    ratio[s] = clamp(r, 1 / P.oranTavan, P.oranTavan);
  }
  const out: PowerReport = { round: state.round, party: sides.party, enemies: sides.enemies, ttk, ratio };
  reportCache.set(state, out);
  return out;
}

/** Debug: raporun tek satırlık özeti (ölçüm betiği ve günlük). */
export function powerLine(r: PowerReport): string {
  const f = (x: number) => (Number.isFinite(x) ? x.toFixed(1) : '∞');
  const one = (s: SidePower) => `${s.count} kişi, can ${f(s.ehp)}/${s.hp}, AC ${f(s.ac)}, hasar ${f(s.dpr)}, menzilli %${Math.round(s.rangedShare * 100)}, hız ${f(s.speedFt)}, uçan %${Math.round(s.flyShare * 100)}, kontrol ${f(s.control)}, iyileştirme ${f(s.heal)}, temas ${s.contactTurns} tur`;
  return `Tur ${r.round} | parti: ${one(r.party)} | düşman: ${one(r.enemies)} | öldürme süresi P ${f(r.ttk.party)} / D ${f(r.ttk.enemies)} | oran P ${f(r.ratio.party)}`;
}
