/**
 * Görev JETON-3-ALT-SINIF: Dalgıç (ranger ID10), Cuggul Korucusu (ranger ID9, eski Çiftçi hücresi) ve Yeniçeri (fighter ID8, eski Ronin
 * hücresi) jetonları: 60 dosya (10 ırk × 2 cinsiyet × 3), küçük kopyalar, alt sınıf → jeton çözümü, ten maskesi (7 ırk; Halfling ve Celestial
 * jetonlarında ten maskesi yok), Dragonborn pul maskesi ve kanat kökü. Görsel dosya teste girmez: yalnız ad listesi (`import.meta.glob`).
 */
import { describe, expect, it } from 'vitest';
import { blankCharacter } from '../rules/builder';
import { sheetAvatar, subclassTokenFile } from './avatar';
import ranger from '../../data/ranger-jeton.json';
import fighter from '../../data/fighter-jeton.json';
import duzelt from '../../data/maske-duzelt.json';
import pulDuzelt from '../../data/dragonborn-pul-duzeltme.json';
import kanatKok from '../../data/dragonborn-kanat-kok.json';
import rapor from '../../data/jeton-3-alt-sinif-rapor.json';

const names = (g: Record<string, unknown>, ext: string) => new Set(Object.keys(g).map((f) => f.split('/').pop()!.replace(ext, '')));
const FILES = names(import.meta.glob('/public/characters/*.webp'), '.webp');
const SMALL = names(import.meta.glob('/public/characters/kucuk/*.webp'), '.webp');
const MASKS = names(import.meta.glob('/public/characters/maske/*.png'), '.png');
const PUL = names(import.meta.glob('/public/characters/maske-pul/*.png'), '.png');
const RACES = ['human', 'elf', 'dwarf', 'halfling', 'gnome', 'orc', 'goliath', 'tiefling', 'celestial', 'dragonborn'];
const MASKED = ['human', 'elf', 'dwarf', 'gnome', 'orc', 'goliath', 'tiefling'];
const ALT = [
  { cls: 'ranger', sub: 'imza_dalgic', cell: 'ID10' },
  { cls: 'ranger', sub: 'imza_ciftci', cell: 'ID9' },
  { cls: 'fighter', sub: 'samuray', cell: 'ID8' },
] as const;
const GENDERS = ['erkek', 'kadin'] as const;
const all = RACES.flatMap((r) => GENDERS.flatMap((g) => ALT.map((a) => ({ r, g, ...a, name: `${r}-${g}-${a.cls}-${a.cell}` }))));
const sheet = (o: object) => ({ ...blankCharacter('t').sheet, ...o }) as ReturnType<typeof blankCharacter>['sheet'];

describe('JETON-3-ALT-SINIF', () => {
  it('60 jeton ve küçük kopyası var; rapor 60 jetonu sayar', () => {
    expect(all.length).toBe(60);
    for (const t of all) {
      expect(FILES.has(t.name), t.name).toBe(true);
      expect(SMALL.has(t.name), `kucuk/${t.name}`).toBe(true);
    }
    expect(Object.keys(rapor.jetonlar).sort()).toEqual(all.map((t) => t.name).sort());
  });
  it('eşleme: Dalgıç ranger ID10 (genel satırdan çıktı), Cuggul Korucusu ID9, Yeniçeri (samuray) fighter ID8', () => {
    expect(ranger.altSiniflar.imza_dalgic).toBe('ID10');
    expect(ranger.altSiniflar.imza_ciftci).toBe('ID9');
    expect(fighter.altSiniflar.samuray).toBe('ID8');
    // ranger hücreleri tekil (paylaşılan hücre yok)
    const cells = Object.values(ranger.altSiniflar);
    expect(new Set(cells).size).toBe(cells.length);
  });
  it('her ırk ve cinsiyette alt sınıf jetonu çözülür; seviye 3+ kart/rozet/savaş jetonu bu dosya, seviye 1–2 Gariban aynı', () => {
    for (const t of all) {
      expect(subclassTokenFile(t.cls, t.r, t.g, t.sub, 3), t.name).toBe(`${t.name}.webp`);
      expect(sheetAvatar(sheet({ raceId: t.r, classId: t.cls, gender: t.g, level: 5, subclassId: t.sub })).src, t.name).toBe(`characters/${t.name}.webp`);
      expect(sheetAvatar(sheet({ raceId: t.r, classId: t.cls, gender: t.g, level: 2, subclassId: t.sub })).src, t.name).toBe(`characters/${t.r}-${t.g}-${t.cls}-GR.webp`);
    }
  });
  it('ten maskesi: 7 ırkta (42 jeton) dosya var ve maske-duzelt.py kaydında; Halfling/Celestial ten maskesiz (diğer jetonları gibi)', () => {
    const liste = duzelt.jetonlar as Record<string, unknown>;
    for (const t of all.filter((x) => x.r !== 'dragonborn')) {
      const want = MASKED.includes(t.r);
      expect(MASKS.has(t.name), t.name).toBe(want);
      expect(t.name in liste, t.name).toBe(want);
    }
    expect(all.filter((t) => MASKS.has(t.name)).length).toBe(42);
  });
  it('Dragonborn: 6 jetonda pul maskesi ve kanat kökü kaydı; eski Ronin pul düzeltmesi kaldırıldı', () => {
    const jet = (kanatKok as unknown as { jeton: Record<string, [number, number]> }).jeton;
    for (const t of all.filter((x) => x.r === 'dragonborn')) {
      expect(PUL.has(t.name), t.name).toBe(true);
      expect(jet[t.name.replace('dragonborn-', '')], t.name).toHaveLength(2);
      expect(t.name in (pulDuzelt as unknown as { jetonlar: Record<string, unknown> }).jetonlar, t.name).toBe(false);
    }
  });
  it('kesim raporu: görünür kenar bandında macenta saçak < %1', () => {
    for (const [k, v] of Object.entries(rapor.jetonlar)) expect(v.sacak, k).toBeLessThan(1);
  });
});
