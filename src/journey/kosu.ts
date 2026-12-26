/**
 * Görev AKIN: yolculuk motorunun koşu kipi yardımcıları (`JourneyRoute.kosu`). Saf; zar yok. Motor `engine.ts`; burada yalnız
 * koşuya özgü denetimler: dinlenme hakları, zafer ödülleri ve savaş arası diriltme büyüsü.
 */
import { MORAL } from '../rules/moral';
import { classKit } from '../rules/classFeatures';
import { classesOf } from '../rules/mcHook';
import { deriveStats, type CharacterSheet } from '../rules/stats';
import { fullStatus, longRestStatus, type CharacterStatus } from '../rules/characterRest';
import { dirilenDurum } from '../rules/kadro';
import type { DudukDurumu } from '../rules/duduk';
import { dudukDinlenmesi } from '../rules/yoldasDinlenme';
import type { JourneyMember, JourneyPrize, JourneyState } from './types';

const olu = (m: JourneyMember) => !!m.status.dead;
/** Diriltme ödülünün döndürebileceği biri var mı. */
export const dirilecekVar = (party: readonly JourneyMember[]): boolean => party.some(olu);

type Dinlenen = { statuses: Record<string, CharacterStatus>; dudukler?: Record<string, Record<string, DudukDurumu>> };
/**
 * Görev YOLDAS-DUDUK: dinlenmeye düdüklerin yaratıkları da katılır, savaşlar arasındaki kuralla (`dudukDinlenmesi`; Delta düdüğünün ek
 * Exhaustion azalması dahil). Değişmeyen üyenin düdükleri yazılmaz.
 */
export function duduklerleDinlen(party: readonly JourneyMember[], statuses: Record<string, CharacterStatus>, tur: 'kisa' | 'uzun'): Dinlenen {
  const l = party.map((m) => ({ id: m.id, sheet: m.sheet, status: statuses[m.id] ?? m.status, ...(m.dudukDurum ? { dudukDurum: m.dudukDurum } : {}), ...(m.evreMuaf ? { evreMuaf: m.evreMuaf } : {}) }));
  const d = l.map((c) => dudukDinlenmesi(c, tur, l));
  const dudukler = Object.fromEntries(d.flatMap((c, i) => (c.dudukDurum !== l[i]!.dudukDurum ? [[c.id, c.dudukDurum ?? {}]] : [])));
  return { statuses: Object.fromEntries(d.flatMap((c) => (statuses[c.id] ? [[c.id, c.status]] : []))), ...(Object.keys(dudukler).length ? { dudukler } : {}) };
}

const savaslar = (j: JourneyState, son = j.route.stops.length) => j.route.stops.slice(0, son).filter((s) => s.kind === 'battle').length;
/** Koşunun savaş sayısı (Malek Koşusu'nda teklif durağı sayılmaz). */
export const savasSayisi = (j: JourneyState): number => savaslar(j);
/** Bulunulan ya da sıradaki savaşın numarası (1'den). */
export const savasNo = (j: JourneyState): number => Math.min(savaslar(j), savaslar(j, j.stop) + 1);
/** Kazanılan savaş sayısı. */
export const kazanilan = (j: JourneyState): number => (j.result === 'won' ? savaslar(j) : savaslar(j, j.stop + (j.stopDone && !j.result ? 1 : 0)));
/** Son savaşın kaçıncı denemesi (yenilince dönülen koşuda; başka koşuda hep 1). */
export const deneme = (j: JourneyState): number => j.kosu?.deneme ?? 1;

/** Malek Koşusu'nun uzun dinlenmesi: ölen dirilir, düşen de tam canla kalkar; gerisi kurallı uzun dinlenme. */
export function dirilterekDinlen(party: readonly JourneyMember[]): Dinlenen & { dirilen: string[] } {
  const statuses = Object.fromEntries(party.map((m) => {
    const { dinlenmeLaneti: _l, ...s } = olu(m) ? dirilenDurum(m.status) : m.status;
    return [m.id, longRestStatus(m.sheet, { ...s, hp: Math.max(1, s.hp) })];
  }));
  return { ...duduklerleDinlen(party, statuses, 'uzun'), dirilen: party.filter(olu).map((m) => m.id) };
}

/** Kalan kısa dinlenme (güzergâh hakkı + ödülden gelen ek; uzun dinlenme yenilemez). */
export const kosuKisaKalan = (s: JourneyState): number => Math.max(0, (s.route.kosu?.kisa ?? 0) + (s.kosu?.kisaEk ?? 0) - s.shortRests);
/** Kalan uzun dinlenme. */
export const kosuUzunKalan = (s: JourneyState): number => Math.max(0, (s.route.kosu?.uzun ?? 0) - (s.kosu?.uzun ?? 0));

/**
 * Zaferden sonra sunulan ödüller: partide ölü varsa biri mutlaka Diriltme (verilmemişse sonuncunun yerine), ölü yoksa Diriltme
 * sunulmaz.
 */
export function kosuOdulleri(teklif: readonly JourneyPrize[], party: readonly JourneyMember[]): JourneyPrize[] {
  if (!dirilecekVar(party)) return teklif.filter((p) => p.tur !== 'diriltme');
  if (teklif.some((p) => p.tur === 'diriltme')) return [...teklif];
  return [...teklif.slice(0, Math.max(0, teklif.length - 1)), { tur: 'diriltme' }];
}

/** Karakterin hazırladığı büyüler: seçilenler ve sınıf/alt sınıfının her an hazır tuttukları. */
function hazirBuyuler(sheet: CharacterSheet): Set<string> {
  return new Set([...(sheet.spellNames ?? []), ...classesOf(sheet).flatMap((e) => classKit(e.classId, e.level, e.subclassId, sheet.featureChoices).alwaysPrepared)]);
}

export interface Diriltici { casterId: string; name: string; spell: string; /** Harcanacak yuvanın seviyesi. */ slot: number; pact?: true }

/**
 * Savaş arasında diriltebilenler: canlı ve ayakta, Raise Dead / Resurrection / True Resurrection hazırlamış ve o seviyede (ya da
 * üstünde) büyü hakkı kalmış üye. Büyü başına en düşük uygun yuva; ortak havuz yoksa ayrı Pact havuzu.
 */
export function diriltenler(party: readonly JourneyMember[]): Diriltici[] {
  const tablo = Object.entries(MORAL.dirilme.buyuler as Record<string, { seviye: number }>).sort((a, b) => a[1].seviye - b[1].seviye);
  return party.filter((m) => !olu(m) && m.status.hp > 0).flatMap((m) => {
    const hazir = hazirBuyuler(m.sheet);
    return tablo.filter(([ad]) => hazir.has(ad)).flatMap(([spell, v]): Diriltici[] => {
      const i = m.status.slots.findIndex((n, k) => k + 1 >= v.seviye && n > 0);
      if (i >= 0) return [{ casterId: m.id, name: m.name, spell, slot: i + 1 }];
      const pact = m.status.pactSlots !== undefined && m.status.pactSlots > 0 ? deriveStats(m.sheet).pactSlots : undefined;
      return pact && pact.level >= v.seviye ? [{ casterId: m.id, name: m.name, spell, slot: pact.level, pact: true }] : [];
    });
  });
}

/** SRD 5.2.1: Raise Dead 1 HP ile, Resurrection ve True Resurrection bütün HP ile döndürür. */
export const dirilisHp = (spell: string, sheet: CharacterSheet): number => (spell === 'Raise Dead' ? 1 : fullStatus(sheet).hp);

/** Harcanan yuva düşülmüş durum. */
export function yuvaHarca(s: CharacterStatus, slot: number, pact?: boolean): CharacterStatus {
  return pact ? { ...s, pactSlots: Math.max(0, (s.pactSlots ?? 0) - 1) } : { ...s, slots: s.slots.map((n, i) => (i === slot - 1 ? Math.max(0, n - 1) : n)) };
}
