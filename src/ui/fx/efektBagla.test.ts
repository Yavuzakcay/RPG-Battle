/**
 * Görev EFEKT-BAGLA (yalnız görünüm): yaratığa bağlı alanın `zemin` dokusu bağlı yaratıkla yürüyen aura olarak çizilir,
 * sahibinin `auraBuyu` aurası varken varsayılan aura ikinci kez çizilmez, DBF boncuğu tek altıgen, çığ uyarısı yaması dönmez.
 */
import { describe, expect, it } from 'vitest';
import { applyEvents, execute } from '../../battle';
import { P1 } from '../../battle/fixtures';
import { spells } from '../../data';
import { seededRng } from '../../rules/dice';
import { zoneLook } from '../sprites';
import { field } from './e2Verify';
import { FX, groundFx } from './fxPlan';

const spell = (id: string) => spells.find((s) => s.id === id)!;
const cast = (id: string, aim: Record<string, unknown>) => {
  const sp = spell(id);
  const s = field(sp);
  const r = execute(s, { type: 'cast_spell', actorId: 'A', spellName: sp.name, slotLevel: Math.max(1, sp.level), ...aim } as never, P1, seededRng(3));
  if (!r.ok) throw new Error(r.error);
  return applyEvents(s, r.events);
};

describe('EFEKT-BAGLA: yeni efekt bağlamaları', () => {
  it('yeni şeritlerin hepsi kayıtlı', () => {
    for (const n of ['isin-zehir', 'isin-zehir-puskurtme', 'zemin-boncuk', 'zemin-dans-isik', 'zemin-alev-halka', 'zemin-ruh-suru', 'zemin-kuvvet-kafes',
      'zemin-yasam-kabuk', 'zemin-element-girdap', 'rozet-isik', 'rozet-surekli-alev']) expect(FX[n], n).toBeTruthy();
  });
  it('Flaming Sphere: bağlı alan aura yerine alev halkası dokusuyla (zemin işaretli)', () => {
    const g = groundFx(cast('flaming-sphere', { targetId: 'B' }));
    const z = g.auras.filter((a) => a.key.startsWith('z:'));
    expect(z.map((a) => [a.sprite.id, !!a.zemin])).toEqual([['zemin-alev-halka', true]]);
  });
  it('Antilife Shell: kabuk aurası tek (varsayılan altın aura ikinci kez çizilmez)', () => {
    const g = groundFx(cast('antilife-shell', { targetId: 'B' }));
    expect(g.auras.map((a) => a.sprite.id)).toEqual(['zemin-yasam-kabuk']);
  });
  it('Delayed Blast Fireball: boncuk patlama alanının ortasında tek altıgen', () => {
    const after = cast('delayed-blast-fireball', { targetHex: { col: 5, row: 5 } });
    const p = groundFx(after).patches.find((x) => x.sprite.id === 'zemin-boncuk')!;
    expect(p.radius).toBe(1);
    expect(p.at).toEqual({ col: 5, row: 5 });
  });
  it('çığ uyarısı yüzeyi: sprite bağlı ve yamalar dönmez', () => {
    const look = zoneLook({ spellId: 'surface:warning', surface: 'warning' }, [{ col: 1, row: 1 }, { col: 2, row: 1 }, { col: 3, row: 4 }], new Set(['yuzey-warning-1']))!;
    expect(look.kind).toBe('uyari');
    expect(look.patches.map((p) => [p.name, p.rot])).toEqual([['yuzey-warning-1', 0], ['yuzey-warning-1', 0], ['yuzey-warning-1', 0]]);
  });
});
