/**
 * Görev METIN-DUZELT PR H (kural sürümü 211): eşya güçlerinin süren etkideki alanları (`e211`; yalnız 211+ eşya verisinden gelir, bu
 * yüzden 210 ve altı savaşta hiçbiri yoktur) ve eşyadan gelen gerçek zemin. Yaprak modül, saf.
 */
import type { ZoneSpec } from '../data';
import type { Combatant, SpellZone } from './types';

export interface Etki211 {
  /** Büyülerinin kurtarma DC'si, hedef bu durumlardan birindeyken bu kadar artar (Filakteri Sarkacı). */
  hedefDc?: { durumlar: string[]; ek: number };
  /** Bu türde hasar veren büyülerinin DC'si bu kadar artar (Kar Cadısı Şapkası). */
  turDc?: { tur: string; ek: number };
  /** Yaptığı büyülerin kurtarma DC'sine ve saldırı zarına (Büyü Bozan Zehir: eksi). */
  buyuDc?: number;
  buyuSaldiri?: number;
  /** Taşıyan ateş hasarı alınca çevresinde patlar, işaret biter (Yanıcı Reçine Yağı). */
  atesPatlar?: { zar: string; dc: number; yaricapFt: number };
  /** Bu kadar yakınındaki düşmana senin ve dostlarının bu türden silah isabetleri: hedef başına turda bir ek zar, direnç yok sayılır. */
  zayifNokta?: { yaricapFt: number; zar: string; tur: string };
}

/** Bu hedefe karşı büyü DC'sinin eki (en büyüğü). */
export const hedefDcEk = (a: Pick<Combatant, 'effects'> | undefined, t: Pick<Combatant, 'conditions'>): number =>
  Math.max(0, ...(a?.effects ?? []).map((e) => (e.e211?.hedefDc?.durumlar.some((d) => t.conditions.includes(d)) ? e.e211.hedefDc.ek : 0)));
/** Yaptığı bütün büyülere işleyen ek (DC ya da saldırı zarı). */
export const buyuEk = (a: Pick<Combatant, 'effects'> | undefined, k: 'buyuDc' | 'buyuSaldiri'): number => (a?.effects ?? []).reduce((n, e) => n + (e.e211?.[k] ?? 0), 0);
/** Süren büyünün yineleyen kurtarması: hedef şu anki ve büyünün verdiği durumlarla. */
export const durumluDcEk = (a: Pick<Combatant, 'effects'> | undefined, t: Pick<Combatant, 'conditions'>, eklenen: readonly string[]): number =>
  hedefDcEk(a, { conditions: [...t.conditions, ...eklenen] });
/** Bu türlerde hasar veren büyünün DC'sinin eki. */
export const turDcEk = (a: Pick<Combatant, 'effects'>, turler: ReadonlyArray<string | undefined>): number =>
  Math.max(0, ...(a.effects ?? []).map((e) => (e.e211?.turDc && turler.includes(e.e211.turDc.tur) ? e.e211.turDc.ek : 0)));

/** Zayıf Nokta Aurası'nın hedefte bu tur kullanıldığının anahtarı. */
export const ZAYIF = 'zayif-nokta';
/** Saldıranın tarafında, hedefe bu kadar yakın bir taşıyıcı var mı (`uzakFt`: iki yaratık arası; ft). */
export function zayifNoktaOf(state: { combatants: Record<string, Combatant> }, attacker: Combatant, target: Combatant, tur: string | undefined, uzakFt: (a: Combatant, b: Combatant) => number): (NonNullable<Etki211['zayifNokta']> & { ad: string }) | null {
  if (attacker.side === target.side) return null;
  for (const g of Object.values(state.combatants)) {
    if (g.side !== attacker.side || g.hp <= 0 || !g.effects) continue;
    for (const e of g.effects) { const z = e.e211?.zayifNokta; if (z && z.tur === tur && uzakFt(g, target) <= z.yaricapFt) return { ...z, ad: e.name }; }
  }
  return null;
}

/**
 * Eşyanın açtığı zemin gerçek buz ya da ağdır (`yuzeyOlustur.zemin`): kuralı eşyanın kartından (DC, süre, kim, ne zaman), tepkimeleri
 * oyunun buz yüzeyi ve Web ağı gibi (buz ateşle erir, ağ yanar). Ağda tutulan, ağ kalktıkça ya da eylemle Athletics'le kurtulur.
 */
export function gercekZemin(kind: 'ice' | 'web', zone: SpellZone, spec: ZoneSpec, n: number): SpellZone {
  if (kind === 'ice') return { ...zone, id: `surface:ice:${n}`, spellId: 'surface:ice', surface: 'ice', spec: { ...spec, once: true, icon: '❄' } };
  const { ground: _g, ...rest } = spec;
  return { ...zone, spellId: 'web', esya: true, spec: { ...rest, obscured: 'light', once: true, hold: 'spell', escape: 'str', icon: '🕸' } };
}
