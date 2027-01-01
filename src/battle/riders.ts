/**
 * Canavar saldırılarının ek etkileri (rider), `data/attack-riders.json` (canavarlarla birlikte tembel yüklenir):
 * - `extra`: her isabette ek hasar (kritikte zarlar ikiye katlanır);
 * - `conditional`: koşullu ek hasar (`advantage`: saldırı avantajlıysa);
 * - `replace`: koşul tutarsa saldırının hasar ifadesi değişir (`advantage`, `targetBloodied`, `selfBloodied`);
 * - süreli durumlar ayrı (`condition-effects.json`, durations.ts); burada yalnızca hasar.
 * Uygulanamayan kısım `unsupported` ve `text` ile işaretli; günlükte "uygulanmadı" diye görünür.
 */
import { yakindaOn } from './yakindaSurum';
import { imzaSilahOfKey } from './imzaSilah';
import { attackRiders } from '../data';
import type { HexScaleSrc } from '../rules/hexScale';
import type { Ability } from '../rules/abilities';
import { adjustDamage } from '../rules/damage';
import { chargeHolds, fitsSize } from './grapple';
import { rollDice, type Rng, type RollMode } from '../rules/dice';
import { riderResist108On } from './riderResist108Surum';
import { bossDengeRider } from './bossDenge';
import { kozmik5On } from './kozmik5Surum';
import { gemTamRider } from './gemTamEski';
import { profileIn } from './zones';
import type { BattleState, Combatant, ExtraDamage } from './types';

/** `aberration` (GEM-TAM Faz 1, 132+ veride): hedef Aberration (Far Realm yaratığı; Alfa Attribute 20 +2d10). */
/** `targetProne` (YAKINDA-SIFIR Tur 7, 136+ veride): hedef Prone (Hooves on the Fallen); 135 ve altında tutmaz. */
/** `faz2Frightened` (KOZMIK-BESLI, 232+ veride): saldıran ikinci biçimde ve hedef Frightened (Karabasan). */
type When = 'advantage' | 'targetBloodied' | 'selfBloodied' | 'charge' | 'aberration' | 'targetProne' | 'faz2Frightened';
interface Part { dice: string; type: string }
type Save = { ability: Ability; dc: number };
export interface RiderSpec {
  extra?: Part[];
  conditional?: Array<Part & { when: When }>;
  replace?: Part & { when: When; feet?: number };
  /** Hücum: `feet`+ ft düz koşup bitişik hedefe vurursa ek hasar ve/veya Prone. */
  charge?: { feet: number; maxSize?: string; extra?: Part[]; prone?: boolean; save?: Save };
  /** Yakalama (kaçış DC; kavrama sürerken Restrained). */
  grapple?: { escapeDc: number; maxSize?: string; restrained: boolean };
  /** Yere düşürme (boyut sınırı, kurtarma zarı). */
  prone?: { maxSize?: string; save?: Save };
  /** Süreli durumlar (elle tanım condition-effects.json'da yoksa). */
  conditions?: Array<{ condition: string; owner?: 'source' | 'target'; end?: 'turnStart' | 'turnEnd'; rounds?: number; saveEnds?: Save; maxRounds?: number;
    /** Görev METIN-DUZELT PR B: bu kural sürümünün altında geçerli eski süre (Yeti Chilling Gaze: 200 ve altında 1 tur). */
    eski?: { surum: number; maxRounds: number } }>;
  /** Durumlardan önce hedefin kurtarma zarı. */
  conditionSave?: Save;
  condition?: string;
  /** Kuyruk 19: isabet edilen hedefin hızı saldıranın sonraki turunun başına dek 0 (Giant Insect: Web Bolt). */
  speedZeroSource?: boolean;
  /** Kuyruk 19: HP maksimumu hasar kadar azalır (`type`: yalnızca o türün hasarı; `heal`: saldıran o kadar iyileşir). */
  drainMax?: { type?: string; heal?: boolean };
  /** Kuyruk 19: yetenek puanı zar kadar azalır (`deathAtZero`: 0'da ölür). */
  abilityDrain?: { ability: Ability; dice: string; deathAtZero?: boolean };
  unsupported?: string;
  text?: string;
  status: 'uygulandı' | 'kısmen' | 'süreli etki' | 'yok';
}
/** Canavar verisiyle birlikte tembel yüklenir (`loadMonsters`). */
const RIDERS = attackRiders as Record<string, RiderSpec>;

/** Kuyruk 19: çağrılan yaratıkların (data/summons.json) saldırı ek etkileri; `summons.ts` yüklenirken kaydeder. */
const SUMMON_RIDERS: Record<string, RiderSpec> = {};
export const registerSummonRider = (key: string, spec: RiderSpec): void => { SUMMON_RIDERS[key] = spec; };
/** `v`: savaşın kural sürümü (Görev MONSTER-BOSS-DENGE: 120 altında değişen katalog bosslarının eski eki; verilmezse güncel). */
export const riderOf = (monsterId: string | undefined, attackName: string, v?: number): RiderSpec | undefined => {
  if (!monsterId) return undefined;
  // Görev MAHSER-YOL-A PR2: imza silahının ek zarı (`data/imza-silahlari.json`).
  const imza = imzaSilahOfKey(monsterId);
  if (imza) return { extra: imza.ek, status: 'uygulandı' };
  // Katmanlar eskiden yeniye: 119 ve altında önce MONSTER-BOSS-DENGE'nin eki (GEM-TAM öncesi gibi), sonra GEM-TAM Faz 1'in
  // 131 ve altı eski eki (eski kayıtta eki olmayan saldırı: yok).
  const boss = bossDengeRider<RiderSpec>(monsterId, attackName, v);
  if (boss) return boss;
  const gem = gemTamRider<RiderSpec>(monsterId, attackName, v);
  if (gem !== undefined) return gem ?? undefined;
  return RIDERS[`${monsterId}:${attackName}`] ?? SUMMON_RIDERS[`${monsterId}:${attackName}`];
};
export const allRiders = () => RIDERS;
/**
 * Görev TE99: canavar save saldırısının (başarısızlıkta) verebileceği durumlar (süreli etki + rider): tür save avantajı
 * (`saveVs`) için.
 */
export function attackConditions(monsterId: string | undefined, attackName: string, timed?: { condition?: string }): string[] {
  const r = riderOf(monsterId, attackName);
  return [timed?.condition, r?.condition, ...(r?.conditions ?? []).map((x) => x.condition), ...(r?.grapple ? ['Grappled', ...(r.grapple.restrained ? ['Restrained'] : [])] : []), ...(r?.prone ? ['Prone'] : [])]
    .filter((x): x is string => !!x);
}

const bloodied = (c: Combatant) => c.hp <= c.maxHp / 2;
function holds(when: When, mode: RollMode, actor: Combatant, target: Combatant, s: HexScaleSrc, feet = 20): boolean {
  if (when === 'advantage') return mode === 'advantage';
  if (when === 'targetProne') return target.conditions.includes('Prone') && yakindaOn(s as Pick<BattleState, 'kuralSurumu'>);
  if (when === 'faz2Frightened') return (actor.faz ?? 1) >= 2 && target.conditions.includes('Frightened') && kozmik5On(s as Pick<BattleState, 'kuralSurumu'>);
  if (when === 'charge') return chargeHolds(actor, target, feet, s);
  if (when === 'aberration') return (target.creatureType ?? '').toLowerCase() === 'aberration';
  return bloodied(when === 'selfBloodied' ? actor : target);
}

/** Koşulu tutan hasar değişimi (yoksa undefined): saldırının hasar zarı ve türü bununla atılır. */
export function riderReplace(spec: RiderSpec | undefined, mode: RollMode, actor: Combatant, target: Combatant, s: HexScaleSrc): Part | undefined {
  const r = spec?.replace;
  return r && holds(r.when, mode, actor, target, s, r.feet) ? { dice: r.dice, type: r.type } : undefined;
}

/**
 * İsabette ek hasarlar (her zaman olanlar ve koşulu tutanlar), hedefin direnç/bağışıklığıyla. Kural sürümü 108+ (`state` verilince):
 * direnç kurtarmalı hasarla aynı tek yoldan (`profileIn`: süren etkiden gelen direnç dahil); 107 ve altı yalnız kalıcı alanlar.
 */
export function riderExtras(
  spec: RiderSpec | undefined, ctx: { mode: RollMode; critical: boolean; actor: Combatant; target: Combatant; state?: BattleState }, rng: Rng,
): ExtraDamage[] {
  if (!spec) return [];
  const ch = spec.charge;
  const charged = ch?.extra && fitsSize(ctx.target, ch.maxSize) && chargeHolds(ctx.actor, ctx.target, ch.feet, ctx.state) ? ch.extra : [];
  const parts = [...(spec.extra ?? []), ...(spec.conditional ?? []).filter((p) => holds(p.when, ctx.mode, ctx.actor, ctx.target, ctx.state)), ...charged];
  const profile = ctx.state && riderResist108On(ctx.state)
    ? profileIn(ctx.state, ctx.target, false, ctx.actor)
    : { resistances: ctx.target.resistances, immunities: ctx.target.immunities, vulnerabilities: ctx.target.vulnerabilities };
  return parts.map((p) => {
    const r = rollDice(p.dice, rng, ctx.critical);
    const adj = adjustDamage(r.total, p.type, profile);
    return { label: `ek ${p.type}`, rolls: r.rolls, raw: r.total, applied: adj.amount, type: p.type, note: adj.note };
  });
}
