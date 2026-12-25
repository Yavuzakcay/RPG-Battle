/**
 * Denge turu (2026-11-03): bölge karşılaşma üreteci. Saf; zar `rng` ile. Varsayılanlar `data/bolge-karsilasma.json`
 * (K47 serbest gezinti karşılaşmaları bunu okuyacak). Düşmanlar bölge haritasının ortam listesinden
 * (`data/monster-ortamlari.json`), SRD 5.2.1 XP bütçesiyle (`data/butce.json`) seçilir:
 * 1. Lider: CR ≤ seviye + `liderCrEk`, XP ≤ bütçe × `liderPay`; en yüksek XP'li üç adaydan biri.
 * 2. Yardımcılar: XP'si liderin en az 1/`yardimciOran`'ı, kalan bütçeye sığan türler; toplam en çok `enCok` düşman,
 *    en çok `efsaneviEnCok` efsanevi canavar. Bütçe seviyeye göre `seviyeCarpani` ile çarpılır (yoksa 1).
 * URETEC-GARGANTUAN: karşılaşmada en çok `gargantuanEnCok` (1) Gargantuan; `uygun` verilirse (Serüven: haritada gövdeye yer)
 *    havuz ondan geçmeyeni seçmez.
 */
import data from '../../data/bolge-karsilasma.json';
import butce from '../../data/butce.json';
import { MONSTER_ENVS, type MonsterEnv } from '../data/monsterEnv';
import { getMonster } from '../data';
import { encounterBudget, type EncounterDifficulty } from '../rules/budget';
import type { Rng } from '../rules/dice';

export interface Region {
  id: string;
  ad: { tr: string; en: string };
  harita: { mapId: string; variantId: string };
  /** Bölge zorluk çarpanı (bütçe × çarpan). */
  carpan: number;
}
interface Rules { liderCrEk: number; enCok: number; yardimciOran: number; altSinir: number; liderPay: number; efsaneviEnCok: number; gargantuanEnCok: number }

export const REGIONS: readonly Region[] = data.bolgeler as Region[];
export const ENCOUNTER_RULES: Rules = data.kurallar;
export const DEFAULT_DIFFICULTY = data.zorluk as EncounterDifficulty;
const CR_XP = butce.crXp as Record<string, number>;
const EXCLUDED = new Set<string>(data.haric);
const EXCLUDED_THEMES = new Set<string>(data.haricTema);

/** SRD XP'si (CR dizgisinden; bilinmeyen 0). */
export const crXp = (cr: string): number => CR_XP[cr] ?? 0;

const LEVEL_MULT = (data as { seviyeCarpani?: Record<string, number> }).seviyeCarpani ?? {};

/** Efsanevi eylemli canavar mı (SRD "Legendary Actions"; canavar verisi yüklü olmalı). */
export function isLegendary(id: string): boolean {
  try { return (getMonster(id).unsupported ?? []).some((u: string) => u.startsWith('Legendary Actions')); } catch { return false; }
}

/** Gargantuan canavar mı (canavar verisi yüklü olmalı; bilinmeyen değil). */
export function isGargantuan(id: string): boolean {
  try { return getMonster(id).size === 'G'; } catch { return false; }
}

/** Seviye bütçe çarpanı (`seviyeCarpani`; yoksa 1). */
export const levelMultiplier = (level: number): number => LEVEL_MULT[String(level)] ?? 1;

export const regionById = (id: string): Region | undefined => REGIONS.find((r) => r.id === id);

/** Bu haritalardan birinin ortamına uyan canavarlar (XP'ye göre artan); `liste` verilmezse SRD ortam tablosu. */
export function ortamCanavarlari(mapIds: readonly string[], liste: readonly MonsterEnv[] = MONSTER_ENVS): MonsterEnv[] {
  return liste.filter((m) => m.ortam.some((o) => mapIds.includes(o)) && crXp(m.cr) > 0 && !EXCLUDED.has(m.id) && !EXCLUDED_THEMES.has(m.tema)).sort((a, b) => crXp(a.cr) - crXp(b.cr));
}

/** Bölge haritasına uyan canavarlar (XP'ye göre artan). */
export const regionMonsters = (region: Region): MonsterEnv[] => ortamCanavarlari([region.harita.mapId]);

export interface Encounter {
  enemies: Record<string, number>;
  /** Bütçe (çarpanlı) ve harcanan XP. */
  budget: number;
  xp: number;
}

const pick = <T>(list: readonly T[], rng: Rng): T => list[Math.min(list.length - 1, Math.floor(rng() * list.length))] as T;

/** Bölge ve parti seviyeleri için karşılaşma. `multiplier` bölgenin çarpanının üstüne (ölçüm için). */
export function regionEncounter(region: Region, levels: number[], rng: Rng, opts: { difficulty?: EncounterDifficulty; multiplier?: number; /** Görev AKIN: seviye çarpanı `levelMultiplier` yerine. */ seviyeCarpani?: number; rules?: Partial<Rules>; uygun?: (id: string) => boolean;
  /** Görev AKIN: lider verilirse (boss durağı) seçilmez; yardımcılar kalan bütçeden. */ lider?: Pick<MonsterEnv, 'id' | 'cr'>;
  /** AKIN-BIYOM: havuz haritanın ortamı yerine bu liste (`ortamCanavarlari`). */ havuz?: readonly MonsterEnv[]; /** AKIN-BIYOM: lider olabilir mi. */ liderOlur?: (id: string) => boolean } = {}): Encounter {
  const rules = { ...ENCOUNTER_RULES, ...opts.rules };
  const level = Math.max(1, Math.round(levels.reduce((a, b) => a + b, 0) / Math.max(1, levels.length)));
  const budget = Math.round(encounterBudget(levels, opts.difficulty ?? DEFAULT_DIFFICULTY) * region.carpan * (opts.seviyeCarpani ?? levelMultiplier(level)) * (opts.multiplier ?? 1));
  const havuz = opts.havuz ?? regionMonsters(region);
  const pool = opts.uygun ? havuz.filter((m) => opts.uygun?.(m.id)) : havuz;
  const liderOlur = (m: MonsterEnv) => opts.liderOlur?.(m.id) ?? true;
  if (pool.length === 0 && !opts.lider) return { enemies: {}, budget, xp: 0 };
  const leaders = pool.filter((m) => m.crSayi <= level + rules.liderCrEk && crXp(m.cr) <= budget * rules.liderPay && liderOlur(m));
  const top = leaders.slice(-3);
  const leader = opts.lider ?? (top.length > 0 ? pick(top, rng) : (pool.find(liderOlur) ?? pool[0] as MonsterEnv));
  const enemies: Record<string, number> = { [leader.id]: 1 };
  let left = budget - crXp(leader.cr);
  let count = 1;
  let legendary = isLegendary(leader.id) ? 1 : 0;
  let gargantuan = isGargantuan(leader.id) ? 1 : 0;
  const floor = crXp(leader.cr) / rules.yardimciOran;
  // Yardımcılar: önce büyük türler (en çok iki tür), sonra kalan bütçe.
  for (let kinds = 0; kinds < 3 && count < rules.enCok; kinds++) {
    const fits = pool.filter((m) => m.id !== opts.lider?.id && crXp(m.cr) >= floor && crXp(m.cr) <= left && m.crSayi <= level + rules.liderCrEk && (legendary < rules.efsaneviEnCok || !isLegendary(m.id)) && (gargantuan < rules.gargantuanEnCok || !isGargantuan(m.id)));
    if (fits.length === 0) break;
    // Kalan yuvaları dolduracak kadar büyük olanlardan seç (çok sayıda ufak yaratık yerine).
    const slots = rules.enCok - count;
    const big = fits.filter((m) => crXp(m.cr) * slots >= left * 0.5);
    const kind = pick(big.length > 0 ? big.slice(-4) : fits.slice(-4), rng);
    const n = Math.max(1, Math.min(slots, Math.floor(left / crXp(kind.cr)), 3, isLegendary(kind.id) ? rules.efsaneviEnCok - legendary : 3, isGargantuan(kind.id) ? rules.gargantuanEnCok - gargantuan : 3));
    if (isLegendary(kind.id)) legendary += n;
    if (isGargantuan(kind.id)) gargantuan += n;
    enemies[kind.id] = (enemies[kind.id] ?? 0) + n;
    left -= n * crXp(kind.cr);
    count += n;
  }
  return { enemies, budget, xp: budget - left };
}
