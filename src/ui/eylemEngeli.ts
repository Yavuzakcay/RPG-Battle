/**
 * Görev DOKUNMA (yalnız arayüz): sıradaki yaratık durumu yüzünden bu tur eylem yapamıyor mu (0 HP, uyku, Incapacitated ve onu
 * içeren durumlar). Motorun `checkActor` kapısının arayüzdeki karşılığı: menü yapılamayanı nedeniyle pasif gösterir, eylem
 * rozetleri söner, "Turu bitir" öne çıkar. Kural burada değil; motor komutu yine kendisi denetler.
 */
import type { BattleState, Combatant } from '../battle/types';
import { controlConditions, possessorDisabled } from '../battle/possessionCore';
import { isIncapacitated, speedZero } from '../rules/conditions';
import { t } from '../i18n';

export interface EylemEngeli {
  neden: string;
  /** Hareket de yok (hız 0); değilse yürüme, atlama, kalkma serbest (SRD 5.2.1: Stunned ve Incapacitated hızı düşürmez). */
  hareketYok: boolean;
}

/** Gösterilecek durum sırası (en açıklayıcısı önce). */
const SIRA = ['Petrified', 'Paralyzed', 'Stunned', 'Incapacitated'];

export function eylemEngeli(state: Pick<BattleState, 'combatants'>, c: Combatant | undefined): EylemEngeli | null {
  if (!c) return null;
  const E = t().battle.engel;
  if (c.hp <= 0) return { neden: E.baygin, hareketYok: true };
  if (c.asleep) return { neden: E.uyuyor, hareketYok: true };
  // Ele geçirilmiş bedeni yöneten etkisizse beden ne eylem ne hareket yapar.
  if (possessorDisabled(state, c, isIncapacitated)) return { neden: E.durum('Incapacitated'), hareketYok: true };
  const durumlar = controlConditions(c);
  if (!isIncapacitated(durumlar)) return null;
  return {
    neden: durumlar.includes('Unconscious') ? E.baygin : E.durum(SIRA.find((x) => durumlar.includes(x)) ?? 'Incapacitated'),
    hareketYok: speedZero(c.conditions),
  };
}

/** Incapacitated yaratığın (hızı 0 değilse) kullanabildiği menü öğeleri: motorun `MOVE_ONLY_COMMANDS` listesinin düğmeleri. */
const HAREKET = new Set(['move', 'walk', 'jump', 'stand', 'drop_prone', 'drop', 'shift', 'fissureClimb']);

/** Engel varken menü: "Turu bitir" ve (hız 0 değilse) hareket dışındaki her öğe nedeniyle pasif. */
export function engelle<T extends { key: string; reason?: string }>(items: T[], engel: EylemEngeli | null): T[] {
  if (!engel) return items;
  return items.map((i) => (i.key === 'end' || i.key === 'back' || i.key === 'more' || (!engel.hareketYok && (HAREKET.has(i.key) || i.key.startsWith('vert-'))) ? i : { ...i, reason: engel.neden }));
}
