/**
 * Görev EMMARE-KAMILE (kural sürümü 233): Nefs-i Emmare ve Nefs-i Kâmile'nin kancaları.
 * - Varlığın tur başı: Armağan, Duru, Hasid işareti, Fettan (Charmed) ve Hodbin'in Command'ı.
 * - Kahramanın tur başı: çıplak ruh varken Teklif (`askReaction` tetiği `offer`; yapay zekâ hep reddeder).
 * - Komut sonu: eşikler (sırayla, eşik başına bir günlük satırı), çıplak ruh, Rafet, çözülme; en sonda Semiz ve Haris iyileşmesi.
 * Açık güçlerin aura, saldırı, AC, Sanctuary ve kritik parçaları süren etkide (`nefsCore.ts` `nefsEtki`); isabet zarları `monsters.ts`,
 * Cebin `reactions.ts`, efsanevi hak `boss.ts`. Can 1'in altına inmez: `damage-effects.ts` ve reducer (`nefsSurum.ts`). Saf.
 */
import { costsFrom } from '../rules/hex';
import { hexToFt } from '../rules/hexScale';
import { isIncapacitated } from '../rules/conditions';
import { askChoice } from '../rules/choice';
import { askReaction } from '../rules/reactionChoice';
import type { Rng } from '../rules/dice';
import { homeSide } from './allegiance';
import { isTargetable } from './common';
import { canSee, damageEffect, saveEffect } from './maprules';
import { uzak166 } from './mesafe166';
import { bodyFitProblem, moveCostFn, speedHexes } from './movement';
import { nefsAcik, nefsDurum, nefsEtki, nefsGuc, nefsVeri, type NefsVeri } from './nefsCore';
import { nefsEtkiId, nefsEtkisi, nefsFettanId, nefsHasidId, nefsOn, nefsRuh, nefsTarafId, type NefsDurum } from './nefsSurum';
import { applyEvents, immuneTo } from './reduce';
import { registerCommandEnd, registerTurnStart } from './turnHooks';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';
import { buyuleriDagit } from './yaratik201';

const ayakta = (c: Combatant): boolean => c.hp > 0 && c.life !== 'dead' && !c.summon?.gone;
const uzakFt = (s: BattleState, a: Combatant, b: Combatant): number => hexToFt(uzak166(s, a, b), s);
const varliklar = (s: BattleState): Combatant[] => (nefsOn(s) ? Object.values(s.combatants).filter((c) => nefsEtkisi(c) && ayakta(c)) : []);
/** Savaşta bu varlıklardan biri var mı (komut sonunda kazanan yeniden bakılır). */
export const nefsSavasi = (s: BattleState): boolean => varliklar(s).length > 0;

/** Savaş bitti: taraf değiştiren kahramanların bağı kalkar. */
export const nefsDonusleri = (s: BattleState): BattleEvent[] => (!nefsOn(s) ? [] : Object.values(s.combatants).flatMap((c) =>
  (c.effects ?? []).filter((e) => e.id === nefsTarafId(e.sourceId)).map((e): BattleEvent => ({ type: 'effect_ended', targetId: c.id, effectId: e.id, name: e.name, reason: 'expired' }))));

/** Karşı tarafın kahramanı (asıl taraf; çağrı ve masum değil). */
const kahraman = (b: Combatant, c: Combatant): boolean => homeSide(c) !== homeSide(b) && !c.summon && !c.civilian;
/** Teklif'in sorulduğu: ayakta, haritada ve kendi tarafında. */
const ozgur = (b: Combatant, c: Combatant): boolean => kahraman(b, c) && ayakta(c) && !!c.pos && !c.offFloor && c.side !== b.side;
const rakipler = (s: BattleState, b: Combatant): Combatant[] => Object.values(s.combatants).filter((c) => c.side !== b.side && ayakta(c) && !!c.pos && !c.civilian && isTargetable(c));

const durumYaz = (s: BattleState, b: Combatant, v: NefsVeri, d: NefsDurum): BattleEvent => ({ type: 'effect_added', targetId: b.id, effect: nefsEtki(s, b, v, d) });
/** Kahramanı varlığın tarafına geçiren etki: her hasarda WIS kurtarma zarı, başarınca ya da 0 canda biter. */
const tarafEtkisi = (b: Combatant, c: Combatant, v: NefsVeri): BattleEvent => ({ type: 'effect_added', targetId: c.id, effect: {
  id: nefsTarafId(b.id), name: 'Kâmile’nin yanında', sourceId: b.id, dominate: true, damageSave: { ability: 'wis', dc: v.bagDc ?? v.dc }, dropAtZero: true, icon: '♛' } as ActiveEffect });

/** Varlık bu tur hedefi vurabileceği bir yere yürüyebilir mi (gövdesi dar yere sığmaz: kahraman orada ulaşılmaz kalır). */
function ulasir(s: BattleState, b: Combatant, c: Combatant): boolean {
  const ft = Math.max(5, ...b.attacks.map((a) => a.reachFt ?? 0));
  if (uzakFt(s, b, c) <= ft || !s.map || !b.pos) return true;
  const yerler = costsFrom(b.pos, { cols: s.map.tiles[0]?.length ?? 0, rows: s.map.tiles.length }, moveCostFn(s, b), speedHexes(b, s));
  return [...yerler.keys()].some((k) => {
    const [col, row] = k.split(',').map(Number) as [number, number], at = { ...b, pos: { col, row } };
    return uzakFt(s, at, c) <= ft && !bodyFitProblem(s, b, at.pos, [b.id]);
  });
}

// ------------------------------------------------------------------ varlığın tur başı
function varlikTuru(s0: BattleState, b0: Combatant, v: NefsVeri, rng: Rng): BattleEvent[] {
  const out: BattleEvent[] = [];
  const simdi = (): BattleState => (out.length ? applyEvents(s0, out) : s0);
  // Önceki turun işareti ve büyülemesi varlığın bu turunda biter.
  for (const c of Object.values(s0.combatants)) for (const e of c.effects ?? [])
    if (e.id === nefsHasidId(b0.id) || e.id === nefsFettanId(b0.id)) out.push({ type: 'effect_ended', targetId: c.id, effectId: e.id, name: e.name, reason: 'expired' });
  if (nefsRuh(b0) || !b0.pos) return out;
  const armagan = nefsGuc(s0, b0, 'armagan');
  const can = Math.min(b0.maxHp - b0.hp, armagan?.can ?? 0);
  if (armagan && can > 0) out.push({ type: 'healed', actorId: b0.id, targetId: b0.id, label: armagan.tr, amount: can, targetHpAfter: b0.hp + can });
  if (isIncapacitated(b0.conditions)) return out;
  const duru = nefsGuc(s0, b0, 'duru');
  if (duru) for (const t of rakipler(s0, b0)) if (uzakFt(s0, b0, t) <= (duru.ft ?? 0)) out.push(...buyuleriDagit(simdi(), t.id));
  const hasid = nefsGuc(s0, b0, 'hasid');
  if (hasid) {
    const t = rakipler(simdi(), b0).reduce<Combatant | undefined>((x, c) => (!x || c.hp > x.hp ? c : x), undefined);
    if (t) out.push({ type: 'effect_added', targetId: t.id, effect: { id: nefsHasidId(b0.id), name: hasid.tr, sourceId: b0.id, until: s0.round + 1, icon: '🎯' } });
  }
  // Fettan ve Command: menzildeki ve görülen düşmanlardan biri; seçim istemi, öneri en yakını (Command'da henüz etkilenmemiş en canlısı).
  const sec = (g: { tr: string; ft?: number }, uygun: (c: Combatant) => boolean, sira: (x: Combatant, y: Combatant) => number): Combatant | undefined => {
    const s = simdi(), b = s.combatants[b0.id] as Combatant;
    const aday = rakipler(s, b).filter((c) => uzakFt(s, b, c) <= (g.ft ?? 0) && canSee(s, b, c) && uygun(c)).sort(sira);
    if (!aday.length) return undefined;
    const id = askChoice(rng, { actorId: b.id, label: g.tr, options: aday.map((c) => ({ id: c.id, label: c.name })), suggested: aday[0]!.id });
    return aday.find((c) => c.id === id);
  };
  let buyulenen: string | undefined;
  const fettan = nefsGuc(s0, b0, 'fettan');
  const f = fettan && sec(fettan, (c) => !immuneTo(c, 'Charmed', s0, b0.id), (x, y) => uzakFt(s0, b0, x) - uzakFt(s0, b0, y));
  if (fettan && f) {
    buyulenen = f.id;
    // Charmed'a karşı avantaj işlesin diye zar durumla istenir; durumu süren etki verir.
    const sv = saveEffect(f, 'yakinda', fettan.tr, 'wis', v.dc, rng, { onFailCondition: 'Charmed' });
    if (sv.type === 'map_effect') {
      const { addCondition: _durum, ...zar } = sv;
      out.push(zar);
      if (zar.roll && !zar.roll.success) out.push({ type: 'effect_added', targetId: f.id, effect: { id: nefsFettanId(b0.id), name: fettan.tr, sourceId: b0.id, charm: true, grants: ['Charmed'], until: s0.round + 1, icon: '💗' } });
    }
  }
  const hodbin = nefsGuc(s0, b0, 'hodbin');
  // Ulaşamadığına "yaklaş", ötekine "yere kapan" der; büyülediğine yalnız o ulaşılmaz yerdeyse ve başka hedef yoksa (yoksa savaş donar).
  const emir = (uygun: (c: Combatant) => boolean) => hodbin && sec({ ...hodbin, tr: 'Command' }, (c) => uygun(c) && !c.effects?.some((e) => e.command), (x, y) => y.hp - x.hp);
  const k = emir((c) => c.id !== buyulenen) ?? emir((c) => !ulasir(s0, b0, c));
  if (hodbin && k) {
    const sv = saveEffect(k, 'yakinda', 'Command', 'wis', v.dc, rng);
    out.push(sv);
    if (sv.type === 'map_effect' && sv.roll && !sv.roll.success) out.push({ type: 'effect_added', targetId: k.id, effect: { id: `command:${b0.id}:${s0.round}:${k.id}`, name: 'Command', sourceId: b0.id, command: ulasir(s0, b0, k) ? 'grovel' : 'approach', until: s0.round + 1 } });
  }
  return out;
}

// ------------------------------------------------------------------ Teklif
/** Kabulde geri gelen yuva: harcanmış en yüksek seviye; yoksa Pact yuvası. */
function yuvaOlayi(c: Combatant): BattleEvent[] {
  const tam = c.yuvaTam ?? [];
  for (let i = tam.length - 1; i >= 0; i--) if ((c.spellSlots[i] ?? 0) < (tam[i] ?? 0)) return [{ type: 'slot_created', actorId: c.id, level: i + 1 }];
  return c.pactSlots && c.pactSlots.left < c.pactSlots.max ? [{ type: 'slot_created', actorId: c.id, level: c.pactSlots.level, pact: true }] : [];
}

/** Kabulle açılacak güç (istemin düğmesinde yazar). */
export function teklifGucu(s: BattleState, b: Combatant): { tr: string; en: string } | undefined {
  const v = nefsVeri(s, b);
  if (!v) return undefined;
  const d = nefsDurum(b);
  const once: NefsDurum = { gecen: d.gecen, kabul: d.kabul }, sonra: NefsDurum = { gecen: d.gecen, kabul: d.kabul + 1 };
  const i = v.gucler.findIndex((_, n) => nefsAcik(v, sonra, n) && (v.tip === 'kamile' && d.kabul === 0 ? true : !nefsAcik(v, once, n)));
  return v.gucler[i];
}

function teklif(s0: BattleState, b: Combatant, c: Combatant, v: NefsVeri, rng: Rng): BattleEvent[] {
  const guc = teklifGucu(s0, b);
  const cevap = askReaction(rng, { reactorId: c.id, trigger: 'offer', sourceId: b.id, info: { label: v.tip, ...(guc ? { item: guc.tr } : {}), left: v.donus },
    options: [{ id: 'kabul', name: 'Kabul' }], suggested: null });
  const d = nefsDurum(b);
  if (!cevap) {
    const out: BattleEvent[] = [{ type: 'map_note', text: `${c.name}: Teklif’i reddetti.` }, durumYaz(s0, b, v, { ...d, ret: [...(d.ret ?? []), c.id] })];
    if (v.ret) out.push(damageEffect(c, 'yakinda', 'Teklif', v.ret, rng));
    return out;
  }
  const out: BattleEvent[] = [{ type: 'map_note', text: `${c.name}: Teklif’i kabul etti.` }];
  if (c.hp < c.maxHp) out.push({ type: 'healed', actorId: b.id, targetId: c.id, label: 'Teklif', amount: c.maxHp - c.hp, targetHpAfter: c.maxHp, engelsiz: true });
  out.push(...(v.tip === 'emmare' ? yuvaOlayi(c) : [tarafEtkisi(b, c, v)]));
  // Ruh hâli biter (Incapacitated kalkar), yeni durum yazılır, varlık `donus` canla döner.
  const { ruh: _r, ret: _t, ...kalan } = d;
  out.push({ type: 'effect_ended', targetId: b.id, effectId: nefsEtkiId(b.id), name: 'Teklif', reason: 'used' }, durumYaz(s0, b, v, { ...kalan, kabul: d.kabul + 1 }),
    { type: 'healed', actorId: b.id, targetId: b.id, label: 'Teklif', amount: v.donus - b.hp, targetHpAfter: v.donus, engelsiz: true });
  return out;
}

registerTurnStart((state, id, rng) => {
  const c = state.combatants[id];
  if (!nefsOn(state) || !c || !ayakta(c)) return [];
  const v = nefsEtkisi(c) ? nefsVeri(state, c) : undefined;
  if (v) return varlikTuru(state, c, v, rng);
  const out: BattleEvent[] = [];
  for (const { id: bid } of varliklar(state)) {
    const s = out.length ? applyEvents(state, out) : state;
    const b = s.combatants[bid] as Combatant, h = s.combatants[id] as Combatant, bv = nefsVeri(s, b);
    if (!bv || !nefsRuh(b) || !ozgur(b, h) || nefsDurum(b).ret?.includes(id)) continue;
    out.push(...teklif(s, b, h, bv, rng));
  }
  return out;
});

// ------------------------------------------------------------------ komut sonu: eşikler, ruh, Rafet, çözülme
registerCommandEnd((before, next, events) => {
  if (!nefsOn(next) || next.status !== 'active') return [];
  const out: BattleEvent[] = [];
  const simdi = (): BattleState => (out.length ? applyEvents(next, out) : next);
  for (const { id } of varliklar(next)) {
    let b = simdi().combatants[id] as Combatant;
    const v = nefsVeri(next, b);
    if (!v) continue;
    const d0 = nefsDurum(b);
    if (!d0.ruh) {
      // Geçilen eşikler sırayla işler; iyileşme geri almaz (`gecen` yalnız artar).
      const gecen = Math.max(d0.gecen, Math.min(v.gucler.length - 1, Math.floor((b.maxHp - b.hp) / v.adim)));
      const faz = events.some((e) => e.type === 'phase_changed' && e.targetId === id);
      for (let n = d0.gecen + 1; n <= gecen; n++) {
        const g = v.gucler[v.tip === 'emmare' ? n - 1 : n]!;
        const ikinci = faz && b.hp <= b.maxHp / 2 && n === Math.ceil(b.maxHp / 2 / v.adim);
        out.push({ type: 'map_note', text: v.tip === 'emmare' ? (ikinci ? `${b.name}: ${g.tr} kapandı, ikinci biçimine geçti.` : `${b.name}: ${g.tr} kapandı.`)
          : ikinci ? `${b.name}: ${g.tr} açıldı, ikinci biçimine geçti.` : `${b.name}: ${g.tr} açıldı.` });
      }
      const ruh = b.hp <= 1;
      if (ruh) out.push({ type: 'map_note', text: `${b.name}: Çıplak ruh kaldı, Teklif başladı.` });
      if (ruh || gecen !== d0.gecen) out.push(durumYaz(next, b, v, { ...d0, gecen, ...(ruh ? { ruh: true as const } : {}) }));
    }
    // Rafet: bu komutta 0 cana düşen (ölen dahil) özgür kahraman yarı canla kalkar ve varlığın tarafına geçer.
    b = simdi().combatants[id] as Combatant;
    const rafet = nefsGuc(simdi(), b, 'rafet');
    if (rafet) for (const c of Object.values(next.combatants)) {
      const o = before.combatants[c.id];
      if (!o || !ozgur(b, o) || c.hp > 0 || !c.pos || uzakFt(next, b, c) > (rafet.ft ?? 0)) continue;
      out.push({ type: 'life_restored', targetId: c.id, hpAfter: Math.max(1, Math.floor(c.maxHp * (rafet.pay ?? 0.5))), life: 'alive', label: rafet.tr }, tarafEtkisi(b, c, v));
    }
    // Ayaktaki bütün özgür kahramanlar arka arkaya reddettiyse varlık çözülür.
    const d = nefsDurum(b);
    if (!d.ruh) continue;
    const soran = Object.values(simdi().combatants).filter((c) => ozgur(b, c));
    if (soran.length && soran.every((c) => d.ret?.includes(c.id))) {
      out.push({ type: 'map_note', text: `${b.name}: Bütün kahramanlar reddetti, varlık çözüldü.` }, { type: 'effect_ended', targetId: id, effectId: nefsEtkiId(id), name: 'Teklif', reason: 'used' },
        { type: 'hp_adjusted', targetId: id, hpAfter: 0, life: 'dead', bedensiz: true });
    }
  }
  return out;
});

// ------------------------------------------------------------------ komut sonu, en son: Semiz ve Haris
const CAN_OLAYI = new Set<BattleEvent['type']>(['healed', 'life_restored', 'regeneration']);
registerCommandEnd((before, next, events) => {
  if (!nefsOn(next) || next.status !== 'active') return [];
  const out: BattleEvent[] = [];
  for (const b of varliklar(next)) {
    const semiz = nefsGuc(next, b, 'semiz'), haris = nefsGuc(next, b, 'haris');
    const iyiles = (g: { tr: string }, miktar: number): void => {
      const c = (out.length ? applyEvents(next, out) : next).combatants[b.id] as Combatant;
      const n = Math.min(c.maxHp - c.hp, miktar);
      if (n > 0) out.push({ type: 'healed', actorId: c.id, targetId: c.id, label: g.tr, amount: n, targetHpAfter: c.hp + n });
    };
    if (semiz) iyiles(semiz, events.reduce((n, e) => n + (e.type === 'attack_resolved' && e.actorId === b.id && e.hit ? Math.floor(e.appliedDamage * (semiz.pay ?? 0)) : 0), 0));
    if (!haris || !b.pos || !events.some((e) => CAN_OLAYI.has(e.type))) continue;
    // Kazanılan can olay olay, gerçekten işlenen miktarla ölçülür (en çok can, iyileşme yasağı ve çarpanı reducer'da).
    let cur = before, toplam = 0;
    for (const e of events) {
      const once = cur;
      cur = applyEvents(cur, [e]);
      if (!CAN_OLAYI.has(e.type)) continue;
      const o = cur.combatants[e.type === 'regeneration' ? e.actorId : (e as { targetId: string }).targetId], v = cur.combatants[b.id];
      const kazanc = o ? o.hp - Math.max(0, once.combatants[o.id]?.hp ?? 0) : 0;
      if (o?.pos && v && o.side !== v.side && kazanc > 0 && uzakFt(cur, v, o) <= (haris.ft ?? 0)) toplam += Math.floor(kazanc * (haris.pay ?? 0));
    }
    iyiles(haris, toplam);
  }
  return out;
}, true);
