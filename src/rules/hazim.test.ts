/** Görev UC-ALT-SINIF: Hazım'ın kısa dinlenme payı (ekibe yeterlilik bonusu kadar geçici HP). */
import { describe, expect, it } from 'vitest';
import { ucSheet } from '../battle/ucKit';
import { combatantFromSheet } from '../battle/create';
import { withStatus } from '../app/partyStatus';
import { currentStatus, longRestStatus } from './characterRest';
import { hazimHp, hazimla } from './hazim';

const g = (level: number) => ({ sheet: ucSheet('warlock', 'imza_glargin', level) });
const dost = { sheet: ucSheet('fighter', 'champion', 5) };

describe('Hazım: kısa dinlenme', () => {
  it('6. seviyeden başlar, yeterlilik bonusu kadar; birden çok Glargin toplanmaz', () => {
    expect(hazimHp([g(5), dost])).toBe(0);
    expect(hazimHp([g(6), dost])).toBe(3);
    expect(hazimHp([g(6), g(13)])).toBe(5);
  });
  it('dinlenen dosta yazılır, büyük olan kalır, sonraki savaşa geçici HP olarak girer, uzun dinlenmede kalkar', () => {
    const d = hazimla(currentStatus(dost.sheet), [g(9), dost]);
    expect(d.geciciHp).toBe(4);
    expect(hazimla({ ...d, geciciHp: 9 }, [g(9)]).geciciHp).toBe(9);
    expect(hazimla(currentStatus(dost.sheet), [dost]).geciciHp).toBeUndefined();
    const c = withStatus(combatantFromSheet(dost.sheet, { id: 'D', ownerId: 'p1' }), { sheet: dost.sheet, status: d });
    expect(c.tempHp).toBe(4);
    expect(longRestStatus(dost.sheet, d).geciciHp).toBeUndefined();
  });
});
