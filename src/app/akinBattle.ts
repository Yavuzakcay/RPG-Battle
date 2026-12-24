/**
 * Görev AKIN: koşu ile savaş motoru arası. Güzergâh (haritaya sığan canavarlarla), durağın savaşı (Game Master kurulumu yok:
 * otomatik yerleşim ve hemen başlangıç) ve biten savaştan motor komutu. Simülasyon ve Serüven modüllerini içe aktarmaz.
 */
import type { BattleState } from '../battle';
import { items } from '../data';
import { getMap } from '../map/maps';
import { seededRng, type Rng } from '../rules/dice';
import type { SavedCharacter } from '../rules/builder';
import { currentStop, isFinalStop } from '../journey/engine';
import { akinKapali, akinRotasi, type AkinUzunluk, type AkinZorluk } from '../journey/akin';
import type { JourneyCommand, JourneyRoute, JourneyState } from '../journey/types';
import { GM_CONTEXT, dispatch, type Session } from '../ui/session';
import { AKIN_UYE } from './akinKayit';
import { akinOdulleri, tekKullanimlik } from './akinOdul';
import { durakDusmanlari, durakPartisi, uyeDurumlari } from './durakSavasi';
import { hazirUygun } from './hazirKarsilasma';
import { createMapBattle } from './setup';

/** Koşunun güzergâhı: gövdesi haritaya sığmayan Gargantuan seçilmez (Game Master seçicisinin süzgeci). */
export function akinGuzergahi(levels: readonly number[], zorluk: AkinZorluk, uzunluk: AkinUzunluk, seed: number): JourneyRoute {
  const uygun = (mapId: string, variantId: string) => {
    const m = getMap(mapId, { variantId });
    return hazirUygun({ id: mapId, variantId, size: { cols: m.tiles[0]?.length ?? 0, rows: m.tiles.length }, ...(m.hexFeet ? { hexFeet: m.hexFeet } : {}) }, (m.hexFeet ?? 5) < 5);
  };
  return akinRotasi({ levels, zorluk, uzunluk, uygun }, seed);
}

/** Başlatma komutu: üyeler karakterlerin kopyası, dinlenmiş (asıl karakterin yarası ve kaybı koşuya, koşununki asıla geçmez). */
export function akinBaslat(chars: readonly SavedCharacter[], zorluk: AkinZorluk, uzunluk: AkinUzunluk, seed: number): JourneyCommand {
  const kopya = structuredClone(chars.map((c) => ({ id: `${AKIN_UYE}${c.id}`, name: c.sheet.name, sheet: c.sheet })));
  return { type: 'start', id: `akin-${seed}`, route: akinGuzergahi(kopya.map((c) => c.sheet.level), zorluk, uzunluk, seed), seed, difficulty: zorluk, progression: 'milestone', party: kopya };
}

/** Durağın savaşı: herkes otomatik yerleşir ve savaş başlar. Kurulum tohumlu; savaşın zarları ekranın kendi zarı. */
export function akinOturumu(j: JourneyState, rng: Rng = seededRng((j.seed + (j.stop + 1) * 7919) >>> 0)): Session | null {
  const stop = currentStop(j);
  if (stop?.kind !== 'battle' || !stop.harita || !stop.enemies || j.stopDone) return null;
  const { mapId, variantId } = stop.harita;
  const kurulum = createMapBattle([...durakPartisi(j), ...durakDusmanlari(stop.enemies)], { mapId, variantId, goals: null, ruleToggles: akinKapali(mapId) }, rng);
  return dispatch(kurulum, { type: 'start_battle' }, rng, GM_CONTEXT);
}

/** Savaşta biten tek kullanımlık eşyalar (üye → adlar). */
function harcananlar(j: JourneyState, final: BattleState): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const c of Object.values(final.combatants)) {
    const owner = c.allegiance?.ownerId ?? c.ownerId;
    const m = c.civilian || c.yoldas || !c.consumables ? undefined : j.party.find((x) => x.id === owner);
    if (!m) continue;
    const biten = Object.entries(c.consumables ?? {}).filter(([, n]) => n <= 0)
      .flatMap(([id]) => { const it = items.find((i) => i.id === id); return it && tekKullanimlik(it) && m.sheet.itemNames.includes(it.name) ? [it.name] : []; });
    if (biten.length) out[m.id] = biten;
  }
  return out;
}

/** Biten savaştan motor komutu: sonuç, üye durumları, biten iksirler ve (son durak değilse) üç ödül. */
export function akinSonucu(j: JourneyState, final: BattleState): JourneyCommand {
  const won = final.status === 'finished' && final.winner === 'party';
  const statuses = uyeDurumlari(j, final);
  const harcanan = harcananlar(j, final);
  const party = j.party.map((m) => ({ ...m, status: statuses[m.id] ?? m.status, sheet: harcanan[m.id] ? { ...m.sheet, itemNames: m.sheet.itemNames.filter((n) => !harcanan[m.id]?.includes(n)) } : m.sheet }));
  return { type: 'battle_result', outcome: won ? 'won' : 'lost', statuses, xp: 0, ...(Object.keys(harcanan).length ? { harcanan } : {}),
    ...(won && !isFinalStop(j) ? { oduller: akinOdulleri(j, party) } : {}) };
}
