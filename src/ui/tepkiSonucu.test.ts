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
  it('Siper Ezgisi (KUCUK-MOTOR 2): alınacak hasar ve seçilen yuvanın sildiği görünür', () => {
    const o = [{ id: 'p199yuva:pk:x', name: 'Siper Ezgisi', choices: [{ id: '1', label: '1' }, { id: '3', label: '3' }] }];
    const i = istek({ damage: 12 }, o, { trigger: 'damaged' });
    expect(tepkiSonucu(i, durum([]), 'p199yuva:pk:x', '1')).toBe('hasar 12 → 7');
    expect(tepkiSonucu(i, durum([]), 'p199yuva:pk:x', '3')).toBe('hasar 12 → 0');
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
  it('bağışık hedef (BAGISIK-TEPKI-2): kapalı seçenek nedenini söyler ve sonucu yazılmaz, açık slot sonucunu gösterir', () => {
    const REBUKE = { id: 'spells:hellish-rebuke', name: 'Hellish Rebuke', kind: 'rebuke', slot: true, save: 'dex', spell: 'Hellish Rebuke' };
    const s = durum([REBUKE], { spellSaveDc: 15 });
    const ciz = (options: ReactionRequest['options']) => (renderToStaticMarkup(createElement(ReactionPrompt, { request: istek({ damage: 6 }, options, { trigger: 'damaged' }), state: s, onAnswer: () => undefined })).match(/<button.*?<\/button>/gs) ?? []);
    const [bir, uc, yok] = ciz([{ id: REBUKE.id, name: REBUKE.name, choices: [{ id: '1', label: '1', bagisik: 1 }, { id: '3', label: '3' }] }]);
    expect(bir).toMatch(/disabled.*hedef bağışık/);
    expect(bir).not.toContain('DC');
    expect(uc).not.toContain('disabled');
    expect(uc).toMatch(/: DEX DC 15, tutturamazsa .*hasar/);
    expect(yok).not.toContain('disabled');
    const [hepsi, kullanma] = ciz([{ id: REBUKE.id, name: REBUKE.name, bagisik: 6 }]);
    expect(hepsi).toMatch(/disabled.*hedef bağışık/);
    expect(hepsi).not.toContain('DC');
    expect(kullanma).not.toContain('disabled');
  });
});
