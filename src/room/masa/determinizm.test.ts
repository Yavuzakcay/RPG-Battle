/**
 * Görev ODA-8 (§11.14): masa araçları savaşı değiştirmez. Aynı tohumla iki koşu: masa araçları kapalı ve açık (her
 * komuttan sonra masa trafiği). Olay listesi, son durum ve replay sonucu eşit; kural, kayıt ve karakter kayıt sürümleri
 * sabit. Her ODA-8 dilimi kendi trafiğini `masaTrafigi`'ne ekler.
 */
import { describe, it, expect } from 'vitest';
import { demoCharacters } from '../../screens/fixtures';
import { replay } from '../../battle';
import { CURRENT_RULES } from '../../battle/ruleVersion';
import { SAVE_VERSION } from '../../app/battleSave';
import { CHARACTER_SAVE_VERSION } from '../../app/storage';
import type { Session } from '../../ui/session';
import type { SavedCharacter } from '../../rules/builder';
import { masaSavasi } from './masaSavas';
import { masaOzeti } from './ozet';

/** ODA-8 dilimlerinin savaş sırasındaki masa trafiği (8a: özet paneli her komutta yeniden hesaplanır). */
function masaTrafigi(kopyalar: readonly SavedCharacter[]): (s: Session) => void {
  return (s) => {
    masaOzeti([{ istemciId: 'A', ad: 'Ada', bagli: true, kopyalar }], s.state);
  };
}

describe('ODA-8: masa araçları savaşa dokunmaz', () => {
  it.each([7, 21])('tohum %i: açık/kapalı aynı olaylar, durum ve replay', (tohum) => {
    const kopyalar = demoCharacters();
    const kapali = masaSavasi(kopyalar, () => {}, 60, tohum);
    const acik = masaSavasi(kopyalar, masaTrafigi(kopyalar), 60, tohum);
    expect(JSON.stringify(acik.events)).toBe(JSON.stringify(kapali.events));
    expect(JSON.stringify(acik.state)).toBe(JSON.stringify(kapali.state));
    expect(JSON.stringify(replay(acik.events))).toBe(JSON.stringify(kapali.state));
  });

  it('sürümler değişmedi (kural 157, kayıt 43, karakter kaydı 4)', () => {
    expect(CURRENT_RULES).toBe(157);
    expect(SAVE_VERSION).toBe(43);
    expect(CHARACTER_SAVE_VERSION).toBe(4);
  });
});
