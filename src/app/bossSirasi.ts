/**
 * Harita seçicide boss sırası (MALEK-HARITA-V2 eki): tek kaynak `data/boss-kademe.json` `zincirler.malek.sira`; harita kimliği
 * boss'un kâğıt kimliğiyle aynıdır (malek-<hâl>); boss'suz ara harita `ARA`da. Yalnız dizilir ve etiketlenir: kilit yok, her harita istenen sırada seçilir.
 */
import { zincirler } from '../../data/boss-kademe.json';

/** ESKI-HARITA: boss'u olmayan ara haritalar: teklif sahnesi son savaştan (Çekirdek Taht) hemen önce. Kademe zinciri değişmez. */
const ARA: Readonly<Record<string, string>> = { 'malek-kara': 'malek-teklif' };
const SIRA: readonly string[] = zincirler.malek.sira.flatMap((id) => (ARA[id] ? [ARA[id], id] : [id]));

/** Haritanın zincirdeki yeri (0'dan). Zincirde olmayanların hepsi aynı sayıyı alır: kendi aralarındaki sıra değişmez. */
export const bossSirasi = (mapId: string): number => { const i = SIRA.indexOf(mapId); return i < 0 ? SIRA.length : i; };

/** Zincirin son savaşının haritası mı ("Final" etiketi)? */
export const finalHaritasi = (mapId: string): boolean => mapId === SIRA[SIRA.length - 1];
