/**
 * Görev GOVDE-YZ-157 (kural sürümü 157; DECISIONS.md GOVDE-YZ-157): yalnız yapay zekâ kararında bir hata düzeltmesi (yeni taktik
 * yok; oyuncu mekaniği, olay ya da kayıt alanı yok). Yapay zekânın aday yer ve yaratık seçimindeki bitişiklik/menzil süzgeçleri
 * merkezden (çapa altıgeninden) değil gövdeden ölçer (`body.ts` `gap`). Çok altıgen açıkken (v2 haritalarda her zaman) çapa bir
 * düşmana bitişik olamadığı için Multiattack'ı yerine geçen büyüye inmiş ejderha (DENGE-SIFIR yaklaşması) hiç yaklaşmıyor, her tur
 * tek büyü atıyordu (Kara Kadim Normal %97). Tek altıgenli iki yaratıkta `gap` = `distance`: çok altıgen kapalıyken 157 = 156.
 * 156 ve altı aynen. Tek sabit.
 */
import type { BattleState } from './types';

export const GOVDE_YZ_VERSION = 157;
export const govdeYzOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= GOVDE_YZ_VERSION;
