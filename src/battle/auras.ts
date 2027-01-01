/**
 * Kuyruk 18 H3: Paladin Aura of Protection'ın dostlara uzanması (SRD 5.2.1). Paladin ve 10 ft (18. seviyede Aura
 * Expansion: 30 ft) içindeki dostları save'lerine Paladin'in CHA değiştiricisini (en az +1) ekler; Paladin Incapacitated
 * iken aura etkisiz. Birden çok Paladin'de yalnızca en büyüğü. Paladin'in kendi bonusu sheet'ten (Kuyruk 39, `saves`
 * içinde); burada yalnızca fark yazılır. Tek yer: reducer sonrası `syncAuras` her savaşçıya `auraSave` yazar,
 * `saveDice` (bütün save'lerin ortak eklentisi) sabit eklenti olarak okur. Game Master anahtarı `auraOfProtection`
 * (global, kural sürümü 14); kapalıyken yalnızca Paladin'in kendi bonusu.
 */
import { gemDeltaYari } from './gemImzaCore';
import { featureLevel } from './classLevel';
import { inWater, submerged } from './underwaterCore';
import { SU_ALTI } from './dalisCore';
import { suAlti127On } from './suAlti127Surum';
import { k73cOn } from './k73cSurum';
import { anyPaketSans, paketSansOf } from './paket/sans';
import { groundWardSave } from './groundWard';
import { anyBirlik, shoulderOf } from './imzaBirlik';
import { yutulur } from './glarginCore';
import { spellBaseLevel } from './bossSavunma';
import { auraCoreOn, passiveAuraOf } from './auraCore';
import { imzaAuraBonus } from './imzaCore';
import { isIncapacitated } from '../rules/conditions';
import { auraDist, gap64, rangeGap } from './adjacency';
import { menzil166 } from './mesafe166';
import { gap } from './body';
import { globalRule } from './ruleControl';
import { b94On } from './b94Surum';
import { b98On } from './b98Surum';
import { te99On } from './te99Surum';
import { lrSonraOf, metinDuzelt3On } from './metinDuzelt3Surum';
import { sourceDown } from './sourceDown';
import { ruleVersion } from './ruleVersion';
import { matrisOn } from './matrisSurum';
import { genel96On } from './genel96Surum';
import { silencedAt, zoneSpecOf } from './zones';
import { fateHolder, shadowyFormResist } from './boons';
import type { BattleState, Combatant } from './types';
import { hexToFt, adjacentFt } from '../rules/hexScale';
import { ayak169 } from './govde169';
/** Görev ALPHAZAR-HAREKET-SETI (127+): batık yaratığın direnç listesi (bütün hasar türleri). */
const ALL_DAMAGE_127 = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];

const TRAIT = 'aura-of-protection';
/** Kuyruk 19 (11–20): durum bilmeyen yollarda `featuresK19` gereken işaretler (savaşçıda `k19Traits`). */
const K19_SYNC = ['peerless-skill', 'improved-primal-strike', 'improved-blessed-strikes', 'arcane-apotheosis', 'peerless-aim', 'boon-truesight', 'overcome-defenses'];
// Görev MC4: Aura Expansion Paladin seviyesiyle.
const radiusOf = (state: BattleState, p: Combatant): number => menzil166(state, featureLevel(p, 'paladin:aura-of-protection') >= 18 ? 30 : 10);
const bonusOf = (p: Combatant): number => Math.max(1, p.modifiers.cha);

/**
 * Görev B94 (A2, sürüm 94+): Paladin'in kendi aurası (save'lere yazılmadıysa, `auraOwnLive`): Incapacitated/0 HP iken 0
 * (`sourceDown`). Sürüm < 94'te işaretli savaşçıda eski davranış (her zaman).
 */
export function ownAuraOf(state: BattleState, c: Combatant): number {
  if (!c.auraOwnLive || !c.traits?.includes(TRAIT)) return 0;
  return b94On(state) && sourceDown(c) ? 0 : bonusOf(c);
}

/** Savaşçının bu durumdaki aura bonusu (kendi bonusu sheet'te sayılan Paladin için yalnızca fazlası). */
export function auraSaveOf(state: BattleState, c: Combatant): number {
  // Görev B94: kendi bonusu save'lerde yazılı değilse burada (dostların aurasıyla en büyüğü).
  if (c.auraOwnLive) return Math.max(ownAuraOf(state, c), othersAura(state, c));
  if (c.hp <= 0 || !c.pos) return 0;
  const own = c.traits?.includes(TRAIT) ? bonusOf(c) : 0;
  return Math.max(0, othersAura(state, c) - own);
}

/** Başka Paladin'lerin aurasından gelen en büyük bonus. */
function othersAura(state: BattleState, c: Combatant): number {
  if (c.hp <= 0 || !c.pos) return 0;
  let best = 0;
  for (const p of Object.values(state.combatants)) {
    if (p.id === c.id || p.side !== c.side || p.hp <= 0 || !p.pos || !p.traits?.includes(TRAIT) || isIncapacitated(p.conditions)) continue;
    // Kuyruk K73b (sürüm 63+): 3B uzaklık, döşeme keser.
    if (auraDist(state, p, c) > radiusOf(state, p)) continue;
    best = Math.max(best, bonusOf(p));
  }
  return best;
}

/**
 * Kuyruk 18 H3: Countercharm (Bard 7): 30 ft içindeki (kendisi dahil) Bard; tepkisi hazır, Incapacitated değil.
 * Anahtar `countercharm` (global, kural sürümü 14).
 */
export function countercharmOf(state: BattleState, c: Combatant): string | undefined {
  if (c.hp <= 0 || !c.pos) return undefined;
  return Object.values(state.combatants).find((b) => b.side === c.side && b.hp > 0 && !!b.pos && b.traits?.includes('countercharm')
    && !b.economy.reaction && !isIncapacitated(b.conditions) && (b.id === c.id || rangeGap(state, b, c) <= menzil166(state, 30)))?.id;
}

/** Kuyruk 19: Aura of Life: taşıyan ve menzilindeki dostlar için dirençler. */
export function auraResistOf(state: BattleState, c: Combatant): string[] {
  if (!c.pos) return [];
  const out = new Set<string>();
  for (const p of Object.values(state.combatants)) {
    if (p.side !== c.side || p.hp <= 0 || !p.pos) continue;
    for (const e of p.effects ?? []) if (e.auraLife && !auraYutulur(state, c, p.id, e.name) && hexToFt(auraDist(state, p, c), state) <= e.auraLife.radiusFt) for (const r of e.auraLife.resist) out.add(r);
  }
  // Kuyruk K73c (sürüm 64+, SRD Underwater Combat): su altındaki (derin suda, uçmayan) her şey ateşe dirençli.
  if (k73cOn(state) && inWater(state, c)) out.add('fire');
  // Görev ALPHAZAR-HAREKET-SETI (127+): batık yaratık her hasar türüne dirençli (yarı, aşağı); dirençler birikmez (ateş dahil).
  if (suAlti127On(state) && SU_ALTI.hasarYari && submerged(state, c)) for (const t of ALL_DAMAGE_127) out.add(t);
  // Görev GEM-KADIM-DENGE (131+): yerden `yariFt` (20 ft) ve üstündeki Delta her hasar türüne dirençli (yarı; batık Alphatain gibi).
  if (gemDeltaYari(state, c)) for (const t of ALL_DAMAGE_127) out.add(t);
  // Kuyruk 19 (Epic Boon): Night Spirit / Shadowy Form: loş ışıkta ya da karanlıkta Psychic ve Radiant dışı direnç.
  for (const r of shadowyFormResist(state, c)) out.add(r);
  // Kuyruk 19 (11–20): Nature's Sanctuary: alandaki dostlara Nature's Ward direnci.
  for (const z of state.map?.zones ?? []) {
    if (z.side === c.side && z.spec?.resist?.length && ayak169(state, c).some((b) => z.hexes.some((h) => h.col === b.col && h.row === b.row))) for (const r of z.spec.resist) out.add(r);
  }
  return [...out].sort();
}

/** Kuyruk 19 (srdK19): 30 ft içindeki (kendisi dahil) tepkisi ve havuzu duran Burst of Ingenuity sahibi. */
export function burstOf(state: BattleState, c: Combatant): Combatant['burstBy'] {
  if (c.hp <= 0 || !c.pos) return undefined;
  for (const b of Object.values(state.combatants)) {
    if (b.side !== c.side || b.hp <= 0 || !b.pos || b.economy.reaction || isIncapacitated(b.conditions)) continue;
    const spec = b.reactions?.find((r) => r.kind === 'burst');
    if (!spec?.pool) continue;
    const left = b.reactionUses?.[spec.pool] ?? spec.uses ?? 0;
    if (left <= 0 || (b.id !== c.id && hexToFt(gap64(state, b, c), state) > (spec.rangeFt ?? 30))) continue;
    return { id: b.id, pool: { id: spec.pool, remaining: left - 1 } };
  }
  return undefined;
}

/** Küçük kayıt eşitliği (yazım sırası dahil); aynı nesne, iki boş liste ya da biri yoksa dizeye çevrilmez. */
const ayni = (a: unknown, b: unknown): boolean => a === b || (Array.isArray(a) && Array.isArray(b) && !a.length && !b.length)
  || (a !== undefined && b !== undefined && JSON.stringify(a) === JSON.stringify(b));
/** Görev UC-ALT-SINIF (228+): başkasının büyü yayılımı Glargin'e işlemez (mide dolmaz; adı büyü olmayan etki seviye 0 sayılır). */
export const auraYutulur = (state: BattleState, c: Combatant, casterId: string, buyu: string): boolean => casterId !== c.id && !!c.imza && yutulur(state, c, casterId, spellBaseLevel(buyu), { ad: buyu });
/**
 * Mekanik matris B13 (sürüm 83+): Holy Aura (SRD 5.2.1: "you emit an aura in a 30-foot Emanation. While in the aura,
 * creatures of your choice have Advantage on all saving throws, and other creatures have Disadvantage on attack rolls
 * against them"). "Seçtiğin yaratıklar" = büyücünün dostları (kendisi dahil); yayılım büyücüyle yürür, çıkan yararını
 * yitirir. Birden çok yayılımda en yüksek DC'li (yararlar aynı).
 */
export function allyAuraOf(state: BattleState, c: Combatant): Combatant['allyAura'] {
  if (!c.pos) return undefined;
  let best: Combatant['allyAura'];
  for (const p of Object.values(state.combatants)) {
    if (p.side !== c.side || !p.pos || p.hp <= 0) continue;
    for (const e of p.effects ?? []) {
      const a = e.allyAura;
      if (!a || auraYutulur(state, c, p.id, e.name) || (p.id !== c.id && hexToFt(auraDist(state, p, c), state) > a.radiusFt)) continue;
      if (best && (best.blindRetort?.dc ?? 0) >= (a.blindRetort?.dc ?? 0)) continue;
      best = { by: p.id, srd: e.id, name: e.name, ...(a.saveAdvAll ? { saveAdvAll: true as const } : {}), ...(a.attackedDis ? { attackedDis: true as const } : {}),
        ...(a.blindRetort ? { blindRetort: a.blindRetort } : {}) };
    }
  }
  return best;
}

export function syncAuras(state: BattleState): BattleState {
  const on = !!globalRule(state, 'auraOfProtection');
  const charmOn = !!globalRule(state, 'countercharm');
  // Kuyruk 19 (karar 1): özellik işaretli savaşçıda Bardic Inspiration zarı ikinci şans listesinden düşmesin (kural sürümü 16).
  const inspireOn = !!globalRule(state, 'bardicInspirationFix');
  // Kuyruk K48 (sürüm 19): ilk ikinci şans tutmazsa ilham zarı da denenir (zincir).
  const chainOn = !!globalRule(state, 'bardicInspirationChain');
  // Kuyruk 19 (11–20): devlet bilmeyen zar yollarında (ikinci şans) `featuresK19` anahtarı savaşçıda işaret olarak.
  const k19On = !!globalRule(state, 'featuresK19');
  const anyLife = Object.values(state.combatants).some((c) => c.effects?.some((e) => e.auraLife) || c.traits?.includes('night-spirit')) || !!state.map?.zones?.some((z) => z.spec?.resist?.length)
    // Kuyruk K73c (sürüm 64+): su altındaki ateş direnci.
    || (k73cOn(state) && !!state.map && Object.values(state.combatants).some((c) => inWater(state, c)))
    // Görev GEM-KADIM-DENGE (131+): yüksekteki Delta.
    || Object.values(state.combatants).some((c) => gemDeltaYari(state, c));
  const anyFate = k19On && Object.values(state.combatants).some((c) => c.traits?.includes('improve-fate'));
  const anyBurst = !!globalRule(state, 'srdK19') && Object.values(state.combatants).some((c) => c.reactions?.some((r) => r.kind === 'burst'));
  let next = state;
  // Kuyruk K50: Taht Varlığı (İmparator) aurası; imza savaşçısı yoksa hesap yok.
  const anyImza = Object.values(state.combatants).some((c) => c.imza);
  const anyWard = !!state.map?.zones?.some((z) => z.groundWard?.saveBonus);
  const anyUnion = anyBirlik(state);
  // Kuyruk K53 S5: veriden pasif auralar (save bonusu en güçlüsü, bağışıklık, can yenileyemez, ölüm save dezavantajı).
  const anyCore = auraCoreOn(state) && Object.values(state.combatants).some((c) => c.effects?.some((e) => e.aura?.trigger === 'passive' || e.auras?.some((a) => a.trigger === 'passive')));
  // Görev P6: ek paket zar mührü / zorla sonuç menzili.
  const anyPk = anyPaketSans(state);
  // Kuyruk A6 (sürüm 35): Silence içindeki yaratık Deafened sayılır, sözlü tepki büyüsü yapamaz (`silenced`).
  const anyPack = Object.values(state.combatants).some((p) => p.summon?.withOwner && !p.summon.gone);
  const anySilence = ruleVersion(state) >= 35 && !!state.map?.zones?.some((z) => zoneSpecOf(z)?.silence);
  // Mekanik matris (sürüm 83+): durum bilmeyen save yolları için sürüm işareti (Restrained DEX dezavantajı, B01).
  const m83 = matrisOn(state);
  // GENEL96 (sürüm 96+): durum bilmeyen hasar profili yolu için sürüm işareti (direnç/zayıflık sırası, Petrified direnci).
  const g96 = genel96On(state);
  // Mekanik matris B13 (sürüm 83+): Holy Aura dost yayılımı.
  const anyAllyAura = m83 && Object.values(state.combatants).some((c) => c.effects?.some((e) => e.allyAura));
  const v98 = b98On(state);
  const t99 = te99On(state);
  // Görev METIN-DUZELT PR C (203+): kurtarma avantajı olan efsanevi yaratık önce avantajlı zarını atar, sonra hakkını harcar.
  const v203 = metinDuzelt3On(state);
  for (const c of Object.values(state.combatants)) {
    const aa = anyAllyAura ? allyAuraOf(state, c) : undefined;
    const pkSans = anyPk ? paketSansOf(state, c) : [];
    const hush = anySilence && !!c.pos && !!silencedAt(state, c.pos);
    const pack = anyPack && Object.values(state.combatants).some((p) => p.summon?.withOwner && p.summon.by === c.id && !p.summon.gone && p.hp > 0 && adjacentFt(gap(state, p, c), state));
    const core = anyCore ? passiveAuraOf(state, c) : null;
    // Görev B94: save'lere yazılmamış kendi aurası anahtar kapalıyken de (eskiden sheet'te; kapalıyken yalnız kendi bonusu).
    const mine = ownAuraOf(state, c);
    const want = mine > 0 ? mine + Math.max(on ? auraSaveOf(state, c) - mine : 0, core?.saveBonus ?? 0) : Math.max(on ? auraSaveOf(state, c) : 0, core?.saveBonus ?? 0);
    const throne = anyImza ? imzaAuraBonus(state, c, 'wis') : 0;
    // Kuyruk K54b: Mevzi İşareti altıgeninde kurtulma bonusu.
    const ward = anyWard ? groundWardSave(state, c) : 0;
    // Kuyruk K54b: Omuz Ver (Birlik Manastırı).
    const shoulder = anyUnion ? shoulderOf(state, c) : undefined;
    const by = charmOn ? countercharmOf(state, c) : undefined;
    const fix = inspireOn && !!c.traits?.length && (c.effects ?? []).some((e) => e.inspire);
    const chain = chainOn && (c.effects ?? []).some((e) => e.inspire);
    // Görev B98 (sürüm 98+): Bardic Inspiration zarını taşıyan kullanmadan önce karar verir.
    const ask = v98 && (c.effects ?? []).some((e) => e.inspire);
    const life = [...new Set([...(anyLife ? auraResistOf(state, c) : []), ...(core?.resist ?? [])])];
    const sdis = !!core?.saveDis;
    const k19 = k19On && !!c.traits?.some((x) => K19_SYNC.includes(x));
    const fateBy = anyFate ? fateHolder(state, c, true) : undefined;
    const fateFoe = anyFate ? fateHolder(state, c, false) : undefined;
    const burst = anyBurst ? burstOf(state, c) : undefined;
    const lrs = v203 && lrSonraOf(c);
    if (ayni(c.burstBy, burst) && (c.auraSave ?? 0) === want && c.countercharmBy === by && !!c.inspireFix === fix && !!c.inspireChain === chain && !!c.inspireAsk === ask && (c.auraResist ?? []).join() === life.join() && !!c.k19Traits === k19
      && c.fateBy === fateBy && c.fateFoe === fateFoe && (c.imzaWisSave ?? 0) === throne && (c.wardSave ?? 0) === ward && ayni(c.shoulderBy, shoulder)
      && (c.auraImmune ?? []).join() === (core?.immune ?? []).join() && !!c.auraNoHeal === !!core?.noHeal && (c.auraHealMult ?? 1) === (core?.healMult ?? 1) && !!c.auraDeathDis === !!core?.deathDis && !!c.auraDeathAdv === !!core?.deathAdv
      && ayni(c.pkSans ?? [], pkSans) && !!c.auraSaveDis === sdis && (c.auraSaveDisVs ?? []).join() === (core?.saveDisVs ?? []).join() && !!c.silenced === hush && !!c.packStrAdv === pack && !!c.srd83 === m83 && !!c.srd96 === g96 && !!c.te99 === t99 && !!c.lrSonra === lrs
      && ayni(c.allyAura, aa) && (c.auraAc ?? 0) === (core?.ac ?? 0) && !!c.auraNoTeleport === !!core?.noTeleport && !!c.auraHizSifir === !!core?.hizSifir && !!c.auraHizYari === !!core?.hizYari && !!c.auraTepkisiz === !!core?.tepkisiz) continue;
    const { auraSave: _a, countercharmBy: _b, inspireFix: _c, inspireChain: _i, inspireAsk: _ia, auraResist: _d, k19Traits: _e, fateBy: _f, fateFoe: _g, burstBy: _h, imzaWisSave: _j, auraImmune: _k, auraNoHeal: _l, auraHealMult: _hm, auraDeathDis: _m, auraDeathAdv: _n, wardSave: _w, shoulderBy: _s, pkSans: _pk, auraSaveDis: _sd, auraSaveDisVs: _sdv, silenced: _hu, packStrAdv: _pa, srd83: _m83, srd96: _g96, te99: _t99, lrSonra: _lrs, allyAura: _aa, auraAc: _ac, auraNoTeleport: _nt, auraHizSifir: _hz, auraHizYari: _hy, auraTepkisiz: _tp, ...rest } = next.combatants[c.id] as Combatant;
    next = { ...next, combatants: { ...next.combatants, [c.id]: { ...rest, ...(m83 ? { srd83: true } : {}), ...(g96 ? { srd96: true } : {}), ...(t99 ? { te99: true } : {}), ...(lrs ? { lrSonra: true } : {}), ...(aa ? { allyAura: aa } : {}), ...(want > 0 ? { auraSave: want } : {}), ...(by ? { countercharmBy: by } : {}),
      ...(fix ? { inspireFix: true } : {}), ...(chain ? { inspireChain: true } : {}), ...(ask ? { inspireAsk: true } : {}), ...(life.length ? { auraResist: life } : {}), ...(k19 ? { k19Traits: true } : {}),
      ...(fateBy ? { fateBy } : {}), ...(fateFoe ? { fateFoe } : {}), ...(burst ? { burstBy: burst } : {}), ...(throne > 0 ? { imzaWisSave: throne } : {}), ...(ward > 0 ? { wardSave: ward } : {}), ...(shoulder ? { shoulderBy: shoulder } : {}), ...(pkSans.length ? { pkSans } : {}),
      ...(core?.immune.length ? { auraImmune: core.immune } : {}), ...(sdis ? { auraSaveDis: true } : {}), ...(core?.saveDisVs.length ? { auraSaveDisVs: core.saveDisVs } : {}), ...(hush ? { silenced: true } : {}), ...(pack ? { packStrAdv: true } : {}), ...(core?.noHeal ? { auraNoHeal: true } : {}), ...((core?.healMult ?? 1) < 1 ? { auraHealMult: core?.healMult } : {}), ...(core?.deathDis ? { auraDeathDis: true } : {}), ...(core?.deathAdv ? { auraDeathAdv: true } : {}),
      ...(core?.ac ? { auraAc: core.ac } : {}), ...(core?.noTeleport ? { auraNoTeleport: true } : {}), ...(core?.hizSifir ? { auraHizSifir: true } : {}), ...(core?.hizYari ? { auraHizYari: true } : {}), ...(core?.tepkisiz ? { auraTepkisiz: true } : {}) } as Combatant } };
  }
  return next;
}
