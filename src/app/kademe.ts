/**
 * Görev KARA-MALEK-KAGIT: kademe tablosunun (`data/boss-kademe.json`) kâğıda uygulanması. Saf; hâlin kendi kurulumu değişmez,
 * yalnız can eki, faz geçişlerinin geçici canı ve efsanevi eylemlerin hasar zarı kademeden gelir.
 * Görev KARA-MALEK-2: `enYuksekBuyu` (dinlenmesiz zincir) hâlin o seviyenin üstündeki slotlarını harcanmış başlatır (`kademeSavasci`).
 * Kâğıtta bunun alanı yok. Kullananlar: Malek Koşusu (`malekKosusu.ts`) ve ölçüm aracı (`src/sim/kademeZincir.ts`).
 */
import type { CharacterSheet } from '../rules/stats';
import { zarCarp } from '../rules/zarCarp';

export { zarCarp };

export interface Kademe { canEk: number; faz2Can: string; efsaneviCarpan: number; hedef?: number; kosullu?: number; dinlenme?: boolean; enYuksekBuyu?: number; /** MALEK-CAGIRMA: çağrılan birimin canı (10–40) ve hasar çarpanı; yoksa birimin kendi değeri. Dalga sayısı ve sıklığı sabit. */ kulCan?: number; kulHasarCarpani?: number }
export interface KademeZinciri { sira: string[]; kademeler: Kademe[] }

export function kademeSheet(sheet: CharacterSheet, k: Kademe): CharacterSheet {
  const p = sheet.bossProfili;
  if (!p) return sheet;
  const efs = p.efsanevi && k.efsaneviCarpan !== 1 ? {
    ...p.efsanevi, actions: p.efsanevi.actions.map((a) => ({
      ...a, ...(a.dice ? { dice: zarCarp(a.dice, k.efsaneviCarpan) } : {}), ...(a.damage ? { damage: zarCarp(a.damage, k.efsaneviCarpan) } : {}),
      ...(a.burst ? { burst: { ...a.burst, dice: zarCarp(a.burst.dice, k.efsaneviCarpan) } } : {}),
    })),
  } : p.efsanevi;
  // MALEK-CAGIRMA: ayar düğmeleri yalnız dalgayla çağrılan birimde (faz geçişinde çağrılan Yankı'ya işlemez).
  const cagirma = p.cagirma && (k.kulCan !== undefined || k.kulHasarCarpani !== undefined) ? p.cagirma.map((c) => (c.faz !== undefined ? c : {
    ...c, ...(k.kulCan !== undefined ? { can: k.kulCan } : {}), ...(k.kulHasarCarpani !== undefined ? { hasarCarpani: k.kulHasarCarpani } : {}),
  })) : p.cagirma;
  return { ...sheet, bossProfili: { ...p, ...(cagirma ? { cagirma } : {}), canEk: k.canEk, ...(efs ? { efsanevi: efs } : {}), ...(p.fazlar ? { fazlar: p.fazlar.map((f) => ({ ...f, geciciCan: k.faz2Can })) } : {}) } };
}

/** Kademenin en yüksek büyü seviyesinin üstündeki slotlar harcanmış başlar (alan yoksa savaşçı aynen). */
export function kademeSavasci<T extends { spellSlots: number[]; yuvaTam?: number[] }>(c: T, k: Kademe): T {
  const en = k.enYuksekBuyu;
  const kirp = (l: number[]) => l.map((n, i) => (i + 1 > en! ? 0 : n));
  // Kademenin kapattığı seviye eşyayla da geri gelmez (`yuvaTam`).
  return en === undefined ? c : { ...c, spellSlots: kirp(c.spellSlots), ...(c.yuvaTam ? { yuvaTam: kirp(c.yuvaTam) } : {}) };
}
