/** Görev FUZYON-56 eki 2 (yalnız arayüz): Wild Shape biçim seçicisinin arama kutusu, "Hepsi / Hayvan / Füzyon" süzgeci ve füzyon etiketi. */
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { eligibleForms, wildShapeFeature } from '../battle/druid';
import { combatantFromSheet } from '../battle/create';
import { isFusionForm } from '../battle/fuzyonBicim';
import { monsters } from '../data';
import { setLang, t } from '../i18n';
import { blankCharacter } from '../rules/builder';
import { bicimUyar, BicimSuzgeci, BOS_SUZGEC } from '../ui/BicimSuzgeci';
import { FormPicker, fusionLabel } from './builder/Features';

const bos = () => {};
const secici = (level: number, forms: string[] = []) => renderToStaticMarkup(<FormPicker classId="druid" level={level} subclassId="circle-of-the-land" forms={forms} onForms={bos} />);
const liste = (level: number) => eligibleForms(monsters, wildShapeFeature(combatantFromSheet({ ...blankCharacter('d').sheet, classId: 'druid', subclassId: 'circle-of-the-land', level }, { id: 'A', ownerId: 'p' }))!, level);

afterEach(() => setLang('tr'));

describe('biçim seçici', () => {
  it('arama kutusu ve üç seçenekli süzgeç iki dilde; ilk sayfa 24 kart, kalanı düğmeyle', async () => {
    const h = secici(8);
    for (const x of ['form-ara', 'form-suz-hepsi', 'form-suz-hayvan', 'form-suz-fuzyon', 'form-daha', '>Hepsi<', '>Hayvan<', '>Füzyon<']) expect(h, x).toContain(x);
    expect(h.match(/class="form-card/g)).toHaveLength(24);
    await setLang('en');
    const e = renderToStaticMarkup(<BicimSuzgeci deger={BOS_SUZGEC} onChange={bos} />);
    for (const x of ['>All<', '>Beast<', '>Fusion<']) expect(e, x).toContain(x);
  });

  it('süzgeç hayvan ve füzyonu ayırır; arama İngilizce adla, füzyonda Türkçe adla da bulur', () => {
    const l = liste(8), say = (tur: 'hayvan' | 'fuzyon' | null, ara = '') => l.filter((m) => bicimUyar(m, { tur, ara })).map((m) => m.id);
    expect(say(null)).toHaveLength(l.length);
    expect(say('fuzyon').every(isFusionForm)).toBe(true);
    expect(say('hayvan').some(isFusionForm)).toBe(false);
    expect(say('hayvan').length + say('fuzyon').length).toBe(l.length);
    expect(say('fuzyon')).toHaveLength(41);
    for (const ara of ['tavuskuğu', 'TAVUSKUĞU', 'peaswan', ' Peas ']) expect(say(null, ara), ara).toEqual(['peaswan']);
    expect(say('hayvan', 'peaswan')).toEqual([]);
    expect(say(null, 'wolf')).toContain('wolf');
  });

  it('amacı olmayan füzyonda boş "Füzyon: " yok; seçili biçim ilk sayfada değilse de görünür', () => {
    const F = t().builder.formFusion;
    expect(fusionLabel('peaswan', F)).toBe('Füzyon');
    expect(fusionLabel('lanternfin', F)).toMatch(/^Füzyon: \S/);
    const h = secici(8, ['unlucky-wasp', 'web-tiger']);
    expect(h).toContain('Uğursuz Arı');
    expect(h).toContain('Örümcek Kaplan');
    expect(h).not.toMatch(/Füzyon:\s*</);
    // Seviye düşünce alınamayan füzyon da "artık uygun değil" satırında durur.
    expect(secici(2, ['peaswan'])).toMatch(/form-card on stale[\s\S]*Peaswan/);
  });
});
