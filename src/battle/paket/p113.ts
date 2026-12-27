/**
 * Görev BOSS-ESYA-KANCA (kural sürümü 113): katalog eşya kancalarının yorumlayıcısı (veri: eşyanın `paket.s113`; şema
 * `content/ilkelSema.ts`). Yalnız 113+ savaşta (s113 ilkelleri yalnız 113+ kurulan savaşçıya yüklenir; ayrıca `bossEsya113On`).
 * - `alanKurtulma`: koni/çizgi/yayılım/küre kurtulması (hasar bir kez, hedef başına kurtulma, dal, uyku, zemin).
 * - `kaynakYenile` tetik `dusmanOlayi`: menzildeki koşullu düşman düşünce ya da kurtulmada doğal 1 atınca kaynak geri gelir.
 * - `tepki` `hasarAlinca` + `yariya`: hasarı yarılar (her hasarda tepki yolu, `registerDamageReduceHook`), ardından ışınlanma
 *   ve kâbus sureti (sahibinin sonraki tur başında patlar).
 * - `tepki` `banaIsabet` + `iskalat` + `save` / `dusmanBuyuAtiyor` + `tekHedef`: saldıran/büyücü kurtulmayı geçemezse saldırı
 *   ıskalar ya da büyü boşa gider; `sonraKayFt` kadar fırsat saldırısız uzaklaşma (zorla hareket girişi).
 * - `gorunmezlik` `hasarlaAcilir`: hasar veren saldırı/büyüden sonra o turun sonunda biter.
 * - `olumdenDon` `gecicCan`, `patlama`, `ekKaynak`.
 * - `tasYankisi`: Stone's Endurance zarına ek + azaltılanın yarısı saldırgana.
 * Saf; zar `rng` ile. Kancasız (s113'süz) savaşta olay üretmez.
 */
import { direncsiz209 } from '../etki209';
import { tekParca } from '../elmasKabuk';
import { gap64 } from '../adjacency';
import { bestAim, pickArea, type AreaTargetSpec } from '../areaAttack';
import { BOSS_ESYA113_VERSION, bossEsya113On } from '../bossEsya113Surum';
import { kanca122On } from '../kanca122Surum';
import { saveDamage } from '../classTraits';
import { damageProfile as profileOf, isTargetable } from '../common';
import { damageEffects } from '../damage-effects';
import { tepkisiBitti } from '../metinSonSurum';
import { registerDamageReduceHook } from '../damageReduceHook';
import { saveMode } from '../durations';
import { saveDice } from '../effectDice';
import { damageEffect } from '../maprules';
import { forcedMove, withArrival } from '../motion';
import { canReact, damagedReactions, reactionUsed } from '../reactions';
import { registerAllyHit } from '../reactionHooks';
import { applyEvents } from '../reduce';
import { registerSpellTargetHook } from '../spellTargetHook';
import { teleportEvent, teleportProblem } from '../teleport';
import { registerCommandEnd, registerTurnStart } from '../turnHooks';
import { resolveSave } from '../../rules/attack';
import { autoFailsStrDexSave } from '../../rules/conditions';
import { adjustDamage } from '../../rules/damage';
import { rollDice, rollTag, type Rng } from '../../rules/dice';
import { askReaction } from '../../rules/reactionChoice';
import { distance, isInside, type Offset } from '../../rules/hex';
import { suregidenBuyu } from '../buyuKapsam';
import { metinDuzelt7On } from '../metinDuzelt7Surum';
import type { Ability } from '../../rules/abilities';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, DamageEffect, SpellZone } from '../types';
import { escapeHex, kacisSec } from './kacis';
import { catlakta } from '../etki218';
import { alive, canPay, costOf, dcOf, flatNum, formul, resKey, sonrakiTurSonu, usedKey, val, type Ilkel, type PaketOzellik } from './core';
import { ftToHex, hexToFt, adjacentFt } from '../../rules/hexScale';
import { yakindaOn } from '../yakindaSurum';
import { temizlikOn } from '../temizlikSurum';
import { isAirborne } from '../flight';
import { zoneHexes, zoneSpecOf } from '../zones';
import { isCloudZone } from '../surfaceMix';
import { surfaceEvent } from '../surfaces';
import { spells } from '../../data';
import { uzak166 } from '../mesafe166';
import { ayak169 } from '../govde169';

type Ref = { feat: PaketOzellik; p: Ilkel; i: number };
const refs = (c: Combatant | undefined, pred: (p: Ilkel) => boolean): Ref[] =>
  (c?.paket?.ozellikler ?? []).flatMap((feat) => feat.ilkeller.map((p, i) => ({ feat, p, i })).filter((x) => pred(x.p)));
const nameOf = (r: Ref) => (r.p.ad as string | undefined) ?? r.feat.ad;
const foesOf = (state: BattleState, a: Combatant) => Object.values(state.combatants).filter((c) => alive(c) && c.side !== a.side && !c.civilian);
const SHAPES: Record<string, Pick<AreaTargetSpec, 'shape' | 'origin'>> = {
  koni: { shape: 'cone', origin: 'self' }, cizgi: { shape: 'line', origin: 'self' }, yayilim: { shape: 'emanation', origin: 'self' }, kure: { shape: 'sphere', origin: 'point' },
};
const untilRounds = (state: BattleState, n: unknown, targetId = ''): Partial<ActiveEffect> => (n === 'kalici' ? {} : n === 'hedefSonrakiTurSonu' ? sonrakiTurSonu(state, targetId) : { until: state.round + (typeof n === 'number' ? n : 1) - 1 });

/** Görev TEMIZLIK-DND D (137): duvar ve siperi aşan alan: altıgenlerdeki bütün hedefler (görüş/siper denetimi yok, siper 0). */
function duvarAsarReached(state: BattleState, a: Combatant, spec: AreaTargetSpec, hexes: Offset[]): Array<{ c: Combatant; cover: number }> {
  const keys = new Set(hexes.map((h) => `${h.col},${h.row}`));
  return Object.values(state.combatants)
    .filter((c) => isTargetable(c) && !c.summon?.intangible && c.pos && ayak169(state, c).some((h) => keys.has(`${h.col},${h.row}`)) && (spec.targets === 'all' || c.side !== a.side) && !c.burrowed)
    .map((c) => ({ c, cover: 0 }));
}

/** Görev TEMIZLIK-DND D (137): alandaki büyülü karanlığı (`karanlik`) ve gaz bulutlarını (`gaz`: sis, buhar, zehir) kaldırır. */
function dagitEvents(state: BattleState, hexes: Offset[], what: string[]): BattleEvent[] {
  const keys = new Set(hexes.map((h) => `${h.col},${h.row}`));
  const out: BattleEvent[] = [];
  for (const z of state.map?.zones ?? []) {
    if (z.anchorId || !zoneHexes(state, z).some((h) => keys.has(`${h.col},${h.row}`))) continue;
    const dark = what.includes('karanlik') && !!zoneSpecOf(z)?.dark;
    const gas = what.includes('gaz') && isCloudZone(z);
    if (dark || gas) out.push({ type: 'zone_ended', zoneId: z.id, name: z.name, reason: 'dispelled' });
  }
  return out;
}

/** Alanın tanımı (paket alanları). */
export function areaSpecOf(p: Record<string, unknown>, a?: Combatant): AreaTargetSpec {
  const sh = SHAPES[p.sekil as string] ?? SHAPES.yayilim!;
  // YAKINDA-SIFIR Tur 5 (136 verisi): `herkes`: alandaki bütün yaratıklar (fırlatılan bomba).
  return { ...sh, sizeFt: a && typeof p.boyFt === 'object' ? flatNum(p.boyFt, a) : Number(p.boyFt ?? 5), ...(p.sekil === 'cizgi' ? { widthFt: Number(p.genislikFt ?? 5) } : {}), targets: p.herkes === true ? 'all' : 'enemies' };
}

/** Düğme alanı altıgen ister mi (yayılım kendinden). */
export const alanNeedsHex = (p: Ilkel): boolean => p.tur === 'alanKurtulma' && p.sekil !== 'yayilim';

interface Hasar { zar: string; hasarTuru: string }
interface DurumSure { durum: string; sure?: number | 'kalici' | 'hedefSonrakiTurSonu' }

/**
 * `alanKurtulma` (düğme ya da `olumdenDon.patlama`). `to`: koni/çizgi yönü ya da küre merkezi (yoksa en çok düşmanı kapsayan
 * nişan); `targetId`: `secilenCek` hedefi. Olaylar ya da sorun metni.
 */
export function alanKurtulmaRun(state: BattleState, a: Combatant, p: Record<string, unknown>, name: string, idBase: string, rng: Rng, to?: Offset, targetId?: string): BattleEvent[] | string {
  if (!bossEsya113On(state)) return 'Bu güç bu savaşta yok.';
  const spec = areaSpecOf(p, a);
  const range = spec.origin === 'point' ? Number(p.menzilFt ?? 60) : 0;
  let aim: Offset | null = null;
  if (spec.shape !== 'emanation') {
    aim = to ?? (targetId ? state.combatants[targetId]?.pos ?? null : null) ?? bestAim(state, a, spec, range)?.aim ?? null;
    if (!aim) return 'Alanın yönünü seç.';
  }
  // KATALOG-GUC (218 verisi): çizgi seçilen altıgende biter (Javelin of Lightning).
  if (p.nisanaKadar === true && aim && a.pos) {
    const uzak = hexToFt(uzak166(state, a, aim), state);
    if (uzak > spec.sizeFt) return `${spec.sizeFt} ft içinde bir altıgen seç.`;
    spec.sizeFt = Math.max(5, uzak);
  }
  const pick = pickArea(state, a, spec, range, aim, name);
  if ('ok' in pick && pick.ok === false) return (pick as { error: string }).error;
  const area = pick as Exclude<typeof pick, { ok: false }>;
  const save = p.save as Record<string, unknown>;
  const ab = save.yetenek as Ability;
  const dc = dcOf(save, a);
  const half = save.yari === true;
  const hasarlar = (p.hasarlar as Hasar[] | undefined) ?? [];
  const dal = p.durumluysa as { durum: string; hasarlar?: Hasar[]; durumlar?: DurumSure[]; uyku?: Record<string, unknown> } | undefined;
  const rollAll = (list: Hasar[]) => list.map((h) => ({ ...h, roll: rollDice(formul(h.zar, a), rollTag(rng, { kind: 'damage', by: a.id })) }));
  // Görev TEMIZLIK-DND D (137+, yalnız 137 verisi `paket.s137` taşır): `duvarAsar` duvar ve siper aşılır (alandaki herkes, siper 0),
  // `yerde` uçanlar/havadakiler kurtulmaz, `siperYok` yarım ve üç çeyrek siper yok sayılır.
  const t137 = temizlikOn(state);
  const reached0 = t137 && p.duvarAsar === true ? duvarAsarReached(state, a, spec, area.hexes) : area.reached;
  // 137 `yukseklikFt`: sütunun tepesinin (ft) üstündeki uçan etkilenmez.
  const tepe = t137 && typeof p.yukseklikFt === 'number' ? p.yukseklikFt : Infinity;
  const reached = reached0.filter((x) => isTargetable(x.c) && !(t137 && p.yerde === true && (isAirborne(x.c) || (x.c.altitudeFt ?? 0) > 0)) && (x.c.altitudeFt ?? 0) <= tepe);
  const events: BattleEvent[] = [{ type: 'area_used', actorId: a.id, label: name, shape: spec.shape, sizeFt: spec.sizeFt, ...(spec.widthFt && spec.widthFt !== 5 ? { widthFt: spec.widthFt } : {}),
    ...(aim ? { aim } : {}), hexes: area.hexes, targetIds: reached.map((x) => x.c.id), ...(hasarlar[0] ? { damageType: hasarlar[0].hasarTuru } : {}), dc,
    // 137 `nesneHasari`: alanda yaratık olmasa da nesneler/paneller tam hasar alır (`objects.ts` `objectAreaEvents` zarı).
    ...(t137 && p.nesneHasari === true && hasarlar[0] ? { dice: formul(hasarlar[0].zar, a) } : {}) }];
  // 137 `dagit`: alandaki büyülü karanlık ve gaz bulutları (sis, buhar, zehir) anında dağılır.
  if (t137 && Array.isArray(p.dagit)) events.push(...dagitEvents(state, area.hexes, p.dagit as string[]));
  // Hasar zarı bir kez (SRD alan kuralı); dal ayrı atılır (yalnız dalda hedef varsa).
  const main = reached.length ? rollAll(hasarlar) : [];
  const branchOn = (t: Combatant) => !!dal && t.conditions.includes(dal.durum);
  const branch = dal?.hasarlar && reached.some((x) => branchOn(x.c)) ? rollAll(dal.hasarlar) : null;
  let cur = applyEvents(state, events);
  for (const { c, cover } of reached) {
    const t0 = cur.combatants[c.id];
    if (!t0 || !isTargetable(t0)) continue;
    const inBranch = branchOn(state.combatants[c.id] ?? t0);
    const rolls = inBranch && branch ? branch : main;
    const autoFail = (ab === 'str' || ab === 'dex') && autoFailsStrDexSave(t0.conditions);
    const cov = ab === 'dex' && !(t137 && p.siperYok === true) ? cover : 0;
    // KANCA-122 (122+): `dezavantajTur`: bu yaratık türleri kurtulmayı dezavantajla atar (Fiend/Undead…).
    const disTur = kanca122On(state) && Array.isArray(p.dezavantajTur) && (p.dezavantajTur as string[]).includes((t0.creatureType ?? '').toLowerCase());
    const mode = saveMode(disTur ? 'disadvantage' : 'normal', t0, ab, a, { ...(rolls[0] ? { damage: rolls[0].hasarTuru } : {}), genis: true });
    const r = resolveSave({ extra: saveDice(t0, ab), modifier: t0.saves[ab] + cov, dc, mode, autoFail }, rollTag(rng, { by: t0.id }));
    const local: BattleEvent[] = [];
    const first = rolls[0];
    const raw0 = first ? saveDamage(t0, ab, r.success, first.roll.total, half) : 0;
    const adj0 = first && raw0 > 0 ? adjustDamage(raw0, first.hasarTuru, p.direncYokSay === true ? direncsiz209(profileOf(t0), first.hasarTuru) : profileOf(t0)) : { amount: 0, note: null };
    const fx = damageEffects(tepkisiBitti(state, t0, r.extra), adj0.amount, first?.hasarTuru ?? '', false, rng, undefined, [...tekParca(raw0, adj0.amount, first?.hasarTuru ?? ''), ...rolls.slice(1).map((h) => ({ raw: 0, applied: 0, type: h.hasarTuru }))]);
    local.push({ type: 'save_resolved', actorId: a.id, targetId: t0.id, label: name, ability: ab, dc, mode, reasons: [],
      d20: r.d20?.rolls ?? [], natural: r.d20?.kept ?? null, total: r.total, success: r.success, damageRolls: first?.roll.rolls ?? [], rawDamage: first?.roll.total ?? 0,
      appliedDamage: adj0.amount, damageType: first?.hasarTuru ?? '', damageNote: adj0.note, targetHpAfter: fx.hpAfter, effects: fx.effects, conditionsAdded: [],
      ...(cov === 2 || cov === 5 ? { cover: cov } : {}), ...(r.extra ? { bonusDice: r.extra } : {}) });
    let s1 = applyEvents(cur, local);
    // İkinci ve sonraki hasar türleri (aynı kurtulmayla; `map_effect`).
    for (const h of rolls.slice(1)) {
      const t1 = s1.combatants[t0.id] as Combatant;
      if (t1.hp <= 0) break;
      const raw = saveDamage(t1, ab, r.success, h.roll.total, half);
      if (raw <= 0) continue;
      const ev = damageEffect(t1, 'p113', `${name} (${h.hasarTuru})`, { dice: String(raw), type: h.hasarTuru }, () => 0);
      local.push(ev);
      s1 = applyEvents(s1, [ev]);
    }
    // 137 `turEk`: bu yaratık türüne ek hasar (aynı kurtulmayla; başarıda `yari` ise yarı) ve başarısızlıkta ek durumlar.
    const tek = t137 ? p.turEk as { tur: string; hasarlar?: Hasar[]; durumlar?: DurumSure[] } | undefined : undefined;
    const turEkOn = !!tek && (t0.creatureType ?? '').toLowerCase() === tek.tur;
    if (turEkOn) for (const h of tek!.hasarlar ?? []) {
      const t1 = s1.combatants[t0.id] as Combatant;
      if (t1.hp <= 0) break;
      const roll = rollDice(formul(h.zar, a), rollTag(rng, { kind: 'damage', by: a.id })).total;
      const raw = saveDamage(t1, ab, r.success, roll, half);
      if (raw <= 0) continue;
      const ev = damageEffect(t1, 'p113', `${name} (${h.hasarTuru})`, { dice: String(raw), type: h.hasarTuru }, () => 0);
      local.push(ev);
      s1 = applyEvents(s1, [ev]);
    }
    if (!r.success) {
      const t1 = s1.combatants[t0.id] as Combatant;
      const conds = [...(inBranch ? dal?.durumlar ?? [] : (p.durumlar as DurumSure[] | undefined) ?? []), ...(turEkOn ? tek!.durumlar ?? [] : [])];
      // 137 `tekrarKurtulma`: durumlar hedefin her tur sonunda aynı kurtulmayla yenilenir (başarıda biter).
      const rep = t137 && p.tekrarKurtulma === true ? { repeatSave: { ability: ab, dc } } : {};
      const more: BattleEvent[] = [];
      if (t1.hp > 0) {
        // Görev KUCUK-MOTOR 1 (198 verisi): `tekKurtulma`: durumlar tek etkide: tur sonunda tek zar, başarıda hepsi birden biter.
        if (p.tekKurtulma === true && conds.length) more.push({ type: 'effect_added', targetId: t1.id, effect: { id: `${idBase}:tek:${t1.id}`, name, sourceId: a.id, grants: conds.map((d) => d.durum), ...rep, ...untilRounds(cur, conds[0]?.sure, t1.id) } as ActiveEffect });
        else for (const d of conds) more.push({ type: 'effect_added', targetId: t1.id, effect: { id: `${idBase}:${d.durum}:${t1.id}`, name, sourceId: a.id, grants: [d.durum], ...rep, ...untilRounds(cur, d.sure, t1.id) } as ActiveEffect });
        if (inBranch && dal?.uyku) {
          const u = dal.uyku;
          more.push({ type: 'effect_added', targetId: t1.id, effect: { id: `${idBase}:uyku:${t1.id}`, name, sourceId: a.id, grants: ['Unconscious'], shakeable: true, icon: '☾',
            ...(u.turBasiZar ? { ongoing: { dice: formul(u.turBasiZar, a), type: (u.turBasiHasarTuru as string | undefined) ?? 'psychic', save: 'wis', dc, noSave: true } } : {}),
            ...(Array.isArray(u.uyandiranTurler) ? { breakOnDamageTypes: u.uyandiranTurler as string[] } : {}), ...untilRounds(cur, u.sure ?? 10) } as ActiveEffect });
        }
      }
      s1 = applyEvents(s1, more);
      local.push(...more);
      const itme = p.itme as { yon: 'it' | 'cek'; mesafeFt: number; merkezden?: boolean } | undefined;
      // Tur 5 (136 verisi): `merkezden`: küre merkezinden itme / merkezine çekme (fırlatılan bomba).
      const origin = itme?.merkezden === true && aim && yakindaOn(state) ? aim : a.pos;
      if (itme && origin && (s1.combatants[t0.id]?.hp ?? 0) > 0) {
        const mv = forcedMove(s1, t0.id, itme.yon === 'it' ? 'push' : 'pull', itme.mesafeFt, a.id, rng, { origin, ...(rolls.some((x) => x.hasarTuru === 'thunder') ? { ses: true } : {}) });
        local.push(...mv);
        s1 = applyEvents(s1, mv);
      }
      const t2 = s1.combatants[t0.id] as Combatant;
      if (p.yereSer === true && t2.hp > 0 && !t2.conditions.includes('Prone')) {
        const pr: BattleEvent = { type: 'condition_changed', targetId: t2.id, condition: 'Prone', present: true, reason: name, sourceId: a.id };
        local.push(pr);
        s1 = applyEvents(s1, [pr]);
      }
      // Görev YAKINDA-SIFIR (136+): başarısızlıkta süregelen hasar (kanama, yanma) ve süren etki (tepki yok, konsantrasyon dezavantajı, AC, hız).
      const t3 = s1.combatants[t0.id] as Combatant;
      if (yakindaOn(state) && t3.hp > 0) {
        const fx136: BattleEvent[] = [];
        const sk = p.surekli as { zar: string; hasarTuru: string; sure?: number; iyilesinceBiter?: boolean; yanma?: boolean } | undefined;
        if (sk) fx136.push({ type: 'effect_added', targetId: t3.id, effect: { id: `${idBase}:surekli:${t3.id}`, name, sourceId: a.id, icon: sk.yanma ? '🔥' : '🩸',
          ongoing: { dice: formul(sk.zar, a), type: sk.hasarTuru, save: 'con', dc: 0, noSave: true, ...(sk.yanma ? { extinguish: true } : {}) },
          ...(sk.iyilesinceBiter ? { endsOnHeal: true } : {}), until: state.round + (sk.sure ?? 2) } as ActiveEffect });
        const be = p.basarisizEtki as { tepkiYok?: boolean; konsDez?: boolean; acBonusu?: unknown; hizFt?: unknown; sure?: number; iyilesmeYok?: boolean; konsKir?: boolean } | undefined;
        // Tur 5: konsantrasyonu hemen biter.
        if (be?.konsKir && t3.concentration) fx136.push({ type: 'concentration_ended', actorId: t3.id, label: t3.concentration.spell });
        if (be && Object.keys(be).some((k) => k !== 'konsKir' && k !== 'sure')) fx136.push({ type: 'effect_added', targetId: t3.id, effect: { id: `${idBase}:etki:${t3.id}`, name, sourceId: a.id,
          ...(be.tepkiYok ? { noReactions: true } : {}), ...(be.konsDez ? { concDis: true } : {}), ...(be.iyilesmeYok ? { noHeal: true } : {}),
          ...(be.acBonusu !== undefined ? { ac: flatNum(be.acBonusu, a) } : {}), ...(be.hizFt !== undefined ? { speedFt: flatNum(be.hizFt, a) } : {}),
          ...untilRounds(cur, be.sure ?? 1) } as ActiveEffect });
        if (fx136.length) { local.push(...fx136); s1 = applyEvents(s1, fx136); }
      }
    }
    // METIN-DUZELT PR H (211 verisi): kurtulmayı geçene hafif etki (Sülfür Tufanı: AC −1).
    const iyi = p.basariliEtki as { acBonusu?: unknown; hizFt?: unknown; sure?: number } | undefined;
    if (iyi && r.success && (s1.combatants[t0.id]?.hp ?? 0) > 0) {
      const ev: BattleEvent = { type: 'effect_added', targetId: t0.id, effect: { id: `${idBase}:etki:${t0.id}`, name, sourceId: a.id,
        ...(iyi.acBonusu !== undefined ? { ac: flatNum(iyi.acBonusu, a) } : {}), ...(iyi.hizFt !== undefined ? { speedFt: flatNum(iyi.hizFt, a) } : {}), ...untilRounds(cur, iyi.sure ?? 1) } as ActiveEffect };
      local.push(ev);
      s1 = applyEvents(s1, [ev]);
    }
    events.push(...local);
    cur = s1;
    // Hasar alanın tepkisi (Hellish Rebuke; alan saldırısıyla aynı).
    if ((cur.combatants[t0.id]?.hp ?? 0) < t0.hp) {
      const back = damagedReactions(cur, t0.id, a.id, rng);
      events.push(...back);
      cur = applyEvents(cur, back);
    }
  }
  // Seçilen hedef zincire dolanır: kurtulmadan bağımsız çekilir.
  const pullFt = typeof p.secilenCek === 'number' ? p.secilenCek : 0;
  if (pullFt > 0 && targetId && a.pos && reached.some((x) => x.c.id === targetId) && (cur.combatants[targetId]?.hp ?? 0) > 0) {
    const mv = forcedMove(cur, targetId, 'pull', pullFt, a.id, rng, { origin: a.pos });
    events.push(...mv);
    cur = applyEvents(cur, mv);
  }
  // Görev YAKINDA-SIFIR (136+): hasar alan her düşman başına iyileşme (`iyilestirHer`) ve alan yüzeyi (`yuzey`: alev, buz, su…).
  if (yakindaOn(state) && p.iyilestirHer !== undefined) {
    const hurt = reached.filter((x) => (cur.combatants[x.c.id]?.hp ?? 0) < x.c.hp && x.c.side !== a.side).length;
    const me = cur.combatants[a.id];
    if (hurt && me && me.hp > 0) {
      let n = 0;
      for (let k = 0; k < hurt; k++) n += rollDice(formul(p.iyilestirHer, a), rollTag(rng, { kind: 'heal', by: a.id })).total;
      n = Math.min(n, me.maxHp - me.hp);
      if (n > 0) { const h: BattleEvent = { type: 'healed', actorId: a.id, targetId: a.id, label: name, amount: n, targetHpAfter: me.hp + n }; events.push(h); cur = applyEvents(cur, [h]); }
    }
  }
  // 137 `dostGecici`: alandaki dostlar zarar görmez, geçici can kazanır (bir kez atılır; Koruyucunun Nefesi).
  if (t137 && p.dostGecici !== undefined) {
    const keys = new Set(area.hexes.map((h) => `${h.col},${h.row}`));
    const allies = Object.values(cur.combatants).filter((x) => x.id !== a.id && x.side === a.side && x.hp > 0 && x.life !== 'dead' && !x.civilian && x.pos && ayak169(cur, x).some((h) => keys.has(`${h.col},${h.row}`)));
    if (allies.length) {
      const n = rollDice(formul(p.dostGecici, a), rollTag(rng, { kind: 'heal', by: a.id })).total;
      for (const x of allies) { const ev: BattleEvent = { type: 'temp_hp', targetId: x.id, amount: n, label: name }; events.push(ev); cur = applyEvents(cur, [ev]); }
    }
  }
  const yz = p.yuzey as { yuzey: string; sure?: number } | undefined;
  if (yakindaOn(state) && yz && area.hexes.length) {
    const ev = surfaceEvent(cur, yz.yuzey as Parameters<typeof surfaceEvent>[1], area.hexes, a.id, a.side);
    const ev2 = ev.type === 'zone_created' && yz.sure !== undefined ? { ...ev, zone: { ...ev.zone, until: state.round + yz.sure - 1 } } : ev;
    events.push(ev2);
    cur = applyEvents(cur, [ev2]);
  }
  const zemin = p.zemin as { sure: number | 'kalici'; kurtulmaZari?: { yetenek: Ability; zar: string }; zorluArazi?: boolean } | undefined;
  if (zemin && area.hexes.length) {
    const z = zemin.kurtulmaZari;
    const neg = !!z && z.zar.startsWith('-');
    const zone: SpellZone = { id: `${idBase}:zemin:${state.round}`, spellId: 'p113-zemin', name, casterId: a.id, side: a.side, dc, slotLevel: 0, hexes: area.hexes,
      ...(zemin.sure === 'kalici' ? {} : { until: state.round + zemin.sure - 1 }),
      ...(z ? { p113: { saveDice: { ability: z.yetenek, die: z.zar.replace(/^[+-]/, ''), sign: neg ? -1 : 1 } } } : {}),
      // Görev YAKINDA-SIFIR (136 verisi): zemin zorlu arazi (satır içi kural).
      ...(zemin.zorluArazi === true && yakindaOn(state) ? { spec: { difficult: 2, ground: true, icon: '◈' } as SpellZone['spec'] } : {}) };
    events.push({ type: 'zone_created', zone });
  }
  return events;
}

// ------------------------------------------------------------------ zemin eşitlemesi (Kâbus Sisi)

const sisId = (z: SpellZone) => `p113sis:${z.id}`;
function zoneSyncEvents(state: BattleState): BattleEvent[] {
  if (!bossEsya113On(state)) return [];
  const zones = (state.map?.zones ?? []).filter((z) => z.p113?.saveDice);
  const out: BattleEvent[] = [];
  for (const c of Object.values(state.combatants)) {
    if (!c.pos || c.hp <= 0) continue;
    for (const z of zones) {
      const inside = ayak169(state, c).some((b) => z.hexes.some((h) => h.col === b.col && h.row === b.row));
      const has = !!c.effects?.some((e) => e.id === sisId(z));
      const d = z.p113!.saveDice!;
      if (inside && !has) out.push({ type: 'effect_added', targetId: c.id, effect: { id: sisId(z), name: z.name, sourceId: z.casterId, icon: '☁', dice: { die: d.die, sign: d.sign, on: ['save'], ability: d.ability } } });
      if (!inside && has) out.push({ type: 'effect_ended', targetId: c.id, effectId: sisId(z), name: z.name, reason: 'expired' });
    }
    // Biten alanın etkisi kalkar.
    for (const e of c.effects ?? []) if (e.id.startsWith('p113sis:') && !zones.some((z) => sisId(z) === e.id)) out.push({ type: 'effect_ended', targetId: c.id, effectId: e.id, name: e.name, reason: 'expired' });
  }
  return out;
}

// ------------------------------------------------------------------ her hasarda yarılama (Gölge Kayması)

registerDamageReduceHook((target, applied, rng, damageType) => {
  if (applied <= 0 || !canReact(target)) return null;
  for (const r of refs(target, (p) => p.tur === 'tepki' && p.olay === 'hasarAlinca' && p.etki === 'yariya')) {
    if (!canPay(target, r.p)) continue;
    // YAKINDA-SIFIR Tur 4 (yalnız 136 verisi `turler` taşır): yalnız bu hasar türlerinde.
    const turler = r.p.turler as string[] | undefined;
    if (turler?.length && !(damageType && turler.includes(damageType))) continue;
    // METIN-DUZELT PR G (212 verisi, Ayna Yansıtması): yalnız `menzilFt` içindeki düşmanın büyüsünden.
    if (r.p.buyudan === true) {
      const b = suregidenBuyu();
      if (!b || b.yapan === target.id || !b.yer || !target.pos || distance(b.yer, target.pos) * (b.hexFt ?? 5) > Number(r.p.menzilFt ?? 60)) continue;
    }
    const opt = { id: `p113:${usedKey(r.feat.key, r.i)}`, name: nameOf(r) };
    const ans = askReaction(rng, { reactorId: target.id, trigger: 'damaged', info: { damage: applied, label: opt.name }, options: [opt], suggested: { option: opt.id } });
    if (ans?.option !== opt.id) continue;
    const k = costOf(target, r.p);
    const amount = applied - Math.floor(applied / 2);
    return { kind: 'stone_endurance', reactionId: opt.id, name: opt.name, roll: amount, amount, ...(k ? { resource: k.id } : {}), ...(r.p.sonra && damageType ? { damageType } : {}) };
  }
  return null;
});

/** Olayın hedefi ve hasar etkileri (saldırı, kurtulma, harita hasarı). */
function damageFx(e: BattleEvent): { targetId: string; sourceId?: string; effects: DamageEffect[] } | null {
  if (e.type === 'attack_resolved' || e.type === 'save_resolved') return { targetId: e.targetId, sourceId: e.actorId, effects: e.effects ?? [] };
  if (e.type === 'map_effect') return { targetId: e.targetId, effects: (e as { effects?: DamageEffect[] }).effects ?? [] };
  return null;
}

// ------------------------------------------------------------------ isabet: Kör Nokta Perdesi (banaIsabet + iskalat + save)

/** Saldıranın kurtulması (`save_resolved`; hedef saldıran). */
function saveVsEvent(g: Combatant, foe: Combatant, label: string, save: Record<string, unknown>, rng: Rng): { ev: BattleEvent; success: boolean } {
  const ab = (save.yetenek ?? 'int') as Ability;
  const dc = dcOf(save, g);
  const mode = saveMode('normal', foe, ab, g, { genis: true });
  const sv = resolveSave({ extra: saveDice(foe, ab), modifier: foe.saves[ab], dc, mode }, rollTag(rng, { by: foe.id }));
  return { success: sv.success, ev: { type: 'save_resolved', actorId: g.id, targetId: foe.id, label, ability: ab, dc, mode, reasons: [], d20: sv.d20?.rolls ?? [], natural: sv.d20?.kept ?? null,
    total: sv.total, success: sv.success, damageRolls: [], rawDamage: 0, appliedDamage: 0, damageType: '', damageNote: null, targetHpAfter: foe.hp, effects: [], conditionsAdded: [], ...(sv.extra ? { bonusDice: sv.extra } : {}) } };
}

/** Uzaklaşma: saldırgandan/büyücüden zorla hareketle (fırsat saldırısı yok). */
const slideAway = (state: BattleState, g: Combatant, from: Combatant, feet: number, rng: Rng): BattleEvent[] =>
  (feet > 0 && g.pos && from.pos ? forcedMove(state, g.id, 'push', feet, g.id, rng, { origin: from.pos }) : []);

registerAllyHit((state, hit, rng) => {
  if (!bossEsya113On(state)) return null;
  const g = hit.target;
  if (!canReact(g)) return null;
  for (const r of refs(g, (p) => p.tur === 'tepki' && p.olay === 'banaIsabet' && p.etki === 'iskalat' && !!p.save)) {
    if (!canPay(g, r.p) || (r.p.catlakKapatir === true && catlakta(g))) continue;
    const opt = { id: usedKey(r.feat.key, r.i), name: nameOf(r) };
    const ans = askReaction(rng, { reactorId: g.id, trigger: 'ally', sourceId: hit.attacker.id, info: { label: hit.label, total: hit.total, ac: hit.ac, damage: hit.damage },
      options: [opt], suggested: { option: opt.id } });
    if (ans?.option !== opt.id) continue;
    const k = costOf(g, r.p);
    const events: BattleEvent[] = [reactionUsed(g, { ...opt, ...(k ? { resource: k.id } : {}) }, 'ally', hit.attacker.id)];
    const sv = saveVsEvent(g, hit.attacker, opt.name, r.p.save as Record<string, unknown>, rng);
    events.push(sv.ev);
    if (sv.success) return { name: opt.name, events, damage: hit.damage };
    events.push(...slideAway(applyEvents(state, events), g, hit.attacker, flatNum(val(r.p, 'sonraKayFt'), g), rng));
    return { name: opt.name, events, damage: 0 };
  }
  return null;
});

// ------------------------------------------------------------------ büyü: tek hedefli büyüde Kör Nokta Perdesi

registerSpellTargetHook((state, caster, targetIds, spellName, rng) => {
  if (!bossEsya113On(state) || targetIds.length !== 1) return null;
  const g = state.combatants[targetIds[0] as string];
  if (!g || g.side === caster.side || !canReact(g)) return null;
  for (const r of refs(g, (p) => p.tur === 'tepki' && p.olay === 'dusmanBuyuAtiyor' && p.etki === 'buyuIptal' && p.tekHedef === true)) {
    if (!canPay(g, r.p) || (r.p.catlakKapatir === true && catlakta(g))) continue;
    const opt = { id: usedKey(r.feat.key, r.i), name: nameOf(r) };
    const ans = askReaction(rng, { reactorId: g.id, trigger: 'cast', sourceId: caster.id, info: { spell: spellName }, options: [opt], suggested: { option: opt.id } });
    if (ans?.option !== opt.id) continue;
    const k = costOf(g, r.p);
    const events: BattleEvent[] = [reactionUsed(g, { ...opt, ...(k ? { resource: k.id } : {}) }, 'cast', caster.id)];
    if (r.p.save) {
      const sv = saveVsEvent(g, caster, opt.name, r.p.save as Record<string, unknown>, rng);
      events.push(sv.ev);
      if (sv.success) return { countered: false, events };
    }
    events.push(...slideAway(applyEvents(state, events), g, caster, flatNum(val(r.p, 'sonraKayFt'), g), rng));
    // Görev YAKINDA-SIFIR Tur 5 (136+): emilen büyünün seviyesi depoya (Rod of Absorption).
    const depo = r.p.depoyaEkle as { id?: string } | undefined;
    const lvl = spells.find((s) => s.name === spellName)?.level ?? 0;
    if (depo?.id && lvl > 0 && yakindaOn(state)) {
      const key = resKey(g, depo.id);
      events.push({ type: 'feature_used', actorId: g.id, feature: key, remaining: (g.resources[key] ?? 0) + lvl });
    }
    return { countered: true, events };
  }
  return null;
});

// ------------------------------------------------------------------ olumdenDon ekleri (Boş Filakterinin Yankısı)

/** Ölümden dönüş kullanılınca: geçici can, kendinden patlama, ikinci kaynak (113+). */
export function deathReturnExtras(state: BattleState, me: Combatant, feat: PaketOzellik, p: Ilkel, i: number, rng: Rng): BattleEvent[] {
  if (!bossEsya113On(state)) return [];
  const out: BattleEvent[] = [];
  const name = (p.ad as string | undefined) ?? feat.ad;
  const ek = p.ekKaynak as { id: string; maliyet?: number } | undefined;
  if (ek) { const id = resKey(me, ek.id); out.push({ type: 'feature_used', actorId: me.id, feature: id, remaining: Math.max(0, (me.resources[id] ?? 0) - (ek.maliyet ?? 1)) }); }
  if (p.gecicCan !== undefined) {
    const n = Math.max(0, rollDice(formul(p.gecicCan, me), rollTag(rng, { by: me.id })).total);
    if (n > 0) out.push({ type: 'temp_hp', targetId: me.id, amount: n, label: name });
  }
  // KANCA-122 (122+): ayakta kalınca bir sonraki turunun sonuna dek saldırıları avantajlı (Yeniçeri Serdengeçti).
  if (typeof p.avantajTur === 'number' && p.avantajTur > 0 && kanca122On(state)) {
    out.push({ type: 'effect_added', targetId: me.id, effect: { id: `pk-avantajTur:${feat.key}#${i}:${me.id}`, name, sourceId: me.id, attackAdv: true,
      until: state.round + p.avantajTur, untilOwnTurnEnd: true, icon: '⚔' } });
  }
  if (p.patlama && typeof p.patlama === 'object') {
    const s1 = applyEvents(state, out);
    const r = alanKurtulmaRun(s1, s1.combatants[me.id] as Combatant, p.patlama as Record<string, unknown>, name, `p113:${feat.key}#${i}`, rng);
    if (typeof r !== 'string') out.push(...r);
  }
  return out;
}
/** `olumdenDon.ekKaynak` ödenebilir mi. */
export const ekKaynakOk = (c: Combatant, p: Ilkel): boolean => {
  const ek = p.ekKaynak as { id: string; maliyet?: number } | undefined;
  return !ek || (c.resources[resKey(c, ek.id)] ?? 0) >= (ek.maliyet ?? 1);
};

// ------------------------------------------------------------------ komut sonu

registerCommandEnd((before, next, events0, cmd, rng) => {
  if (!bossEsya113On(next)) return [];
  const out: BattleEvent[] = [];
  let cur = next;
  const push = (evs: BattleEvent[]) => { if (evs.length) { out.push(...evs); cur = applyEvents(cur, evs); } };
  const hasP113 = Object.values(next.combatants).some((c) => c.paket?.ozellikler.some((f) => f.ilkeller.some((p) => P113_TURLER.has(p.tur) || p.olay === 'hasarAlinca' || p.hasarlaAcilir || p.tetik === 'dusmanOlayi')));
  // Kaya Yankısı: azaltılan hasarın payı yakındaki saldırgana.
  const yankila = (me: Combatant, sourceId: string | undefined, miktar: number): void => {
    const echo = refs(me, (p) => p.tur === 'tasYankisi')[0];
    const src = sourceId ? cur.combatants[sourceId] : undefined;
    if (!echo || !src || !alive(src) || src.side === me.side || miktar <= 0 || hexToFt(gap64(cur, me, src), cur) > flatNum(val(echo.p, 'menzilFt'), me)) return;
    const n = Math.floor(miktar * Number(val(echo.p, 'oran') ?? 0.5));
    if (n > 0) push([damageEffect(src, 'p113', nameOf(echo), { dice: String(n), type: val<string>(echo.p, 'hasarTuru') ?? 'thunder' }, () => 0)]);
  };
  // 1) Her hasarda tepkinin ardı (ışınlanma + suret) ve Kaya Yankısı (azaltılanın yarısı saldırgana).
  if (hasP113) for (const e of events0) {
    const d = damageFx(e);
    if (!d) continue;
    // METIN-DUZELT PR G (212): isabet tepkisiyle (Uncanny Dodge, Deflect Attacks…) azaltılan hasarın yankısı.
    const azalan = metinDuzelt7On(next) && e.type === 'attack_resolved' ? e.reacted?.reduced ?? 0 : 0;
    const yanan = azalan > 0 ? cur.combatants[d.targetId] : undefined;
    if (yanan && yanan.hp > 0) yankila(yanan, d.sourceId, azalan);
    for (const fx of d.effects) {
      if (fx.kind !== 'stone_endurance') continue;
      const me = cur.combatants[d.targetId];
      if (!me || me.hp <= 0) continue;
      const tele = refs(me, (p) => p.tur === 'tepki' && p.olay === 'hasarAlinca').find((r) => `p113:${usedKey(r.feat.key, r.i)}` === fx.reactionId);
      if (tele) {
        const from = me.pos;
        const feet = flatNum(val(tele.p, 'sonraIsinlanFt'), me);
        // KATALOG-GUC (218 verisi) `varisSec`: varış altıgenini sahibi seçer.
        const at = feet > 0 ? (tele.p.varisSec === true ? kacisSec(cur, me, feet, nameOf(tele), rng) : escapeHex(cur, me, feet)) : null;
        if (at) push(withArrival(cur, [], [teleportEvent(me, at, nameOf(tele))], rng));
        const s = tele.p.suret as { save: Record<string, unknown>; zar: string; hasarTuru: string; durum?: string; sure?: number } | undefined;
        if (s && from) push([{ type: 'effect_added', targetId: me.id, effect: { id: `p113suret:${me.id}:${cur.round}:${out.length}`, name: nameOf(tele), sourceId: me.id, icon: '◐',
          p113: { suret: { at: from, ability: (s.save.yetenek as Ability) ?? 'wis', dc: dcOf(s.save, me), dice: formul(s.zar, me), type: s.hasarTuru, ...(s.durum ? { condition: s.durum } : {}), rounds: s.sure ?? 1, name: nameOf(tele) } } } as ActiveEffect }]);
      }
      yankila(me, d.sourceId, fx.amount);
    }
  }
  // 2) Korku yükü: menzildeki koşullu düşman düştü ya da kurtulmada doğal 1 attı.
  for (const owner of Object.values(cur.combatants)) {
    if (!alive(owner) || owner.hp <= 0) continue;
    for (const r of refs(owner, (p) => p.tur === 'kaynakYenile' && p.tetik === 'dusmanOlayi')) {
      const olaylar = (val<string[]>(r.p, 'olaylar') ?? ['olum', 'kritikKurtulma']);
      const feet = flatNum(val(r.p, 'menzilFt'), owner);
      const cond = r.p.hedefDurum as string | undefined;
      const near = (c: Combatant) => !!cur.map && !!owner.pos && !!c.pos ? hexToFt(gap64(cur, owner, c), cur) <= feet : true;
      let gain = 0;
      if (olaylar.includes('olum')) for (const c of Object.values(before.combatants)) {
        const now = cur.combatants[c.id];
        if (c.side === owner.side || c.civilian || c.hp <= 0 || !now || now.hp > 0) continue;
        if ((!cond || c.conditions.includes(cond)) && near(c)) gain++;
      }
      if (olaylar.includes('kritikKurtulma')) for (const e of events0) {
        if (e.type !== 'save_resolved' || e.natural !== 1) continue;
        const t = before.combatants[e.targetId] ?? cur.combatants[e.targetId];
        if (!t || t.side === owner.side || t.civilian) continue;
        if ((!cond || t.conditions.includes(cond)) && near(cur.combatants[e.targetId] ?? t)) gain++;
      }
      if (!gain) continue;
      const ref = r.p.yenile as { id: string; maliyet?: number };
      const id = resKey(owner, ref.id);
      const cap = r.p.enCok !== undefined ? flatNum(r.p.enCok, owner) : owner.paket?.kaynakBas?.[id] ?? (owner.resources[id] ?? 0);
      const nowRes = cur.combatants[owner.id]?.resources[id] ?? 0;
      const to = Math.min(cap, nowRes + gain * (ref.maliyet ?? 1));
      if (to > nowRes) push([{ type: 'feature_used', actorId: owner.id, feature: id, remaining: to }]);
    }
  }
  // 3) Zihin Perdesi: hasar veren saldırı/büyüden sonra açılır, turun sonunda biter.
  const actorId = (cmd as { actorId?: string }).actorId;
  const actor = actorId ? cur.combatants[actorId] : undefined;
  const perde = actor?.effects?.find((e) => e.p113?.perde);
  if (actor && perde) {
    const dealt = events0.some((e) => (e.type === 'attack_resolved' || e.type === 'save_resolved') && e.actorId === actor.id && e.targetId !== actor.id && e.appliedDamage > 0);
    if (cmd.type === 'end_turn' && (perde.p113!.perde!.acilir || dealt)) push([{ type: 'effect_ended', targetId: actor.id, effectId: perde.id, name: perde.name, reason: 'expired' }]);
    else if (dealt && !perde.p113!.perde!.acilir) push([{ type: 'effect_added', targetId: actor.id, effect: { ...perde, p113: { ...perde.p113, perde: { acilir: true } } } }]);
  }
  // 4) Kâbus Sisi.
  push(zoneSyncEvents(cur));
  return out;
});
const P113_TURLER = new Set(['alanKurtulma', 'tasYankisi']);

// ------------------------------------------------------------------ tur başı: suret patlaması, sis

registerTurnStart((state, id, rng) => {
  if (!bossEsya113On(state)) return [];
  const me = state.combatants[id];
  const out: BattleEvent[] = [];
  let cur = state;
  for (const e of me?.effects?.filter((x) => x.p113?.suret) ?? []) {
    const s = e.p113!.suret!;
    for (const f of foesOf(cur, me as Combatant)) {
      if (!f.pos || !adjacentFt(uzak166(state, f, s.at), state)) continue;
      const t = cur.combatants[f.id] as Combatant;
      const mode = saveMode('normal', t, s.ability, me, { damage: s.type, genis: true });
      const sv = resolveSave({ extra: saveDice(t, s.ability), modifier: t.saves[s.ability], dc: s.dc, mode }, rollTag(rng, { by: t.id }));
      const roll = sv.success ? { rolls: [] as number[], total: 0 } : rollDice(s.dice, rollTag(rng, { kind: 'damage', by: id }));
      const adj = roll.total > 0 ? adjustDamage(roll.total, s.type, profileOf(t)) : { amount: 0, note: null };
      const fx = damageEffects(tepkisiBitti(cur, t, sv.extra), adj.amount, s.type, false, rng);
      const evs: BattleEvent[] = [{ type: 'save_resolved', actorId: id, targetId: t.id, label: s.name, ability: s.ability, dc: s.dc, mode, reasons: [], d20: sv.d20?.rolls ?? [],
        natural: sv.d20?.kept ?? null, total: sv.total, success: sv.success, damageRolls: roll.rolls, rawDamage: roll.total, appliedDamage: adj.amount, damageType: s.type,
        damageNote: adj.note, targetHpAfter: fx.hpAfter, effects: fx.effects, conditionsAdded: [], ...(sv.extra ? { bonusDice: sv.extra } : {}) }];
      if (!sv.success && s.condition && fx.hpAfter > 0) evs.push({ type: 'effect_added', targetId: t.id, effect: { id: `${e.id}:${t.id}`, name: s.name, sourceId: id, grants: [s.condition], until: state.round + (s.rounds ?? 1) - 1 } as ActiveEffect });
      out.push(...evs);
      cur = applyEvents(cur, evs);
    }
    out.push({ type: 'effect_ended', targetId: id, effectId: e.id, name: e.name, reason: 'expired' });
    cur = applyEvents(cur, [out[out.length - 1] as BattleEvent]);
  }
  out.push(...zoneSyncEvents(cur));
  return out;
});

export { BOSS_ESYA113_VERSION };
