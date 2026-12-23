/**
 * Kural sürümü 173 (Görev YZ-DONUK-HAVA; DECISIONS.md; 172 YZ-DUVAR-ZAMAN'a ayrıldı): kendi kuralını taşıyan alan (`SpellZone.spec`)
 * katı duvar sorusunda kitap kaydına değil kendi kuralına bakar. Wall of Ice'ın kırılan panelinde kalan donuk hava (`walls.ts`
 * `frigidAir`) 172 ve altında büyünün kaydındaki `solid` yüzünden geçilmez, kırılamaz ve görüşü kesen bir duvar sayılıyordu;
 * SRD 5.2.1'de geçilir ve geçene CON kurtarmalı soğuk hasarı verir. Hasar, kurtarma ve süre aynı.
 * Yalnız yapay zekâ: kilit kırıcı (`ai/kilit173.ts`, sayaç `kilitSayaci.ts`). 172 ve altı aynen. Tek sabit.
 */
import type { ZoneSpec } from '../data';
import type { BattleState, SpellZone } from './types';
import { ruleVersion } from './ruleVersion';

export const DONUK_HAVA_VERSION = 173;
export const donukHavaOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => !!s && ruleVersion(s) >= DONUK_HAVA_VERSION;

/** Katı duvar/yüzey sorusunda alanın kuralı: 173+ alanın kendi kuralı (varsa), 172 ve altı hep büyünün kaydı. */
export const duvarKurali = (s: BattleState, z: SpellZone, kitap: ZoneSpec | undefined): ZoneSpec | undefined => (donukHavaOn(s) ? z.spec ?? kitap : kitap);
