/**
 * Görev GEM-TAM Faz 1 (E4): Carrier's Imprint. Mücevher yumurtasının çatlayacağı hat, Taşıyıcı'nın hizalanmasından (iki eksen
 * ±100, `src/rules/alignment.ts`) ve en çok attığı yetenek/beceri zarlarından. Tablo `data/gem-yumurta.json`. Saf ve deterministik.
 *
 * Puan = hizalanma yakınlığı (1 − uzaklık / en büyük uzaklık) + zar payı (hattın baskın niteliklerine düşen zarların ağırlıklı
 * oranı; beceri zarı kendi niteliğine sayılır). Eşitlikte yalnız beceri zarlarının payı, o da eşitse tablo sırası.
 *
 * Bağlanma noktası (Serüven/arayüz yok): yumurta çatlarken `gemEggLine(karakter.hizalanma, sayac)`; müttefik/binek ejderhanın
 * kurtarma DC'si `gemCompanionDc` (düşman sürümünde kayıttaki sabit DC). DECISIONS.md GEM-TAM-1.
 */
import data from '../../data/gem-yumurta.json';
import { SKILLS, type Skill } from './skills';
import type { Ability } from './abilities';

export type GemLineId = 'sigma' | 'omega' | 'delta' | 'alpha' | 'gamma';
export interface GemEggCounts { yetenek?: Partial<Record<Ability, number>>; beceri?: Partial<Record<Skill, number>> }
interface LineRow { hizalanma: { duzen: number; iyilik: number }; yetenekler: Partial<Record<Ability, number>> }
const D = data as unknown as { sira: GemLineId[]; hatlar: Record<GemLineId, LineRow> };
const MAX_DIST = Math.hypot(200, 200);

/** Zarların hattın baskın niteliklerine düşen ağırlıklı payı (0–1). */
function share(row: LineRow, byAbility: Partial<Record<Ability, number>>): number {
  const total = Object.values(byAbility).reduce((n, v) => n + (v ?? 0), 0);
  if (total <= 0) return 0;
  const w = Object.entries(row.yetenekler).reduce((n, [ab, k]) => n + (byAbility[ab as Ability] ?? 0) * (k ?? 0), 0);
  return w / total;
}

/** Hat başına puanlar (test ve açıklama için). */
export function gemEggScores(align: { duzen: number; iyilik: number }, counts: GemEggCounts): Array<{ hat: GemLineId; puan: number; beceri: number }> {
  const all: Partial<Record<Ability, number>> = { ...(counts.yetenek ?? {}) };
  const skillOnly: Partial<Record<Ability, number>> = {};
  for (const [sk, n] of Object.entries(counts.beceri ?? {})) {
    const ab = SKILLS[sk as Skill]?.ability;
    if (!ab || !n) continue;
    all[ab] = (all[ab] ?? 0) + n;
    skillOnly[ab] = (skillOnly[ab] ?? 0) + n;
  }
  return D.sira.map((hat) => {
    const row = D.hatlar[hat];
    const yakin = 1 - Math.hypot(align.duzen - row.hizalanma.duzen, align.iyilik - row.hizalanma.iyilik) / MAX_DIST;
    return { hat, puan: yakin + share(row, all), beceri: share(row, skillOnly) };
  });
}

/** Yumurtanın hattı. */
export function gemEggLine(align: { duzen: number; iyilik: number }, counts: GemEggCounts): GemLineId {
  const eps = 1e-9;
  const s = gemEggScores(align, counts);
  let best = s[0]!;
  for (const x of s.slice(1)) {
    if (x.puan > best.puan + eps || (Math.abs(x.puan - best.puan) <= eps && x.beceri > best.beceri + eps)) best = x;
  }
  return best.hat;
}

/** Müttefik/binek ejderhanın kurtarma DC'si: 8 + yeterlilik + Taşıyıcı'nın hattın baskın nitelikleri arasındaki en yüksek değiştiricisi. */
export function gemCompanionDc(hat: GemLineId, proficiency: number, scores: Record<Ability, number>): number {
  const mods = Object.keys(D.hatlar[hat].yetenekler).map((ab) => Math.floor(((scores[ab as Ability] ?? 10) - 10) / 2));
  return 8 + proficiency + Math.max(...mods);
}
