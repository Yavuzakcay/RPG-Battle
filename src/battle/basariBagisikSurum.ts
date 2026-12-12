/**
 * Görev TEMIZLIK-DND C kalanı (kural sürümü 139; DECISIONS.md "TEMIZLIK-DND C kalanları"): SRD stat bloğu uyumu. Korkutan
 * bakış türü canavar yeteneği (`basariBagisik`), SRD 5.2.1 Mummy "Dreadful Glare" kalıbıyla başarılı kurtarmada hedefi aynı
 * kaynağın bu yeteneğine 24 saat bağışık yapar (savaşta: savaş sonuna dek). 138 ve altı kayıt/replay aynen. Tek sabit.
 */
import type { BattleState } from './types';

export const BASARI_BAGISIK_VERSION = 139;
export const basariBagisikOn = (s: Pick<BattleState, 'kuralSurumu'> | undefined): boolean => (s?.kuralSurumu ?? 1) >= BASARI_BAGISIK_VERSION;
/** Bağışıklık işaretinin süren etki kimliği (kaynak + yetenek). */
export const basariBagisikId = (sourceId: string, abilityId: string): string => `mab-bagisik:${sourceId}:${abilityId}`;
