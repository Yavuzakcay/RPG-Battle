/**
 * Görev AKIN: Game Master'sız savaş zincirinin üreteci. Tohumdan bir yolculuk güzergâhı kurar (`JourneyRoute`, koşu kipi); koşuyu
 * yolculuk motoru oynatır (`engine.ts`). Harita ve düşman her durakta rastgele, art arda aynı harita gelmez, bütçe durak durak
 * artar, son durak boss. Biyomu seçilen koşunun üreteci `akinBiyom.ts` (buradaki bütçeyle). Düşmanlar bölge karşılaşma üretecinden (`encounter.ts`). Sayılar `data/akin.json`. Saf; canavar verisi
 * yüklü olmalı (`loadMonsters`).
 */
import data from '../../data/akin.json';
import { getMonster } from '../data';
import { monsterEnv } from '../data/monsterEnv';
import { encounterBudget } from '../rules/budget';
import { seededRng, type Rng } from '../rules/dice';
import { crXp, regionEncounter, regionMonsters, type Region } from './encounter';
import type { Difficulty, JourneyRoute, JourneyStop } from './types';

export type AkinZorluk = Difficulty;
export type AkinUzunluk = 5 | 7;
export const AKIN_ZORLUKLAR: readonly AkinZorluk[] = ['kolay', 'normal', 'zor'];
export const AKIN_UZUNLUKLAR = data.uzunluklar as readonly AkinUzunluk[];

export interface AkinHarita { mapId: string; varyantlar: string[]; kapali?: string[] }
/** Karışık koşunun haritaları. */
export const AKIN_HARITALAR = data.haritalar as readonly AkinHarita[];
/** AKIN-BIYOM: biyomlarda kullanılanlarla birlikte bütün haritalar. */
export const AKIN_BUTUN_HARITALAR: readonly AkinHarita[] = [...AKIN_HARITALAR, ...data.ekHaritalar];
export const AKIN_BOSSLAR = data.bosslar as readonly string[];
interface Butce { ilk: number; son: number; boss: number }
const BUTCE = data.butce as Record<AkinZorluk, Butce>;

/** Haritada kapatılan mekanikler (`createMapBattle` `ruleToggles`). */
export const akinKapali = (mapId: string): Record<string, boolean> =>
  Object.fromEntries((AKIN_BUTUN_HARITALAR.find((h) => h.mapId === mapId)?.kapali ?? []).map((id) => [id, false]));

/** Durağın bütçe çarpanı (Moderate bütçesinin katı): boss'a dek doğrusal artar, boss ayrı. */
export function akinCarpani(zorluk: AkinZorluk, uzunluk: AkinUzunluk, i: number): number {
  const b = BUTCE[zorluk];
  const son = uzunluk - 1;
  const k = (data.uzunluk as Record<string, number>)[String(uzunluk)] ?? 1;
  return k * (i >= son ? b.boss : b.ilk + ((b.son - b.ilk) * i) / Math.max(1, son - 1));
}

/** Seviye → çarpan tablosu: arası doğrusal, uçların dışında uç değer; boş tablo 1. */
export function seviyeDegeri(tablo: Readonly<Record<string, number>>, level: number): number {
  const l = Object.entries(tablo).map(([k, v]) => [Number(k), v] as const).sort((a, b) => a[0] - b[0]);
  const ust = l.findIndex(([k]) => level <= k);
  if (ust <= 0) return (ust ? l[l.length - 1] : l[0])?.[1] ?? 1;
  const [a, b] = [l[ust - 1] as readonly [number, number], l[ust] as readonly [number, number]];
  return a[1] + ((b[1] - a[1]) * (level - a[0])) / (b[0] - a[0]);
}

/**
 * Seviyenin bütçe çarpanı, zorluk başına ayrı eğri (ölçülen seviyelerin arası doğrusal, sıçrama yok): SRD bütçesi yüksek seviyede
 * tek savaş için bile ağır, zincirde kaynak da taşınır. 3, 5, 9, 13 ve 17 ölçüldü (`npm run sim:akin`).
 */
export const akinSeviyeCarpani = (level: number, zorluk: AkinZorluk): number => seviyeDegeri(data.seviyeCarpani[zorluk], level);

export interface AkinSecim {
  uzunluk: AkinUzunluk;
  zorluk: AkinZorluk;
  /** Partinin seviyeleri. */
  levels: readonly number[];
  /** Canavarın gövdesine haritada yer var mı (uygulama katmanı verir; yoksa hepsi). */
  uygun?: (mapId: string, variantId: string) => (id: string) => boolean;
}

export const sec = <T>(list: readonly T[], rng: Rng): T => list[Math.min(list.length - 1, Math.floor(rng() * list.length))] as T;
export const bolge = (mapId: string, variantId: string): Region => ({ id: mapId, ad: { tr: mapId, en: mapId }, harita: { mapId, variantId }, carpan: 1 });
export const crSayi = (cr: string): number => (cr.includes('/') ? 1 / Number(cr.split('/')[1]) : Number(cr));

/** Haritanın canavarları bu bütçeye denk bir lider çıkarabiliyor mu (yüksek seviyede yalnız ufak yaratıklı haritalar elenir). */
function yeterli(h: AkinHarita, butce: number, level: number): boolean {
  const enCok = butce * 0.6;
  return regionMonsters(bolge(h.mapId, '')).filter((m) => m.crSayi <= level && crXp(m.cr) <= enCok && crXp(m.cr) >= enCok * 0.25).length >= 3;
}

/** Parti seviyesine ve boss bütçesine uyan bosslar; hiçbiri uymuyorsa bütçeyi aşmayan en güçlü üçü. */
export function uygunBosslar(butce: number, level: number): string[] {
  const p = data.bossPay;
  const list = AKIN_BOSSLAR.map((id) => ({ id, cr: getMonster(id).cr })).sort((a, b) => crXp(a.cr) - crXp(b.cr));
  const alti = list.filter((m) => crXp(m.cr) <= butce * p.enCok && crSayi(m.cr) <= level + p.crEk);
  const tam = alti.filter((m) => crXp(m.cr) >= butce * p.enAz);
  return (tam.length >= 3 ? tam : alti.length ? alti.slice(-3) : list.slice(0, 3)).map((m) => m.id);
}

/** Partinin ortalama seviyesi. */
export const partiSeviyesi = (levels: readonly number[]): number => Math.max(1, Math.round(levels.reduce((a, b) => a + b, 0) / Math.max(1, levels.length)));

/** Karışık koşunun güzergâhı: aynı tohum ve seçim aynı koşuyu verir. */
export function akinRotasi(s: AkinSecim, seed: number): JourneyRoute {
  const rng = seededRng(seed);
  const levels = [...s.levels];
  const level = partiSeviyesi(levels);
  const seviyeCarpani = akinSeviyeCarpani(level, s.zorluk);
  const moderate = encounterBudget(levels, 'moderate') * seviyeCarpani;
  const enCok = Math.min(data.enCokDusman.enCok, data.enCokDusman.taban + levels.length);
  const stops: JourneyStop[] = [];
  const oynanan: string[] = [];
  for (let i = 0; i < s.uzunluk; i++) {
    const multiplier = akinCarpani(s.zorluk, s.uzunluk, i);
    const butce = moderate * multiplier;
    const boss = i === s.uzunluk - 1 ? sec(uygunBosslar(butce, level), rng) : undefined;
    // Harita: koşuda oynanmamış olanlardan; boss'un ortam listesi varsa ona uyan.
    const yeni = AKIN_HARITALAR.filter((h) => !oynanan.includes(h.mapId));
    const ortam = boss ? monsterEnv(boss)?.ortam : undefined;
    const uyan = boss ? yeni.filter((h) => (!ortam || ortam.includes(h.mapId)) && (s.uygun?.(h.mapId, h.varyantlar[0] as string)(boss) ?? true)) : yeni.filter((h) => yeterli(h, butce, level));
    const h = sec(uyan.length ? uyan : yeni, rng);
    const variantId = (rng() < data.geceOrani ? h.varyantlar[1] : undefined) ?? (h.varyantlar[0] as string);
    const { enemies } = regionEncounter(bolge(h.mapId, variantId), levels, rng, { difficulty: 'moderate', multiplier, seviyeCarpani, rules: { enCok },
      ...(s.uygun ? { uygun: s.uygun(h.mapId, variantId) } : {}), ...(boss ? { lider: { id: boss, cr: getMonster(boss).cr } } : {}) });
    oynanan.push(h.mapId);
    stops.push({ id: `akin-${i + 1}`, kind: 'battle', name: { tr: h.mapId, en: h.mapId }, travelHours: i === 0 ? 0 : data.yolSaat,
      harita: { mapId: h.mapId, variantId }, enemies, ...(boss ? { boss } : {}) });
  }
  return { id: `akin:${s.zorluk}:${s.uzunluk}`, name: { tr: 'Akın', en: 'Onslaught' }, level, stops, kosu: { ...data.dinlenme } };
}
