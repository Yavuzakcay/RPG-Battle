/**
 * Görev METIN-DUZELT PR F, PR I: katalog eşyalarının bütün güçleri ve tanıtım yazıları iki dilde (`data/katalog-en.json`). İngilizcede
 * Türkçe harf kalmaz, sayılar iki dilde aynıdır, oyuncu notu olan gücün notu da çevrilidir; fazladan (Türkçesi olmayan) kayıt yoktur.
 */
import { expect, it } from 'vitest';
import enJson from '../../data/katalog-en.json';
import { items } from '../data';
import { setLang, t } from '../i18n';
import { esyaAciklamasi } from '../ui/bilgi/aciklama';
import { gucYazisi, kisaYazi, paragrafYazi } from '../ui/trDesc';
import { esyaProspektus } from './prospektus';

const EN = enJson.esyalar as unknown as Record<string, { ozet?: string; gucler: Record<string, unknown> }>;
const KATALOG = items.filter((x) => x.katalog);
const GUCLER = KATALOG.flatMap((x) => x.katalog!.ozellikler.map((o) => ({ id: `${x.id}/${o.ad}`, o })));
/** Metindeki sayı ve zarlar (yazıyla yazılan "bir", "one" sayılmaz). */
const sayilar = (s: string) => [...new Set(s.replace(/(\d)d(\d)/g, '$1z$2').match(/\d+(?:z\d+)?/g) ?? [])].sort();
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
/** Görev METIN-SON: kartın kısa alanları. */
const KISA = [...new Set(KATALOG.flatMap(({ katalog: k }) => [k!.yuva, k!.uyumKosulu, k!.bonus, k!.hasar, k!.menzil, k!.tabanFarki, k!.taban]).filter((s): s is string => !!s))];
it('kısa alanlar (uyum koşulu, yuva, bonus, hasar, menzil, taban) İngilizcede İngilizce, sayılar aynı, fazladan kayıt yok', () => {
  expect(KISA.length).toBeGreaterThan(300);
  for (const s of KISA) {
    const en = kisaYazi(s, 'en')!;
    expect(turkce(en), `${s} → ${en}`).toBe(false);
    expect(sayilar(en), s).toEqual(sayilar(s));
    expect(en, 'çevrilmemiş sözcük').not.toMatch(/(?<!\p{L})(silah|saldırı|hasar|kesici|delici|ezici|zehir|asit|nekrotik|kuvvet|erişim|maks|yok|ve|hafif|orta|kalkan|bot|eldiven|kemer|iksir|pelerin|soket|binek|adaptif)(?!\p{L})/iu);
    expect(kisaYazi(s, 'tr')).toBe(s);
  }
  expect(Object.keys(enJson.kisa).filter((s) => !KISA.includes(s))).toEqual([]);
});
it('İngilizce kartta kısa alanlar "yalnız Türkçe" işareti taşımaz; taban silahın adı yazar', () => {
  setLang('en');
  try {
    const L = t().dex.pro, alan = new Set([L.l.category, L.l.attune, L.l.bonus, L.l.damage, L.l.range, L.l.base, L.l.baseDiff]);
    for (const x of KATALOG) for (const r of esyaProspektus(x.id, L, 'en')!.flatMap((s) => s.rows)) if (r.label && alan.has(r.label)) { expect(r.trOnly, `${x.id} ${r.label}`).toBeFalsy(); expect(turkce(r.text), `${x.id}: ${r.text}`).toBe(false); }
    expect(esyaProspektus('starcleave', L, 'en')!.flatMap((s) => s.rows).find((r) => r.label === L.l.base)?.text).toBe('Greatsword');
  } finally { setLang('tr'); }
});
/**
 * Görev KATALOG-RISK-EN: "Riskler" ve "Kimler kullanamaz".
 */
const PARAGRAF = [...new Set(KATALOG.flatMap(({ katalog: k }) => [k!.riskler, k!.kimlerKullanamaz]).filter((s): s is string => !!s))];
it('Riskler ve Kimler kullanamaz paragrafları İngilizcede İngilizce, sayılar aynı, fazladan kayıt yok', () => {
  expect(PARAGRAF.length).toBeGreaterThan(600);
  for (const s of PARAGRAF) {
    const en = paragrafYazi(s, 'en');
    expect(en.tr, `İngilizcesi yok: ${s}`).toBe(false);
    expect(turkce(en.metin), en.metin).toBe(false);
    expect(en.metin, 'çevrilmemiş sözcük').not.toMatch(/(?<!\p{L})(ve|veya|ile|bir|olan|olmayan|karakter|uyum|yapmayan|silah|hasar|zarar|dost|dezavantaj|avantaj|kalkan|kullanamaz|tur|yok|Maliyet)(?!\p{L})/iu);
    // SRD terimi "D20 Test": Türkçesi yalnız "test" der.
    expect(sayilar(en.metin.replace(/D20 Tests/g, '')), s).toEqual(sayilar(s.replace(/d20 test/g, '')));
    expect(paragrafYazi(s, 'tr').metin).toBe(s);
    expect(s, 'yarım kalmış cümle').toMatch(/^[\p{Lu}\d+−].*(?<!\()[.)]$/su);
  }
  expect(Object.keys(enJson.paragraf).filter((s) => !PARAGRAF.includes(s))).toEqual([]);
});
it('HEX-TAKIM: Riskler ve Kimler kullanamaz metninde eşyanın maliyeti ya da ağırlığı geçmez (kartta zaten yazıyor)', () => {
  // "Dağın Ağırlığı" bir güç adı; "hareket maliyeti" eşyanın fiyatı değil.
  const temiz = (s: string) => s.replace(/Dağın Ağırlığı|Weight of the Mountain/g, '');
  for (const s of PARAGRAF) {
    expect(temiz(s), s).not.toMatch(/maliyet:|maliyetli|satılmaz|fiyat|ağırlı[kğ]|pahalı|\blb\b|\bGP\b/iu);
    expect(temiz(paragrafYazi(s, 'en').metin), s).not.toMatch(/\bcost:|expensive|not for sale|weigh|\blbs?\b|\bpounds?\b|\bGP\b/iu);
  }
});
it('İngilizce kartta bu iki bölüm "yalnız Türkçe" işareti taşımaz ve Türkçe metin göstermez', () => {
  setLang('en');
  try {
    for (const x of KATALOG) for (const s of esyaProspektus(x.id, t().dex.pro, 'en')!) if (s.key === 'risk' || s.key === 'kimler') for (const r of s.rows) {
      expect(r.trOnly, `${x.id}: ${r.text}`).toBeFalsy();
      expect(turkce(r.text), `${x.id}: ${r.text}`).toBe(false);
    }
  } finally { setLang('tr'); }
});
it('İngilizce açıklama kartı tanıtımı ve güçleri İngilizce yazar', () => {
  setLang('en');
  try {
    for (const x of KATALOG) for (const p of esyaAciklamasi(x.id)) expect(turkce(p), `${x.id}: ${p}`).toBe(false);
    expect(esyaAciklamasi('starcleave').join(' ')).toMatch(/greatsword/);
  } finally { setLang('tr'); }
});
