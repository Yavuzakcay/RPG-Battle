/**
 * Görev ANLATI-BIRLESTIR (kural sürümü 123; DECISIONS.md ANLATI-BIRLESTIR). ANLATI-VE-MEKANIK'in sürüm artışı birlesik'te
 * KANCA-122 ve BOSS-ATOLYESI ile 122'yi paylaşıyordu; bu iş güncel sürümün bir fazlasını alır:
 * - Kum pususu (ANLATI-VE-MEKANIK 4): `wormAmbush` (`desert.ts`) yaratığı harita kuralının `canavar` parametresinden (varsayılan
 *   Ankheg); Çöl paketi Vaha Bükrek Yavrusu kullanır. 122 ve altı her zaman Ankheg.
 * - Wild Shape / Polymorph füzyon havuzu (`fuzyonBicim.ts`, `data/fuzyon-bicim.json`): füzyonlar biçim havuzunda (FUZYON-56'dan beri bütün Beast füzyonlar). 122 ve altı
 *   yalnız SRD Beast'leri.
 * Tek sabit; yaprak modül (`ruleVersion.ts`'i içe aktarmaz).
 */
import data from '../../data/kural-surumu.json';
import type { BattleState } from './types';

export const ANLATI123_VERSION = 123;
/** Sürüm verilmezse (oluşturucu, arayüz) güncel kurallar. */
export const anlati123At = (v: number | undefined): boolean => (v ?? data.surum) >= ANLATI123_VERSION;
export const kumPusu123On = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= ANLATI123_VERSION;
