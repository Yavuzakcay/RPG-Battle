/**
 * Görev YENILENME-149 (kural sürümü 149, SRD 5.2.1): 0 HP'den kalkma (`regen_pending`) yalnız Troll ve Troll Limb'de;
 * Oni, Shield Guardian, Lighty, Lightaur 0 HP'de ölür. 148 ve altı eski davranış (her yenilenen kalkar).
 */
import { describe, expect, it } from 'vitest';
import { combatantFromMonster } from './create';
import { damageEffects } from './damage-effects';
import { getMonster } from '../data';
import { scripted } from './fixtures';
import { YENILENME_VERSION } from './yenilenmeSurum';

const kalkar = (id: string, kuralSurumu: number): boolean => {
  const c = combatantFromMonster(getMonster(id), { id: 'm1', kuralSurumu });
  expect(c.regeneration).toBeGreaterThan(0);
  const r = damageEffects(c, c.hp + 5, 'slashing', false, scripted());
  expect(r.hpAfter).toBe(0);
  return r.effects.some((e) => e.kind === 'regen_pending');
};

describe('YENILENME-149: 0 HP\'den kalkma yalnız SRD metninde', () => {
  it('sürüm sabiti 149', () => expect(YENILENME_VERSION).toBe(149));
  it.each(['troll', 'troll-limb'])('%s 149+ da 0 HP\'den kalkar', (id) => {
    expect(kalkar(id, 149)).toBe(true);
  });
  it.each(['oni', 'shield-guardian', 'lighty', 'lightaur'])('%s 149+ da 0 HP\'de ölür, 148\'de eski davranışla kalkar', (id) => {
    expect(kalkar(id, 149)).toBe(false);
    expect(kalkar(id, 148)).toBe(true);
  });
  it('ateş/asit engeli Troll\'de aynen (149)', () => {
    const c = combatantFromMonster(getMonster('troll'), { id: 'm1', kuralSurumu: 149 });
    const r = damageEffects(c, c.hp + 5, 'fire', false, scripted());
    expect(r.effects.some((e) => e.kind === 'regen_pending')).toBe(false);
  });
  it('148 ve altı kayıttaki savaşçı (alan yok) eski davranış', () => {
    const c = { ...combatantFromMonster(getMonster('oni'), { id: 'm1', kuralSurumu: 149 }), regenSifir: undefined };
    expect(damageEffects(c, c.hp + 5, 'slashing', false, scripted()).effects.some((e) => e.kind === 'regen_pending')).toBe(true);
  });
});
