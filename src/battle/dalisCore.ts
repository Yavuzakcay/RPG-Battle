/**
 * Görev ALPHAZAR-DALIS / ALPHAZAR-HAREKET-SETI: `data/dalis.json` okuyan yaprak modül (reducer ve menzil denetimi de kullanır;
 * döngüsüz). Ayrıntı `dalis.ts`, `suAlti127Surum.ts`.
 */
import data from '../../data/dalis.json';
import { dalisOn } from './dalisSurum';
import { suAlti127On } from './suAlti127Surum';
import { formMonsterId } from './shapeMonsterCore';
import type { BattleState, Combatant } from './types';

export interface DalisSpec {
  dc: number; beceri: 'athletics' | 'acrobatics'; derinlikFt: number; yzEsik: number;
  /** 127+: yakın dövüş saldırısı yapılan turda dalış zorunlu. */
  zorunluDalis?: boolean;
  /** 127+: yapay zekânın nefesi öncelikli kullanması için konideki en az düşman. */
  nefesEnAzHedef?: number;
}
const SPECS = data.canavarlar as unknown as Record<string, DalisSpec>;
/** 127+ su altı kuralları (herkes için). */
export const SU_ALTI = data.suAlti as { yakinBatikSart: boolean; hasarYari: boolean };

/** Veride işaretli canavarın dalış ayarı (126+); başka yaratıkta null. 127 alanları 126'da düşer. */
export function dalisSpec(state: Pick<BattleState, 'kuralSurumu'>, c: Pick<Combatant, 'monsterId' | 'shape'>): DalisSpec | null {
  if (!dalisOn(state)) return null;
  const id = formMonsterId(c);
  const spec = id ? SPECS[id] ?? null : null;
  if (!spec || suAlti127On(state)) return spec;
  const { zorunluDalis: _z, nefesEnAzHedef: _n, ...rest } = spec;
  return rest;
}
