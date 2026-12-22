/** HIZALANMA-KAYDIR: oluşturucuda eksen kaydırıcıları, denge göstergesi ve gerekçeler; kayıtlı karakterde kaydırıcı yok, değerleri aynı. */
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Builder, withAlignment } from './Builder';
import { newCharacter } from '../rules/builder';
import { withSuggestions } from './builderDefaults';
import { ALIGN, axesOf, equalAxes, newAlignment, newAlignmentAt, pointOf, startContributions, startValue, type Alignment } from '../rules/alignment';
import { pickSquare, shiftAxis, withShift } from '../rules/alignmentShift';
import { setLang, t } from '../i18n';
import { backgrounds } from '../rules/backgrounds';

const fresh = () => withSuggestions(newCharacter('hk'));
const draw = (c: ReturnType<typeof fresh>) => { const h = renderToStaticMarkup(<Builder initial={c} step={'summary' as never} onSave={() => {}} onCancel={() => {}} />); return h.slice(h.indexOf('class="align-step"')); };
const values = (h: string) => [...h.matchAll(/<input type="range"[^>]*class="align-range"[^>]*value="(-?\d+)"/g)].map((m) => Number(m[1]));
afterEach(() => setLang('tr'));

describe('HIZALANMA-KAYDIR oluşturucu', () => {
  it('yeni karakter: on iki kaydırıcı önerilen değerde, denge kalan 0, "Öneriye dön" kapalı', () => {
    const c = fresh(), h = draw(c), x = axesOf(startValue(startContributions(c.sheet)));
    expect(values(h)).toEqual(Object.values(x));
    expect((h.match(/align-balance/g) ?? []).length).toBe(2);
    expect((h.match(/Kalan 0/g) ?? []).length).toBe(2);
    expect(h).toMatch(new RegExp(`disabled=""[^>]*>${t().view.hizalanma.shiftReset}`));
  });
  it('gerekçeler: her kaynağın Düzen ve erdem gerekçesi, TR ve EN', () => {
    const c = fresh(), list = startContributions(c.sheet);
    for (const lang of ['tr', 'en'] as const) {
      setLang(lang);
      const h = draw(c), r = h.slice(h.indexOf('class="align-reasons"'));
      expect((r.match(/data-gerekce="duzen"/g) ?? []).length).toBe(list.length);
      expect((r.match(/data-gerekce="erdem"/g) ?? []).length).toBe(list.length);
      const text = renderToStaticMarkup(<i>{list[0]!.gerekceDuzen![lang]}</i>).slice(3, -4);
      expect(r).toContain(text);
    }
  });
  it('kayıtlı karakter: kaydırıcı yok; eski ±66 ve kaydırılmış başlangıç aynen', () => {
    const p = pointOf(equalAxes(66, -66)), s = pickSquare('pos', 'neg', startValue(startContributions(fresh().sheet)));
    const moved = withShift(s, shiftAxis(axesOf(s), 'cesaret', ALIGN.eksen));
    for (const a of [{ ...newAlignmentAt('pos', 'neg'), ...p, baslangic: p } as Alignment, moved]) {
      const h = draw({ ...fresh(), hizalanma: a });
      expect(values(h)).toEqual([]);
      expect(h).toContain(`${t().view.hizalanma.law} ${a.duzen}<`);
      expect(h).toContain(`${t().view.hizalanma.good} ${a.iyilik}<`);
    }
  });
  it('HIZALANMA-UC: kayıtlı otomatik karakterin değeri tablo değişse de sihirbazda aynı kalır; alt sınıfı değişince yeni tablodan', () => {
    // Eski tablodan kalma başlangıç: bugünkü hesapla aynı değil.
    const eski = newAlignment(pointOf(equalAxes(17, -9)), 'otomatik');
    const c = { ...fresh(), hizalanma: eski };
    expect(withAlignment({ ...c, name: 'Yeni ad' } as typeof c, c).hizalanma).toEqual(eski);
    expect(draw(c)).toContain(`${t().view.hizalanma.good} ${eski.iyilik}<`);
    // GECMIS-GUNCELLE: tablosu değişen (ve yeni) geçmişlerin kayıtlı karakteri de aynı kalır; yeni karakter yeni satırı alır.
    for (const b of backgrounds) {
      const k = { ...c, sheet: { ...c.sheet, backgroundId: b.id } };
      expect(withAlignment({ ...k, name: 'x' } as typeof k, k).hizalanma, b.id).toEqual(eski);
      const tasinan = { ...k, hizalanma: { ...eski, katkiCarpani: 1.8, esitBaslangic: true as const } }; // ±50 kaydından taşınmış
      expect(withAlignment({ ...tasinan, name: 'x' } as typeof k, tasinan).hizalanma, b.id).toEqual(tasinan.hizalanma);
      const { hizalanma: _h, ...yeni } = k;
      expect(withAlignment(yeni as typeof k, yeni as typeof k).hizalanma!.baslangic, b.id).toEqual(startValue(startContributions(k.sheet)));
    }
    const baska = { ...c, sheet: { ...c.sheet, subclassId: 'zafer-yemini' } };
    expect(withAlignment(baska, c).hizalanma!.baslangic).toEqual(startValue(startContributions(baska.sheet)));
  });
});
