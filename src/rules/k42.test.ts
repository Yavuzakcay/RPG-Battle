/**
 * Kuyruk 42: 18 geçmiş (SRD'nin 4'ü + 14 özgün; dokuzuncusu Korsan, GECMIS-GUNCELLE; onuncusu Yetim, GECMIS-YETIM; son dördü GECMIS-SON). Kural yapısı, beceri kapsamı ve çökme duman testi.
 */
import { describe, expect, it } from 'vitest';
import { MI_LISTS, backgrounds, backgroundById, backgroundSkills, bonusesOf, magicInitiateOf, originFeatOf } from './backgrounds';
import { resourceDef } from './classFeatures';
import { fullStatus, longRestStatus } from './characterRest';
import { blankCharacter, characterIssues, newCharacter, suggestedScores } from './builder';
import { combatantFromSheet } from '../battle/create';
import { classes, races } from '../data';
import { SKILLS, type Skill } from './skills';

const ORIGIN = ['alert', 'magic-initiate', 'savage-attacker', 'skilled'];

describe('Kuyruk 42: geçmişler', () => {
  it('18 geçmiş; SRD\'nin 4\'ü aynı, 14 özgün; her birinde 3 yetenek, SRD köken feat\'i, 2 beceri, alet, TR/EN tanım', () => {
    expect(backgrounds.length).toBe(18);
    expect(backgrounds.filter((b) => !b.ozgun).map((b) => b.id)).toEqual(['acolyte', 'criminal', 'sage', 'soldier']);
    for (const b of backgrounds) {
      expect(new Set(b.abilities).size, b.id).toBe(3);
      expect(ORIGIN, b.id).toContain(b.feat);
      // GECMIS-SON: Bard listesi oyuna özgü, yalnız Sanatkâr'da.
      if (b.feat === 'magic-initiate') expect(b.id === 'sanatkar' ? ['bard'] : [...MI_LISTS], b.id).toContain(b.featList);
      expect(b.skills.length, b.id).toBe(2);
      for (const s of b.skills) expect(SKILLS[s as Skill], `${b.id}:${s}`).toBeTruthy();
      expect(b.tool.tr && b.tool.en && b.summary.tr && b.summary.en && b.name.tr && b.name.en, b.id).toBeTruthy();
    }
  });
  it('GECMIS-GUNCELLE: Korsan (Akhalat) kaydı; Mürettebat Khadyrga, Soylu Saf Kent (EN Marble City, SEHIR-ADI)', () => {
    expect(backgroundById('akhalat-korsani')).toMatchObject({ ozgun: true, name: { tr: 'Korsan', en: 'Pirate' }, abilities: ['str', 'dex', 'cha'], feat: 'savage-attacker',
      skills: ['intimidation', 'acrobatics'], tool: { en: "Navigator's Tools" } });
    expect(backgroundById('akhalat-korsani')!.srd).toBeUndefined();
    for (const l of ['tr', 'en'] as const) {
      const s = (id: string) => backgroundById(id)!.summary[l];
      expect(s('akhalat-korsani')).toContain('Akhalat'); expect(s('akhalat-korsani')).not.toContain('Khadyrga');
      expect(s('denizci')).toContain('Khadyrga'); expect(s('denizci')).not.toContain('Akhalat');
      for (const id of ['soylu', 'criminal', 'soldier']) expect(s(id), id).toContain(l === 'tr' ? 'Saf Kent' : 'Marble City');
      expect(s('sage')).toContain(l === 'tr' ? 'Batakvadi' : 'Bogvale');
      for (const id of ['buz-madencisi', 'gezgin-ozan']) { expect(s(id), id).toContain(l === 'tr' ? 'Taş Eyer' : 'Stonesaddle'); expect(s(id), id).toContain('Karkedon'); }
      expect(s('tuccar')).toContain('Khadyrga');
    }
  });
  it('GECMIS-YETIM: Yetim kaydı; kıtası yok (kıtadan bağımsız), öbür özgün geçmişlerin kıtası var', () => {
    expect(backgroundById('yetim')).toMatchObject({ ozgun: true, name: { tr: 'Yetim', en: 'Orphan' }, abilities: ['dex', 'con', 'cha'], feat: 'skilled',
      skills: ['insight', 'stealth'], tool: { tr: "Aşçı takımı (Cook's Utensils)", en: "Cook's Utensils" } });
    expect(backgroundById('yetim')!.srd).toBeUndefined();
    expect(backgrounds.filter((b) => b.ozgun && !b.kita).map((b) => b.id)).toEqual(['yetim', 'zanaatkar', 'esnaf', 'sanatkar', 'munzevi']);
  });
  it('GECMIS-SON: Zanaatkâr, Esnaf, Sanatkâr, Münzevi kayıtları; Tüccar, Esnaf ve Zanaatkâr metinde ayrışır', () => {
    const rec = (id: string) => { const b = backgroundById(id)!; return [b.name.tr, b.name.en, b.abilities.join('/'), b.feat + (b.featList ? `:${b.featList}` : ''), b.skills.join('+'), b.tool.en, b.ozgun, b.srd]; };
    expect(['zanaatkar', 'esnaf', 'sanatkar', 'munzevi'].map(rec)).toEqual([
      ['Zanaatkâr', 'Artisan', 'str/dex/int', 'skilled', 'investigation+sleightOfHand', "Smith's Tools", true, undefined],
      ['Esnaf', 'Shopkeeper', 'con/int/cha', 'skilled', 'persuasion+perception', "Brewer's Supplies", true, undefined],
      ['Sanatkâr', 'Artist', 'dex/wis/cha', 'magic-initiate:bard', 'performance+perception', "Painter's Supplies", true, undefined],
      ['Münzevi', 'Hermit', 'str/int/wis', 'magic-initiate:druid', 'medicine+religion', 'Herbalism Kit', true, undefined],
    ]);
    const tr = (id: string) => backgroundById(id)!.summary.tr;
    expect(tr('zanaatkar')).toContain('Malı yapan sendin'); expect(tr('esnaf')).toContain('Dükkânı işleten sendin'); expect(tr('tuccar')).toContain('kervanlarıyla');
  });
  it('GECMIS-SON: Sanatkâr\'ın Bard listesi: iki cantrip + bir büyü, CHA ile, uzun dinlenmede bir kez slotsuz; serbest seçimde Bard yok', () => {
    expect([...MI_LISTS]).toEqual(['cleric', 'druid', 'wizard']);
    const base = blankCharacter('sanatkar').sheet;
    const sheet = { ...base, name: 'Ressam', classId: 'fighter', level: 1, backgroundId: 'sanatkar', magicInitiate: { bard: { cantrips: ['Vicious Mockery', 'Starry Wisp'], spell: 'Healing Word' } } };
    expect(magicInitiateOf(sheet)).toEqual({ list: 'bard', cantrips: ['Vicious Mockery', 'Starry Wisp'], spell: 'Healing Word', ability: 'cha' });
    const c = combatantFromSheet(sheet, { id: 'A', ownerId: 'p1' });
    expect(c.spellNames).toEqual(expect.arrayContaining(['Vicious Mockery', 'Starry Wisp', 'Healing Word']));
    expect(c.freeSpells).toEqual({ 'Healing Word': 'magic-initiate-bard' });
    expect(c.resources['magic-initiate-bard']).toBe(1);
    expect(resourceDef('magic-initiate-bard')).toMatchObject({ name: 'Magic Initiate (Bard)', featList: 'bard', recharge: { long: 'all' } });
    const used = { ...fullStatus(sheet), resources: { ...fullStatus(sheet).resources, 'magic-initiate-bard': 0 } };
    expect(longRestStatus(sheet, used).resources['magic-initiate-bard']).toBe(1);
  });
  it('18 becerinin her biri en az bir geçmişte', () => {
    const covered = new Set(backgrounds.flatMap((b) => b.skills));
    expect([...Object.keys(SKILLS)].filter((s) => !covered.has(s as Skill))).toEqual([]);
  });
  it('ASI kuralı (SRD 5.2.1): yalnızca geçmişin üç yeteneği; +2/+1 ya da +1/+1/+1', () => {
    for (const b of backgrounds) {
      const [a, c, d] = b.abilities;
      expect(bonusesOf({ backgroundId: b.id, backgroundBonuses: { [a!]: 2, [c!]: 1 } }), b.id).toEqual({ [a!]: 2, [c!]: 1 });
      expect(bonusesOf({ backgroundId: b.id, backgroundBonuses: { [a!]: 1, [c!]: 1, [d!]: 1 } }), b.id).toEqual({ [a!]: 1, [c!]: 1, [d!]: 1 });
    }
  });
  it('eski kayıt: geçmiş yoksa eskisi gibi; yeni karakter Soldier', () => {
    expect(blankCharacter('x').sheet.backgroundId).toBeUndefined();
    expect(newCharacter('x').sheet.backgroundId).toBe('soldier');
    expect(backgroundById(undefined)).toBeUndefined();
  });
  it('duman testi: 18 geçmiş × 12 sınıf × 2 seviye (432 ≥ 180 kombinasyon; ırklar dönerek) çökmez, köken feat\'i kilitli', () => {
    let n = 0;
    for (const b of backgrounds) {
      for (const [ci, cls] of classes.entries()) {
        for (const level of [1, 5]) {
          const base = newCharacter(`k42-${b.id}-${cls.id}-${level}`);
          const race = races[(ci + n) % races.length]!;
          const [a, c] = b.abilities;
          const sheet = { ...base.sheet, classId: cls.id, raceId: race.id, level, backgroundId: b.id, baseScores: suggestedScores(cls.id), backgroundBonuses: { [a!]: 2, [c!]: 1 } };
          const saved = { ...base, sheet };
          expect(() => characterIssues(saved), `${b.id}/${cls.id}/${level}`).not.toThrow();
          expect(originFeatOf(sheet), b.id).toBe(b.feat);
          expect(backgroundSkills(sheet)).toEqual(b.skills);
          const c0 = combatantFromSheet(sheet, { id: 'A', ownerId: 'p1' });
          expect(c0.maxHp, `${b.id}/${cls.id}/${level}`).toBeGreaterThan(0);
          n++;
        }
      }
    }
    expect(n).toBeGreaterThanOrEqual(180);
  });
});
