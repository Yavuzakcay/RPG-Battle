/**
 * Control Water girdabı (kullanıcı kararı 2026-11-19; kural sürümü 84, Game Master anahtarı `controlWaterWhirlpool`).
 * SRD 5.2.1 Whirlpool'un savaş biçimi (⚠ ev kuralı, `data/girdap.json` `_not`):
 * - Büyü hedef yaratığın altıgeninde girdap alanı açar; haritada su gerekmez. Yarıçap ve hasar slotla büyür
 *   (taban `data/girdap.json`, slot başı `k84.upcast`: +1d8, +5 ft; yarıçap üst sınırı 25 ft). Konsantrasyon, 10 dakika.
 * - Alana ilk girişte (turda bir) ve alandayken tur başında STR save: başarısızlıkta hasar ve yakalanma (hız 0; kurtulma
 *   eylemle Athletics, büyü DC'si, `escape`), başarıda yarı hasar. Alanın dışında, bandın içindeki yaratık tur başında merkeze
 *   10 ft çekilir (`forcedMove` çekme kipi; girişte tetik). Uçan (25 ft'e kadar) ve yüzen/batık yaratık da etkilenir.
 * - Taşkın, hendek ve akış yönlendirme savaş dışı (`k84.gmNote`).
 * Kapalıyken ve 83 ve altında Control Water eski yolundan (`spellsK19` su girdabı, `terraform.ts`). Saf.
 */
import cfg from '../../data/girdap.json';
import { hexesWithin, hexToFt, type HexScaleSrc } from '../rules/hexScale';
import { distance, withinRange, type Offset } from '../rules/hex';
import { formatDice, parseDice, type Rng } from '../rules/dice';
import { fail, finish, type CommandResult } from './common';
import { sightBlockedBetween } from './cover';
import { forcedMove } from './motion';
import { concentrationEvent, spendSlot } from './slots';
import { registerCommandEnd } from './turnHooks';
import { girdapOn, SECENEK_ADI } from './girdapSurum';
import { trAciklama } from '../data';
import { altitudeInZone } from './altitude';
import { bodyAt } from './body';
import { mesafe165On, type Mesafe165State } from './mesafe165';
import { occupantAt } from './movement';
import { affects, bodyInZone, newZoneId, whirlEffectId, zoneSpecOf } from './zones';
import { registerZoneStartPull } from './zoneHooks';
import type { Spell, SpellMechanics, ZoneSpec } from '../data/types';
import type { BattleEvent, BattleState, Combatant, Command, SpellZone } from './types';
import { uzak166 } from './mesafe166';

type CastCommand = Extract<Command, { type: 'cast_spell' }>;

/** Büyünün girdap bloğu (yoksa undefined): yalnız `k84.whirlpool` taşıyan büyü (Control Water). */
export const whirlpoolBlock = (spell: Pick<Spell, 'mechanics'>): Partial<SpellMechanics> | undefined =>
  spell.mechanics.k84?.whirlpool ? spell.mechanics.k84 : undefined;

/** Bu savaşta büyü girdap olarak mı yapılır (sürüm 84+, anahtar açık, büyüde girdap bloğu). */
export const whirlpoolCast = (state: Pick<BattleState, 'kuralSurumu' | 'map'>, spell: Pick<Spell, 'mechanics'>): boolean =>
  !!whirlpoolBlock(spell) && girdapOn(state);

/**
 * Slot seviyesinde girdabın yarıçapı (altıgen) ve hasar zarı. Görev V2-HARITA B2: taban/üst sınır ft (`data/girdap.json`), altıgene
 * ⌊ft / hexFeet⌋ (`s`: savaş durumu; yoksa 5 ft ızgara). 165+ ince ızgarada ft toplanıp bir kez yuvarlanır (slot 7: 25 ft → 8 altıgen,
 * 24 ft); 164 ve altında taban ve artış ayrı ayrı yuvarlanırdı (slot başına 2 ft kayıp).
 */
export function whirlpoolSize(spell: Pick<Spell, 'mechanics' | 'level'>, slotLevel: number, s: HexScaleSrc & Mesafe165State): { radius: number; dice: string } {
  const b = whirlpoolBlock(spell);
  const up = Math.max(0, slotLevel - Math.max(spell.level, cfg.tabanSlot));
  const perFt = b?.upcast?.radiusFt ?? 0;
  const grown = mesafe165On(s) ? hexesWithin(cfg.tabanYaricapFt + up * perFt, s) : hexesWithin(cfg.tabanYaricapFt, s) + up * hexesWithin(perFt, s);
  const radius = Math.min(hexesWithin(cfg.azamiYaricapFt, s), grown);
  const base = parseDice(b?.damage ?? '2d8');
  const per = b?.upcast?.dice ? parseDice(b.upcast.dice).count : 0;
  return { radius, dice: formatDice(base.count + up * per, base.sides, base.bonus) };
}

/** Alanın kuralı (alan kaydında `spec`; tetikler, save, çekme bandı: altıgen, verideki ft'den). */
export function whirlpoolSpec(spell: Pick<Spell, 'mechanics'>, s: HexScaleSrc): ZoneSpec {
  const b = whirlpoolBlock(spell);
  return {
    on: ['enter', 'start'], once: true, save: b?.save ?? 'str', damageType: b?.damageType ?? 'bludgeoning', half: true,
    heightFt: cfg.yukseklikFt, whirl: { band: hexesWithin(cfg.cekme.bantFt, s), pullFt: cfg.cekme.ft }, color: cfg.renk, icon: cfg.simge,
  };
}

/** Yapım: hedef yaratığın (ya da altıgendeki yaratığın) yerinde girdap alanı. */
export function executeWhirlpool(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell): CommandResult {
  if (!state.map || !actor.pos) return fail(`${spell.name} yalnızca haritalı savaşta.`);
  // Arayüz altıgen seçer (`targetHex`): altıgendeki yaratık hedeftir (2026-11-19 düzeltmesi; önce yalnız `targetId`).
  const target = cmd.targetId ? state.combatants[cmd.targetId] : cmd.targetHex ? occupantAt(state, cmd.targetHex) ?? undefined : undefined;
  if (!target?.pos || target.hp <= 0 || target.offFloor) return fail('Girdap bir yaratığın altıgenine açılır: hedef seç.');
  const at = target.pos;
  if (hexToFt(uzak166(state, actor, at), state) > spell.rangeFt) return fail(`Menzil dışında (en çok ${spell.rangeFt} ft).`);
  const wall = target.id === actor.id ? null : sightBlockedBetween(state, actor.pos, at, { from: actor, to: target });
  if (wall) return fail(`Hedefe açık yol yok (${wall}).`);
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const level = slot.slotLevel ?? spell.level;
  const { radius, dice } = whirlpoolSize(spell, level, state);
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const events: BattleEvent[] = [...slot.events, ...concentrationEvent(state, actor, spell, level, {})];
  events.push({ type: 'spell_cast', actorId: actor.id, targetId: target.id, label: spell.name, slotLevel: slot.slotLevel,
    note: `girdap: yarıçap ${hexToFt(radius, state)} ft, ${dice} ${whirlpoolBlock(spell)?.damageType ?? 'bludgeoning'}` });
  const zone: SpellZone = {
    id: newZoneId(state, spell.id, actor.id), spellId: spell.id, name: `${spell.name} (girdap)`, casterId: actor.id, side: actor.side,
    dc: actor.spellSaveDc ?? 10, slotLevel: level, hexes: withinRange(at, radius, size), center: at, radius, damage: dice,
    spec: whirlpoolSpec(spell, state), ...(spell.concentration ? { concentration: spell.name } : {}), until: state.round + cfg.sureTur - 1,
  };
  events.push({ type: 'zone_created', zone });
  return finish(state, events);
}

/**
 * Girdap dışı seçenek (Flood, Part Water, Redirect Flow; kullanıcı kararı 2026-11-19): büyü yapılır (slot ve konsantrasyon
 * büyünün kuralıyla) ama savaşta etki yok; günlükte ve kartta seçeneğin SRD 5.2.1 karşılığı Game Master notu
 * (`map_note.secenekNotu`; Türkçe `data/aciklamalar-tr.json` `buyuSecenek`, İngilizce `strings.en.ts` `log.gmOptionText`).
 * Hedef yok; altıgen seçildiyse menzil denetlenir.
 */
export function executeWaterOption(state: BattleState, actor: Combatant, cmd: CastCommand, spell: Spell): CommandResult {
  const choice = cmd.choice ?? '';
  if (!SECENEK_ADI[choice] || choice === 'whirlpool') return fail(`Bilinmeyen seçenek: ${choice}.`);
  if (cmd.targetHex && actor.pos && hexToFt(uzak166(state, actor, cmd.targetHex), state) > spell.rangeFt) return fail(`Menzil dışında (en çok ${spell.rangeFt} ft).`);
  const slot = spendSlot(actor, spell.level, cmd.slotLevel, spell.name, cmd.free);
  if (!slot.ok) return slot;
  const level = slot.slotLevel ?? spell.level;
  const ad = SECENEK_ADI[choice];
  const note = trAciklama('buyuSecenek', `${spell.id}/${choice}`) ?? '';
  return finish(state, [...slot.events, ...concentrationEvent(state, actor, spell, level, {}),
    { type: 'spell_cast', actorId: actor.id, targetId: null, label: spell.name, slotLevel: slot.slotLevel, note: `${spell.name} (${ad}): savaş dışı` },
    { type: 'map_note', text: `Game Master notu — ${spell.name} (${ad}): ${note}`, secenekNotu: { spell: spell.id, choice } }]);
}

/** Yaratığın gövdesinin girdap merkezine en yakın uzaklığı (altıgen). */
const gapToCenter = (state: BattleState, c: Combatant, center: Offset): number =>
  c.pos ? Math.min(...bodyAt(state, c, c.pos).map((h) => distance(h, center))) : Infinity;

/** Tur başı: alanın dışında, bandın içindeki (yarıçap + band) yaratık merkeze çekilir; ilk uygun girdap. */
export function whirlpoolPullEvents(state: BattleState, c: Combatant, rng: Rng): BattleEvent[] {
  if (!c.pos) return [];
  for (const z of state.map?.zones ?? []) {
    const spec = zoneSpecOf(z);
    if (!spec?.whirl || !z.center || z.radius === undefined || !affects(state, z, spec, c)) continue;
    if (bodyInZone(state, z, c, c.pos) || !altitudeInZone(state, z, spec, c)) continue;
    if (gapToCenter(state, c, z.center) > z.radius + spec.whirl.band) continue;
    return forcedMove(state, c.id, 'pull', spec.whirl.pullFt, z.casterId, rng, { origin: z.center, noCollision: true });
  }
  return [];
}
registerZoneStartPull(whirlpoolPullEvents);

/** Komut sonu: alanı biten ya da alandan çıkan (itilen, ışınlanan) yaratığın yakalanması biter. */
export function whirlpoolCleanupEvents(state: BattleState): BattleEvent[] {
  const out: BattleEvent[] = [];
  for (const c of Object.values(state.combatants)) {
    for (const e of c.effects ?? []) {
      if (!e.id.startsWith('girdap:')) continue;
      const z = (state.map?.zones ?? []).find((x) => whirlEffectId(x) === e.id);
      if (!z || !c.pos || c.hp <= 0 || !bodyInZone(state, z, c, c.pos)) out.push({ type: 'effect_ended', targetId: c.id, effectId: e.id, name: e.name, reason: 'expired' });
    }
  }
  return out;
}
registerCommandEnd((_before, next) => whirlpoolCleanupEvents(next));
