/**
 * Görev KARA-MALEK-KAGIT: kademe tablosunun (`data/boss-kademe.json`) kâğıda uygulanması. Saf; hâlin kendi kurulumu değişmez,
 * yalnız can eki, faz geçişlerinin geçici canı ve efsanevi eylemlerin hasar zarı kademeden gelir.
 * Görev KARA-MALEK-2: `enYuksekBuyu` (dinlenmesiz zincir) hâlin o seviyenin üstündeki slotlarını harcanmış başlatır (`kademeSavasci`).
 * Kâğıtta bunun alanı yok: şimdilik yalnız ölçüm aracı uygular.
 */
import type { CharacterSheet } from '../rules/stats';

export interface Kademe { canEk: number; faz2Can: string; efsaneviCarpan: number; hedef?: number; kosullu?: number; dinlenme?: boolean; enYuksekBuyu?: number }
export interface KademeZinciri { sira: string[]; kademeler: Kademe[] }

/** "8d8+30" × 0,5 → "4d8+15" (zar sayısı en az 1). */
export function zarCarp(dice: string, carpan: number): string {
  const m = /^(\d+)d(\d+)(?:\+(\d+))?$/.exec(dice);
  if (!m || carpan === 1) return dice;
  const ek = Math.round(Number(m[3] ?? 0) * carpan);
  return `${Math.max(1, Math.round(Number(m[1]) * carpan))}d${m[2]}${ek ? `+${ek}` : ''}`;
}

export function kademeSheet(sheet: CharacterSheet, k: Kademe): CharacterSheet {
  const p = sheet.bossProfili;
  if (!p) return sheet;
  const efs = p.efsanevi && k.efsaneviCarpan !== 1 ? {
    ...p.efsanevi, actions: p.efsanevi.actions.map((a) => ({
      ...a, ...(a.dice ? { dice: zarCarp(a.dice, k.efsaneviCarpan) } : {}), ...(a.damage ? { damage: zarCarp(a.damage, k.efsaneviCarpan) } : {}),
      ...(a.burst ? { burst: { ...a.burst, dice: zarCarp(a.burst.dice, k.efsaneviCarpan) } } : {}),
    })),
  } : p.efsanevi;
  return { ...sheet, bossProfili: { ...p, canEk: k.canEk, ...(efs ? { efsanevi: efs } : {}), ...(p.fazlar ? { fazlar: p.fazlar.map((f) => ({ ...f, geciciCan: k.faz2Can })) } : {}) } };
}

/** Kademenin en yüksek büyü seviyesinin üstündeki slotlar harcanmış başlar (alan yoksa savaşçı aynen). */
export function kademeSavasci<T extends { spellSlots: number[] }>(c: T, k: Kademe): T {
  const en = k.enYuksekBuyu;
  return en === undefined ? c : { ...c, spellSlots: c.spellSlots.map((n, i) => (i + 1 > en ? 0 : n)) };
}
