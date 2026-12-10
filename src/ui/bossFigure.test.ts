/**
 * MORA-DENGE-VE-AD (3. iş, yalnız görünüm): kırpılmış boss görsellerinin jeton ölçüsü veride (`data/token-sizes.json` `bossFigur`).
 * Liste `data/boss-gorsel.json` `ana` dosyalarıyla aynı, oran görselin kaydedilen boyutundan; figür kutusu karakter jetonlarının ölçü kuralında.
 * DELTA-GORSEL: geniş (≈2:1) Delta hattı görselleri de listede (`mucevher` + `kadimEjderha` `hat: delta`; veri bilerek genişledi) ve
 * jeton ölçeği `figurOlcek` çarpanıyla.
 */
import { describe, expect, it } from 'vitest';
import sizes from '../../data/token-sizes.json';
import gorsel from '../../data/boss-gorsel.json';
import { bossFigure, tokenScale } from './tokenSize';

type Kayit = { dosya: string | null; boyut: [number, number]; hat?: string; bagli?: boolean };
const G = gorsel as unknown as { ana: Record<string, Kayit>; mucevher: Record<string, Kayit>; kadimEjderha: Record<string, Kayit> };
const DELTA = [...Object.values(G.mucevher), ...Object.values(G.kadimEjderha).filter((e) => e.bagli)].filter((e) => e.hat === 'delta');
const ANA: Record<string, Kayit> = { ...G.ana, ...Object.fromEntries(DELTA.map((e) => [e.dosya as string, e])) };
const FIG = (sizes as unknown as { bossFigur: { ust: number; alt: number; oran: Record<string, number> } }).bossFigur;

describe('boss figür ölçüsü', () => {
  it('ana boss görsellerinin hepsi listede, oran kayıtlı boyuttan', () => {
    const files = Object.values(ANA).flatMap((e) => (e.dosya ? [e] : []));
    expect(Object.keys(FIG.oran).sort()).toEqual(files.map((e) => e.dosya).sort());
    for (const e of files) expect(FIG.oran[e.dosya as string]).toBeCloseTo(e.boyut[0] / e.boyut[1], 2);
  });
  it('figür kutusu jetonun içinde; listede olmayan görsel tam kutu (null)', () => {
    expect(FIG.ust).toBeGreaterThan(0);
    expect(FIG.alt).toBeLessThanOrEqual(1);
    expect(FIG.alt).toBeGreaterThan(FIG.ust);
    expect(bossFigure('boss/mora.webp')?.oran).toBeCloseTo(0.736, 3);
    expect(bossFigure('characters/elf-male-wizard.webp')).toBeNull();
    expect(bossFigure(null)).toBeNull();
  });
  it('Delta hattı: dört evre geniş figür, ölçek boyut sınıfı × figurOlcek', () => {
    expect(DELTA.map((e) => e.dosya).sort()).toEqual(['boss/deltadrake.webp', 'boss/deltawyrm.webp', 'boss/deltlet.webp', 'boss/deltyr.webp']);
    const OL = (sizes as unknown as { figurOlcek: Record<string, number> }).figurOlcek;
    const boy = { 'boss/deltlet.webp': 'M', 'boss/deltyr.webp': 'L', 'boss/deltadrake.webp': 'H', 'boss/deltawyrm.webp': 'G' } as const;
    for (const [src, size] of Object.entries(boy)) {
      expect(bossFigure(src), src).not.toBeNull();
      expect(tokenScale({ side: 'enemies', size, avatar: { src } }), src).toBeCloseTo(sizes.scale[size] * (OL[src] as number), 5);
    }
    expect(tokenScale({ side: 'enemies', size: 'H', avatar: { src: 'boss/omegadrake.webp' } })).toBe(2);
  });
});
