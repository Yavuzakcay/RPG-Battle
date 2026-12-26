/**
 * Görev AKIN-20: biyomu seçilen Akın'ın tablosu (`data/akinlar.json`; 10 biyom × 5 seviye bandı × 4 zorluk) ve güzergâhı. Ekran, koşu
 * ve belge (`scripts/akin-20.ts`) aynı veriyi buradan okur. Haritalar, düşmanlar, görevler ve boss tabloda yazılı; tohum yalnız
 * gündüz/gece seçer. Listeler 4 kişilik partiye ve bandın referans seviyesine göre; başka parti için `olcekle`.
 * Karışık koşunun üreteci `akin.ts`. Saf; canavar verisi yüklü olmalı (`loadMonsters`).
 */
import akin from '../../data/akin.json';
import tablo from '../../data/akinlar.json';
import { getMonster } from '../data';
import { budgetPerCharacter } from '../rules/budget';
import { seededRng } from '../rules/dice';
import { AKIN_BUTUN_HARITALAR, akinSeviyeCarpani, partiSeviyesi, type AkinZorluk } from './akin';
import { crXp } from './encounter';
import type { JourneyRoute, JourneyStop } from './types';

export type TabloZorluk = AkinZorluk | 'kabus';
export const TABLO_ZORLUKLAR: readonly TabloZorluk[] = ['kolay', 'normal', 'zor', 'kabus'];

/** `gorev`: haritanın kaydındaki görev kimliği ya da `oneri` (`oneriHedef`). `bekliyor`: `acik`taki bayrak açılana dek oynanmaz. */
export interface AkinSavasi { harita: string; dusmanlar: Record<string, number>; gorev?: string; bekliyor?: string }
export interface AkinTanimi { biyom: string; bant: number; zorluk: TabloZorluk; ad: { tr: string; en: string }; tema: string; /** Boss'lar (son savaşın listesinde). */ final: string[]; savaslar: AkinSavasi[] }

export const AKINLAR = tablo.akinlar as unknown as readonly AkinTanimi[];
export const AKIN_BIYOMLAR = tablo.biyomlar as readonly { id: string; kapak: string }[];
/** Bantların seviye aralıkları (sıra: bant 1–5). */
export const AKIN_BANTLAR = tablo.bantlar as unknown as readonly (readonly [number, number])[];
/** Temaların ekrandaki adı. */
export const temaAdi = (a: AkinTanimi, dil: 'tr' | 'en'): string => (tablo.temalar as Record<string, { tr: string; en: string }>)[a.tema]?.[dil] ?? '';
const ACIK = tablo.acik as Record<string, boolean>;

export const akinBul = (biyom: string, bant: number, zorluk: TabloZorluk): AkinTanimi | undefined => AKINLAR.find((a) => a.biyom === biyom && a.bant === bant && a.zorluk === zorluk);
/** Bugün oynanan savaşlar: haritası hazır olmayanlar beklemede. */
export const oynananSavaslar = (a: AkinTanimi, acik: Readonly<Record<string, boolean>> = ACIK): AkinSavasi[] => a.savaslar.filter((s) => !s.bekliyor || acik[s.bekliyor] === true);
/** Neredeyse yenilmez final (☠). */
export const yenilmezMi = (a: AkinTanimi): boolean => a.final.some((id) => (tablo.yenilmez as string[]).includes(id));
/** Partinin seviye bandı (1–5). */
export const partiBandi = (levels: readonly number[]): number => Math.max(1, AKIN_BANTLAR.findIndex(([, ust]) => partiSeviyesi(levels) <= ust) + 1 || AKIN_BANTLAR.length);
export const referansSeviyesi = (bant: number, zorluk: TabloZorluk): number => (AKIN_BANTLAR[bant - 1] as readonly [number, number])[0] + tablo.referans[zorluk] - 1;

/** Savaş sayısına göre dinlenme hakları ve koşu sonu eşyası. */
export interface TabloAyari { kisa: number; uzun: number; yenilgiEnAzZafer: number; ekOdul: boolean }
export const tabloAyari = (savas: number): TabloAyari => (akin.tabloKosusu.savasSayisi as Record<string, TabloAyari>)[String(savas)] as TabloAyari;

const O = akin.tabloKosusu.olcek;
/** SRD tablosu CR 30'da biter; üstü ve kâğıt bosslar yalnız sıralama ve ölçek için. */
const EK_XP = akin.tabloKosusu.xp as Record<string, number>;
export const akinXp = (id: string): number => EK_XP[id] ?? (id.startsWith('kagit:') ? EK_XP.kagit as number : EK_XP[`cr${getMonster(id).cr}`] ?? crXp(getMonster(id).cr));
export const toplamXp = (l: Readonly<Record<string, number>>): number => Object.entries(l).reduce((n, [id, k]) => n + akinXp(id) * k, 0);

/** Partinin tablo partisine (4 kişi, bandın referans seviyesi) oranı. Bandın dışındaki seviye bandın ucuna çekilir: bant kendi gücünü korur. */
export function partiOrani(levels: readonly number[], bant: number, zorluk: TabloZorluk): number {
  const [alt, ust] = AKIN_BANTLAR[bant - 1] as readonly [number, number];
  const z = zorluk === 'kabus' ? 'zor' : zorluk;
  const guc = (l: readonly number[]) => l.reduce((n, lv) => n + budgetPerCharacter(lv, 'moderate'), 0) * akinSeviyeCarpani(partiSeviyesi(l), z);
  const r = referansSeviyesi(bant, zorluk);
  return guc(levels.map((l) => Math.min(ust, Math.max(alt, l)))) / guc([r, r, r, r]);
}

/**
 * Düşman listesini partiye göre ölçekler: önce yardımcı sayısı (`kalan` türler hep kalır, sayıları artmaz), yetmezse kalan fark bütün
 * düşmanların canına (`can` çarpanı, sınırlı). Oran 1'e yakınsa liste aynen.
 */
export function olcekle(liste: Readonly<Record<string, number>>, kalan: readonly string[], oran: number): { dusmanlar: Record<string, number>; can: number } {
  const ids = [...kalan, ...Object.keys(liste).filter((id) => !kalan.includes(id))];
  const sirali = Object.fromEntries(ids.map((id) => [id, liste[id] ?? 0]));
  if (Math.abs(oran - 1) <= O.esneklik) return { dusmanlar: sirali, can: 1 };
  const hedef = toplamXp(liste) * oran;
  const toplam = ids.reduce((n, id) => n + (liste[id] ?? 0), 0);
  const enCok = oran > 1 ? Math.max(toplam, O.enCokDusman) : toplam;
  let en: { d: Record<string, number>; fark: number; sayi: number } | null = null;
  const gez = (i: number, d: Record<string, number>, sayi: number): void => {
    if (sayi > enCok) return;
    if (i === ids.length) {
      const fark = Math.abs(Math.log(toplamXp(d) / hedef));
      if (!en || fark < en.fark - 1e-9 || (Math.abs(fark - en.fark) <= 1e-9 && sayi > en.sayi)) en = { d: { ...d }, fark, sayi };
      return;
    }
    const id = ids[i] as string, n = liste[id] ?? 0, boss = kalan.includes(id);
    for (let k = boss ? 1 : 0; k <= (boss || oran < 1 ? n : n * 2); k++) gez(i + 1, k ? { ...d, [id]: k } : d, sayi + k);
  };
  gez(0, {}, 0);
  const d = (en as { d: Record<string, number> } | null)?.d ?? sirali;
  const can = Math.min(O.canEnCok, Math.max(O.canEnAz, hedef / toplamXp(d)));
  return { dusmanlar: d, can: Math.abs(can - 1) <= O.esneklik ? 1 : Math.round(can * 100) / 100 };
}

/** Savaşta hep kalan türler: finalde boss'lar, öbürlerinde en güçlü tür. */
const kalanlar = (a: AkinTanimi, s: AkinSavasi, son: boolean): string[] =>
  (son ? a.final : [Object.keys(s.dusmanlar).reduce((x, y) => (akinXp(y) > akinXp(x) ? y : x))]);

/** Yenilmez boss'u olan savaş (☠). */
export const yenilmezSavas = (dusmanlar: Readonly<Record<string, number>>): boolean => Object.keys(dusmanlar).some((id) => (tablo.yenilmez as string[]).includes(id));

/** Akının `i`. oynanan savaşının partiye göre düşmanları ve can çarpanı; parti yoksa tablodaki liste. */
export function savasOlcegi(a: AkinTanimi, i: number, levels: readonly number[]): { dusmanlar: Record<string, number>; can: number } {
  const l = oynananSavaslar(a), s = l[i] as AkinSavasi;
  return olcekle(s.dusmanlar, kalanlar(a, s, i === l.length - 1), levels.length ? partiOrani(levels, a.bant, a.zorluk) : 1);
}

/** Haritadaki tek savaş (bant ve zorluk başına en çok bir): akını ve oradaki sırası. */
export function haritaSavasi(harita: string, bant: number, zorluk: TabloZorluk): { akin: AkinTanimi; i: number; savas: AkinSavasi } | null {
  for (const a of AKINLAR) {
    if (a.bant !== bant || a.zorluk !== zorluk) continue;
    const l = oynananSavaslar(a), i = l.findIndex((s) => s.harita === harita);
    if (i >= 0) return { akin: a, i, savas: l[i] as AkinSavasi };
  }
  return null;
}

/** Seçilen akının güzergâhı: aynı seçim, parti ve tohum aynı koşuyu verir. */
export function tabloRotasi(a: AkinTanimi, levels: readonly number[], seed: number): JourneyRoute {
  const rng = seededRng(seed);
  const savaslar = oynananSavaslar(a);
  const stops = savaslar.map((s, i): JourneyStop => {
    const son = i === savaslar.length - 1;
    const varyantlar = (AKIN_BUTUN_HARITALAR.find((h) => h.mapId === s.harita) as { varyantlar: string[] }).varyantlar;
    const variantId = (rng() < akin.geceOrani ? varyantlar[1] : undefined) ?? (varyantlar[0] as string);
    const { dusmanlar, can } = savasOlcegi(a, i, levels);
    return { id: `akin-${i + 1}`, kind: 'battle', name: { tr: s.harita, en: s.harita }, travelHours: i === 0 ? 0 : akin.yolSaat, harita: { mapId: s.harita, variantId }, enemies: dusmanlar,
      ...(can !== 1 ? { can } : {}), ...(s.gorev ? { gorev: s.gorev } : {}), ...(son ? { boss: a.final[0] as string } : {}) };
  });
  const { kisa, uzun } = tabloAyari(savaslar.length);
  return { id: `akin:${a.biyom}:${a.bant}:${a.zorluk}`, name: a.ad, level: partiSeviyesi(levels), stops, kosu: { kisa, uzun, biyom: a.biyom, bant: a.bant, zorluk: a.zorluk } };
}

/** Haritaya yerleşemeyen düşman listesinin bir eksiği: yardımcıların en irisinden (eşitse sondakinden) biri çıkar; yalnız ilk tür kaldıysa null. */
export function seyrelt(enemies: Readonly<Record<string, number>>): Record<string, number> | null {
  const boy = (id: string) => (id.startsWith('kagit:') ? 2 : 'TSMLHG'.indexOf(getMonster(id).size ?? 'M'));
  const cikan = Object.keys(enemies).filter((id, i) => i > 0 || (enemies[id] ?? 0) > 1).reduce<string | null>((a, id) => (a === null || boy(id) >= boy(a) ? id : a), null);
  return cikan === null ? null : Object.fromEntries(Object.entries(enemies).map(([id, n]) => [id, id === cikan ? n - 1 : n] as const).filter(([, n]) => n > 0));
}
