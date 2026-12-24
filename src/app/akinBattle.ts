/**
 * Görev AKIN: koşu ile savaş motoru arası. Güzergâh (haritaya sığan canavarlarla), durağın savaşı (Game Master kurulumu yok:
 * otomatik yerleşim ve hemen başlangıç) ve biten savaştan motor komutu. Simülasyon ve Serüven modüllerini içe aktarmaz.
 */
import type { BattleState } from '../battle';
import { items } from '../data';
import { monsterEnv } from '../data/monsterEnv';
import { getMap } from '../map/maps';
import { seededRng, type Rng } from '../rules/dice';
import type { SavedCharacter } from '../rules/builder';
import { currentStop, executeJourney, isFinalStop } from '../journey/engine';
import { AKIN_HARITALAR, akinKapali, akinRotasi, type AkinUzunluk, type AkinZorluk } from '../journey/akin';
import type { JourneyCommand, JourneyRoute, JourneyState, JourneyStop } from '../journey/types';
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
  const komut: Extract<JourneyCommand, { type: 'start' }> = { type: 'start', id: `akin-${seed}`, route: akinGuzergahi(kopya.map((c) => c.sheet.level), zorluk, uzunluk, seed), seed, difficulty: zorluk, progression: 'milestone', party: kopya };
  const r = executeJourney(null, komut, seededRng(seed));
  return r.ok ? { ...komut, route: { ...komut.route, stops: yerlesenDuraklar(r.state) } } : komut;
}

const kurulumRng = (j: JourneyState): Rng => seededRng((j.seed + (j.stop + 1) * 7919) >>> 0);

/**
 * Durağın savaşını kurar ve başlatır (otomatik yerleşim; elle yerleştirecek Game Master yok). İri gövdeler düşman bölgesine
 * sığmazsa savaş kurulumda kalır: o zaman koşuda oynanmayan haritalar denenir, önce düşmanların ortamına en çok uyan.
 */
function savasKur(j: JourneyState, rng: Rng): { session: Session; harita: { mapId: string; variantId: string } } | null {
  const stop = currentStop(j);
  if (stop?.kind !== 'battle' || !stop.harita || !stop.enemies || j.stopDone) return null;
  const dusmanlar = stop.enemies;
  const dene = (harita: { mapId: string; variantId: string }, zar: Rng) => ({
    harita,
    session: dispatch(createMapBattle([...durakPartisi(j), ...durakDusmanlari(dusmanlar)], { ...harita, goals: null, ruleToggles: akinKapali(harita.mapId) }, zar), { type: 'start_battle' }, zar, GM_CONTEXT),
  });
  const ilk = dene(stop.harita, rng);
  if (ilk.session.state.status !== 'setup') return ilk;
  const uyan = (mapId: string) => Object.keys(dusmanlar).filter((id) => monsterEnv(id)?.ortam.includes(mapId) ?? true).length;
  const bos = AKIN_HARITALAR.filter((h) => !j.route.stops.some((s) => s.harita?.mapId === h.mapId));
  const bas = (j.seed + j.stop) % Math.max(1, bos.length);
  for (const h of [...bos.slice(bas), ...bos.slice(0, bas)].sort((a, b) => uyan(b.mapId) - uyan(a.mapId))) {
    const s = dene({ mapId: h.mapId, variantId: h.varyantlar[0] as string }, kurulumRng(j));
    if (s.session.state.status !== 'setup') return s;
  }
  return ilk;
}

/** Koşunun durakları, her biri bu partiyle kurulabilen haritasında. */
function yerlesenDuraklar(j: JourneyState): JourneyStop[] {
  const stops = [...j.route.stops];
  stops.forEach((stop, i) => {
    const s = savasKur({ ...j, stop: i, route: { ...j.route, stops } }, kurulumRng({ ...j, stop: i }));
    if (s && s.harita !== stop.harita) stops[i] = { ...stop, harita: s.harita, name: { tr: s.harita.mapId, en: s.harita.mapId } };
  });
  return stops;
}

/** Durağın savaşı: herkes otomatik yerleşir ve savaş başlar. Kurulum tohumlu; savaşın zarları ekranın kendi zarı. */
export const akinOturumu = (j: JourneyState, rng: Rng = kurulumRng(j)): Session | null => savasKur(j, rng)?.session ?? null;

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
