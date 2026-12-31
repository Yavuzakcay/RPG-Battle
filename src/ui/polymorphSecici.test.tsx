/** Görev BICIM-KALAN: Polymorph biçim seçicinin listesi (CR sınırı, sıra), kart bilgisi, "Otomatik" ve geçersiz seçimin düşmesi. */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { bicimBilgisi, gecerliBicim, PolymorphSecici, polymorphListesi } from './PolymorphSecici';
import { bicimUyar } from './BicimSuzgeci';
import { combatantFromMonster } from '../battle/create';
import { mk, setup } from '../battle/fixtures';
import { polymorphForm } from '../battle/polymorph';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { getMonster } from '../data';
import { crNumber } from '../data/monsterEnv';
import { setLang, t } from '../i18n';

const state = { ...setup('Düz'), kuralSurumu: CURRENT_RULES };
const buyucu = mk('W', { level: 7 }), dost = mk('D', { level: 3, name: 'Bora' });
const ogre = { ...combatantFromMonster(getMonster('ogre'), { id: 'O' }), side: 'enemies' as const };
const html = (hedef = dost, secim: string | null = null) => renderToStaticMarkup(<PolymorphSecici state={state} buyucu={buyucu} hedef={hedef} secim={secim} onSec={() => {}} />);

describe('Polymorph biçim seçici', () => {
  it('dostta seviye, düşmanda CR sınırı; ilk sıradaki (SRD) biçim motorun kendi seçimiyle aynı değerde', () => {
    const d = polymorphListesi(state, buyucu, dost), o = polymorphListesi(state, buyucu, ogre);
    expect([Math.max(...d.map((m) => crNumber(m.cr))), Math.max(...o.map((m) => crNumber(m.cr)))]).toEqual([3, 2]);
    expect(crNumber(d[0]!.cr)).toBe(crNumber(polymorphForm(buyucu, dost, undefined, CURRENT_RULES)!.cr));
    expect(o[0]!.hp).toBe(polymorphForm(buyucu, ogre, undefined, CURRENT_RULES)!.hp);
    expect(html()).toContain(t().effects.poly.sinirSeviye('Bora', 3));
    expect(html(ogre).replaceAll('&#x27;', "'")).toContain(t().effects.poly.sinirCr(ogre.name, '2'));
  });
  it('kart: can, AC, hızlar, saldırı; füzyonda yüzme hızı; TR ve EN', () => {
    expect(bicimBilgisi(getMonster('wolf'))).toEqual({ sayi: 'CR 1/4 · 11 can · AC 12 · 40 ft', saldiri: expect.stringMatching(/^Bite \+4 1d6\+2 / ) });
    expect(bicimBilgisi(getMonster('lanternfin')).sayi).toContain(`yüzme ${getMonster('lanternfin').swim} ft`);
    setLang('en');
    try { expect(bicimBilgisi(getMonster('wolf')).sayi).toContain('11 HP'); expect(html()).toContain('Automatic'); } finally { setLang('tr'); }
  });
  it('"Otomatik" seçimsizken işaretli; seçili kart sayfanın dışında da görünür; arama ada göre', () => {
    expect(html()).toMatch(/aria-checked="true"[^>]*data-testid="poly-oto"/);
    expect(html()).not.toContain('data-testid="poly-rat"');
    expect(html(dost, 'rat')).toMatch(/aria-checked="true"[^>]*data-testid="poly-rat"/);
    expect(polymorphListesi(state, buyucu, dost).filter((m) => bicimUyar(m, { ara: 'dire wo', tur: null })).map((m) => m.id)).toEqual(['dire-wolf']);
  });
  it('hedefe uymayan seçim düşer', () => {
    expect([gecerliBicim(state, dost, 'giant-ape'), gecerliBicim(state, dost, 'wolf'), gecerliBicim(state, undefined, 'wolf')]).toEqual([null, 'wolf', null]);
  });
});
