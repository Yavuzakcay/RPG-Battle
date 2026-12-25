/**
 * Görev KUCUK-MOTOR 3 (kural sürümü 202; DECISIONS.md KUCUK-MOTOR 3): kartında yazdığı hâlde var olan ilkelle yapılamayan alt sınıf
 * etkilerinin üçüncü motor paketi.
 * - Lanetli hedefe kritik eşiği: pasif `zarEtkisi.kritikAralik` + `kosul: lanetledim` yalnız o hedefe yapılan silah saldırısında (Kargış Bağı).
 * - Lanetliyken ölen yaratığın işareti (`cagir` `lanetli`; Kargış Gölgesi).
 * - Lanet aktarımı (`isaret.aktar` + `tetik: isaretliOlunce`): işaretli düşünce tepkiyle, hak harcamadan, kalan süresiyle (Sonsuz Lanet).
 * - `tepki` `ertele`: isabet o an işlemez; hasarı sahibin sonraki turunun sonunda vurulduğu altıgende durana gelir (Kader Saptırma).
 * - Paketin kendi aurasının verdiği hasarın olay tetiği (`olayKaynagi: aura`; Element Alanı).
 * Biçimden biçime hak harcamadan geçiş (`vahsiSekil.gecis`) `druid.ts`'te. Veri yalnız 202 katmanında (`s202`, `surumMin: 202`); 201 ve
 * altı savaşta hiçbiri yok. Saf; zar `rng` ile.
 */
import { registerCommandEnd, registerTurnEnd } from '../turnHooks';
import { damageEffects } from '../damage-effects';
import { tekParca } from '../elmasKabuk';
import { covers } from '../body';
import { fillsBand, moverBand } from '../cells';
import { occupantsAt } from '../movement';
import { damageProfile as profileOf } from '../common';
import { adjustDamage } from '../../rules/damage';
import type { ZoneSpec } from '../../data';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from '../types';
import { effectImmune } from '../srdD3';
import { kucukMotor3On } from '../altSinifVeriSurum';
import { kosulOk, lanetledim, markId, usedKey, within, type Ilkel } from './core';
import { canReact, reactionUsed } from '../reactions';
import { applyEvents } from '../reduce';
import { canSeeTarget } from '../sight';
import { askReaction } from '../../rules/reactionChoice';
import { distance } from '../../rules/hex';
import { cmpCode } from '../../rules/order';
import { registerHedefKritik } from './p136hook';

const ilkeller = (c: Combatant): Ilkel[] => (c.paket?.ozellikler ?? []).flatMap((f) => f.ilkeller);

// ------------------------------------------------------------------ lanetli hedefe 19–20 kritik (Kargış Bağı)

registerHedefKritik((state, actor, target) => (!kucukMotor3On(state) ? 20
  : Math.min(20, ...ilkeller(actor).filter((p) => p.tur === 'zarEtkisi' && typeof p.kritikAralik === 'number' && !!(p.kosul as string[] | undefined)?.includes('lanetledim')
    && kosulOk(state, actor, p, target)).map((p) => p.kritikAralik as number))));

// ------------------------------------------------------------------ lanetliyken ölen (Kargış Gölgesi)

/** Sahibinde "bu yaratık lanetliyken öldü" işareti. */
export const lanetliCeset = (id: string): string => `pk-lanetli:${id}`;

registerCommandEnd((before, next) => {
  if (!kucukMotor3On(next)) return [];
  const out: BattleEvent[] = [];
  for (const g of Object.values(next.combatants)) {
    if (!g.paket || !ilkeller(g).some((p) => p.tur === 'cagir' && p.lanetli === true)) continue;
    const once = before.combatants[g.id];
    for (const x of Object.values(next.combatants)) {
      const x0 = before.combatants[x.id];
      if (!x0 || !once || x.id === g.id || x0.life === 'dead' || x0.hp <= 0 || (x.hp > 0 && x.life !== 'dead')) continue;
      if (lanetledim(once, x0) || lanetledim(g, x)) out.push({ type: 'trait_turn', actorId: g.id, trait: lanetliCeset(x.id), key: 'oldu' });
    }
  }
  return out;
});

// ------------------------------------------------------------------ laneti aktarma (Sonsuz Lanet)

/** Lanetin geçebileceği düşmanlar: görülen, `menzilFt` içinde; ölene yakın olan önce. */
function lanetAdaylari(state: BattleState, g: Combatant, olen: Combatant, menzilFt: number, gorus: boolean): Combatant[] {
  return Object.values(state.combatants).filter((x) => x.hp > 0 && x.life !== 'dead' && x.side !== g.side && !x.civilian && !x.offFloor && x.id !== olen.id
    && within(state, g, x, menzilFt) && (!gorus || (!x.hidden && canSeeTarget(state, g, x))))
    .sort((x, y) => (x.pos && y.pos && olen.pos ? distance(olen.pos, x.pos) - distance(olen.pos, y.pos) : 0) || cmpCode(x.id, y.id));
}

registerCommandEnd((before, next, _events, _cmd, rng) => {
  if (!kucukMotor3On(next)) return [];
  const out: BattleEvent[] = [];
  let cur = next;
  for (const g0 of Object.values(next.combatants)) for (const f of g0.paket?.ozellikler ?? []) for (const [i, p] of f.ilkeller.entries()) {
    if (p.tur !== 'isaret' || p.aktar !== true || p.tetik !== 'isaretliOlunce') continue;
    const mid = markId(g0.id, p.id as string);
    for (const t0 of Object.values(before.combatants)) {
      const g = cur.combatants[g0.id] as Combatant;
      const mark = t0.effects?.find((x) => x.id === mid);
      const t = cur.combatants[t0.id];
      if (!mark || !t || t.hp > 0 || t0.hp <= 0 || g.hp <= 0 || !canReact(g)) continue;
      const adaylar = lanetAdaylari(cur, g, t, Number(p.menzilFt), p.gorus === true);
      if (!adaylar.length) continue;
      const id = usedKey(f.key, i);
      const name = (p.ad as string | undefined) ?? f.ad;
      const ans = askReaction(rng, { reactorId: g.id, trigger: 'ally', sourceId: t.id, info: { label: name },
        options: [{ id, name, choices: adaylar.map((x) => ({ id: x.id, label: x.name })) }], suggested: { option: id, choice: (adaylar[0] as Combatant).id } });
      const yeni = ans?.option === id ? adaylar.find((x) => x.id === ans.choice) : undefined;
      if (!yeni) continue;
      const evs: BattleEvent[] = [reactionUsed(g, { id, name }, 'ally', t.id),
        ...(t.effects?.some((x) => x.id === mid) ? [{ type: 'effect_ended' as const, targetId: t.id, effectId: mid, name: mark.name, reason: 'used' as const }] : []),
        { type: 'effect_added', targetId: yeni.id, effect: { ...mark } }];
      out.push(...evs);
      cur = applyEvents(cur, evs);
    }
  }
  return out;
});

// ------------------------------------------------------------------ ertelenen vuruş (Kader Saptırma)

const ERTELE = 'pk-ertele:';
/** Bu savaşçının bekleyen ertelenmiş vuruşları (kendi turunda konan, o tur bitince sayılmaz: `turAtla`). */
export const ertelenenler = (c: Combatant): ActiveEffect[] => (c.effects ?? []).filter((e) => !!e.ertelenen && e.id.startsWith(ERTELE));

/** İsabet anı: hasar kaydedilir (sahibin süren etkisi), vurulduğu altıgen haritada işaretlenir. */
export function erteleEvents(state: BattleState, me: Combatant, hit: { attacker: Combatant; damage: number; damageType: string }, name: string): BattleEvent[] {
  const band = moverBand(state, me);
  // Kendi turunda ertelenen (fırsat saldırısı) sonraki turunun sonunu bekler; önceki turdan bekleyenle karışmaz.
  const kendiTurunda = state.order[state.turnIndex] === me.id;
  const id = `${ERTELE}${me.id}${kendiTurunda ? ':o' : ''}`;
  const effect = { id, name, sourceId: me.id, icon: '⏳', until: state.round + 1, ...(kendiTurunda ? { turAtla: state.round } : {}),
    ertelenen: { damage: hit.damage, damageType: hit.damageType, ...(state.map && me.pos ? { at: me.pos } : {}), ...(band ? { band } : {}) } } as ActiveEffect;
  return [{ type: 'effect_added', targetId: me.id, effect },
    ...(state.map && me.pos ? [{ type: 'zone_created' as const, zone: { id, spellId: 'pk-ertele', name, casterId: me.id, side: me.side, dc: 0, slotLevel: 0, hexes: [me.pos], until: state.round + 1,
      spec: { icon: '⏳', color: '#8f7ae6' } as ZoneSpec } }] : [])];
}

/** Bekleyen vuruş bu savaşçının durduğu yere mi gelecek (`pos` verilirse orada dursaydı). */
export const erteleAltinda = (state: BattleState, me: Combatant, e: ActiveEffect, pos = me.pos): boolean => {
  const at = e.ertelenen?.at;
  return !at || !pos || (covers(state, { ...me, pos }, at) && fillsBand(state, { ...me, pos }, e.ertelenen?.band));
};

/** Sahibin tur sonu: hasar altıgende durana (sahip oradaysa sahibe) gelir, altıgen boşsa kaybolur. */
registerTurnEnd((state, id, rng) => {
  const me = state.combatants[id];
  const e = me && ertelenenler(me).find((x) => x.turAtla !== state.round);
  const k = e?.ertelenen;
  if (!me || !e || !k) return [];
  const at = k.at;
  const benim = erteleAltinda(state, me, e);
  const t = benim ? me : at && occupantsAt(state, at, me.id, k.band).find((c) => c.life !== 'dead');
  const bitti: BattleEvent[] = [{ type: 'effect_ended', targetId: id, effectId: e.id, name: e.name, reason: 'expired' },
    ...(state.map?.zones ?? []).filter((z) => z.id === e.id).map((z) => ({ type: 'zone_ended' as const, zoneId: z.id, name: z.name, reason: 'expired' as const }))];
  if (!t) return [...bitti, { type: 'map_note', text: `${e.name}: ertelenen vuruş boş altıgene geldi` }];
  // Kaydedilen hasar sahibin savunmasından geçmiş hâli: sahibe bir daha azaltılmaz, başkasında onun savunması işler.
  const n = benim ? k.damage : adjustDamage(k.damage, k.damageType, profileOf(t)).amount;
  const fx = damageEffects(t, n, k.damageType, false, rng, undefined, tekParca(k.damage, n, k.damageType));
  return [...bitti, { type: 'effect_tick', targetId: t.id, effectId: e.id, name: e.name, damageRolls: [], appliedDamage: n, damageType: k.damageType, targetHpAfter: fx.hpAfter, effects: fx.effects }];
});

// ------------------------------------------------------------------ auranın verdiği hasar (Element Alanı: Deniz)

/** Komutun olaylarında paketli sahibin aurasından hasar alanlar (`auraCore.ts` `fireAura`: işaret, ardından hasar). */
export function auraHasarlari(next: BattleState, events: BattleEvent[]): Array<{ ownerId: string; targetId: string; type: string }> {
  if (!kucukMotor3On(next)) return [];
  const sahipler = Object.values(next.combatants).filter((c) => c.paket && ilkeller(c).some((p) => p.olayKaynagi === 'aura'));
  if (!sahipler.length) return [];
  const out: Array<{ ownerId: string; targetId: string; type: string }> = [];
  let son: { ownerId: string; targetId: string } | null = null;
  for (const e of events) {
    if (e.type === 'trait_turn' && e.trait.startsWith('aura:')) {
      const g = sahipler.find((c) => e.trait.endsWith(`:${c.id}`));
      son = g ? { ownerId: g.id, targetId: e.actorId } : null;
    } else if (son && e.type === 'map_effect' && e.rule === 'auraCore' && e.targetId === son.targetId && (e.damage?.applied ?? 0) > 0) {
      if ((next.combatants[e.targetId]?.hp ?? 0) > 0) out.push({ ...son, type: e.damage?.type ?? '' });
      son = null;
    }
  }
  return out;
}

/** Bu duruma bağışık mı (hedefe boşuna kurtarma attırılmaz). */
export const bagisikMi = (state: BattleState, t: Combatant, durum: string, sourceId: string): boolean => effectImmune(state, t, durum, sourceId);
