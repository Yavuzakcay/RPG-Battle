/**
 * Kuyruk K53 S1–S2: ortak hareket girişleri (kural sürümü 24).
 * - `teleport(...)`: tek ışınlanma girişi (menzil, görüş, boş/geçilebilir hedef; fırsat saldırısı yok). Sürüm 24+ ve GM
 *   anahtarı `teleportArrival` açıkken varışta yüzey/harita kuralı, aura (Spirit Guardians) ve büyü alanı kancaları çalışır
 *   (`arrivalEvents`); eski sürümde yalnızca konum (eski davranış).
 * - `forcedMove(...)`: tek zorla hareket girişi: itme (kaynaktan uzağa), çekme (kaynağa doğru), yana kaydırma, serbest
 *   doğrultu (hedef altıgene). Her 5 ft adım `pushOutcome` + `forcedMoveEvents` (lav, düşme, bataklık, yüzey, aura, alan).
 *   Çarpma (ev kuralı `carpmaHasari`, sürüm 24+): engel yüzünden yarıda kalan her altıgen için 1d6 kuvvet (en çok 3d6);
 *   çarpılan yaratık da yarıda kalan altıgen kadar 1d6 (en çok 3d6) alır (ayrı zar).
 * Saf; `rng` enjekte.
 */
import { var209 } from './etki209';
import { lowGravityFt } from './katalog110';
import { ftToHex } from '../rules/hexScale';
import { katalog109On } from './katalog109Surum';
import { yakindaOn } from './yakindaSurum';
import { applyEvents } from './reduce';
import { auraStepEvents } from './features';
import { zoneStepEvents } from './zones';
import { hitEffect } from './maprules';
import { forcedMoveEvents, pushOutcome } from './forced';
import { biyom224On } from './biyom224Surum';
import { teleportEvent, teleportHexes, teleportProblem, type TeleportSpec } from './teleport';
import { globalRule } from './ruleControl';
import { houseRule } from './houseRules';
import { ruleVersion } from './ruleVersion';
import { isAirborne } from './flight';
import { cageStepBlocked, cageTeleport } from './forcecage';
import { arrivalEnterEvents, occupantAt } from './movement';
import { itmeKapsar } from './etki218';
import { bodyAt, isMultiHex53 } from './body';
import { rollTag, type Rng } from '../rules/dice';
import { resolveSave } from '../rules/attack';
import { saveDice } from './effectDice';
import { distance, neighbors, offsetToAxial, type Offset } from '../rules/hex';
import type { BattleEvent, BattleState, Combatant } from './types';
import motionData from '../../data/hareket.json';
import { mesafe166On, uzak166 } from './mesafe166';

export const MOTION = motionData;
export const MOTION_VERSION = motionData.surum;
const v24 = (s: BattleState) => ruleVersion(s) >= MOTION_VERSION;

/** Varış kancaları açık mı (sürüm 24+, GM anahtarı `teleportArrival`). */
export const arrivalOn = (s: BattleState): boolean => v24(s) && !!globalRule(s, 'teleportArrival');

/** Işınlanma seçenekleri (Kuyruk K53): `TeleportSpec` + fırsat saldırısı (her zaman hayır) + taşınan dost. */
export interface TeleportOptions extends TeleportSpec { carryId?: string }

/** Geçerli ışınlanma hedefleri (arayüz ve yapay zekâ). */
export const teleportTargets = (state: BattleState, actor: Combatant, opts: TeleportOptions): Offset[] => teleportHexes(state, actor, opts);

/** Varışta (ışınlanma sonrası durumda) altıgen kuralları, aura girişi ve büyü alanı girişi. */
export function arrivalEvents(after: BattleState, id: string, from: Offset, to: Offset, rng: Rng): BattleEvent[] {
  const out: BattleEvent[] = [];
  let cur = after;
  const push = (evs: BattleEvent[]) => { out.push(...evs); cur = applyEvents(cur, evs); };
  const me = cur.combatants[id];
  if (!me) return out;
  if (me.hp > 0 || me.regenPending) push(arrivalEnterEvents(cur, me, null, to, rng));
  if ((cur.combatants[id]?.hp ?? 0) > 0) push(auraStepEvents(cur, id, from, to, rng));
  if ((cur.combatants[id]?.hp ?? 0) > 0) push(zoneStepEvents(cur, id, from, to, rng));
  return out;
}

/**
 * Işınlanma olaylarına (`teleported`) varış kancalarını ekler. `prior`: aynı komutta önceden üretilen olaylar (slot,
 * konsantrasyon…). Kancalar kapalıysa yalnızca `tele` döner (eski davranış).
 */
export function withArrival(state: BattleState, prior: BattleEvent[], tele: BattleEvent[], rng: Rng | undefined): BattleEvent[] {
  // Zarsız çağrı (önizleme) ya da kapalı anahtar: yalnızca konum (eski davranış).
  if (!rng || !arrivalOn(state)) return tele;
  const out: BattleEvent[] = [];
  let cur = applyEvents(state, prior);
  for (const ev of tele) {
    out.push(ev);
    cur = applyEvents(cur, [ev]);
    if (ev.type !== 'teleported') continue;
    const arr = arrivalEvents(cur, ev.actorId, ev.from, ev.to, rng);
    out.push(...arr);
    cur = applyEvents(cur, arr);
  }
  return out;
}

/** Tek ışınlanma girişi: doğrular ve olayları (varış kancalarıyla) üretir; geçersizse neden. */
export function teleport(state: BattleState, actor: Combatant, to: Offset, opts: TeleportOptions, label: string, rng: Rng, prior: BattleEvent[] = []): { problem: string } | { events: BattleEvent[] } {
  const why = teleportProblem(state, actor, to, opts);
  if (why) return { problem: why };
  // Kuyruk K62 (sürüm 46, Forcecage): tutsak çıkmak için önce CHA save atar; başarısızlıkta ışınlanma boşa gider.
  const cg = cageTeleport(state, actor, to, rng);
  if (cg && !cg.ok) return { events: cg.events };
  if (cg) {
    const tele = withArrival(state, [...prior, ...cg.events], [teleportEvent(actor, to, label)], rng);
    return { events: [...cg.events, ...tele] };
  }
  return { events: withArrival(state, prior, [teleportEvent(actor, to, label)], rng) };
}

export type ForcedMode = 'push' | 'pull' | 'slide' | 'free';
export interface ForcedOptions {
  /** Kaynak noktası (itme/çekme/yana). */
  origin?: Offset;
  /** Serbest doğrultuda hedef altıgen. */
  to?: Offset;
  /** Yana kaydırmada yön: 1 saat yönü, −1 ters (varsayılan 1). */
  side?: 1 | -1;
  /** Çarpma hasarını kapat (çağıran özellik kendi hasarını veriyorsa). */
  noCollision?: boolean;
  /** METIN-DUZELT PR F: ses dalgası (gürültü hasarı veren gücün itmesi): `sesItmez` olan kımıldamaz (209 eşya verisi). */
  ses?: boolean;
}

/** Çarpma kuralı açık mı (sürüm 24+, ev kuralı `carpmaHasari`). */
export const collisionOn = (s: BattleState): boolean => v24(s) && houseRule(s, 'carpmaHasari');

const sizeOf = (s: BattleState) => ({ cols: s.map?.tiles[0]?.length ?? 0, rows: s.map?.tiles.length ?? 0 });

/** Bir adımın aday altıgeni (moda göre); yoksa null (doğal duruş: çekmede kaynağa bitişik, serbestte hedefte). */
function nextHex(state: BattleState, here: Offset, mode: ForcedMode, o: ForcedOptions): Offset | null | 'edge' {
  const size = sizeOf(state);
  const origin = o.origin ?? here;
  const a0 = offsetToAxial(origin), a1 = offsetToAxial(here);
  const v = { q: a1.q - a0.q, r: a1.r - a0.r };
  const dot = (h: Offset) => {
    const a = offsetToAxial(h);
    const dq = a.q - a1.q, dr = a.r - a1.r;
    return dq * v.q + dr * v.r + (-dq - dr) * (-v.q - v.r);
  };
  const d0 = distance(origin, here);
  if (mode === 'push') {
    const best = neighbors(here, size).filter((h) => distance(origin, h) > d0).sort((x, y) => dot(y) - dot(x))[0];
    // Haritanın kenarında uzaklaşacak altıgen kalmadıysa kenara çarpar (duvar sayılır).
    return best ?? (onEdge(here, size) ? 'edge' : null);
  }
  if (mode === 'pull') {
    if (d0 <= 1) return null;
    return neighbors(here, size).filter((h) => distance(origin, h) < d0).sort((x, y) => dot(x) - dot(y))[0] ?? null;
  }
  if (mode === 'slide') {
    const ring = neighbors(here, size).filter((h) => distance(origin, h) === d0);
    if (!ring.length) return null;
    const ang = (h: Offset) => { const a = offsetToAxial(h); return Math.atan2(a.r - a0.r + (a.q - a0.q) / 2, a.q - a0.q); };
    const cur = ang(here);
    const side = o.side ?? 1;
    return ring.sort((x, y) => side * (((ang(x) - cur + 2 * Math.PI) % (2 * Math.PI)) - ((ang(y) - cur + 2 * Math.PI) % (2 * Math.PI))))[0] ?? null;
  }
  // free
  if (!o.to || (o.to.col === here.col && o.to.row === here.row)) return null;
  const goal = o.to;
  return neighbors(here, size).sort((x, y) => distance(x, goal) - distance(y, goal))[0] ?? null;
}
const onEdge = (h: Offset, size: { cols: number; rows: number }) => h.col === 0 || h.row === 0 || h.col === size.cols - 1 || h.row === size.rows - 1;

/** Çarpma hasarı: yarıda kalan altıgen sayısı kadar 1d6 (en çok 3d6), kuvvet. */
export function collisionDice(remaining: number): string | null {
  const n = Math.min(MOTION.carpma.enCokZar, Math.max(0, remaining));
  return n > 0 ? `${n}${MOTION.carpma.zar}` : null;
}

/** P11: itmeye direnç kurtulması (DC: kaynağın büyü DC'si ya da 8 + yeterlilik + STR). Başarıda olaylar (not), değilse null. */
function pushResist(state: BattleState, targetId: string, by: string, rng: Rng, feet: number): BattleEvent[] | null {
  const t = state.combatants[targetId];
  const src = state.combatants[by];
  if (ruleVersion(state) < 42 || !t?.effects?.some((e) => e.pkPushResist && itmeKapsar(e, feet)) || !src || src.id === t.id) return null;
  const dc = src.spellSaveDc ?? 8 + src.proficiency + Math.max(0, src.modifiers.str);
  const r = resolveSave({ extra: saveDice(t, 'str'), modifier: t.saves.str, dc, mode: 'advantage' }, rollTag(rng, { by: t.id }));
  return r.success ? [{ type: 'map_note', text: `${t.name}: zorla harekete direndi (STR ${r.total} / DC ${dc})` }] : null;
}

/** Çekmenin kaynağında (`origin` = çekenin çapası) duran yaratık hedefe gövdeden bitişik mi. */
function cekenBitisik(state: BattleState, t: Combatant, origin: Offset | undefined): boolean {
  const src = origin && Object.values(state.combatants).find((c) => c.id !== t.id && c.pos?.col === origin.col && c.pos.row === origin.row && !c.riding && !c.summon?.gone);
  return !!src && uzak166(state, src, t) <= 1;
}

/**
 * Tek zorla hareket girişi. `feet` 5'in katı; her adım ayrı `pushed` + varış kuralları. Adım engelde kalırsa (duvar, nesne,
 * yaratık, harita kenarı) hareket biter ve çarpma kuralı açıksa hasar uygulanır. Lav/düşme gibi adımdan sonra durur.
 */
export function forcedMove(state: BattleState, targetId: string, mode: ForcedMode, feet: number, by: string, rng: Rng, o: ForcedOptions = {}): BattleEvent[] {
  // Kuyruk P11 (sürüm 42+, paket `koruma.itmeDirenci`): yaratığın yol açtığı zorla harekete avantajlı STR kurtulması (başarıda kımıldamaz).
  // Kuyruk K66a (sürüm 50): yarığın içindeki (eksi irtifa) uçmayan yaratık yatay itilmez.
  const held = state.combatants[targetId];
  // Görev KATALOG-GUC-TAM (109+): zorla harekete bağışık (Gongar, Kongark, Kıta Ölçeği; `k109.forcedImmune`).
  if (held && katalog109On(state) && held.effects?.some((e) => e.k109?.forcedImmune)) return [];
  if (o.ses && by !== targetId && var209(held, 'sesItmez')) return [];
  if (held && (held.altitudeFt ?? 0) < 0 && !isAirborne(held) && ruleVersion(state) >= 50) return [];
  const res = pushResist(state, targetId, by, rng, feet);
  if (res) return res;
  const events: BattleEvent[] = [];
  let current = state;
  // Görev YAKINDA-SIFIR Tur 4 (136+, paket `koruma.itmeAzaltFt`): zorla hareket mesafesi kısalır; `koruma.carpmaEk`: iten yaratığın çarpma eki.
  const y136 = yakindaOn(state);
  const shorten = y136 && held && by !== targetId ? Math.max(0, ...(held.effects ?? []).map((e) => (itmeKapsar(e, feet) ? e.pushShorten136 ?? 0 : 0))) : 0;
  const bump = y136 && by !== targetId ? state.combatants[by]?.effects?.find((e) => e.carpmaEk136)?.carpmaEk136 : undefined;
  if (shorten > 0) {
    feet = Math.max(0, feet - shorten);
    if (feet <= 0) return [{ type: 'map_note', text: `${held!.name}: zorla hareket kısaldı, yerinde kaldı` }];
  }
  // GECE-KATALOG-KALAN (110+): düşük yerçekimi (Kongark Taş Uyanışı) itme/çekmeyi uzatır.
  const total = Math.floor(ftToHex(feet + (feet > 0 ? lowGravityFt(state) : 0), state));
  for (let step = 0; step < total; step++) {
    const t = current.combatants[targetId];
    if (!t?.pos || t.hp <= 0 || t.life === 'dead') break;
    const here = t.pos;
    // MESAFE-GOVDE-2 (166+ ince ızgara): çekilen, çekenin gövdesine bitişince durur (çapaya değil; kendisine çarpmaz).
    if (mode === 'pull' && mesafe166On(current) && cekenBitisik(current, t, o.origin)) break;
    const nx = nextHex(current, here, mode, o);
    if (nx === null) break;
    const out = nx === 'edge' || cageStepBlocked(current, here, nx) ? null : pushOutcome(current, t, here, nx);
    if (!out || !out.ok) {
      if (!o.noCollision && collisionOn(current)) {
        const dice = collisionDice(total - step);
        if (dice) {
          const hit = { damage: dice, damageType: MOTION.carpma.tur };
          const evs: BattleEvent[] = [hitEffect(t, 'carpmaHasari', MOTION.carpma.metin.tr, hit, rng)];
          // Kuyruk K69 (sürüm 53, çok altıgen): çarpılan gövdenin ön kenarındaki ilk yaratık (çapa altıgeni değil yalnız).
          const blocker = nx === 'edge' ? null : isMultiHex53(current, t)
            ? bodyAt(current, t, nx).map((h) => occupantAt(current, h, t.id)).find((x) => !!x) ?? null : occupantAt(current, nx);
          if (blocker && blocker.id !== t.id && blocker.hp > 0) evs.push(hitEffect(blocker, 'carpmaHasari', MOTION.carpma.metinCarpilan.tr, hit, rng));
          events.push(...evs);
          current = applyEvents(current, evs);
        }
      }
      // YAKINDA-SIFIR Tur 4 (136+): iten yaratığın çarpma eki (ezici + Prone; ev kuralından bağımsız), itilen ve çarptığı yaratık.
      if (bump && !o.noCollision) {
        const tt = current.combatants[targetId];
        const hit = { damage: bump, damageType: 'bludgeoning', condition: 'Prone' };
        const evs: BattleEvent[] = [];
        if (tt && tt.hp > 0) evs.push(hitEffect(tt, 'carpmaHasari', MOTION.carpma.metin.tr, hit, rng));
        const blocker = nx === 'edge' ? null : occupantAt(current, nx);
        if (blocker && blocker.id !== targetId && blocker.hp > 0) evs.push(hitEffect(blocker, 'carpmaHasari', MOTION.carpma.metinCarpilan.tr, hit, rng));
        events.push(...evs);
        current = applyEvents(current, evs);
      }
      break;
    }
    // Görev BIYOM-BINEK (224+): lavın üstünden itilen, itme bitene ya da lav tükenene dek sürüklenir; sonucu durduğu altıgen belirler.
    if (out.kind === 'lava' && step < total - 1 && biyom224On(current)) {
      const gecti: BattleEvent[] = [{ type: 'pushed', targetId, from: here, to: out.to, by }];
      const sonra = applyEvents(current, gecti), t2 = sonra.combatants[targetId] as Combatant;
      const n2 = mode === 'pull' && mesafe166On(sonra) && cekenBitisik(sonra, t2, o.origin) ? null : nextHex(sonra, out.to, mode, o);
      const o2 = n2 === null || n2 === 'edge' || cageStepBlocked(sonra, out.to, n2) ? null : pushOutcome(sonra, t2, out.to, n2);
      if (o2?.ok && o2.kind === 'lava') { events.push(...gecti); current = sonra; continue; }
    }
    const evs = forcedMoveEvents(current, targetId, out, by, rng);
    events.push(...evs);
    current = applyEvents(current, evs);
    if (out.kind !== 'move') break;
  }
  return events;
}
