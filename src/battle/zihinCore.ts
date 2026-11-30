/**
 * Görev ZIHIN-ATLAMA-1 (kural sürümü 116): zihin atlamanın döngüsüz çekirdeği (yalnız türler). `common.ts` (hasar profili,
 * winnerOf), `allegiance.ts`, `reactions.ts` buradan okur; kurallar `zihinAtlama.ts`.
 *
 * İsabet kapsamı: boş beden (zihni bir konakta) her hasara bağışıktır (`damageProfile` `immuneAll`); yalnız isabetli
 * saldırının hasarı geçer. Saldırı çözücüleri (silah, canavar saldırısı, büyü saldırısı, güç takip saldırısı) isabet hasarını
 * hesaplarken `zihinHitBegin(hedef)` … `zihinHitEnd(önceki)` arasında çalışır (eşzamanlı; `execute` başında sıfırlanır).
 */
import type { BattleState, Combatant } from './types';

/** Görev ZIHIN-ATLAMA-2: save olaylarının etiketleri (günlük rengi `logEntries.ts`). */
export const MIND_SAVE_LABEL = 'Zihin Atlama';
export const DODGE_SAVE_SUFFIX = ': kaçınma';

let hitTarget: string | null = null;
/** İsabet hasarı kapsamını açar (önceki değeri döner; iç içe çağrıda geri yüklenir). */
export const zihinHitBegin = (id: string): string | null => { const prev = hitTarget; hitTarget = id; return prev; };
export const zihinHitEnd = (prev: string | null): void => { hitTarget = prev; };
/** Sızıntıya karşı (bir istisna kapsamı kapatmadan çıktıysa): her komutun başında. */
export const zihinHitReset = (): void => { hitTarget = null; };
export const zihinHitTarget = (): string | null => hitTarget;

/**
 * Görev MORA-GUC-ADI: gücün görünen adı profilden (`zihinAtlama.ad` TR/EN); yoksa undefined (arayüz kendi varsayılan metnini yazar).
 * Kimlikler, olay ve komut adları (`mind_jump`, `mind_return`) ve save etiketi `MIND_SAVE_LABEL` değişmez; yalnız gösterim.
 */
export function mindPowerName(state: Pick<BattleState, 'combatants'>, jumperId: string | undefined, lang: 'tr' | 'en'): string | undefined {
  return jumperId ? state.combatants[jumperId]?.bossProfil?.zihinAtlama?.ad?.[lang] : undefined;
}

/** Boş beden mi (zihni başka bir yaratığın içinde)? */
export const isEmptyBody = (c: Pick<Combatant, 'zihin'> | undefined): boolean => !!c?.zihin?.konak;

/** Bu yaratığın zihnindeki (canlı) zihin atlayan; yoksa undefined. */
export function mindJumperOf(state: Pick<BattleState, 'combatants'>, c: Pick<Combatant, 'id'>): Combatant | undefined {
  for (const j of Object.values(state.combatants)) if (j.zihin?.konak === c.id && j.id !== c.id && j.hp > 0 && j.life !== 'dead') return j;
  return undefined;
}
