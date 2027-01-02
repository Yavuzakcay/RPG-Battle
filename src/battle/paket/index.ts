/**
 * Görev P0: ek paket ilkel yorumlayıcısı. Paket verisi savaşçıda (`Combatant.paket`); her ilkel mevcut bir sisteme
 * bağlanır (ikinci hesap kodu yok): düğmeler `use_feature` (`kind: 'paket'`), isabet kancası (`hitHooks.ts`), tur başı
 * ve komut sonu kancaları (`turnHooks.ts`), dosta isabet tepkisi (`registerAllyHit`), çağırma (`summoned` olayı),
 * yapay zekâ açıklayıcısı (`ai/actions.ts`; puan kuru çalıştırmayla). Tanımsız/kapalı ilkel çökmez, etkisiz kalır.
 * Saf; zar `rng` ile. Paketsiz savaşta kancalar hiçbir olay üretmez.
 */
import { tarafKilidiOn } from '../tarafKilidiSurum';
import { eldivenEkZari } from '../eldiven';
import { tekParca, vurusaEkle } from '../elmasKabuk';
import { gap64 } from '../adjacency';
import { adjacentFt, ftToHex, hexToFt } from '../../rules/hexScale';
import { damageProfile as profileOf, fail, finish, type CommandResult } from '../common';
import { finishCheck, saveDice } from '../effectDice';
import { beceriSrdOn } from '../beceriSrdSurum';
import { skillCheckMode, skillKeyOf } from '../helpCheck';
import { skillBonus, type Skill } from '../../rules/skills';
import { askChoice, askPicks } from '../../rules/choice';
import { BEACON_K70_VERSION, beaconMax } from '../healMax';
import { saveMode } from '../durations';
import { damageEffects } from '../damage-effects';
import { saveDamage } from '../classTraits';
import { canReact, reactionUsed, strikeApi } from '../reactions';
import { registerAfterAttack, registerAllyHit } from '../reactionHooks';
import { forcedMove, withArrival, type ForcedMode } from '../motion';
import { teleportEvent, teleportProblem } from '../teleport';
import { resistImmunityEvent, resistImmunityId } from '../auraCore';
import { moraleOn } from '../morale';
import { applyEvents } from '../reduce';
import { turnKey } from '../economy';
import { surfaceEvent } from '../surfaces';
import { damageEffect, hitEffect } from '../maprules';
import { occupantAt, terrainAt } from '../movement';
import { isAirborne } from '../flight';
import { barrierEvents } from '../barriers';
import { sizeRank } from '../forced';
import { combatantFromMonster } from '../create';
import { registerSummonRider } from '../riders';
import { registerBuyuIsabet, registerHitHook, type HitAfter, type HitDealt } from '../hitHooks';
import { kucukMotorOn } from '../altSinifVeriSurum';
import { registerCommandEnd, registerTurnStart } from '../turnHooks';
import { registerAction } from '../ai/actions';
import { bicakGereksiz, dugmeGereksiz } from '../ai/kucukMotor202';
import { ozelOkDugmesi } from '../ai/ok211';
import { atistaOkEvents } from './ok218';
import { registerAtis218 } from './p136hook';
import { konumAdaylari, konumDugmesi } from '../ai/esya212';
import { bondRecallEvents } from '../heldItems';
import { p11On } from './p11';
import { castOrigins } from './p11cast';
import { spellOf } from '../features';
import { JETON_ARKETIP, JETON_YEDEK, kaynakRefOf } from '../../content/ilkelSema';
import { bicimBoyu, boyutluEtki, darNotu, uzunKilik } from '../boyut';
import { boyut2On, boyut3On } from '../boyutSurum';
import { glideSubEvent, u1aOn, ucusAt, ucusBody, ucusRounds } from '../flightPrim';
import { resolveSave } from '../../rules/attack';
import { askReaction } from '../../rules/reactionChoice';
import { adjustDamage } from '../../rules/damage';
import { isIncapacitated } from '../../rules/conditions';
import { abilityModifier, type Ability } from '../../rules/abilities';
import { rollD20, rollDice, rollDie, rollTag, type Rng } from '../../rules/dice';
import { distance, isInside, type Offset } from '../../rules/hex';
import { getMonster, items as allItems, type Monster, type MonsterAttack } from '../../data';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, Command, ExtraDamage, SummonInfo, UsableFeature, SpellZone } from '../types';
import {
  alive, amount, canPay, costOf, dcOf, dugmeNeeds, dugmeOf, effId, flatNum, formId, formul, kosulOk, markId, passiveBody, resKey, tetikOf,
  enCokla, auraSpec, p10On, p9On, usedKey, usedThisTurn, val, within, zarBody, type Dugme, type Ilkel, type PaketOzellik,
  paketLevel, featWeaponOk, boundPassive, sonrakiTurSonu,
} from './core';
import { kanca122On } from '../kanca122Surum';
import { paketWeapon, type PaketSilah } from './p122';
import './p9';
import './p10';
import './p11hooks';
import './p198';
import { elementSecEvents, kontrolSiniri, seciliElement } from './p199';
import { bagisikMi, erteleEvents, lanetliCeset } from './p202';
import { checkReach } from '../range';
import { canSeeTarget } from '../sight';
import { isP12Feature, p12Execute, p12Problem } from './p12';
import { alanKurtulmaRun, deathReturnExtras, ekKaynakOk } from './p113';
import { binekMb7On } from '../binekSurum';
import { binekMb2On } from '../binekMb2Surum';
import { mountRuleOf } from '../riderCore';
import { lateSummonEvents } from '../monsterSetup';
import { mesafe165On } from '../mesafe165';
import { cagriYerleri165, yanindaYer169 } from '../cagriYeri165';
import { govde169On } from '../govde169';
import { hasarVerenler, olayTaramasi, olayTuruOf, olayUygun, type Olay136 } from './p136';
import { yakindaOn } from '../yakindaSurum';
import { metinDuzelt4On } from '../metinDuzelt4Surum';
import { esya180On } from '../esya180Surum';
import { paket155On } from '../paket155Surum';
import { paket156On } from '../paket156Surum';
import { escapeHex } from './kacis';
import { temizlikOn } from '../temizlikSurum';
import { metinSonOn, tepkisiBitti } from '../metinSonSurum';
import { harcanmisPact, harcanmisYuva, yuvaIadeOn } from '../yuvaIadeSurum';
import { katalogGucOn } from '../katalogGucSurum';
import { cmpCode } from '../../rules/order';
import { cevre166, uzak166 } from '../mesafe166';
import { bodyInZone, triggerEvents, zoneSpecOf } from '../zones';
import { inWater } from '../underwaterCore';
import { rollSkillCheck } from '../checks';
import type { ZoneSpec } from '../../data';
import { gercekZemin } from '../etki211';
import { registerNesneHasari } from '../hitHooks';
import { atesPatlamalari, buyuKaldirDugmesi, buyuKaldirEvents, hedefYaninaIsinla } from './p211';
import { baskasiniIsinla, baskasiProblem, hucumEvents, p212Son, sicrayisEvents } from './p212';
import { formDugmesi, ikiFormEngeli214, kiskacEvents } from './p214';
import { izler, kaplamaUygun } from '../silahIzi220';

export { paketHex, paketTargeted, withPaket } from './core';

interface Ctx {
  actor: Combatant;
  feat: PaketOzellik;
  p: Ilkel;
  i: number;
  rng: Rng;
  targetId?: string;
  to?: Offset;
  /** Görev BOYUT-ALT-SINIF (193+): düğmede harcanan büyü yuvasının seviyesi (`iyilestirme.yuvaBasina`). */
  yuva?: number;
  /** İsabet edilen / öldürülen / tetikleyen yaratık. */
  hit?: Combatant;
  /** Düğmeyle mi (hedef komutta) yoksa otomatik tetikle mi. */
  manual: boolean;
  /** KANCA-122 (`canCal`): isabetin uygulanan hasar dökümü. */
  dealt?: HitDealt;
  /** Görev YAKINDA-SIFIR (136+): tetikleyen olay (hasar türü, kaynak; `sonrakiIsabet.olayTuru`). */
  olay?: Olay136;
  /** Tur 5: isabetin saldırı zarı doğal 20 (`aniOlum.dogal20`). */
  nat20?: boolean;
  /** PAKET-DUZELT-155 (`buyuYuvasi`): harcanan slotun seviyesi (`yuvaGeriKazan.dusukSeviye`). */
  slotLevel?: number;
}

const nameOf = (c: Ctx) => (c.p.ad as string | undefined) ?? c.feat.ad;
const untilOf = (state: BattleState, p: Ilkel, targetId?: string): Partial<ActiveEffect> => {
  const s = val<number | 'kalici' | 'tur' | 'hedefTurBasi' | 'hedefTurSonu' | 'hedefSonrakiTurSonu' | undefined>(p, 'sure');
  if (s === 'hedefSonrakiTurSonu') return sonrakiTurSonu(state, targetId ?? '');
  // KANCA-122 (122+): "tur": sahibinin bu turunun sonunda biter (`effects.ts` kaynağın tur sonu; yedek `until`).
  if (s === 'tur') return { endAfterSourceTurn: state.round - 1, until: state.round + 1 };
  // KANCA-122 D (122+): etkinin taşıyıcısının (hedefin) bir sonraki turunun başına / sonuna dek; 121 ve altı bu tur.
  if (s === 'hedefTurBasi' || s === 'hedefTurSonu') return !kanca122On(state) ? { until: state.round }
    : { ...(s === 'hedefTurBasi' ? { untilOwnTurnStart: true } : { untilOwnTurnEnd: true }), until: state.round + 1 };
  return s === 'kalici' || s === undefined ? {} : { until: state.round + s - 1 };
};
const foesOf = (state: BattleState, a: Combatant) => Object.values(state.combatants).filter((c) => alive(c) && c.side !== a.side && !c.civilian);
const alliesOf = (state: BattleState, a: Combatant) => Object.values(state.combatants).filter((c) => alive(c) && c.side === a.side && !c.civilian);
const near = (state: BattleState, a: Combatant) => (c: Combatant) => (state.map && a.pos && c.pos ? gap64(state, a, c) : 0);
const ft = (p: Ilkel, f: string, c: Combatant) => flatNum(val(p, f), c);

/** Merkez altıgen etrafındaki altıgenler (yarıçap altıgen). */
function hexesAround(state: BattleState, center: Offset, r: number): Offset[] {
  if (!state.map) return [];
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const out: Offset[] = [];
  for (let row = Math.max(0, center.row - r - 1); row <= Math.min(size.rows - 1, center.row + r + 1); row++) {
    for (let col = Math.max(0, center.col - r - 1); col <= Math.min(size.cols - 1, center.col + r + 1); col++) {
      const h = { col, row };
      if (isInside(h, size) && distance(h, center) <= r) out.push(h);
    }
  }
  return out;
}

/** Görev TEMIZLIK-DND D (137+): `herkes` alanlı ilkelin aday havuzu (bütün yaratıklar, sahibi dahil); yoksa null (düşmanlar). */
const herkesOf = (state: BattleState, c: Ctx): Combatant[] | null =>
  (c.p.herkes === true && temizlikOn(state) ? Object.values(state.combatants).filter((x) => alive(x) && !x.summon?.intangible) : null);

/** İlkelin hedefleri (ya da sorun metni). */
function targetsOf(state: BattleState, c: Ctx): Combatant[] | string {
  const a = c.actor;
  const p = c.p;
  const h = val<string>(p, 'hedef');
  const menzil = p.menzilFt !== undefined || ['dost', 'dostVeyaKendi', 'dusman', 'alan'].includes(h) ? ft(p, 'menzilFt', a) : undefined;
  const yaricap = ft(p, 'yaricapFt', a);
  const cap = (list: Combatant[]) => (p.enCok !== undefined ? list.slice(0, Math.max(1, flatNum(p.enCok, a))) : list);
  const t = c.targetId ? state.combatants[c.targetId] : undefined;
  switch (h) {
    case undefined: case 'kendi': return [a];
    case 'vurulan': {
      const v = c.hit ?? t;
      if (!alive(v) || v.side === a.side) return 'Bir düşman seç.';
      if (!c.hit && !within(state, a, v, menzil)) return `${menzil} ft içinde olmalı.`;
      return [v];
    }
    case 'dusman': {
      const v = c.manual ? t : c.hit && alive(c.hit) ? c.hit : foesOf(state, a).filter((x) => within(state, a, x, menzil)).sort((x, y) => near(state, a)(x) - near(state, a)(y))[0];
      if (!alive(v) || v.side === a.side) return 'Bir düşman seç.';
      if (!within(state, a, v, menzil)) return `${menzil} ft içinde olmalı.`;
      // KUCUK-MOTOR 3 (202 verisi): `gorus`: hedefi görmen gerekir.
      if (p.gorus === true) {
        const r = checkReach(state, a, v, { kind: 'effect', rangeFt: menzil ?? 30 });
        if (!r.ok) return r.error;
        if (!canSeeTarget(state, a, v)) return `${nameOf(c)}: hedefi görmen gerekir; ${v.name} görülmüyor.`;
      }
      return [v];
    }
    case 'dost': case 'dostVeyaKendi': {
      const pool = alliesOf(state, a).filter((x) => (h === 'dostVeyaKendi' || x.id !== a.id) && within(state, a, x, menzil));
      const v = c.manual ? t : pool.sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
      if (!v || v.life === 'dead' || v.side !== a.side) return 'Bir dost seç.';
      if (h === 'dost' && v.id === a.id) return 'Başka bir dost seç.';
      if ((p.haricTur as string[] | undefined)?.includes((v.creatureType ?? '').toLowerCase())) return `${nameOf(c)}: ${v.name} iyileşmez (Undead ve Construct'a işlemez).`;
      if (!within(state, a, v, menzil)) return `${menzil} ft içinde olmalı.`;
      return [v];
    }
    case 'dostlar': {
      const list = alliesOf(state, a).filter((x) => within(state, a, x, yaricap)).sort((x, y) => (x.id === a.id ? -1 : y.id === a.id ? 1 : near(state, a)(x) - near(state, a)(y)));
      return cap(list);
    }
    case 'dusmanlar': case 'bitisikDusmanlar': {
      // KUCUK-MOTOR 2 (199 verisi): `yaratikTurleri` süzgeci.
      const turler = Array.isArray(p.yaratikTurleri) ? p.yaratikTurleri as string[] : null;
      const list = cap(foesOf(state, a).filter((x) => (!turler || turler.includes((x.creatureType ?? '').toLowerCase())) && within(state, a, x, h === 'bitisikDusmanlar' ? 5 : yaricap)).sort((x, y) => near(state, a)(x) - near(state, a)(y)));
      return list.length ? list : turler ? 'Menzilde bu güçten etkilenecek düşman yok.' : 'Menzilde düşman yok.';
    }
    // Görev YAKINDA-SIFIR (136+): olaydaki yaratık (taraf bakılmaz) ve vurulanın çevresindeki düşmanlar.
    case 'olaydaki': {
      const v = c.manual ? t : c.hit;
      if (!v || v.life === 'dead') return 'Hedef yok.';
      // Tur 4: menzil verilmişse olaydaki yaratık o kadar ft içinde olmalı (uzaktan ıskalayana karşılık).
      if (p.menzilFt !== undefined && !within(state, a, v, menzil)) return `${menzil} ft içinde olmalı.`;
      return [v];
    }
    case 'vurulanCevresi': {
      const v = c.hit ?? t;
      if (!v?.pos) return 'Hedef yok.';
      const r = Math.max(0, Math.floor(ftToHex(yaricap || 5, state)));
      // Görev TEMIZLIK-DND D (137+): `herkes`: çevredeki bütün yaratıklar (dostlar ve sen dahil; asıl metnin "tüm yaratıklar"ı).
      const list = cap((herkesOf(state, c) ?? foesOf(state, a)).filter((x) => x.pos && (x.id !== v.id || p.vurulanHaric !== true) && uzak166(state, x, v) <= r)
        .sort((x, y) => (x.id === v.id ? -1 : y.id === v.id ? 1 : distance(x.pos as Offset, v.pos as Offset) - distance(y.pos as Offset, v.pos as Offset))));
      return list.length ? list : 'Çevrede düşman yok.';
    }
    case 'alan': {
      const center = c.to ?? t?.pos ?? (c.manual ? undefined : c.hit?.pos ?? foesOf(state, a).sort((x, y) => near(state, a)(x) - near(state, a)(y))[0]?.pos);
      if (!center) return 'Alanın merkezini seç.';
      if (state.map && a.pos && menzil !== undefined && hexToFt(uzak166(state, a, center), state) > menzil) return `${menzil} ft içinde olmalı.`;
      const r = Math.floor(ftToHex(yaricap, state));
      const list = cap((herkesOf(state, c) ?? foesOf(state, a)).filter((x) => x.pos && uzak166(state, x, center) <= r));
      return list.length ? list : 'Alanda düşman yok.';
    }
    default: return [a];
  }
}

/** Kurtulma atışı (`save_resolved` olayı; hasarlı ya da hasarsız). */
function saveEvent(state: BattleState, c: Ctx, t: Combatant, dice: string | null, type: string, half: boolean): { ev: BattleEvent; success: boolean } {
  const save = c.p.save as Record<string, unknown> | undefined;
  const ab = (save?.yetenek ?? 'con') as Ability;
  const dc = save ? dcOf(save, c.actor) : 0;
  // Görev AS1a (77+): alt soyun hasar türü / durum kurtarma dezavantajı (`genis`).
  const saveCtx77 = { ...(type ? { damage: type } : {}), ...(c.p.tur === 'durumUygula' && typeof c.p.durum === 'string' ? { against: [c.p.durum] } : {}), genis: true as const };
  const sv = save ? resolveSave({ extra: saveDice(t, ab), modifier: t.saves[ab], dc, mode: saveMode('normal', t, ab, c.actor, saveCtx77) }, rollTag(c.rng, { by: t.id })) : null;
  const success = !!sv?.success;
  const roll = dice && (!success || half) ? rollDice(dice, rollTag(c.rng, { kind: 'damage', by: c.actor.id })) : { rolls: [] as number[], total: 0 };
  const raw = save ? saveDamage(t, ab, success, roll.total, half) : roll.total;
  const adj = raw > 0 ? adjustDamage(raw, type, profileOf(t)) : { amount: 0, note: null };
  // MAHSER-YOL-A PR2b: isabetin kurtulmasız ek hasarı o isabetle tek hasar örneği (Elmas Kabuk).
  const kb = !save && !c.manual && c.hit?.id === t.id ? vurusaEkle(state.combatants[c.actor.id] ?? c.actor, t, raw, adj.amount, type) : { vurus: tekParca(raw, adj.amount, type), geri: 0 };
  const fx = damageEffects(tepkisiBitti(state, t, sv?.extra), adj.amount + kb.geri, type, false, c.rng, undefined, kb.vurus);
  return {
    success,
    ev: { type: 'save_resolved', actorId: c.actor.id, targetId: t.id, label: nameOf(c), ability: ab, dc, mode: sv ? saveMode('normal', t, ab, c.actor, saveCtx77) : 'normal', reasons: [],
      d20: sv?.d20?.rolls ?? [], natural: sv?.d20?.kept ?? null, total: sv?.total ?? 0, success, damageRolls: roll.rolls, rawDamage: roll.total, appliedDamage: adj.amount + kb.geri,
      damageType: type, damageNote: adj.note, targetHpAfter: fx.hpAfter, conditionsAdded: [], effects: fx.effects, ...(sv?.extra ? { bonusDice: sv.extra } : {}),
      // METIN-DUZELT PR H (211 verisi): hasar değdiği altıgendeki yüzeyi de etkiler (suda yıldırım zinciri).
      ...(c.p.yuzeye === true && roll.total > 0 ? { yuzeye: true as const } : {}) },
  };
}

/** Tur 5: kafası kesilemeyen (başsız ya da gereksiz) yaratık türleri (Vorpal Sword; "GM decides" yerine sabit liste). */
const NO_HEAD = new Set(['ooze', 'elemental', 'plant']);

/**
 * YAKINDA-SIFIR Tur 5 (136): `aniOlum` ilkeli. Kurtulmalı (Nine Lives Stealer, Talisman of Pure Good): geçemeyen ölür
 * (Death Ward bir kez boşa çıkarır), geçen `basariZar` alır; muaf türler kendiliğinden geçer. `kafa` (Vorpal Sword):
 * kurtulmasız; kesme hasarına bağışık, başsız tür ya da Gargantuan, ya da Legendary Resistance harcayan `yerineZar` alır.
 * Döner: olaylar ([] = koşul tutmadı; `olunceHarca` ile geçen kurtulma da yük harcamaz).
 */
function aniOlumRun(state: BattleState, c: Ctx, t: Combatant, name: string): BattleEvent[] {
  const { p, actor: a, rng } = c;
  if (t.hp <= 0 || t.life === 'dead') return [];
  if (p.dogal20 === true && !c.nat20) return [];
  if (typeof p.canEnCok === 'number' && t.hp >= p.canEnCok) return [];
  if (p.yerde === true && (isAirborne(t) || (t.altitudeFt ?? 0) > 0)) return [];
  const slay = (label: string): BattleEvent[] => {
    const ward = (t.effects ?? []).find((e) => e.deathWard);
    if (ward) return [{ type: 'map_note', text: `${t.name}: Death Ward ${label} etkisini boşa çıkardı.` }, { type: 'effect_ended', targetId: t.id, effectId: ward.id, name: ward.name ?? 'Death Ward', reason: 'used' }];
    return [damageEffect(t, 'paket', `${label}: ölür`, { dice: String(t.hp + t.maxHp), type: 'necrotic' }, rng)];
  };
  const instead = (why: string): BattleEvent[] => (p.yerineZar !== undefined
    ? [damageEffect(t, 'paket', `${name} (${why})`, { dice: String(rollDice(formul(p.yerineZar, a), rollTag(rng, { kind: 'damage', by: a.id })).total), type: val<string>(p, 'yerineTur') ?? 'slashing' }, rng)] : []);
  if (p.kafa === true) {
    const tur = (t.creatureType ?? '').toLowerCase();
    if (t.immunities.includes('slashing') || NO_HEAD.has(tur) || t.size === 'G') return instead('kafası kesilemez');
    const lr = t.resources.legendaryResistance ?? 0;
    if (lr > 0 && !t.lrLock) return [{ type: 'feature_used', actorId: t.id, feature: 'legendaryResistance', remaining: lr - 1 }, ...instead('Legendary Resistance')];
    return slay(name);
  }
  const save = p.save as Record<string, unknown> | undefined;
  if (!save) return slay(name);
  const ab = (save.yetenek ?? 'con') as Ability;
  const dc = dcOf(save, a);
  const tur = (t.creatureType ?? '').toLowerCase();
  const muaf = Array.isArray(p.muafTurler) && (p.muafTurler as string[]).includes(tur);
  const dis = Array.isArray(p.dezavantajTur) && (p.dezavantajTur as string[]).includes(tur);
  const mode = saveMode(dis ? 'disadvantage' : 'normal', t, ab, a, { genis: true });
  const sv = muaf ? null : resolveSave({ extra: saveDice(t, ab), modifier: t.saves[ab], dc, mode }, rollTag(rng, { by: t.id }));
  const success = muaf || !!sv?.success;
  const ev: BattleEvent = { type: 'save_resolved', actorId: a.id, targetId: t.id, label: name, ability: ab, dc, mode, reasons: muaf ? ['muaf'] : [],
    d20: sv?.d20?.rolls ?? [], natural: sv?.d20?.kept ?? null, total: sv?.total ?? 0, success, damageRolls: [], rawDamage: 0, appliedDamage: 0,
    damageType: '', damageNote: null, targetHpAfter: t.hp, conditionsAdded: [], effects: [], ...(sv?.extra ? { bonusDice: sv.extra } : {}) };
  if (!success) return [ev, ...slay(name)];
  if (p.olunceHarca === true && p.basariZar === undefined) return [];
  if (p.basariZar === undefined) return [ev];
  const roll = rollDice(formul(p.basariZar, a), rollTag(rng, { kind: 'damage', by: a.id }));
  return [ev, damageEffect(t, 'paket', name, { dice: String(roll.total), type: val<string>(p, 'basariTur') ?? 'psychic' }, rng)];
}

/**
 * Görev YAKINDA-SIFIR (136+): `hasar` ilkelinin kurtulmayı geçemeyen (kurtulmasızda her) hedefe ekleri: durum (`basarisizDurum`), hız
 * (`basarisizHizFt`), AC (`basarisizAc`), konsantrasyon dezavantajı (`basarisizKonsDez`) tek süren etkide (`basarisizSure`, varsayılan
 * 1 tur) ve itme (`basarisizItFt`; merkez vurulanCevresi'nde vurulan, yoksa sahibi).
 */
function failExtras(state: BattleState, c: Ctx, targetId: string): BattleEvent[] {
  const { p, actor: a, rng } = c;
  const t = state.combatants[targetId];
  if (!t || t.hp <= 0) return [];
  const out: BattleEvent[] = [];
  const body: Partial<ActiveEffect> = {};
  // Prone süren etki değil, durum olarak (kalkınca biter).
  if (p.basarisizDurum === 'Prone') { if (!t.conditions.includes('Prone')) out.push({ type: 'condition_changed', targetId: t.id, condition: 'Prone', present: true, reason: nameOf(c), sourceId: a.id }); }
  else if (typeof p.basarisizDurum === 'string') body.grants = [p.basarisizDurum];
  if (p.basarisizHizFt !== undefined) body.speedFt = flatNum(p.basarisizHizFt, a);
  if (p.basarisizAc !== undefined) body.ac = flatNum(p.basarisizAc, a);
  if (p.basarisizKonsDez === true) body.concDis = true;
  if (p.basarisizSaldiriDez === true) body.attackDis = {};
  // YAKINDA-SIFIR Tur 4: hız çarpanı (yarı / durur).
  if (typeof p.basarisizHizCarpan === 'number') body.speedMult = p.basarisizHizCarpan;
  if (Object.keys(body).length) {
    const until = untilOf(state, { tur: 'x', sure: p.basarisizSure ?? 1 });
    out.push({ type: 'effect_added', targetId: t.id, effect: { ...body, id: `${effId(c.feat.key, c.i, a.id)}:fx`, name: nameOf(c), sourceId: a.id, ...until } as ActiveEffect });
  }
  // Süregelen hasar (kanama, yanma): tur başında zar, `yanma` söndürülebilir.
  const sk = p.basarisizSurekli as { zar: string; hasarTuru: string; sure?: number | 'kalici'; iyilesinceBiter?: boolean; yanma?: boolean } | undefined;
  if (sk) out.push({ type: 'effect_added', targetId: t.id, effect: { id: `${effId(c.feat.key, c.i, a.id)}:sk`, name: nameOf(c), sourceId: a.id, icon: sk.yanma ? '🔥' : '🩸',
    ongoing: { dice: formul(sk.zar, a), type: sk.hasarTuru, save: 'con', dc: 0, noSave: true, ...(sk.yanma ? { extinguish: true } : {}) },
    ...(sk.iyilesinceBiter ? { endsOnHeal: true } : {}), ...(sk.sure === 'kalici' ? {} : { until: state.round + (sk.sure ?? 2) }) } as ActiveEffect });
  const push = p.basarisizItFt !== undefined ? flatNum(p.basarisizItFt, a) : 0;
  const pull = p.basarisizCekFt !== undefined ? flatNum(p.basarisizCekFt, a) : 0;
  // Görev TEMIZLIK-DND D (137+): düğmede (vuruş yok) merkez seçilen yaratık (Chainbreaker: dostun çevresi dosttan itilir).
  const center = c.hit ?? (temizlikOn(state) && c.targetId ? state.combatants[c.targetId] : undefined);
  const origin = val<string>(p, 'hedef') === 'vurulanCevresi' && center?.pos && center.id !== t.id ? center.pos : a.pos;
  if (push > 0 && origin && t.pos && state.map) out.push(...forcedMove(applyEvents(state, out), t.id, 'push', push, a.id, rng, { origin }));
  if (pull > 0 && a.pos && t.pos && state.map) out.push(...forcedMove(applyEvents(state, out), t.id, 'pull', pull, a.id, rng, { origin: a.pos }));
  return out;
}

/** Görev YAKINDA-SIFIR (136+): `durumUygula` ekleri: ek durumlar (kendi süreleriyle), itme/çekme; Prone durum olarak. */
function condExtras136(state: BattleState, c: Ctx, t: Combatant): BattleEvent[] {
  const { p, actor: a, rng } = c;
  const out: BattleEvent[] = [];
  for (const d of (p.ekDurumlar as Array<{ durum: string; sure?: number | 'kalici' }> | undefined) ?? []) {
    if (d.durum === 'Prone') { if (!t.conditions.includes('Prone')) out.push({ type: 'condition_changed', targetId: t.id, condition: 'Prone', present: true, reason: nameOf(c), sourceId: a.id }); continue; }
    out.push({ type: 'effect_added', targetId: t.id, effect: { id: `${effId(c.feat.key, c.i, a.id)}:${d.durum}`, name: nameOf(c), sourceId: a.id, grants: [d.durum], ...untilOf(state, { tur: 'x', sure: d.sure ?? 1 }) } as ActiveEffect });
  }
  const it = typeof p.itFt === 'number' ? p.itFt : 0;
  const cek = typeof p.cekFt === 'number' ? p.cekFt : 0;
  if ((it > 0 || cek > 0) && a.pos && t.pos && state.map) out.push(...forcedMove(applyEvents(state, out), t.id, it > 0 ? 'push' : 'pull', it || cek, a.id, rng, { origin: a.pos }));
  return out;
}

/** Bir ilkeli çalıştırır (düğme ya da otomatik tetik). */
function runPrim(state: BattleState, c: Ctx): BattleEvent[] | string {
  const { actor: a, p, rng } = c;
  const name = nameOf(c);
  const key = c.feat.key;
  const id = effId(key, c.i, a.id);
  const effect = (t: Combatant, body: Partial<ActiveEffect>, eid = id): BattleEvent =>
    ({ type: 'effect_added', targetId: t.id, effect: { ...body, id: eid, name, sourceId: a.id, ...untilOf(state, p, t.id), ...(p.konsantrasyon === true && katalogGucOn(state) ? { concentration: konsAdi(c.feat) } : {}), ...(p.catlakKapatir === true ? { e218: { ...body.e218, catlakKapatir: true } } : {}) } as ActiveEffect });
  const out: BattleEvent[] = [];
  switch (p.tur) {
    case 'gecicCan': case 'iyilestirme': case 'hasar': case 'durumUygula': case 'isaret': case 'zarEtkisi': case 'gorunmezlik': case 'moralEtkisi': case 'zorlaHareket': case 'meydanOkuma': {
      const ts = p.sec === true ? secilenDostlar(state, c) : p.hedefSec === true ? secilenDusman(state, c) : targetsOf(state, c);
      if (typeof ts === 'string') return ts;
      for (const t of ts) {
        if (p.tur === 'gecicCan') { const n0 = amount(p.miktar, a, rng); /* 209 `tavan`: birikir. */ const n = typeof p.tavan === 'number' ? Math.min(p.tavan, (t.tempHp ?? 0) + n0) : n0; if (n > 0) out.push({ type: 'temp_hp', targetId: t.id, amount: n, label: name }); }
        if (p.tur === 'iyilestirme') {
          if (t.life === 'dead') continue;
          // YAKINDA-SIFIR Tur 4: sen hariç; yalnız yaralı ve en az 1 canı olan.
          if (p.haricKendi === true && t.id === a.id) continue;
          if ((p.haricTur as string[] | undefined)?.includes((t.creatureType ?? '').toLowerCase())) continue;
          if (p.yalnizYarali === true && (t.hp <= 0 || t.hp >= t.maxHp)) continue;
          // Kuyruk K70 (sürüm 54): Beacon of Hope altındaki hedefe en yüksek değer (tek kural `healMax.ts`).
          // YAKINDA-SIFIR Tur 4: iyileştirme eki (`healPlus136`).
          const plus = Math.max(0, ...(a.effects ?? []).map((e) => e.healPlus136 ?? 0));
          const miktar = p.yuvaBasina === true ? yuvaKat(String(p.miktar), c.yuva ?? 1) : p.miktar;
          const n = Math.max(0, Math.min((beaconMax(state, t, formul(miktar, a), BEACON_K70_VERSION) ?? amount(miktar, a, rng)) + plus, (typeof p.tavanYuzde === 'number' ? Math.floor((t.maxHp * p.tavanYuzde) / 100) : t.maxHp) - t.hp));
          out.push({ type: 'healed', actorId: a.id, targetId: t.id, label: name, amount: n, targetHpAfter: t.hp + n });
          for (const d of (p.durumKaldir as string[] | undefined) ?? []) if (t.conditions.includes(d)) out.push({ type: 'condition_ended', targetId: t.id, condition: d, reason: name });
        }
        if (p.tur === 'hasar') {
          const sv = saveEvent(state, c, t, formul(p.zar, a), p.hasarTuru as string, !!(p.save as { yari?: boolean } | undefined)?.yari);
          out.push(sv.ev);
          // Görev YAKINDA-SIFIR (136+): kurtulmayı geçemeyene (kurtulmasızda her hedefe) ek etki: durum, hız, AC, konsantrasyon dezavantajı, itme.
          if (yakindaOn(state) && !sv.success) out.push(...failExtras(applyEvents(state, out), c, t.id));
        }
        if (p.tur === 'durumUygula') {
          const ck = `${key}#${c.i}`;
          if (t.effects?.some((e) => e.id === resistImmunityId('pk', ck, a.id))) continue;
          // Görev YAKINDA-SIFIR (136+): boyut sınırı.
          if (yakindaOn(state) && typeof p.boyutSiniri === 'string' && sizeRank(t.size) > sizeRank(p.boyutSiniri as Combatant['size'])) continue;
          // KUCUK-MOTOR 3 (202 verisi): auranın hasarıyla: duruma bağışık olana zar attırılmaz (Legendary Resistance boşa gitmez).
          if (p.olayKaynagi === 'aura' && bagisikMi(state, t, p.durum as string, a.id)) continue;
          const foe = t.side !== a.side;
          const sv = p.save && foe ? saveEvent(state, c, t, null, '', false) : null;
          if (sv) out.push(sv.ev);
          if (sv?.success) { if (p.cesaret !== undefined) out.push(resistImmunityEvent(state, t, 'pk', ck, a, p.cesaret as number)); continue; }
          const save = p.save as Record<string, unknown> | undefined;
          // Görev YAKINDA-SIFIR (136+): Prone süren etki değil durum (kalkınca biter); ek durumlar ve itme/çekme.
          if (p.durum === 'Prone' && yakindaOn(state)) { if (!t.conditions.includes('Prone')) out.push({ type: 'condition_changed', targetId: t.id, condition: 'Prone', present: true, reason: name, sourceId: a.id }); }
          else out.push(effect(t, { grants: [p.durum as string], ...(p.tekrarKurtulma && save ? { repeatSave: { ability: save.yetenek as Ability, dc: dcOf(save, a) } } : {}),
            // Görev YAKINDA-SIFIR (136+): sahibinin tarafından gelen hasarla biter (büyüleme).
            ...(p.hasarlaBiter === true && yakindaOn(state) ? { breakOnDamage: 'casterSide' as const } : {}),
            // Görev KUCUK-MOTOR 1 (198 verisi): gerçek Charmed: büyülenen sahibine saldıramaz (`range.ts` `charmedAgainst`).
            ...(p.buyuleyen === true ? { charm: true } : {}) }));
          if (yakindaOn(state)) out.push(...condExtras136(applyEvents(state, out), c, t));
        }
        if (p.tur === 'isaret') {
          const mid = markId(a.id, (p.id as string | undefined) ?? `${key}-${c.i}`);
          if (val<boolean>(p, 'tek')) for (const o of Object.values(state.combatants)) if (o.id !== t.id && o.effects?.some((e) => e.id === mid)) out.push({ type: 'effect_ended', targetId: o.id, effectId: mid, name, reason: 'used' });
          const av = val<string>(p, 'avantaj');
          out.push(effect(t, { icon: '◎', ...(av === 'herkes' ? { attackedAdv: true } : av === 'isaretleyen' ? { attackedAdvBy: a.id } : {}),
            // P10 (sürüm 39+): işaretlinin etkilerine karşı işaretleyenin kurtulmaları avantajlı.
            ...(p.kurtulmaAvantaji === true && p10On(state) ? { pkSaveAdvFor: a.id } : {}) }, mid));
        }
        if (p.tur === 'zarEtkisi') {
          // Görev YAKINDA-SIFIR (136+): düşmana kurtulmalı zar etkisi ve konsantrasyon dezavantajı.
          // Tur 5: kendine kurtulmalı etki (Berserker Axe laneti: WIS kurtulmasını geçemezse çılgınlık).
          if (p.save && (t.side !== a.side || t.id === a.id) && yakindaOn(state)) { const sv = saveEvent(state, c, t, null, '', false); out.push(sv.ev); if (sv.success) continue; if (p.basarisizYuzey) out.push(...altYuzey(applyEvents(state, out), a, t.id, p.basarisizYuzey)); }
          out.push(effect(t, { ...zarBody(p, a), ...(p.konsantrasyonDez === true && yakindaOn(state) ? { concDis: true } : {}), ...(p.susturur === true && yakindaOn(state) ? { muted: true, icon: '🤐' } : {}) }));
        }
        // P7: meydan okuma (kurtulmalıysa başarısızlıkta).
        if (p.tur === 'meydanOkuma') {
          if (p.save) { const sv = saveEvent(state, c, t, null, '', false); out.push(sv.ev); if (sv.success) continue; }
          out.push(effect(t, { tauntBy: a.id, icon: '⚔' }));
        }
        if (p.tur === 'gorunmezlik') out.push(effect(t, { grants: ['Invisible'], ...(val<boolean>(p, 'saldirincaBiter') && p.hasarlaAcilir !== true ? { breakOnAct: true } : {}),
          // Görev BOSS-ESYA-KANCA (113): hasar veren saldırı/büyüden sonra turun sonunda açılır (`paket/p113.ts`).
          ...(p.hasarlaAcilir === true ? { p113: { perde: {} } } : {}) }));
        if (p.tur === 'moralEtkisi' && moraleOn(state) && t.moralMax !== undefined) {
          const now = t.moral ?? t.moralMax;
          const to = Math.max(0, Math.min(t.moralMax, now + flatNum(p.miktar, a)));
          if (to !== now) out.push({ type: 'moral_changed', targetId: t.id, delta: to - now, moral: to, reason: 'toparlama', byId: a.id });
        }
        if (p.tur === 'zorlaHareket' && a.pos && t.pos) {
          const lim = p.boyutSiniri as string | undefined;
          if (lim && sizeRank(t.size) > sizeRank(lim as Combatant['size'])) continue;
          if (p.save) { const sv = saveEvent(state, c, t, null, '', false); out.push(sv.ev); if (sv.success) continue; }
          const mode: ForcedMode = ({ it: 'push', cek: 'pull', yana: 'slide' } as Record<string, ForcedMode>)[val<string>(p, 'yon')] ?? 'push';
          out.push(...forcedMove(applyEvents(state, out), t.id, mode, ft(p, 'mesafeFt', a), a.id, rng, { origin: p.merkezden === true && c.hit?.pos && c.hit.id !== t.id ? c.hit.pos : a.pos }));
          // P7: itmeden sonra yere serme.
          const moved = applyEvents(state, out).combatants[t.id];
          if (val<string>(p, 'sonrasi') === 'yereSer' && moved && moved.hp > 0 && !moved.conditions.includes('Prone')) out.push({ type: 'condition_changed', targetId: t.id, condition: 'Prone', present: true, reason: name, sourceId: a.id });
        }
      }
      return out;
    }
    // P10 (sürüm 39+): hız dosta ya da düşmana (eksi değerle yavaşlatma; düşmanda kurtulmalı).
    case 'hiz': {
      if ((val<string>(p, 'hedef') ?? 'kendi') !== 'kendi') {
        if (!p10On(state)) return [];
        const ts = targetsOf(state, c);
        if (typeof ts === 'string') return ts;
        for (const t of ts) {
          if (p.save && t.side !== a.side) { const sv = saveEvent(state, c, t, null, '', false); out.push(sv.ev); if (sv.success) continue; if (p.basarisizYuzey) out.push(...altYuzey(applyEvents(state, out), a, t.id, p.basarisizYuzey)); }
          out.push(effect(t, { speedFt: flatNum(p.artiFt, a), icon: flatNum(p.artiFt, a) < 0 ? '🐢' : '💨' }));
        }
        return out;
      }
      const body = passiveBody(p, a);
      // Görev YAKINDA-SIFIR (136+): bu hareket fırsat saldırısı tetiklemez (`firsatYok`).
      // KUCUK-MOTOR 2 (199 verisi): eylemsiz Disengage (Fıçı Dansı).
      const bedava: BattleEvent[] = p.bedavaDisengage === true ? [{ type: 'disengaged', actorId: a.id }] : [];
      return body ? [...bedava, effect(a, { ...body, ...(p.firsatYok === true && yakindaOn(state) ? { noProvoke: true } : {}),
        ...(typeof p.carpan === 'number' && yakindaOn(state) ? { speedMult: p.carpan } : {}), ...(p.ekEylem === true && yakindaOn(state) ? { extraAction: true } : {}) } as Partial<ActiveEffect>)] : [];
    }
    case 'ucus': {
      // Kuyruk U1a (sürüm 61+): kademe parametreleri; süre `sureDakika` ya da `sure`; zorunlu inişte kendi turunda uçuş hemen.
      if (!u1aOn(state)) { const body = passiveBody(p, a); return body ? [effect(a, body as Partial<ActiveEffect>)] : []; }
      const q = ucusAt(p, paketLevel(a));
      const rounds = ucusRounds(q);
      const parent = { ...ucusBody(q, a.speed, (v) => flatNum(v, a)), id, name, sourceId: a.id, icon: '🪽', ...(rounds === null ? {} : { until: state.round + rounds - 1 }) } as ActiveEffect;
      const evs: BattleEvent[] = [{ type: 'effect_added', targetId: a.id, effect: parent }];
      if (parent.pkGlide && state.order[state.turnIndex] === a.id) evs.push(glideSubEvent(a.id, parent, state.round));
      return evs;
    }
    case 'boyut': {
      const body = passiveBody(p, a, state) as Partial<ActiveEffect>;
      if (!boyut2On(state)) return [effect(a, body)];
      // Görev BOYUT-GERCEK-2 (190+): gerçek boyut (`boyut.ts`); aynı alt sınıfın (eşyanın) kademeleri tek grup. `hedef: cagri`: çağırdığı yaratık.
      const hedefler = val<string>(p, 'hedef') === 'cagri' ? paketCagrilari(state, a, p) : [a];
      if (!hedefler.length) return cagriYok(a, p);
      for (const t of hedefler) {
        const ev = effect(t, { ...body, k109: { sizeGrup: `pk:${key.split('/')[0] as string}` } }) as Extract<BattleEvent, { type: 'effect_added' }>;
        const r = boyutluEtki(applyEvents(state, out), t, ev.effect);
        out.push({ ...ev, effect: r.effect }, ...darNotu(name, t.name, r));
      }
      return out;
    }
    case 'aura': case 'engeldenGec': case 'koruma': case 'algi': case 'saldirmadanSave': {
      const body = p.tur === 'aura' ? { auras: [auraSpec(p, a, c.i, state)] } : passiveBody(p, a);
      return body ? [effect(a, body as Partial<ActiveEffect>)] : [];
    }
    case 'bicim': {
      // KATALOG-GUC (218 verisi): `grup`: aynı gruptaki önceki biçim biter (Element Uyumu'nun yeni seçimi).
      if (typeof p.grup === 'string') for (const q of (a.paket?.ozellikler ?? []).flatMap((f) => f.ilkeller)) {
        const once = q.tur === 'bicim' && q.grup === p.grup && q.id !== p.id ? a.effects?.find((e) => e.id === formId(a.id, q.id as string)) : undefined;
        if (once) out.push({ type: 'effect_ended', targetId: a.id, effectId: once.id, name: once.name, reason: 'used' });
      }
      const body: Record<string, unknown> = {};
      if (p.acBonusu !== undefined) body.ac = flatNum(p.acBonusu, a);
      if (p.hizFt !== undefined) body.speedFt = flatNum(p.hizFt, a);
      if (p.ucusFt !== undefined) body.fly = flatNum(p.ucusFt, a);
      if (p.direncler) body.resist = p.direncler;
      if (p.ekHasar !== undefined) { body.hitDie = formul(p.ekHasar, a); if (p.hasarTuru && p.hasarTuru !== 'silah') body.hitType = p.hasarTuru; }
      if (p.saldiriAvantaji) body.attackAdv = true;
      // KUCUK-MOTOR 3 (202 verisi): su altında soluk alır.
      if (p.suSolur === true) body.waterBreathing = true;
      // YAKINDA-SIFIR (136 verisi): biçimin erişim eki.
      if (typeof p.erisimFt === 'number') body.reachPlus = p.erisimFt;
      // Görev BOYUT-GERCEK-2 (190+): uzayan kılık (dikey boy ve jeton; boyut sınıfı, erişim ve hasar aynı).
      if (typeof p.boyCarpani === 'number' && boyut2On(state)) body.uzun = uzunKilik(a, p.boyCarpani, p.enCarpani as number | undefined);
      // Tur 5 (136 verisi): ilk uygun saldırıdan sonra biter (özel ok, tek vuruşluk kaplama; `p136.ts`).
      if (typeof p.saldiridaBiter === 'string' && yakindaOn(state)) body.endsOnAttack136 = p.saldiridaBiter;
      if (typeof p.gurultuFt === 'number') body.e218 = { gurultuFt: p.gurultuFt };
      if (yakindaOn(state)) {
        // Tur 5 (136 verisi): eliksir güçleri (kritik eşiği, büyü DC/saldırısı, konsantrasyon/durum avantajı, sonraki savaşın inisiyatifi).
        if (typeof p.kritikEsik === 'number') {
          const base = Math.min(a.critOn ?? 20, ...(a.effects ?? []).filter((e) => !e.eliksir136).map((e) => e.pkCritOn ?? 20));
          body.pkCritOn = base <= p.kritikEsik ? Math.max(typeof p.kritikEnAz === 'number' ? p.kritikEnAz : 18, base - 1) : p.kritikEsik;
        }
        if (typeof p.buyuDc === 'number') body.spellDc136 = p.buyuDc;
        if (typeof p.buyuSaldiri === 'number') body.spellAtk136 = p.buyuSaldiri;
        // METIN-DUZELT PR F (209 verisi): sahibinin ilk büyüsünden sonra biter (`esyaOlay209.ts`).
        if (p.ilkBuyu === true) body.e209 = { ilkBuyu: true };
        if (p.konsantrasyonAvantaji === true) body.concAdv = true;
        if (Array.isArray(p.durumAvantaji)) body.saveAdvAgainst = p.durumAvantaji;
        if (typeof p.inisiyatif === 'number') body.init136 = p.inisiyatif;
        if (p.baskinYok === true) body.noSurprise136 = true;
        if (p.eliksir === true) {
          // Aynı anda tek eliksir: yenisi öncekini bitirir.
          const item = key.startsWith('esya:') ? key.slice(5).split('/')[0] as string : key;
          body.eliksir136 = item;
          for (const e of a.effects ?? []) if (e.eliksir136) out.push({ type: 'effect_ended', targetId: a.id, effectId: e.id, name: e.name, reason: 'dispelled' });
        }
      }
      // Görev BOYUT-ALT-SINIF (193+): biçimin gerçek boyutu ve kısıtları (yerinden kıpırdamaz, eylemsiz, ona saldırı dezavantajlı).
      const v193 = boyut3On(state);
      if (v193) {
        if (p.hareketsiz === true) body.speedZero = true;
        if (p.eylemsiz === true) { body.noAttack = true; body.noCastForm = true; body.noReactions = true; }
        if (p.saldirilanDezavantaj === true) body.attackedDis = true;
        if (typeof p.boyut === 'string') body.k109 = { sizeGrup: `pk:${key.split('/')[0] as string}` };
      }
      const ev = effect(a, { ...body, icon: p.eliksir === true && yakindaOn(state) ? '⚗' : '✦' } as Partial<ActiveEffect>, formId(a.id, p.id as string)) as Extract<BattleEvent, { type: 'effect_added' }>;
      if (v193 && typeof p.boyut === 'string') {
        const r = bicimBoyu(applyEvents(state, out), a, ev.effect, p.boyut as Combatant['size']);
        out.push({ ...ev, effect: r.effect }, ...darNotu(name, a.name, r));
      } else out.push(ev);
      if (p.gecicCan !== undefined) { const n = amount(p.gecicCan, a, rng); if (n > 0) out.push({ type: 'temp_hp', targetId: a.id, amount: n, label: name }); }
      return out;
    }
    // Görev METIN-DUZELT PR G (212 verisi): koşu ve sıçrayış (`paket/p212.ts`).
    case 'hucum': return hucumEvents(state, a, p, name, c.to, kurtulma212(c), rng);
    case 'sicrayisSaldirisi': {
      const api = strikeApi();
      return api ? sicrayisEvents(state, a, c.feat, p, name, c.to, api, (s, t) => { const r = runPrim(s, { ...c, actor: s.combatants[a.id] as Combatant, p: p.isabette as Ilkel, hit: t, manual: false }); return typeof r === 'string' ? [] : r; }, rng) : 'Saldırı yok.';
    }
    // Görev HEX-TAKIM (214 verisi): iki formlu silah (`paket/p214.ts`); kurtulma hedefin iyisiyle (STR ya da DEX).
    case 'silahFormu': return formDugmesi(state, a, c.feat, p);
    case 'kiskac': {
      const api = strikeApi();
      const t = c.targetId ? state.combatants[c.targetId] : undefined;
      if (!api) return 'Saldırı yok.';
      return kiskacEvents(state, a, c.feat, p, c.i, name, t, api, (s, h, dice, type, yari) => {
        const save = p.save as { yetenek: Ability; dc: number };
        const diger = p.digerYetenek as Ability | undefined;
        const yetenek = diger && (h.saves[diger] ?? 0) > (h.saves[save.yetenek] ?? 0) ? diger : save.yetenek;
        return saveEvent(s, { ...c, actor: s.combatants[a.id] as Combatant, p: { ...p, save: { ...save, yetenek } } }, h, dice, type, yari);
      }, rng);
    }
    case 'buyuKaldir': return c.manual ? buyuKaldirDugmesi(state, a, p, c.targetId ? state.combatants[c.targetId] : undefined, c.to, flatNum(p.enCokSeviye, a), name, rng) : c.hit ? buyuKaldirEvents(state, a, c.hit, flatNum(p.enCokSeviye, a), name, rng) : [];
    case 'isinlan': {
      if (!state.map || !a.pos) return 'Işınlanma yalnızca haritalı savaşta.';
      if (p.hedefYani === true) return hedefYaninaIsinla(state, a, c.hit, ft(p, 'mesafeFt', a), name, rng);
      // PAKET-DUZELT-156 (156+): kendiliğinden tetikte (`hasarAlinca` tepkisi) varış, menzilde görülen ve düşmanlardan en uzak boş altıgen.
      if (p.baskasi === true) return baskasiniIsinla(state, a, c.manual && c.targetId ? state.combatants[c.targetId] : undefined, p, name, c.to, kurtulma212(c), rng);
      const to = c.to ?? (!c.manual && paket156On(state) ? escapeHex(state, a, ft(p, 'mesafeFt', a)) ?? undefined : undefined);
      if (!to) return 'Varış altıgenini seç.';
      const why = teleportProblem(state, a, to, { rangeFt: ft(p, 'mesafeFt', a), sight: val<boolean>(p, 'gorus'), dim: p.varisLos === true });
      if (why) return why;
      return withArrival(state, [], [teleportEvent(a, to, name)], rng);
    }
    case 'yuzeyOlustur': {
      // P7: otomatik tetikte merkez: vurulan/öldürülen, yoksa sahibinin altıgeni.
      const center = c.to ?? c.hit?.pos ?? (c.manual ? undefined : a.pos ?? undefined);
      if (!state.map || !center) return 'Yüzeyin yerini seç.';
      if (a.pos && hexToFt(uzak166(state, a, center), state) > ft(p, 'menzilFt', a)) return `${ft(p, 'menzilFt', a)} ft içinde olmalı.`;
      const hexes = hexesAround(state, center, Math.floor(ftToHex(ft(p, 'yaricapFt', a), state)));
      const kind = p.yuzey as string;
      if (kind.startsWith('engel:')) {
        const s = val<number | 'kalici' | undefined>(p, 'sure');
        return barrierEvents(state, a, kind.slice(6), hexes, typeof s === 'number' ? s : undefined);
      }
      const s0 = val<number | 'kalici' | undefined>(p, 'sure');
      const evs: BattleEvent[] = [];
      if (kind !== 'alan') {
        const ev = surfaceEvent(state, kind as Parameters<typeof surfaceEvent>[1], hexes, a.id, a.side, p.yuzeyDc as number | undefined);
        // KATALOG-GUC (218 verisi): kartın durumu yüzey verisininkinin yerine (`yuzeyDurum`), örtüsüz (`ortusuz`).
        if (ev.type === 'zone_created' && (p.yuzeyDurum || p.ortusuz)) ev.zone = { ...ev.zone, spec: yuzeyKurali(ev.zone, p) };
        // P6: verilen süre yüzeyin veri süresinin yerine (kalıcı: süresiz).
        if (ev.type === 'zone_created' && s0 !== undefined) { const { until: _u, ...z } = ev.zone; evs.push({ ...ev, zone: s0 === 'kalici' ? z : { ...z, until: state.round + s0 - 1 } }); } else evs.push(ev);
        // KATALOG-GUC (218 verisi) `hemen`: yüzeyin içinde kalanlar girmiş gibi zarını hemen atar.
        const yz = evs[0];
        if (p.hemen === true && yz?.type === 'zone_created') evs.push(...hemenTetik(state, yz.zone, rng));
      }
      // YAKINDA-SIFIR Tur 4 (136+): büyülü karanlık (Darkness büyüsünün alan kuralıyla: yoğun örtü, ışıkları kapatır; konsantrasyonsuz).
      if (p.karanlik === true && yakindaOn(state)) {
        let n = 1;
        while ((state.map.zones ?? []).some((z) => z.id === `pk-karanlik:${a.id}:${n}`)) n++;
        evs.push({ type: 'zone_created', zone: { id: `pk-karanlik:${a.id}:${n}`, spellId: 'darkness', name, casterId: a.id, side: a.side, dc: 0, slotLevel: 2, hexes,
          ...(s0 === undefined ? { until: state.round + 9 } : s0 === 'kalici' ? {} : { until: state.round + s0 - 1 }) } });
      }
      // P6: zemin etkisi (satır içi kurallı alan: tur başı/sonu/giriş, kurtulma, hasar, durum, zorlu arazi).
      const zaman = (p.zaman as string[] | undefined) ?? [];
      if (zaman.length || p.zorluArazi || p.hasar !== undefined || p.durum !== undefined || p.iyilestir !== undefined) {
        const save = p.save as Record<string, unknown> | undefined;
        const on = zaman.map((z) => (z === 'turBasi' ? 'start' : z === 'turSonu' ? 'end' : 'enter') as 'start' | 'end' | 'enter');
        const spec = {
          ...(on.length ? { on } : {}), ...(p.zorluArazi ? { difficult: 2 } : {}), ...(save ? { save: save.yetenek as Ability, ...(save.yari ? { half: true } : {}) } : {}),
          ...(p.hasar !== undefined ? { damage: formul(p.hasar, a), damageType: p.hasarTuru as string } : {}), ...(p.durum ? { conditions: [p.durum as string] } : {}),
          ...(val<string>(p, 'hedefler') === 'dusmanlar' ? { targets: 'enemies' as const } : val<string>(p, 'hedefler') === 'dostlar' ? { targets: 'allies' as const } : {}),
          ...(p.iyilestir !== undefined ? { heal: formul(p.iyilestir, a) } : {}), ...(p.direncYokSay === true ? { direncYokSay: true as const } : {}), ground: true, icon: '◈',
        };
        let n = 1;
        const gercek = p.zemin as 'ice' | 'web' | undefined;
        while ((state.map.zones ?? []).some((z) => z.id === (gercek === 'ice' ? `surface:ice:${n}` : `pk-zemin:${a.id}:${n}`))) n++;
        const zone0: SpellZone = { id: `pk-zemin:${a.id}:${n}`, spellId: `pk:${key}#${c.i}`, name, casterId: a.id, side: a.side, dc: save ? dcOf(save, a) : 0, slotLevel: 0, hexes,
          ...(s0 === undefined ? { until: state.round + 9 } : s0 === 'kalici' ? {} : { until: state.round + s0 - 1 }), spec, ...(p.hasar !== undefined ? { damage: formul(p.hasar, a) } : {}) };
        // METIN-DUZELT PR H (211 verisi): gerçek buz ya da ağ; `hemen`: açılınca içindekiler zarını hemen atar.
        const zone = gercek ? gercekZemin(gercek, zone0, spec, n) : zone0;
        evs.push({ type: 'zone_created', zone });
        if (p.hemen === true) {
          evs.push(...hemenTetik(state, zone, rng));
        }
      }
      return evs;
    }
    case 'ekSaldiri': {
      const api = strikeApi();
      if (!api) return 'Saldırı yok.';
      // Görev YAKINDA-SIFIR Tur 4 (136+): olaydaki yaratığa (ıskalayan saldırgana karşılık; özelliğin silahıyla, `bag: silahsiz` Unarmed Strike).
      if (val<string>(p, 'hedef') === 'olaydaki' && yakindaOn(state)) {
        const foe = c.hit;
        if (!foe || !alive(foe) || foe.side === a.side) return 'Hedef yok.';
        const wopt = c.feat.silah ? a.weaponOptions.find((o) => o.weaponId === c.feat.silah && !o.ranged) : undefined;
        if (!api.can(state, a.id, foe.id, wopt)) return 'Hedef erişimde değil.';
        return api.strike(state, a.id, foe.id, rng, wopt);
      }
      if (val<string>(p, 'hedef') === 'dost') {
        const ally = c.manual && c.targetId ? state.combatants[c.targetId] : undefined;
        if (!ally || !alive(ally) || ally.side !== a.side || ally.id === a.id) return 'Bir dost seç.';
        if (!within(state, a, ally, ft(p, 'menzilFt', a))) return `${ft(p, 'menzilFt', a)} ft içinde olmalı.`;
        const allyName = ally.name;
        if (!canReact(ally)) return `${allyName} tepkisini kullandı.`;
        const foe = foesOf(state, ally).filter((f) => api.can(state, ally.id, f.id)).sort((x, y) => x.hp - y.hp)[0];
        if (!foe) return `${ally.name} hiçbir düşmana erişemiyor.`;
        const react = reactionUsed(ally, { id: usedKey(key, c.i), name }, 'ally', a.id);
        return [react, ...api.strike(applyEvents(state, [react]), ally.id, foe.id, rng)];
      }
      // Görev YAKINDA-SIFIR (136+): erişimdeki bütün düşmanlara birer saldırı (kasırga kesimi; bağlı silahla, ek saldırı tetiklemez).
      if (val<string>(p, 'hedef') === 'dusmanlar' && yakindaOn(state)) {
        const wopt = c.feat.silah ? a.weaponOptions.find((o) => o.weaponId === c.feat.silah && !o.ranged) : undefined;
        const r = ft(p, 'menzilFt', a);
        const foes = foesOf(state, a).filter((f) => within(state, a, f, r) && api.can(state, a.id, f.id, wopt)).sort((x, y) => near(state, a)(x) - near(state, a)(y));
        if (!foes.length) return 'Erişimde düşman yok.';
        let cur = state;
        const evs: BattleEvent[] = [];
        for (const f of foes) {
          if ((cur.combatants[a.id]?.hp ?? 0) <= 0 || (cur.combatants[f.id]?.hp ?? 0) <= 0) continue;
          const e = api.strike(cur, a.id, f.id, rng, wopt);
          evs.push(...e);
          cur = applyEvents(cur, e);
        }
        return evs;
      }
      // KANCA-122 (122+): paketin kendi saldırı seçeneği (`silah`; Yeniçeri Tek Atım); 121 ve altında yok.
      if (p.silah && !kanca122On(state)) return 'Bu saldırı bu savaşta yok (savaş eski kurallarla başladı).';
      const opt = p.silah && kanca122On(state) ? paketWeapon(a, p.silah as PaketSilah, name) : undefined;
      const foe = c.manual && c.targetId ? state.combatants[c.targetId]
        : foesOf(state, a).filter((f) => api.can(state, a.id, f.id, opt)).sort((x, y) => x.hp - y.hp)[0];
      if (!foe || !alive(foe) || foe.side === a.side) return 'Bir düşman seç.';
      if (!api.can(state, a.id, foe.id, opt)) return opt ? 'Hedef menzil dışında.' : 'Hedef erişimde değil.';
      // Görev YAKINDA-SIFIR (136+): düğmeyle aynı hedefe birden çok saldırı (`saldiriSayisi`).
      const n = opt && c.manual && yakindaOn(state) && typeof p.saldiriSayisi === 'number' ? Math.max(1, p.saldiriSayisi) : 1;
      let cur = state;
      const evs: BattleEvent[] = [];
      for (let k = 0; k < n; k++) {
        if ((cur.combatants[a.id]?.hp ?? 0) <= 0 || (cur.combatants[foe.id]?.hp ?? 0) <= 0) break;
        const e = api.strike(cur, a.id, foe.id, rng, opt);
        evs.push(...e);
        cur = applyEvents(cur, e);
      }
      return evs;
    }
    case 'cagir': return summonEvents(state, c);
    // P9 (sürüm 38+): düşmanı yönet (taraf değiştirme `dominate`; türe göre süzgeç, kurtulmalı).
    // P11 (sürüm 42+): zar yarışı (karşılıklı d20 + değiştirici; elle zar dahil, zar defteri). Kazanınca hedefte işaret
    // (`pk-yaris:<sen>`, `kosul: zarYarisi`; avantajsız Sneak Attack `sneakFor`).
    case 'zarYarisi': {
      if (!p11On(state)) return [];
      const ts = targetsOf(state, c);
      if (typeof ts === 'string') return ts;
      const t = ts[0];
      if (!t) return 'Bir düşman seç.';
      const modOf = (x: Combatant, key: string | undefined) => (key && (x.skills as Record<string, number>)[key] !== undefined ? (x.skills as Record<string, number>)[key] as number
        : (x.modifiers as Record<string, number>)[key ?? 'wis'] ?? 0);
      // Görev BECERI-SRD (144+, D8): beceri anahtarı kimliğe normalleşir ("Insight" → insight), ortak kontrol yolu (skillBonus:
      // Jack/Primal Knowledge/beceri eki; kip: Poisoned/Frightened/Rage; eklenti zarları); beceri yoksa yetenek değiştiricisi.
      const side = (x: Combatant, sk: string | undefined, ab: string | undefined): number => {
        const skill = skillKeyOf(sk);
        if (!skill) return rollDie(20, rollTag(rng, { kind: 'check', by: x.id })) + ((x.modifiers as Record<string, number>)[(ab ?? sk ?? 'wis').toLowerCase()] ?? 0);
        const bonus = skillBonus(x, skill);
        const mode = skillCheckMode(state, x, skill);
        const d = rollD20(mode, rollTag(rng, { kind: 'check', by: x.id, bonus }));
        return finishCheck(x, skill, d.kept, bonus, null, mode, rng).total;
      };
      const srd = beceriSrdOn(state);
      const mine = srd ? side(a, val<string>(p, 'beceri'), val<string>(p, 'yetenek')) : rollDie(20, rollTag(rng, { kind: 'check', by: a.id })) + modOf(a, val<string>(p, 'beceri') ?? val<string>(p, 'yetenek'));
      const theirs = srd ? side(t, val<string>(p, 'hedefBeceri'), val<string>(p, 'hedefYetenek')) : rollDie(20, rollTag(rng, { kind: 'check', by: t.id })) + modOf(t, val<string>(p, 'hedefBeceri') ?? val<string>(p, 'hedefYetenek'));
      out.push({ type: 'map_note', text: `${name}: ${a.name} ${mine} – ${t.name} ${theirs}` });
      if (mine > theirs) out.push({ type: 'effect_added', targetId: t.id, effect: { id: `pk-yaris:${a.id}`, name, sourceId: a.id, sneakFor: a.id, icon: '🔍', ...untilOf(state, p) } as ActiveEffect });
      return out;
    }
    case 'kontrolEt': {
      if (!p9On(state)) return [];
      const ts = targetsOf(state, c);
      if (typeof ts === 'string') return ts;
      const turler = typeof p.turler === 'string' ? p.turler.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean) : [];
      for (const t of ts) {
        if (turler.length && !turler.includes((t.creatureType ?? '').toLowerCase())) { if (c.manual) return 'Bu yaratık türü yönetilemez.'; continue; }
        // KUCUK-MOTOR 2 (199 verisi): CR ve boss sınırı.
        const sinir = kontrolSiniri(state, a, t, p);
        if (sinir) { if (c.manual) return sinir; continue; }
        // P10 (sürüm 39+): Incapacitated hedefte kurtulma yok.
        const helpless = p.kurtulmasiz === true && p10On(state) && isIncapacitated(t.conditions);
        if (!helpless) {
          const sv = saveEvent(state, c, t, null, '', false);
          out.push(sv.ev);
          if (sv.success) continue;
        }
        // KUCUK-MOTOR 2 (199 verisi): `tek`: yeni yönetilen tutunca önceki serbest kalır.
        if (p.tek === true) for (const o of Object.values(state.combatants)) if (o.id !== t.id && o.effects?.some((e) => e.id === id)) out.push({ type: 'effect_ended', targetId: o.id, effectId: id, name, reason: 'expired' });
        const save = p.save as Record<string, unknown>;
        out.push(effect(t, { dominate: true, icon: '♛', ...(p.tekrarKurtulma ? { repeatSave: { ability: save.yetenek as Ability, dc: dcOf(save, a) } } : tarafKilidiOn(state) ? { yonetimSave: { ability: save.yetenek as Ability, dc: dcOf(save, a) } } : {}) }));
      }
      return out;
    }
    // Kuyruk S2 (sürüm 41+): bağlı silahı ele çağır.
    case 'silahBagi': return bondRecallEvents(state, a, name);
    // P9 (sürüm 38+): zaman durdurma (Time Stop yolu).
    case 'zamanDurdur': {
      if (!p9On(state)) return [];
      // PAKET-DUZELT-155 (155+): zincirlenemez: zaman zaten durmuşken (ek turlarda ya da aynı turda yeniden) kullanılamaz.
      if (paket155On(state) && (state.timeStop?.actorId === a.id || (state.timeStopTurn ?? 0) > 0)) return 'Zaman zaten durdu: ek turda yeniden kullanılamaz.';
      const n = Math.max(1, Math.min(6, amount(p.sayi, a, rng)));
      return [{ type: 'time_stop', actorId: a.id, turns: n }];
    }
    // P7: ortak can havuzu (sahip + yarıçaptaki dostlar, en çok `enCok`).
    case 'ortakCan': {
      const list = (targetsOf(state, { ...c, p: { ...p, hedef: 'dostlar' } }) as Combatant[]).filter((x) => !x.poolId && !x.summon).slice(0, Math.max(2, flatNum(val(p, 'enCok'), a)));
      if (list.length < 2) return 'Havuza katılacak dost yok.';
      let n = Object.keys(state.hpPools ?? {}).length + 1;
      while (state.hpPools?.[`havuz-${n}`]) n++;
      const max = list.reduce((x, m) => x + m.maxHp, 0);
      const pool: BattleEvent = { type: 'hp_pool_created', poolId: `havuz-${n}`, memberIds: list.map((x) => x.id), hp: Math.min(max, list.reduce((x, m) => x + m.hp, 0)), max, label: name };
      // P10 (sürüm 39+): havuz üyelerine direnç (havuza düşen hasar yarıya).
      const res = Array.isArray(p.direncler) && p10On(state) ? list.map((m) => effect(m, { resist: p.direncler as string[], icon: '🛡' }, `pk-havuz-direnc:havuz-${n}:${m.id}`)) : [];
      return [pool, ...res];
    }
    // P7: büyü yuvası geri kazanma (sınır içindeki en yüksek seviye).
    case 'yuvaGeriKazan': {
      // PAKET-DUZELT-155 (155+): `dusukSeviye`: harcanandan en az bir seviye düşük (SRD Expert Divination).
      const low = paket155On(state) && p.dusukSeviye === true && c.slotLevel !== undefined ? c.slotLevel - 1 : Infinity;
      const cap = Math.min(flatNum(val(p, 'enCokSeviye'), a), a.spellSlots.length, low);
      if (cap < 1) return 'Büyü yuvası yok.';
      // CANAVAR-ESYA PR 2 (208+; alt sınıfta 213+): yalnız harcanmış yuva geri gelir (en yüksek uygun seviye).
      if (yalnizHarcanmis(state, c.feat)) {
        const level = harcanmisYuva(a, cap);
        // KATALOG-GUC (218 verisi): çoklu sınıfta ayrı Pact Magic havuzu.
        const pact = p.pactDahil === true ? harcanmisPact(a, cap) : 0;
        if (pact > level) return [{ type: 'slot_created', actorId: a.id, level: pact, pact: true }];
        return level ? [{ type: 'slot_created', actorId: a.id, level }] : YUVA_DOLU(cap);
      }
      return [{ type: 'slot_created', actorId: a.id, level: cap }];
    }
    // P7: kaynak geri kazanma (üst sınır: verilen ya da savaş başındaki değer).
    // Görev BOSS-ESYA-KANCA (113): alan kurtulması (`paket/p113.ts`).
    // KUCUK-MOTOR 2 (199 verisi): `elementler`: hasar türü bu tur seçilmişse o, değilse şimdi seçilir.
    case 'alanKurtulma': {
      const turler = p.elementler as string[] | undefined;
      if (!turler?.length) return alanKurtulmaRun(state, a, p, name, `${id}:${state.round}`, rng, c.to, c.targetId);
      const once = seciliElement(a);
      const sec = once ? [] : elementSecEvents(state, a, turler, c.feat.ad, rng);
      const s1 = sec.length ? applyEvents(state, sec) : state;
      const me = s1.combatants[a.id] as Combatant;
      const tur = seciliElement(me) ?? turler[0];
      const r = alanKurtulmaRun(s1, me, { ...p, hasarlar: ((p.hasarlar as Array<Record<string, unknown>> | undefined) ?? []).map((h) => ({ ...h, hasarTuru: tur })) }, name, `${id}:${state.round}`, rng, c.to, c.targetId);
      return typeof r === 'string' ? r : [...sec, ...r];
    }
    case 'elementSec': return elementSecEvents(state, a, p.elementler as string[], c.feat.ad, rng);
    // YAKINDA-SIFIR Tur 5 (136): anında ölüm (Vorpal Sword, Nine Lives Stealer, Talisman of Pure Good).
    case 'aniOlum': {
      if (!yakindaOn(state)) return [];
      const t0 = c.hit ?? (c.targetId ? state.combatants[c.targetId] : undefined);
      if (!t0) return 'Hedef seç.';
      if (!c.hit && a.pos && t0.pos && hexToFt(uzak166(state, a, t0), state) > ft(p, 'menzilFt', a)) return `${ft(p, 'menzilFt', a)} ft içinde olmalı.`;
      if (!c.hit && t0.side === a.side) return 'Düşman seç.';
      return aniOlumRun(state, c, t0, name);
    }
    // KANCA-122 (122+): vurulan hedef, kullananın bir sonraki turunun sonuna kadar can kazanamaz.
    case 'iyilesmeYok': {
      if (!kanca122On(state)) return [];
      const v = c.hit;
      if (!v || v.hp <= 0 || v.life === 'dead') return [];
      // KANCA-122 D: `sure: hedefTurBasi|hedefTurSonu` ile hedefin sonraki turunun başı/sonu (Alevaltı Kapanmayan Yara).
      const s = val<string>(p, 'sure');
      const span = s === 'hedefTurBasi' || s === 'hedefTurSonu' ? untilOf(state, p) : { endAfterSourceTurn: state.round, until: state.round + 2 };
      return [{ type: 'effect_added', targetId: v.id, effect: { id, name, sourceId: a.id, noHeal: true, ...span, icon: '🩸' } }];
    }
    // KANCA-122 (122+): isabette uygulanan `hasarTuru` hasarının `oran` katı kadar can.
    case 'canCal': {
      if (!kanca122On(state) || !c.dealt || a.hp <= 0) return [];
      const got = Math.floor((c.dealt.byType[p.hasarTuru as string] ?? 0) * Math.max(0, Math.min(1, Number(val<number>(p, 'oran')) || 0)));
      const n = Math.max(0, Math.min(got, a.maxHp - a.hp));
      return n > 0 ? [{ type: 'healed', actorId: a.id, targetId: a.id, label: name, amount: n, targetHpAfter: a.hp + n }] : [];
    }
    // Görev YAKINDA-SIFIR (136+): süregelen hasar (kanama, yanma, zehir), bedel, sonraki isabet.
    case 'surekliHasar': {
      if (!yakindaOn(state)) return [];
      const ts = targetsOf(state, c);
      if (typeof ts === 'string') return ts;
      const sure = val<number | string>(p, 'sure') ?? 2;
      for (const t of ts) {
        if (t.life === 'dead' || t.hp <= 0) continue;
        if (p.save && t.side !== a.side) { const sv = saveEvent(state, c, t, null, '', false); out.push(sv.ev); if (sv.success) continue; }
        const until = typeof sure === 'number' ? { until: state.round + sure } : untilOf(state, p, t.id);
        // Görev KUCUK-MOTOR 1 (198 verisi): `tek`: hedefte bu özellikten tek etki (kim, hangi saldırıyla koyarsa koysun yenisi eskisinin yerine).
        out.push({ type: 'effect_added', targetId: t.id, effect: { id: p.tek === true ? `pk-tek:${key}` : `${id}:${t.id}`, name, sourceId: a.id, icon: p.yanma === true ? '🔥' : '🩸',
          ongoing: { dice: formul(p.zar, a), type: p.hasarTuru as string, save: 'con', dc: 0, noSave: true, ...(p.yanma === true ? { extinguish: true } : {}) },
          ...(typeof p.hizCarpan === 'number' ? { speedMult: p.hizCarpan } : {}),
          ...(p.iyilesinceBiter === true ? { endsOnHeal: true } : {}), ...until } as ActiveEffect });
      }
      return out;
    }
    case 'bedel': {
      if (!yakindaOn(state)) return [];
      const r = rollDice(formul(p.zar, a), rollTag(rng, { kind: 'damage', by: a.id }));
      if (r.total <= 0) return [];
      const fx = damageEffects(a, r.total, (p.hasarTuru as string | undefined) ?? 'necrotic', false, rng);
      return [{ type: 'effect_tick', targetId: a.id, effectId: id, name, damageRolls: r.rolls, appliedDamage: r.total, damageType: (p.hasarTuru as string | undefined) ?? 'necrotic', targetHpAfter: fx.hpAfter, effects: fx.effects }];
    }
    case 'sonrakiIsabet': {
      if (!yakindaOn(state)) return [];
      const olayTur = p.olayTuru === true ? olayTuruOf(p, c.olay) : undefined;
      const type = olayTur ?? (val<string>(p, 'hasarTuru') ?? 'silah');
      const tgt = p.hedefe === true ? (c.hit ?? (c.targetId ? state.combatants[c.targetId] : undefined)) : undefined;
      const sure = val<number | string>(p, 'sure') ?? 'hedefTurSonu';
      const until = sure === 'hedefTurSonu' ? { untilOwnTurnEnd: true, until: state.round + 1 } : sure === 'hedefTurBasi' ? { untilOwnTurnStart: true, until: state.round + 1 } : untilOf(state, p);
      // METIN-DUZELT PR F (209 verisi) `herkes`: hedefe yapılan ilk saldırı, kim yaparsa yapsın, avantajlı.
      if (p.herkes === true) return tgt ? [{ type: 'effect_added', targetId: tgt.id, effect: { id, name, sourceId: a.id, icon: '✦', attackedAdv: true, e209: { tekSaldiri: true }, ...until } as ActiveEffect }] : [];
      const next = { ...(p.zar !== undefined ? { dice: enCokla(formul(p.zar, a), p.enCok), type } : {}), ...(p.saldiri ? { attack: p.saldiri as string } : {}), ...(tgt ? { targetId: tgt.id } : {}), ...(p.avantaj === true ? { adv: true } : {}) };
      return [{ type: 'effect_added', targetId: a.id, effect: { id, name, sourceId: a.id, icon: '✦', p136Next: next,
        ...(p.bonus !== undefined ? { attackBonus136: flatNum(p.bonus, a) } : {}), ...until } as ActiveEffect }];
    }
    // Görev YAKINDA-SIFIR (136+): bu turun saldırıları gizliliği bozmaz (`stealth.ts` `attackRevealEvents`).
    case 'gizliKal': {
      if (!yakindaOn(state) || !a.hidden) return [];
      return [{ type: 'trait_turn', actorId: a.id, trait: 'p136:gizliKal', key: turnKey(state) }];
    }
    case 'kaynakYenile': {
      const r = p.yenile as { id: string; maliyet?: number };
      const id = resKey(a, r.id);
      const cap = p.enCok !== undefined ? flatNum(p.enCok, a) : a.paket?.kaynakBas?.[id] ?? (a.resources[id] ?? 0);
      const now = a.resources[id] ?? 0;
      const to = Math.min(cap, now + (r.maliyet ?? 1));
      return to > now ? [{ type: 'feature_used', actorId: a.id, feature: id, remaining: to }] : [];
    }
    default: return [];
  }
}

// ------------------------------------------------------------------ çağırma

/** Görev BOYUT-GERCEK-2 (190+): yaratığın asıl boyutu sahibinin sınıf seviyesiyle büyür (`boyutSeviye: { "7": "M" }`; ulaşılan en yüksek eşik). */
const yaratikBoyu = (def: Record<string, unknown>, level: number): Monster['size'] | undefined => (typeof def.boyutSeviye === 'string' ? def.boyutSeviye as Monster['size']
  : Object.entries((def.boyutSeviye as Record<string, Monster['size']> | undefined) ?? {}).filter(([l]) => level >= Number(l)).sort((x, y) => Number(y[0]) - Number(x[0]))[0]?.[1]);

/** Paket yaratığı → canavar şablonu (sahibinin seviyesi ve yeterliliğiyle). */
function creatureMonster(def: Record<string, unknown>, owner: Combatant, monsterId: string, boyut?: Monster['size']): Monster {
  // P7: SRD canavarından stat bloğu (eşyadan çağırma: Staff of the Python, Figurine…).
  if (typeof def.canavar === 'string') {
    const m = getMonster(def.canavar);
    return { ...m, id: monsterId, name: def.ad ? (def.ad as { tr: string }).tr : m.name };
  }
  const n = (v: unknown) => flatNum(v, owner);
  const caster = owner.spellAttack ?? owner.proficiency + Math.max(owner.modifiers.int, owner.modifiers.wis, owner.modifiers.cha);
  const list = (def.saldirilar as Array<Record<string, unknown>> | undefined) ?? [];
  const multi = Math.max(1, (def.cokluSaldiri as number | undefined) ?? 1);
  const attacks: MonsterAttack[] = list.map((s, i) => {
    const dmg = formul(s.hasar, owner);
    const type = s.hasarTuru as string;
    const save = s.save as Record<string, unknown> | undefined;
    const ranged = s.tur === 'menzilli';
    return {
      name: s.ad as string, bonus: s.bonus === undefined || s.bonus === 'sahip' ? caster : n(s.bonus), damage: `${dmg} ${type}`, damageDice: dmg, damageType: type,
      repeat: i === 0 ? Math.max(1, multi - (list.length - 1)) : 1,
      ...(save ? { save: { ability: save.yetenek as Ability, dc: dcOf(save, owner), halfOnSave: !!save.yari } } : {}),
      ...(ranged ? { ranged: true, range: (s.menzil as [number, number] | undefined) ?? [30, 120] } : { ranged: false, reachFt: (s.erisimFt as number | undefined) ?? 5 }),
    };
  });
  const hiz = (def.hiz as Record<string, number> | undefined) ?? {};
  const jeton = (def.jeton as Record<string, unknown> | undefined) ?? {};
  const g = typeof jeton.gorsel === 'string' ? jeton.gorsel : JETON_YEDEK;
  const art = JETON_ARKETIP[g] ?? (JETON_ARKETIP[g] === undefined && g !== JETON_YEDEK ? g : JETON_ARKETIP[JETON_YEDEK]);
  const ozel = (def.ozellikler as string[] | undefined) ?? [];
  return {
    id: monsterId, name: (def.ad as { tr: string }).tr, size: boyut ?? (def.boyut as Monster['size']) ?? 'M', ac: n(def.ac), hp: Math.max(1, n(def.hp)), speed: hiz.yurume ?? 30,
    ...(hiz.ucma ? { fly: hiz.ucma } : {}), avatar: `monsters/${art}.webp`, abilities: def.yetenekler as Record<Ability, number>, cr: '0', attacks, traits: '',
    multiattack: multi > 1, ...(ozel.includes('surudeTaktik') ? { packTactics: true } : {}),
    ...(def.direncler ? { resistances: def.direncler as string[] } : {}), ...(def.bagisikliklar ? { immunities: def.bagisikliklar as string[] } : {}),
    ...(def.karanlikGorus ? { darkvision: def.karanlikGorus as number } : {}),
  };
}

/** Sahibine en yakın boş altıgen (menzil içinde). */
function freeHexNear(state: BattleState, owner: Combatant, rangeFt: number, prefer?: Offset, size?: Combatant['size']): Offset | null {
  if (!state.map || !owner.pos) return null;
  // MESAFE-GOVDE-3FT (165+ ince ızgara): çağıranın gövdesinin dışında, çağrılanın gövdesi sığacak biçimde; menzil gövdeden.
  if (size && mesafe165On(state)) return cagriYerleri165(state, { size: owner.size, pos: owner.pos }, size, 1, Math.max(1, Math.floor(ftToHex(rangeFt, state))),
    (h) => !'#WwLl'.includes(state.map?.tiles[h.row]?.[h.col] ?? '#') && terrainAt(state, h).movement !== 'blocked', prefer)[0] ?? null;
  const taken = new Set(Object.values(state.combatants).filter((x) => x.pos && !x.summon?.gone && x.hp > 0).map((x) => `${x.pos?.col},${x.pos?.row}`));
  const cands = hexesAround(state, prefer ?? owner.pos, Math.max(1, Math.floor(ftToHex(rangeFt, state))))
    .filter((h) => !taken.has(`${h.col},${h.row}`) && hexToFt(distance(owner.pos as Offset, h), state) <= rangeFt && !'#WwLl'.includes(state.map?.tiles[h.row]?.[h.col] ?? '#'))
    .sort((x, y) => distance(prefer ?? (owner.pos as Offset), x) - distance(prefer ?? (owner.pos as Offset), y) || x.row - y.row || x.col - y.col);
  return cands[0] ?? null;
}

export const paketMonsterId = (sub: string, id: string) => `pk-${sub}-${id}`;

function summonEvents(state: BattleState, c: Ctx): BattleEvent[] | string {
  const a = c.actor;
  const p = c.p;
  // P7: rastgele yaratık (Bag of Tricks): listeden zarla.
  const pool = Array.isArray(p.rastgele) ? p.rastgele as string[] : null;
  const ref = pool?.length ? pool[rollDie(pool.length, rollTag(c.rng, { by: a.id })) - 1] as string : p.yaratik as string;
  const def = a.paket?.yaratiklar?.[ref];
  if (!def) return 'Yaratık tanımı yok.';
  const spellId = `pk:${c.feat.key}#${c.i}`;
  const out: BattleEvent[] = [];
  if (val<string>(p, 'tekrar') === 'degistir') {
    for (const o of Object.values(state.combatants)) if (o.summon && !o.summon.gone && o.summon.by === a.id && o.summon.spellId === spellId) out.push({ type: 'summon_vanished', actorId: o.id, ownerId: a.id, reason: 'replaced' });
  }
  // P6: konsantrasyon (çağıran konsantre olur; bozulunca `summonCleanup` yaratığı kaldırır).
  const conc = !!p.konsantrasyon;
  if (conc) out.push({ type: 'concentration_started', actorId: a.id, spell: nameOf(c), slotLevel: 0, turn: turnKey(state) });
  let cur = applyEvents(state, out);
  // P6: ölenden mod: bu savaşta ölenlerin karesinde (ceset başına bir kez; taraf ve boyut süzgeci).
  const olenden = val<string>(p, 'mod') === 'olenden';
  const taraf = val<string>(p, 'taraf');
  const lim = (p.boyutSiniri as string | undefined) ?? 'L';
  const corpses = olenden ? Object.values(cur.combatants).filter((x) => x.pos && !x.summon && x.id !== a.id
    && (x.life === 'dead' || (x.side !== a.side && x.hp <= 0)) && a.traitTurns?.[`pk-ceset:${x.id}`] !== 'kullanildi'
    && (p.lanetli !== true || !!a.traitTurns?.[lanetliCeset(x.id)])
    && (taraf === 'hepsi' || (taraf === 'dost') === (x.side === a.side)) && sizeRank(x.size) <= sizeRank(lim as Combatant['size'])
    && !Object.values(cur.combatants).some((o) => o.id !== x.id && o.hp > 0 && !o.summon?.gone && o.pos && x.pos && o.pos.col === x.pos.col && o.pos.row === x.pos.row)
    && (!a.pos || !x.pos || hexToFt(uzak166(state, a, x), state) <= ft(p, 'menzilFt', a)))
    .sort((x, y) => (a.pos && x.pos && y.pos ? distance(a.pos, x.pos) - distance(a.pos, y.pos) : 0) || cmpCode(x.id, y.id)) : [];
  if (olenden && !corpses.length) return p.lanetli === true ? 'Menzilde lanetliyken ölen düşman yok.' : 'Menzilde diriltilecek ölü yok.';
  const count = Math.max(1, Math.min(8, flatNum(val(p, 'sayi'), a), olenden ? corpses.length : 8));
  const monsterId = paketMonsterId(a.paket?.altSinif ?? 'x', ref);
  const monster = creatureMonster(def, a, monsterId, boyut2On(state) ? yaratikBoyu(def, typeof p.seviye155 === 'number' ? p.seviye155 : paketLevel(a)) : undefined);
  registerRiders(def, monsterId);
  const own = val<string>(p, 'inisiyatif') === 'ayri';
  const sure = val<number | 'kalici'>(p, 'sure');
  const jeton = (def.jeton as Record<string, unknown> | undefined) ?? {};
  // Görev BOYUT-ALT-SINIF (193+): `cagirGuclendir.kaliciBuyume`: çağırdığı yaratık kalıcı büyük (sığdığı yerde).
  const buyume = boyut3On(state) ? Math.max(0, ...(a.paket?.ozellikler ?? []).flatMap((f) => f.ilkeller).map((x) => (x.kaliciBuyume === undefined ? 0 : flatNum(x.kaliciBuyume, a)))) : 0;
  const eylemler = (def.eylemler as string[] | undefined) ?? ['saldiri', 'kacin', 'yardim'];
  for (let k = 0; k < count; k++) {
    const corpse = olenden ? corpses[k] : undefined;
    if (corpse) { const used: BattleEvent = { type: 'trait_turn', actorId: a.id, trait: `pk-ceset:${corpse.id}`, key: 'kullanildi' }; out.push(used); cur = applyEvents(cur, [used]); }
    const at = corpse?.pos ?? (state.map ? freeHexNear(cur, a, ft(p, 'menzilFt', a), k === 0 ? c.to : undefined, monster.size) : null);
    if (state.map && !at) break;
    let n = 1;
    while (cur.combatants[`${a.id}-cagri${n}`]) n++;
    const id = `${a.id}-cagri${n}`;
    const { reactions: _r, reactionUses: _u, ...base } = combatantFromMonster(monster, { id, name: `${monster.name} (${a.name})`, height: a.height, kuralSurumu: state.kuralSurumu ?? 1 });
    const initiative = own ? rollDie(20, rollTag(c.rng, { kind: 'initiative', by: id, bonus: abilityModifier(monster.abilities.dex) })) + abilityModifier(monster.abilities.dex) : a.initiative;
    const summon: SummonInfo = {
      by: a.id, spellId, spell: nameOf(c), turn: own ? 'own' : 'after-owner', level: typeof p.seviye155 === 'number' ? p.seviye155 : paketLevel(a), ...(conc ? { concentration: true } : {}),
      ...(sure === 'kalici' ? {} : { until: cur.round + sure - 1 }),
      ...(val<boolean>(p, 'sahipOlunceKaybolur') ? { endsOnOwnerDeath: true } : {}),
      ...(!eylemler.includes('saldiri') ? { noAttack: true } : {}),
      ...(val<string>(p, 'komut') === 'bonus' ? { commandBonus: true } : {}),
      // Kuyruk MB7 (70+): yaratığın `binek` alanı → binek kuralı (yoksa çağrıya binilmez).
      ...(def.binek && typeof def.binek === 'object' && binekMb7On(cur) ? { mount: mountRuleOf(def.binek as Record<string, unknown>, binekMb2On(cur)) } : {}),
    };
    const immune = def.durumBagisikliklari as string[] | undefined;
    const combatant: Combatant = {
      ...base, side: a.side, ownerId: a.ownerId, initiative, pos: cur.map && at ? at : null, proficiency: a.proficiency,
      avatar: { ...base.avatar, bg: a.avatar.bg, ...(jeton.ton !== undefined ? { hue: jeton.ton as number } : {}), ...(jeton.halka ? { ring: jeton.halka as string } : {}) },
      creatureType: (def.tur as string | undefined) ?? (typeof def.canavar === 'string' ? base.creatureType : undefined) ?? 'beast',
      ...(Array.isArray(def.buyusuzDirencler) ? { nonmagicalResist: def.buyusuzDirencler as string[] } : {}),
      ...((def.ozellikler as string[] | undefined)?.includes('tirmanici') ? { traits: [...(base.traits ?? []), 'climber'] } : {}),
      ...(!eylemler.includes('saldiri') ? { attacks: [], multiattack: false } : {}),
      ...(buyume ? { kaliciBoy: buyume } : {}),
      ...(immune?.length ? { effects: [{ id: `pk-bagisik:${id}`, name: 'Bağışıklık', sourceId: id, auras: [{ id: `pk-bagisik:${id}`, name: 'Bağışıklık', radius: 0, filter: 'allies', trigger: 'passive', effect: { kind: 'conditionImmune', conditions: immune } }] } as ActiveEffect] } : {}),
      summon,
    };
    // Sıradaki yer: sahibinin (ve onun ardından oynayan çağrılarının) ardı ya da kendi inisiyatifi.
    let index: number;
    if (!own) {
      index = cur.order.indexOf(a.id) + 1;
      while (index < cur.order.length && cur.combatants[cur.order[index] as string]?.summon?.by === a.id && cur.combatants[cur.order[index] as string]?.summon?.turn === 'after-owner') index++;
    } else {
      const j = cur.order.findIndex((oid) => (cur.combatants[oid]?.initiative ?? 0) < initiative);
      index = j < 0 ? cur.order.length : j;
    }
    // Görev D2 (88+): ödünç canavar ya da arketip savaş başındaki gibi canavar özellikleri ve yetenekleriyle.
    const evs = lateSummonEvents(cur, { type: 'summoned', ownerId: a.id, spell: nameOf(c), combatant, index }, monster);
    out.push(...evs);
    cur = applyEvents(cur, evs);
  }
  return out.some((e) => e.type === 'summoned') ? out : 'Çağırma için boş yer yok.';
}

/** Paket yaratığının saldırı eklerini kaydeder (`attack-riders` biçimi; olaylar değil, yürütme verisi). */
function registerRiders(def: Record<string, unknown>, monsterId: string): void {
  for (const s of (def.saldirilar as Array<Record<string, unknown>> | undefined) ?? []) {
    if (s.ek && typeof s.ek === 'object') registerSummonRider(`${monsterId}:${s.ad as string}`, { status: 'uygulandı', ...(s.ek as object) } as Parameters<typeof registerSummonRider>[1]);
  }
}
function registerAllRiders(state: BattleState): void {
  for (const c of Object.values(state.combatants)) for (const [ref, def] of Object.entries(c.paket?.yaratiklar ?? {})) registerRiders(def, paketMonsterId(c.paket?.altSinif ?? 'x', ref));
}

// ------------------------------------------------------------------ düğme (use_feature)

/** Düğmenin yuva başına zarı (193+ `iyilestirme.yuvaBasina`: menüde yuva seviyesi başına bir satır, `use_feature.amount` = yuva seviyesi); yoksa null. */
export const yuvaZari = (actor: Combatant, key: string): string | null => (dugmeOf(actor, key)?.prims.find(({ p }) => p.yuvaBasina === true)?.p.miktar as string | undefined) ?? null;
/** `n`. seviye yuvanın zarı: "1d8" → "3d8". */
export const yuvaKat = (zar: string, n: number): string => zar.replace(/^\d+/, (k) => String(Number(k) * n));

function pickDugme(actor: Combatant, f: UsableFeature): Dugme | undefined { return dugmeOf(actor, f.key); }

/** Sahibin bu paketten çağırdığı ayaktaki yaratıklar (`yaratik` verilirse yalnız o). */
const paketCagrilari = (state: BattleState, a: Combatant, p: Ilkel): Combatant[] => Object.values(state.combatants).filter((c) => c.summon?.by === a.id && !c.summon.gone && c.hp > 0
  && c.summon.spellId.startsWith('pk:') && (p.yaratik === undefined || c.monsterId === paketMonsterId(a.paket?.altSinif ?? 'x', p.yaratik as string)));
const cagriYok = (a: Combatant, p: Ilkel): string => `${(a.paket?.yaratiklar?.[p.yaratik as string]?.ad as { tr?: string } | undefined)?.tr ?? 'Çağırdığın yaratık'} savaşta değil.`;

/**
 * Görev BOYUT-GERCEK-2 (190+): tek yararı büyümek olan düğmenin engeli (yaratık savaşta değil, büyüyecek yer yok): hak harcanmaz, menüde
 * nedeniyle soluk durur. Başka yararı da olan düğme (hasar zarı, erişim, biçim, geçici can) sığabildiği en büyük boyutla çalışır: null.
 */
export function boyutEngeli(state: BattleState, actor: Combatant, f: UsableFeature): string | null {
  if (!boyut2On(state) || f.effect.kind !== 'paket') return null;
  const d = pickDugme(actor, f);
  if (!d || d.prims.some(({ p }) => p.tur !== 'boyut' || p.ekHasar !== undefined || p.erisimFt !== undefined)) return null;
  for (const { p } of d.prims) {
    const hedefler = val<string>(p, 'hedef') === 'cagri' ? paketCagrilari(state, actor, p) : [actor];
    if (!hedefler.length) return `${f.name}: ${cagriYok(actor, p)}`;
    const e = { ...passiveBody(p, actor, state), id: 'x', name: f.name, sourceId: actor.id, k109: { sizeGrup: `pk:${d.feat.key.split('/')[0] as string}` } } as ActiveEffect;
    if (hedefler.some((t) => !boyutluEtki(state, t, e).yersiz)) return null;
  }
  return `${f.name}: burada büyüyecek yer yok.`;
}

/** Yalnız harcanmış yuva geri gelir: eşyalarda CANAVAR-ESYA PR 2 (208+), alt sınıfta METIN-SON (213+; tek örneği Uzman Kahin). */
const yalnizHarcanmis = (state: BattleState, feat: PaketOzellik): boolean => yuvaIadeOn(state) && (feat.key.startsWith('esya:') || metinSonOn(state));
/** KATALOG-GUC (218 verisi): kurtulmayı geçemeyenin altıgeninde yüzey (`basarisizYuzey`; `suda`: yalnız sudaysa). */
function altYuzey(state: BattleState, a: Combatant, targetId: string, v: unknown): BattleEvent[] {
  const y = v as { yuzey: string; sure?: number; suda?: boolean };
  const t = state.combatants[targetId];
  if (!state.map || !t?.pos || (y.suda && !inWater(state, t))) return [];
  const ev = surfaceEvent(state, y.yuzey as Parameters<typeof surfaceEvent>[1], [t.pos], a.id, a.side);
  if (ev.type !== 'zone_created' || y.sure === undefined) return [ev];
  const { until: _u, ...z } = ev.zone;
  return [{ ...ev, zone: { ...z, until: state.round + y.sure - 1 } }];
}
/** Yeni alanın içinde kalan her yaratığın ilk tetiği (alan açılınca). */
function hemenTetik(state: BattleState, zone: SpellZone, rng: Rng): BattleEvent[] {
  const out: BattleEvent[] = [];
  let cur = applyEvents(state, [{ type: 'zone_created', zone }]);
  for (const x of Object.values(cur.combatants)) {
    if (!x.pos || x.hp <= 0 || !bodyInZone(cur, zone, x, x.pos)) continue;
    const t = triggerEvents(cur, zone, x.id, rng);
    out.push(...t);
    cur = applyEvents(cur, t);
  }
  return out;
}
/** KATALOG-GUC (218 verisi): yüzeyin kuralı kartın durumuyla ve örtüsüz (yüzey türü, tepkimeleri ve çizimi aynı). */
function yuzeyKurali(z: SpellZone, p: Ilkel): ZoneSpec {
  const { obscured: _o, conditions: _c, ...s } = zoneSpecOf(z) as ZoneSpec;
  return { ...s, ...(p.ortusuz ? {} : _o ? { obscured: _o } : {}), ...(p.yuzeyDurum ? { conditions: [p.yuzeyDurum as string] } : _c ? { conditions: _c } : {}) } as ZoneSpec;
}
/** KATALOG-GUC (218 verisi) `sec`: iyileşecek dostları sahibi seçer (en çok `enCok`); öneri canı oranca en az olanlar. */
function secilenDostlar(state: BattleState, c: Ctx): Combatant[] | string {
  const a = c.actor;
  const list = alliesOf(state, a).filter((x) => (c.p.haricKendi !== true || x.id !== a.id) && x.hp < x.maxHp && !(c.p.haricTur as string[] | undefined)?.includes((x.creatureType ?? '').toLowerCase()) && within(state, a, x, ft(c.p, 'yaricapFt', a)))
    .sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp || cmpCode(x.id, y.id));
  if (!list.length) return 'Menzilde iyileşecek yaralı dost yok.';
  const max = Math.max(1, flatNum(c.p.enCok ?? list.length, a));
  const ids = askPicks(c.rng, { actorId: a.id, label: `${nameOf(c)}: iyileşecek`, options: list.map((x) => ({ id: x.id, label: x.name })), suggested: list.slice(0, max).map((x) => x.id), max });
  return ids.length ? ids.map((id) => state.combatants[id] as Combatant) : 'Bir dost seç.';
}
/** KATALOG-GUC (218 verisi) `hedefSec`: gücün hedefi sahibinin seçtiği düşman (menzilde, görünen); öneri olaydaki yaratık, düştüyse en yakını. */
function secilenDusman(state: BattleState, c: Ctx): Combatant[] | string {
  // Vurulanın çevresinden en çok `enCok` düşman (öneri en yakınları).
  if (val<string>(c.p, 'hedef') === 'vurulanCevresi') {
    const l = targetsOf(state, { ...c, p: { ...c.p, enCok: undefined } }), max = flatNum(c.p.enCok ?? 1, c.actor);
    if (typeof l === 'string' || l.length <= max) return l;
    const ids = askPicks(c.rng, { actorId: c.actor.id, label: nameOf(c), options: l.map((x) => ({ id: x.id, label: x.name })), suggested: l.slice(0, max).map((x) => x.id), max });
    return ids.map((id) => state.combatants[id] as Combatant);
  }
  const a = c.actor, menzil = ft(c.p, 'menzilFt', a);
  const list = foesOf(state, a).filter((x) => within(state, a, x, menzil) && checkReach(state, a, x, { kind: 'effect', rangeFt: menzil }).ok && canSeeTarget(state, a, x)).sort((x, y) => near(state, a)(x) - near(state, a)(y) || cmpCode(x.id, y.id));
  if (!list.length) return [];
  const oneri = list.find((x) => x.id === c.hit?.id) ?? list[0] as Combatant;
  const id = list.length === 1 ? oneri.id : askChoice(c.rng, { actorId: a.id, label: nameOf(c), options: list.map((x) => ({ id: x.id, label: x.name })), suggested: oneri.id });
  return [list.find((x) => x.id === id) ?? oneri];
}
/** KATALOG-GUC (218 verisi) `secimli`: aynı özelliğin aynı tetikteki seçenekli ilkellerinden sahibinin seçtiği; öneri yarı canın altında iyileşme. */
function secimliSira(state: BattleState, a: Combatant, feat: PaketOzellik, tetik: string, rng: Rng, uygun: (p: Ilkel) => boolean): number | null {
  const list = feat.ilkeller.flatMap((p, i) => (p.secimli === true && tetikOf(p) === tetik && uygun(p) ? [{ p, i }] : []));
  if (!list.length) return null;
  const oneri = list.find((x) => (x.p.tur === 'iyilestirme') === (a.hp * 2 <= a.maxHp)) ?? list[0];
  if (list.length === 1) return list[0]!.i;
  const id = askChoice(rng, { actorId: a.id, label: feat.ad, options: list.map((x) => ({ id: String(x.i), label: (x.p.ad as string | undefined) ?? feat.ad })), suggested: String(oneri!.i) });
  return id === null ? oneri!.i : Number(id);
}
const YUVA_DOLU = (cap: number): string => `Geri kazanılacak harcanmış büyü yuvan yok (en çok ${cap}. seviye).`;
/** Bu güç yalnız yuva geri veriyor ve harcanmış uygun yuva yoksa nedeni (düğme soluk durur, hak harcanmaz); yoksa null. */
export function yuvaIadeEngeli(state: BattleState, actor: Combatant, f: UsableFeature): string | null {
  if (!yuvaIadeOn(state) || f.effect.kind !== 'paket') return null;
  const d = pickDugme(actor, f);
  if (!d?.prims.length || !yalnizHarcanmis(state, d.feat) || !d.prims.every((x) => x.p.tur === 'yuvaGeriKazan')) return null;
  const cap = Math.max(...d.prims.map((x) => Math.min(flatNum(val(x.p, 'enCokSeviye'), actor), 9)));
  return harcanmisYuva(actor, cap) || (d.prims.some((x) => x.p.pactDahil === true) && harcanmisPact(actor, cap)) ? null : YUVA_DOLU(cap);
}

/** Görev HEX-TAKIM (214): iki formlu silahın düğmesi: zırhı giyili değil ya da zaten o formda (soluk durur, nedeni yazar); yoksa null. */
export function ikiFormEngeli(actor: Combatant, f: UsableFeature): string | null {
  if (f.effect.kind !== 'paket' || (!actor.kilitliSilah && !actor.weaponOptions.some((o) => o.ikiForm))) return null;
  const d = pickDugme(actor, f);
  return d ? ikiFormEngeli214(actor, d.feat, d.prims.map((x) => x.p)) : null;
}

export function paketProblem(state: BattleState, actor: Combatant, f: UsableFeature, targetId?: string, to?: Offset): string | null {
  // Kuyruk P12 (sürüm 43+): rastgele büyü listesi ve vertigo düğmeleri.
  if (isP12Feature(f.key)) return p12Problem(state, actor, f, targetId, to);
  const d = pickDugme(actor, f);
  if (!d) return 'Bilinmeyen özellik.';
  if (actor.hp <= 0) return 'Ayakta değil.';
  const kilit = ikiFormEngeli(actor, f);
  if (kilit) return kilit;
  const pay = d.prims.find((x) => kaynakRefOf(x.p));
  if (pay && !canPay(actor, pay.p)) return `${f.name}: kullanım kalmadı.`;
  if (d.prims.some((x) => x.p.turdaBir && usedThisTurn(state, actor, d.feat.key, x.i))) return `${f.name}: bu tur kullanıldı.`;
  if (d.prims.every((x) => !kosulOk(state, actor, x.p, targetId ? state.combatants[targetId] : undefined))) return `${f.name}: koşul sağlanmıyor.`;
  const dar = boyutEngeli(state, actor, f) ?? yuvaIadeEngeli(state, actor, f);
  if (dar) return dar;
  const need = dugmeNeeds(d);
  if (need.target && !targetId) return 'Bir hedef seç.';
  if (need.hex && !to && !targetId) return 'Bir altıgen seç.';
  // Hedef ve altıgen denetimi: ilk hedefli ilkelin hedefleri.
  for (const { p, i } of d.prims) {
    if (p.tur === 'isinlan' && to && state.map && actor.pos) {
      // METIN-DUZELT PR G (212): başkasını ışınlamada menzil seçilen yaratıktan ölçülür.
      const why = p.baskasi === true ? baskasiProblem(state, actor, targetId ? state.combatants[targetId] : undefined, p, to) : teleportProblem(state, actor, to, { rangeFt: ft(p, 'mesafeFt', actor), sight: val<boolean>(p, 'gorus'), dim: p.varisLos === true });
      if (why) return why;
    }
    // KATALOG-GUC (218): büyü kaldıran düğme kaldırılacak büyü yoksa kullanılmaz (yük yanmaz).
    if (p.tur === 'buyuKaldir') {
      const r = buyuKaldirDugmesi(state, actor, p, targetId ? state.combatants[targetId] : undefined, to, flatNum(p.enCokSeviye, actor), f.name, () => 0.5);
      if (typeof r === 'string') return r;
      continue;
    }
    if (['dost', 'dostVeyaKendi', 'dusman', 'vurulan', 'alan'].includes(val<string>(p, 'hedef'))) {
      const ts = targetsOf(state, { actor, feat: d.feat, p, i, rng: () => 0.5, targetId, to, manual: true });
      if (typeof ts === 'string') return ts;
    }
  }
  return null;
}

/** Konsantrasyonunu kendisi başlatmayan (çağrı olmayan) ilkeller. */
const KONS_ETKI = new Set(['hiz', 'zarEtkisi']);
/** Konsantrasyonun adı (düğmenin adı); etki aynı adla bağlanır, konsantrasyon bitince biter. */
const konsAdi = (f: PaketOzellik): string => (f.ilkeller.find((p) => p.konsantrasyon === true && KONS_ETKI.has(p.tur))?.ad as string | undefined) ?? f.ad;
export function executePaket(state: BattleState, actor: Combatant, f: UsableFeature, targetId: string | undefined, rng: Rng | undefined, to?: Offset, yuva?: number): CommandResult {
  if (isP12Feature(f.key)) return p12Execute(state, actor, f, rng, to);
  const why = paketProblem(state, actor, f, targetId, to);
  if (why) return fail(why);
  if (!rng) return fail('Zar gerekli.');
  const d = pickDugme(actor, f) as Dugme;
  const events: BattleEvent[] = [];
  if (yuvaZari(actor, f.key)) {
    const kalan = yuva === undefined ? 0 : actor.spellSlots[yuva - 1] ?? 0;
    if (kalan <= 0) return fail(`${f.name}: bu seviyede büyü yuvan yok.`);
    if (actor.hp >= actor.maxHp) return fail(`${f.name}: canın dolu.`);
    events.push({ type: 'slot_spent', actorId: actor.id, level: yuva as number, remaining: kalan - 1 });
  }
  const pay = d.prims.find((x) => kaynakRefOf(x.p));
  const k = pay ? costOf(actor, pay.p) : null;
  if (k) events.push({ type: 'feature_used', actorId: actor.id, feature: k.id, remaining: (actor.resources[k.id] ?? 0) - k.cost });
  // KATALOG-GUC (218 verisi): düğmenin beceri kontrolü (tutmazsa hak yanar, güç açılmaz) ve konsantrasyon isteyen etki.
  const kontrol = d.prims.find((x) => x.p.kontrol)?.p.kontrol as { beceri: Skill; dc: number } | undefined;
  if (kontrol) {
    const zar = rollSkillCheck(actor, kontrol.beceri, kontrol.dc, rng, f.name, state);
    events.push(zar);
    if (zar.type === 'skill_checked' && !zar.success) return finish(state, [...events, ...d.prims.filter((x) => x.p.turdaBir).map((x) => ({ type: 'trait_turn' as const, actorId: actor.id, trait: usedKey(d.feat.key, x.i), key: turnKey(state) }))]);
  }
  if (katalogGucOn(state) && d.prims.some((x) => x.p.konsantrasyon === true && KONS_ETKI.has(x.p.tur))) {
    events.push({ type: 'concentration_started', actorId: actor.id, spell: konsAdi(d.feat), slotLevel: 0, turn: turnKey(state) });
  }
  let cur = applyEvents(state, events);
  for (const { p, i } of d.prims) {
    const a = cur.combatants[actor.id] as Combatant;
    if (!kosulOk(cur, a, p, targetId ? cur.combatants[targetId] : undefined)) continue;
    const r = runPrim(cur, { actor: a, feat: d.feat, p, i, rng, targetId, to, ...(yuva ? { yuva } : {}), manual: true });
    // METIN-DUZELT PR D (205+): bedeli saldırının kendisi olan güç (Gök Yıldırımı Mızrağı'nın atışı) saldırı yapılamıyorsa kullanılmaz.
    if (typeof r === 'string') { if (d.prims.length === 1 || (p.tur === 'ekSaldiri' && pay?.p === p && metinDuzelt4On(state))) return fail(r); continue; }
    const mark: BattleEvent[] = p.turdaBir ? [{ type: 'trait_turn', actorId: actor.id, trait: usedKey(d.feat.key, i), key: turnKey(cur) }] : [];
    events.push(...r, ...mark);
    cur = applyEvents(cur, [...r, ...mark]);
  }
  return finish(state, events);
}

// ------------------------------------------------------------------ otomatik tetikler

/** Bir yaratığın verilen tetikli ilkelleri (koşul, kaynak, turda bir). */
function autoEvents(state: BattleState, actorId: string, tetik: string, rng: Rng, hit?: Combatant, only?: (p: Ilkel) => boolean,
  /** KANCA-122 (isabet): kritik (122+ `kritik` koşulu), özellik süzgeci (bağlı silah) ve uygulanan hasar dökümü (`canCal`). */ opt: { crit?: boolean; featOk?: (f: PaketOzellik) => boolean; dealt?: HitDealt;
    /** Görev YAKINDA-SIFIR (136+): tetikleyen olay ve bu tetikte kaynağı harcanmış özellikler (`bagli` ilkeller yalnız onlarda, ücretsiz). */ olay?: Olay136; fired?: Set<string>;
    /** 136+: isabetin saldırı türü (`saldiriTuru` süzgeci) ve avantajı (`avantajli` koşulu). */ kind?: { spell: boolean; melee: boolean; ranged: boolean }; adv?: boolean; nat20?: boolean;
    /** PAKET-DUZELT-155 (`buyuYuvasi`): harcanan slotun seviyesi. */ slotLevel?: number; /** KATALOG-GUC (218, `buyuBasina`): bu komutta hakkı açılan ilkeller. */ buyuda?: Set<string> } = {}): BattleEvent[] {
  const out: BattleEvent[] = [];
  let cur = state;
  const secim = new Map<string, number | null>();
  const a0 = state.combatants[actorId];
  const fired = new Set(opt.fired ?? []);
  const v136 = yakindaOn(state);
  for (const feat of a0?.paket?.ozellikler ?? []) feat.ilkeller.forEach((p, i) => {
    const a = cur.combatants[actorId];
    if (!a || tetikOf(p) !== tetik || (only && !only(p)) || (opt.featOk && !opt.featOk(feat))) return;
    if (a.hp <= 0 && tetik !== 'sifirCan') return;
    const bagli = v136 && p.bagli === true;
    if (bagli && !fired.has(feat.key)) return;
    if (v136 && typeof p.saldiriTuru === 'string' && opt.kind && !attackKindOk({ tur: p.tur, saldiri: p.saldiriTuru }, opt.kind)) return;
    if (!kosulOk(cur, a, p, hit, !!opt.adv, !!opt.crit) || (!bagli && !canPay(a, p)) || (p.turdaBir && usedThisTurn(cur, a, feat.key, i) && !(p.buyuBasina === true && opt.buyuda?.has(usedKey(feat.key, i))))) return;
    if (p.secimli === true) {
      if (!secim.has(feat.key)) secim.set(feat.key, secimliSira(cur, a, feat, tetik, rng, (q) => kosulOk(cur, a, q, hit, !!opt.adv, !!opt.crit) && canPay(a, q) && !feat.ilkeller.some((x, j) => x.secimli === true && x.turdaBir === true && usedThisTurn(cur, a, feat.key, j)) && !(q.tur === 'iyilestirme' && a.hp >= a.maxHp)));
      if (secim.get(feat.key) !== i) return;
    }
    // Görev YAKINDA-SIFIR (136+): tepkiyle çalışan otomatik ilkel (tepki hakkı; oyuncuya sorulur).
    const pre: BattleEvent[] = [];
    if (v136 && p.tepkiyle === true && !bagli) {
      if (!canReact(a)) return;
      const ro = { id: usedKey(feat.key, i), name: (p.ad as string | undefined) ?? feat.ad };
      if (!askReactionSafe(rng, a, { attacker: hit ?? a, label: ro.name, total: 0, ac: 0, damage: 0 }, ro)) return;
      pre.push(reactionUsed(a, ro, 'ally', hit?.id));
    }
    // CANAVAR-ESYA PR 2 (208+): geri verecek yuva yoksa sorulmaz, yük harcanmaz.
    if (p.tur === 'yuvaGeriKazan' && yalnizHarcanmis(cur, feat) && !harcanmisYuva(a, flatNum(val(p, 'enCokSeviye'), a))) return;
    // Görev TEMIZLIK-DND (137+): tepkiyle sorulmamış, yük harcayan güç sahibine sorulur.
    if (!pre.length && !bagli && !powerOk(cur, a, feat, p, i, costOf(a, p), tetik, rng, hit?.id)) return;
    const base = pre.length ? applyEvents(cur, pre) : cur;
    const r = runPrim(base, { actor: base.combatants[actorId] as Combatant, feat, p, i, rng, hit: hit ? base.combatants[hit.id] ?? hit : undefined, manual: false, ...(opt.dealt ? { dealt: opt.dealt } : {}), ...(opt.olay ? { olay: opt.olay } : {}), ...(opt.nat20 ? { nat20: true } : {}), ...(opt.slotLevel !== undefined ? { slotLevel: opt.slotLevel } : {}) });
    if (typeof r === 'string' || !r.length) return;
    const k = bagli ? null : costOf(a, p);
    if (v136) fired.add(feat.key);
    if (p.buyuBasina === true) opt.buyuda?.add(usedKey(feat.key, i));
    const evs: BattleEvent[] = [
      ...pre,
      ...(k ? [{ type: 'feature_used' as const, actorId: a.id, feature: k.id, remaining: (a.resources[k.id] ?? 0) - k.cost }] : []),
      ...r,
      ...(p.turdaBir ? [{ type: 'trait_turn' as const, actorId: a.id, trait: usedKey(feat.key, i), key: turnKey(cur) }] : []),
    ];
    out.push(...evs);
    cur = applyEvents(cur, evs);
  });
  return out;
}

/** İsabet kancası: ek hasar zarı (hasara eklenir) ve isabet sonrası ilkeller. */
registerHitHook((state, actor, target, ctx, rng) => {
  if (!actor.paket) return null;
  const extras: ExtraDamage[] = [];
  const marks: BattleEvent[] = [];
  let any = false;
  // KANCA-122 (A1b, 122+): silaha bağlı eşya özelliği yalnız o silahla.
  const featOk = (f: PaketOzellik) => featWeaponOk(state, f, ctx.weaponId);
  // Görev YAKINDA-SIFIR (136+): bu isabette kaynağı harcanan özellikler (`bagli` ilkeller ücretsiz onlarla çalışır).
  const v136 = yakindaOn(state);
  const fired = new Set<string>();
  for (const feat of actor.paket.ozellikler) feat.ilkeller.forEach((p, i) => {
    if (tetikOf(p) !== 'isabet' || !featOk(feat)) return;
    any = true;
    if (p.tur === 'zarDegistir') { const x = diceChange(state, actor, target, feat, p, i, ctx, rng); if (x) { extras.push(x.extra); marks.push(...x.marks); } return; }
    if (p.tur !== 'ekHasar') return;
    const s = val<string>(p, 'saldiri');
    const okKind = s === 'hepsi' || (s === 'buyu' ? ctx.spell : !ctx.spell && (s === 'silah' || (s === 'yakin' && ctx.melee) || (s === 'menzilli' && ctx.ranged) || (s === 'firlatma' && !!ctx.thrown)));
    const bagli = v136 && p.bagli === true;
    if (bagli && !fired.has(feat.key)) return;
    if ((p.silahsizHaric === true && ctx.weaponId === 'unarmed-strike') || !kaplamaUygun(actor, p, ctx.weaponId)) return;
    if (!okKind || !kosulOk(state, actor, p, target, ctx.advantage, ctx.critical) || (!bagli && !canPay(actor, p)) || (p.turdaBir && usedThisTurn(state, actor, feat.key, i))) return;
    // ELDIVEN-AILESI (234+): silahsız vuruşta eldivenin bonusu ve taşıyla toplanmaz.
    const ekZar = eldivenEkZari(actor, feat.key, ctx.weaponId, val<string>(p, 'hasarTuru'), enCokla(formul(p.zar, actor), p.enCok));
    if (ekZar === null) return;
    // Görev TEMIZLIK-DND (137+): yük harcayan güç isabetten sonra, hasar zarından önce sorulur.
    if (!bagli && !powerOk(state, actor, feat, p, i, costOf(actor, p), 'isabet', rng, target.id)) return;
    const roll = rollDice(ekZar, rollTag(rng, { kind: 'damage', by: actor.id }), ctx.critical && p.tekZar !== true);
    const type = val<string>(p, 'hasarTuru') === 'silah' ? ctx.weaponType : val<string>(p, 'hasarTuru');
    // P10 (sürüm 39+): yan hedef: vurulana bitişik başka bir düşmana (yoksa vurulana).
    const side = p.yanHedef === true && p10On(state) && target.pos ? Object.values(state.combatants)
      .filter((o) => alive(o) && o.id !== target.id && o.side === target.side && !o.civilian && o.pos && adjacentFt(gap64(state, o, target), state))
      .sort((x, y) => x.hp - y.hp || cmpCode(x.id, y.id))[0] : undefined;
    if (side) marks.push(hitEffect(side, 'paket', (p.ad as string | undefined) ?? feat.ad, { damage: String(roll.total), damageType: type || 'force' }, rng));
    else {
      const adj = adjustDamage(roll.total, type, profileOf(target));
      extras.push({ label: (p.ad as string | undefined) ?? feat.ad, rolls: roll.rolls, raw: roll.total, applied: adj.amount, type, note: adj.note });
    }
    const k = bagli ? null : costOf(actor, p);
    if (k) marks.push({ type: 'feature_used', actorId: actor.id, feature: k.id, remaining: (actor.resources[k.id] ?? 0) - k.cost });
    // Görev YAKINDA-SIFIR (136+): işleyen ek hasar özelliği tetiklenmiş sayılır (`bagli` ilkeller onunla).
    if (v136 && !bagli) fired.add(feat.key);
    if (p.turdaBir) marks.push({ type: 'trait_turn', actorId: actor.id, trait: usedKey(feat.key, i), key: turnKey(state) });
  });
  if (!extras.length && !any) return null;
  // KANCA-122 (A1a, 122+): isabet sonrası ilkeller kritik bilgisini görür (`kritik` koşulu).
  const crit = kanca122On(state) && ctx.critical;
  const after: HitAfter[] = [() => marks, (s, dealt) => autoEvents(s, actor.id, 'isabet', rng, s.combatants[target.id], (p) => p.tur !== 'ekHasar' && p.tur !== 'zarDegistir' && kaplamaUygun(actor, p, ctx.weaponId) && (p.saldiriAdi === undefined || p.saldiriAdi === ctx.label),
    { crit, featOk, ...(dealt ? { dealt } : {}), ...(fired.size ? { fired } : {}), kind: { spell: ctx.spell, melee: ctx.melee, ranged: ctx.ranged }, ...(v136 && ctx.advantage ? { adv: true } : {}), ...(v136 && ctx.natural20 ? { nat20: true } : {}) })];
  return { extras, after };
});

/** Görev KUCUK-MOTOR 1 (198+): büyü saldırısı isabeti: `isabet` tetikli `buyuSaldirisi` ilkelleri (silah isabetiyle aynı ilkel, aynı turda bir). */
registerBuyuIsabet((state, actorId, targetId, info, rng) => (kucukMotorOn(state) && state.combatants[actorId]?.paket
  ? autoEvents(state, actorId, 'isabet', rng, state.combatants[targetId], (p) => p.buyuSaldirisi === true, { kind: { spell: true, ...info } }) : []));

/** Görev KATALOG-GUC (218 verisi): atışın içinde seçilen özel ok (`atista`) ve ıskalayan okun ilkelleri (`iska`). */
registerAtis218({
  once: (state, actor, target, option, rng) => atistaOkEvents(state, actor, target, option, rng, ({ feat, p, i }) => {
    const r = runPrim(state, { actor, feat, p, i, rng, manual: true });
    return typeof r === 'string' ? [] : r;
  }),
  iska: (state, actorId, targetId, rng) => (state.combatants[actorId]?.paket ? autoEvents(state, actorId, 'iska', rng, state.combatants[targetId]) : []),
});

/** METIN-DUZELT PR G: `p212.ts`in kurtulma yolu (ilkelin `save`'i). */
const kurtulma212 = (c: Ctx) => (s: BattleState, t: Combatant, dice: string | null, type: string, yari: boolean) => saveEvent(s, c, t, dice, type, yari);
/** Görev METIN-DUZELT PR G (212 verisi): tepkinin ardı (geri tepme ışını, buhar, sonraki isabete element) ve Siperli Saplama. */
p212Son({
  isin: (s, me, foe, ad, x, rng) => [saveEvent(s, { actor: me, feat: { key: 'p212', ad, ilkeller: [] } as unknown as PaketOzellik, p: { tur: 'hasar', ad, save: x.save }, i: 0, rng, manual: true }, foe, x.zar, x.hasarTuru, x.save.yari === true).ev],
  cevre: (s, me, ft2) => (s.map && me.pos ? cevre166(s, me, me.pos, ftToHex(ft2, s), { cols: s.map.tiles[0]?.length ?? 0, rows: s.map.tiles.length }) : []),
  isabetEk: (s, me, r, zar, tur) => { const e = runPrim(s, { actor: me, feat: r.feat, p: { tur: 'sonrakiIsabet', zar, hasarTuru: tur, saldiri: 'hepsi', sure: 'hedefSonrakiTurSonu' } as unknown as Ilkel, i: r.i, rng: () => 0, manual: false }); return typeof e === 'string' ? [] : e; },
});

/** Görev METIN-DUZELT PR H (211 verisi): `ekHasar.nesneye`: aynı ek zar nesneye ve büyü duvarı paneline isabette de (Kaya Yaran). */
registerNesneHasari((state, actor, option, critical, rng) => (actor.paket?.ozellikler ?? []).flatMap((f) => f.ilkeller.filter((p) => p.tur === 'ekHasar' && p.nesneye === true
  && !option.spell && featWeaponOk(state, f, option.weaponId))).reduce((n, p) => n + rollDice(formul(p.zar, actor), rollTag(rng, { kind: 'damage', by: actor.id }), critical).total, 0));

/** Görev METIN-DUZELT PR H (211 verisi): ateşle patlayan işaret (`paket/p211.ts`; Yanıcı Reçine Yağı). */
registerCommandEnd((before, next, events, _cmd, rng) => atesPatlamalari(before, next, events, (s, sahip, t, e) => {
  const k = e.e211?.atesPatlar as { zar: string; dc: number };
  return saveEvent(s, { actor: sahip, feat: { key: e.id, ad: e.name, ilkeller: [] } as unknown as PaketOzellik, p: { tur: 'hasar', ad: e.name, save: { yetenek: 'dex', dc: k.dc, yari: true } }, i: 0, rng, manual: true }, t, k.zar, 'fire', true).ev;
}));

/** P7: saldırı türü süzgeci (ekHasar ile aynı). */
function attackKindOk(p: Ilkel, ctx: { spell: boolean; melee: boolean; ranged: boolean }): boolean {
  const s = val<string>(p, 'saldiri');
  return s === 'hepsi' || (s === 'buyu' ? ctx.spell : !ctx.spell && (s === 'silah' || (s === 'yakin' && ctx.melee) || (s === 'menzilli' && ctx.ranged)));
}

/**
 * P7 `zarDegistir`: saldırının atılan hasar zarlarına göre fark ek hasar olarak: maks (zarlar en yüksek), yenidenAt
 * (eşik ve altı bir kez yeniden), carpan (zarlar bir kez daha), zarBuyut (her zar bir boy büyük). Zar ifadesi yoksa etkisiz.
 */
function diceChange(state: BattleState, actor: Combatant, target: Combatant, feat: PaketOzellik, p: Ilkel, i: number,
  ctx: { spell: boolean; melee: boolean; ranged: boolean; critical: boolean; advantage: boolean; weaponType: string; rolls?: number[]; dice?: string }, rng: Rng): { extra: ExtraDamage; marks: BattleEvent[] } | null {
  if (!attackKindOk(p, ctx) || !kosulOk(state, actor, p, target, ctx.advantage, kanca122On(state) && ctx.critical) || !canPay(actor, p) || (p.turdaBir && usedThisTurn(state, actor, feat.key, i))) return null;
  const types = p.hasarTurleri as string[] | undefined;
  if (types && !types.includes(ctx.weaponType)) return null;
  const sides = Number(/d(\d+)/.exec(ctx.dice ?? '')?.[1] ?? 0);
  // KATALOG-GUC (218 verisi) `yalnizTaban`: kritiğin ek zarı değil.
  const taban = p.yalnizTaban === true;
  const rolls = taban ? (ctx.rolls ?? []).slice(0, Number(/^(\d+)d/.exec(ctx.dice ?? '')?.[1] ?? 1)) : ctx.rolls ?? [];
  if (!sides || !rolls.length) return null;
  const mode = p.mod as string;
  // Görev TEMIZLIK-DND (137+): yük harcayan güç sorulur (zarlar zaten en yüksekse sorulmaz: kazancı yok).
  if (mode === 'maks' && rolls.every((r) => r >= sides)) return null;
  if (!powerOk(state, actor, feat, p, i, costOf(actor, p), 'isabet', rng, target.id)) return null;
  const tag = rollTag(rng, { kind: 'damage', by: actor.id });
  let plus = 0;
  const extraRolls: number[] = [];
  if (mode === 'maks') plus = rolls.reduce((n, r) => n + (sides - r), 0);
  else if (mode === 'carpan') { plus = rolls.reduce((n, r) => n + r, 0); extraRolls.push(...rolls); }
  else if (mode === 'yenidenAt') {
    const esik = flatNum(val(p, 'esik'), actor);
    for (const r of rolls) if (r <= esik) { const v = rollDie(sides, tag); extraRolls.push(v); plus += v - r; }
  } else if (mode === 'ikiAtSec' && p10On(state)) {
    // P10: bütün hasar zarları bir kez daha; büyük toplam seçilir.
    let sum = 0;
    for (let k = 0; k < rolls.length; k++) { const v = rollDie(sides, tag); extraRolls.push(v); sum += v; }
    plus = Math.max(0, sum - rolls.reduce((n, r) => n + r, 0));
  } else if (mode === 'zarBuyut') {
    const up = ({ 4: 6, 6: 8, 8: 10, 10: 12, 12: 12 } as Record<number, number>)[sides] ?? sides;
    for (const r of rolls) { const v = rollDie(up, tag); extraRolls.push(v); plus += v - r; }
  }
  if (taban ? plus === 0 : plus <= 0) return null;
  // Yeniden atılan zar düşük gelirse o geçerli: fark eksi yazılır.
  const adj0 = adjustDamage(Math.abs(plus), ctx.weaponType, profileOf(target));
  const adj = plus < 0 ? { ...adj0, amount: -adj0.amount } : adj0;
  const k = costOf(actor, p);
  const marks: BattleEvent[] = [...(k ? [{ type: 'feature_used' as const, actorId: actor.id, feature: k.id, remaining: (actor.resources[k.id] ?? 0) - k.cost }] : []),
    ...(p.turdaBir ? [{ type: 'trait_turn' as const, actorId: actor.id, trait: usedKey(feat.key, i), key: turnKey(state) }] : [])];
  return { extra: { label: (p.ad as string | undefined) ?? feat.ad, rolls: extraRolls, raw: plus, applied: adj.amount, type: ctx.weaponType, note: adj.note }, marks };
}

/**
 * P7 tepki genişletmesi (saldırı sonrası kancası): dostaVuruldu (menzildeki dosta isabet + hasar) → saldiriYap / yansit;
 * banaIsabet / hasarAldim → yansit (alınan hasarın `oran` katı saldırgana; kurtulma verilirse başarıda yarısı), banaIsabet
 * → saldiriYap. Tepki ve kaynak harcanır; karar `askReaction`.
 */
registerAfterAttack((state, attackerId, targetId, info, rng) => {
  const attacker = state.combatants[attackerId];
  const target = state.combatants[targetId];
  if (!attacker || !target || !info.hit || attacker.side === target.side) return [];
  for (const g of Object.values(state.combatants)) {
    if (!g.paket || g.side !== target.side || !canReact(g) || g.hp <= 0) continue;
    const self = g.id === target.id;
    for (const feat of g.paket.ozellikler) for (const [i, p] of feat.ilkeller.entries()) {
      if (p.tur !== 'tepki' || (p.etki !== 'saldiriYap' && p.etki !== 'yansit') || p.tepkisiz === true) continue;
      const olay = val<string>(p, 'olay');
      const okOlay = self ? (olay === 'banaIsabet' || (olay === 'hasarAldim' && info.melee)) : olay === 'dostaVuruldu';
      if (!okOlay || (info.dealt <= 0 && p.etki === 'yansit') || (olay === 'dostaVuruldu' && info.dealt <= 0)) continue;
      if (!canPay(g, p) || !kosulOk(state, g, p, attacker) || (!self && !within(state, g, target, ft(p, 'menzilFt', g)))) continue;
      const s = val<string>(p, 'saldiri');
      if ((s === 'yakin' && !info.melee) || (s === 'menzilli' && info.melee)) continue;
      const name = (p.ad as string | undefined) ?? feat.ad;
      const api = strikeApi();
      if (p.etki === 'saldiriYap' && !(api && api.can(state, g.id, attacker.id))) continue;
      const opt = { id: usedKey(feat.key, i), name };
      if (!askReactionSafe(rng, g, { attacker, label: name, total: 0, ac: 0, damage: info.dealt }, opt)) continue;
      const k = costOf(g, p);
      const react = reactionUsed(g, { ...opt, ...(k ? { resource: k.id } : {}) }, 'ally', attacker.id);
      if (p.etki === 'saldiriYap') return [react, ...(api as NonNullable<typeof api>).strike(applyEvents(state, [react]), g.id, attacker.id, rng)];
      // Yansıt: hasarın oranı (kurtulmalıysa başarıda yarısı).
      let dmg = Math.max(1, Math.floor(info.dealt * Number(val(p, 'oran') ?? 1)));
      const out: BattleEvent[] = [react];
      if (p.save) { const sv = saveEvent(applyEvents(state, [react]), { actor: g, feat, p, i, rng, manual: false }, attacker, null, '', false); out.push(sv.ev); if (sv.success) dmg = Math.floor(dmg / 2); }
      // PAKET-DUZELT-156 (156+): ilkelde yazılı `hasarTuru` (Sulh Habercisi: Radiant) gelen hasarın türünün yerine.
      const tur = paket156On(state) && typeof p.hasarTuru === 'string' ? p.hasarTuru : info.damageType || 'force';
      if (dmg > 0) out.push(hitEffect(attacker, 'paket', name, { damage: String(dmg), damageType: tur }, rng));
      return out;
    }
  }
  return [];
});

/** Tur başı: yaratık ekleri (yükleme sonrası) ve `turBasi` ilkelleri. */
registerTurnStart((state, id, rng) => {
  registerAllRiders(state);
  return state.combatants[id]?.paket ? autoEvents(state, id, 'turBasi', rng) : [];
});

/** Komut sonu: savaş başı, öldürünce, hasar alınca, koşullu pasiflerin eşitlenmesi, ölümden dönüş. */
registerCommandEnd((before, next, events0, cmd, rng) => {
  const owners = Object.values(next.combatants).filter((c) => c.paket);
  if (!owners.length) return [];
  const out: BattleEvent[] = [];
  let cur = next;
  const push = (evs: BattleEvent[]) => { if (evs.length) { out.push(...evs); cur = applyEvents(cur, evs); } };
  if (cmd.type === 'start_battle') {
    registerAllRiders(cur);
    for (const c of owners) push(autoEvents(cur, c.id, 'savasBasi', rng));
    // P6: zar mührü: saklı d20'ler (her biri ayrı süren etki; kaynak verilirse kalan kullanım kadar).
    // PAKET-DUZELT-155 (155+): aynı kaynağı harcayan ilkeller kalan kullanımı paylaşır (Kader Mührü + Ulu Önsezi) ve zarların
    // kimliği savaşçı başına sıralı (154 ve altında ikinci ilkelin zarı birincinin kimliğini ezerdi).
    const v155 = paket155On(cur);
    for (const c0 of owners) {
      const used: Record<string, number> = {};
      let seq = 0;
      for (const f of c0.paket?.ozellikler ?? []) for (const p of f.ilkeller.filter((x) => x.tur === 'zarMuhru')) {
        const c = cur.combatants[c0.id] as Combatant;
        const k = costOf(c, p);
        const left = k ? (c.resources[k.id] ?? 0) - (v155 ? used[k.id] ?? 0 : 0) : 20;
        const n = Math.max(0, Math.min(flatNum(p.sayi, c), left));
        if (k && v155) used[k.id] = (used[k.id] ?? 0) + n;
        const evs: BattleEvent[] = [];
        for (let j = 0; j < n; j++) {
          const v = rollDie(20, rollTag(rng, { kind: 'check', by: c.id }));
          evs.push({ type: 'effect_added', targetId: c.id, effect: { id: `pk-muhur:${c.id}:${(v155 ? seq : 0) + j + 1}`, name: (p.ad as string | undefined) ?? f.ad, sourceId: c.id, pkMuhur: v, icon: '◉' } });
        }
        seq += n;
        push(evs);
      }
    }
  }
  // P6: bu tur büyü yapıldı (koşul `buyuTurunda`).
  if (cmd.type === 'cast_spell' && next.combatants[cmd.actorId]?.paket) push([{ type: 'trait_turn', actorId: cmd.actorId, trait: 'pk-buyu', key: turnKey(next) }]);
  if (cmd.type === 'end_turn' && 'actorId' in cmd && next.combatants[cmd.actorId]?.paket) push(autoEvents(cur, cmd.actorId, 'turSonu', rng));
  // Öldürünce: komutu veren paket sahibinin rakiplerinden biri bu komutla 0 HP'ye düştü.
  const actorId = 'actorId' in cmd ? (cmd as { actorId: string }).actorId : undefined;
  const killer = actorId ? next.combatants[actorId] : undefined;
  if (killer?.paket) {
    const dropped = Object.values(next.combatants).find((c) => c.side !== killer.side && c.hp <= 0 && (before.combatants[c.id]?.hp ?? 0) > 0);
    if (dropped) push(autoEvents(cur, killer.id, 'oldurunce', rng, dropped, (p) => p.buSilahla !== true));
  }
  // HASAR-YUZEY (220 verisi): "bu kılıçla düşürdüğünde": yalnız silahın kendi vuruşuyla düşen (fırsat saldırısında da).
  for (const x of izler(events0, 'dustu')) push(autoEvents(cur, x.ownerId, 'oldurunce', rng, cur.combatants[x.targetId], (p) => p.buSilahla === true, { featOk: (f) => f.key === x.key }));
  // Hasar alınca.
  for (const c of owners) {
    const b = before.combatants[c.id];
    const n = cur.combatants[c.id];
    if (b && n && n.hp > 0 && (n.hp < b.hp || (n.tempHp ?? 0) < (b.tempHp ?? 0))) push(autoEvents(cur, c.id, 'hasarAlinca', rng));
  }
  // P7: slotlu büyü yapınca (`buyuYuvasi`; merkez kendi altıgeni).
  if (cmd.type === 'cast_spell' && events0.some((e) => e.type === 'slot_spent' && e.actorId === cmd.actorId) && cur.combatants[cmd.actorId]?.paket) {
    // PAKET-DUZELT-155 (155+): `okul` süzgeci (büyünün okulu) ve `dusukSeviye` için harcanan slotun seviyesi.
    const v155 = paket155On(cur);
    const spent = events0.find((e): e is Extract<BattleEvent, { type: 'slot_spent' }> => e.type === 'slot_spent' && e.actorId === cmd.actorId);
    const school = v155 ? spellOf(cmd.spellName)?.school : undefined;
    const only = v155 ? (p: Ilkel) => typeof p.okul !== 'string' || p.okul === school : undefined;
    push(autoEvents(cur, cmd.actorId, 'buyuYuvasi', rng, undefined, only, v155 && spent ? { slotLevel: spent.level } : {}));
  }
  // P7: sıfır cana düşünce (ölümden dönüş dışındaki ilkeller; ör. koruyucu çağırma).
  for (const c of owners) {
    const b = before.combatants[c.id];
    const n = cur.combatants[c.id];
    if (b && n && b.hp > 0 && n.hp <= 0) push(autoEvents(cur, c.id, 'sifirCan', rng, undefined, (p) => p.tur !== 'olumdenDon'));
  }
  // P7: çağrı güçlendirme: bu komutta çağrılan ve sahibi `cagirGuclendir` taşıyan yaratıklar.
  for (const ev of [...events0, ...out]) {
    if (ev.type !== 'summoned') continue;
    const owner = cur.combatants[ev.ownerId];
    const made = cur.combatants[ev.combatant.id];
    if (!owner?.paket || !made || made.effects?.some((e) => e.id.startsWith('pk-guc:'))) continue;
    for (const f of owner.paket.ozellikler) for (const p of f.ilkeller.filter((x) => x.tur === 'cagirGuclendir')) {
      const body: Record<string, unknown> = { id: `pk-guc:${made.id}`, name: (p.ad as string | undefined) ?? f.ad, sourceId: owner.id, icon: '✦' };
      if (p.acBonusu !== undefined) body.ac = flatNum(p.acBonusu, owner);
      if (p.ekHasar !== undefined) body.hitDie = formul(p.ekHasar, owner);
      if (p.buyuluVurus || owner.effects?.some((e) => e.pkMagic?.includes('cagrilanlar'))) body.pkMagic = ['kendi'];
      const evs: BattleEvent[] = [{ type: 'effect_added', targetId: made.id, effect: body as unknown as ActiveEffect }];
      const th = p.gecicCan !== undefined ? amount(p.gecicCan, owner, rng) : 0;
      if (th > 0) evs.push({ type: 'temp_hp', targetId: made.id, amount: th, label: body.name as string });
      push(evs);
    }
    // Büyülü vuruş (`cagrilanlar`) güçlendirmesiz sahipte de.
    const m2 = cur.combatants[made.id];
    if (m2 && !m2.effects?.some((e) => e.pkMagic) && owner.effects?.some((e) => e.pkMagic?.includes('cagrilanlar'))) push([{ type: 'effect_added', targetId: made.id, effect: { id: `pk-guc:${made.id}`, name: 'Büyülü vuruş', sourceId: owner.id, pkMagic: ['kendi'] } }]);
  }
  // Görev YAKINDA-SIFIR (136+): olay tetikleri (hasar verince, kurtulunca, iyileştirince, durum verince, Dash, atlama, yakın dövüşte
  // vurulunca / ıskalanınca, iyileşince, saldırmadan tur sonu; `paket/p136.ts`). Yalnız komutun kendi olaylarından (zincir yok).
  if (yakindaOn(next)) {
    for (const e of events0) if (e.type === 'jumped' && cur.combatants[e.actorId]?.paket) push([{ type: 'trait_turn', actorId: e.actorId, trait: 'p136:ziplama', key: turnKey(cur) }]);
    // Zarsız "sonraki saldırı" eklentisi (yalnız isabet bonusu/avantaj) ilk saldırıda (isabet ya da ıska) harcanır.
    for (const e of events0) {
      if (e.type !== 'attack_resolved') continue;
      const at = cur.combatants[e.actorId];
      // 198+ (`herSaldiri`): fırsat saldırısı da harcar; bu komutta yeni kazanılan durur.
      for (const x of at?.effects ?? []) if (x.p136Next && (x.p136Next.herSaldiri ? !!before.combatants[e.actorId]?.effects?.some((y) => y.id === x.id) : !e.opportunity) && !x.p136Next.dice && (!x.p136Next.targetId || x.p136Next.targetId === e.targetId)) push([{ type: 'effect_ended', targetId: e.actorId, effectId: x.id, name: x.name, reason: 'used' }]);
    }
    const buyuda = new Set<string>();
    for (const id of hasarVerenler(next, events0)) push([{ type: 'trait_turn', actorId: id, trait: 'k218:hasar', key: turnKey(next) }]);
    for (const o of olayTaramasi(before, next, events0, cmd)) {
      const other = o.otherId ? cur.combatants[o.otherId] : undefined;
      push(autoEvents(cur, o.ownerId, o.tetik, rng, other, (p) => olayUygun(p, o), { olay: o, buyuda }));
    }
  }
  // Koşullu pasifler ve ölümden dönüş.
  for (const c0 of owners) {
    const c = cur.combatants[c0.id] as Combatant;
    if (c.life === 'dead') continue;
    for (const feat of c.paket?.ozellikler ?? []) feat.ilkeller.forEach((p, i) => {
      const me = cur.combatants[c.id] as Combatant;
      const eid = effId(feat.key, i);
      const has = !!me.effects?.some((e) => e.id === eid);
      if (tetikOf(p) === 'pasif' && p.kosul) {
        const want = me.hp > 0 && kosulOk(cur, me, p);
        if (want && !has) {
          const body = boundPassive(cur, feat, passiveBody(p, me, cur), p);
          if (body && Object.keys(body).length) push([{ type: 'effect_added', targetId: me.id, effect: { ...body, id: eid, name: (p.ad as string | undefined) ?? feat.ad, sourceId: me.id } as ActiveEffect }]);
        } else if (!want && has) push([{ type: 'effect_ended', targetId: me.id, effectId: eid, name: (p.ad as string | undefined) ?? feat.ad, reason: 'expired' }]);
      }
      if (p.tur === 'olumdenDon') {
        const hadBefore = !!before.combatants[c.id]?.effects?.some((e) => e.id === eid);
        const usedFlag = `pk-olum:${feat.key}#${i}`;
        // Kullanıldı: koruma bu komutta harcandı (1 HP'de kaldı).
        if (hadBefore && !has && me.hp > 0 && cmd.type !== 'start_battle') {
          const k = costOf(me, p);
          const evs: BattleEvent[] = [...(k ? [{ type: 'feature_used' as const, actorId: me.id, feature: k.id, remaining: (me.resources[k.id] ?? 0) - k.cost }] : []),
            { type: 'trait_turn', actorId: me.id, trait: usedFlag, key: 'kullanildi' }];
          const hp = val<unknown>(p, 'hp');
          // Görev YAKINDA-SIFIR (136+): zarlı değer atılır (eskiden ortalama).
          const target = hp === 'yari' ? Math.floor(me.maxHp / 2) : yakindaOn(cur) ? amount(hp, me, rng) : flatNum(hp, me);
          if (target > me.hp) evs.push({ type: 'healed', actorId: me.id, targetId: me.id, label: (p.ad as string | undefined) ?? feat.ad, amount: target - me.hp, targetHpAfter: Math.min(me.maxHp, target) });
          push(evs);
          // Görev BOSS-ESYA-KANCA (113): geçici can, patlama, ikinci kaynak.
          push(deathReturnExtras(cur, cur.combatants[me.id] as Combatant, feat, p, i, rng));
          return;
        }
        const me2 = cur.combatants[c.id] as Combatant;
        const ready = me2.hp > 0 && kosulOk(cur, me2, p) && canPay(me2, p) && ekKaynakOk(me2, p)
          // Görev KUCUK-MOTOR 1 (198 verisi): `savastaBir`: kaynaklı olan da savaşta bir kez.
          && ((!!p.kaynak && p.savastaBir !== true) || me2.traitTurns?.[usedFlag] !== 'kullanildi');
        if (ready && !me2.effects?.some((e) => e.id === eid)) push([{ type: 'effect_added', targetId: me2.id, effect: { id: eid, name: (p.ad as string | undefined) ?? feat.ad, sourceId: me2.id, deathWard: true, icon: '✚', ...(p.catlakKapatir === true ? { e218: { catlakKapatir: true } } : {}) } }]);
        else if (!ready && me2.effects?.some((e) => e.id === eid)) push([{ type: 'effect_ended', targetId: me2.id, effectId: eid, name: (p.ad as string | undefined) ?? feat.ad, reason: 'expired' }]);
      }
    });
  }
  return out;
});

/** Dosta isabet tepkisi (`tepki`, olay dostaIsabet, etki acBonusu): AC eklentisi yetiyorsa ıskaya çevirir. */
/**
 * İsabet tepkileri (`tepki`): dostaIsabet (acBonusu, hasarAzalt, yariya, direnc, iskalat, yonlendir, kritikIptal) ve
 * banaIsabet'in yeni etkileri (iskalat, yonlendir, kritikIptal; diğerleri `ReactionSpec` yolundan). Hasar değişirse
 * `damage` döner (0 → ıska); karar `askReaction`.
 */
const HIT_ETKI = ['acBonusu', 'hasarAzalt', 'yariya', 'direnc', 'iskalat', 'yonlendir', 'kritikIptal', 'ertele'];
const SELF_ETKI = ['iskalat', 'yonlendir', 'kritikIptal', 'ertele'];
registerAllyHit((state, hit, rng) => {
  for (const g of Object.values(state.combatants)) {
    if (!g.paket || g.side !== hit.target.side || !canReact(g)) continue;
    const self = g.id === hit.target.id;
    for (const feat of g.paket.ozellikler) for (const [i, p] of feat.ilkeller.entries()) {
      if (p.tur !== 'tepki' || !HIT_ETKI.includes(p.etki as string)) continue;
      const olay = val<string>(p, 'olay');
      if (self ? olay !== 'banaIsabet' || !SELF_ETKI.includes(p.etki as string) : olay !== 'dostaIsabet') continue;
      // BOSS-ESYA-KANCA (113): kurtulmalı ıskalatma `paket/p113.ts`'te.
      if (self && p.etki === 'iskalat' && p.save) continue;
      if (!canPay(g, p) || !kosulOk(state, g, p, hit.attacker) || (!self && !within(state, g, hit.target, ft(p, 'menzilFt', g)))) continue;
      const s = val<string>(p, 'saldiri');
      if ((s === 'yakin' && !hit.melee) || (s === 'menzilli' && !hit.ranged)) continue;
      if (p.turler && !(p.turler as string[]).includes(hit.damageType)) continue;
      const etki = p.etki as string;
      if (etki === 'acBonusu' && (hit.critical || hit.total >= hit.ac + flatNum(p.miktar, g))) continue;
      if (etki === 'kritikIptal' && !hit.critical) continue;
      const name = (p.ad as string | undefined) ?? feat.ad;
      const opt = { id: usedKey(feat.key, i), name };
      if (!askReactionSafe(rng, g, hit, opt)) continue;
      const k = costOf(g, p);
      const events: BattleEvent[] = [reactionUsed(g, { ...opt, ...(k ? { resource: k.id } : {}) }, 'ally', hit.attacker.id)];
      // KUCUK-MOTOR 2 (199 verisi): `zarEsik`: tepkiden sonra zar; tutmazsa saldırı sürer.
      const esik = p.zarEsik as { zar: string; enAz: number } | undefined;
      if (etki === 'iskalat' && esik) {
        const zar = rollDice(formul(esik.zar, g), rollTag(rng, { kind: 'check', by: g.id })).total;
        const tuttu = zar >= esik.enAz;
        events.push({ type: 'map_note', text: tuttu ? `${name}: zar ${zar} (en az ${esik.enAz}), saldırı ıskaladı` : `${name}: zar ${zar} (en az ${esik.enAz}), saldırı sürüyor` });
        return tuttu ? { name, events } : { name, events, damage: hit.damage };
      }
      if (etki === 'acBonusu' || etki === 'iskalat') return { name, events };
      // KUCUK-MOTOR 3 (202 verisi): vuruş o an işlemez, hasarı ertelenir (`p202.ts`).
      if (etki === 'ertele') return { name, events: [...events, ...erteleEvents(state, g, hit, name)] };
      if (etki === 'yonlendir') {
        // Saldırı ıskalar; hasar asıl hedefin menzilindeki başka bir (tepki verenin düşmanı) yaratığa.
        const r = ft(p, 'menzilFt', g);
        const other = Object.values(state.combatants).filter((c) => alive(c) && c.id !== hit.target.id && c.side !== g.side && within(state, hit.target, c, r))
          .sort((x, y) => (state.map && x.pos && y.pos && hit.target.pos ? gap64(state, hit.target, x) - gap64(state, hit.target, y) : 0) || cmpCode(x.id, y.id))[0];
        if (other) events.push(hitEffect(other, 'paket', name, { damage: String(hit.damage), damageType: hit.damageType || 'force' }, rng));
        return { name, events };
      }
      const dmg = etki === 'hasarAzalt' ? hit.damage - amount(p.miktar, g, rng) : etki === 'kritikIptal' ? Math.ceil(hit.damage / 2) : Math.floor(hit.damage / 2);
      return { name, events, damage: Math.max(0, dmg) };
    }
  }
  return null;
});

function askReactionSafe(rng: Rng, g: Combatant, hit: { attacker: Combatant; label: string; total: number; ac: number; damage: number }, opt: { id: string; name: string }): boolean {
  return askReaction(rng, { reactorId: g.id, trigger: 'ally', sourceId: hit.attacker.id, info: { label: hit.label, total: hit.total, ac: hit.ac, damage: hit.damage },
    options: [opt], suggested: { option: opt.id } })?.option === opt.id;
}

/** Görev TEMIZLIK-DND (137+): sorulmayan tetikler (pasif, savaş başı, tur başı/sonu: kendiliğinden işleyen zamanlama). */
const POWER_ASKLESS = new Set(['pasif', 'savasBasi', 'turBasi', 'turSonu', 'saldirmadanTurSonu']);

/**
 * Görev TEMIZLIK-DND (137+): eşyanın kendiliğinden çalışan, yük harcayan gücü (isabet ve olay tetikleri) sahibine
 * sorulur (D&D'de oyuncu vuruştan sonra karar verir; Divine Smite gibi). Tepki harcanmaz. Öneri "kullan": kancasız Rng
 * (simülasyon, testler), yapay zekâ ve "Her zaman" eski davranışla aynı. Bedelsiz, `bagli` ya da eşya dışı ilkel sorulmaz.
 */
function powerOk(state: BattleState, a: Combatant, feat: PaketOzellik, p: Ilkel, i: number, k: { id: string; cost: number } | null, tetik: string, rng: Rng, sourceId?: string): boolean {
  if (!k || !temizlikOn(state) || !feat.key.startsWith('esya:') || POWER_ASKLESS.has(tetik)) return true;
  const id = usedKey(feat.key, i);
  const name = (p.ad as string | undefined) ?? feat.ad;
  const itemId = feat.key.slice('esya:'.length).split('/')[0] ?? '';
  const item = allItems.find((x) => x.id === itemId)?.name ?? itemId;
  return askReaction(rng, { reactorId: a.id, trigger: 'power', sourceId: sourceId ?? a.id,
    info: { label: name, item, left: a.resources[k.id] ?? 0, cost: k.cost },
    options: [{ id, name }], suggested: { option: id } })?.option === id;
}

// ------------------------------------------------------------------ yapay zekâ

/** Paket düğmelerinin aday komutları (puanı değerlendirici kuru çalıştırmayla verir). */
registerAction({
  id: 'paket', kind: 'utility', note: 'Ek paket ilkel düğmeleri (P0): hedefli/altıgenli adaylar, puan kuru çalıştırmayla.',
  gen: (state, actor, h) => {
    if (!actor.paket) return [];
    const out: Command[] = [];
    for (const f of (actor.features ?? []).filter((x) => x.effect.kind === 'paket')) {
      const d = dugmeOf(actor, f.key);
      if (!d) continue;
      // Görev HARIS-ESYA (180+): tabanlı bossun eşyayla ışınlanması yerini `ai/esyaAi.ts` seçer.
      if (actor.tabanId && esya180On(state) && d.feat.key.startsWith('esya:') && d.prims.some((x) => x.p.tur === 'isinlan')) continue;
      // KUCUK-MOTOR 3 (202+): bu tur işe yaramayacak düğme (`ai/kucukMotor202.ts`).
      if (dugmeGereksiz(state, actor, d) || ozelOkDugmesi(d)) continue;
      // KATALOG-GUC (218 verisi): süren konsantrasyonunu eşya gücüne bozmaz.
      if (actor.concentration && d.prims.some((x) => x.p.konsantrasyon === true && KONS_ETKI.has(x.p.tur))) continue;
      // Görev HEX-TAKIM (214): yapay zekâ formu saldırı satırıyla seçer; düğmeye bonus eylem harcamaz.
      if (d.prims.every((x) => x.p.tur === 'silahFormu')) continue;
      const need = dugmeNeeds(d);
      const base = { type: 'use_feature' as const, actorId: actor.id, feature: f.key };
      const targets = need.target === 'enemy' ? h.foes.slice(0, 3) : need.target === 'ally' ? h.allies.filter((x) => x.hp < x.maxHp || d.prims.some((y) => y.p.tur !== 'iyilestirme')).slice(0, 3)
        : need.target === 'any' ? [...h.foes.slice(0, 2), ...h.allies.slice(0, 2)] : [null];
      for (const t of targets) {
        if (t && bicakGereksiz(state, actor, d, t)) continue;
        // METIN-DUZELT PR G (212): başkasını ışınlama yalnız düşmanı zararlı yüzeye koyarken aday; sıçrayış her düşmanın çevresine.
        if (konumDugmesi(d)) { if (t && t.side !== actor.side) for (const hx of konumAdaylari(state, d, t)) out.push({ ...base, targetId: t.id, to: hx } as Command); continue; }
        if (d.prims.some((x) => x.p.tur === 'hucum')) { for (const f of h.foes.slice(0, 3)) if (f.pos) out.push({ ...base, to: f.pos } as Command); continue; }
        if (d.prims.some((x) => x.p.tur === 'sicrayisSaldirisi')) { for (const f of h.foes.slice(0, 2)) if (f.pos) for (const hx of hexesAround(state, f.pos, 1).filter((x) => !occupantAt(state, x)).slice(0, 4)) out.push({ ...base, to: hx } as Command); continue; }
        if (!need.hex) { out.push({ ...base, ...(t ? { targetId: t.id } : {}) }); continue; }
        // Altıgen adayları: düşmanın kendisi (alan/yüzey) ya da düşmana bitişik boş altıgen (ışınlanma).
        const foe = h.foes[0];
        if (!foe?.pos) continue;
        const tele = d.prims.some((x) => x.p.tur === 'isinlan');
        // MESAFE-GOVDE-3 (169+ ince ızgara): ışınlanma adayı düşmanın gövdesinin yanında.
        const yan = tele && govde169On(state) ? yanindaYer169(state, actor, foe, (x) => !['blocked', 'deadly'].includes(terrainAt(state, x).movement)) : null;
        const hexes = tele && govde169On(state) ? (yan ? [yan] : []) : tele ? hexesAround(state, foe.pos, 1).filter((x) => !Object.values(state.combatants).some((c) => c.pos && c.pos.col === x.col && c.pos.row === x.row)).slice(0, 2) : [foe.pos];
        for (const hx of hexes) out.push({ ...base, ...(t ? { targetId: t.id } : {}), to: hx } as Command);
      }
    }
    return out;
  },
});

/**
 * Kuyruk K58 G8: paket `buyuDegisimi.cikisCagri`: hedefli saldırı/kurtulma büyüleri çağrının altıgeninden (`originId`)
 * aday olur; puanı kuru çalıştırma verir (menzil ve görüş çağrıdan; çağrı düşmana yakınsa seçilir).
 */
registerAction({
  id: 'paket:cikis', kind: 'damage', note: 'Ek paket: büyü çağrının altıgeninden (cikisCagri), hedefli saldırı/kurtulma büyüleri',
  gen: (state, actor, h) => {
    // Kuyruk P12: büyü kitabı da çıkış adayı (`castOrigins`).
    const origins = castOrigins(state, actor);
    if (!origins.length || !h.canAct) return [];
    const sp = actor.spellNames.map((n) => spellOf(n)).filter((x): x is NonNullable<typeof x> => !!x && (x.mechanics.kind === 'attack' || x.mechanics.kind === 'save') && !x.area).slice(0, 4);
    const out: Command[] = [];
    for (const o of origins.slice(0, 2)) for (const x of sp) for (const t of h.foes.slice(0, 2)) out.push({ type: 'cast_spell', actorId: actor.id, spellName: x.name, targetId: t.id, originId: o.id });
    return out;
  },
});

export type { PaketBag } from './bag';
