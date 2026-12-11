/**
 * Görev YAKINDA-SIFIR Tur 5: oluşturucu Donanım adımında Mühür Taşı yuvası ve çerçeve seçicileri (`src/rules/sigilSlot.ts`).
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Builder } from './Builder';
import { newCharacter, type SavedCharacter } from '../rules/builder';

const html = (c: SavedCharacter) => renderToStaticMarkup(<Builder initial={c} onSave={() => {}} onCancel={() => {}} step="equipment" />);
const withItems = (itemNames: string[], extra: Partial<SavedCharacter['sheet']> = {}): SavedCharacter => {
  const c = newCharacter('muhur');
  return { ...c, sheet: { ...c.sheet, classId: 'fighter', level: 5, weapons: [{ name: 'Longsword' }], itemNames, ...extra } };
};

describe('Donanım: Mühür Taşı yuvası', () => {
  it('taşta yuva seçicisi (varsayılan tılsım); silah yuvasında silah bağı; çerçevede taş seçicisi', () => {
    const m = html(withItems(['Ember Sigil Stone', 'Mounting of Power']));
    expect(m).toContain('sigil-slot');
    expect(m).toContain('Tılsım yuvası');
    expect(m).toContain('sigil-frame');
    const tilsim = (m.match(/bound-weapon/g) ?? []).length;
    const silah = html(withItems(['Ember Sigil Stone', 'Mounting of Power'], { muhurYuva: { 'Ember Sigil Stone': 'silah' } }));
    // Silah yuvasında taşın silah bağı seçicisi de görünür.
    expect((silah.match(/bound-weapon/g) ?? []).length).toBeGreaterThan(tilsim);
    expect(html(withItems(['Mounting of Power']))).toContain('Mühür Taşı yok');
  });
});
