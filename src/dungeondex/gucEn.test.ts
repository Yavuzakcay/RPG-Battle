/**
 * Görev METIN-DUZELT PR F, PR I: katalog eşyalarının bütün güçleri ve tanıtım yazıları iki dilde (`data/katalog-en.json`). İngilizcede
 * Türkçe harf kalmaz, sayılar iki dilde aynıdır, oyuncu notu olan gücün notu da çevrilidir; fazladan (Türkçesi olmayan) kayıt yoktur.
 */
import { expect, it } from 'vitest';
import enJson from '../../data/katalog-en.json';
import { items } from '../data';
import { setLang } from '../i18n';
import { esyaAciklamasi } from '../ui/bilgi/aciklama';
import { gucYazisi } from '../ui/trDesc';

const EN = enJson.esyalar as unknown as Record<string, { ozet?: string; gucler: Record<string, unknown> }>;
const KATALOG = items.filter((x) => x.katalog);
const GUCLER = KATALOG.flatMap((x) => x.katalog!.ozellikler.map((o) => ({ id: `${x.id}/${o.ad}`, o })));
/** Metindeki sayı ve zarlar (yazıyla yazılan "bir", "one" sayılmaz; "U1a" eski bir görev adı, sayı değil). */
const sayilar = (s: string) => [...new Set(s.replace(/U1a/g, '').replace(/(\d)d(\d)/g, '$1z$2').match(/\d+(?:z\d+)?/g) ?? [])].sort();
/** Türkçe harf (özel ad "Bükrek" iki dilde aynı). */
const turkce = (s: string) => /[ğĞıİşŞçÇöÖüÜ]/.test(s.replace(/Bükrek/g, ''));

it('her katalog eşyasının tanıtımı ve bütün güçleri kayıtlı, fazladan kayıt yok', () => {
  expect(KATALOG.length).toBeGreaterThanOrEqual(492);
  expect(Object.keys(EN).sort()).toEqual(KATALOG.map((x) => x.id).sort());
  for (const x of KATALOG) {
    expect(Object.keys(EN[x.id]!.gucler).sort(), x.id).toEqual(x.katalog!.ozellikler.map((o) => o.ad).sort());
    expect(!!x.katalog!.ozetEn, x.id).toBe(!!x.katalog!.ozet);
  }
});
it.each(KATALOG.map((x) => [x.id, x.katalog!] as const))('%s: tanıtım', (_id, k) => {
  expect(turkce(k.ozetEn ?? ''), k.ozetEn).toBe(false);
  expect(sayilar(k.ozetEn ?? '')).toEqual(sayilar(k.ozet ?? ''));
});
it.each(GUCLER.map((g) => [g.id, g.o] as const))('%s', (_id, o) => {
  const en = gucYazisi(o, 'en');
  const tr = gucYazisi(o, 'tr');
  expect(en.tr).toBe(false);
  expect(turkce(`${en.ad} ${en.metin}`), en.metin).toBe(false);
  expect(!!o.en!.oyuncuNotu).toBe(!!o.oyuncuNotu);
  for (const [a, b] of [[en.ad, tr.ad], [o.en!.metin, o.metin], [o.en!.oyuncuNotu ?? '', o.oyuncuNotu ?? '']] as const) expect(sayilar(a)).toEqual(sayilar(b));
});
it('İngilizce açıklama kartı tanıtımı ve güçleri İngilizce yazar', () => {
  setLang('en');
  try {
    for (const x of KATALOG) for (const p of esyaAciklamasi(x.id)) expect(turkce(p), `${x.id}: ${p}`).toBe(false);
    expect(esyaAciklamasi('starcleave').join(' ')).toMatch(/greatsword/);
  } finally { setLang('tr'); }
});
