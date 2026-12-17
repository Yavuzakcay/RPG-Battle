/**
 * Görev YENILENME-151 (kural sürümü 151, SRD 5.2.1): ateş/asit hasarının yenilenmeyi bir tur kesmesi yalnız Troll ve Troll Limb'de
 * (aynı liste `data/yenilenme.json`); Oni, Shield Guardian, Lighty, Lightaur ateş/asitten etkilenmez. 150 ve altı eski davranış.
 */
import { describe, expect, it } from 'vitest';
import { combatantFromMonster } from './create';
import { damageEffects } from './damage-effects';
import { getMonster } from '../data';
import { scripted } from './fixtures';
import { regenWarning } from './encounterWarn';
import { YENILENME151_VERSION } from './yenilenmeSurum';

/** Yaşayan canavara az ateş hasarı: yenilenme kesildi mi (`regen_blocked`). */
const kesilir = (id: string, kuralSurumu: number, type = 'fire'): boolean => {
  const c = combatantFromMonster(getMonster(id), { id: 'm1', kuralSurumu });
  expect(c.regeneration).toBeGreaterThan(0);
  const r = damageEffects(c, 3, type, false, scripted());
  expect(r.hpAfter).toBeGreaterThan(0);
  return r.effects.some((e) => e.kind === 'regen_blocked');
};

describe('YENILENME-151: ateş/asit yalnız Troll ailesinin yenilenmesini keser', () => {
  it('sürüm sabiti 151', () => expect(YENILENME151_VERSION).toBe(151));
  it.each(['troll', 'troll-limb'])('%s 151+ da ateş ve asitle kesilir', (id) => {
    expect(kesilir(id, 151, 'fire')).toBe(true);
    expect(kesilir(id, 151, 'acid')).toBe(true);
    expect(kesilir(id, 151, 'cold')).toBe(false);
  });
  it.each(['oni', 'shield-guardian', 'lighty', 'lightaur'])('%s 151+ da kesilmez, 150\'de eski davranışla kesilir', (id) => {
    expect(kesilir(id, 151, 'fire')).toBe(false);
    expect(kesilir(id, 151, 'acid')).toBe(false);
    expect(kesilir(id, 150, 'fire')).toBe(true);
  });
  it('Troll 151\'de ateşle 0 HP\'ye düşünce kalkmaz (149 kuralı aynen)', () => {
    const c = combatantFromMonster(getMonster('troll'), { id: 'm1', kuralSurumu: 151 });
    const r = damageEffects(c, c.hp + 5, 'fire', false, scripted());
    expect(r.effects.some((e) => e.kind === 'regen_pending')).toBe(false);
  });
  it('150 ve altı kayıttaki savaşçı (alan yok) eski davranış', () => {
    const c = { ...combatantFromMonster(getMonster('oni'), { id: 'm1', kuralSurumu: 151 }), regenAtesAsit: undefined };
    expect(damageEffects(c, 3, 'fire', false, scripted()).effects.some((e) => e.kind === 'regen_blocked')).toBe(true);
  });
  it('Game Master uyarısı yalnız 0 HP\'den kalkan yenilenene', () => {
    const party = { ...combatantFromMonster(getMonster('goblin-warrior'), { id: 'p1', kuralSurumu: 151 }), side: 'party' as const, attacks: [], spellNames: [] };
    const foe = (id: string) => ({ ...combatantFromMonster(getMonster(id), { id: `e-${id}`, kuralSurumu: 151 }), side: 'enemies' as const });
    const names = regenWarning([party, foe('troll'), foe('oni')]);
    expect(names).toHaveLength(1);
    expect(names[0]).toMatch(/Troll/i);
  });
});
