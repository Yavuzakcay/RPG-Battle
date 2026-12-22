/**
 * Görev MAHSER-YOL-A (PR1, kural sürümü 164): karakter kâğıdına canavar tabanı. Taban canavarın kurulmuş savaşçısı
 * (`combatantFromMonster`) kâğıdın savaşçısına eklenir:
 * - saldırılar, Multiattack, tepkiler, işaretler, bonus eylemler, yenilenme, Legendary Resistance eklenir;
 * - AC, HP, hız, uçuş, yüzme, kazma, duyular, boyut, kurtarma, beceri ve inisiyatifte yüksek olan kalır;
 * - direnç, bağışıklık ve zayıflık birleşir; yaratık türü, ad, seviye, sınıf büyüleri ve saldırıları kâğıdındır.
 * Yetenek puanı kâğıt türetilmeden önce yükseltilir (`CharacterSheet.tabanPuanlari`): silah, HP ve sınıf DC'si aynı puandan çıkar.
 * `monsterId` boş kalır, kimlik `tabanId`'dedir (`shapeMonsterCore.ts` `formMonsterId`, `canavarKimligi`). Durum bağışıklıkları,
 * Magic Resistance, yetenekler ve auralar savaş başındaki canavar kurulumundan gelir (`monsterSetup.ts`). Kod hiçbir canavar adı bilmez.
 */
import { imzaSaldirilari, imzaSecenekleri } from './imzaSilah';
import type { CanavarTabani } from './bossProfil';
import type { Combatant, CombatantAttack } from './types';

const SIZES = ['T', 'S', 'M', 'L', 'H', 'G'] as const;
const union = <T>(a: readonly T[] | undefined, b: readonly T[] | undefined): T[] => [...new Set([...(a ?? []), ...(b ?? [])])];
const maxOf = <T extends object>(a: T | undefined, b: T | undefined): T => {
  const out = { ...(a ?? {}) } as Record<string, number>;
  for (const [k, v] of Object.entries(b ?? {})) out[k] = Math.max(out[k] ?? -Infinity, v as number);
  return out as T;
};
/** "3d6+8" + 2 → "3d6+10". */
const plusFlat = (dice: string, n: number): string => {
  const m = /^(.*?)([+-]\d+)?$/.exec(dice.replace(/\s/g, ''));
  const flat = Number(m?.[2] ?? 0) + n;
  return `${m?.[1] ?? dice}${flat ? (flat > 0 ? `+${flat}` : flat) : ''}`;
};

function tabanSaldirilari(b: Combatant, p: CanavarTabani): CombatantAttack[] {
  return imzaSaldirilari(b.attacks.filter((a) => !p.kapali?.includes(`saldiri:${a.name}`)).map((a) => ({
    ...a,
    ...(p.dcEk && a.save ? { save: { ...a.save, dc: a.save.dc + p.dcEk } } : {}),
    ...(p.hasarEk && a.damageDice ? { damageDice: plusFlat(a.damageDice, p.hasarEk) } : {}),
  })), p.silah, p.hasarEk);
}

/** Kâğıdın savaşçısı (`c`) + taban canavarın savaşçısı (`b`). Saf. */
export function withTaban(c: Combatant, b: Combatant, p: CanavarTabani): Combatant {
  const attacks = tabanSaldirilari(b, p);
  const size = SIZES[Math.max(SIZES.indexOf((c.size ?? 'M') as never), SIZES.indexOf((b.size ?? 'M') as never))] as Combatant['size'];
  const hp = Math.max(c.maxHp, b.maxHp);
  const senses = maxOf(c.senses, b.senses);
  const traits = union(c.traits, b.traits);
  const swimFt = Math.max(c.swimFt ?? 0, b.swimFt ?? 0);
  const burrowFt = Math.max(c.burrowFt ?? 0, b.burrowFt ?? 0);
  // PR2: imza silahı Attack eyleminin tek silahı (kâğıdın silahları ve yan eli yerine); zorla düşmez.
  const silahlar = imzaSecenekleri(attacks, p.silah, c.modifiers.str);
  const { offHandOption: _o, ...rest } = c;
  return {
    ...(silahlar.length ? { ...rest, weaponOptions: silahlar, bonded: union(c.bonded, [silahlar[0]!.weaponId as string]) } : c),
    tabanId: p.kimlik,
    size,
    ac: Math.max(c.ac, b.ac) + (p.acEk ?? 0),
    hp, maxHp: hp,
    speed: Math.max(c.speed, b.speed),
    fly: Math.max(c.fly, b.fly),
    ...(swimFt ? { swimFt } : {}),
    ...(burrowFt ? { burrowFt } : {}),
    darkvision: Math.max(c.darkvision, b.darkvision),
    ...(Object.keys(senses).length ? { senses } : {}),
    initiativeBonus: Math.max(c.initiativeBonus, b.initiativeBonus),
    saves: maxOf(c.saves, b.saves),
    skills: maxOf(c.skills, b.skills),
    climbMod: Math.max(c.climbMod, b.climbMod),
    resistances: union(c.resistances, b.resistances),
    immunities: union(c.immunities, b.immunities),
    vulnerabilities: union(c.vulnerabilities, b.vulnerabilities),
    packTactics: c.packTactics || b.packTactics,
    undeadFortitude: c.undeadFortitude || b.undeadFortitude,
    ...(b.regeneration > c.regeneration ? { regeneration: b.regeneration, ...(b.regenSifir !== undefined ? { regenSifir: b.regenSifir } : {}), ...(b.regenAtesAsit !== undefined ? { regenAtesAsit: b.regenAtesAsit } : {}) } : {}),
    ...(b.phase && !c.phase ? { phase: b.phase } : {}),
    ...(traits.length ? { traits } : {}),
    bonusActions: union(c.bonusActions, b.bonusActions),
    attacks,
    multiattack: b.multiattack && attacks.length > 0 && !p.kapali?.includes('multiattack'),
    ...(b.reactions?.length ? { reactions: [...(c.reactions ?? []), ...b.reactions] } : {}),
    ...(b.reactionUses ? { reactionUses: { ...b.reactionUses, ...(c.reactionUses ?? {}) } } : {}),
    resources: maxOf(c.resources, b.resources),
  };
}
