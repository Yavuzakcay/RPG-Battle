/**
 * Görev A1: ortak can havuzu. Birden çok savaşçı tek bir HP havuzunu paylaşır (çağrılmış sürü, bağlı yaratıklar,
 * alt sınıf özelliklerinin gereği). Durum yalnızca olaylarla değişir:
 * - `hp_pool_created`: havuz kurulur, üyelerin `hp`/`maxHp`'si havuzunki olur.
 * - Herhangi bir olay bir üyenin HP'sini değiştirirse (hasar, iyileştirme, geçici HP sonrası kalan) fark havuza
 *   yansır (`trackPools`, reducer'da her olaydan sonra); havuz 0–azami arasında kalır, 0 olunca bütün üyeler düşer.
 * - `hp_pool_synced`: komutun sonunda üyelerin HP'si havuzunkine eşitlenir (`poolSyncEvents`). Komut içinde üyeler
 *   eşitlenmez: aynı komutta birden çok üyeye gelen hasar (alan büyüsü), komutun başındaki HP'den hesaplandığı için
 *   ayrı ayrı düşülür.
 * Üyenin kendi HP'si yok; jeton ve kart üyenin `hp`'sini (= havuz) gösterir. Saf modül.
 */
import { metinDuzeltOn } from './metinDuzeltSurum';
import type { BattleEvent, BattleState, Combatant, HpPool } from './types';

const members = (state: BattleState, poolId: string) => Object.values(state.combatants).filter((c) => c.poolId === poolId);

/** Olayın ardından havuzlara HP farkını yansıtır (reducer çağırır). */
export function trackPools(before: BattleState, after: BattleState, event: BattleEvent): BattleState {
  if (!after.hpPools || event.type === 'hp_pool_created' || event.type === 'hp_pool_synced') return after;
  let next = after;
  for (const pool of Object.values(after.hpPools)) {
    // K59 (duman bulgusu): bitmiş havuz (0) aynı komutun sonraki olayıyla (komut başındaki candan hesaplanan
    // `targetHpAfter`) canlanmaz; ölü üyelerin canı 0'da kalır.
    if (pool.hp <= 0) {
      const revived = members(next, pool.id).filter((c) => c.life === 'dead' && c.hp > 0);
      if (revived.length) {
        const combatants = { ...next.combatants };
        for (const c of revived) combatants[c.id] = { ...c, hp: 0 } as Combatant;
        next = { ...next, combatants };
      }
      continue;
    }
    let delta = 0;
    for (const c of members(after, pool.id)) delta += c.hp - (before.combatants[c.id]?.hp ?? c.hp);
    if (!delta) continue;
    const hp = Math.max(0, Math.min(pool.max, pool.hp + delta));
    next = { ...next, hpPools: { ...next.hpPools, [pool.id]: { ...pool, hp } } };
    if (hp > 0) continue;
    // Kuyruk K54b: Barış Azizi: sahibinin kaynağı ve tepkisi duruyorsa havuz bir kez ayakta kalır.
    const held = holdPool(next, pool);
    if (held) { next = held; continue; }
    // Havuz bitti: bütün üyeler düşer.
    const combatants = { ...next.combatants };
    for (const c of members(next, pool.id)) {
      if (c.life === 'dead' && c.hp === 0) continue;
      combatants[c.id] = { ...c, hp: 0, life: 'dead', concentration: null } as Combatant;
    }
    next = { ...next, combatants };
  }
  return next;
}

/** Barış Azizi'nin koşulları bu durumda tutuyor mu (kullanılmamış, sahip ayakta, tepkisi ve hakkı duruyor); sahip. */
function guardReady(state: BattleState, pool: HpPool): Combatant | null {
  const g = pool.guard;
  const o = g ? state.combatants[g.ownerId] : undefined;
  if (!g || pool.held || !o || o.life === 'dead' || o.economy.reaction || (o.resources[g.resource] ?? 0) < 1
    || o.conditions.some((x) => ['Incapacitated', 'Stunned', 'Paralyzed', 'Unconscious', 'Petrified'].includes(x))) return null;
  return o;
}

/**
 * Görev METIN-DUZELT (198+): korunan havuzun (Barış Azizi) üyesi havuz ayaktayken düşmez. Olay havuzu bitirecekse ve koşullar olaydan
 * ÖNCEKİ hâlde tutuyorsa (son vuruş sahibinin kendisine gelmiş olabilir) havuz `guard.hp` canla kalır. Reducer düşmenin sonuçlarından
 * (konsantrasyon, öfke, Prone…) önce çağırır: vurulan üye hiç düşmemiş olur. Üyelerin canı olaydan önceki değerinde bırakılır, farkı
 * havuz taşır (komutun kalan olayları komut başındaki candan hesaplanır; komut sonunda `hp_pool_synced`). 197 ve altı: `holdPool`.
 */
export function holdPools(before: BattleState, after: BattleState, event: BattleEvent): BattleState {
  if (!after.hpPools || !metinDuzeltOn(after) || event.type === 'hp_pool_created' || event.type === 'hp_pool_synced') return after;
  let next = after;
  for (const pool of Object.values(after.hpPools)) {
    if (!pool.guard || pool.hp <= 0) continue;
    const hurt = members(after, pool.id).filter((c) => c.hp !== (before.combatants[c.id]?.hp ?? c.hp));
    // Haritadan ayrılan üye (sürgün, kaybolan çağrı) düşmüş sayılmaz: eski yol.
    if (!hurt.length || hurt.some((c) => c.exiled || c.summon?.gone)) continue;
    const left = Math.min(pool.max, pool.hp + hurt.reduce((s, c) => s + c.hp - (before.combatants[c.id] as Combatant).hp, 0));
    const fell = hurt.some((c) => c.hp <= 0 || c.life === 'dead');
    if (left > 0 && !fell) continue;
    const owner = left > 0 ? null : guardReady(before, pool);
    if (left <= 0 && !owner) continue;
    const combatants = { ...next.combatants };
    for (const c of hurt) {
      const b = before.combatants[c.id] as Combatant;
      combatants[c.id] = { ...c, hp: b.hp, life: b.life, deathSaves: b.deathSaves, regenPending: b.regenPending, diedRound: b.diedRound,
        conditions: b.conditions.includes('Unconscious') ? c.conditions : c.conditions.filter((x) => x !== 'Unconscious') };
    }
    if (owner) {
      for (const c of members(next, pool.id)) {
        const cur = combatants[c.id] as Combatant;
        if (cur.life !== 'dead' && cur.moralMax !== undefined) combatants[c.id] = { ...cur, moral: cur.moralMax };
      }
      const own = combatants[owner.id] as Combatant;
      const res = pool.guard.resource;
      combatants[owner.id] = { ...own, resources: { ...own.resources, [res]: Math.max(0, (own.resources[res] ?? 1) - 1) }, economy: { ...own.economy, reaction: true } };
    }
    const kept: HpPool = owner ? { ...pool, hp: Math.min(pool.max, pool.guard.hp), held: true } : { ...pool, hp: left };
    next = { ...next, combatants, hpPools: { ...next.hpPools, [pool.id]: kept } };
  }
  return next;
}

/** Barış Azizi: koşullar tutuyorsa havuz `guard.hp` ile kalır (sahibin kaynağı −1, tepkisi harcanır, üyelerin Motivasyonu dolar). */
function holdPool(state: BattleState, pool: HpPool): BattleState | null {
  const g = pool.guard;
  const o = guardReady(state, pool);
  if (!g || !o) return null;
  const hp = Math.min(pool.max, g.hp);
  const combatants = { ...state.combatants };
  for (const c of members(state, pool.id)) {
    if (c.life === 'dead') continue;
    combatants[c.id] = { ...c, hp, ...(c.moralMax !== undefined ? { moral: c.moralMax } : {}) } as Combatant;
  }
  const own = combatants[o.id] as Combatant;
  combatants[o.id] = { ...own, resources: { ...own.resources, [g.resource]: (own.resources[g.resource] ?? 1) - 1 }, economy: { ...own.economy, reaction: true } };
  return { ...state, combatants, hpPools: { ...state.hpPools, [pool.id]: { ...pool, hp, held: true } } };
}

/** Reducer: `hp_pool_created` ve `hp_pool_synced`. */
export function applyPoolEvent(state: BattleState, event: Extract<BattleEvent, { type: 'hp_pool_created' | 'hp_pool_synced' }>): BattleState {
  const combatants = { ...state.combatants };
  if (event.type === 'hp_pool_created') {
    const pool: HpPool = { id: event.poolId, hp: event.hp, max: event.max, ...(event.label ? { label: event.label } : {}), ...(event.guard ? { guard: event.guard } : {}) };
    for (const id of event.memberIds) {
      const c = combatants[id];
      if (c) combatants[id] = { ...c, poolId: pool.id, hp: pool.hp, maxHp: pool.max };
    }
    return { ...state, combatants, hpPools: { ...state.hpPools, [pool.id]: pool } };
  }
  const pool = state.hpPools?.[event.poolId];
  if (!pool) return state;
  for (const c of members(state, pool.id)) {
    if (c.life === 'dead' || c.summon?.gone) continue;
    // K60 (duman bulgusu): komut içinde kendi canı 0'a düşen üye havuz ayaktayken "ölmekte" kalıyor, eşitlemede canı
    // havuza çekiliyor ama durum kalkmıyordu (sonraki vuruşlar ölüm kurtulmasını düşürüp canı varken öldürüyordu):
    // 0 HP'deki iyileşmeyle aynı ayağa kalkma.
    const up = event.hp > 0 && (c.life === 'dying' || c.life === 'stable');
    combatants[c.id] = { ...c, hp: event.hp, ...(up ? { life: 'alive' as const, deathSaves: { successes: 0, failures: 0 }, conditions: c.conditions.filter((x) => x !== 'Unconscious') } : {}) };
  }
  return { ...state, combatants, hpPools: { ...state.hpPools, [pool.id]: { ...pool, hp: event.hp } } };
}

/** Komutun sonunda eşitlenmesi gereken havuzlar (üyelerden birinin HP'si havuzunkinden farklı). */
export function poolSyncEvents(state: BattleState): BattleEvent[] {
  const out: BattleEvent[] = [];
  for (const pool of Object.values(state.hpPools ?? {})) {
    const live = members(state, pool.id).filter((c) => c.life !== 'dead' && !c.summon?.gone);
    if (live.some((c) => c.hp !== pool.hp)) out.push({ type: 'hp_pool_synced', poolId: pool.id, hp: pool.hp });
  }
  return out;
}

/** Game Master komutu: üyeleri tek havuzda birleştirir. */
export function poolCreateEvents(state: BattleState, cmd: { memberIds: string[]; poolId?: string; hp?: number; max?: number; label?: string }): { ok: true; events: BattleEvent[] } | { ok: false; error: string } {
  const ids = [...new Set(cmd.memberIds)];
  if (ids.length < 2) return { ok: false, error: 'Can havuzu en az iki yaratıkla kurulur.' };
  const cs = ids.map((id) => state.combatants[id]);
  if (cs.some((c) => !c)) return { ok: false, error: 'Savaşçı bulunamadı.' };
  const list = cs as Combatant[];
  if (list.some((c) => c.poolId)) return { ok: false, error: 'Yaratık zaten bir can havuzunda.' };
  if (list.some((c) => c.life === 'dead' || c.summon?.gone)) return { ok: false, error: 'Ölü ya da kaybolmuş yaratık havuza katılamaz.' };
  const max = Math.round(cmd.max ?? list.reduce((s, c) => s + c.maxHp, 0));
  const hp = Math.round(cmd.hp ?? Math.min(max, list.reduce((s, c) => s + c.hp, 0)));
  if (!(max > 0) || hp < 1 || hp > max) return { ok: false, error: 'Havuz HP 1 ile azami arasında olmalı.' };
  let n = Object.keys(state.hpPools ?? {}).length + 1;
  while (state.hpPools?.[`havuz-${n}`]) n++;
  const poolId = cmd.poolId ?? `havuz-${n}`;
  if (state.hpPools?.[poolId]) return { ok: false, error: 'Bu kimlikte bir havuz var.' };
  return { ok: true, events: [{ type: 'hp_pool_created', poolId, memberIds: ids, hp, max, ...(cmd.label ? { label: cmd.label } : {}) }] };
}
