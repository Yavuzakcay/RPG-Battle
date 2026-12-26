/**
 * Görev METIN-DUZELT PR F (kural sürümü 207): eşyanın "sana işlemez" güçleri. Süren etkide `e207`; yalnız 207+ eşya verisinden gelir
 * (paket `koruma`, iksirde `use.effect`), bu yüzden 206 ve altı savaşta hiçbiri yoktur. Reducer işlemeyen olayı burada süzer
 * (`olay207`), komut sonu aynı süzgeçle onu günlükten de çıkarır (`esyaOlay207.ts`). Yaprak modül, saf.
 */
import type { ActiveEffect, BattleEvent, BattleState, Combatant, DamageEffect } from './types';

export interface Etki207 {
  /** Bu yüzeyler ve büyü alanları (yüzey türü ya da büyü kimliği) seni yavaşlatmaz, kaydırmaz, tutmaz. `ice` harita buzunu da kapsar. */
  zeminYok?: string[];
  /** Burning'e bağışık. */
  yanmaz?: true;
  /** En yüksek canı düşüren ve iyileşmeyi engelleyen etkiler işlemez. */
  canTavani?: true;
  /** AC'yi düşüren aşındırma etkileri işlemez. */
  acInmez?: true;
  /** Ses dalgasının (gürültü hasarı veren gücün) itmesi yerinden oynatmaz. */
  sesItmez?: true;
  /** İsteği dışında ışınlanmaz. */
  isinlanmaz?: true;
  /** Uzun atlama yapamaz (bedel). */
  uzunAtlamaz?: true;
  /** Alan büyülerinin hasarına hedef başına eklenen. */
  alanHasar?: number;
  /** Bu etkinin sahibi bir büyü yapınca etki biter ("yapacağın ilk büyü"). */
  ilkBuyu?: true;
  /** Etki bitince ondan gelen geçici can da gider. */
  tempSonda?: true;
  /** Hedefe yapılan ilk saldırıdan (kim yaparsa yapsın) sonra biter. */
  tekSaldiri?: true;
}

export const var207 = (c: Pick<Combatant, 'effects'> | undefined, k: Exclude<keyof Etki207, 'zeminYok' | 'alanHasar'>): boolean => !!c?.effects?.some((e) => e.e207?.[k]);
/** Bu yüzey (tür ya da büyü kimliği) yaratığa işlemez. */
export const zeminYok207 = (c: Pick<Combatant, 'effects'>, ...ad: Array<string | undefined>): boolean =>
  !!c.effects?.some((e) => e.e207?.zeminYok?.some((x) => ad.includes(x)));
/** Alan büyüsünün hasarına eklenen (en büyüğü). */
export const alanHasar207 = (c: Pick<Combatant, 'effects'> | undefined): number => Math.max(0, ...(c?.effects ?? []).map((e) => e.e207?.alanHasar ?? 0));

/** Burning: söndürülebilen yanma ya da DEX kurtarmalı süren ateş (SRD Burning'in karşılığı). */
const yanma = (e: ActiveEffect): boolean => !!e.ongoing && (!!e.ongoing.extinguish || (e.ongoing.type === 'fire' && e.ongoing.save === 'dex'));
/** Etkinin işe yarar alanı kaldı mı (kimlik, süre ve görünüm dışında). */
const KABUK = new Set(['id', 'name', 'sourceId', 'icon', 'until', 'untilSourceTurn', 'untilOwnTurnStart', 'untilOwnTurnEnd', 'endAfterSourceTurn', 'endsOnHeal', 'concentration', 'k109']);
const bos = (e: ActiveEffect): boolean => Object.entries(e).every(([k, v]) => v === undefined || (k === 'k109' ? Object.keys(v as object).length === 0 : KABUK.has(k)));

/** Etkinin bu yaratığa işleyen kısmı; hiç işlemiyorsa null, bütünü işliyorsa kendisi. */
function etki207(t: Combatant, e: ActiveEffect): ActiveEffect | null {
  if (e.sourceId === t.id) return e;
  if (yanma(e) && var207(t, 'yanmaz')) return null;
  let out = e;
  if ((e.noHeal || e.k109?.sealed) && var207(t, 'canTavani')) {
    const { noHeal: _n, k109, ...rest } = out;
    const { sealed: _s, ...k } = k109 ?? {};
    out = { ...rest, ...(Object.keys(k).length ? { k109: k } : {}) } as ActiveEffect;
  }
  // Aşındırma: süren AC düşüşü. Slow (hız kesen büyü) ve tek saldırılık açıklar (Sundering Blow) aşındırma değildir.
  if ((e.ac ?? 0) < 0 && !e.slowed && !e.concentration && !e.consumeOnAttacked && var207(t, 'acInmez')) {
    const { ac: _a, ...rest } = out;
    out = rest as ActiveEffect;
  }
  return out !== e && bos(out) ? null : out;
}

/** Olayın yaratığa işleyen hâli; hiç işlemiyorsa null. */
export function olay207(state: BattleState, ev: BattleEvent): BattleEvent | null {
  if (ev.type === 'max_hp_drained') return var207(state.combatants[ev.targetId], 'canTavani') ? null : ev;
  if (ev.type !== 'effect_added') return ev;
  const t = state.combatants[ev.targetId];
  if (!t?.effects?.some((e) => e.e207)) return ev;
  const e = etki207(t, ev.effect);
  return e === ev.effect ? ev : e && { ...ev, effect: e };
}

/**
 * Reducer sonu: geçici canı süresine bağlı etki (Taş Deri İksiri) bittiyse kalan geçici can da gider; araya daha büyük bir geçici can
 * girdiyse bağ kopar. Böyle etki yokken durum aynen döner.
 */
export function gecici207(prev: BattleState, next: BattleState): BattleState {
  if (prev.combatants === next.combatants) return next;
  let out = next;
  for (const [id, c] of Object.entries(next.combatants)) {
    const p = prev.combatants[id];
    if (!p || p === c || !var207(p, 'tempSonda')) continue;
    if (!var207(c, 'tempSonda')) {
      if ((c.tempHp ?? 0) > 0) out = { ...out, combatants: { ...out.combatants, [id]: { ...c, tempHp: 0 } } };
    } else if ((c.tempHp ?? 0) > (p.tempHp ?? 0)) {
      const effects = c.effects!.map((e) => { if (!e.e207?.tempSonda) return e; const { tempSonda: _t, ...e207 } = e.e207; return { ...e, e207 }; });
      out = { ...out, combatants: { ...out.combatants, [id]: { ...c, effects } } };
    }
  }
  return out;
}

/** Hasar profili, bu türün direnci sayılmadan (bağışıklık kalır). */
export const direncsiz207 = <P extends { resistances: string[] }>(p: P, tur: string | undefined): P =>
  (tur && p.resistances.includes(tur) ? { ...p, resistances: p.resistances.filter((x) => x !== tur) } : p);

/** Hasarın konsantrasyon kurtarması daha yüksek DC ile (zar aynı). */
export const konsDc207 = (fx: DamageEffect[], ek: number): DamageEffect[] =>
  fx.map((e) => (e.kind === 'concentration' ? { ...e, dc: e.dc + ek, success: e.total >= e.dc + ek } : e));
