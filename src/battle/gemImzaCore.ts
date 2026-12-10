/**
 * Görev GEM-IMZA-HAREKET (kural sürümü 130): imza verisi (`data/gem-imza.json`) ve canavar yeteneği tanımı. Yaprak modül
 * (yalnız veri ve sürüm; `monsterAbilities.ts`, `ridersA2.ts`, `damage-effects.ts` buradan okur, döngü yok). Saf.
 */
import data from '../../data/gem-imza.json';
import { ftToHex } from '../rules/hexScale';
import { gemImzaOn } from './gemImzaSurum';
import type { BattleState, Combatant } from './types';

export type GemHat = 'omega' | 'sigma' | 'delta' | 'gamma';
export interface GemImzaSpec {
  hat: GemHat;
  /** Omega: sığ (hedeflenebilir, yarı hasar) ya da derin (K73c yer altı). */
  kazi?: 'sig' | 'derin';
  kazmaFt?: number;
  tremorsenseFt?: number;
  /** Omega Kadim: kendi tur sonunda yüzeydeyse kendiliğinden yeniden kazar. */
  zorunlu?: boolean;
  /** Sigma: yarı can ve altında vurana yansıyan net hasar oranı. */
  yansitma?: number;
  /** Delta: bonus eylemle yükseldiği irtifa (ft). */
  yukselFt?: number;
  /** Gamma: kalkan canı, Recharge eşiği, iyileştirme engeli aurası yarıçapı (ft). */
  kalkan?: number;
  recharge?: number;
  auraFt?: number;
}
const D = data as unknown as { omegaNefesIyilesmeYok: boolean; canavarlar: Record<string, GemImzaSpec> };

/** Yeteneğin kimliği (`monster_ability.abilityId`). */
export const GEM_IMZA_ID = 'gem-imza';
/** Süren etki kimlikleri. */
export const gemFxId = (kind: 'sig' | 'gorunmez' | 'kalkan' | 'aura', id: string): string => `gem130:${kind}:${id}`;

/** Canavar kimliğinin imza kaydı (sürümden bağımsız). */
export const gemSpecOfId = (monsterId: string | undefined): GemImzaSpec | undefined => (monsterId ? D.canavarlar[monsterId] : undefined);
/** Savaşçının imzası (129 ve altında yok). Wild Shape/Polymorph biçimi değil, kendi canavar kimliği. */
export const gemSpec = (state: Pick<BattleState, 'kuralSurumu'> | undefined, c: Pick<Combatant, 'monsterId'> | undefined): GemImzaSpec | undefined =>
  (gemImzaOn(state) ? gemSpecOfId(c?.monsterId) : undefined);
/** Omega nefesinin iyileşme engeli bu savaşta kalkar mı (130+ ve veride `omegaNefesIyilesmeYok` false). */
export const omegaNoHealDropped = (state: Pick<BattleState, 'kuralSurumu'>, monsterId: string | undefined): boolean =>
  gemImzaOn(state) && !D.omegaNefesIyilesmeYok && gemSpecOfId(monsterId)?.hat === 'omega';

const NAMES: Record<GemHat, { tr: string; en: string }> = {
  omega: { tr: 'Toprağa Gömül', en: 'Burrow In' },
  sigma: { tr: 'Kristal Görünmezlik', en: 'Crystal Invisibility' },
  delta: { tr: 'Yüksel', en: 'Soar' },
  gamma: { tr: 'Kuvvet Kalkanı', en: 'Force Shield' },
};
/** Yetenek adı (TR/EN; günlük ve menü). */
export const gemImzaName = (hat: GemHat): { tr: string; en: string } => NAMES[hat];

/**
 * Savaş başı (ve savaşta eklenen) imza kurulumu (`c` yerinde değişir; `monsterAbilities.ts` katalog kurulumu çağırır): Omega
 * derin kazının kazma hızı (`burrowFt`) ve tremorsense; Gamma iyileştirme engeli aurası (Gamma dışındaki herkes, `noHeal`).
 */
export function gemImzaSetup(state: Pick<BattleState, 'kuralSurumu' | 'hexFeet'>, c: Combatant): void {
  const spec = gemSpec(state, c);
  if (!spec) return;
  if (spec.kazi === 'derin' && spec.kazmaFt) c.burrowFt = Math.max(c.burrowFt ?? 0, spec.kazmaFt);
  if (spec.tremorsenseFt) c.senses = { ...(c.senses ?? {}), tremorsense: Math.max(c.senses?.tremorsense ?? 0, spec.tremorsenseFt) };
  if (spec.hat === 'gamma' && spec.auraFt) {
    const id = gemFxId('aura', c.id);
    if (!c.effects?.some((e) => e.id === id)) {
      c.effects = [...(c.effects ?? []), { id, name: 'İyileştirme Engeli', sourceId: c.id, icon: '⛔',
        auras: [{ id: 'gem-noheal', name: 'İyileştirme Engeli', radius: Math.floor(ftToHex(spec.auraFt, state)), filter: 'others', trigger: 'passive', effect: { kind: 'noHeal' }, cesaret: 0 }] }];
    }
  }
}

/** Kart satırının değerleri (arayüz `t().battle.drawer.gemImza`). */
export type GemLine = { hat: 'omegaSig' } | { hat: 'omegaDerin'; ft: number; zorunlu: boolean } | { hat: 'sigma'; pct: number } | { hat: 'delta'; ft: number } | { hat: 'gamma'; shield: number; aura: number };
export function gemLineOf(state: Pick<BattleState, 'kuralSurumu'>, c: Pick<Combatant, 'monsterId'>): GemLine | null {
  const s = gemSpec(state, c);
  if (!s) return null;
  switch (s.hat) {
    case 'omega': return s.kazi === 'derin' ? { hat: 'omegaDerin', ft: s.kazmaFt ?? 0, zorunlu: !!s.zorunlu } : { hat: 'omegaSig' };
    case 'sigma': return { hat: 'sigma', pct: Math.round((s.yansitma ?? 0) * 100) };
    case 'delta': return { hat: 'delta', ft: s.yukselFt ?? 0 };
    case 'gamma': return { hat: 'gamma', shield: s.kalkan ?? 0, aura: s.auraFt ?? 0 };
  }
}
