/**
 * Görev HAVA-H3 (kural sürümü 125): havanın yeni tur başı olayları (`commands.ts` tur geçişi bloğu, suda alev sönmesinin ardından).
 * Yeni olay türü yok: `zone_moved`/`zone_ended` (alev sönmesi), `map_effect` (save + hasar), `effect_added` (süreli durum),
 * `map_note`. Zarlar savaşın Rng'sinden (`rollTag`); replay aynı. Parti ve düşman aynı kuralla; bağışıklık mevcut veriden (zehir
 * hasarı bağışıklığı `damageProfile`, Poisoned/Frightened durum bağışıklığı `effectImmune`).
 * - Yağmur/Fırtına: alev yüzeyleri (fire, burningWeb; Grease yangını dahil, çadır yangını hariç) söner: yağmurda altıgenlerin
 *   yarısı (yukarı yuvarlanır, üstten alta), fırtınada hepsi. ZEMIN-SRD-2 (226+; SRD Heavy Precipitation): yağmurda da hepsi, mangal ve
 *   kazan ateşi de. Meşale, mangal, kamp ateşi nesneleri, büyülü alev (Wall of Fire…)
 *   ve lav yüzey değildir, sönmez.
 * - Fırtına: şimşek (d6 ≥ eşik): bütün yaratıklar WIS save, başarısızsa 1 tur Frightened; hasar yok.
 * - Zehir: bütün yaratıklar CON save, 1d4 poison, başarıda yarı. Spor: CON save, başarısızsa 1 tur Poisoned.
 * HAVA-H3-EK: tavan altındaki yaratıklar ve alev altıgenleri muaf (`havaKapali`).
 * Saf.
 */
import { applyEvents } from './reduce';
import { damageProfile } from './common';
import { saveEffect } from './maprules';
import { effectImmune } from './srdD3';
import { HAVA_MEKANIK, havaKapali, havaMekanik } from './hava';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import { zemin226On } from './zemin226Surum';
import type { BattleEvent, BattleState, Combatant, SpellZone } from './types';

/** Şimşek notunun metni (arayüz parlamayı bu nottan ve `havaSimsek` etkilerinden türetir). */
export const SIMSEK_NOTU = 'Şimşek çaktı!';
export const SIMSEK_KURALI = 'havaSimsek';
const FIRE = new Set(['fire', 'burningWeb']);

/** Havaya açık yaratıklar (HAVA-H3-EK: tavan altındakiler muaf). */
const creatures = (s: BattleState): Combatant[] =>
  Object.values(s.combatants).filter((c) => !!c.pos && c.hp > 0 && !c.summon?.gone && !c.offFloor && !havaKapali(s, c.pos));
const poisonImmune = (c: Combatant): boolean => damageProfile(c).immunities.includes('poison');

/** Söndürülecek alev yüzeyi mi (çadır yangını, yürüyen alan hariç). */
export function flame(s: BattleState, z: SpellZone): boolean {
  if (!z.surface || !FIRE.has(z.surface) || z.anchorId) return false;
  return !(s.map?.objects ?? []).some((o) => o.kind === 'tent' && z.id.endsWith(`:${o.id}`));
}

/** Açıktaki yanan mangal ve kazanların sönmesi (tavan altındaki sönmez). */
export function atesSondur(s: BattleState, label: string): BattleEvent[] {
  return (s.map?.objects ?? []).filter((o) => (o.kind === 'brazier' || o.kind === 'cauldron') && o.state !== 'out' && o.hp > 0 && !havaKapali(s, o.at))
    .map((o) => ({ type: 'object_changed', objectId: o.id, state: 'out', label }));
}

export function weatherRoundEvents(state: BattleState, rng: Rng): BattleEvent[] {
  const m = havaMekanik(state);
  if (!m || !state.map) return [];
  const out: BattleEvent[] = [];
  let s = state;
  const push = (evs: BattleEvent[]) => { if (evs.length) { out.push(...evs); s = applyEvents(s, evs); } };

  if (m.yagmur && m.sonme) {
    const evs: BattleEvent[] = [];
    const v226 = zemin226On(s), hepsi = v226 || m.sonme === 'hepsi';
    for (const z of s.map?.zones ?? []) {
      if (!flame(s, z)) continue;
      // HAVA-H3-EK: tavan altındaki alev altıgenleri sönmez; yağmur yalnız açıktaki altıgenlere.
      const under = z.hexes.filter((h) => havaKapali(s, h));
      const open = under.length ? z.hexes.filter((h) => !havaKapali(s, h)) : z.hexes;
      if (!open.length) continue;
      const wet = hepsi ? [] : [...open].sort((a, b) => a.row - b.row || a.col - b.col).slice(Math.ceil(open.length / 2));
      const keep = under.length ? z.hexes.filter((h) => under.includes(h) || wet.includes(h)) : wet;
      evs.push(keep.length ? { type: 'zone_moved', zoneId: z.id, hexes: keep } : { type: 'zone_ended', zoneId: z.id, name: z.name, reason: 'expired' });
    }
    if (v226) evs.push(...atesSondur(s, 'Yağmur ateşi söndürdü'));
    if (evs.length) push([{ type: 'map_note', text: hepsi ? 'Sağanak alevleri söndürdü.' : 'Yağmur alevleri söndürüyor.' }, ...evs]);
  }
  if (m.simsek) {
    const k = HAVA_MEKANIK.simsek;
    const r = rollDice(k.zar, rollTag(rng, {}));
    if (r.total >= k.esik) {
      const evs: BattleEvent[] = [{ type: 'map_note', text: SIMSEK_NOTU }];
      for (const c of creatures(s)) {
        if (effectImmune(s, c, k.durum)) continue;
        const ev = saveEffect(c, SIMSEK_KURALI, 'şimşeğin çakışı', 'wis', k.dc, rng);
        evs.push(ev);
        if (ev.type === 'map_effect' && !ev.roll?.success) {
          evs.push({ type: 'effect_added', targetId: c.id, effect: { id: 'hava-simsek', name: 'Şimşek', sourceId: 'harita', until: s.round + 1, grants: [k.durum] } });
        }
      }
      push(evs);
    }
  }
  if (m.zehir) {
    const k = HAVA_MEKANIK.zehir;
    push(creatures(s).filter((c) => !poisonImmune(c)).map((c) => saveEffect(c, 'havaZehir', 'zehirli hava', 'con', k.dc, rng,
      { hit: { dice: k.hasar, type: k.tur, halfOnSave: true } })));
  }
  if (m.spor) {
    const k = HAVA_MEKANIK.spor;
    const evs: BattleEvent[] = [];
    for (const c of creatures(s)) {
      if (poisonImmune(c) || effectImmune(s, c, k.durum)) continue;
      const ev = saveEffect(c, 'havaSpor', 'mantar sporları', 'con', k.dc, rng);
      evs.push(ev);
      if (ev.type === 'map_effect' && !ev.roll?.success) {
        evs.push({ type: 'effect_added', targetId: c.id, effect: { id: 'hava-spor', name: 'Mantar sporu', sourceId: 'harita', until: s.round + 1, grants: [k.durum] } });
      }
    }
    push(evs);
  }
  return out;
}
