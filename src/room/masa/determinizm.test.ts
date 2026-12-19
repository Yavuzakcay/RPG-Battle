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
import { hazirKarsilasma } from '../../app/hazirKarsilasma';
import { seededRng } from '../../rules/dice';
import { monsters } from '../../data';
import { planParticipants } from '../../app/setup';

/**
 * ODA-8 dilimlerinin savaş sırasındaki masa trafiği. 8a: özet paneli her komutta yeniden hesaplanır. 8b: Game Master
 * kurulumda hazır karşılaşma üretir ve yeniler (kendi zarıyla; savaşın zarına dokunmamalı).
 */
function masaTrafigi(kopyalar: readonly SavedCharacter[]): (s: Session) => void {
  let yenile = 0;
  return (s) => {
    masaOzeti([{ istemciId: 'A', ad: 'Ada', bagli: true, kopyalar }], s.state);
    if (s.state.map) hazirKarsilasma({ id: s.state.map.id, variantId: s.state.map.variantId }, kopyalar.map((c) => c.sheet.level), 'high', seededRng(++yenile), { multiHex: true });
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

  it('8b: hazır karşılaşma savaşa elle seçilen listeyle aynı girer', () => {
    const kopyalar = demoCharacters();
    const party = kopyalar.map((c) => ({ id: c.id, sheet: c.sheet }));
    const hazir = hazirKarsilasma({ id: 'buzul-acik', variantId: 'gunduz' }, kopyalar.map((c) => c.sheet.level), 'moderate', seededRng(3));
    // Seçici planı canavar listesinin sırasıyla kurar (`counts` kaynağından bağımsız): elle aynı adetler ters sırayla yazılsa da.
    const elle = Object.fromEntries(Object.entries(hazir.enemies).reverse());
    const plan = (counts: Record<string, number>) => ({ party, enemies: monsters.filter((m) => (counts[m.id] ?? 0) > 0).map((m) => ({ monster: m, count: counts[m.id] ?? 0 })), mapId: 'buzul-acik', variantId: 'gunduz' });
    expect(Object.keys(hazir.enemies).length).toBeGreaterThan(0);
    expect(JSON.stringify(planParticipants(plan(hazir.enemies)))).toBe(JSON.stringify(planParticipants(plan(elle))));
  });

  it('sürümler değişmedi (kural 157, kayıt 43, karakter kaydı 4)', () => {
    expect(CURRENT_RULES).toBe(157);
    expect(SAVE_VERSION).toBe(43);
    expect(CHARACTER_SAVE_VERSION).toBe(4);
  });
});
