/**
 * Kuyruk 24c: gres yanıcılığı ve yanıcı hane hedeflemesi (harita bağımsız Game Master mekaniği `greaseFlammable`,
 * kural sürümü 5; `ruleControl.ts` `globalRule`). Mevcut parçalar: alev yüzeyi (`surfaceEvent('fire')`, hasarı
 * `zones.ts` `triggerEvents`: turda bir kez), yüzey tepkimeleri (`elementReactionEvents`: yağ, ağ, buz, su→buhar,
 * zehir bulutu), nesne hasarı (`damageObjectEvents`; çadır `forest.ts`'te tutuşur). Yeni hasar kuralı ve yeni olay yok.
 * - Gres alanına (Grease büyüsü) ateş değerse (alan, isabet eden saldırının hedefi, ateş hasarı alan yaratığın altıgeni ya da
 *   hane hedefli ateş büyüsü) bütün gres alanı alev yüzeyine döner; alev `burnRounds` tur sürer, sonra zemin normal.
 *   Tutuşma anında alevdeki yaratıklar alevin hasarını bir kez alır (aynı turda ikinci kez almaz).
 * - Yanan gres buhar üretmez: buhar yalnızca ateşin değdiği su altıgeninde (mevcut kural).
 * Saf; zarlar rng'den.
 */
import { touches } from './body';
import { hexKey, type Offset } from '../rules/hex';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import type { Spell } from '../data';
import { fail, finish, type CommandResult } from './common';
import { lineOfFire, sightBlockedBetween } from './cover';
import { resolveAttack } from '../rules/attack';
import { attackSources } from '../rules/conditions';
import { combineModes, type ModeSource } from '../rules/modes';
import { damageObjectEvents } from './objects';
import { elementReactionEvents } from './surfaces';
import { spendSlot } from './slots';
import { hexLabel } from './movement';
import { globalRule } from './ruleControl';
import { applyEvents } from './reduce';
import { surfaceEvent } from './surfaces';
import { triggerEvents, zoneHexes } from './zones';
import { OBJECTS } from './objectData';
import { burcIsabet } from './burc';
import { groundBound } from './flight';
import { freeHexVersionOn } from './freeHexSurum';
import type { BattleEvent, BattleState, Combatant, Command, SpellZone } from './types';
import { hexToFt } from '../rules/hexScale';
import { uzak166 } from './mesafe166';
import { ayak169 } from './govde169';

type CastCommand = Extract<Command, { type: 'cast_spell' }>;

export const GREASE_SPELL = 'grease';

/** Mekanik bu savaşta açık mı (kural sürümü 5 + Game Master anahtarı). */
export const greaseRule = (state: BattleState) => globalRule(state, 'greaseFlammable');

const greaseZones = (s: BattleState): SpellZone[] => (s.map?.zones ?? []).filter((z) => !z.surface && z.spellId === GREASE_SPELL);

/** Altıgende tutuşacak bir şey var mı: gres, yağ, ağ, yanıcı nesne (çadır, fıçı, masa). Mekanik kapalıysa false. */
export function flammableAt(state: BattleState, h: Offset): boolean {
  if (!state.map || !greaseRule(state)) return false;
  const k = hexKey(h);
  const zoned = (state.map.zones ?? []).some((z) => (z.surface === 'oil' || (!z.surface && (z.spellId === GREASE_SPELL || z.spellId === 'web')))
    && zoneHexes(state, z).some((x) => hexKey(x) === k));
  if (zoned) return true;
  return (state.map.objects ?? []).some((o) => !o.carriedBy && hexKey(o.at) === k && OBJECTS[o.kind]?.flammable === true && o.state !== 'burning');
}

/** Ateşin değdiği altıgenlere dokunan gres alanları alev olur; alevdeki yaratıklar bir kez yanar. */
export function greaseIgniteEvents(state: BattleState, hexes: Offset[], actorId: string, rng: Rng): BattleEvent[] {
  const rule = greaseRule(state);
  if (!rule || !hexes.length) return [];
  const touched = new Set(hexes.map(hexKey));
  const rounds = Math.max(1, typeof rule.burnRounds === 'number' ? rule.burnRounds : 3);
  const out: BattleEvent[] = [];
  let s = state;
  for (const z of greaseZones(state)) {
    const area = zoneHexes(s, z);
    if (!area.some((h) => touched.has(hexKey(h)))) continue;
    const side = s.combatants[actorId]?.side ?? 'enemies';
    const lit = surfaceEvent(s, 'fire', area, actorId, side);
    const fire = lit.type === 'zone_created' ? { ...lit, zone: { ...lit.zone, until: s.round + rounds - 1 } } : lit;
    const evs: BattleEvent[] = [
      { type: 'surface_reacted', reaction: 'ignite', hexes: area, sourceId: actorId, label: `${z.name} tutuştu` },
      { type: 'zone_ended', zoneId: z.id, name: z.name, reason: 'reacted' }, fire];
    out.push(...evs); s = applyEvents(s, evs);
    if (fire.type !== 'zone_created') continue;
    const keys = new Set(area.map(hexKey));
    for (const c of Object.values(s.combatants)) {
      if (!c.pos || c.hp <= 0 || !groundBound(c) || !touches(s, c, keys)) continue;
      const zone = s.map?.zones?.find((x) => x.id === fire.zone.id);
      if (!zone) break;
      const hurt = triggerEvents(s, zone, c.id, rng);
      out.push(...hurt); s = applyEvents(s, hurt);
    }
  }
  return out;
}

/** Komutun ateşinin değdiği altıgenler: alan, alanlı saldırı, isabet eden ateş saldırısının hedefi, ateş hasarı alan yaratık. */
function fireHexesOf(next: BattleState, events: BattleEvent[]): Offset[] {
  const out: Offset[] = [];
  const at = (id: string) => ayak169(next, next.combatants[id]);
  for (const e of events) {
    if (e.type === 'spell_cast' && e.area?.damageType === 'fire') out.push(...e.area.hexes);
    else if (e.type === 'area_used' && e.damageType === 'fire') out.push(...e.hexes);
    else if (e.type === 'attack_resolved' && e.hit && e.damageType === 'fire') out.push(...at(e.targetId));
    else if (e.type === 'save_resolved' && e.damageType === 'fire' && e.appliedDamage > 0) out.push(...at(e.targetId));
    else if (e.type === 'map_effect' && e.damage?.type === 'fire' && e.damage.applied > 0) out.push(...at(e.targetId));
  }
  return out;
}

/** Komut sonu (`execute`): ateşin değdiği gres tutuşur. Mekanik kapalıysa ya da gres yoksa boş. */
export function greaseAfterEvents(next: BattleState, events: BattleEvent[], rng: Rng): BattleEvent[] {
  if (!greaseZones(next).length || !greaseRule(next)) return [];
  const hexes = fireHexesOf(next, events);
  if (!hexes.length) return [];
  const actor = events.find((e) => 'actorId' in e && typeof (e as { actorId?: unknown }).actorId === 'string') as { actorId?: string } | undefined;
  return greaseIgniteEvents(next, hexes, actor?.actorId ?? 'harita', rng);
}

/** Ateşli tek hedefli büyü (saldırı, otomatik isabet ya da save; alansız) hane hedefleyebilir mi. */
export const fireHexSpell = (spell: Spell): boolean =>
  !spell.area && spell.mechanics.damageType === 'fire' && ['attack', 'auto', 'save'].includes(spell.mechanics.kind);

/** FH1 (sürüm 81): her tek hedefli saldırı/otomatik isabet/save büyüsü (alansız; buff, iyileştirme, çağırma, alan değil) hedefsiz altıgene atılabilir. */
export const freeHexSpell = (spell: Spell): boolean =>
  !spell.area && !spell.mechanics.zone && ['attack', 'auto', 'save'].includes(spell.mechanics.kind);

/**
 * Yanıcı haneye ateşli büyü (`cast_spell` + `targetHex`, `targetId` yok): menzil ve görüş yaratık hedefiyle aynı, isabet
 * zarı yok, hane tutuşur (gres, yağ, ağ, yanıcı nesne: nesneye büyünün hasar zarı). Slot ve eylem normal harcanır.
 * Yapay zekâ bu yolu kullanmaz.
 */
/** Kuyruk 30 D3: alan/atma etkileri her altıgene (Game Master anahtarı `freeHexTarget`, kural sürümü 10). */
export const freeHexRule = (state: BattleState) => globalRule(state, 'freeHexTarget');

/** FH1: bu savaşta her büyü hedefsiz altıgene atılabilir (sürüm 81+ ve anahtar açık). */
export const freeHexAnyOn = (state: BattleState): boolean => freeHexVersionOn(state) && !!freeHexRule(state);

/** Bu büyü bu savaşta hedefsiz altıgene atılabilir mi (sürüm 81+: her saldırı/save; öncesi: yalnız ateşli). */
export const hexCastable = (state: BattleState, spell: Spell): boolean => (freeHexAnyOn(state) ? freeHexSpell(spell) : fireHexSpell(spell));

/** Ateşli tek hedefli büyü bu altıgene atılabilir mi; değilse neden (menzil, görüş, tutuşacak bir şey). */
export function fireHexProblem(state: BattleState, actor: Combatant, spell: Spell, at: Offset): string | null {
  const free = !!freeHexRule(state);
  if (!greaseRule(state) && !free) return 'Yanıcı hane hedeflemesi kapalı (Game Master).';
  if (!free && !flammableAt(state, at)) return 'Bu altıgende tutuşacak bir şey yok.';
  if (!actor.pos) return 'Konum yok.';
  if (hexToFt(uzak166(state, actor, at), state) > Math.max(5, spell.rangeFt)) return `Altıgen menzil dışında (${hexToFt(uzak166(state, actor, at), state)} ft).`;
  const wall = sightBlockedBetween(state, actor.pos, at, { from: actor });
  if (wall) return `Altıgen görünmüyor: araya ${wall} giriyor.`;
  return null;
}

export function executeFireHex(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell, rng: Rng, expr?: string): CommandResult {
  const at = cmd.targetHex as Offset;
  const why = fireHexProblem(state, actor, spell, at);
  if (why) return fail(why);
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  // FH1 (sürüm 81): her saldırı/save büyüsü; büyünün hasar türü altıgenin elementidir. Öncesi: yalnız ateş.
  const any = freeHexAnyOn(state);
  const element = any ? (spell.mechanics.damageType ?? null) : 'fire';
  const objAt = (st: BattleState) => (st.map?.objects ?? []).find((o) => !o.carriedBy && hexKey(o.at) === hexKey(at) && (any ? o.hp > 0 : OBJECTS[o.kind]?.flammable));
  // Kuyruk 30 D3: tutuşacak bir şey yoksa ateş boş zemine düşer ve hemen söner (yalnızca suyla tepkime: buhar).
  const burns = element === 'fire' && flammableAt(state, at);
  const dmgDice = any ? (expr || spell.mechanics.damage || null) : (spell.mechanics.damage ?? '1d10');
  const note = any
    ? `${hexLabel(at)} altıgenine ${objAt(state) ? 'isabet etti' : 'düştü'}`
    : burns ? `${hexLabel(at)} altıgeni tutuştu` : `${hexLabel(at)} altıgenine düştü ve söndü`;
  const events: BattleEvent[] = [...slot.events,
    { type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: slot.slotLevel, note }];
  let s = applyEvents(state, events);
  const push = (evs: BattleEvent[]) => { events.push(...evs); s = applyEvents(s, evs); };
  // Hasar zarı: sürüm 81+ bir kez ve her zaman (nesne hasarı, suda yıldırım); öncesi yalnızca yanıcı nesne varken (eski zar sırası aynen).
  const rollDmg = () => (dmgDice ? rollDice(dmgDice, rollTag(rng, { kind: 'damage', by: actor.id })).total : null);
  const dmg = any ? rollDmg() : null;
  if (element === 'fire') push(greaseIgniteEvents(s, [at], actor.id, rng));
  if (element) push(elementReactionEvents(s, element as 'fire' | 'cold' | 'lightning', [at], actor.id, spell.name, rng, any ? dmg : null, actor.spellSaveDc ?? 10, any));
  const obj = objAt(s);
  if (obj && any && spell.mechanics.kind === 'attack' && dmgDice) {
    // FH1 düzeltmesi: saldırı büyüsü nesnenin AC'sine karşı isabet zarı atar (avantaj/dezavantaj, siper, kritik normal); isabette hasar zarı.
    const def = OBJECTS[obj.kind];
    const dummy = { ...actor, id: obj.id, pos: at, conditions: [], size: 'M' } as Combatant;
    const lof = lineOfFire(s, actor, dummy);
    const cover = lof.blocked ? 0 : lof.cover;
    const lit = obj.outlined !== undefined && obj.outlined >= s.round;
    const sources: ModeSource[] = [
      ...attackSources({ attackerConditions: actor.conditions, targetConditions: [], attackerHeight: 0, targetHeight: 0, ranged: spell.rangeFt > 5, spell: true }),
      ...(lit ? [{ effect: 'advantage' as const, reason: 'Faerie Fire' }] : []),
    ];
    const r = resolveAttack({ attackBonus: (actor.spellAttack ?? 0) + burcIsabet(actor, spell.rangeFt > 5), targetAc: def.ac + cover, mode: combineModes(sources), damage: dmgDice, autoCritical: false }, rollTag(rng, { by: actor.id }));
    const roll = { d20: r.d20.kept, total: r.total, ac: def.ac + cover, hit: r.hit };
    push(damageObjectEvents(s, obj, r.hit ? r.damage?.total ?? 0 : 0, element ?? 'force', actor.id, `${actor.name}: ${spell.name}`, rng, 0, roll));
  } else if (obj) {
    // Save ve otomatik isabet büyüsü: nesne save atmaz, hasar doğrudan; (sürüm 80: yalnız yanıcı nesne, eski zar sırası).
    const d = any ? dmg : rollDmg();
    if (d !== null) push(damageObjectEvents(s, obj, d, element ?? 'force', actor.id, `${actor.name}: ${spell.name}`, rng));
  }
  // Hiçbir şey olmadıysa (yaratık/nesne/tepkime yok) günlükte açıkça "boşa gitti".
  if (any && !obj && events.length === slot.events.length + 1) {
    const i = slot.events.length;
    events[i] = { ...(events[i] as Extract<BattleEvent, { type: 'spell_cast' }>), note: `${hexLabel(at)} altıgenine düştü: boşa gitti (hedef yok)` };
  }
  return finish(state, events);
}
