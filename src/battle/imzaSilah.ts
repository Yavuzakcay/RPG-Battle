/**
 * Görev MAHSER-YOL-A PR2 (kural sürümü 164): kâğıt bossun imza silahı (`data/imza-silahlari.json`; profilde `canavarTabani.silah`).
 * Silah iki yolda aynı değerlerle bulunur:
 * - tabanın Multiattack'ında `yerine` saldırısının yerine geçer (canavar saldırısı: sınıf ekleri işlemez);
 * - kâğıdın Attack eyleminde tek silahıdır (`weaponOptions`): Rage hasarı, Smite, Sneak Attack, Kutsal Silah burada işler.
 * Ek zar ortak rider yolundan (`riders.ts` `riderOf` → `imzaRiderEk`), isabet etkisi (`etki`, turda bir) `imzaSilahEvents`'ten. Yaprak veri modülü.
 */
import data from '../../data/imza-silahlari.json';
import type { Ability } from '../rules/abilities';
import type { ActiveEffect, AttackOption, Combatant, CombatantAttack } from './types';

export interface ImzaSilahEtki {
  save?: { ability: Ability; dc: number };
  yerde?: boolean; elindenDusur?: boolean; durum?: string;
  /** Saldıranın sonraki turunun başına dek hedefte süren etki. */
  hedefEtki?: Partial<ActiveEffect>;
  it?: number; cek?: number; /** `it` yerine bitişik olmayanı çeker (Medcezir). */ yaDaCek?: boolean;
  isaret?: 'sap' | 'vex'; geriCekil?: number; dostIyilestir?: { ft: number; hp: number };
}
export interface ImzaSilahi {
  ad: { tr: string; en: string }; yerine: string; zar: string; tur: string; ek: Array<{ dice: string; type: string }>;
  erisimFt?: number; menzil?: [number, number]; finesse?: boolean; silahsiz?: boolean; bayiltir?: boolean; isabetTavan?: number; etki: ImzaSilahEtki;
}
const SILAHLAR = (data as unknown as { silahlar: Record<string, ImzaSilahi> }).silahlar;
const ON = 'imza-silah:';
export const imzaSilahi = (id: string | undefined): ImzaSilahi | undefined => (id && Object.prototype.hasOwnProperty.call(SILAHLAR, id) ? SILAHLAR[id] : undefined);
export const imzaSilahKimlikleri = (): string[] => Object.keys(SILAHLAR);
/** Rider/A2 anahtarı ve `weaponId`. */
export const imzaSilahKey = (id: string): string => `${ON}${id}`;
export const imzaSilahOfKey = (key: string | undefined): ImzaSilahi | undefined => (key?.startsWith(ON) ? imzaSilahi(key.slice(ON.length)) : undefined);
/** Savaşçının imza silahı (biçim değişmişken yok). */
export const imzaSilahOf = (c: Pick<Combatant, 'bossProfil' | 'tabanId' | 'shape'>): ImzaSilahi | undefined => (c.tabanId && !c.shape ? imzaSilahi(c.bossProfil?.canavarTabani?.silah) : undefined);

/** Fırlatma biçiminin saldırı adı (SRD Flying Sword'daki gibi ayrı satır). */
const uzakAd = (w: ImzaSilahi) => `${w.ad.tr} (menzilli)`;

const plus = (dice: string, n: number): string => {
  const m = /^(\d+d\d+)([+-]\d+)?$/.exec(dice);
  const k = Number(m?.[2] ?? 0) + n;
  return `${m?.[1] ?? dice}${k ? (k > 0 ? `+${k}` : k) : ''}`;
};

/** Tabanın saldırıları: `yerine` (ve menzilli satırı) imza silahıyla değişir. Silah yoksa aynen. */
export function imzaSaldirilari(attacks: CombatantAttack[], id: string | undefined, hasarEk = 0): CombatantAttack[] {
  const w = imzaSilahi(id);
  const eski = w ? attacks.find((a) => a.name === w.yerine) : undefined;
  if (!w || !eski || !id) return attacks;
  const text = `${plus(w.zar, hasarEk)} ${w.tur} + ${w.ek.map((e) => `${e.dice} ${e.type}`).join(' + ')}`;
  const ortak = { bonus: eski.bonus, damageDice: plus(w.zar, hasarEk), damageType: w.tur, text, buyulu: true as const, imzaSilah: imzaSilahKey(id) };
  const uzak = w.menzil ? { range: w.menzil } : {};
  const yeni: CombatantAttack[] = w.erisimFt
    ? [{ ...ortak, name: w.ad.tr, repeat: eski.repeat, ranged: false, reachFt: w.erisimFt }, ...(w.menzil ? [{ ...ortak, ...uzak, name: uzakAd(w), repeat: 0, ranged: true }] : [])]
    : [{ ...ortak, ...uzak, name: w.ad.tr, repeat: eski.repeat, ranged: true }];
  return attacks.flatMap((a) => (a === eski ? yeni : a.name === `${w.yerine} (menzilli)` ? [] : [a]));
}

/** Attack eyleminin silah seçenekleri (saldırı satırlarından; aynı değerler). `mod`: STR değiştiricisi. */
export function imzaSecenekleri(attacks: CombatantAttack[], id: string | undefined, mod: number): AttackOption[] {
  const w = imzaSilahi(id);
  if (!w || !id) return [];
  const key = imzaSilahKey(id);
  return attacks.filter((a) => a.imzaSilah === key).map((a) => ({
    label: a.name, attackBonus: a.bonus, damage: a.damageDice as string, damageType: w.tur, ranged: a.ranged, spell: false,
    ...(a.ranged ? { range: a.range as [number, number], noAdjacentDis: true as const } : { reachFt: a.reachFt ?? 5 }),
    ...(a.ranged && w.erisimFt ? { returns: true, meleeWeapon: true } : {}),
    tag: `${w.ad.tr} ${w.ad.en} ${w.tur}`.toLowerCase(), weaponId: key, ability: 'str' as const, abilityMod: mod,
    ...(w.finesse ? { finesse: true } : {}), ...(w.silahsiz ? { martialArts: true } : {}),
    ...(w.isabetTavan ? { isabetTavan: w.isabetTavan } : {}),
    beast: { monster: key, attack: a.name },
  }));
}

/** İmza silahının zarlarının ortalaması (ana + ek; yapay zekâ ön puanı). */
export const imzaEkOrt = (key: string | undefined): number => (imzaSilahOfKey(key)?.ek ?? []).reduce((n, e) => { const m = /^(\d+)d(\d+)$/.exec(e.dice); return n + (m ? (Number(m[1]) * (Number(m[2]) + 1)) / 2 : 0); }, 0);
