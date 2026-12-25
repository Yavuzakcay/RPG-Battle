/** Görev KUCUK-MOTOR 3: Kargış Bağı'nın verdiği Medium Armor ve Shield yetkinliği ile CHA saldırısı oluşturucuda ve karakter kâğıdında. */
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import warlock from '../../icerik/ek-warlock.json';
import { applyPackSubclasses } from '../content/paket';
import { validatePack } from '../content/schema';
import { classData } from '../data';
import { blankCharacter } from '../rules/builder';
import type { CharacterSheet } from '../rules/stats';
import { EquipmentStep } from './builder/Equipment';
import { SheetView } from './sheet/SheetView';

afterEach(() => applyPackSubclasses([]));
const kagit = (p: Partial<CharacterSheet> = {}): CharacterSheet => {
  const r = validatePack({ ...warlock, subclasses: warlock.subclasses.filter((s) => s.id === 'kargisci') }, { taken: classData.subclasses.map((s) => s.id).filter((x) => x !== 'kargisci'), packs: [] });
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  applyPackSubclasses(r.pack.subclasses);
  return { ...blankCharacter('k').sheet, raceId: 'human', classId: 'warlock', subclassId: 'kargisci', level: 3, baseScores: { str: 10, dex: 12, con: 12, int: 10, wis: 10, cha: 17 },
    armorName: 'Scale Mail', shield: true, weapons: [{ name: 'Mace' }], ...p } as CharacterSheet;
};
const donanim = (s: CharacterSheet) => renderToStaticMarkup(<EquipmentStep sheet={s} set={() => {}} carryRule="off" />);
const kart = (s: CharacterSheet) => renderToStaticMarkup(<SheetView c={{ id: 'k', name: 'K', sheet: s } as never} />);

describe('Kargış Bağı yetkinliği görünür', () => {
  it('oluşturucu: eğitim satırında Orta ve Kalkan, orta zırhta uyarı yok; 2. seviyede eski hâl ve uyarı', () => {
    const y = donanim(kagit()); expect(y).toContain('Zırh: Hafif, Orta, Kalkan.'); expect(y).not.toContain('armor-warn');
    const e = donanim(kagit({ level: 2 })); expect(e).toContain('Zırh: Hafif.'); expect(e).toContain('armor-warn');
  });
  it('oluşturucu: çoklu sınıfta ikinci sınıfın alt sınıfından gelen eğitim de', () => {
    const s = kagit({ classId: 'wizard', subclassId: undefined, level: 5, classes: [{ classId: 'wizard', level: 2 }, { classId: 'warlock', level: 3, subclassId: 'kargisci' }] } as never);
    const y = donanim(s); expect(y).toContain('Zırh: Hafif, Orta, Kalkan.'); expect(y).not.toContain('armor-warn');
  });
  it('karakter kâğıdı: zırh eğitimi satırı ve CHA ile hesaplanan silah satırı', () => {
    const y = kart(kagit()); expect(y).toContain('Zırh eğitimi: hafif, orta, kalkan'); expect(y).toMatch(/Mace[\s\S]{0,80}\+5/);
    expect(kart(kagit({ level: 2 }))).toContain('Zırh eğitimi: hafif<');
  });
});
