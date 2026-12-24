/** Görev DOKUNMA (madde 5): tepki sorusunda seçeneğin sonucu. */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { setup } from '../battle/fixtures';
import type { Combatant } from '../battle/types';
import type { ReactionRequest } from '../rules/reactionChoice';
import { ReactionPrompt } from './ReactionPrompt';
import { tepkiSonucu } from './tepkiSonucu';

const durum = (reactions: unknown[], ek: Partial<Combatant> = {}) => {
  const s = setup();
  return { ...s, combatants: { ...s.combatants, A: { ...s.combatants.A, reactions, ...ek } as Combatant } };
};
const istek = (info: ReactionRequest['info'], options: ReactionRequest['options'], ek: Partial<ReactionRequest> = {}): ReactionRequest =>
  ({ reactorId: 'A', trigger: 'hit', sourceId: 'B', info, options, suggested: null, ...ek });
const SHIELD = { id: 'spells:shield', name: 'Shield', kind: 'shield', acBonus: 5 };

describe('tepkinin sonucu', () => {
  it('Shield: toplam yeni AC\'nin altındaysa ıska, değilse yine isabet', () => {
    const s = durum([SHIELD]);
    const o = [{ id: 'spells:shield', name: 'Shield' }];
    expect(tepkiSonucu(istek({ label: 'Bite', total: 15, ac: 11, damage: 6 }, o), s, 'spells:shield')).toBe('ıska olur');
    expect(tepkiSonucu(istek({ label: 'Bite', total: 16, ac: 11, damage: 6 }, o), s, 'spells:shield')).toBe('AC 16, yine isabet');
    expect(tepkiSonucu(istek({ label: 'Magic Missile' }, o, { trigger: 'targeted' }), s, 'spells:shield')).toBe('hasar yok');
  });
  it('hasarı azaltan tepki: önce → sonra; zarla azaltan zarıyla', () => {
    const s = durum([{ id: 'dodge', name: 'Uncanny Dodge', kind: 'halve' }, { id: 'stone', name: "Stone's Endurance", kind: 'reduce', dice: '1d12+2' }]);
    const o = [{ id: 'dodge', name: 'Uncanny Dodge' }, { id: 'stone', name: "Stone's Endurance" }];
    const i = istek({ label: 'Claw', total: 18, ac: 14, damage: 15 }, o);
    expect(tepkiSonucu(i, s, 'dodge')).toBe('hasar 15 → 7');
    expect(tepkiSonucu(i, s, 'stone')).toBe('hasar 15 − (1d12+2)');
  });
  it('zarla AC artıran seçenek gereken zarı söyler', () => {
    const s = durum([]);
    const i = (total: number) => istek({ label: 'Claw', total, ac: 14, damage: 8 }, [{ id: 'p11-ilham-ac', name: 'İlham: AC +1d8' }]);
    expect(tepkiSonucu(i(16), s, 'p11-ilham-ac')).toBe('1d8, 3+ gelirse ıska');
    expect(tepkiSonucu(i(14), s, 'p11-ilham-ac')).toBe('ıska olur');
    expect(tepkiSonucu(i(30), s, 'p11-ilham-ac')).toBe('1d8 yetmez, yine isabet');
  });
  it('bilinmeyen tepkide sonuç yazılmaz', () => {
    expect(tepkiSonucu(istek({ label: 'Claw', total: 18, ac: 14 }, [{ id: 'x', name: 'X' }]), durum([]), 'x')).toBeNull();
  });
  it('istem düğmesinde görünür: "Shield: AC 16, yine isabet"', () => {
    const s = durum([SHIELD]);
    const html = renderToStaticMarkup(createElement(ReactionPrompt, { state: s, onAnswer: () => undefined,
      request: istek({ label: 'Bite', total: 17, ac: 11, damage: 6 }, [{ id: 'spells:shield', name: 'Shield' }]) }));
    expect(html).toContain('Shield: AC 16, yine isabet');
  });
});
