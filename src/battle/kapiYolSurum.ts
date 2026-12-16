/**
 * Görev V2-KILIT PR A (kural sürümü 148; DECISIONS.md V2-KILIT-A, plan harita/belgeler/V2-KILIT-PLAN.md): yolu kesen kapı.
 * Yapay zekâ (iki taraf) kapalı ya da kilitli bir kapı (`door` işaretli nesne: kapı, kale kapısı) düşmana yürüme yolunu kesiyorsa
 * (kapı açıkken yol var, kapalıyken yok ya da en az `DUVAR_FARK` altıgen uzun) ve bu tur saldıramıyorsa kapıya yürür, açar;
 * kilitliyse bağlı kolu (`gateLever`) çeker ya da kapıyı kırar (`attack_object`). Yeni mekanik yok: oyuncunun zaten yapabildiği
 * komutlar. Kongark (v2 Dağ Karakolu) kilitlenmesinin bir kök nedeni. 147 ve altı kayıt/replay aynen. Tek sabit.
 */
import type { BattleState } from './types';

export const KAPI_YOL_VERSION = 148;
export const kapiYolOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= KAPI_YOL_VERSION;
