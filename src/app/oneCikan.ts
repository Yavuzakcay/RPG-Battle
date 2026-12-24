/**
 * Görev SAVAS-SONU (yalnız görünüm): savaş sonunda olay günlüğünden öne çıkan en çok 3 kart. Kartlar partinin (asıl tarafı parti;
 * yoldaş ve çağrılan dahil, masum değil). Gerçekleşmeyen kart çıkmaz; eşitlikte önce yapan. Sayılar sonuç tablosuyla aynı kaynaktan
 * (`battleSummary`). Eşikler ve sıra `data/savas-sonu.json`.
 */
import cfg from '../../data/savas-sonu.json';
import { homeSide } from '../battle/allegiance';
import type { BattleEvent, BattleState } from '../battle/types';
import { battleSummary, type SummaryRow } from './setup';

export type KartTuru = 'kurtaran' | 'vurus' | 'deviren' | 'iyilestiren' | 'goguslenen';
export interface OneCikan { tur: KartTuru; actorId: string; deger: number; hedefId?: string; kritik?: true }

/** Tek vuruşta verilen en büyük hasar; aynı isabete eklenen hasar (Smite gibi) vuruşa sayılır. */
function enBuyukVurus(events: readonly BattleEvent[], parti: (id: string) => boolean): OneCikan | null {
  const en: { v: OneCikan | null } = { v: null };
  let son: OneCikan | null = null;
  const bak = (v: OneCikan) => { if (parti(v.actorId) && !parti(v.hedefId as string) && v.deger > (en.v?.deger ?? 0)) en.v = v; };
  for (const e of events) {
    if (e.type === 'attack_resolved') { son = { tur: 'vurus', actorId: e.actorId, hedefId: e.targetId, deger: e.appliedDamage, ...(e.critical ? { kritik: true as const } : {}) }; bak(son); }
    else if (e.type === 'extra_damage') {
      const s = son as OneCikan | null;
      if (s && s.actorId === e.actorId && s.hedefId === e.targetId) { son = { ...s, deger: s.deger + e.applied }; bak(son); }
      else bak({ tur: 'vurus', actorId: e.actorId, hedefId: e.targetId, deger: e.applied });
    } else if (e.type === 'save_resolved') { son = null; bak({ tur: 'vurus', actorId: e.actorId, hedefId: e.targetId, deger: e.appliedDamage }); }
    else if (e.type === 'turn_ended') son = null;
  }
  return en.v;
}

/** 0 HP'deki dostu ayağa kaldıran ya da stabil eden; birden çoksa ölüme en yakın olanı (başarısız ölüm kurtarması en çok). */
function sonAndaKurtaran(events: readonly BattleEvent[], parti: (id: string) => boolean): OneCikan | null {
  const yerde = new Map<string, number>();
  const en: { v: OneCikan | null } = { v: null };
  let buyucu: string | null = null;
  const kurtar = (actorId: string | null, hedefId: string) => {
    const n = yerde.get(hedefId);
    if (n === undefined) return;
    yerde.delete(hedefId);
    if (actorId && actorId !== hedefId && parti(actorId) && parti(hedefId) && (!en.v || n > en.v.deger)) en.v = { tur: 'kurtaran', actorId, hedefId, deger: n };
  };
  for (const e of events) {
    if ('targetId' in e && typeof e.targetId === 'string' && 'effects' in e && Array.isArray(e.effects)) {
      for (const f of e.effects) {
        if (f.kind === 'dying') yerde.set(e.targetId, 0);
        else if (f.kind === 'instant_death') yerde.set(e.targetId, 3);
        else if (f.kind === 'death_save_failed') yerde.set(e.targetId, f.failures);
      }
    }
    if (e.type === 'spell_cast') buyucu = e.actorId;
    else if (e.type === 'death_save') { if (e.outcome === 'revived' || e.outcome === 'stable') yerde.delete(e.actorId); else yerde.set(e.actorId, e.failures); }
    else if (e.type === 'healed' && e.targetHpAfter > 0) kurtar(e.actorId, e.targetId);
    else if (e.type === 'stabilized' && e.success) kurtar(e.actorId, e.targetId);
    else if (e.type === 'life_restored') kurtar(buyucu, e.targetId);
  }
  return en.v;
}

export function oneCikanlar(events: readonly BattleEvent[], state: BattleState): OneCikan[] {
  const K = cfg.kartlar;
  const parti = (id: string) => { const c = state.combatants[id]; return !!c && homeSide(c) === 'party' && !c.civilian; };
  const satirlar = battleSummary([...events], state).rows.filter((r) => parti(r.id));
  const enCok = (tur: 'deviren' | 'iyilestiren' | 'goguslenen', deger: (r: SummaryRow) => number, kosul: (r: SummaryRow) => boolean): OneCikan | null => {
    let en: OneCikan | null = null;
    for (const r of satirlar) if (kosul(r) && deger(r) > (en?.deger ?? 0)) en = { tur, actorId: r.id, deger: deger(r) };
    return en;
  };
  const hepsi: Record<KartTuru, OneCikan | null> = {
    kurtaran: sonAndaKurtaran(events, parti),
    vurus: enBuyukVurus(events, parti),
    deviren: enCok('deviren', (r) => r.downed, (r) => r.downed >= K.enAz.deviren),
    iyilestiren: enCok('iyilestiren', (r) => r.healed, (r) => r.healed >= K.enAz.iyilestiren),
    goguslenen: enCok('goguslenen', (r) => r.taken, (r) => r.status === 'ayakta' && r.taken >= r.maxHp * K.enAz.goguslenen),
  };
  return (K.sira as KartTuru[]).map((t) => hepsi[t]).filter((x): x is OneCikan => !!x).slice(0, K.enCok);
}
