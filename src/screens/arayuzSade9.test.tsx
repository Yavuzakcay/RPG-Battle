/**
 * ARAYUZ-SADE-9 (plan S13): Donanım adımı sadeleştirmesi, yalnız arayüz. Taşıma çubuğu yalnız sınıra %75'ten yakınken;
 * zırhta açıkta yalnız seçili kart (+ kalkan), tür düğmeleri ve kartlar "Zırhı değiştir" katında; Yuvalar 1. seviyede ve taş
 * takılı değilken katlı. Seçim, kayıt ve hesap aynı; Kaydet soluk (disabled) olmaz.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Builder } from './Builder';
import { carryNear } from './builder/Equipment';
import { newCharacter, switchClass, type SavedCharacter } from '../rules/builder';
import { carryLoad } from '../rules/carry';
import { withSuggestions } from './builderDefaults';

const html = (c: SavedCharacter) =>
  renderToStaticMarkup(<Builder initial={c} onSave={() => {}} onCancel={() => {}} step="equipment" />);
const fresh = (classId: string, level = 1, patch: Partial<SavedCharacter['sheet']> = {}): SavedCharacter => {
  const c = newCharacter('sade9');
  const w = withSuggestions({ ...c, sheet: { ...c.sheet, classId, level, baseScores: switchClass(c, classId, { baseScores: undefined }).sheet.baseScores } });
  return { ...w, sheet: { ...w.sheet, ...patch } };
};
/** `<details class="wiz-fold <cls>"…>`'ın açık olup olmadığı. */
const foldOpen = (m: string, cls: string): boolean => {
  const i = m.indexOf(`wiz-fold ${cls}`);
  expect(i, cls).toBeGreaterThan(-1);
  return /^[^>]*\bopen=""/.test(m.slice(i));
};

describe('ARAYUZ-SADE-9 Donanım adımı', () => {
  it('önerilen kit hazır: açıkta seçili zırh kartı ve Kalkan; tür düğmeleri ve kartlar katlı "Zırhı değiştir" içinde', () => {
    const c = fresh('fighter');
    const m = html(c);
    const now = m.slice(m.indexOf('eq-armor-now'), m.indexOf('eq-armor-change'));
    expect(now).toContain(`<b>${c.sheet.armorName}</b>`);
    expect(now).toContain('>Kalkan<');
    expect(now).not.toContain('role="radiogroup"');
    expect(foldOpen(m, 'eq-armor-change')).toBe(false);
    expect(m).toContain('>Zırhı değiştir<');
    const fold = m.slice(m.indexOf('eq-armor-change'));
    expect(fold).toContain('aria-label="Zırh"');
    expect(fold).toContain('>Hafif<');
    expect(fold).toContain('>Ağır<');
  });
  it('taşıma çubuğu yalnız %75 ve üstünde (ya da yük kademesi değişince), kural kapalıyken hiç', () => {
    const light = fresh('fighter');
    expect(html(light)).not.toContain('carry-bar');
    const L = carryLoad(light.sheet, 'srd');
    expect(carryNear({ ...L, weight: L.capacity * 0.74 }, 'srd')).toBe(false);
    expect(carryNear({ ...L, weight: L.capacity * 0.75 }, 'srd')).toBe(true);
    expect(carryNear({ ...L, level: 'encumbered' }, 'tiered')).toBe(true);
    expect(carryNear({ ...L, weight: L.capacity * 2, level: 'ok' }, 'off')).toBe(false);
    const heavy = fresh('fighter', 1, { baseScores: { str: 8, dex: 15, con: 14, int: 10, wis: 13, cha: 12 }, armorName: 'Plate Armor', shield: true,
      weapons: [{ name: 'Greataxe' }, { name: 'Maul' }, { name: 'Halberd' }, { name: 'Heavy crossbow' }, { name: 'Greatclub' }, { name: 'Pike' }] });
    expect(html(heavy)).toContain('carry-bar');
  });
  it('Yuvalar 1. seviyede ve taş yokken katlı; taş takılıysa ya da 2+ seviyede yuvalı eşya varsa açık', () => {
    expect(foldOpen(html(fresh('fighter')), 'eq-sockets')).toBe(false);
    expect(foldOpen(html(fresh('fighter', 3)), 'eq-sockets')).toBe(true);
    expect(foldOpen(html(fresh('fighter', 1, { yuvalar: { $armor: ['awakened-elemental-stone-fire'] } })), 'eq-sockets')).toBe(true);
  });
  it('SADE-KAPANIS: yuvaya konacak eşya yoksa her seviyede katlı ("Yuva yok" açıkta görünmez)', () => {
    for (const lv of [1, 3, 12]) {
      const m = html(fresh('fighter', lv, { armorName: '', shield: false, itemNames: [] }));
      expect(foldOpen(m, 'eq-sockets'), `seviye ${lv}`).toBe(false);
    }
  });
  it('Kaydet soluk değil (SD3); İngilizce arayüz metni çiftli', async () => {
    const m = html(fresh('fighter'));
    expect(m).not.toMatch(/<button[^>]*disabled[^>]*>Kaydet</);
    const { en } = await import('../i18n/strings.en');
    expect(en.builder.wiz.changeArmor).toBe('Change armor');
  });
});
