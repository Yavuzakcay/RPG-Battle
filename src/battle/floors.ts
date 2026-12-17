/**
 * Kuyruk 18 H4: savaş içi kat değişimi (Derinlikler merdiveni). Harita kuralı `floorLink` (varyantta; kural sürümü 15,
 * Game Master anahtarı): `at` merdiven altıgenleri (1 tabanlı [sütun, satır]), `to`/`toVariant` öbür kat, `arrive`
 * öbür kattaki iniş altıgenleri, `enemies` öbür katta ilk inişte gelen düşmanlar (canavar kimliği → sayı; DERINLIKLER-BAGLA:
 * isteğe bağlı `enemyAt` yerleşme çıkışı, `bayrak` yalnız o savaş bayrağıyla açılan bağ; bir haritada birden çok bağ).
 *
 * Merdivendeki parti üyesi `change_floor` ile bütün partiyi (ölü olmayan parti savaşçıları ve çağrıları) öbür kata
 * taşır: tek savaş durumu, tek inisiyatif sırası. Etkin kat `state.map`; bırakılan katın haritası `state.floors[id]`
 * içinde saklanır, oradaki savaşçılar `offFloor` olur (konumu `floorPos`; sırada atlanır, hedef alınmaz, kazanma
 * sayımına girmez). Geri dönülünce kat haritası ve oradakiler aynen geri gelir. Yeni katın düşmanları ve inisiyatifleri
 * olayın içinde (replay aynı). Kat değiştiren savaşçının bu turdaki hareketi biter.
 */
import { rollD20, rollTag, type Rng } from '../rules/dice';
import { distance, hexKey, neighbors, type Offset } from '../rules/hex';
import { disHexler, environmentFor, getMap, haritaOf } from '../map/maps';
import { getMonster } from '../data';
import { buildMapState, combatantFromMonster, multiHexDefault, multiHexWide } from './create';
import { bodyAt } from './body';
import { olcekli } from './floorState';
import { izgaraSurumu } from './v2HaritaSurum';
import { fail, finish, type CommandResult } from './common';
import { activeRules } from './maprules';
import { bodyFitProblem, moveCostFn, speedHexes } from './movement';
import type { BattleEvent, BattleState, Combatant } from './types';
import { lateMonster } from './monsterSetup';

export interface FloorLink { to: string; toVariant?: string; at: Offset[]; arrive: Offset[]; enemies?: Record<string, number>; bayrak?: string;
  /** DERINLIKLER-BAGLA: ilk inişte gelen düşmanların yerleşme çıkışı (yoksa eskisi gibi sağ kenarın ortası). */ enemyAt?: Offset[] }

const toOffset = (h: unknown): Offset | null => (Array.isArray(h) && typeof h[0] === 'number' && typeof h[1] === 'number' ? { col: h[0] - 1, row: h[1] - 1 } : null);

/**
 * DERINLIKLER-BAGLA: etkin katın bütün merdiven bağları (bir haritada birden çok `floorLink`; her biri ayrı `at`).
 * `bayrak`lı bağ yalnız savaşın bayrakları onu içeriyorsa vardır (ör. Mora ölünce açılan Lav kapısı `mora-oldu`).
 * Tek bağlı haritada eskisiyle aynı (kural sürümü değişmedi).
 */
export function floorLinksOf(state: BattleState): FloorLink[] {
  const list = (v: unknown) => (Array.isArray(v) ? v.map(toOffset).filter((x): x is Offset => !!x) : []);
  // Bu kat 5 ft, öbür kat v2 (3 ft) ise iniş altıgenleri öbür katın derlenmiş karşılığından (`dis`); v2 katta derleyici zaten çevirdi.
  const obur = (to: string, v: unknown) => list(state.map?.izgara !== 2 && Array.isArray(v) ? disHexler(to, v as Array<[number, number]>, izgaraSurumu(state.kuralSurumu ?? 1)) : v);
  return activeRules(state).filter((r) => r.id === 'floorLink' && typeof r.to === 'string'
    && (typeof r.bayrak !== 'string' || (state.flags ?? []).includes(r.bayrak)))
    .map((r) => ({ to: r.to as string, ...(typeof r.toVariant === 'string' ? { toVariant: r.toVariant } : {}), at: list(r.at), arrive: obur(r.to as string, r.arrive),
      ...(r.enemies && typeof r.enemies === 'object' ? { enemies: r.enemies as Record<string, number> } : {}),
      ...(typeof r.bayrak === 'string' ? { bayrak: r.bayrak } : {}),
      ...(Array.isArray(r.enemyAt) ? { enemyAt: obur(r.to as string, r.enemyAt) } : {}) }));
}

/** Etkin katın merdiven bağı: savaşçı verilirse onun durduğu bağ, yoksa ilk bağ (kural yoksa, kapalıysa ya da eski sürümde null). */
export function floorLinkOf(state: BattleState, actor?: Combatant): FloorLink | null {
  const links = floorLinksOf(state);
  if (actor?.pos) {
    const at = links.find((l) => l.at.some((h) => hexKey(h) === hexKey(actor.pos as Offset)));
    if (at) return at;
  }
  return links[0] ?? null;
}

export function changeFloorProblem(state: BattleState, actor: Combatant): string | null {
  const link = floorLinkOf(state, actor);
  if (!link) return 'Burada kat merdiveni yok.';
  if (actor.side !== 'party' || actor.summon) return 'Merdiveni yalnızca parti üyesi kullanır.';
  if (!actor.pos || !link.at.some((h) => hexKey(h) === hexKey(actor.pos as Offset))) return 'Merdiven altıgeninde değilsin.';
  return null;
}

/** Yeni katta, iniş altıgenlerinden başlayarak geçilebilir boş altıgenler (en yakından). */
function landing(s: BattleState, start: Offset[], count: number, mover: Combatant, taken: Set<string>): Offset[] {
  const size = { cols: s.map?.tiles[0]?.length ?? 0, rows: s.map?.tiles.length ?? 0 };
  const cost = moveCostFn(s, mover);
  const out: Offset[] = [];
  const seen = new Set<string>();
  const queue = [...start];
  const ok = (h: Offset) => !taken.has(hexKey(h)) && neighbors(h, size).some((n) => cost(n, h) !== null);
  while (queue.length && out.length < count) {
    const h = queue.shift() as Offset;
    if (seen.has(hexKey(h))) continue;
    seen.add(hexKey(h));
    if (ok(h)) { out.push(h); taken.add(hexKey(h)); }
    for (const n of neighbors(h, size)) if (!seen.has(hexKey(n)) && cost(h, n) !== null) queue.push(n);
  }
  return out;
}

/** Çok altıgenli katta (v2) iniş: herkes gövdesinin sığdığı en yakın yere, sırayla. */
function govdeliInis(s: BattleState, start: Offset[], kim: readonly Combatant[], mover: Combatant, uzaktan = false): Array<Offset | null> {
  let d = s;
  const yerler = landing(s, start, uzaktan ? 60 : 400, mover, new Set());
  if (uzaktan) yerler.reverse();
  return kim.map((c) => {
    const at = yerler.find((h) => !bodyFitProblem(d, { ...c, altitudeFt: 0 }, h) && bodyAt(d, c, h).every((x) => !Object.values(d.combatants).some((o) => o.id !== c.id && o.pos && bodyAt(d, o, o.pos).some((y) => hexKey(y) === hexKey(x))))) ?? null;
    d = { ...d, combatants: { ...d.combatants, [c.id]: { ...c, pos: at } } };
    return at;
  });
}

export function executeChangeFloor(state: BattleState, actor: Combatant, rng: Rng): CommandResult {
  const why = changeFloorProblem(state, actor);
  if (why) return fail(why);
  const link = floorLinkOf(state, actor) as FloorLink;
  const from = state.map?.id as string;
  const stored = state.floors?.[link.to];
  const m = getMap(link.to, { izgara: izgaraSurumu(state.kuralSurumu ?? 1), surum: state.kuralSurumu ?? 1, ...(link.toVariant ? { variantId: link.toVariant } : {}) });
  const variantId = link.toVariant ?? m.variants[0]?.id ?? '';
  const map = stored ?? buildMapState(m, variantId, state.map?.ruleToggles ?? {}, state.map?.ruleParams, undefined, state.kuralSurumu ?? 1, state.flags ?? []);
  const env = environmentFor(m, variantId);
  // Taşınanlar: ölü olmayan parti savaşçıları ve çağrıları (bu kattakiler).
  const here = Object.values(state.combatants).filter((c) => !c.offFloor);
  const movers = here.filter((c) => c.side === 'party' && c.life !== 'dead' && !c.civilian && !c.summon?.gone);
  const parked = here.filter((c) => !movers.includes(c) && c.pos);
  const restored = Object.values(state.combatants).filter((c) => c.offFloor === link.to);
  // Ölçek: 145+ savaşta bir kat 5 ft, öbürü 3 ft olabilir (v2 görseli olmayan Mezar Labirenti).
  const eskiFt = state.hexFeet ?? 5;
  const yeniFt = map.izgara === 2 ? haritaOf(map)?.hexFeet ?? 5 : eskiFt !== 5 && state.map?.izgara === 2 ? 5 : eskiFt;
  const cok = multiHexDefault(yeniFt);
  const olcek = yeniFt !== eskiFt ? { hexFeet: yeniFt, multiHex: cok, ...(cok && !multiHexWide(map, yeniFt) ? { multiHexMax: 'H' as const } : {}) } : undefined;
  const yeni = olcek ? olcekli(state, olcek) : state;
  const govdeli = !!yeni.multiHex && map.izgara === 2;
  // Yeni katın geçici durumu (iniş yeri ve yeni düşmanların yeri için).
  const probe: BattleState = { ...yeni, map, combatants: Object.fromEntries(restored.map((c) => [c.id, { ...c, offFloor: undefined, pos: c.floorPos ?? null }])) };
  const taken = new Set(restored.map((c) => c.floorPos).filter((p): p is Offset => !!p).map(hexKey));
  const spots = govdeli ? govdeliInis(probe, link.arrive, movers, actor) : landing(probe, link.arrive, movers.length, actor, taken);
  const moved = movers.map((c, i) => ({ id: c.id, pos: spots[i] ?? null }));
  // İlk inişte gelen düşmanlar: iniş yerinden en uzak boş altıgenlere, inisiyatifleri burada atılır.
  const added: Combatant[] = [];
  if (!stored && link.enemies) {
    const pool = landing(probe, link.enemyAt?.length ? link.enemyAt : [{ col: (map.tiles[0]?.length ?? 1) - 2, row: Math.floor(map.tiles.length / 2) }], Object.values(link.enemies).reduce((a, b) => a + b, 0) * 3, actor, taken)
      .sort((a, b) => Math.min(...link.arrive.map((x) => distance(x, b))) - Math.min(...link.arrive.map((x) => distance(x, a))));
    let n = 0;
    for (const [id, count] of Object.entries(link.enemies)) {
      const mon = getMonster(id);
      for (let k = 0; k < count; k++) {
        n += 1;
        const c = combatantFromMonster(mon, { id: `kat-${link.to}-${n}`, name: `${mon.name} ${n}`, kuralSurumu: state.kuralSurumu ?? 1 });
        const roll = rollD20('normal', rollTag(rng, { kind: 'initiative', by: c.id }));
        added.push({ ...c, side: 'enemies', initiative: roll.kept + c.modifiers.dex, pos: pool[n - 1] ?? null });
      }
    }
    if (govdeli) {
      const dolu: BattleState = { ...probe, combatants: { ...probe.combatants, ...Object.fromEntries(movers.map((c, i) => [c.id, { ...c, pos: spots[i] ?? null }])) } };
      const son = link.enemyAt?.length ? link.enemyAt : [{ col: (map.tiles[0]?.length ?? 1) - 2, row: Math.floor(map.tiles.length / 2) }];
      govdeliInis(dolu, son, added, actor, true).forEach((at, i) => { added[i] = { ...(added[i] as Combatant), pos: at }; });
    }
  }
  // Görev D2 (88+): gelen düşmanlar savaş başındaki gibi canavar özellikleri ve yetenekleriyle (yeni katın haritasında);
  // auraları kat değişiminden sonra `zone_created`.
  const lateZones: BattleEvent[] = [];
  for (let i = 0; i < added.length; i++) {
    const c = added[i] as Combatant;
    const r = lateMonster({ ...yeni, map, combatants: { ...state.combatants, [c.id]: c } }, c);
    added[i] = r.combatant;
    lateZones.push(...r.zones.map((zone) => ({ type: 'zone_created', zone }) as BattleEvent));
  }
  return finish(state, [{
    type: 'floor_changed', actorId: actor.id, from, to: link.to, map, environmentId: env, prev: state.map as NonNullable<BattleState['map']>,
    moved, parked: parked.map((c) => ({ id: c.id, pos: c.pos as Offset })), restored: restored.map((c) => c.id), added,
    hexesUsed: speedHexes(actor, yeni), ...(olcek ? { olcek } : {}),
  }, ...lateZones]);
}
