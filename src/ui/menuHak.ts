/**
 * Görev MENU-HASAR-HAK (yalnız arayüz): menüde kalan / toplam hak. Kalan motorun durumundan (`spellSlots`, `pactSlots`, `resources`),
 * toplam karakterin tablosundan (sınıf ve seviye) ya da savaşçının dolu kaynaklarından (`resourceCaps`) okunur. Toplamı bilinmeyen
 * kaynakta (canavar) yalnız kalan yazılır, toplam uydurulmaz. Dinlenme kuralı veriden. Saf.
 */
import { yukSahibi } from '../rules/esyaYuk';
import { classes, items, type Spell } from '../data';
import type { Combatant } from '../battle';
import { freeSpellResource, resourceDef } from '../rules/classFeatures';
import { isItemResource, itemResources, rechargeItems } from '../rules/itemCharges';
import { mcImpl } from '../rules/mcHook';
import { spellSlotsFor } from '../rules/stats';
import { UNLIMITED_FROM } from './slotInfo';

export interface Hak { kalan: number; /** Bilinmiyorsa yok. */ toplam?: number }
/** Hakkın dolduğu dinlenme: `kisa`/`uzun` 'hepsi' ya da o kadar; ikisi de yoksa dinlenmeyle dolmaz. */
export interface Dolum { kisa?: 'hepsi' | number; uzun?: 'hepsi' | number }

/** Tek sınıflı karakterin sınıfı (savaşçıda yalnız `casterTag` "<ırk> <sınıf>" var); canavarda yok. */
const sinifi = (c: Combatant): string | undefined => classes.find((x) => c.casterTag.endsWith(` ${x.name.toLowerCase()}`))?.id;

/** Dolu slotlar: sınıf tablosu (çoklu sınıfta ortak havuz). Canavarda null. */
function slotTavani(c: Combatant): { slots: number[]; pact: boolean } | null {
  if (c.classLevels) {
    // `classLevels` alt sınıf kimliklerini de taşır.
    const l = Object.entries(c.classLevels).filter(([id]) => classes.some((k) => k.id === id)).map(([classId, level]) => ({ classId, level }));
    if (l.length > 1) {
      const m = mcImpl().spellcasting({ classId: l[0]!.classId, level: l.reduce((n, x) => n + x.level, 0), classes: l } as never);
      // Yanında Spellcasting sınıfı olmayan Pact yuvaları ortak dizide durur.
      return { slots: m.slots, pact: !m.pact && l.filter((x) => classes.find((k) => k.id === x.classId)?.casting).every((x) => pactMi(x.classId)) };
    }
  }
  const id = sinifi(c);
  return id ? { slots: spellSlotsFor(id, c.level), pact: pactMi(id) } : null;
}
const pactMi = (classId: string): boolean => (classes.find((k) => k.id === classId)?.casting as { type?: string } | null | undefined)?.type === 'pact';

export interface SekmeHaki extends Hak { tur: 'slot' | 'pact' | 'arcanum'; /** Pact slotunun seviyesi. */ seviye?: number }

/** Büyü sekmesinin hakları: o seviyenin slotu, yetiyorsa Pact yuvası ve Mystic Arcanum; cantrip'te boş (sınırsız). */
export function sekmeHaklari(c: Combatant, seviye: number): SekmeHaki[] {
  if (seviye === 0) return [];
  const t = slotTavani(c);
  const out: SekmeHaki[] = [];
  const hak = (i: number): Hak => {
    const kalan = c.spellSlots[i] ?? 0;
    return t ? { kalan, toplam: Math.max(kalan, (t.slots[i] ?? 0) + (c.createdSlots?.[i] ?? 0)) } : { kalan };
  };
  if (t?.pact) {
    // Pact Magic: bütün yuvalar tek seviyede; daha düşük seviyenin büyüsü de onlardan yapılır.
    const i = t.slots.findIndex((n) => n > 0);
    if (i >= 0 && seviye <= i + 1) out.push({ tur: 'pact', seviye: i + 1, ...hak(i) });
  } else {
    const h = hak(seviye - 1);
    if (h.kalan > 0 || (h.toplam ?? 0) > 0) out.push({ tur: 'slot', ...h });
  }
  if (c.pactSlots && c.pactSlots.level >= seviye) out.push({ tur: 'pact', seviye: c.pactSlots.level, kalan: c.pactSlots.left, toplam: Math.max(c.pactSlots.max, c.pactSlots.left) });
  const arc = `arcanum${seviye}`;
  if (c.resources[arc] !== undefined) out.push({ tur: 'arcanum', ...kaynakHaki(c, arc) });
  return out;
}

/** Eşya yükünün eşyası (`item:<id>`, `pk-esya-<id>-<kaynak>`); en uzun eşleşen kimlik. */
const yukEsyasi = (id: string) => items.filter((i) => id === `item:${i.id}` || (id.startsWith(`pk-esya-${yukSahibi(i)}-`) && (!i.aile || id in itemResources({ itemNames: [i.name] })))).sort((a, b) => b.id.length - a.id.length)[0];

/** Kaynağın kalan / toplam hakkı. */
export function kaynakHaki(c: Combatant, id: string): Hak {
  const kalan = Math.max(0, c.resources[id] ?? 0);
  const it = c.resourceCaps?.[id] === undefined && isItemResource(id) ? yukEsyasi(id) : undefined;
  const toplam = c.resourceCaps?.[id] ?? (it ? itemResources({ itemNames: [it.name] })[id] ?? (id.startsWith('item:') ? it.charges : undefined) : undefined);
  return { kalan, ...(toplam !== undefined ? { toplam: Math.max(toplam, kalan) } : {}) };
}
export const sinirsiz = (h: Hak): boolean => h.kalan >= UNLIMITED_FROM;

/** Kaynağın dolduğu dinlenme (veri; eşya yükünde dinlenme kuralının kendisi denenir). Kuralı bilinmeyende null. */
export function dolum(c: Combatant, id: string): Dolum | null {
  const r = resourceDef(id)?.recharge;
  if (r) {
    const sv = (id.includes('@') && c.classLevels?.[id.slice(id.indexOf('@') + 1)]) || c.level;
    const cevir = (v: 'all' | number) => (v === 'all' ? 'hepsi' as const : v);
    return { ...(r.short !== undefined && sv >= (r.shortFrom ?? 1) ? { kisa: cevir(r.short) } : {}), ...(r.long !== undefined ? { uzun: cevir(r.long) } : {}) };
  }
  const it = isItemResource(id) ? yukEsyasi(id) : undefined;
  if (!it) return null;
  const dolar = (k: 'short' | 'long') => (rechargeItems({ itemNames: [it.name], name: '' }, { [id]: 0 }, k, () => 0)[id] ?? 0) > 0;
  return { ...(dolar('short') ? { kisa: 'hepsi' as const } : {}), ...(dolar('long') ? { uzun: 'hepsi' as const } : {}) };
}

export interface SlotsuzHak extends Hak { /** Eşyadan (yük) mı. */ esya: boolean; /** Eşya yükünde bir yapımın bedeli. */ bedel: number; kaynak: string }
/** Büyünün slotsuz kullanımı (Magic Initiate, soy, Favored Enemy, eşya yükü…): bitmişse de kalan 0 ile döner. */
export function slotsuzHak(c: Combatant, sp: Spell): SlotsuzHak | null {
  if (sp.level === 0 && !c.freeSpells?.[sp.name]) return null;
  const var1 = Object.fromEntries(Object.keys(c.resources).map((k) => [k, 1]));
  const id = freeSpellResource(sp.name, c.resources, c.freeSpells) ?? freeSpellResource(sp.name, var1, c.freeSpells);
  if (!id || c.resources[id] === undefined || id.startsWith('arcanum')) return null;
  return { ...kaynakHaki(c, id), esya: isItemResource(id), bedel: c.itemSpellCost?.[sp.name] ?? 1, kaynak: id };
}
