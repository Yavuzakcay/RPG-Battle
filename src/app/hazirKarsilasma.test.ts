import { describe, it, expect } from 'vitest';
import { hazirBolge, hazirKarsilasma, hazirUygun } from './hazirKarsilasma';
import { ENCOUNTER_RULES } from '../journey/encounter';
import { seededRng } from '../rules/dice';
import { getMonster } from '../data';
import { maps } from '../map/maps';

const BUZUL = { id: 'buzul-acik', variantId: 'gunduz' };

describe('ODA-8b hazır karşılaşma', () => {
  it('kayıtlı bölge haritası çarpanıyla, kayıtsız harita sözde bölge (çarpan 1)', () => {
    expect(hazirBolge('buzul-acik', 'gunduz').id).toBe('buzul');
    const b = hazirBolge('orman-kemik-acikligi', 'gunduz');
    expect(b).toEqual({ id: 'orman-kemik-acikligi', ad: { tr: 'orman-kemik-acikligi', en: 'orman-kemik-acikligi' }, harita: { mapId: 'orman-kemik-acikligi', variantId: 'gunduz' }, carpan: 1 });
  });

  it('aynı tohum aynı liste; düşmanlar gerçek canavar, en çok 6, XP bütçeyi aşmaz', () => {
    const a = hazirKarsilasma(BUZUL, [3, 3, 3, 3], 'moderate', seededRng(5));
    const b = hazirKarsilasma(BUZUL, [3, 3, 3, 3], 'moderate', seededRng(5));
    expect(a).toEqual(b);
    const n = Object.values(a.enemies).reduce((x, y) => x + y, 0);
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(ENCOUNTER_RULES.enCok);
    for (const id of Object.keys(a.enemies)) expect(() => getMonster(id)).not.toThrow();
    expect(a.xp).toBeLessThanOrEqual(a.budget);
  });

  it('zorluk arttıkça bütçe artar', () => {
    const [l, m, h] = (['low', 'moderate', 'high'] as const).map((d) => hazirKarsilasma(BUZUL, [5, 5, 5, 5], d, seededRng(1)).budget);
    expect(l).toBeLessThan(m!);
    expect(m).toBeLessThan(h!);
  });

  it('parti boşsa liste boş', () => {
    expect(hazirKarsilasma(BUZUL, [], 'high', seededRng(1)).enemies).toEqual({});
  });

  it('Gargantuan süzgeci seçicininkiyle aynı: çok altıgen açıkken küçük haritada yok, kapalıyken serbest', () => {
    const small = maps.find((m) => (m.size?.cols ?? 15) <= 15 && (m.hexFeet ?? 5) === 5);
    expect(small).toBeTruthy();
    const map = { id: small!.id, variantId: small!.variants[0]!.id, ...(small!.size ? { size: small!.size } : {}) };
    expect(hazirUygun(map, true)('tarrasque')).toBe(false);
    expect(hazirUygun(map, false)('tarrasque')).toBe(true);
    expect(hazirUygun(map, true)('wolf')).toBe(true);
    expect(hazirUygun(map, true)('olmayan-canavar')).toBe(false);
  });
});
