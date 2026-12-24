/**
 * Görev Y1: yolculuğun savaş durağı ↔ savaş motoru. Durak senaryosunun (sim senaryosu) haritası ve partinin
 * seviyesindeki düşman listesiyle haritalı savaş kurulur (Game Master yerleştirir ve başlatır); savaş bitince
 * karakter durumları (`applyBattleResult`, normal savaştakiyle aynı) ve XP yolculuğa `battle_result` olarak döner.
 */
import type { BattleState, Combatant } from '../battle';
import { goalsFromData } from '../battle/goals';
import { disHedef, disHexler } from '../map/maps';
import type { Rng } from '../rules/dice';
import { SCENARIOS, enemiesAt, scenarioXp } from '../sim/balance';
import { currentStop } from '../journey/engine';
import type { JourneyCommand, JourneyState } from '../journey/types';
import { durakDusmanlari, durakPartisi, fighters, uyeDurumlari } from './durakSavasi';
import { createMapBattle } from './setup';
import { isKagitKey, kagitCr, kagitKaydi } from './sheetFoe';
import { crXp } from '../journey/encounter';
import type { Session } from '../ui/session';

export { fighters };

/** Duraktaki savaşın katılımcıları (parti kayıtlı durumuyla + senaryonun düşmanları) ve XP'si. */
export function stopParticipants(j: JourneyState): { participants: Combatant[]; scenario: (typeof SCENARIOS)[number]; xp: number } | null {
  const stop = currentStop(j);
  const scenario = stop?.kind === 'battle' ? SCENARIOS.find((s) => s.id === stop.scenario) : undefined;
  if (!scenario?.map) return null;
  const party = durakPartisi(j);
  const list = stop?.enemies ?? enemiesAt(scenario, j.level);
  const foes = durakDusmanlari(list);
  // Kâğıt anahtarı yoksa XP eskisi gibi; varsa canavarlar eski yoldan, kâğıtlar CR tahmininden.
  const kagit = Object.entries(list).filter(([id]) => isKagitKey(id));
  const monsters = kagit.length ? Object.fromEntries(Object.entries(list).filter(([id]) => !isKagitKey(id))) : list;
  const kagitXp = kagit.reduce((n, [id, k]) => n + crXp(kagitCr(id) ?? '0') * (kagitKaydi(id) ? k : 0), 0);
  const xp = (stop?.enemies || kagit.length ? scenarioXp({ ...scenario, enemies: monsters, byLevel: { [j.level]: monsters } }, j.level) : scenarioXp(scenario, j.level)) + kagitXp;
  return { participants: [...party, ...foes], scenario, xp };
}

/** Durak savaşının oturumu (kurulum aşamasında; Game Master yerleştirir ve başlatır). */
export function journeyBattleSession(j: JourneyState, rng: Rng): Session | null {
  const p = stopParticipants(j);
  if (!p?.scenario.map) return null;
  const stop = currentStop(j);
  // Kuyruk 18 V2 (sefer): durağın hedefi ve parti girişi (1 tabanlı) haritanınkinin yerine.
  const goals = stop?.goals ? goalsFromData(disHedef(p.scenario.map.mapId, stop.goals)) : undefined;
  return createMapBattle(p.participants, {
    ...p.scenario.map, mirrored: false, ...(goals ? { goals } : {}),
    ...(stop?.partyStart ? { partyStart: disHexler(p.scenario.map.mapId, stop.partyStart).map(([c, r]) => ({ col: c - 1, row: r - 1 })) } : {}),
    ...(j.flags?.length ? { flags: j.flags } : {}),
  }, rng);
}

/** Biten savaştan yolculuk komutu: sonuç, karakter durumları, XP. */
export function battleResultCommand(j: JourneyState, final: BattleState): JourneyCommand {
  const won = final.status === 'finished' && final.winner === 'party';
  return { type: 'battle_result', outcome: won ? 'won' : 'lost', statuses: uyeDurumlari(j, final), xp: won ? stopParticipants(j)?.xp ?? 0 : 0,
    ...(final.flags?.length ? { flags: [...final.flags] } : {}) };
}
