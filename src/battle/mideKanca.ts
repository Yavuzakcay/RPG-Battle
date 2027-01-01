/**
 * Görev GLARGIN-MIDE: büyünün Glargin'e karşı bağışıklık/direnç sorgusunun kaydı (yaprak modül, KALE-DONGU-DUZELT). Sorgu
 * `glarginProfil.ts`'te (motorun hasar ve durum sorguları döngünün içinde), soran `glarginCore.ts`.
 */
import type { BattleState, Combatant } from './types';

/** Büyüyü tanıtan ipucu. `turler`: büyü verisine bakmadan bu hasar türleri (Fire Shield karşılığı). */
export interface BuyuIpucu { ad?: string; id?: string; secim?: string; ek?: readonly string[]; turler?: readonly string[] }
export type BuyuKarsiligi = 'bagisik' | 'direncli' | null;
type Profil = (state: BattleState, c: Combatant, casterId: string | undefined, ipucu: BuyuIpucu) => BuyuKarsiligi;
let profil: Profil = () => null;
export function registerBuyuProfili(p: Profil): void { profil = p; }
export const buyuProfili: Profil = (state, c, casterId, ipucu) => profil(state, c, casterId, ipucu);
