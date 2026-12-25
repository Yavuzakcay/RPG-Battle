/** Görev KADIN-JETON: kadın karakter jetonu savaşta ×0,9 (yalnız görünüm); öteki jetonlar ve en küçük jeton sınırı aynı. */
import { describe, expect, it } from 'vitest';
import irklar from '../../data/races.json';
import sizes from '../../data/token-sizes.json';
import { monsterAvatar, sheetAvatar } from '../battle/avatar';
import { mk } from '../battle/fixtures';
import type { Avatar, Combatant } from '../battle/types';
import { classes, monsters } from '../data';
import { blankCharacter } from '../rules/builder';
import { subclassDefs } from '../rules/subclasses';
import type { CharacterSheet } from '../rules/stats';
import { ayaktan, kadinOrani } from './kadinJeton';
import { readableScale, tokenReadability } from './tokenReadability';
import { FOOT_FRAC } from './lineageLook';

const IRKLAR = (irklar as unknown as { races?: Array<{ id: string }> }).races ?? (irklar as unknown as Array<{ id: string }>);
const kart = (raceId: string, classId: string, gender: 'erkek' | 'kadin' | undefined, ek: Partial<CharacterSheet> = {}): Avatar => {
  const { gender: _g, ...bos } = blankCharacter('x').sheet;
  return sheetAvatar({ ...bos, raceId, classId, level: 5, ...(gender ? { gender } : {}), ...ek } as CharacterSheet);
};
const jeton = (avatar: Avatar, ek: Partial<Combatant> = {}): Combatant => mk('A', { avatar, ...ek });

describe('KADIN-JETON', () => {
  it('sayı veride', () => expect(sizes.kadin).toBe(0.9));
  it('bütün ırk, sınıf ve alt sınıflar: kadın 0,9; erkek ve cinsiyetsiz eski kayıt 1', () => {
    let n = 0;
    for (const { id: irk } of IRKLAR) for (const c of classes) for (const [alt, level] of [[undefined, 1], [undefined, 5], ...subclassDefs(c.id).map((s) => [s.id, 5] as const)] as Array<[string | undefined, number]>) {
      const ek = { ...(alt ? { subclassId: alt } : {}), level };
      expect([irk, c.id, alt, ...(['kadin', 'erkek', undefined] as const).map((g) => kadinOrani(jeton(kart(irk, c.id, g, ek))))]).toEqual([irk, c.id, alt, 0.9, 1, 1]);
      n++;
    }
    expect(n).toBeGreaterThan(240);
  });
  it('canavar, sivil, hayvan biçimi ve boss görseli değişmez', () => {
    const k = kart('elf', 'druid', 'kadin');
    for (const m of monsters) expect(kadinOrani(jeton(monsterAvatar(m)))).toBe(1);
    expect(kadinOrani(jeton(k, { civilian: true }))).toBe(1);
    expect(kadinOrani(jeton(k, { shape: { form: 'wolf' } as Combatant['shape'] }))).toBe(1);
    expect(kadinOrani(jeton({ ...k, src: 'boss/mora.webp' }))).toBe(1);
    expect(kadinOrani(jeton({ ...k, src: '' }))).toBe(1);
  });
  it('telefondaki en küçük jeton sınırı aynı: çarpan jetonu sınırın altına indirmez', () => {
    const k = jeton(kart('halfling', 'rogue', 'kadin')), r = tokenReadability(0.3, 40);
    expect(r.minScale).toBeGreaterThan(0.5);
    const kucuk = readableScale(0.5, r), orta = readableScale(1, r);
    expect(kucuk * kadinOrani(k, kucuk, r.minScale)).toBeCloseTo(r.minScale, 9);
    expect(orta * kadinOrani(k, orta, r.minScale)).toBeCloseTo(0.9, 9);
  });
  it('ayak çizgisi yerinde kalır', () => {
    const [, y1, k, , y2] = /^translate\(100 ([\d.-]+)\) scale\(([\d.]+)\) translate\((-100) ([\d.-]+)\)$/.exec(ayaktan(100, 200, 30, 0.9))!.map(Number) as number[];
    const ayak = 200 - 30 + 60 * FOOT_FRAC, tepe = 170;
    expect([y1, y2, k]).toEqual([expect.closeTo(ayak, 9), expect.closeTo(-ayak, 9), 0.9]);
    expect(y1! + k! * (ayak + y2!)).toBeCloseTo(ayak, 9);
    expect(y1! + k! * (tepe + y2!)).toBeCloseTo(ayak - 0.9 * (ayak - tepe), 9);
  });
});
