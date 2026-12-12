/** Kuyruk 43b: Volkan boss listesi (Normal) gerçek Volkan senaryosunun 5. seviye listesine bağlı. */
import { describe, expect, it } from 'vitest';
import boss from '../../data/sim-boss.json';
import scen from '../../data/sim-senaryolar.json';
import mon from '../../data/monsters.json';

describe('Kuyruk 43b: boss listeleri', () => {
  it('Volkan Normal listesi volkan-ejder senaryosunun 5. seviye listesiyle aynı', () => {
    const b = (boss.bosslar as unknown as Array<{ id: string; senaryo: string; seviye: number; normal: Record<string, number> }>).find((x) => x.id === 'volkan')!;
    const s = (scen.scenarios as unknown as Array<{ id: string; enemies: Record<string, Record<string, number>> }>).find((x) => x.id === b.senaryo)!;
    expect(s.enemies[String(b.seviye)]).toEqual(b.normal);
  });
});

describe('RENKLI-KADIM-DENGE: SRD renkli/metalik ejderha boss satırları', () => {
  type Row = { id: string; senaryo: string; seviye: number; normal: Record<string, number>; kolay: Record<string, number>; kolaySenaryo?: string; kolaySeviye?: number; aile?: string; evre?: number; renkli?: boolean };
  const rows = (boss.bosslar as unknown as Row[]).filter((b) => b.renkli);
  const scenIds = new Set((scen.scenarios as unknown as Array<{ id: string }>).map((s) => s.id));
  const srdCr = new Map((mon as unknown as Array<{ id: string; cr: string | number }>).map((m) => [m.id, m.cr]));
  it('10 aile × 4 evre; her satırda ejderhanın kendisi, eşlikçi aynı aileden, senaryo var, seviye evreyle artar', () => {
    expect(rows).toHaveLength(40);
    const aileler = new Set(rows.map((r) => r.aile));
    expect(aileler.size).toBe(10);
    for (const a of aileler) {
      const ev = rows.filter((r) => r.aile === a).sort((x, y) => x.evre! - y.evre!);
      expect(ev.map((r) => r.evre)).toEqual([1, 2, 3, 4]);
      for (let i = 1; i < 4; i++) expect(ev[i]!.seviye).toBeGreaterThan(ev[i - 1]!.seviye);
    }
    for (const r of rows) {
      expect(scenIds.has(r.senaryo)).toBe(true);
      expect(r.normal[r.id]).toBeGreaterThanOrEqual(1);
      // RENKLI-KADIM-DENGE-2: Kolay liste ayarlı (eşlikçi, kolay harita ya da parti seviyesi +1); ejderhanın kendisi var.
      expect(r.kolay[r.id]).toBeGreaterThanOrEqual(1);
      // Kolay haritası ve parti seviyesi (varsa): senaryo var, seviye satırınkinden düşük değil ve sınırı aşmıyor.
      if (r.kolaySenaryo) expect(scenIds.has(r.kolaySenaryo)).toBe(true);
      if (r.kolaySeviye) expect(r.kolaySeviye).toBeGreaterThan(r.seviye);
      if (r.kolaySeviye) expect(r.kolaySeviye).toBeLessThanOrEqual(20);
      // Eşlikçiler aynı ailenin ejderhaları (yeni canavar ya da mekanik yok). DENGE-SIFIR (yorum): Yavru evresinde ince ayar için
      // ejderha olmayan SRD yaratığı da olabilir: CR ≤ 1/2, en çok 2 (harita/sayı adımları %15–30 sıçrıyor; DECISIONS.md DENGE-SIFIR).
      for (const l of [r.normal, r.kolay]) for (const [k, n] of Object.entries(l)) {
        if (k.includes('dragon')) { expect(k.includes(r.aile!), `${r.id} ${k}`).toBe(true); continue; }
        expect(r.evre, `${r.id} ${k}`).toBe(1);
        expect(n, `${r.id} ${k}`).toBeLessThanOrEqual(2);
        expect(['0', '1/8', '1/4', '1/2']).toContain(String(srdCr.get(k)));
      }
    }
  });
});
