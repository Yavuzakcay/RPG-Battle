/** Kuyruk K49 Adım B: alt sınıf görünümü (kaldırılanlar, adlar), geçmiş adları, Game Master seviye değiştirme. */
import { afterEach, describe, expect, it } from 'vitest';
import { displayName, findSubclass, isRemovedSubclass, setExternalSubclasses, subclassLabel, visibleSubclasses } from './subclasses';
import { backgrounds } from './backgrounds';
import { blankCharacter } from './builder';
import { changeLevel } from '../app/levelChange';
import type { SubclassDef } from '../data';

// Görev P0: hiç çalışan özelliği olmayan paket alt sınıfı seçim listesinde görünmez; fikstürde bir çalışan özellik var.
const ext = (id: string, cls: string, tr: string, en: string): SubclassDef => ({ id, class: cls, pack: 'test', name: { tr, en }, role: { tr: '', en: '' },
  features: [{ id: 'adim', level: 3, name: { tr: 'Adım', en: 'Step' }, description: { tr: '', en: '' }, status: 'calisir', ilkeller: [{ tur: 'hiz', artiFt: 5 }] }] });
afterEach(() => setExternalSubclasses([]));

describe('alt sınıf görünümü', () => {
  // Görev AS2: K49 B5'in sekiz SRD alt sınıfı listeye döndü (SRD 12 pakette, 120 alt sınıf hep seçilebilir); `kaldirilan`
  // listesinde yalnız Barış Alanı. Eski beklenti "başka seçenek varken sekizi gizli" yerine: hepsi görünür, Barış çıkar.
  it('Görev AS2: kaldırılan yalnız Barış Alanı; SRD kimlikli ve aynı EN adlı alt sınıflar görünür', () => {
    setExternalSubclasses([ext('paket-berserker', 'barbarian', 'Çılgın', 'Path of the Berserker'), ext('ofke', 'barbarian', 'Öfke', 'Rage Path'), ext('baris-alani', 'cleric', 'Barış Alanı', 'Peace Domain')]);
    expect(visibleSubclasses('barbarian').filter((s) => !s.ev).map((s) => s.id)).toEqual(['path-of-the-berserker', 'paket-berserker', 'ofke']);
    expect(findSubclass('barbarian', 'path-of-the-berserker')?.id).toBe('path-of-the-berserker');
    expect(isRemovedSubclass(ext('x', 'wizard', 'a', 'Evoker'))).toBe(false);
    expect(isRemovedSubclass(ext('baris-alani', 'cleric', 'Barış Alanı', ''))).toBe(true);
    expect(visibleSubclasses('cleric').some((s) => s.id === 'baris-alani')).toBe(false);
  });
  it('adlar: parantezli takma ad, Cleric Alanı → Manastırı, Barış → Birlik; "dış içerik" eki yok', () => {
    expect(displayName({ tr: 'Uzun Ad (Kirpi)', en: 'Long Name (Hedgehog)' })).toEqual({ tr: 'Kirpi', en: 'Hedgehog' });
    expect(displayName({ tr: 'Işık Alanı', en: 'Light Domain' }, 'cleric').tr).toBe('Işık Manastırı');
    expect(displayName({ tr: 'Barış Alanı', en: 'Peace Domain' }, 'cleric')).toEqual({ tr: 'Birlik Manastırı', en: 'Unity Domain' });
    expect(displayName({ tr: 'Toprak Çemberi', en: 'Circle of the Land' }, 'druid').tr).toBe('Toprak Çemberi');
    expect(subclassLabel({ tr: 'Işık Alanı', en: 'Light Domain' }, 'tr', 'cleric')).toBe('Işık Manastırı (Light Domain)');
  });
});

describe('geçmiş adları (yalnız görünen ad; kimlikler aynı)', () => {
  it('özgün geçmişler yeni adlarla', () => {
    const tr = Object.fromEntries(backgrounds.map((b) => [b.id, b.name.tr]));
    expect(tr).toMatchObject({ 'buz-madencisi': 'Madenci', tuccar: 'Tüccar', 'gezgin-ozan': 'Soytarı', 'sifaci-yardimcisi': 'Şifacı', soylu: 'Soylu', denizci: 'Mürettebat', ciftci: 'Köylü', 'avci-izci': 'Ödül Avcısı', 'akhalat-korsani': 'Korsan', yetim: 'Yetim',
      zanaatkar: 'Zanaatkâr', esnaf: 'Esnaf', sanatkar: 'Sanatkâr', munzevi: 'Münzevi' });
    // GECMIS-SON: yalnız TR görünen ad; kimlik ve EN ad aynı.
    expect(backgrounds.find((b) => b.id === 'sage')!.name).toEqual({ tr: 'Âlim', en: 'Sage' });
  });
});

describe('Game Master seviye değiştirme', () => {
  it('yükseltir ve düşürür; günlüğe yazar; durum yeni en çoklara uyar', () => {
    const c = blankCharacter('lv');
    const up = changeLevel({ ...c, sheet: { ...c.sheet, level: 3 } }, 7, '2026-11-04T00:00:00Z');
    expect(up.sheet.level).toBe(7);
    expect(up.levelLog).toEqual([{ from: 3, to: 7, at: '2026-11-04T00:00:00Z', by: 'gm' }]);
    const down = changeLevel(up, 2, 'b');
    expect(down.sheet.level).toBe(2);
    expect(down.levelLog).toHaveLength(2);
    expect(changeLevel(down, 25, 'c').sheet.level).toBe(20);
  });
});
