import type { Monster } from '../data';

type DuyuTuru = 'blindsight' | 'truesight' | 'tremorsense';

/** Kuyruk 19: canavarın Blindsight/Truesight/Tremorsense menzilleri (ft); verinin "Duyu:" notundan. Savaş ve Dungeondex aynı yerden okur. */
export function monsterSenses(monster: Pick<Monster, 'unsupported'>): Partial<Record<DuyuTuru, number>> | undefined {
  const out: Partial<Record<DuyuTuru, number>> = {};
  for (const u of monster.unsupported ?? []) {
    if (!/^Duyu:/.test(u)) continue;
    for (const m of u.matchAll(/(Blindsight|Truesight|Tremorsense)\s+(\d+)\s*ft/g)) out[(m[1] as string).toLowerCase() as DuyuTuru] = Number(m[2]);
  }
  return Object.keys(out).length ? out : undefined;
}

const HIZ_TURU = { Climb: /\bClimb (\d+) ft/, Burrow: /\bBurrow (\d+) ft/ };
/** Verinin "Hız:" notundaki tırmanma ya da kazma hızı (ft; yoksa 0). */
export function hizNotu(monster: Pick<Monster, 'unsupported'>, tur: keyof typeof HIZ_TURU): number {
  for (const u of monster.unsupported ?? []) {
    const m = /^Hız:/.test(u) ? HIZ_TURU[tur].exec(u) : null;
    if (m) return Number(m[1]);
  }
  return 0;
}

/** "Hız:" notunda Hover yazan canavar (havada süzülür). */
export const suzulur = (monster: Pick<Monster, 'unsupported'>): boolean => (monster.unsupported ?? []).some((u) => /^Hız:.*\bHover\b/.test(u));
