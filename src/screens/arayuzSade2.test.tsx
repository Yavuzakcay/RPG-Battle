/**
 * Görev ARAYUZ-SADE-2 (yalnız karakter sihirbazı): Hızlı kur tek ekranı, eksik yokken her adımda Kaydet, son adımda Hikâye ve
 * Alignment katları, öneri boşluklarının kapanması (Human kültürü, Fighting Style, Human Versatile, sınıfa göre geçmiş ve Magic
 * Initiate seçimleri, `icerik/` yokken imza alt sınıf yedeği), kalkanla çelişmeyen Fighter donanımı.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Builder, wizardSteps } from './Builder';
import { classes, races } from '../data';
import { characterIssues, newCharacter, switchClass, withSkills, type SavedCharacter } from '../rules/builder';
import { pickSubclass, reSuggestAfterClassSwitch, recommendedBackground, withSuggestions } from './builderDefaults';
import { isStyleChoice } from '../rules/advancement';
import { magicInitiateOf } from '../rules/backgrounds';
import { subclassesOf } from '../rules/classFeatures';
import { t } from '../i18n';

const fresh = (classId: string, level = 1, raceId = 'human'): SavedCharacter => {
  const c = newCharacter('as2');
  return withSuggestions({ ...c, sheet: { ...c.sheet, classId, level, raceId, baseScores: switchClass(c, classId, { baseScores: undefined }).sheet.baseScores } });
};
const issues = (c: SavedCharacter) => characterIssues(withSkills(c)).map((x) => x.text);

describe('ARAYUZ-SADE-2 öneriler', () => {
  it('geçmiş önerisi veriden: Cleric Acolyte, Wizard Sage, Rogue Criminal, Fighter/Barbarian/Paladin/Ranger/Monk Asker', () => {
    expect(recommendedBackground('cleric')).toBe('acolyte');
    expect(recommendedBackground('wizard')).toBe('sage');
    expect(recommendedBackground('rogue')).toBe('criminal');
    for (const k of ['fighter', 'barbarian', 'paladin', 'ranger', 'monk']) expect(recommendedBackground(k), k).toBe('soldier');
    expect(fresh('cleric').sheet.backgroundId).toBe('acolyte');
  });
  it('her sınıf × 1/3/5/9. seviye × her tür: öneriler eksiksiz karakter üretir', () => {
    for (const k of classes) for (const level of [1, 3, 5, 9]) for (const r of races) {
      const c = fresh(k.id, level, r.id);
      expect(issues(c), `${r.id} ${k.id} ${level}`).toEqual([]);
    }
  });
  it("Human: kültür önerili, Versatile köken feat'i geçmişin feat'iyle çakışmaz", () => {
    for (const k of classes) {
      const c = fresh(k.id);
      expect(c.sheet.lineageId, k.id).toBe('tenhausser');
      expect(c.sheet.speciesFeat, k.id).toBeTruthy();
      expect(c.sheet.speciesFeat).not.toBe(k.id === 'rogue' ? 'alert' : '-');
    }
  });
  it('Fighting Style yuvası önerili (Fighter 1, Paladin 2, Ranger 2)', () => {
    for (const [k, lv] of [['fighter', 1], ['paladin', 2], ['ranger', 2]] as const) {
      expect((fresh(k, lv).sheet.advancements ?? []).some((a) => isStyleChoice(a.featId)), k).toBe(true);
    }
  });
  it('Magic Initiate (Acolyte, Sage) seçimleri dolu; Bard yeteneği CHA', () => {
    for (const k of ['cleric', 'wizard', 'bard']) {
      const mi = magicInitiateOf(fresh(k).sheet);
      expect(mi?.cantrips.length, k).toBe(2);
      expect(mi?.spell, k).toBeTruthy();
    }
    expect(magicInitiateOf(fresh('bard').sheet)?.ability).toBe('cha');
  });
  it('sınıf değişince dokunulmamış geçmiş yeni sınıfa geçer, elle seçilen korunur', () => {
    const f = fresh('fighter');
    const toCleric = reSuggestAfterClassSwitch(f, switchClass(f, 'cleric'));
    expect(toCleric.sheet.backgroundId).toBe('acolyte');
    expect(issues(toCleric)).toEqual([]);
    const own = { ...f, sheet: { ...f.sheet, backgroundId: 'sage' } };
    expect(reSuggestAfterClassSwitch(own, switchClass(own, 'rogue')).sheet.backgroundId).toBe('sage');
  });
  it('Fighter kiti kalkanla çelişen iki elli silah içermez', () => {
    const c = fresh('fighter');
    expect(c.sheet.shield).toBe(true);
    expect((c.sheet.weapons ?? []).map((w) => w.name)).not.toContain('Light crossbow');
  });
  it('icerik/ yokken alt sınıf önerisi imza alt sınıfına düşer (cinsiyet kuralına uyan; Karadul önerilmez)', () => {
    const ours = (k: string, g: string) => subclassesOf(k).filter((x) => x.ev && (!x.cinsiyet || x.cinsiyet === g));
    const bard = pickSubclass(undefined, ours('bard', 'erkek'));
    expect(subclassesOf('bard').find((x) => x.id === bard)?.evKurali).not.toBeUndefined();
    expect(pickSubclass(undefined, ours('fighter', 'kadin'))).toBeUndefined();
    expect(pickSubclass(undefined, ours('fighter', 'erkek'))).toBeTruthy();
    expect(pickSubclass(undefined, ours('druid', 'kadin'))).toBeUndefined();
    expect(pickSubclass('life-domain', [])).toBe('life-domain');
  });
});

describe('ARAYUZ-SADE-2 arayüz', () => {
  const W = t().builder.wiz;
  it('adımlar: Hikâye ve Alignment ayrı adım değil (büyüsüz 6, büyücü 7); son adım Özet', () => {
    expect(wizardSteps(fresh('fighter').sheet)).toEqual(['character', 'scores', 'skills', 'progress', 'equipment', 'summary']);
    expect(wizardSteps(fresh('wizard').sheet)).toHaveLength(7);
  });
  // Görev HAZIR-24: Hızlı kur, yeni karakterin ilk seçiminde "Sıfırdan yarat" denince açılır (burada taslakla o hâlinde).
  it('Sıfırdan yarat Hızlı kuru açar: ad, tür, sınıf, Kaydet ve Ayrıntılı düzenle', () => {
    const html = renderToStaticMarkup(<Builder initial={newCharacter('q')} suggest taslak={{ c: fresh('fighter'), adim: 'character', hizli: true }} onSave={() => {}} onCancel={() => {}} />);
    expect(html).toContain(W.quickTitle);
    expect(html).toContain(W.quickDetail);
    expect(html).toContain('race-grid');
    expect(html).toContain('class-grid');
    expect(html).not.toContain('wiz-steps');
  });
  it('eksik yokken ara adımda da Kaydet görünür', () => {
    const html = renderToStaticMarkup(<Builder initial={fresh('fighter')} step="scores" onSave={() => {}} onCancel={() => {}} />);
    expect(html).toContain(`>${W.save}<`);
    expect(html).toContain(`>${W.next}<`);
  });
  it('son adım: Hikâye ve Alignment katları, Alignment önerili satırla; eski adım adıyla açılış son adıma gider', () => {
    const html = renderToStaticMarkup(<Builder initial={fresh('fighter')} step="alignment" onSave={() => {}} onCancel={() => {}} />);
    expect(html).toContain('story-fold');
    expect(html).toContain('align-picker');
    expect(html).toContain('story-fields');
  });
  it('Human kültürü seçilmediğinde uyarı değil not (eksik sayılmaz)', () => {
    const c = fresh('fighter');
    const bare = { ...c, sheet: { ...c.sheet, lineageId: undefined } };
    const html = renderToStaticMarkup(<Builder initial={bare} step="character" onSave={() => {}} onCancel={() => {}} />);
    expect(html).toContain(W.lineageOptionalHint);
    expect(html).not.toContain(`⚠ ${W.lineageOptionalHint}`);
  });
});
