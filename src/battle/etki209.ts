/**
 * Görev METIN-DUZELT PR F (kural sürümü 209): eşyanın "sana işlemez" güçleri. Süren etkide `e209`; yalnız 209+ eşya verisinden gelir
 * (paket `koruma`, iksirde `use.effect`), bu yüzden 208 ve altı savaşta hiçbiri yoktur. Reducer işlemeyen olayı burada süzer
 * (`olay209`), komut sonu aynı süzgeçle onu günlükten de çıkarır (`esyaOlay209.ts`). Yaprak modül, saf.
 */
import type { ActiveEffect, BattleEvent, BattleState, Combatant, DamageEffect } from './types';

export interface Etki209 {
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

export const var209 = (c: Pick<Combatant, 'effects'> | undefined, k: Exclude<keyof Etki209, 'zeminYok' | 'alanHasar'>): boolean => !!c?.effects?.some((e) => e.e209?.[k]);
/** Bu yüzey (tür ya da büyü kimliği) yaratığa işlemez. */
export const zeminYok209 = (c: Pick<Combatant, 'effects'>, ...ad: Array<string | undefined>): boolean =>
  !!c.effects?.some((e) => e.e209?.zeminYok?.some((x) => ad.includes(x)));
/** Alan büyüsünün hasarına eklenen (en büyüğü). */
export const alanHasar209 = (c: Pick<Combatant, 'effects'> | undefined): number => Math.max(0, ...(c?.effects ?? []).map((e) => e.e209?.alanHasar ?? 0));

/** Burning: söndürülebilen yanma ya da DEX kurtarmalı süren ateş (SRD Burning'in karşılığı). */
const yanma = (e: ActiveEffect): boolean => !!e.ongoing && (!!e.ongoing.extinguish || (e.ongoing.type === 'fire' && e.ongoing.save === 'dex'));
/** Etkinin işe yarar alanı kaldı mı (kimlik, süre ve görünüm dışında). */
const KABUK = new Set(['id', 'name', 'sourceId', 'icon', 'until', 'untilSourceTurn', 'untilOwnTurnStart', 'untilOwnTurnEnd', 'endAfterSourceTurn', 'endsOnHeal', 'concentration', 'k109']);
const bos = (e: ActiveEffect): boolean => Object.entries(e).every(([k, v]) => v === undefined || (k === 'k109' ? Object.keys(v as object).length === 0 : KABUK.has(k)));

/** Etkinin bu yaratığa işleyen kısmı; hiç işlemiyorsa null, bütünü işliyorsa kendisi. */
function etki209(t: Combatant, e: ActiveEffect): ActiveEffect | null {
  if (e.sourceId === t.id) return e;
  if (yanma(e) && var209(t, 'yanmaz')) return null;
  let out = e;
  if ((e.noHeal || e.k109?.sealed) && var209(t, 'canTavani')) {
    const { noHeal: _n, k109, ...rest } = out;
    const { sealed: _s, ...k } = k109 ?? {};
    out = { ...rest, ...(Object.keys(k).length ? { k109: k } : {}) } as ActiveEffect;
  }
  // Aşındırma: süren AC düşüşü. Slow (hız kesen büyü) ve tek saldırılık açıklar (Sundering Blow) aşındırma değildir.
  if ((e.ac ?? 0) < 0 && !e.slowed && !e.concentration && !e.consumeOnAttacked && var209(t, 'acInmez')) {
    const { ac: _a, ...rest } = out;
    out = rest as ActiveEffect;
  }
  return out !== e && bos(out) ? null : out;
}

/** Olayın yaratığa işleyen hâli; hiç işlemiyorsa null. */
export function olay209(state: BattleState, ev: BattleEvent): BattleEvent | null {
  if (ev.type === 'max_hp_drained') return var209(state.combatants[ev.targetId], 'canTavani') ? null : ev;
  if (ev.type !== 'effect_added') return ev;
  const t = state.combatants[ev.targetId];
  if (!t?.effects?.some((e) => e.e209)) return ev;
  const e = etki209(t, ev.effect);
  return e === ev.effect ? ev : e && { ...ev, effect: e };
}

/**
 * Reducer sonu: geçici canı süresine bağlı etki (Taş Deri İksiri) bittiyse kalan geçici can da gider; araya daha büyük bir geçici can
 * girdiyse bağ kopar. Böyle etki yokken durum aynen döner.
 */
export function gecici209(prev: BattleState, next: BattleState): BattleState {
  if (prev.combatants === next.combatants) return next;
  let out = next;
  for (const [id, c] of Object.entries(next.combatants)) {
    const p = prev.combatants[id];
    if (!p || p === c || !var209(p, 'tempSonda')) continue;
    if (!var209(c, 'tempSonda')) {
      if ((c.tempHp ?? 0) > 0) out = { ...out, combatants: { ...out.combatants, [id]: { ...c, tempHp: 0 } } };
    } else if ((c.tempHp ?? 0) > (p.tempHp ?? 0)) {
      const effects = c.effects!.map((e) => { if (!e.e209?.tempSonda) return e; const { tempSonda: _t, ...e209 } = e.e209; return { ...e, e209 }; });
      out = { ...out, combatants: { ...out.combatants, [id]: { ...c, effects } } };
    }
  }
  return out;
}

/** Hasar profili, bu türün direnci sayılmadan (bağışıklık kalır). */
export const direncsiz209 = <P extends { resistances: string[] }>(p: P, tur: string | undefined): P =>
  (tur && p.resistances.includes(tur) ? { ...p, resistances: p.resistances.filter((x) => x !== tur) } : p);

/** Hasarın konsantrasyon kurtarması daha yüksek DC ile (zar aynı). */
export const konsDc209 = (fx: DamageEffect[], ek: number): DamageEffect[] =>
  fx.map((e) => (e.kind === 'concentration' ? { ...e, dc: e.dc + ek, success: e.total >= e.dc + ek } : e));
