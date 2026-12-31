/**
 * Görev UC-ALT-SINIF: Glargin'in Hazım'ı (Warlock 6): kısa dinlenmede ekipte ayakta bir Glargin varsa dinlenen herkes (kendisi dahil)
 * onun yeterlilik bonusu kadar geçici HP kazanır. Karakter kaydında `CharacterStatus.geciciHp`; sonraki savaşa taşınır (`withStatus`),
 * savaş sonunda ve uzun dinlenmede kalkar. Geçici HP toplanmaz, yüksek olan kalır (SRD 5.2.1). Saf.
 */
import { gainedFeatures } from './classFeatures';
import { classesOf } from './mcHook';
import type { CharacterStatus } from './characterRest';
import type { CharacterSheet } from './stats';

const HAZIM = 'warlock/imza_glargin:digest';
type Uye = { sheet: CharacterSheet; status?: CharacterStatus };
const ayakta = (u: Uye): boolean => !u.status || (!u.status.dead && u.status.hp > 0);

/** Ekibin kısa dinlenmede kazandığı geçici HP (Glargin yoksa 0). */
export function hazimHp(ekip: readonly Uye[]): number {
  return ekip.filter(ayakta).reduce((n, u) => {
    if (!classesOf(u.sheet).some((e) => gainedFeatures(e.classId, e.level, e.subclassId).some((f) => f.key === HAZIM))) return n;
    return Math.max(n, 2 + Math.floor((Math.max(1, u.sheet.level) - 1) / 4));
  }, 0);
}
/** Kısa dinlenmeden sonraki durum (dinlenebilen üyede). */
export const hazimla = (s: CharacterStatus, ekip: readonly Uye[]): CharacterStatus => {
  const n = s.dead || s.hp < 1 || s.dinlenmeLaneti?.kisa ? 0 : hazimHp(ekip);
  return n > (s.geciciHp ?? 0) ? { ...s, geciciHp: n } : s;
};
