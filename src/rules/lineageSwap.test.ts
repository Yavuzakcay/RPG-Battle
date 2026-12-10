// Görev YAKINDA-SIFIR: High Elf soy cantrip'ini (Prestidigitation) Wizard listesinden başka bir cantrip'le değiştirir.
import { describe, expect, it } from 'vitest';
import { lineageSpells, lineageSwapKey, lineageSwapOptions } from './lineage';
import { races } from '../data';

describe('soy cantrip değişimi', () => {
  const hi = races.find((r) => r.id === 'elf')?.lineages?.find((l) => l.id === 'high-elf');
  const swap = hi?.spells?.find((s) => s.degistir);
  it('High Elf Prestidigitation değiştirilebilir, seçenekler Wizard cantrip listesinden', () => {
    expect(swap?.name).toBe('Prestidigitation');
    const opts = lineageSwapOptions('Wiz');
    expect(opts).toContain('Fire Bolt');
    expect(opts.every((x) => x !== '')).toBe(true);
  });
  it('seçim karakter sayfasında soy büyüsünün yerine geçer', () => {
    const base = { raceId: 'elf', lineageId: 'high-elf', level: 1 } as Parameters<typeof lineageSpells>[0];
    expect(lineageSpells(base)).toContain('Prestidigitation');
    const key = lineageSwapKey('elf', 'high-elf', 'Prestidigitation');
    const chosen = lineageSpells({ ...base, featureChoices: { [key]: 'Fire Bolt' } } as Parameters<typeof lineageSpells>[0]);
    expect(chosen).toContain('Fire Bolt');
    expect(chosen).not.toContain('Prestidigitation');
  });
});
