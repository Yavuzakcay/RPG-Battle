/**
 * Görev ZEMIN-SRD (kural sürümü 225+; SRD 5.2.1 "Strong Wind"): şiddetli rüzgârın tur olayları. Şiddetli rüzgâr = `siddetliRuzgar`
 * (`maprules.ts`: rüzgâr şiddeti 2 ya da Fırtına). Menzilli silah dezavantajı `range.ts`'te, sisin dağılması `wilds.ts` `weatherOf`'ta.
 * - Yeni tur: açıktaki alev yüzeyleri (çadır yangını hariç), mangal ve kazan ateşi söner; bulut alanları (sis, gaz, buhar) dağılır.
 * - Tur sonu: hâlâ havada olan uçan düşer; süzülebilmek (hover) istisna değildir. Levitate'li, tırmanan, tavan altındaki ve yurdu gök olan
 *   (Celestial) etkilenmez; binicinin yerine bineği sayılır, düşen binekten binicisi de düşer.
 */
import type { Offset } from '../rules/hex';
import { altitudeOf, altitudeOn } from './altitude';
import { yurtOf } from './biyom';
import { fall } from './fall';
import { flySpeed } from './flight';
import { havaKapali } from './hava';
import { flame } from './havaTur';
import { oturduguBinek } from './lavCore';
import { siddetliRuzgar } from './maprules';
import { applyEvents } from './reduce';
import { fallOffSpot, seatedRider } from './riderCore';
import { landingFt, standingOn } from './stand';
import { isCloudZone } from './surfaceMix';
import type { BattleEvent, BattleState, Combatant, SpellZone } from './types';
import type { Rng } from '../rules/dice';

/** Bu uçan turunu havada bitiremez mi (şimdiki irtifasına bakmaz; yapay zekâ yükselmez). */
export function ruzgardaUcamaz(state: BattleState, c: Combatant): boolean {
  return siddetliRuzgar(state) && !!c.pos && flySpeed(c) > 0 && !yurtOf(c)?.ruzgar && !c.climbing && !c.effects?.some((e) => e.levitate)
    && !havaKapali(state, c.pos) && !oturduguBinek(state, c);
}
/** Şu an havada ve turu böyle biterse düşer mi. */
export const ruzgarIndirir = (state: BattleState, c: Combatant): boolean =>
  altitudeOn(state) && altitudeOf(c) > 0 && ruzgardaUcamaz(state, c) && !standingOn(state, c);

export function ruzgarTurSonu(state: BattleState, id: string, rng: Rng): BattleEvent[] {
  const c = state.combatants[id];
  if (!c?.pos || c.life === 'dead' || c.offFloor || !ruzgarIndirir(state, c)) return [];
  const out: BattleEvent[] = [{ type: 'map_note', text: `Şiddetli rüzgâr ${c.name} için havada kalmayı imkânsız kıldı.` }];
  // Binicisi önce bineğin yanına düşer; irtifası kendisinde kalır ve komut sonunda kendi düşüşünü yapar (`altitude.ts`).
  for (const r of Object.values(state.combatants)) {
    if (r.riding === id && seatedRider(state, r)) out.push({ type: 'dismounted', actorId: r.id, at: fallOffSpot(state, c.pos, c) ?? c.pos, cost: 0, fell: true });
  }
  const s = applyEvents(state, out);
  const alt = altitudeOf(c), land = landingFt(s, c.pos, alt);
  return [...out, ...fall(s, id, alt - land, 'irtifa', rng, { altitudeTo: land })];
}

/** Yeni tur: şiddetli rüzgâr alevi söndürür, bulutu dağıtır (tavan altındaki altıgenler etkilenmez). */
export function ruzgarRoundEvents(state: BattleState): BattleEvent[] {
  if (!state.map || !siddetliRuzgar(state)) return [];
  const kalan = (z: SpellZone): Offset[] => z.hexes.filter((h) => havaKapali(state, h));
  const bitir = (z: SpellZone, reason: 'expired' | 'dispelled'): BattleEvent[] => {
    const k = kalan(z);
    if (k.length === z.hexes.length) return [];
    return [k.length ? { type: 'zone_moved', zoneId: z.id, hexes: k } : { type: 'zone_ended', zoneId: z.id, name: z.name, reason }];
  };
  const alev: BattleEvent[] = [], bulut: BattleEvent[] = [];
  for (const z of state.map.zones ?? []) {
    if (flame(state, z)) alev.push(...bitir(z, 'expired'));
    else if (!z.anchorId && (isCloudZone(z) || z.spellId === 'incendiary-cloud')) bulut.push(...bitir(z, 'dispelled'));
  }
  for (const o of state.map.objects ?? []) {
    if ((o.kind !== 'brazier' && o.kind !== 'cauldron') || o.state === 'out' || o.hp <= 0 || havaKapali(state, o.at)) continue;
    alev.push({ type: 'object_changed', objectId: o.id, state: 'out', label: 'Rüzgâr ateşi söndürdü' });
  }
  return [...(alev.length ? [{ type: 'map_note', text: 'Şiddetli rüzgâr açık alevleri söndürdü.' } as BattleEvent, ...alev] : []),
    ...(bulut.length ? [{ type: 'map_note', text: 'Şiddetli rüzgâr sisi dağıttı.' } as BattleEvent, ...bulut] : [])];
}
