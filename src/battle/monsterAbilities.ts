/**
 * Kuyruk 19 (görev 7, SRD canavar yetenekleri; anahtar `srdK19`, kural sürümü 16). Veri `data/canavar-yetenekleri.json`
 * (`scripts/k19-canavar-yetenek.py`):
 * - `abilities`: eylem ya da bonus eylemle kullanılan yetenekler (komut `monster_ability`): hücum/sıçrama (strike),
 *   save'li etki (save; efsanevi eylemlerle aynı yol `boss.ts` `legendarySave`), ışınlanma, güçlendirme, Dash/Disengage/
 *   Hide (grant), can emme (heal), çekme (pull), bırakma (drop), yutma (swallow), çağırma (summon), büyü (spell),
 *   Ethereal (ethereal). Kullanım (`uses`, kaynak `mab:<id>`) ya da şarj (`recharge`, `abilityRecharge`).
 * - `passive`: savaş başında işlenir (`withMonsterAbilities`): bonus eylem seçenekleri, işaretler, süren etki, auralar
 *   (bağlı alan), Hydra başları, zıplama; tur başı/sonu (`monsterTurnEvents`), ölüm patlaması (`deathBurstEvents`),
 *   hasar tepkileri (`damage-effects.ts`: emme, Freeze, Aversion to Fire).
 */
import { nefsKur } from './nefsCore';
import { adimliBoyut, asilBoyut } from './boyutSurum';
import { basariBagisikId, basariBagisikOn } from './basariBagisikSurum';
import { yakindaOn } from './yakindaSurum';
import { metinDuzelt2On } from './metinDuzelt2Surum';
import { kapaliListe, notesOf, ozelKapali } from './ozelCanavar';
import { adjacentFt, adjacentHexes, costHexes, ftToHex, hexesWithin, hexToFt, withinFt } from '../rules/hexScale';
import { forcedMove, MOTION_VERSION } from './motion';
import { ruleVersion } from './ruleVersion';
import { TABAN_VERSION } from './tabanSurum';
import data from '../../data/canavar-yetenekleri.json';
import { srdKayit } from './srdD1';
import { lateSummonEvents } from './monsterSetup';
import { gap165, govde165, mesafe165On } from './mesafe165';
import { cagriYerleri165, govdeSigar169, yanindaYer169 } from './cagriYeri165';
import { ayak169, govde169On, uzak169 } from './govde169';
import { srdD1On } from './srdD1Surum';
import { turnKey } from './economy';
import multiData from '../../data/multiattack.json';
import { getMonster, spells, type Monster } from '../data';
import { costsFrom, distance, ring, type Offset } from '../rules/hex';
import { rollDice, rollDie, rollTag, type Rng, YARIM } from '../rules/dice';
import { globalRule } from './ruleControl';
import { canSee, damageEffect, hasDarkness, isUnderwater, saveEffect } from './maprules';
import { applyEvents } from './reduce';
import { fail, finish, isTargetable, type CommandResult } from './common';
import { castWithoutAction } from './eylemsizBuyu';
import { korumaliVurus } from './korumaVurus';
import { alanSuzgeci } from './yzSuzgec';
import { k19Legendary, legendarySave, legendaryTeleport, pounceMove, type LegendaryAction } from './boss';
import { executeHide } from './stealth';
import { bodyFitProblem, executeMove, moveCostFn, occupantAt, terrainAt } from './movement';
import { canReact, reactionUsable, reactionUsed } from './reactions';
import { registerInk } from './reactionHooks';
import { retreatMove } from './boss';
import { speedHexes } from './reduce';
import { timedCondition } from './durations';
import { combatantFromMonster } from './create';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, SpellZone } from './types';
import { canavarKimligi, formMonsterId, tabanDcEk } from './shapeMonsterCore';
import { swarm95On } from './swarm95Surum';
import { s161On } from './s161Surum';
import { ws92On } from './ws92Surum';
import { karadulYetenegi } from './karadulBicim';
import ws92Data from '../../data/ws92.json';
import { insideEffect } from './swallow92';
import { gucKimligi, gucOf, k109Abilities, k109SetupEffect, k109SetupZones, k109StartEffects } from './katalog109Data';
import type { K109AbilityPatch } from './katalog109Types';
import { gemImzaSetup, gemSpec, gemImzaName, GEM_IMZA_ID } from './gemImzaCore';
import { gemImzaEvents, gemImzaProblem } from './gemImza';
import { cevre166, mesafe166On, uzak166 } from './mesafe166';

export interface MonsterAbility extends Omit<LegendaryAction, 'kind'>, Pick<K109AbilityPatch, 'pre'> {
  kind: LegendaryAction['kind'] | 'grant' | 'heal' | 'pull' | 'drop' | 'swallow' | 'summon' | 'ethereal'
    /** Görev KATALOG-GUC-TAM (109): Size Shift (seçenek = hedef boyut; turda `perTurn` kez). */
    | 'resize'
    /** Görev GEM-IMZA-HAREKET (130+): taş ejderha hat imzası (`gemImza.ts`, `data/gem-imza.json`). */
    | 'gemImza';
  /** Görev KATALOG-GUC-TAM (109): `free` = eylem harcamaz (Size Shift). */
  cost: 'action' | 'bonus' | 'free';
  perTurn?: number;
  uses?: number; recharge?: number;
  moveOnly?: boolean; fullMove?: boolean; waterOnly?: boolean; dimOnly?: boolean; fullMoveNoOA?: boolean;
  grant?: Array<'dash' | 'disengage' | 'hide'>; jumpFt?: number; leapFt?: number; pushOnSave?: number; noHalf?: boolean;
  /** Kural sürümü 139 (`basariBagisikSurum.ts`): başarılı kurtarma hedefi bu kaynağın bu yeteneğine savaş sonuna dek bağışık yapar (SRD 24 saat). */
  basariBagisik?: boolean;
  needsCondition?: string; afterBloodiedHit?: boolean; escalate?: string; breakOnDamage?: boolean; sleepUnder?: number;
  attackBonus?: number; trample?: boolean; grappleDc?: number; untilEscape?: boolean; attackAdv?: boolean; grants?: string[];
  breakOnAct?: boolean; concentration?: boolean; light?: number; toggle?: boolean; healDice?: string; pullFt?: number;
  monster?: string; count?: number; onlyAttacks?: string[]; fromCorpse?: boolean; noRepeat?: boolean; spells?: string[]; ally?: boolean; twice?: boolean;
  /** MAHSER-YOL-A PR2 (164+): `twice`'ın bir büyüsünün yerine geçebilenler (komutta `option`). */ alternatif?: Array<{ spell: string; level?: number }>;
  /** Görev D1 (yutma): en büyük yutulabilen boyut (`small`'ın yerine), hasar zamanı, kusma (Giant Frog). */
  maxSize?: 'T' | 'S' | 'M' | 'L' | 'H'; at?: 'start' | 'end'; disgorge?: boolean;
  /** Görev WS92 (92+): midede yaratık varken kullanılamayan saldırılar (Bite); bir seferde tek yutulan (Giant Toad). */
  blocks?: string[]; single?: boolean;
  /** KOZMIK-BESLI (232 verisi): yalnız bu fazdan sonra kullanılır (Fecr-i Kâzip Yalancı Tan). */
  faz?: number;
  /** Görev WS92 (92+): Bubble Dash: su altında yüzme hızı kadar (`full`) ya da yarısı (`half`) fırsat saldırısız hareket (yalnız bu hareket). */
  swimDash?: 'full' | 'half';
  adjacent?: boolean; dice2?: string; type2?: string; type?: string; escapeDamage?: number; escapeDc?: number; small?: boolean; nearTree?: boolean;
}
interface Aura { name: string; radiusFt: number; save?: 'wis' | 'con' | 'dex'; dc?: number; conditions?: string[]; on?: Array<'start'>; targets?: 'enemies' | 'all'; difficult?: boolean; gibbering?: boolean }
/** `heal` (YAKINDA-SIFIR Tur 7, 136+): verdiği hasarın bu katı kadar iyileşir (Blood Drain). */
interface OwnerTurn { when: 'start' | 'end'; radiusFt?: number; grappled?: boolean; dice?: string; type?: string; save?: 'con'; dc?: number; effect?: Partial<ActiveEffect>; underwater?: boolean; name?: string; heal?: number }
export interface MonsterPassive {
  bonusGrant?: Array<'dash' | 'disengage' | 'hide'>; traits?: string[]; absorb?: string[];
  onDamage?: Array<{ type: string; effect: Partial<ActiveEffect>; name: string }>;
  auras?: Aura[]; ownerTurn?: OwnerTurn[];
  deathBurst?: { radiusFt: number; save: 'dex' | 'con'; dc: number; dice?: string; type?: string; dice2?: string; type2?: string; half?: boolean; conditions?: string[] };
  blurred?: boolean; lightSensitivity?: boolean; sunlightWeak?: boolean; sunlight?: { dice: string; type: string }; runningWater?: { dice: string; type: string };
  bloodied?: { attack?: boolean; save?: boolean }; bloodFrenzy?: boolean;
  /** Kural sürümü 161: "with Advantage if the target doesn't have all its Hit Points" (true: bütün saldırılar; dizi: yalnız bu adlılar). */
  yarali?: true | string[]; authority?: { radiusFt: number };
  heads?: number; berserk?: boolean; mistyEscape?: boolean; transparent?: number; siegeMonster?: boolean; greaterMagicResistance?: boolean;
  reflectiveCarapace?: boolean; corrosive?: boolean; swarm?: boolean; passCreatures?: boolean; fireForm?: { dice: string; type: string };
  waterSusceptible?: { dice: string; type: string }; earthGlide?: boolean; tunneler?: boolean; abduct?: boolean; jump?: { long: number }; roarSequence?: string[];
  loathsomeLimbs?: { uses: number; slashing: number }; illumination?: number; split?: boolean;
}
type Entry = { abilities?: MonsterAbility[]; passive?: MonsterPassive };
const DATA = data as unknown as Record<string, Entry>;

const on = (s: BattleState) => !!globalRule(s, 'srdK19');
/** Görev D1: Multiattack'ı "bu tur kullandıysa" koşuluna bağlı yetenekler (`<canavar>:<yetenek>`; data/multiattack.json `ifUsed`). */
const IF_USED = new Set(Object.entries(multiData as Record<string, { ifUsed?: { ability: string } }>).flatMap(([id, m]) => (m && typeof m === 'object' && m.ifUsed ? [`${id}:${m.ifUsed.ability}`] : [])));
const isIncapacitatedNow = (c: Combatant) => c.conditions.some((x) => ['Incapacitated', 'Stunned', 'Paralyzed', 'Unconscious', 'Petrified'].includes(x));
/** Sabit hasar zarı için ("N" ifadesi zar atmaz). */
const rngZero: Rng = () => 0;
const hexOf = (c: Combatant) => c.pos as Offset;
const foesOf = (s: BattleState, c: Combatant) =>
  Object.values(s.combatants).filter((o) => o.side !== c.side && !o.civilian && o.hp > 0 && o.pos && isTargetable(o) && canSee(s, c, o))
    .sort((x, y) => distance(hexOf(x), hexOf(c)) - distance(hexOf(y), hexOf(c)));

/** Görev D1: kayıt savaşın kural sürümünde (85 ve altı: SRD düzeltmesi öncesi değerler, `data/srd-duzeltme.json`). */
export const entryOf = (c: Combatant, s?: Pick<BattleState, 'kuralSurumu'>): Entry | undefined =>
  // Görev WS91: Wild Shape/Polymorph biçiminde biçimin kaydı (yetenekler ve pasifler).
  ((id) => ozelEntry(c, id ? srdKayit('data/canavar-yetenekleri.json', id, DATA[id], s ? s.kuralSurumu ?? 1 : undefined) : undefined))(karadulYetenegi(c) ?? formMonsterId(c));
/** Görev BOSS-ATOLYESI (B, 124+): kayıtlı canavarda kapatılan şablon yetenekleri (`yetenek:<id>`) ve pasifler (`pasif`) yok. */
function ozelEntry(c: Combatant, e: Entry | undefined): Entry | undefined {
  const kapali = kapaliListe(c);
  if (!e || !kapali?.length) return e;
  const { passive, ...rest } = e;
  return { ...rest, ...(e.abilities ? { abilities: e.abilities.filter((a) => !kapali.includes(`yetenek:${a.id}`)) } : {}),
    ...(passive && !kapali.includes('pasif') ? { passive } : {}) };
}
export const passiveOf = (s: BattleState, c: Combatant): MonsterPassive | undefined => (on(s) ? entryOf(c, s)?.passive : undefined);
// Yetenekle çağrılan yaratığın (Animate Trees ağacı) özel yeteneği yok (SRD: yalnızca Slam); zincirleme çağırma olmaz.
// KAPSAM103: sürümlü yetenekler (`surum`: Cloud Giant Misty Step, Gold Dragon Weakening Breath 103+) eski savaşta yok.
export const abilitiesOf = (s: BattleState, c: Combatant): MonsterAbility[] => (on(s) && !c.summon?.spellId.startsWith('mab:') && !c.yeniBag
  // Görev KATALOG-GUC-TAM (109+): katalog yetenek yamaları ve eklemeleri (`data/katalog-gucler.json`).
  ? k109Abilities(s, formMonsterId(c), (entryOf(c, s)?.abilities ?? []).filter((a) => (!a.surum || ruleVersion(s) >= a.surum) && (!a.faz || (c.faz ?? 1) >= a.faz)))
    .filter((a) => !ozelKapali(c, `yetenek:${a.id}`)).map((a) => (a.dc && tabanDcEk(c) ? { ...a, dc: a.dc + tabanDcEk(c) } : a)).concat(gemAbility(s, c)) : []);

/** Görev GEM-IMZA-HAREKET (130+): taş ejderha imzası (bonus eylem; Gamma Recharge). Biçim değil, kendi canavar kimliği. */
function gemAbility(s: BattleState, c: Combatant): MonsterAbility[] {
  const spec = c.shape ? undefined : gemSpec(s, c);
  if (!spec) return [];
  const n = gemImzaName(spec.hat);
  return [{ id: GEM_IMZA_ID, kind: 'gemImza', tr: n.tr, en: n.en, cost: 'bonus', ...(spec.recharge ? { recharge: spec.recharge } : {}) } as MonsterAbility];
}

/** Boy adları (iki dilde İngilizce). */
export const BOY_ADI: Record<Combatant['size'], string> = { T: 'Tiny', S: 'Small', M: 'Medium', L: 'Large', H: 'Huge', G: 'Gargantuan' };
/** Boy değiştirme (`resize`: Size Shift) bu tur kaç kez kullanıldı. */
export function resizeUsed(state: BattleState, actor: Combatant, a: MonsterAbility): number {
  const m = actor.traitTurns?.[`mab:${a.id}`], key = `${turnKey(state)}#`;
  return m?.startsWith(key) ? Number(m.slice(key.length)) : 0;
}
/** Bu boya neden geçilemez (yoksa null): seçenek, turun hakkı, gövdenin yeri. Seçilen asıl boydur; süren Enlarge/Reduce kademesi üstüne eklenir (189+). */
export function resizeProblem(state: BattleState, actor: Combatant, a: MonsterAbility, opt: string | undefined): string | null {
  const to = (opt ?? '') as Combatant['size'];
  if (!SIZE_ORDER.includes(to) || to === asilBoyut(actor) || !actor.pos) return `${a.tr}: başka bir boy seç.`;
  if (resizeUsed(state, actor, a) >= (a.perTurn ?? 2)) return `${a.tr}: bu turdaki hakları bitti.`;
  const yer = bodyFitProblem(state, { ...actor, size: adimliBoyut(to, actor.effects) }, actor.pos, [actor.id]);
  return yer && `${BOY_ADI[to]} gövde buraya sığmıyor: ${/sığmıyor \((.+)\)\.?$/.exec(yer)?.[1] ?? yer}`;
}

/** Canavar tabanlı kâğıtta Rage sürerken büyü yeteneği kapalı. */
const tabanBuyuKapali = (c: Combatant, a: MonsterAbility): boolean => !!c.tabanId && !!c.rage && a.kind === 'spell';
/** Kullanılabilir mi (kullanım hakkı, şarj). */
export function abilityReady(c: Combatant, a: MonsterAbility): boolean {
  if (tabanBuyuKapali(c, a)) return false;
  if (a.uses !== undefined && (c.resources[`mab:${a.id}`] ?? a.uses) <= 0) return false;
  return !(a.recharge !== undefined && c.abilityRecharge?.includes(a.id));
}

// ------------------------------------------------------------------ savaş başı

/**
 * Tek canavarın yetenek kurulumu (pasifler, süren etki, auralar, kullanım kaynakları, günlük saldırılar). Savaş başında
 * `withMonsterAbilities`, Görev D2'den beri (sürüm 88) savaş sırasında eklenen canavarda `monsterSetup.ts` aynı işlevi
 * kullanır. `m0`: canavar kaydı (çağrı bloğu); yoksa `getMonster(c.monsterId)`.
 */
export function monsterAbilitySetup(state: BattleState, c0: Combatant, m0?: Monster): { c: Combatant; zones: SpellZone[] } {
  const zones: SpellZone[] = [];
  if (!on(state)) return { c: c0, zones };
  if (!canavarKimligi(c0)) {
    // Görev DUSMAN-KAGIT-2B: katalog kaydına bağlı kâğıt boss (`katalogId`) canavarla aynı katalog kurulum geçişinden geçer
    // (aura/pasif, duyular, kuşatma, binek bağı, başlangıç etkileri, bağlı alanlar); canavara özgü SRD yetenekleri yok.
    if (!c0.katalogId) return { c: c0, zones };
    const c = { ...c0 };
    k109Setup(state, c0, c);
    zones.push(...k109SetupZones(state, c0));
    return { c, zones };
  }
  const dark = !!state.map && hasDarkness(state);
  const id = c0.id;
  const e: Entry = entryOf(c0, state) ?? {};
  const c = { ...c0 };
  const p = e.passive ?? {};
  const fx: Partial<ActiveEffect> = {};
  if (p.blurred) fx.attackedDis = true;
  if ((p.lightSensitivity || p.sunlight) && state.map && !dark) { fx.attackDis = {}; if (p.sunlight) fx.checkDis = ['str', 'dex', 'con', 'int', 'wis', 'cha']; }
  if (p.sunlightWeak && state.map && !dark) { fx.attackDis = {}; fx.saveDis = ['str', 'dex', 'con', 'int', 'wis', 'cha']; fx.checkDis = ['str', 'dex', 'con', 'int', 'wis', 'cha']; }
  if (p.absorb) fx.absorb = p.absorb;
  if (p.onDamage) fx.onDamageFx = p.onDamage;
  if (p.greaterMagicResistance) fx.saveAdvAgainst = ['spell'];
  // Görev WS92 (92+): atlama özellikleri Jump büyüsü modeli değil, doğal atlamanın kuralı (SRD Standing/Running Leap, Jumper; `data/ws92.json`).
  const leap = ws92On(state) ? (ws92Data.atlama as Record<string, ActiveEffect['leap']>)[formMonsterId(c0) ?? ''] : undefined;
  if (leap) fx.leap = leap;
  else if (p.jump) fx.jumpFt = p.jump.long;
  if (p.bloodied) fx.bloodiedAdv = p.bloodied;
  if (p.bloodFrenzy) fx.bloodFrenzy = true;
  else if (p.yarali && s161On(state)) fx.bloodFrenzy = p.yarali;
  if (p.authority) fx.authority = p.authority.radiusFt;
  if (p.passCreatures || p.swarm) fx.passCreatures = true;
  // Burrow: yer altında ilerler (yaratıkların altından geçer, zorlu arazi yok); Earth Glide / Tunneler: taş ve kayanın içinden.
  const burrow = ((m0: string[]) => m0.some((u) => /Burrow \d+ ft/.test(u)))(((() => { try { return notesOf(c, m0 ?? getMonster(canavarKimligi(c) as string)); } catch { return []; } })()) as string[]);
  // Burrow yalnızca hareketi etkiler (Freedom of Movement değil): yaratıkların altından geçer, zorlu arazi yok.
  if (burrow) { fx.passCreatures = true; fx.burrow = true; }
  if (p.earthGlide || p.tunneler) fx.phase = { difficult: false } as ActiveEffect['phase'];
  if (p.swarm) fx.noHeal = true;
  // Görev SWARM95 (95+): SRD Swarm altıgen paylaşımı Gaseous Form altyapısıyla (`shareSpace`, `squeeze`) + karşılıklılık (`swarm`).
  if (p.swarm && swarm95On(state)) { fx.swarm = true; fx.shareSpace = true; fx.squeeze = true; }
  if (Object.keys(fx).length) c.effects = [...(c.effects ?? []), { ...fx, id: `srd19:${id}:passive`, name: c.name, sourceId: id } as ActiveEffect];
  k109Setup(state, c0, c);
  const traits = [...(p.traits ?? []), ...(p.siegeMonster ? ['siege-monster'] : []), ...(p.greaterMagicResistance ? ['greater-magic-resistance'] : []),
    ...(p.reflectiveCarapace ? ['reflective-carapace'] : []), ...(p.corrosive ? ['corrosive-form'] : []), ...(p.mistyEscape ? ['misty-escape'] : []),
    ...(p.abduct ? ['abduct'] : []), ...(p.earthGlide ? ['earth-glide'] : []), ...(p.berserk ? ['berserk'] : [])];
  if (traits.length) c.traits = [...new Set([...(c.traits ?? []), ...traits])];
  if (p.bonusGrant) c.bonusActions = [...new Set([...c.bonusActions, ...p.bonusGrant])];
  if (p.heads) c.heads = p.heads;
  if (p.transparent) c.hidden = { dc: p.transparent } as Combatant['hidden'];
  const res: Record<string, number> = {};
  for (const a of e.abilities ?? []) if (a.uses !== undefined) res[`mab:${a.id}`] = a.uses;
  if (p.loathsomeLimbs) res['mab:loathsome-limbs'] = p.loathsomeLimbs.uses;
  if (Object.keys(res).length) c.resources = { ...c.resources, ...res };
  // SRD "1/Day" saldırıları (eski veride Recharge 6 yaklaşığı): savaşta bir kez (şarj olmaz).
  let m; try { m = m0 ?? getMonster(canavarKimligi(c) as string); } catch { m = undefined; }
  const notes = m ? notesOf(c, m) : [];
  const daily = notes.filter((u: string) => /: 1\/Day \(Recharge 6 olarak\)/.test(u)).map((u: string) => u.split(':')[0]!.trim());
  if (daily.length) c.attacks = c.attacks.map((a) => (daily.includes(a.name) ? { ...a, recharge: 7 } : a));
  // "N/Day (Recharge X olarak)" N > 1 (Aboleth Dominate Mind 2/Day): savaşta N kez (kalan hak `mab:day:<ad>`).
  for (const u of notes) {
    const mm = /^(.+?): (\d)\/Day \(Recharge \d olarak\)/.exec(u);
    if (!mm || Number(mm[2]) < 2) continue;
    c.attacks = c.attacks.map((a) => (a.name === mm[1] ? { ...a, recharge: 7 } : a));
    c.resources = { ...c.resources, [`mab:day:${mm[1]}`]: Number(mm[2]) - 1 };
  }
  // SRD sabit hasar ("Hit: 1 Piercing damage"): eski verideki 1d2 yaklaşığı yerine sabit değer.
  c.attacks = c.attacks.map((a) => { const k = /^(\d+) [A-Za-z]+ damage/.exec(a.text ?? ''); return k && /^1d2/.test(a.damageDice ?? '') ? { ...a, damageDice: k[1] } : a; });
  if (p.roarSequence) {
    const idx = p.roarSequence.map((n) => c.attacks.findIndex((a) => a.name === n));
    c.attacks = c.attacks.map((a) => (p.roarSequence!.includes(a.name) ? { ...a, recharge: 7 } : a));
    c.rechargeUsed = [...new Set([...c.rechargeUsed, ...idx.slice(1).filter((i) => i >= 0)])];
    c.resources = { ...c.resources, 'mab:roar': 0 };
  }
  // Görev KATALOG-GUC-TAM (109+): sahibine bağlı alanlar (Continent Scale).
  zones.push(...k109SetupZones(state, c0));
  for (const au of p.auras ?? []) {
    zones.push({ id: `srd19:${id}:${au.name}`, spellId: `srd19:${au.name}`, name: au.name, casterId: id, side: c.side, dc: au.dc ? au.dc + tabanDcEk(c) : 0, slotLevel: 0, hexes: [],
      anchorId: id, radius: Math.floor(ftToHex(au.radiusFt, state)),
      spec: au.difficult ? { difficult: 2, targets: 'all', color: '#6b5a3a', icon: '🫧' }
        : { on: au.on ?? ['start'], targets: au.targets ?? 'enemies', save: au.save, conditions: au.conditions, hold: 'turn', ...(au.gibbering ? { gibbering: true } : {}), color: '#5b3a6b', icon: '😱' } } as SpellZone);
  }
  return { c, zones };
}

/**
 * Katalog kurulum geçişi (`c` yerinde değişir; canavar ve kâğıt boss aynı işlev). Görev DUSMAN-KAGIT-2B: canavar kurulumundaki
 * satırların aynısı, aynı sırada (canavar savaşçısı birebir aynı kurulur).
 */
function k109Setup(state: BattleState, c0: Combatant, c: Combatant): void {
  // Görev KATALOG-GUC-TAM (109+): katalog canavar auraları ve pasifleri (`data/katalog-gucler.json`).
  const k109 = k109SetupEffect(state, c0);
  nefsKur(state, c); // EMMARE-KAMILE (233+)
  if (k109 && !c.effects?.some((x) => x.id === k109.id)) c.effects = [...(c.effects ?? []), k109];
  // GECE-KATALOG-KALAN (110+): katalog kayıtlarının duyuları ve Siege Monster (`duyular`, `kusatma`; SRD kayıtlarının yolu `senses`/`siege-monster`).
  const g110 = gucOf(state, gucKimligi(c0));
  if (g110?.duyular) c.senses = { ...(c.senses ?? {}), ...g110.duyular };
  if (g110?.kusatma) c.traits = [...new Set([...(c.traits ?? []), 'siege-monster'])];
  // Görev KATALOG-GUC-TAM (109+): mücevher binek bağı: eğitimli binek (kontrollü binek turu, MB2).
  if (gucOf(state, gucKimligi(c0))?.ozel?.binekBag) c.egitimli = true;
  // Görev GEM-TAM Faz 1 (132+): Sigma bağının d20 yeniden atma hakkı ejderhanın kaynağı (`gemBagYeniden`, uzun dinlenmede dolar).
  const yeniden = (gucOf(state, gucKimligi(c0))?.ozel?.binekBag as { yenidenAt?: number } | undefined)?.yenidenAt;
  if (yeniden && c.resources?.gemBagYeniden === undefined) c.resources = { ...(c.resources ?? {}), gemBagYeniden: yeniden };
  // Görev GEM-IMZA-HAREKET (130+): Omega kazma hızı ve tremorsense, Gamma iyileştirme engeli aurası.
  if (c0.monsterId) gemImzaSetup(state, c);
  // Savaşta sonradan eklenen canavarın (round > 1) başlangıç etkisi yok.
  if ((state.round ?? 1) <= 1) for (const x of k109StartEffects(state, c0)) if (!c.effects?.some((y) => y.id === x.id)) c.effects = [...(c.effects ?? []), x];
}

/** Savaş başında pasifler: bonus eylem seçenekleri, işaretler, süren etki, auralar, kullanım kaynakları. */
export function withMonsterAbilities(state: BattleState): BattleState {
  if (!on(state)) return state;
  const combatants: Record<string, Combatant> = {};
  const zones: SpellZone[] = [];
  for (const [id, c0] of Object.entries(state.combatants)) {
    const r = monsterAbilitySetup(state, c0);
    combatants[id] = r.c;
    zones.push(...r.zones);
  }
  const map = state.map && zones.length ? { ...state.map, zones: [...(state.map.zones ?? []), ...zones] } : state.map;
  return { ...state, combatants, ...(map ? { map } : {}) };
}

// ------------------------------------------------------------------ komut

export function executeMonsterAbility(state: BattleState, actor: Combatant, abilityId: string, targetId: string | undefined, targetHex: Offset | undefined,
  rng: Rng, opt?: string, /** Görev OYUNCU-HEDEF-DOST: onaylı karşı taraf hedefi. */ cross = false): CommandResult {
  const a = abilitiesOf(state, actor).find((x) => x.id === abilityId);
  if (!a) return fail('Bu yaratığın böyle bir yeteneği yok.');
  // Görev MAHSER-YOL-A (kullanıcı kararı; SRD Rage "you can't … cast spells"): Rage sürerken tabanın büyüleri kapalı.
  if (tabanBuyuKapali(actor, a)) return fail(`${a.tr}: Rage sürerken büyü yapılamaz.`);
  if (!abilityReady(actor, a)) return fail(`${a.tr}: kullanım hakkı yok ya da şarj olmadı.`);
  if (a.kind === 'gemImza') { const why = gemImzaProblem(state, actor); if (why) return fail(`${a.tr}: ${why}`); }
  if (a.kind === 'resize') { const why = resizeProblem(state, actor, a, opt); if (why) return fail(why); }
  const events = abilityEvents(state, actor, a, targetId, targetHex, rng, opt, cross);
  if (!events.length) return fail(`${a.tr} şu an kullanılamaz (uygun hedef ya da koşul yok).`);
  const cost: BattleEvent[] = [];
  if (a.uses !== undefined) cost.push({ type: 'feature_used', actorId: actor.id, feature: `mab:${a.id}`, remaining: (actor.resources[`mab:${a.id}`] ?? a.uses) - 1 });
  if (a.recharge !== undefined) cost.push({ type: 'ability_recharge', actorId: actor.id, abilityId: a.id, used: true });
  // Görev D1 (86+): Multiattack'ı bu tur kullanıma bağlı yetenek (Clay Golem Hasten) turun işaretini bırakır.
  if (srdD1On(state) && IF_USED.has(`${canavarKimligi(actor)}:${a.id}`)) cost.push({ type: 'trait_turn', actorId: actor.id, trait: `mab:${a.id}`, key: turnKey(state) });
  return finish(state, [...cost, { type: 'map_note', text: `${actor.name}: ${a.tr} (${a.en}).` }, ...events]);
}

/**
 * Görev MAHSER-YOL-A PR2 (164+; SRD Hellfire Spellcasting "It can replace one Fireball with Hold Monster (level 7 version) or Wall of
 * Fire"): önce seçilen büyü (hedef verilen/ilk düşman; yukarı slotun ek hedefleri 30 ft içindekiler), sonra bir Fireball.
 */
function hellfireAlt(state: BattleState, actor: Combatant, a: MonsterAbility, alt: { spell: string; level?: number }, foes: Combatant[], targetHex: Offset | undefined, rng: Rng): BattleEvent[] {
  const t = foes[0];
  const sp = spells.find((x) => x.name === alt.spell);
  if (!t || !sp || !a.spell) return [];
  const opts = { ...(alt.level ? { level: alt.level } : {}), ...(a.dc ? { dc: a.dc } : {}) };
  const n = 1 + Math.max(0, (alt.level ?? sp.level) - sp.level) * (sp.mechanics.upcast?.targets ?? 0);
  const ids = [t, ...foesOf(state, actor).filter((f) => f.id !== t.id)].slice(0, n).map((f) => f.id);
  const evs = (sp.area ? castWithoutAction(state, actor, alt.spell, { targetHex: targetHex ?? hexOf(t) }, rng, opts)
    : (ids.length > 1 ? castWithoutAction(state, actor, alt.spell, { targetId: t.id, targetIds: ids }, rng, opts) : null) ?? castWithoutAction(state, actor, alt.spell, { targetId: t.id }, rng, opts));
  if (!evs) return [];
  const cur = applyEvents(state, evs);
  const me = cur.combatants[actor.id] as Combatant;
  for (const f of foesOf(cur, me)) {
    const fb = castWithoutAction(cur, me, a.spell, { targetHex: hexOf(f) }, rng, { ...(a.level ? { level: a.level } : {}), ...(a.dc ? { dc: a.dc } : {}) });
    if (fb && !fb.some((e) => e.type === 'save_resolved' && e.targetId !== actor.id && cur.combatants[e.targetId]?.side === actor.side)) return [...evs, ...fb];
  }
  return evs;
}

/** Yeteneğin olayları (yapay zekâ da kullanır; boşsa kullanılamaz). */
export function abilityEvents(state: BattleState, actor: Combatant, a: MonsterAbility, targetId: string | undefined, targetHex: Offset | undefined,
  rng: Rng, opt?: string, cross = false): BattleEvent[] {
  // Görev KATALOG-GUC-TAM (109; `pre`): önce menzildeki düşmanları çeker (STR save), sonra yeteneğin kendisi (Yıldız Çöküşü).
  if (a.pre && a.pre.kind === 'pull') {
    const pre: BattleEvent[] = [];
    let cur = state;
    for (const f of foesOf(state, actor).filter((x) => hexToFt(uzak166(state, x, actor), state) <= (a.pre?.rangeFt ?? 30) && !adjacentFt(uzak166(state, x, actor), state))) {
      const t = cur.combatants[f.id] as Combatant;
      const sv = a.pre.save ? saveEffect(t, 'katalog109', a.tr, a.pre.save.ability, a.pre.save.dc, rng) : null;
      const evs = sv ? [sv] : [];
      if (!sv || (sv.type === 'map_effect' && sv.roll && !sv.roll.success)) evs.push(...pullToward(applyEvents(cur, evs), cur.combatants[actor.id] as Combatant, t, Math.floor(ftToHex(a.pre.pullFt, cur)), rng));
      pre.push(...evs);
      cur = applyEvents(cur, evs);
    }
    const rest = abilityEvents(cur, cur.combatants[actor.id] as Combatant, { ...a, pre: undefined }, targetId, targetHex, rng, opt, cross);
    return rest.length ? [...pre, ...rest] : pre;
  }
  let foes = foesOf(state, actor);
  // Görev OYUNCU-HEDEF-DOST: onaylı hedef (`crossSide`) tarafından bağımsız (SRD yetenekleri "a creature/target"); yoksa düşmanlar.
  if (targetId) foes = cross ? Object.values(state.combatants).filter((o) => o.id === targetId && o.id !== actor.id && o.hp > 0 && !!o.pos && isTargetable(o) && canSee(state, actor, o))
    : foes.filter((f) => f.id === targetId);
  if (a.waterOnly && !isUnderwater(state, actor)) return [];
  switch (a.kind) {
    case 'strike': {
      if (a.moveOnly) {
        // Charge / Aquatic Charge: hızın yarısı (ya da tamamı) kadar bir düşmana doğru (saldırı yok).
        const budget = a.fullMove ? -actor.speed : 0;
        return pounceMove({ ...state, combatants: { ...state.combatants, [actor.id]: { ...actor, movementUsed: budget } } }, { ...actor, movementUsed: budget }, foes, rng, true);
      }
      if (a.afterBloodiedHit && !foes.some((f) => f.hp <= f.maxHp / 2)) return [];
      return k19Legendary(state, actor, { ...a, kind: 'strike', alt: a.alt ?? a.attack } as LegendaryAction, foes, rng);
    }
    case 'save': {
      if (a.needsCondition) foes = foes.filter((f) => f.conditions.includes(a.needsCondition as string) && hexToFt(uzak166(state, f, actor), state) <= (a.rangeFt ?? 5));
      // Kural sürümü 139: başarılı kurtarmadan sonra bu kaynağın bu yeteneğine bağışık olan seçilmez.
      const bagisik = a.basariBagisik && basariBagisikOn(state) ? basariBagisikId(actor.id, a.id) : null;
      if (bagisik) foes = foes.filter((f) => !(f.effects ?? []).some((e) => e.id === bagisik));
      if (a.attackBonus !== undefined) return attackLike(state, actor, a, foes, rng);
      let pre: BattleEvent[] = [];
      let cur = state;
      if (a.leapFt || a.trample) {
        // Bulette Leap / Trampling Charge: hedefin yanına sıçrar (5 ft hareket) ya da fırsat saldırısız koşar; varışta save.
        const t = foes.find((f) => hexToFt(uzak166(state, f, actor), state) <= (a.leapFt ?? actor.speed) + 5);
        if (!t) return [];
        // MESAFE-GOVDE-3 (169+ ince ızgara): varış hedefin gövdesinin yanında, kendi gövdesi sığacak biçimde; zaten yanındaysa yerinde.
        const spot = govde169On(state) ? (adjacentFt(uzak166(state, t, actor), state) ? undefined : yanindaYer169(state, actor, t, (h) => terrainAt(state, h).movement === 'normal') ?? undefined)
          : ring(hexOf(t), 1, { cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 })
          .filter((h) => !occupantAt(state, h, actor.id) && terrainAt(state, h).movement === 'normal').sort((x, y) => distance(x, hexOf(actor)) - distance(y, hexOf(actor)))[0];
        if (spot && distance(spot, hexOf(actor)) > 0) { pre = [{ type: 'teleported', actorId: actor.id, from: hexOf(actor), to: spot, label: a.tr }]; cur = applyEvents(state, pre); }
        foes = [t];
      }
      const me = cur.combatants[actor.id] as Combatant;
      const spec = { ...a, kind: 'save', ...(a.noHalf ? { half: false } : {}) } as LegendaryAction;
      if (a.sleepUnder !== undefined) {
        const t = foes.find((f) => hexToFt(uzak166(cur, f, me), cur) <= (a.rangeFt ?? 60));
        if (!t) return [];
        if (t.hp <= a.sleepUnder) {
          const ev = saveEffect(t, 'srdK19', `${a.tr}`, a.save as 'wis', a.dc ?? 15, rng);
          const failed = ev.type === 'map_effect' && ev.roll && !ev.roll.success;
          return [ev, ...(failed ? [{ type: 'effect_added', targetId: t.id, effect: { id: `mab:${me.id}:${a.id}`, name: a.tr, sourceId: me.id, grants: ['Unconscious'], breakOnDamage: true, until: state.round + 600 } } as BattleEvent] : [])];
        }
      }
      const out = [...pre, ...legendarySave(cur, me, spec, foes, rng)];
      if (out.length === pre.length) return [];
      if (bagisik) {
        for (const e of out.slice(pre.length)) {
          if (e.type !== 'save_resolved' || !e.success) continue;
          out.push({ type: 'effect_added', targetId: e.targetId, effect: { id: bagisik, name: `${a.tr}: bağışık`, sourceId: me.id, until: state.round + 14400 } } as BattleEvent);
        }
      }
      // Petrifying Gaze: ilk başarısızlık Restrained + tekrar save, ikinci Petrified (cockatrice biçimi; `durations.ts`).
      if (a.escalate) {
        for (const e of out) {
          if (e.type !== 'save_resolved' || e.success) continue;
          out.push(timedCondition(applyEvents(state, out), e.targetId, { condition: 'Restrained', saveEnds: { ability: a.save as 'con', dc: a.dc ?? 13 }, maxRounds: 1, escalate: { condition: a.escalate, rounds: 14400 } } as never, me.id, a.tr));
        }
        return out.filter((e) => !(e.type === 'effect_added' && e.effect.id.startsWith(`leg:${me.id}:${a.id}`)));
      }
      if (a.pushOnSave) for (const e of [...out]) if (e.type === 'save_resolved' && e.success && cur.combatants[e.targetId]) out.push(...pushOne(cur, me, cur.combatants[e.targetId] as Combatant, 1, rng));
      if (a.untilEscape || a.breakOnDamage) {
        return out.map((e) => (e.type === 'effect_added' && e.effect.id.startsWith(`leg:${me.id}:${a.id}`)
          ? { ...e, effect: { ...e.effect, ...(a.untilEscape ? { until: state.round + 600, ...(a.grappleDc ? { escapeCheck: { dc: a.grappleDc, skills: ['athletics', 'acrobatics'] } } : {}) } : {}), ...(a.breakOnDamage ? { breakOnDamage: true } : {}) } as ActiveEffect }
          : e));
      }
      return out;
    }
    case 'teleport': {
      if (a.nearTree && !ayak169(state, actor).some((h) => treeNear(state, h))) return [];
      // Kuyruk A2 (sürüm 30+): Tree Stride (SRD): 60 ft içindeki İKİNCİ bir ağacın 5 ft yakınındaki boş altıgene; düşmana en
      // yakın olan. Eskiden efsanevi ışınlanmanın "varışta 2+ düşman" kuralı kullanılıyordu (tek düşmanda hiç çalışmıyordu).
      if (a.nearTree && ruleVersion(state) >= 30) return treeStride(state, actor, a, foes);
      return legendaryTeleport(state, actor, { ...a, kind: 'teleport', ...(a.toward ? { burst: { radiusFt: 5, dice: '0', type: 'force', at: 'dest' } } : {}) } as LegendaryAction, foes, rng)
        .filter((e) => e.type === 'teleported');
    }
    case 'buff': {
      if (a.self) {
        if (a.toggle && actor.effects?.some((e) => e.id === `mab:${actor.id}:${a.id}`)) return [{ type: 'effect_ended', targetId: actor.id, effectId: `mab:${actor.id}:${a.id}`, name: a.tr, reason: 'used' }];
        return [{ type: 'effect_added', targetId: actor.id, effect: { id: `mab:${actor.id}:${a.id}`, name: a.tr, sourceId: actor.id, ...(a.grants ? { grants: a.grants } : {}),
          ...(a.breakOnAct ? { breakOnAct: true } : {}), ...(a.light ? { light: a.light } : {}), until: state.round + (a.toggle ? 6000 : 100) } as ActiveEffect }];
      }
      // War Cry: kendisi ya da görülen bir dost: geçici HP ve saldırılarda avantaj (sonraki turunun başına dek).
      const allies = Object.values(state.combatants).filter((c) => c.side === actor.side && c.hp > 0 && c.pos && hexToFt(uzak166(state, c, actor), state) <= (a.rangeFt ?? 60))
        .sort((x, y) => (targetId ? Number(y.id === targetId) - Number(x.id === targetId) : x.hp / x.maxHp - y.hp / y.maxHp));
      const t = allies[0];
      if (!t) return [];
      const hp = rollDice(a.tempHp ?? '2d10', rollTag(rng, { by: actor.id })).total;
      return [{ type: 'temp_hp', targetId: t.id, amount: hp, label: a.tr },
        ...(a.attackAdv ? [{ type: 'effect_added', targetId: t.id, effect: { id: `mab:${actor.id}:${a.id}`, name: a.tr, sourceId: actor.id, attackAdv: true, untilSourceTurn: true, until: state.round + 1 } } as BattleEvent] : [])];
    }
    case 'grant': {
      if (a.jumpFt) {
        const t = foes[0];
        if (!t) return [];
        const r = Math.floor(ftToHex(a.jumpFt, state));
        const spot = govde169On(state) ? yanindaYer169(state, actor, t, (h) => terrainAt(state, h).movement === 'normal', (h) => distance(h, hexOf(actor)) <= r)
          : ring(hexOf(t), 1, { cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 })
          .filter((h) => distance(h, hexOf(actor)) <= r && !occupantAt(state, h, actor.id) && terrainAt(state, h).movement === 'normal')[0];
        return spot && !adjacentFt(uzak166(state, t, actor), state) ? [{ type: 'teleported', actorId: actor.id, from: hexOf(actor), to: spot, label: a.tr, cost: 2 }] : [];
      }
      // Görev WS92 (92+; SRD Seahorse/Giant Seahorse Bubble Dash): yalnız bu hareket fırsat saldırısız, turun hareketinden düşmez.
      if (a.swimDash && ws92On(state)) return swimDashEvents(state, actor, a.swimDash, foesOf(state, actor), targetHex, rng);
      const out: BattleEvent[] = [];
      const want = opt ? [opt] : a.grant ?? [];
      if (a.dimOnly && !(state.map && hasDarkness(state))) return [];
      if (want.includes('dash')) out.push({ type: 'dashed', actorId: actor.id });
      if (want.includes('disengage') || a.fullMoveNoOA) out.push({ type: 'disengaged', actorId: actor.id });
      if (want.includes('hide') && (want.length === 1 || opt === 'hide')) {
        const r = executeHide(applyEvents(state, out), actor, rng);
        if (r.ok) out.push(...r.events.filter((e) => e.type !== 'action_used'));
      }
      return out;
    }
    case 'heal': {
      // Consume Life: 5 ft içindeki 0 HP'deki canlı: CON save; başarısızsa ölür, wisp 3d6 HP kazanır.
      const t = Object.values(state.combatants).find((c) => c.id !== actor.id && c.hp <= 0 && c.life !== 'dead' && c.pos && adjacentFt(uzak166(state, c, actor), state)
        && !['undead', 'construct'].includes(c.creatureType ?? ''));
      if (!t) return [];
      const ev = saveEffect(t, 'srdK19', a.tr, a.save as 'con', a.dc ?? 10, rng);
      if (!(ev.type === 'map_effect' && ev.roll && !ev.roll.success)) return [ev];
      const amount = Math.min(actor.maxHp - actor.hp, rollDice(a.healDice ?? '3d6', rollTag(rng, { by: actor.id })).total);
      return [ev, damageEffect(t, 'srdK19', `${a.tr}: ölüm`, { dice: String(t.maxHp), type: 'necrotic' }, rng),
        ...(amount > 0 ? [{ type: 'healed', actorId: actor.id, targetId: actor.id, label: a.tr, amount, targetHpAfter: actor.hp + amount } as BattleEvent] : [])];
    }
    case 'pull': {
      // Reel: Restrained/Grappled hedefi düz çizgide kendine çeker.
      // Görev METIN-DUZELT PR B (201+): kartında koşul yazmayan çekme (Kongark: Gravity Pull) menzildeki her düşmana.
      const kosul = a.needsCondition ?? (metinDuzelt2On(state) ? null : 'Restrained');
      const t = Object.values(state.combatants).find((c) => (c.side !== actor.side || (cross && c.id === targetId)) && c.id !== actor.id && c.hp > 0 && c.pos && (kosul === null ? isTargetable(c) && canSee(state, actor, c) : c.conditions.includes(kosul))
        && hexToFt(uzak166(state, c, actor), state) <= (a.rangeFt ?? 30) && !adjacentFt(uzak166(state, c, actor), state) && (!targetId || c.id === targetId));
      if (!t) return [];
      return pullToward(state, actor, t, Math.floor(ftToHex(a.pullFt ?? 25, state)), rng);
    }
    case 'drop': {
      // Swoop: yakaladığı yaratığı yarım uçuş hızı yüksekliğinden bırakır (SRD düşme hasarı 1d6/10 ft, Prone; yakalama biter).
      const t = Object.values(state.combatants).find((c) => c.hp > 0 && c.conditions.includes('Grappled') && c.grapple?.by === actor.id);
      if (!t) return [];
      const ft = Math.floor((actor.fly ?? 0) / 2);
      const dice = `${Math.max(1, Math.min(20, Math.floor(ft / 10)))}d6`;
      return [{ ...damageEffect(t, 'srdK19', `${a.tr}: ${ft} ft düşüş`, { dice, type: 'bludgeoning' }, rng), removeCondition: 'Grappled' } as BattleEvent,
        { type: 'map_effect', rule: 'srdK19', targetId: t.id, text: `${a.tr}: Prone`, addCondition: 'Prone' }];
    }
    case 'swallow': return swallowEvents(state, actor, a, rng, cross ? targetId : undefined);
    case 'gemImza': return gemImzaEvents(state, actor);
    case 'summon': return summonEvents(state, actor, a);
    case 'spell': {
      const alt = a.alternatif?.find((x) => x.spell === opt);
      if (alt && ruleVersion(state) >= TABAN_VERSION) return hellfireAlt(state, actor, a, alt, foes, targetHex, rng);
      const list = a.spells ?? (a.spell ? [a.spell] : []);
      const pick = opt && list.includes(opt) ? [opt] : list;
      const targets = a.self ? [actor] : a.ally ? Object.values(state.combatants).filter((c) => c.side === actor.side && c.hp > 0 && c.pos && (!targetId || c.id === targetId))
        .sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp) : foes;
      for (const sp of pick) {
        for (const t of targets) {
          for (const how of [targetHex ? { targetHex } : { targetId: t.id }, { targetHex: hexOf(t) }]) {
            const yap = () => castWithoutAction(state, actor, sp, how, rng, { ...(a.level ? { level: a.level } : {}), ...(a.dc ? { dc: a.dc } : {}) });
            // Görev YZ-HIZ: yapay zekâ denemesinde (sabit zar) dostuna save attıran yer aşağıda zaten atlanır: yapım yarıda kesilir.
            const evs = rng === YARIM && !cross && !a.ally && !a.self ? alanSuzgeci((e) => e.some((c) => c.side === actor.side), yap) : yap();
            if (!evs) continue;
            if (!cross && !a.ally && !a.self && evs.some((e) => e.type === 'save_resolved' && state.combatants[e.targetId]?.side === actor.side)) continue;
            if (!a.twice) return evs;
            // Hellfire Spellcasting: ikinci Fireball (ikinci en iyi hedefe).
            const after = applyEvents(state, evs);
            const second = foesOf(after, after.combatants[actor.id] as Combatant).find((f) => f.id !== t.id) ?? t;
            const evs2 = castWithoutAction(after, after.combatants[actor.id] as Combatant, sp, { targetHex: hexOf(second) }, rng, { ...(a.level ? { level: a.level } : {}), ...(a.dc ? { dc: a.dc } : {}) });
            return [...evs, ...(evs2 ?? [])];
          }
        }
      }
      return [];
    }
    case 'resize': {
      // Görev KATALOG-GUC-TAM (109): Size Shift: boyut seçeneği; gövde şu anki çapada sığmalı; turda `perTurn` kez.
      const to = (opt ?? '') as Combatant['size'];
      if (resizeProblem(state, actor, a, opt)) return [];
      return [{ type: 'trait_turn', actorId: actor.id, trait: `mab:${a.id}`, key: `${turnKey(state)}#${resizeUsed(state, actor, a) + 1}` },
        { type: 'effect_added', targetId: actor.id, effect: { id: `k109:size:${actor.id}`, name: `${a.tr}: ${to}`, sourceId: actor.id, k109: { sizeTo: to } } as ActiveEffect }];
    }
    case 'ethereal': {
      // Ethereal Jaunt / Stride / Etherealness: Ethereal düzleme geçer (hedef alınmaz) ya da geri döner.
      const cur = actor.effects?.find((e) => e.id === `mab:${actor.id}:ethereal`);
      return cur ? [{ type: 'effect_ended', targetId: actor.id, effectId: cur.id, name: a.tr, reason: 'used' }]
        : [{ type: 'effect_added', targetId: actor.id, effect: { id: `mab:${actor.id}:ethereal`, name: a.tr, sourceId: actor.id, ethereal: true, until: state.round + 600 } as ActiveEffect }];
    }
    default:
      return [];
  }
}

/** Saldırı zarlı yetenek (Storm Bolt): 174+ önce Sanctuary türü koruma; yeni hedef menzildeki başka düşman. */
function attackLike(state: BattleState, actor: Combatant, a: MonsterAbility, foes: Combatant[], rng: Rng): BattleEvent[] {
  const menzilde = (list: Combatant[]) => list.filter((f) => hexToFt(uzak166(state, f, actor), state) <= (a.rangeFt ?? 120));
  const t = menzilde(foes)[0];
  if (!t) return [];
  return korumaliVurus(state, actor.id, t.id, rng, (id, z) => boltEvents(actor, a, state.combatants[id] as Combatant, z), { adaylar: menzilde(foesOf(state, actor)).map((f) => f.id) });
}

/** Menzilli saldırı zarı: isabette hasar ve Large ya da küçükse Prone. */
function boltEvents(actor: Combatant, a: MonsterAbility, t: Combatant, rng: Rng): BattleEvent[] {
  const d = rollDie(20, rollTag(rng, { by: actor.id, kind: 'attack' }));
  const hit = d === 20 || (d !== 1 && d + (a.attackBonus ?? 0) >= t.ac);
  if (!hit) return [{ type: 'map_note', text: `${actor.name} → ${t.name}: ${a.tr} d20 ${d} + ${a.attackBonus} → ıska.` }];
  return [damageEffect(t, 'srdK19', `${a.tr}: d20 ${d} + ${a.attackBonus} → isabet`, { dice: d === 20 ? (a.damage ?? '1d6').replace(/^(\d+)d/, (_, n: string) => `${Number(n) * 2}d`) : a.damage ?? '1d6', type: a.damageType ?? 'thunder' }, rng),
    ...((a.conditions ?? []).includes('Prone') && !['H', 'G'].includes(t.size ?? 'M') ? [{ type: 'map_effect', rule: 'srdK19', targetId: t.id, text: `${a.tr}: Prone`, addCondition: 'Prone' } as BattleEvent] : [])];
}

function pushOne(s: BattleState, src: Combatant, t: Combatant, hexes: number, rng: Rng): BattleEvent[] {
  // Kuyruk K53: sürüm 24+ tek zorla hareket girişi (varış kuralları, çarpma).
  if (ruleVersion(s) >= MOTION_VERSION && src.pos) return forcedMove(s, t.id, 'push', hexToFt(hexes, s), 'srdK19', rng, { origin: src.pos });
  let at = hexOf(t);
  const size = { cols: s.map?.tiles[0]?.length ?? 0, rows: s.map?.tiles.length ?? 0 };
  for (let i = 0; i < hexes; i++) {
    const n = ring(at, 1, size).filter((h) => distance(h, hexOf(src)) > distance(at, hexOf(src)) && !occupantAt(s, h, t.id) && terrainAt(s, h).movement === 'normal')[0];
    if (!n) break;
    at = n;
  }
  return at === hexOf(t) ? [] : [{ type: 'pushed', targetId: t.id, from: hexOf(t), to: at, by: 'srdK19' }];
}

function pullToward(s: BattleState, src: Combatant, t: Combatant, hexes: number, rng: Rng): BattleEvent[] {
  if (ruleVersion(s) >= MOTION_VERSION && src.pos) return forcedMove(s, t.id, 'pull', hexToFt(hexes, s), 'srdK19', rng, { origin: src.pos });
  let at = hexOf(t);
  const size = { cols: s.map?.tiles[0]?.length ?? 0, rows: s.map?.tiles.length ?? 0 };
  for (let i = 0; i < hexes; i++) {
    if (adjacentFt(distance(at, hexOf(src)), s)) break;
    const n = ring(at, 1, size).filter((h) => distance(h, hexOf(src)) < distance(at, hexOf(src)) && !occupantAt(s, h, t.id) && terrainAt(s, h).movement !== 'blocked')[0];
    if (!n) break;
    at = n;
  }
  return at === hexOf(t) ? [] : [{ type: 'pushed', targetId: t.id, from: hexOf(t), to: at, by: 'srdK19' }];
}

const treeNear = (s: BattleState, h: Offset) => [h, ...ring(h, 1, { cols: s.map?.tiles[0]?.length ?? 0, rows: s.map?.tiles.length ?? 0 })]
  .some((x) => /ağaç|tree|orman/i.test(terrainAt(s, x).name ?? ''));

/** Kuyruk A2: Tree Stride varışı: başlangıçtaki ağaçlardan başka bir ağaca bitişik, boş, normal zemin; düşmana en yakın. */
function treeStride(state: BattleState, actor: Combatant, a: MonsterAbility, foes: Combatant[]): BattleEvent[] {
  if (!state.map || !actor.pos) return [];
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const isTree = (h: Offset) => /ağaç|tree|orman/i.test(terrainAt(state, h).name ?? '');
  const from = hexOf(actor);
  // MESAFE-GOVDE-3 (169+ ince ızgara): başlangıç ve varış ağaca gövdeden bitişik, varışta gövde sığar, uzaklık gövdeden.
  const g169 = govde169On(state);
  const cevre = (at: Offset) => (g169 ? cevre166(state, actor, at, 1, size) : [at, ...ring(at, 1, size)]);
  const startTrees = new Set(cevre(from).filter(isTree).map((h) => `${h.col},${h.row}`));
  const r = Math.floor(ftToHex(a.ft ?? 60, state));
  const cand: Offset[] = [];
  for (let row = 0; row < size.rows; row++) for (let col = 0; col < size.cols; col++) {
    const h = { col, row };
    if (distance(h, from) > r || distance(h, from) === 0 || occupantAt(state, h, actor.id) || terrainAt(state, h).movement !== 'normal') continue;
    if (g169 && !govdeSigar169(state, actor, h, (x) => terrainAt(state, x).movement === 'normal')) continue;
    if ((g169 ? cevre(h) : ring(h, 1, size)).some((t) => isTree(t) && !startTrees.has(`${t.col},${t.row}`) && distance(t, from) <= r)) cand.push(h);
  }
  if (!cand.length) return [];
  const score = (h: Offset) => (foes.length ? Math.min(...foes.map((f) => uzak169(state, f, { ...actor, pos: h }))) : 0);
  const to = cand.sort((x, y) => score(x) - score(y) || x.row - y.row || x.col - y.col)[0] as Offset;
  return [{ type: 'teleported', actorId: actor.id, from, to, label: a.tr }];
}

/**
 * Yutma (SRD Swallow): yakaladığı (küçük ya da Large ve altı) hedef save; başarısızsa yutulur: Blinded + Restrained, hedef
 * alınamaz (tam siper), yutanın her tur başında asit (ve Remorhaz'da ateş) hasarı; yutan bir turda `escapeDamage`
 * hasar alırsa CON save'i (DC) başarısızsa kusar; yutan ölünce çıkar (`swallowCleanup`).
 */
function swallowEvents(state: BattleState, actor: Combatant, a: MonsterAbility, rng: Rng, /** Görev OYUNCU-HEDEF-DOST: onaylı hedef (dost da). */ allyId?: string): BattleEvent[] {
  const big = a.small ? ['L', 'H', 'G'] : ['H', 'G'];
  const fits = (sz: string | undefined) => (a.maxSize ? SIZE_ORDER.indexOf(sz ?? 'M') <= SIZE_ORDER.indexOf(a.maxSize) : !big.includes(sz ?? 'M'));
  const t = Object.values(state.combatants).find((c) => c.hp > 0 && (allyId ? c.id === allyId : c.side !== actor.side) && c.grapple?.by === actor.id && fits(c.size)
    && !c.effects?.some((e) => e.swallowedBy));
  if (!t) return [];
  // Görev WS92 (92+): Giant Toad bir seferde tek yaratık yutar (midesi dolu: yetenek boşa gitmez, kullanılamaz).
  const v92 = ws92On(state);
  if (v92 && a.single && Object.values(state.combatants).some((c) => c.hp > 0 && insideEffect(c)?.swallowedBy === actor.id && !insideEffect(c)?.swallow?.corpse)) return [];
  // Görev D1 (86+ veri): kurtarmasız yutma (Giant Frog/Toad SRD: "swallows a … target it is grappling").
  const pre: BattleEvent[] = [];
  if (a.save) {
    const ev = saveEffect(t, 'srdK19', a.tr, a.save as 'str', a.dc ?? 15, rng);
    if (!(ev.type === 'map_effect' && ev.roll && !ev.roll.success)) return [ev];
    pre.push(ev);
  }
  // Görev WS92 (92+): yakalama biter (`grapple` alanı da), yutulan midede (`inside`: konum yutanınki, Total Cover), yutan
  // `blocks` saldırılarını kullanamaz, biçimi (Wild Shape/Polymorph) biterse bırakır (`form`).
  const grab: BattleEvent[] = v92
    ? [...(t.grapple ? [{ type: 'grapple_ended', targetId: t.id, reason: a.tr } as BattleEvent] : []),
      { type: 'map_effect', rule: 'srdK19', targetId: t.id, text: `${a.tr}: ${actor.name} yuttu`, swallowLog: 'swallowed' }]
    : [{ type: 'map_effect', rule: 'srdK19', targetId: t.id, text: `${a.tr}: yutuldu`, removeCondition: 'Grappled' }];
  return [...pre, ...grab,
    { type: 'effect_added', targetId: t.id, effect: { id: `swallow:${actor.id}:${t.id}`, name: `${a.tr} (${actor.name})`, sourceId: actor.id, swallowedBy: actor.id,
      grants: ['Blinded', 'Restrained'], until: state.round + 6000, swallow: { dice: a.dice ?? '2d6', type: a.type ?? 'acid', ...(a.dice2 ? { dice2: a.dice2, type2: a.type2 } : {}), escapeDamage: a.escapeDamage ?? 30, escapeDc: a.escapeDc ?? 15,
        ...(a.at ? { at: a.at } : {}), ...(a.disgorge ? { disgorge: true, since: state.round } : {}),
        ...(v92 ? { inside: true, ...(a.blocks?.length ? { blocks: [...a.blocks] } : {}), ...(actor.shape ? { form: formMonsterId(actor) } : {}) } : {}) } } as ActiveEffect }];
}
const SIZE_ORDER = ['T', 'S', 'M', 'L', 'H', 'G'];

/**
 * Görev WS92: Bubble Dash: yüzme hızı (ya da yarısı) kadar fırsat saldırısız hareket. Hedef altıgen verildiyse oraya (bütçe
 * içindeyse), yoksa düşmanlardan en uzak boş altıgene. Hareket turun hareketinden düşmez (`moved.free`).
 */
function swimDashEvents(state: BattleState, actor: Combatant, kind: 'full' | 'half', foes: Combatant[], to: Offset | undefined, rng: Rng): BattleEvent[] {
  if (!state.map || !actor.pos || !actor.swimFt) return [];
  const budget = Math.floor(ftToHex(actor.swimFt, state) / (kind === 'half' ? 2 : 1));
  if (budget <= 0) return [];
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const costs = costsFrom(actor.pos, size, moveCostFn(state, actor), budget);
  let dest: Offset | null = null;
  if (to && costs.has(`${to.col},${to.row}`) && !occupantAt(state, to, actor.id)) dest = to;
  else {
    let best = -1;
    for (const [key, cost] of costs) {
      if (cost === 0) continue;
      const [col, row] = key.split(',').map(Number) as [number, number];
      const h = { col, row };
      if (occupantAt(state, h, actor.id)) continue;
      const d = foes.length ? Math.min(...foes.map((f) => uzak169(state, f, { ...actor, pos: h }))) : 0;
      if (d > best) { best = d; dest = h; }
    }
  }
  if (!dest) return [];
  const mover = { ...actor, movementUsed: speedHexes(actor, state) - budget, economy: { ...actor.economy, disengaged: true } };
  const r = executeMove({ ...state, combatants: { ...state.combatants, [actor.id]: mover } }, mover, dest, rng);
  return r.ok ? r.events.map((e) => (e.type === 'moved' && e.actorId === actor.id ? { ...e, free: true } : e)) : [];
}

/** Çağırma (Animate Trees, Create Specter): SRD stat bloğuyla yeni savaşçı, sahibinin hemen ardından oynar. */
function summonEvents(state: BattleState, actor: Combatant, a: MonsterAbility, boy?: Combatant['size']): BattleEvent[] {
  if (!a.monster || !state.map) return [];
  let spots: Offset[] = [];
  // Görev MESAFE-GOVDE-3FT (165+ ince ızgara): yer gövdenin dışında ve çağrılanın gövdesi sığacak biçimde (`cagriYeri165.ts`).
  const ince = mesafe165On(state);
  const cagriBoyu = boy ?? getMonster(a.monster).size ?? 'M';
  const duz = (h: Offset) => terrainAt(state, h).movement === 'normal';
  if (a.fromCorpse) {
    const corpse = Object.values(state.combatants).find((c) => c.life === 'dead' && c.creatureType === 'humanoid' && c.pos && withinFt(gap165(state, c, actor), 10, state) && !c.summon);
    if (!corpse) return [];
    spots = [hexOf(corpse), ...ring(hexOf(corpse), 1, { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length })].filter((h) => !occupantAt(state, h));
    if (ince) {
      const gecer = (h: Offset) => terrainAt(state, h).movement !== 'blocked';
      const yerinde = !bodyFitProblem(state, { id: '__cagri', name: a.en, size: cagriBoyu }, hexOf(corpse));
      spots = yerinde ? [hexOf(corpse)] : cagriYerleri165(state, { size: 'T', pos: hexOf(corpse) }, cagriBoyu, 1, 2, gecer);
    }
  } else if (a.adjacent && ince) {
    spots = cagriYerleri165(state, { size: actor.size, pos: hexOf(actor) }, cagriBoyu, a.count ?? 1, adjacentHexes(state), duz);
  } else if (a.adjacent) {
    spots = ring(hexOf(actor), 1, { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length }).filter((h) => !occupantAt(state, h) && terrainAt(state, h).movement === 'normal');
  } else {
    const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
    // 165+ ince ızgara: canlanan ağacın gövdesi (Huge) başka yaratıkla ve öbür ağaçla çakışmaz (ağaç zemini serbest).
    const alinan = new Set<string>();
    const bos = (x: Offset) => !ince || govde165(state, { size: cagriBoyu }, x).every((b) => b.col >= 0 && b.row >= 0 && b.col < size.cols && b.row < size.rows && !alinan.has(`${b.col},${b.row}`) && !occupantAt(state, b));
    for (let row = 0; row < size.rows; row++) for (let col = 0; col < size.cols; col++) {
      const h = { col, row };
      if (hexToFt(uzak166(state, h, actor), state) <= 60 && /ağaç|tree/i.test(terrainAt(state, h).name ?? '')) {
        const n = [h, ...ring(h, 1, size)].find((x) => !occupantAt(state, x) && terrainAt(state, x).movement === 'normal' && !spots.some((y) => y.col === x.col && y.row === x.row) && bos(x));
        if (n) { spots.push(n); if (ince) for (const b of govde165(state, { size: cagriBoyu }, n)) alinan.add(`${b.col},${b.row}`); }
      }
    }
  }
  const out: BattleEvent[] = [];
  const idx = state.order.indexOf(actor.id) + 1;
  for (let k = 0; k < Math.min(a.count ?? 1, spots.length); k++) {
    // Y2: aynı turda ikinci çağrı (Loathsome Limbs iki tur sonunda) aynı kimliği üretmesin (sıra kilitlenirdi).
    let id = `${actor.id}-${a.id}-${state.round}-${k}`;
    for (let n = 2; state.combatants[id] || state.order.includes(id); n++) id = `${actor.id}-${a.id}-${state.round}-${k}-${n}`;
    const base = combatantFromMonster(getMonster(a.monster), { id, name: `${getMonster(a.monster).name} (${actor.name})`, kuralSurumu: state.kuralSurumu ?? 1 });
    const kept = a.onlyAttacks ? base.attacks.filter((x) => a.onlyAttacks?.includes(x.name)) : base.attacks;
    const c: Combatant = { ...base, ...(a.onlyAttacks && kept.length ? { attacks: kept } : {}), side: actor.side, pos: spots[k] as Offset, initiative: actor.initiative,
      summon: { by: actor.id, spellId: `mab:${a.id}`, spell: a.en, level: 0, turn: 'after-owner' } };
    // Görev D2 (88+): çağrılan savaş başındaki gibi canavar özellikleri ve pasifleriyle (etkin yetenekleri yok: `abilitiesOf` `mab:`).
    out.push(...lateSummonEvents(state, { type: 'summoned', ownerId: actor.id, spell: a.en, combatant: c, index: idx + k }));
  }
  return out;
}

// ------------------------------------------------------------------ tur kancaları

/** Tur başı/sonu (canavarın kendi turu): Heat Aura, Barbed Hide, Mucus Cloud, güneş/akan su, yutulanların hasarı, Berserk, Hydra başları. */
export function monsterTurnEvents(state: BattleState, c: Combatant, when: 'start' | 'end', rng: Rng): BattleEvent[] {
  const p = passiveOf(state, c);
  const out: BattleEvent[] = [];
  if (!on(state) || !c.pos) return out;
  if (p && c.hp > 0) {
    for (const t of p.ownerTurn ?? []) {
      if (t.when !== when || (t.underwater && !isUnderwater(state, c))) continue;
      for (const o of Object.values(state.combatants)) {
        if (o.id === c.id || o.hp <= 0 || !o.pos) continue;
        const near = t.grappled ? (o.grapple?.by === c.id || c.grapple?.by === o.id) : hexToFt(uzak166(state, o, c), state) <= (t.radiusFt ?? 5);
        if (!near) continue;
        if (t.save) {
          const ev = saveEffect(o, 'srdK19', t.name ?? 'aura', t.save, t.dc ?? 10, rng);
          out.push(ev);
          if (ev.type === 'map_effect' && ev.roll && !ev.roll.success && t.effect) out.push({ type: 'effect_added', targetId: o.id, effect: { id: `srd19:${c.id}:${t.name}:${o.id}`, name: t.name ?? 'aura', sourceId: c.id, ...t.effect, until: state.round + 600 } as ActiveEffect });
        } else if (t.dice) {
          const ev = damageEffect(o, 'srdK19', t.name ?? `${c.name}`, { dice: t.dice, type: t.type ?? 'fire' }, rng);
          out.push(ev);
          // Görev YAKINDA-SIFIR Tur 7 (136+): Blood Drain (Sülük Anası): emdiği hasarın payı kadar iyileşir.
          const got = ev.type === 'map_effect' ? ev.damage?.applied ?? 0 : 0;
          const cur = applyEvents(state, out).combatants[c.id];
          const amount = t.heal && yakindaOn(state) && cur && cur.hp > 0 ? Math.min(cur.maxHp - cur.hp, Math.floor(got * t.heal)) : 0;
          if (amount > 0 && cur) out.push({ type: 'healed', actorId: c.id, targetId: c.id, label: t.name ?? 'Blood Drain', amount, targetHpAfter: cur.hp + amount });
        }
      }
    }
    const dark = !!state.map && hasDarkness(state);
    if (when === 'start' && p.sunlight && state.map && !dark) out.push(damageEffect(c, 'srdK19', 'Sunlight', { dice: p.sunlight.dice, type: p.sunlight.type }, rng));
    if (when === 'end' && p.runningWater && ayak169(state, c).some((h) => terrainAt(state, h).char === 'R')) out.push(damageEffect(c, 'srdK19', 'Running Water', { dice: p.runningWater.dice, type: p.runningWater.type }, rng));
    // Berserk: Bloodied başlarsa d6 = 6 → çılgın (en yakın yaratığa saldırır; taraf ayrımı yok).
    if (when === 'start' && p.berserk && c.hp <= c.maxHp / 2 && !c.effects?.some((e) => e.berserk)) {
      const d6 = rollDie(6, rollTag(rng, { by: c.id }));
      out.push({ type: 'map_note', text: `${c.name}: Berserk d6 = ${d6}` });
      if (d6 === 6) out.push({ type: 'effect_added', targetId: c.id, effect: { id: `srd19:${c.id}:berserk`, name: 'Berserk', sourceId: c.id, berserk: true, until: state.round + 6000 } as ActiveEffect });
    }
    // Hydra: turunun sonunda ölen her baş için iki baş (son turundan beri ateş hasarı almadıysa), 20 HP.
    if (when === 'end' && p.heads && (c.headsLost ?? 0) > 0 && (c.heads ?? 0) > 0) {
      const grow = c.headsFire ? 0 : 2 * (c.headsLost ?? 0);
      out.push({ type: 'heads_changed', actorId: c.id, heads: (c.heads ?? 0) + grow, lost: 0, fire: false, turnHp: c.headsTurnHp ?? c.hp });
      if (grow > 0 && c.hp < c.maxHp) out.push({ type: 'healed', actorId: c.id, targetId: c.id, label: 'Multiple Heads', amount: Math.min(20, c.maxHp - c.hp), targetHpAfter: Math.min(c.maxHp, c.hp + 20) });
    }
  }
  // Görev WS92 (92+): yutanı ölmüş yutulan kendi turunun başında 5 ft hareketle cesetten Prone çıkar (SRD "can escape from
  // the corpse using 5 feet of movement, exiting with the Prone condition"; ⚠ çıkış kendiliğinden).
  const corpse = insideEffect(c);
  if (when === 'start' && c.hp > 0 && corpse?.swallow?.corpse) {
    out.push({ type: 'effect_ended', targetId: c.id, effectId: corpse.id, name: corpse.name, reason: 'expired' },
      { type: 'map_effect', rule: 'srdK19', targetId: c.id, text: 'Cesetten çıktı (5 ft, Prone)', addCondition: 'Prone', burnMove: costHexes(5, state), swallowLog: 'exited' });
  }
  // Yutulanlar: yutanın tur başında hasar (Görev D1, 86+ veri: `at: 'end'` tur sonunda; Giant Frog `disgorge`: yutulduğu
  // turdan sonraki ilk tur sonunda bir kez, ölmezse kusulur ve Prone).
  if (c.hp > 0) {
    for (const o of Object.values(state.combatants)) {
      const sw0 = o.effects?.find((e) => e.swallowedBy === c.id);
      const sw = sw0?.swallow;
      if (!sw0 || !sw || o.hp <= 0 || (sw.at ?? 'start') !== when) continue;
      if (sw.disgorge && state.round <= (sw.since ?? 0)) continue;
      const dmg: BattleEvent[] = [damageEffect(o, 'srdK19', `${c.name}: mide`, { dice: sw.dice, type: sw.type }, rng)];
      if (sw.dice2) dmg.push(damageEffect(o, 'srdK19', `${c.name}: mide`, { dice: sw.dice2, type: sw.type2 ?? 'fire' }, rng));
      out.push(...dmg);
      if (sw.disgorge && (applyEvents(state, dmg).combatants[o.id]?.hp ?? 0) > 0) {
        out.push({ type: 'effect_ended', targetId: o.id, effectId: sw0.id, name: sw0.name, reason: 'expired' }, { type: 'map_effect', rule: 'srdK19', targetId: o.id, text: 'Kusuldu (Prone)', addCondition: 'Prone', ...(sw.inside ? { swallowLog: 'disgorged' as const } : {}) });
      }
    }
  }
  return out;
}

/**
 * Her turun sonunda (kimin turu olursa olsun; SRD "on a single turn", "ends any turn"): Troll Loathsome Limbs (Bloodied
 * ve o turda 15+ hasar: uzuv kopar, Troll Limb, 1 Exhaustion) ve tur başı HP'sinin sıfırlanması (Hydra, Troll).
 */
export function anyTurnEndEvents(state: BattleState): BattleEvent[] {
  if (!on(state)) return [];
  const out: BattleEvent[] = [];
  for (const c of Object.values(state.combatants)) {
    const p = passiveOf(state, c);
    if (!p || (!p.heads && !p.loathsomeLimbs) || c.hp <= 0) continue;
    if (p.loathsomeLimbs && c.hp <= c.maxHp / 2 && (c.headsTurnHp ?? c.maxHp) - c.hp >= p.loathsomeLimbs.slashing && (c.resources?.['mab:loathsome-limbs'] ?? 0) > 0) {
      const limb = summonEvents(state, c, { id: 'loathsome-limbs', en: 'Loathsome Limbs', tr: 'İğrenç Uzuvlar', cost: 'action', kind: 'summon', monster: 'troll-limb', count: 1, adjacent: true } as MonsterAbility);
      out.push({ type: 'feature_used', actorId: c.id, feature: 'mab:loathsome-limbs', remaining: (c.resources?.['mab:loathsome-limbs'] ?? 1) - 1 }, ...limb,
        { type: 'exhaustion_changed', targetId: c.id, level: Math.min(6, (c.exhaustion ?? 0) + 1), reason: 'Loathsome Limbs' });
    }
    // Hydra Multiple Heads: bir turda 25+ hasar → bir baş ölür; hiç baş kalmazsa ölür.
    const lose = p.heads && (c.headsTurnHp ?? c.hp) - c.hp >= 25 ? 1 : 0;
    const heads = Math.max(0, (c.heads ?? p.heads ?? 0) - lose);
    out.push({ type: 'heads_changed', actorId: c.id, heads, lost: (c.headsLost ?? 0) + lose, fire: !!c.headsFire, turnHp: c.hp });
    if (p.heads && heads === 0) out.push(damageEffect(c, 'srdK19', 'Multiple Heads: bütün başlar öldü', { dice: String(c.hp + c.maxHp), type: 'force' }, rngZero));
  }
  return out;
}

/**
 * Komut sonu: ölüm patlaması (Death Burst / Death Throes, bir kez), yutan ölünce yutulanlar çıkar (Prone), yutan bir
 * turda çok hasar alınca kusar, Hydra baş kaybı (bir turda 25+ hasar), Misty Escape (0 HP'de sis olup kaçar).
 */
export function monsterAfterEvents(state: BattleState, rng: Rng, cmdEvents: BattleEvent[] = []): BattleEvent[] {
  // Ölüm patlaması savaşı bitiren son vuruşta da olur (SRD: öldüğünde patlar).
  if (!on(state) || (state.status !== 'active' && state.status !== 'finished')) return [];
  const out: BattleEvent[] = [];
  let cur = state;
  for (const c of Object.values(state.combatants)) {
    const p = passiveOf(state, c);
    if (p?.deathBurst && c.hp <= 0 && !c.burstDone && c.pos) {
      const b = p.deathBurst;
      const fake: Combatant = { ...c, hp: 1 };
      const ev = [{ type: 'burst_done', actorId: c.id } as BattleEvent,
        ...legendarySave(cur, fake, { id: 'death-burst', tr: 'Ölüm Patlaması', en: 'Death Burst', kind: 'save', save: b.save, dc: b.dc, damage: b.dice, damageType: b.type, half: b.half,
          conditions: b.conditions, area: { shape: 'emanation', sizeFt: b.radiusFt, origin: 'self' } }, Object.values(cur.combatants).filter((o) => o.id !== c.id && o.hp > 0), rng)];
      if (b.dice2) ev.push(...legendarySave(cur, fake, { id: 'death-burst-2', tr: 'Ölüm Patlaması', en: 'Death Burst', kind: 'save', save: b.save, dc: b.dc, damage: b.dice2, damageType: b.type2, half: b.half,
        area: { shape: 'emanation', sizeFt: b.radiusFt, origin: 'self' } }, Object.values(cur.combatants).filter((o) => o.id !== c.id && o.hp > 0), rng));
      out.push(...ev); cur = applyEvents(cur, ev);
    }
    if (p?.mistyEscape && c.hp <= 0 && !c.summon?.gone && c.life !== 'dead') {
      const ev: BattleEvent[] = [{ type: 'map_note', text: `${c.name}: Misty Escape — sis olup dinlenme yerine kaçtı.` }, { type: 'summon_vanished', id: c.id, reason: 'fled' } as unknown as BattleEvent];
      out.push(...ev); cur = applyEvents(cur, ev);
    }
  }
  // Sphinx of Valor Roar: kükremeler sırayla (First → Second → Third); kullanılınca sıradakinin kilidi açılır.
  for (const c of Object.values(cur.combatants)) {
    const seq = passiveOf(cur, c)?.roarSequence;
    if (!seq || c.hp <= 0) continue;
    const idx = seq.map((n) => c.attacks.findIndex((a) => a.name === n));
    const stage = c.resources?.['mab:roar'] ?? 0;
    const usedNow = idx[stage] !== undefined && idx[stage]! >= 0 && c.rechargeUsed.includes(idx[stage]!);
    if (usedNow && stage + 1 < seq.length) {
      const ev: BattleEvent[] = [{ type: 'feature_used', actorId: c.id, feature: 'mab:roar', remaining: stage + 1 },
        { type: 'recharge_rolled', actorId: c.id, attackIndex: idx[stage + 1]!, d6: 0, recharged: true }];
      out.push(...ev); cur = applyEvents(cur, ev);
    }
  }
  // Ochre Jelly / Black Pudding Split (tepki): Large ya da Medium ve 10+ HP iken Bloodied olur ya da Lightning/Slashing
  // hasar alırsa iki küçük jöleye bölünür (HP paylaşılır; yeni jöle kendi inisiyatifinde, burada sahibinin ardından).
  for (const c of Object.values(cur.combatants)) {
    if (!passiveOf(cur, c)?.split || c.hp < 10 || !['L', 'M'].includes(c.size ?? 'M') || c.economy.reaction || isIncapacitatedNow(c)) continue;
    let dmg = 0; let typed = false;
    for (const e of cmdEvents) {
      if (e.type === 'attack_resolved' && e.targetId === c.id && e.hit) { dmg += e.appliedDamage ?? 0; typed ||= ['slashing', 'lightning'].includes((e.damageType ?? '').toLowerCase()); }
      if (e.type === 'save_resolved' && e.targetId === c.id) { dmg += e.appliedDamage; typed ||= ['slashing', 'lightning'].includes(e.damageType.toLowerCase()); }
      if (e.type === 'map_effect' && e.targetId === c.id && e.damage) { dmg += e.damage.applied; typed ||= ['slashing', 'lightning'].includes(e.damage.type.toLowerCase()); }
    }
    const becameBloodied = dmg > 0 && c.hp <= c.maxHp / 2 && c.hp + dmg > c.maxHp / 2;
    if (!(typed || becameBloodied)) continue;
    const half = Math.floor(c.hp / 2);
    const smaller = c.size === 'L' ? 'M' : 'S';
    const twin = summonEvents(cur, c, { id: 'split', en: 'Split', tr: 'Bölünme', cost: 'action', kind: 'summon', monster: canavarKimligi(c), count: 1, adjacent: true } as MonsterAbility, smaller)
      .map((e) => (e.type === 'summoned' ? { ...e, combatant: { ...e.combatant, hp: half, maxHp: half, size: smaller, summon: undefined, name: `${c.name} (bölünmüş)` } } as BattleEvent : e));
    if (!twin.length) continue;
    const ev: BattleEvent[] = [{ type: 'reaction_used', actorId: c.id, reaction: 'split', name: 'Split', trigger: 'damaged' as never },
      { type: 'map_effect', rule: 'srdK19', targetId: c.id, text: `${c.name}: Split`, hpAfter: c.hp - half },
      { type: 'effect_added', targetId: c.id, effect: { id: `srd19:${c.id}:split`, name: 'Split', sourceId: c.id, size: -1, until: 1e9 } as ActiveEffect }, ...twin];
    out.push(...ev); cur = applyEvents(cur, ev);
  }
  // N/Day saldırıları: kullanılınca kalan hak varsa yeniden açılır.
  for (const c of Object.values(cur.combatants)) {
    for (const [k, left] of Object.entries(c.resources ?? {})) {
      if (!k.startsWith('mab:day:') || left <= 0) continue;
      const i = c.attacks.findIndex((a) => a.name === k.slice(8));
      if (i < 0 || !c.rechargeUsed.includes(i)) continue;
      const ev: BattleEvent[] = [{ type: 'feature_used', actorId: c.id, feature: k, remaining: left - 1 }, { type: 'recharge_rolled', actorId: c.id, attackIndex: i, d6: 0, recharged: true }];
      out.push(...ev); cur = applyEvents(cur, ev);
    }
  }
  // Troll Loathsome Limbs: tur sonunda Bloodied ve o turda 15+ hasar aldıysa bir uzuv kopar (Troll Limb, 1 Exhaustion).
  // Yutulanlar: yutan öldüyse ya da yeterli hasar aldıysa çıkar.
  for (const o of Object.values(cur.combatants)) {
    const e = o.effects?.find((x) => x.swallowedBy);
    if (!e?.swallowedBy || !e.swallow) continue;
    // Görev WS92 (92+): cesetteki yutulan kendi turunda çıkar (monsterTurnEvents).
    if (e.swallow.corpse) continue;
    const by = cur.combatants[e.swallowedBy];
    const dead = !by || by.hp <= 0;
    if (dead && e.swallow.inside) {
      // Görev WS92: yutan öldü; Restrained biter, Blinded ve Total Cover sürer (ceset), sonraki turunda çıkar.
      out.push({ type: 'effect_ended', targetId: o.id, effectId: e.id, name: e.name, reason: 'expired' },
        { type: 'effect_added', targetId: o.id, effect: { ...e, grants: ['Blinded'], swallow: { ...e.swallow, corpse: true } } as ActiveEffect },
        { type: 'map_effect', rule: 'srdK19', targetId: o.id, text: 'Yutan öldü: Restrained değil, cesetten çıkabilir', swallowLog: 'corpse' });
    } else if (e.swallow.inside && by && (e.swallow.form ?? '') !== (by.shape ? formMonsterId(by) ?? '' : '')) {
      // Görev WS92: yutanın biçimi (Wild Shape/Polymorph) bitti ya da değişti: yutulan çıkar, Prone (⚠ SRD'de yazmıyor; kusma gibi).
      out.push({ type: 'effect_ended', targetId: o.id, effectId: e.id, name: e.name, reason: 'expired' },
        { type: 'map_effect', rule: 'srdK19', targetId: o.id, text: 'Yutanın biçimi bitti: serbest (Prone)', addCondition: 'Prone', swallowLog: 'released' });
    } else if (dead) {
      out.push({ type: 'effect_ended', targetId: o.id, effectId: e.id, name: e.name, reason: 'expired' }, { type: 'map_effect', rule: 'srdK19', targetId: o.id, text: 'Yutulan dışarı çıktı (Prone)', addCondition: 'Prone' });
    } else if (e.swallow.escapeDamage > 0 && (by.headsTurnHp ?? by.maxHp) - by.hp >= e.swallow.escapeDamage && !by.effects?.some((x) => x.id === `srd19:${by.id}:regurgitated:${state.round}`)) {
      const ev = saveEffect(by, 'srdK19', 'Kusma (CON save)', 'con', e.swallow.escapeDc, rng);
      out.push(ev, { type: 'effect_added', targetId: by.id, effect: { id: `srd19:${by.id}:regurgitated:${state.round}`, name: 'Kusma denendi', sourceId: by.id, until: state.round } as ActiveEffect });
      if (ev.type === 'map_effect' && ev.roll && !ev.roll.success) out.push({ type: 'effect_ended', targetId: o.id, effectId: e.id, name: e.name, reason: 'expired' }, { type: 'map_effect', rule: 'srdK19', targetId: o.id, text: 'Kusuldu (Prone)', addCondition: 'Prone', ...(e.swallow.inside ? { swallowLog: 'regurgitated' as const } : {}) });
    }
  }
  return out;
}

export const hasMonsterTrait = (state: BattleState, c: Combatant | undefined, t: string): boolean => !!c && on(state) && !!c.traits?.includes(t);

// ------------------------------------------------------------------ Kuyruk 19: tepkiler (Ink Cloud, Pursuit; srdK19)

/** Ink Cloud (SRD): su altında; ahtapotun altıgeni (10 ft küpte komşuları da) 10 tur yoğun örtü, yüzme hızı kadar uzaklaşır. */
export function inkEvents(state: BattleState, id: string, on: 'turnEnd' | 'damaged', rng: Rng): BattleEvent[] {
  const o = state.combatants[id];
  if (!o || !o.pos || !state.map || !canReact(o) || !isUnderwater(state, o)) return [];
  const spec = (o.reactions ?? []).find((r) => r.kind === 'ink' && (r.on ?? 'turnEnd') === on && reactionUsable(o, r));
  if (!spec) return [];
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  // PR-B3: 10 ft ve üstü bulut kendi altıgeni + 5 ft içindekiler (5 ft ızgarada bir halka).
  const hexes = (spec.sizeFt ?? 5) >= 10 && mesafe166On(state) ? cevre166(state, o, o.pos, adjacentHexes(state), size) : (spec.sizeFt ?? 5) >= 10 ? [o.pos, ...Array.from({ length: adjacentHexes(state) }, (_, i) => ring(o.pos as Offset, i + 1, size)).flat()] : [o.pos];
  const zone: SpellZone = { id: `ink:${o.id}:${state.round}`, spellId: 'ink-cloud', name: spec.name, casterId: o.id, side: o.side, dc: 0, slotLevel: 0, hexes,
    until: state.round + 10, spec: { obscured: 'heavy', color: '#1d1a2e', icon: '🦑' } } as SpellZone;
  const out: BattleEvent[] = [reactionUsed(o, spec, on === 'damaged' ? 'damaged' : 'turnStart'), { type: 'zone_created', zone }];
  const after = applyEvents(state, out);
  const me = after.combatants[o.id] as Combatant;
  const foes = Object.values(after.combatants).filter((c) => c.side !== o.side && c.hp > 0 && c.pos);
  // Yüzme hızı kadar: geri çekilme yarım hız kullanır; harcanmış hareket eksiye çekilerek bütçe ikiye katlanır.
  out.push(...retreatMove(after, { ...me, movementUsed: -speedHexes(me, state) }, foes, rng));
  return out;
}
registerInk(inkEvents);

/**
 * Tur sonu tepkileri: Ink Cloud (Octopus: bir yaratık 5 ft'te turunu bitirince) ve Pursuit (Nalfeshnee: 120 ft'te
 * gördüğü bir düşman hareket ederek turunu bitirince, ona 10 ft içindeki boş altıgene ışınlanır).
 */
export function reactionTurnEndEvents(state: BattleState, enderId: string, rng: Rng): BattleEvent[] {
  if (!on(state) || !state.map) return [];
  const ender = state.combatants[enderId];
  if (!ender || !ender.pos || ender.hp <= 0) return [];
  const out: BattleEvent[] = [];
  let cur = state;
  for (const c of Object.values(state.combatants)) {
    if (c.side === ender.side || !c.pos || !c.reactions?.length) continue;
    const me = cur.combatants[c.id] as Combatant;
    if (!me.pos || !canReact(me)) continue;
    if (me.reactions?.some((r) => r.kind === 'ink') && adjacentFt(uzak166(cur, me, ender), cur)) {
      const ev = inkEvents(cur, me.id, 'turnEnd', rng);
      out.push(...ev); cur = applyEvents(cur, ev);
      continue;
    }
    const spec = me.reactions?.find((r) => r.kind === 'pursuit' && reactionUsable(me, r));
    if (!spec || (ender.movementUsed ?? 0) <= 0 || !canSee(cur, me, ender)) continue;
    const d = uzak166(state, me, ender);
    if (hexToFt(d, cur) > (spec.rangeFt ?? 120) || withinFt(d, 10, cur)) continue;
    const size = { cols: cur.map!.tiles[0]?.length ?? 0, rows: cur.map!.tiles.length };
    // PR-B3: 10 ft içindeki altıgenler (5 ft ızgarada 1. ve 2. halka).
    const spots = Array.from({ length: hexesWithin(10, cur) }, (_, i) => ring(ender.pos as Offset, i + 1, size)).flat()
      .filter((h) => !occupantAt(cur, h, me.id) && terrainAt(cur, h).movement === 'normal')
      .sort((a, b) => distance(a, ender.pos as Offset) - distance(b, ender.pos as Offset) || distance(a, me.pos as Offset) - distance(b, me.pos as Offset));
    // MESAFE-GOVDE-3 (169+ ince ızgara): kaçanın gövdesinin yanında, yoksa 10 ft içinde.
    const yer = (n: number) => yanindaYer169(cur, me, ender, (h) => terrainAt(cur, h).movement === 'normal', undefined, n);
    const to = govde169On(cur) ? yer(1) ?? yer(hexesWithin(10, cur)) : spots[0];
    if (!to) continue;
    const ev: BattleEvent[] = [reactionUsed(me, spec, 'turnStart', ender.id), { type: 'teleported', actorId: me.id, from: me.pos, to, label: spec.name }];
    out.push(...ev); cur = applyEvents(cur, ev);
  }
  return out;
}
