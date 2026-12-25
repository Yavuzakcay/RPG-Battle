/**
 * Görev KALE-GECE-KAPISI (kural sürümü 128; DECISIONS.md KALE-GECE-KAPISI): kale gece kapısı. Haritadan bağımsız: varyantın
 * `kapiGecidi` kuralı (ya da `map.kapiKurali` ezmesi) ve haritanın kapı nesneleri (`gate_chain`, `gate_bridge`,
 * `gate_portcullis`, `gate_door`; türler ve bütün sayılar `data/kale-kapi.json`) yeter.
 *
 * Kademeler sırayla açılır:
 *   1 köprü kalkık, iki zincir → zincirlerden biri kırılınca köprü eğilir, ikisi kırılınca düşer (köprü altıgenleri `p`);
 *   2 köprü inik, kepenk inik → `gate_lift` (eylem, Athletics toplamı: kalkmaz / sesli / sessiz; tur başına bir deneme);
 *   3 kepenk yukarıda, kapı kilitli → `gate_pick` (eylem, Thieves' Tools; 3 başarısızlıkta kilit bozulur) ya da kapıyı kırmak
 *     (silah/büyü hasarı; her zaman gürültü);
 *   4 açık.
 * Game Master `gate_gm_open` ile sıradaki kademeyi (ya da `to`ya dek) sessizce açar.
 * Köprü düşerken köprü altındaki en çok 3 yaratık (`bridge_catch` ile hazırlanmış, zinciri kıran hariç) tutar: her biri
 * d20 + Athletics atar, kendi (DC − toplam) d6 ezilme hasarını atar ve tutan sayısına böler (yukarı yuvarlanır). Tutan
 * varsa sessiz, yoksa gürültü.
 * Gürültü (`gate_noise`): partinin gizlenmesi biter, uyuyan/habersiz gruplar alarm verir (`alarm.ts`), kapı açılana dek her
 * tur başında surdan ok ve kızgın yağ (`gateRoundEvents`).
 * Saf; zarlar rng'den, sonuçlar olaylarda (replay).
 */
import data from '../../data/kale-kapi.json';
import { adjacentFt, type HexScaleSrc } from '../rules/hexScale';
import { adjustDamage } from '../rules/damage';
import { rollD20, rollDice, rollTag, type Rng } from '../rules/dice';
import { hexKey, type Offset } from '../rules/hex';
import { resolveAttack } from '../rules/attack';
import { damageEffects } from './damage-effects';
import { effectiveAc } from './divine';
import { checkEffect, ruleHex, ruleOf, saveEffect } from './maprules';
import { ruleEnabled } from './ruleControl';
import { checkBase, ruleVersion } from './ruleVersion';
import { finishCheck, omuzTepkisi } from './effectDice';
import { beceriSrdOn } from './beceriSrdSurum';
import { helpBase, helpFor, helpUsed, proficientIn } from './helpCheck';
import { applyEvents } from './reduce';
import { fail, finish, type CommandResult } from './common';
import { registerCommandEnd } from './turnHooks';
import { registerGateGuard } from './moduleHooks';
import { kaleKapiOn } from './kaleKapiSurum';
import type { Ability } from '../rules/abilities';
import type { Skill } from '../rules/skills';
import type { BattleEvent, BattleState, Combatant, KapiDurum, KapiKademe, KapiKurali, MapObject } from './types';
import { cmpCode } from '../rules/order';
import { nesneUzak166 } from './mesafe166';
import { ayak169 } from './govde169';

type KaleKapiData = {
  kopruZemini: string;
  tutma: { beceri: Skill; dc: number; enCok: number; zarTabani: number; zar: number; hasarTuru: string; bolusme: string };
  kepenk: { beceri: Skill; araliklar: Array<{ enCok: number; sonuc: 'kalkmaz' | 'sesli' | 'sessiz' }> };
  kilit: { dc: number; enCokBasarisiz: number };
  savunma: {
    ok: { savunucu: number; saldiri: number; hasar: string; tur: string };
    yag: { yetenek: Ability; dc: number; hasar: string; tur: string; yari: boolean };
  };
};
export const KALE_KAPI = data as unknown as KaleKapiData;
const RULE = 'kapiGecidi';

// ---------------------------------------------------------------------------------------------
// Kural ve durum

/** Kapının kuralı: 128+ ve Game Master anahtarı açıkken; fikstür/test ezmesi `map.kapiKurali` önce. */
export function gateRule(state: BattleState): KapiKurali | undefined {
  if (!state.map || !kaleKapiOn(state)) return undefined;
  const own = state.map.kapiKurali;
  if (own) return ruleEnabled(state.map, RULE, ruleVersion(state)) ? own : undefined;
  return ruleOf(state, RULE) as KapiKurali | undefined;
}

const objectsOf = (state: BattleState, kind: MapObject['kind']) => (state.map?.objects ?? []).filter((o) => o.kind === kind);

/** Kapının şu anki durumu (olay yoksa kuraldan ve nesnelerden başlangıç). */
export function gateState(state: BattleState, rule: KapiKurali | undefined = gateRule(state)): KapiDurum {
  const cur = state.map?.kapiGecidi;
  if (cur) return cur;
  const stage: KapiKademe = rule?.baslangic ?? (objectsOf(state, 'gate_bridge').length ? 1 : 2);
  return { stage, bridge: stage === 1 ? 'up' : 'down', lockFails: 0 };
}

const hexesOf = (state: BattleState, list: unknown): Offset[] => (Array.isArray(list) ? list.map((xy) => ruleHex(state, xy)) : []);
const keysOf = (hexes: Offset[]) => new Set(hexes.map(hexKey));

/** Köprü altı altıgenleri (köprüyü tutanlar burada durur). */
export const underBridgeHexes = (state: BattleState, rule = gateRule(state)): Offset[] => hexesOf(state, rule?.kopruAlti);
/** Köprünün altıgenleri (düşünce `kopruZemini` olur). */
export const bridgeHexes = (state: BattleState, rule = gateRule(state)): Offset[] => hexesOf(state, rule?.kopru);
/** Kapı önü (kızgın yağın alanı). */
export const gateFrontHexes = (state: BattleState, rule = gateRule(state)): Offset[] => hexesOf(state, rule?.kapiOnu);

const standing = (c: Combatant | undefined): c is Combatant => !!c && !!c.pos && c.life !== 'dead' && c.hp > 0 && !c.summon?.gone && !c.offFloor;
const adjacentTo = (c: Combatant, o: MapObject | undefined, s: HexScaleSrc) => !!o && !!c.pos && adjacentFt(nesneUzak166(s, c, o), s);

/**
 * Kapı nesnesine hasar işlemez mi (nesnenin kendi türü dışında): zincir yalnız köprü kalkıkken, kapı yalnız kepenk
 * kalkmışken, kepenk ve asma köprü hiç (`saldirilmaz`). Saldırı denetimi (`gateAttackProblem`) ve alan hasarı aynı yoldan.
 */
export function gateObjectShielded(state: BattleState, obj: MapObject): string | null {
  if (obj.kind !== 'gate_chain' && obj.kind !== 'gate_door' && obj.kind !== 'gate_bridge' && obj.kind !== 'gate_portcullis') return null;
  if (obj.kind === 'gate_bridge' || obj.kind === 'gate_portcullis') return 'saldirilmaz';
  const st = gateState(state);
  if (obj.kind === 'gate_chain' && st.stage !== 1) return 'kopru-indi';
  if (obj.kind === 'gate_door' && st.stage !== 3) return st.stage < 3 ? 'kepenk-inik' : 'acik';
  return null;
}

/** Kapı nesnesine saldırılamıyorsa gerekçe (`executeAttackObject`). */
export function gateAttackProblem(state: BattleState, obj: MapObject): string | null {
  const why = gateObjectShielded(state, obj);
  if (!why) return null;
  return {
    saldirilmaz: 'Bu kapı parçasına saldırılmaz.',
    'kopru-indi': 'Köprü indi: zincir artık bir şey tutmuyor.',
    'kepenk-inik': 'Kepenk inik: kapıya ulaşılamaz.',
    acik: 'Kapı zaten açık.',
  }[why] ?? why;
}

// Görev KALE-DONGU-DUZELT: `objects.ts` korumayı kayıttan okur (ters bağımlılık; döngüsel içe aktarma yok).
registerGateGuard({ shielded: gateObjectShielded, attackProblem: gateAttackProblem });

// ---------------------------------------------------------------------------------------------
// Olay yapıcılar

const STAGE_LABEL: Record<KapiKademe, string> = {
  1: 'Köprü kalkık',
  2: 'Köprü indi, kepenk inik',
  3: 'Kepenk kalktı, kapı kapalı',
  4: 'Kapı açık',
};

function noiseEvents(state: BattleState, reason: 'kopru' | 'kepenk' | 'kirma', label: string): BattleEvent[] {
  if (gateState(state).noiseRound !== undefined) return [];
  const out: BattleEvent[] = [{ type: 'gate_noise', reason, round: state.round, label }];
  // Gürültü: partinin gizlenmesi biter (normal savaş).
  for (const c of Object.values(state.combatants)) if (c.side === 'party' && c.hidden) out.push({ type: 'revealed', actorId: c.id, reason: 'kapı gürültüsü' });
  return out;
}

/** Tek altıgenlik hasar olayı (ezilme, ok, yağ): direnç/bağışıklık ve 0 HP etkileri. */
function hurtFields(c: Combatant, raw: number, type: string, rolls: number[], rng: Rng) {
  const adj = adjustDamage(raw, type, c);
  const fx = damageEffects(c, adj.amount, type, false, rng);
  return { damage: { rolls, raw, applied: adj.amount, type, note: adj.note }, hpAfter: fx.hpAfter, effects: fx.effects };
}

/** Köprüyü tutma hasarının zar sayısı: toplam ≥ DC → 0; altında (DC − max(zarTabani, toplam)); üst sınır yok. */
export function catchDice(total: number): number {
  const t = KALE_KAPI.tutma;
  if (total >= t.dc) return 0;
  return t.dc - Math.max(t.zarTabani, total);
}

/** Köprüyü tutabilecek ve hazırlanmış yaratıklar (sırayla, en çok `enCok`; zinciri kıran hariç). */
export function bridgeCatchers(state: BattleState, breakerId?: string): Combatant[] {
  const rule = gateRule(state);
  const under = keysOf(underBridgeHexes(state, rule));
  return (gateState(state, rule).catchers ?? [])
    .map((id) => state.combatants[id])
    .filter((c): c is Combatant => standing(c) && c.id !== breakerId && under.has(hexKey(c.pos as Offset)) && !c.conditions.includes('Incapacitated') && !c.conditions.includes('Unconscious'))
    .slice(0, KALE_KAPI.tutma.enCok);
}

/** Köprü düşer: tutanların Athletics'i ve ezilme hasarı, köprü altıgenleri, kademe 2; tutan yoksa gürültü. */
function bridgeFallEvents(state: BattleState, breakerId: string | undefined, rng: Rng, reason: 'kopru' | 'gm'): BattleEvent[] {
  const rule = gateRule(state);
  const out: BattleEvent[] = [];
  const t = KALE_KAPI.tutma;
  const catchers = reason === 'gm' ? [] : bridgeCatchers(state, breakerId);
  for (const c of catchers) {
    const ev = checkEffect(c, RULE, 'Düşen köprüyü tutuyor', t.beceri, t.dc, rng, state);
    const n = catchDice(ev.roll?.total ?? 0);
    if (n > 0) {
      const rolled = rollDice(`${n}d${t.zar}`, rollTag(rng, { kind: 'damage', by: c.id }));
      // Bölüşme (`kendi-bolu-sayi`): kendi hasarı tutan sayısına bölünür, yukarı yuvarlanır.
      const raw = Math.ceil(rolled.total / catchers.length);
      Object.assign(ev, hurtFields(c, raw, t.hasarTuru, rolled.rolls, rng));
      ev.text = `Düşen köprüyü tuttu: ${n}d${t.zar} ÷ ${catchers.length}`;
    } else ev.text = 'Düşen köprüyü tuttu (hasarsız)';
    out.push(ev);
  }
  for (const h of bridgeHexes(state, rule)) out.push({ type: 'tile_changed', at: h, to: KALE_KAPI.kopruZemini });
  for (const b of objectsOf(state, 'gate_bridge')) out.push({ type: 'object_changed', objectId: b.id, state: 'open', label: 'Asma köprü indi' });
  out.push({ type: 'gate_stage_changed', stage: 2, bridge: 'down', reason, label: catchers.length ? `Köprü düştü, ${catchers.length} kişi tuttu` : STAGE_LABEL[2], ...(breakerId ? { byId: breakerId } : {}) });
  if (reason !== 'gm' && !catchers.length) out.push(...noiseEvents(applyEvents(state, out), 'kopru', 'Köprü gürültüyle yere çarptı'));
  return out;
}

function portcullisUpEvents(state: BattleState, reason: 'gm' | 'kepenk', byId?: string): BattleEvent[] {
  return [
    ...objectsOf(state, 'gate_portcullis').map((p): BattleEvent => ({ type: 'object_changed', objectId: p.id, state: 'open', label: 'Kepenk kalktı' })),
    { type: 'gate_stage_changed', stage: 3, reason, label: STAGE_LABEL[3], ...(byId ? { byId } : {}) },
  ];
}

function doorOpenEvents(state: BattleState, reason: 'gm' | 'kilit', byId?: string): BattleEvent[] {
  return [
    ...objectsOf(state, 'gate_door').map((d): BattleEvent => ({ type: 'object_changed', objectId: d.id, state: 'open', label: 'Kale kapısı açıldı' })),
    { type: 'gate_stage_changed', stage: 4, reason, label: STAGE_LABEL[4], ...(byId ? { byId } : {}) },
  ];
}

// ---------------------------------------------------------------------------------------------
// Komutlar

/** Game Master: sıradaki kademeyi (ya da `to`ya dek) sessizce açar. */
export function executeGateGmOpen(state: BattleState, to: KapiKademe | undefined, isGm: boolean, rng: Rng): CommandResult {
  if (!isGm) return fail('Kapıyı yalnızca Game Master açar.');
  const rule = gateRule(state);
  if (!rule) return fail('Bu haritada kale kapısı yok.');
  const from = gateState(state, rule).stage;
  const target = Math.min(4, to ?? from + 1) as KapiKademe;
  if (from >= 4 || target <= from) return fail('Kapı zaten açık.');
  const out: BattleEvent[] = [];
  let s = state;
  for (let k = from; k < target; k++) {
    const step = k === 1 ? bridgeFallEvents(s, undefined, rng, 'gm') : k === 2 ? portcullisUpEvents(s, 'gm') : doorOpenEvents(s, 'gm');
    out.push(...step);
    s = applyEvents(s, step);
  }
  return finish(state, out);
}

/** Köprüyü tutmaya hazırlan / vazgeç (eylemsiz; köprü kalkıkken, köprü altında). */
export function executeBridgeCatch(state: BattleState, actorId: string, on: boolean): CommandResult {
  const rule = gateRule(state);
  if (!rule) return fail('Bu haritada kale kapısı yok.');
  const st = gateState(state, rule);
  if (st.stage !== 1) return fail('Köprü zaten indi.');
  const c = state.combatants[actorId];
  if (!standing(c)) return fail('Savaşçı ayakta değil.');
  const list = st.catchers ?? [];
  if (!on) {
    if (!list.includes(actorId)) return fail(`${c.name} köprüyü tutmaya hazırlanmamış.`);
    return finish(state, [{ type: 'bridge_catchers', catchers: list.filter((x) => x !== actorId) }]);
  }
  if (list.includes(actorId)) return fail(`${c.name} zaten köprüyü tutmaya hazır.`);
  if (!keysOf(underBridgeHexes(state, rule)).has(hexKey(c.pos as Offset))) return fail('Köprüyü tutmak için köprünün altında durmalı.');
  if (list.filter((id) => standing(state.combatants[id])).length >= KALE_KAPI.tutma.enCok) return fail(`Köprüyü en çok ${KALE_KAPI.tutma.enCok} kişi tutar.`);
  return finish(state, [{ type: 'bridge_catchers', catchers: [...list, actorId] }]);
}

/** Kepenk kaldırma sonucu (Athletics toplamından; aralıklar veride). */
export function liftOutcome(total: number): 'kalkmaz' | 'sesli' | 'sessiz' {
  const list = KALE_KAPI.kepenk.araliklar;
  return (list.find((a) => total <= a.enCok) ?? list[list.length - 1] ?? { sonuc: 'kalkmaz' as const }).sonuc;
}

/** Kepengi kaldır (eylem; bitişik, kademe 2, tur başına bir deneme). */
export function executeGateLift(state: BattleState, actor: Combatant, rng: Rng): CommandResult {
  const rule = gateRule(state);
  if (!rule) return fail('Bu haritada kale kapısı yok.');
  const st = gateState(state, rule);
  if (st.stage !== 2) return fail(st.stage < 2 ? 'Önce köprü inmeli.' : 'Kepenk zaten kalkık.');
  const p = objectsOf(state, 'gate_portcullis')[0];
  if (!adjacentTo(actor, p, state)) return fail('Kepengi kaldırmak için bitişik olmalı.');
  if (st.liftRounds?.[actor.id] === state.round) return fail(`${actor.name} bu tur kepengi zaten denedi.`);
  const k = KALE_KAPI.kepenk;
  const dc = (k.araliklar[0]?.enCok ?? 10) + 1;
  const r = checkEffect(actor, RULE, 'Kepengi kaldırıyor', k.beceri, dc, rng, state).roll;
  const total = r?.total ?? 0;
  const outcome = liftOutcome(total);
  const out: BattleEvent[] = [{ type: 'gate_roll', kind: 'lift', actorId: actor.id, round: state.round, d20: r?.d20 ?? [], natural: r?.natural ?? 0, total, outcome }];
  if (outcome !== 'kalkmaz') {
    const up = portcullisUpEvents(applyEvents(state, out), 'kepenk', actor.id);
    out.push(...up);
    if (outcome === 'sesli') out.push(...noiseEvents(applyEvents(state, out), 'kepenk', 'Kepenk zincirleri gıcırdadı'));
  }
  return finish(state, out);
}

/** Kilidi aç (eylem; bitişik, kademe 3, Thieves' Tools; TE99 kilit açmanın aynısı: DEX + yeterlilik, Sleight of Hand avantajı, Reliable Talent). */
export function executeGatePick(state: BattleState, actor: Combatant, rng: Rng): CommandResult {
  const rule = gateRule(state);
  if (!rule) return fail('Bu haritada kale kapısı yok.');
  const st = gateState(state, rule);
  if (st.stage !== 3) return fail(st.stage < 3 ? 'Önce kepenk kalkmalı.' : 'Kapı zaten açık.');
  if (st.lockBroken) return fail('Kilit bozuldu: kapı artık yalnız kırılarak açılır.');
  const door = objectsOf(state, 'gate_door')[0];
  if (!adjacentTo(actor, door, state)) return fail('Kilidi açmak için kapıya bitişik olmalı.');
  const tool = !!actor.toolProfs?.includes('thieves-tools');
  if (!tool) return fail("Kilit açmak için Thieves' Tools gerekir.");
  const k = KALE_KAPI.kilit;
  const dc = door?.lockDc ?? k.dc;
  const bonus = actor.modifiers.dex + actor.proficiency;
  // Görev BECERI-SRD (144+, D5): kilit açmayla aynı ortak kontrol yolu (Poisoned/Frightened, Exhaustion, Guidance, ikinci şans) ve
  // kontrole yardım (Help, alet `thieves-tools`); 143 ve altı ham zar.
  const srd = beceriSrdOn(state);
  const help = helpFor(state, actor, 'thieves-tools');
  const mode = srd ? checkBase(state, actor, helpBase(help, proficientIn(actor, 'sleightOfHand') ? 'advantage' : 'normal')) : actor.skills.sleightOfHand !== undefined ? 'advantage' : 'normal';
  const d = rollD20(mode, rollTag(rng, { by: actor.id, kind: 'check', bonus }));
  const fin = srd ? finishCheck(actor, 'thieves-tools', d.kept, bonus, dc, mode, rng) : null;
  const natural = fin ? fin.natural : actor.traits?.includes('reliable-talent') && d.kept < 10 ? 10 : d.kept;
  const total = fin ? fin.total : natural + bonus;
  const success = total >= dc;
  const fails = success ? st.lockFails : st.lockFails + 1;
  const broken = !success && fails >= k.enCokBasarisiz;
  const out: BattleEvent[] = [{ type: 'gate_roll', kind: 'pick', actorId: actor.id, round: state.round, d20: d.rolls, natural, total, dc,
    outcome: success ? 'basarili' : 'basarisiz', lockFails: fails, ...(broken ? { lockBroken: true } : {}) }, ...helpUsed(actor, help), ...omuzTepkisi(fin?.extra)];
  if (success) out.push(...doorOpenEvents(applyEvents(state, out), 'kilit', actor.id));
  return finish(state, out);
}

// ---------------------------------------------------------------------------------------------
// Komut sonu: zincirler ve kapı kırma

/** Zincir kırıldı (köprü eğilir / düşer) ya da kapı kırıldı (kademe 4, gürültü). */
export function gateAfterEvents(before: BattleState, next: BattleState, rng: Rng, actorId?: string): BattleEvent[] {
  const rule = gateRule(next);
  if (!rule || next.status !== 'active') return [];
  const st = gateState(next, rule);
  const out: BattleEvent[] = [];
  if (st.stage === 1) {
    const had = objectsOf(before, 'gate_chain').length;
    const left = objectsOf(next, 'gate_chain').length;
    if (left < had) {
      if (left === 0) out.push(...bridgeFallEvents(next, actorId, rng, 'kopru'));
      else if (st.bridge === 'up') {
        for (const b of objectsOf(next, 'gate_bridge')) out.push({ type: 'object_changed', objectId: b.id, state: 'tipped', label: 'Asma köprü bir yana eğildi' });
        out.push({ type: 'gate_stage_changed', stage: 1, bridge: 'tilted', reason: 'zincir', label: 'Zincir koptu, köprü eğildi', ...(actorId ? { byId: actorId } : {}) });
      }
    }
  }
  if (st.stage === 3 && objectsOf(before, 'gate_door').length > 0 && objectsOf(next, 'gate_door').length === 0) {
    const ev: BattleEvent = { type: 'gate_stage_changed', stage: 4, reason: 'kirma', label: 'Kale kapısı kırıldı', ...(actorId ? { byId: actorId } : {}) };
    out.push(ev, ...noiseEvents(applyEvents(next, [ev]), 'kirma', 'Kapı büyük gürültüyle kırıldı'));
  }
  return out;
}

registerCommandEnd((before, next, events, cmd, rng) => {
  if (!kaleKapiOn(next) || !events.some((e) => e.type === 'object_destroyed')) return [];
  return gateAfterEvents(before, next, rng, 'actorId' in cmd ? cmd.actorId : undefined);
});

// ---------------------------------------------------------------------------------------------
// Tur başı: sur savunması (ok ve kızgın yağ)

/** Gürültüden sonra, kapı açılana dek her tur başında surdan ok ve kızgın yağ (ayakta düşman varken). */
export function gateRoundEvents(state: BattleState, rng: Rng): BattleEvent[] {
  const rule = gateRule(state);
  if (!rule) return [];
  const st = gateState(state, rule);
  if (st.noiseRound === undefined || st.stage >= 4 || state.round <= st.noiseRound) return [];
  if (!Object.values(state.combatants).some((c) => c.side === 'enemies' && !c.civilian && standing(c))) return [];
  const zone = keysOf([...bridgeHexes(state, rule), ...underBridgeHexes(state, rule), ...gateFrontHexes(state, rule)]);
  const front = keysOf(gateFrontHexes(state, rule));
  const inZone = (keys: Set<string>) => Object.values(state.combatants)
    .filter((c) => c.side === 'party' && standing(c) && ayak169(state, c).some((h) => keys.has(hexKey(h))))
    .sort((a, b) => cmpCode(a.id, b.id));
  const out: BattleEvent[] = [];
  let s = state;
  const { ok, yag } = KALE_KAPI.savunma;
  // Oklar: savunucu başına bir saldırı, bölgedeki parti üyelerine sırayla.
  const targets = inZone(zone);
  for (let i = 0; i < ok.savunucu && targets.length; i++) {
    const t = s.combatants[targets[i % targets.length]?.id ?? ''];
    if (!standing(t)) continue;
    const ac = effectiveAc(s, t);
    const r = resolveAttack({ attackBonus: ok.saldiri, targetAc: ac, mode: 'normal', damage: ok.hasar }, rollTag(rng, { kind: 'attack' }));
    const ev: BattleEvent = { type: 'map_effect', rule: RULE, targetId: t.id,
      text: r.hit ? `Surdan ok isabet etti (${r.total} / AC ${ac})` : `Surdan ok ıskaladı (${r.total} / AC ${ac})` };
    if (r.hit && r.damage) Object.assign(ev, hurtFields(t, r.damage.total, ok.tur, r.damage.rolls, rng));
    out.push(ev);
    s = applyEvents(s, [ev]);
  }
  // Kızgın yağ: kapı önündeki herkes (DEX save, başarıda yarı).
  for (const c0 of inZone(front)) {
    const c = s.combatants[c0.id];
    if (!standing(c)) continue;
    const ev = saveEffect(c, RULE, 'Surdan kızgın yağ döküldü', yag.yetenek, yag.dc, rng, { hit: { dice: yag.hasar, type: yag.tur, halfOnSave: yag.yari } });
    out.push(ev);
    s = applyEvents(s, [ev]);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Arayüz yardımcıları

/** Kademenin harita görseli (`gorseller`; yoksa varyantın görseli kalır). */
export function gateImage(state: BattleState): string | undefined {
  const rule = gateRule(state);
  if (!rule?.gorseller) return undefined;
  return rule.gorseller[String(gateState(state, rule).stage) as '1' | '2' | '3' | '4'];
}

/** Savaşçının kapı eylemleri (arayüz menüsü): yalnız kapılı haritada; `why` yapılamıyorsa gerekçe. */
export function gateActionsFor(state: BattleState, actor: Combatant): Array<{ kind: 'lift' | 'pick' | 'catch' | 'uncatch'; why: string | null }> {
  const rule = gateRule(state);
  if (!rule || !actor.pos) return [];
  const st = gateState(state, rule);
  const out: Array<{ kind: 'lift' | 'pick' | 'catch' | 'uncatch'; why: string | null }> = [];
  if (st.stage === 1) {
    const ready = (st.catchers ?? []).includes(actor.id);
    if (ready) out.push({ kind: 'uncatch', why: null });
    else if (keysOf(underBridgeHexes(state, rule)).has(hexKey(actor.pos))) out.push({ kind: 'catch', why: null });
  }
  if (st.stage === 2 && adjacentTo(actor, objectsOf(state, 'gate_portcullis')[0], state)) {
    out.push({ kind: 'lift', why: st.liftRounds?.[actor.id] === state.round ? 'tried' : null });
  }
  if (st.stage === 3 && adjacentTo(actor, objectsOf(state, 'gate_door')[0], state)) {
    out.push({ kind: 'pick', why: st.lockBroken ? 'broken' : actor.toolProfs?.includes('thieves-tools') ? null : 'tools' });
  }
  return out;
}
