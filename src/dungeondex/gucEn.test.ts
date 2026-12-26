/** Görev METIN-DUZELT PR F: İngilizcesi yazılan eşya gücü kartta İngilizce görünür; metinde Türkçe harf kalmaz, sayılar iki dilde aynı. */
import { expect, it } from 'vitest';
import { items } from '../data';
import { gucYazisi } from '../ui/trDesc';

const GUCLER = items.flatMap((x) => (x.katalog?.ozellikler ?? []).filter((o) => o.en).map((o) => ({ id: `${x.id}/${o.ad}`, o })));
/** Metindeki sayı ve zarlar (yazıyla yazılan "bir", "one" sayılmaz). */
const sayilar = (s: string) => [...new Set(s.replace(/(\d)d(\d)/g, '$1z$2').match(/\d+(?:z\d+)?/g) ?? [])].sort();

it('en az 52 güç iki dilli', () => expect(GUCLER.length).toBeGreaterThanOrEqual(52));
it.each(GUCLER.map((g) => [g.id, g.o] as const))('%s', (_id, o) => {
  expect(o.durum).toBe('calisir');
  expect(o.oyuncuNotu).toBeUndefined();
  const en = gucYazisi(o, 'en');
  expect(en.tr).toBe(false);
  expect(`${en.ad} ${en.metin}`).not.toMatch(/[ğĞıİşŞçÇöÖüÜ]/);
  expect(sayilar(en.metin)).toEqual(sayilar(o.metin));
  expect(gucYazisi(o, 'tr').metin).toBe(o.metin);
});
