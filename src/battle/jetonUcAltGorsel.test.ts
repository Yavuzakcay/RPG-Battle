/**
 * Görev UC-ALT-GORSEL: Dans Koleji (bard ID10), Binbir Suret (warlock WL-12) ve Glargin (warlock WL-13) jetonları (10 ırk × 2 cinsiyet),
 * küçük kopyalar, alt sınıf → jeton çözümü, maskeler, kanat kökü ve gövde/yadigâr ikonları. Görsel dosya teste girmez: yalnız ad listesi.
 */
import { describe, expect, it } from 'vitest';
import { blankCharacter } from '../rules/builder';
import { sheetAvatar } from './avatar';
import kanatKok from '../../data/dragonborn-kanat-kok.json';
import govde from '../../data/govde-ikon.json';
import yadigar from '../../data/alt-sinif-yadigar.json';
import rapor from '../../data/jeton-uc-alt-gorsel-rapor.json';

const names = (g: Record<string, unknown>) => new Set(Object.keys(g).map((f) => f.split('/').pop()!.replace(/\.(webp|png)$/, '')));
const FILES = names(import.meta.glob('/public/characters/*.webp'));
const SMALL = names(import.meta.glob('/public/characters/kucuk/*.webp'));
const MASKS = names(import.meta.glob('/public/characters/maske/*.png'));
const PUL = names(import.meta.glob('/public/characters/maske-pul/*.png'));
const ICONS = names(import.meta.glob('/public/esya/{govde,yadigar}/**/*.webp'));
const RACES = ['human', 'elf', 'dwarf', 'halfling', 'gnome', 'orc', 'goliath', 'tiefling', 'celestial', 'dragonborn'];
const MASKED = ['human', 'elf', 'dwarf', 'gnome', 'orc', 'goliath', 'tiefling'];
const ALT = [
  { cls: 'bard', sub: 'imza_dans', cell: 'ID10' },
  { cls: 'warlock', sub: 'imza_binbir_suret', cell: 'WL-12' },
  { cls: 'warlock', sub: 'imza_glargin', cell: 'WL-13' },
] as const;
const all = RACES.flatMap((r) => (['erkek', 'kadin'] as const).flatMap((g) => ALT.map((a) => ({ r, g, ...a, name: `${r}-${g}-${a.cls}-${a.cell}` }))));
const sheet = (o: object) => ({ ...blankCharacter('t').sheet, ...o }) as ReturnType<typeof blankCharacter>['sheet'];

describe('UC-ALT-GORSEL', () => {
  it('60 jeton, küçük kopyası ve rapor kaydı', () => {
    expect(all.length).toBe(60);
    for (const t of all) expect([FILES.has(t.name), SMALL.has(t.name)], t.name).toEqual([true, true]);
    expect(Object.keys(rapor.jetonlar).sort()).toEqual(all.map((t) => t.name).sort());
  });
  it('alt sınıf jetonu 3+ seviyede çözülür', () => {
    for (const t of all) expect(sheetAvatar(sheet({ raceId: t.r, classId: t.cls, gender: t.g, level: 5, subclassId: t.sub })).src, t.name).toBe(`characters/${t.name}.webp`);
  });
  it('ten maskesi 7 ırkta, Dragonborn pul maskesi ve kanat kökü', () => {
    for (const t of all) {
      expect(MASKS.has(t.name), t.name).toBe(MASKED.includes(t.r));
      if (t.r !== 'dragonborn') continue;
      expect(PUL.has(t.name), t.name).toBe(true);
      expect(Object.keys(kanatKok.jeton), t.name).toContain(t.name.replace('dragonborn-', ''));
    }
  });
  it('yadigâr ve gövde (L6, L7) ikonları bağlı ve küçük kopyalı', () => {
    const y = yadigar.siniflar as Record<string, Record<string, { subclassRelic: { ikon: string } }>>;
    const g = (govde as unknown as { ikonlar: Record<string, Record<string, { l6: string; l7: string }>> }).ikonlar;
    for (const a of ALT) {
      expect(y[a.cls]![a.sub]!.subclassRelic.ikon).toBe(`esya/yadigar/yadigar-${a.cls}-${a.sub}.webp`);
      expect(Object.keys(g[a.cls]![a.sub]!).sort()).toEqual(['l6', 'l7']);
      for (const n of [`yadigar-${a.cls}-${a.sub}`, `govde-${a.cls}-${a.sub}-l6`, `govde-${a.cls}-${a.sub}-l7`]) expect(ICONS.has(n), n).toBe(true);
    }
  });
});
