/** Görev METIN-DUZELT PR A: Game Master kurulumundaki toplu uzun dinlenme kamp sayılır (Gece Şiiri, Gök Rehberi). */
import { describe, it, expect } from 'vitest';
import { kampMorali } from './kampMorali';
import { memberMoralMax } from '../journey/moral';
import { blankCharacter, type SavedCharacter } from '../rules/builder';
import { fullStatus } from '../rules/characterRest';

const kisi = (id: string, classId: string, subclassId: string | undefined, moral?: number): SavedCharacter => {
  const b = blankCharacter(id);
  const sheet = { ...b.sheet, name: id, classId, subclassId, level: 3 };
  return { ...b, id, sheet, status: { ...fullStatus(sheet), ...(moral !== undefined ? { moral } : {}) } };
};
const moralOf = (l: SavedCharacter[], id: string) => l.find((c) => c.id === id)?.status?.moral;

describe('kampMorali', () => {
  it('Gece Şiiri: Şair\'in öbür dostları +1; Moral\'ı hiç kullanılmamış karakter değişmez, en çoğu aşılmaz', () => {
    const f = kisi('f', 'fighter', 'champion', 2), dolu = kisi('d', 'fighter', 'champion');
    const max = memberMoralMax(f);
    const l = kampMorali([kisi('s', 'bard', 'imza_sair', 1), f, dolu, kisi('m', 'fighter', 'champion', max)], false);
    expect([moralOf(l, 's'), moralOf(l, 'f'), moralOf(l, 'd'), moralOf(l, 'm')]).toEqual([1, 3, undefined, max]);
  });
  it('Gök Rehberi: açık havada bütün parti +1, kapalı haritada yok', () => {
    const p = [kisi('a', 'warlock', 'imza_astrolog', 1), kisi('f', 'fighter', 'champion', 1)];
    expect(kampMorali(p, true).map((c) => c.status?.moral)).toEqual([2, 2]);
    expect(kampMorali(p, false).map((c) => c.status?.moral)).toEqual([1, 1]);
  });
  it('Yedek ve ölü karakter kampta değil', () => {
    const s = kisi('s', 'bard', 'imza_sair', 1), f = kisi('f', 'fighter', 'champion', 1);
    expect(moralOf(kampMorali([{ ...s, kadro: 'yedek' }, f], true), 'f')).toBe(1);
    expect(moralOf(kampMorali([s, { ...f, status: { ...f.status!, dead: true } }], true), 'f')).toBe(1);
  });
});
