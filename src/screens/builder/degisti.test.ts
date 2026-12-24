/** Görev DOKUNMA: sihirbazın "Kaydetmeden çıkılsın mı?" sorusu: hangi taslak değişmiş sayılır. */
import { describe, expect, it } from 'vitest';
import { newCharacter } from '../../rules/builder';
import { withSuggestions } from '../builderDefaults';
import { demoCharacters } from '../fixtures';
import { degisti } from './degisti';

describe('kaydedilmemiş değişiklik', () => {
  const c = demoCharacters()[0]!;
  it('dokunulmamış taslak (hazır önerilerle açılan yeni karakter dahil) değişmemiş', () => {
    const yeni = withSuggestions(newCharacter('y'), []);
    expect(degisti(yeni, structuredClone(yeni))).toBe(false);
    expect(degisti(c, structuredClone(c))).toBe(false);
  });
  it('ad, seviye, büyü ve hikâye değişikliği sayılır', () => {
    expect(degisti(c, { ...c, sheet: { ...c.sheet, name: `${c.sheet.name}x` } })).toBe(true);
    expect(degisti(c, { ...c, sheet: { ...c.sheet, level: c.sheet.level + 1 } })).toBe(true);
    expect(degisti(c, { ...c, sheet: { ...c.sheet, spellNames: (c.sheet.spellNames ?? []).slice(1) } })).toBe(true);
    expect(degisti(c, { ...c, hikaye: { gecmisHikayesi: 'Köyünden kaçtı.' } })).toBe(true);
  });
  it('sayfa yenilenince geri gelen taslak kaydedilmemiş sayılır (açılıştaki hâliyle aynı olsa da)', () => {
    expect(degisti(c, structuredClone(c), true)).toBe(true);
  });
  it('geri alınan değişiklik sayılmaz: alan sırası, boş alan ve boş hikâye', () => {
    const { name, ...kalan } = c.sheet;
    expect(degisti(c, { ...c, sheet: { ...kalan, name, lineageId: c.sheet.lineageId, feat: undefined } as never })).toBe(false);
    expect(degisti({ ...c, hikaye: undefined }, { ...c, hikaye: { notlar: ' ' } })).toBe(false);
  });
});
