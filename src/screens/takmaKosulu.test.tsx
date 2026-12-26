/**
 * Görev METIN-DUZELT PR C: uyum koşulu (27 katalog, 21 SRD eşyası) yalnız eşya yeni takılırken denetlenir. Tablo kaynaklarıyla aynı;
 * takılı eşya, hazır karakter ve savaş koşulu bilmez; takılamayan eşyanın nedeni ekranda yazar.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import srd from '../../data/srd/magic-items.json';
import { esyaUygun } from '../app/akinOdul';
import { items } from '../data';
import { setLang } from '../i18n';
import { characterIssues, newCharacter, type SavedCharacter } from '../rules/builder';
import { TAKMA_KOSULLARI, takmaEngeli, takmaSorunlari } from '../rules/takmaKosulu';
import { activeItemNames, type CharacterSheet } from '../rules/stats';
import { Builder } from './Builder';
import { BuyuluListe } from './builder/Buyulu';
import { takmaMetni } from './builder/Equipment';

const esya = (id: string) => items.find((x) => x.id === id)!;
const kayit = (patch: Partial<CharacterSheet>): SavedCharacter => { const c = newCharacter('takma'); return { ...c, sheet: { ...c.sheet, raceId: 'human', lineageId: undefined, level: 5, ...patch } }; };
const engel = (id: string, patch: Partial<CharacterSheet>) => takmaEngeli(kayit(patch).sheet, esya(id))?.neden ?? null;

describe('uyum koşulu tablosu', () => {
  it('SRD ve katalog kaynaklarıyla birebir: koşulu yazan her eşya tabloda, fazlası yok', () => {
    const kaynak = new Map((srd.items as Array<{ id: string; attunementBy?: string }>).filter((x) => x.attunementBy).map((x) => [`magic-items:${x.id}`, x.attunementBy!]));
    expect(kaynak.size).toBe(21);
    const beklenen = new Map<string, string>();
    for (const it of items) {
      const by = it.srd ? kaynak.get(it.srd) : undefined;
      const kat = it.katalog?.uyumKosulu;
      if (by) beklenen.set(it.id, by);
      // Kendi kilidi olan aileler (`uyumSinif`) ve Hex zırhının taşları (yuva kuralı) bu tablonun işi değil.
      else if (kat && !it.uyumSinif && /Büyücü|Druid|Rahip/.test(kat)) beklenen.set(it.id, kat);
    }
    expect(Object.keys(TAKMA_KOSULLARI).sort()).toEqual([...beklenen.keys()].sort());
    const katalog = Object.keys(TAKMA_KOSULLARI).filter((id) => esya(id).katalog);
    expect(katalog).toHaveLength(27);
    for (const [id, metin] of beklenen) {
      const k = TAKMA_KOSULLARI[id]!;
      expect(esya(id).attunement, id).toBe(true);
      if (metin === 'a Spellcaster') expect(k, id).toEqual({ buyu: 'yapan' });
      else if (metin.includes('Dwarf')) { expect(k, id).toEqual({ tur: 'dwarf', yaDa: 'belt-of-dwarvenkind' }); expect(esya('belt-of-dwarvenkind')).toBeTruthy(); }
      else if (/^Büyücü( \(|$)/.test(metin)) expect(k, id).toEqual({ buyu: 'ozellik' });
      else {
        const ad = metin.replace('Büyücü', 'Wizard').replace('Rahip', 'Cleric');
        const siniflar = ['Bard', 'Barbarian', 'Cleric', 'Druid', 'Fighter', 'Monk', 'Paladin', 'Ranger', 'Rogue', 'Sorcerer', 'Warlock', 'Wizard'].filter((x) => ad.includes(x)).map((x) => x.toLowerCase());
        expect([...(k.sinif ?? [])].sort(), id).toEqual(siniflar.sort());
      }
    }
  });

  it('sınıf, büyücülük ve tür koşulu; çoklu sınıfta sınıflardan biri yeter', () => {
    expect(engel('hat-of-many-spells', { classId: 'fighter' })).toBe('sinif');
    expect(engel('hat-of-many-spells', { classId: 'wizard' })).toBeNull();
    expect(engel('hat-of-many-spells', { classId: 'fighter', classes: [{ classId: 'fighter', level: 3 }, { classId: 'wizard', level: 2 }] })).toBeNull();
    expect(engel('moonshift-hide', { classId: 'ranger' })).toBe('sinif');
    // Katalog "Büyücü": Spellcasting ya da Pact Magic özelliği.
    expect(engel('embercrown-hood', { classId: 'warlock' })).toBeNull();
    expect(engel('embercrown-hood', { classId: 'paladin' })).toBeNull();
    expect(engel('embercrown-hood', { classId: 'rogue' })).toBe('ozellik');
    expect(engel('embercrown-hood', { classId: 'rogue', raceId: 'tiefling', lineageId: 'infernal' })).toBe('ozellik');
    // SRD Spellcaster: tür, feat ya da sınıf özelliğiyle en az bir büyü.
    expect(engel('wand-of-web', { classId: 'rogue' })).toBe('yapan');
    expect(engel('wand-of-web', { classId: 'rogue', raceId: 'tiefling', lineageId: 'infernal' })).toBeNull();
    expect(engel('wand-of-web', { classId: 'fighter', raceId: 'celestial' })).toBeNull();
    expect(engel('dwarven-thrower', { classId: 'fighter' })).toBe('tur');
    expect(engel('dwarven-thrower', { classId: 'fighter', raceId: 'dwarf' })).toBeNull();
    expect(engel('dwarven-thrower', { classId: 'fighter', itemNames: ['Belt of Dwarvenkind'] })).toBeNull();
    expect(engel('ring-of-protection', { classId: 'fighter' })).toBeNull();
  });
});

describe('yalnız yeni takılırken', () => {
  /** Görev KUSANMA PR 2: silahlar "Eşya ekle"de değil, silah listesinin "Büyülü" bölümünde. */
  const buyulu = (c: SavedCharacter, ad: string): string => renderToStaticMarkup(<BuyuluListe ilkArama={ad} sheet={c.sheet} tur="silah" yalnizYetkin={false}
    engel={(it) => { const e = takmaEngeli(c.sheet, it); return e ? takmaMetni(e) : null; }} onSec={() => {}} />);
  const eski = kayit({ classId: 'fighter', itemNames: ['Hat of Many Spells', 'Embercrown Hood'] });
  const html = (initial: SavedCharacter, c = initial) =>
    renderToStaticMarkup(<Builder initial={initial} taslak={{ c, adim: 'equipment', hizli: false }} onSave={() => {}} onCancel={() => {}} />);

  it('takılı eşya, hazır karakter ve savaş aynı: sorun yok, etkisi sürer; eklendiği düzenlemede sorun olur', () => {
    expect(characterIssues(eski).filter((x) => /Hat of Many Spells|Embercrown/.test(x.text))).toEqual([]);
    expect(activeItemNames(eski.sheet)).toEqual(expect.arrayContaining(['Hat of Many Spells', 'Embercrown Hood']));
    expect(takmaSorunlari(eski.sheet, eski.sheet.itemNames)).toEqual([]);
    expect(takmaSorunlari(eski.sheet, ['Embercrown Hood']).map((x) => x.ad)).toEqual(['Hat of Many Spells']);
  });

  it('Donanım adımı: takılamayan eşya kapalı ve nedeni yazılı; takılı olanda uyarı yok, sonradan sınıfı değişende sorun', () => {
    const bos = kayit({ classId: 'fighter' });
    const satir = (m: string, ad: string) => { const i = m.indexOf(`<b>${ad}`); return m.slice(m.lastIndexOf('<label', i), m.indexOf('</label>', i)); };
    const m = html(bos);
    const sapka = satir(m, 'Hat of Many Spells');
    expect(sapka).toContain('disabled');
    expect(sapka).toContain('Takılamaz: yalnız Wizard uyumlanabilir.');
    expect(satir(m, 'Embercrown Hood')).toContain('Takılamaz: Spellcasting ya da Pact Magic özelliği gerekir.');
    const asa = buyulu(bos, 'Staff of Healing');
    expect(asa).toMatch(/data-esya="staff-of-healing" disabled=""/);
    expect(asa).toContain('Takılamaz: yalnız Bard, Cleric ya da Druid uyumlanabilir.');
    expect(satir(m, 'Ring of Protection')).not.toContain('disabled');
    expect(satir(html(kayit({ classId: 'wizard' })), 'Hat of Many Spells')).not.toContain('disabled');
    // Kayıtta takılı: uyarı ve sorun yok; aynı eşya bu düzenlemede eklenmişse satırında ve eksiklerde yazar.
    const secili = (x: string) => x.slice(0, x.lastIndexOf('eq-add'));
    expect(secili(html(eski))).toContain('Hat of Many Spells');
    expect(secili(html(eski))).not.toContain('Takılamaz');
    const yeni = html(bos, eski);
    expect(secili(yeni)).toContain('Takılamaz: yalnız Wizard uyumlanabilir.');
    expect(yeni).toContain('Hat of Many Spells: Takılamaz: yalnız Wizard uyumlanabilir.');
  });

  it('İngilizcesi', () => {
    setLang('en');
    try {
      const m = html(kayit({ classId: 'fighter' }));
      expect(m).toContain('only a Wizard can attune to it.');
      expect(m).toContain('needs the Spellcasting or Pact Magic feature.');
      expect(buyulu(kayit({ classId: 'fighter' }), 'Dwarven Thrower')).toContain('only a Dwarf or someone wearing a Belt of Dwarvenkind can attune to it.');
    } finally { setLang('tr'); }
  });

  it('Akın ödülü: koşulu tutmayan karaktere verilmez', () => {
    const f = kayit({ classId: 'fighter', itemNames: [] }).sheet;
    expect(esyaUygun(f, esya('holy-avenger'))).toBe(false);
    expect(esyaUygun({ ...f, classId: 'paladin', weapons: [{ name: 'Longsword' }] }, esya('holy-avenger'))).toBe(true);
    expect(esyaUygun(f, esya('ring-of-protection'))).toBe(true);
  });
});
