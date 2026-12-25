/**
 * Görev METIN-DUZELT PR A (yalnız görünüm): Şair Kalemin Gücü'nün beceri seçimi güç panelinde; kartı tek cümleden uzun alt sınıf
 * gücünde tam metin ⓘ'de (hak, bedel, menzil yalnız Dungeondex'te kalmaz); karakter kâğıdında alt sınıftan gelen uzmanlık işaretli.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { FeaturesPanel, splitFeatures } from './builder/Features';
import { featureRest, featureSummary } from '../ui/descriptions';
import { gainedFeatures } from '../rules/classFeatures';
import { findSubclass } from '../rules/subclasses';
import { beceriSecimKey } from '../rules/stats';
import { blankCharacter } from '../rules/builder';
import { sheetModel } from './sheet/sheetModel';

const bos = () => {};
const panel = (classId: string, level: number, subclassId: string, choices: Record<string, string> = {}, skills: string[] = []) => renderToStaticMarkup(
  <FeaturesPanel classId={classId} level={level} subclassId={subclassId} experimentalFrom={6} choices={choices} onChoose={bos} metamagic={[]} onMetamagic={bos}
    invocations={[]} onInvocations={bos} known={[]} weapons={[]} onPact={bos} forms={[]} onForms={bos} skills={skills} />);
const sair = findSubclass('bard', 'imza_sair')!;

describe('Kalemin Gücü: iki beceri seçilir', () => {
  it('iki seçim kutusu; seçilmemişken Performance ve History; seçilen beceri öbür kutuda yok; zaten ustaysa not', () => {
    const m = panel('bard', 3, 'imza_sair', {}, ['stealth']);
    expect(m).toContain('2 beceri seç:');
    // Güç adı arayüzde İngilizce (SD4): Pen's Power.
    const kutu = m.match(/<select aria-label="Pen&#x27;s Power[^>]*>.*?<\/select>/gs) ?? [];
    expect(kutu).toHaveLength(2);
    expect(kutu[0]).toContain('<option value="performance" selected="">');
    expect(kutu[1]).toContain('<option value="history" selected="">');
    expect(kutu[0]).not.toContain('value="history"');
    expect(kutu[0]).toMatch(/value="stealth">[^<]*zaten ustasın: uzmanlık/);
    expect(panel('bard', 3, 'imza_sair', { [beceriSecimKey(sair, 1)]: 'arcana' })).toContain('<option value="arcana" selected="">');
  });
  it('seçim isteyen güç ana listede kalır', () => {
    const { main } = splitFeatures(gainedFeatures('bard', 20, 'imza_sair'), 'bard', 'imza_sair', 20);
    expect(main.map((f) => f.id)).toContain('pens-power');
  });
  it('karakter kâğıdında seçilen beceri yetkin, zaten yetkin olunan uzman', () => {
    const c = blankCharacter('s');
    const s = { ...c, sheet: { ...c.sheet, classId: 'bard', subclassId: 'imza_sair', level: 3, skills: ['arcana' as const], featureChoices: { [beceriSecimKey(sair, 1)]: 'arcana', [beceriSecimKey(sair, 2)]: 'stealth' } } };
    const sk = sheetModel(s, 'tr').skills;
    expect(sk.find((x) => x.skill === 'arcana')).toMatchObject({ proficient: true, expertise: true });
    expect(sk.find((x) => x.skill === 'stealth')).toMatchObject({ proficient: true, expertise: false });
    expect(sk.find((x) => x.skill === 'performance')).toMatchObject({ proficient: false });
  });
});

describe('kartın devamı ⓘ\'de', () => {
  const f = (cls: string, sub: string, id: string) => gainedFeatures(cls, 20, sub).find((x) => x.id === id)!;
  it('tek cümlelik kartta ⓘ yok, uzun kartta tamamı', () => {
    expect(featureRest(f('fighter', 'imza_imparator', 'royal-word'), 'fighter', 'imza_imparator', 'tr')).toBe('');
    const uzun = f('rogue', 'imza_infazci', 'verdict');
    const tam = featureRest(uzun, 'rogue', 'imza_infazci', 'tr');
    expect(tam).toContain('yeni hüküm hak harcamaz');
    expect(tam.startsWith(featureSummary(uzun, 'rogue', 'imza_infazci', 'tr'))).toBe(true);
    expect(featureRest(uzun, 'rogue', 'imza_infazci', 'en')).toContain('costs no use');
    expect(panel('rogue', 3, 'imza_infazci')).toContain('aria-label="Verdict: tam metin"');
  });
});
