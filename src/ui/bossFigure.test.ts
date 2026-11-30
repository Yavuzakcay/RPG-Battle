/**
 * MORA-DENGE-VE-AD (3. iş, yalnız görünüm): kırpılmış boss görsellerinin jeton ölçüsü veride (`data/token-sizes.json` `bossFigur`).
 * Liste `data/boss-gorsel.json` `ana` dosyalarıyla aynı, oran görselin kaydedilen boyutundan; figür kutusu karakter jetonlarının ölçü kuralında.
 */
import { describe, expect, it } from 'vitest';
import sizes from '../../data/token-sizes.json';
import gorsel from '../../data/boss-gorsel.json';
import { bossFigure } from './tokenSize';

const ANA = (gorsel as unknown as { ana: Record<string, { dosya: string | null; boyut: [number, number] }> }).ana;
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
});
