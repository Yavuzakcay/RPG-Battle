/** Görev BOYUT-ALT-SINIF (yalnız arayüz): kalıcı büyümenin özellik satırı oluşturucuda ve karakter kâğıdında, iki dilde. */
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { setLang } from '../i18n';
import type { CharacterSheet } from '../rules/stats';
import { newCharacter } from '../rules/builder';
import { FeaturesPanel } from './builder/Features';
import { sheetModel } from './sheet/sheetModel';

const bos = () => {};
const panel = (classId: string, level: number, subclassId: string) => renderToStaticMarkup(<FeaturesPanel classId={classId} level={level} subclassId={subclassId} experimentalFrom={6} choices={{}} onChoose={bos}
  metamagic={[]} onMetamagic={bos} invocations={[]} onInvocations={bos} known={[]} weapons={[]} onPact={bos} forms={[]} onForms={bos} />);
const AD = { tr: 'Yemin Heybeti', en: 'Oathbound Stature' };

afterEach(() => setLang('tr'));

describe('BOYUT-ALT-SINIF: kâğıttaki satır', () => {
  it('oluşturucu: 7. seviye paladinde var, 6. seviyede ve başka sınıfta yok; İngilizcesi de var', async () => {
    expect([panel('paladin', 7, 'oath-of-devotion'), panel('paladin', 6, 'oath-of-devotion'), panel('fighter', 7, 'champion')].map((x) => x.includes(AD.tr))).toEqual([true, false, false]);
    await setLang('en');
    expect(panel('paladin', 7, 'oath-of-devotion')).toContain(AD.en);
  });
  it('karakter kâğıdı: çoklu sınıfta Paladin seviyesine bakar', () => {
    const c = newCharacter('b192');
    const say = (s: Partial<CharacterSheet>, lang: 'tr' | 'en' = 'tr') => sheetModel({ ...c, sheet: { ...c.sheet, classId: 'paladin', subclassId: 'oath-of-devotion', ...s } }, lang).features.filter((f) => f.name === AD[lang]).map((f) => f.level);
    expect([say({ level: 7 }), say({ level: 6 }), say({ level: 7 }, 'en')]).toEqual([[7], [], [7]]);
    const cok = (n: number) => ({ level: 9, classes: [{ classId: 'paladin', level: n, subclassId: 'oath-of-devotion' }, { classId: 'fighter', level: 9 - n, subclassId: 'champion' }] });
    expect([say(cok(7)), say(cok(6))]).toEqual([[7], []]);
  });
});
