/**
 * Görev YADIGAR-IKON: alt sınıf yadigâr verisi (data/alt-sinif-yadigar.json) bütün alt sınıfları tam bir kez kapsar, dosyalar var,
 * metinler kısa ve kural iddiası taşımaz. Görsel açılmaz; public/esya yalnız dosya adıyla denetlenir.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import data from '../../data/alt-sinif-yadigar.json';
import sayfalar from '../../data/yadigar-ikon-sayfalar.json';
import imza from '../../data/imza.json';
import karadul from '../../data/karadul.json';
import { getLang, setLang, t } from '../i18n';
import { yadigarEn } from './motorEn';
import { YadigarKarti } from './YadigarKarti';
import { yadigarKucuk, yadigarOf, type YadigarKaydi } from './yadigar';

const ad = (f: string) => f.slice(f.lastIndexOf('/') + 1);
const DOSYA = new Set(Object.keys(import.meta.glob(['/public/esya/*.webp', '/public/esya/kucuk/*.webp', '/public/esya/yadigar/**/*.webp', '/public/esya/calgi/**/*.webp'])).map((f) => f.replace('/public/', '')));
const PAKET = import.meta.glob<{ subclasses?: Array<{ id: string }> }>('/icerik/ek-*.json', { eager: true, import: 'default' });
const SINIFLAR = data.siniflar as Record<string, Record<string, YadigarKaydi>>;
const KAYIT = Object.entries(SINIFLAR).flatMap(([c, m]) => Object.entries(m).map(([s, k]) => ({ c, s, k })));
const esyalar = (k: YadigarKaydi) => [k.subclassRelic, ...(k.ek ?? [])];

/** Görev UC-ALT-SINIF: ikonu henüz çizilmemiş alt sınıflar (kart yadigâr bölümünü çizmez); ikon gelince buradan silinir. */
const IKON_BEKLEYEN = ['bard/imza_dans', 'warlock/imza_binbir_suret', 'warlock/imza_glargin'];

describe('Alt sınıf yadigârları', () => {
  it('ikonu bekleyen üçü dışında bilinen 124 alt sınıfın her birinin bir yadigârı var, fazlası yok', () => {
    const b = new Set<string>();
    for (const [yol, p] of Object.entries(PAKET)) for (const s of p.subclasses ?? []) b.add(`${ad(yol).replace(/^ek-|\.json$/g, '')}/${s.id}`);
    for (const s of (imza as { altSiniflar: Array<{ id: string; class: string }> }).altSiniflar) b.add(`${s.class}/${s.id}`);
    b.add(`druid/${(karadul as { subclass: { id: string } }).subclass.id}`);
    expect(b.size).toBe(124);
    expect(KAYIT.map((x) => `${x.c}/${x.s}`).sort()).toEqual([...b].filter((x) => !IKON_BEKLEYEN.includes(x)).sort());
  });
  it('her ikonun 256 ve 96 px dosyası var, aynı ikon iki yerde kullanılmaz', () => {
    const ikon = KAYIT.flatMap(({ k }) => [...esyalar(k), ...(k.asa ? [k.asa] : [])].map((o) => o.ikon));
    for (const yol of ikon) { expect(DOSYA.has(yol), yol).toBe(true); expect(DOSYA.has(yadigarKucuk(yol)), yadigarKucuk(yol)).toBe(true); }
    expect(new Set(ikon).size).toBe(ikon.length);
  });
  it('kesim düzenindeki her kimliğin dosyası var, klasörde sahipsiz dosya yok', () => {
    const id = sayfalar.sayfalar.flatMap((s) => (s.ogeler as Array<{ id: string } | null>).flatMap((o) => (o ? [o.id] : [])));
    expect(new Set(id).size).toBe(id.length);
    const yol = id.map((i) => `esya/${i.startsWith('calgi-') ? 'calgi' : 'yadigar'}/${i}.webp`);
    expect([...DOSYA].filter((f) => /^esya\/(calgi|yadigar)\/[^/]+$/.test(f)).sort()).toEqual([...yol].sort());
    for (const y of yol) expect(DOSYA.has(yadigarKucuk(y)), y).toBe(true);
  });
  it('metin 1–2 cümle, kural iddiası (rakam, zar, kısaltma) yok; adlar sınıf içinde tekil', () => {
    for (const { c, s, k } of KAYIT) for (const o of esyalar(k)) {
      expect(o.ad.length, `${c}/${s}`).toBeGreaterThan(2);
      expect(o.metin, `${c}/${s}`).not.toMatch(/\d|(?<!\p{L})(AC|DC|HP|ft|hasar|avantaj|save|kurtarma|bonus|saldırı)(?!\p{L})/iu);
      expect(o.metin.split(/[.!?](?:\s|$)/).filter(Boolean).length, o.metin).toBeLessThanOrEqual(2);
    }
    for (const [c, m] of Object.entries(SINIFLAR)) { const a = Object.values(m).flatMap((k) => esyalar(k).map((o) => o.ad)); expect(new Set(a).size, c).toBe(a.length); }
  });
  it('yalnız Wizard alt sınıflarının asası var (15)', () => {
    expect(KAYIT.filter((x) => x.k.asa).map((x) => x.c)).toEqual(Array(15).fill('wizard'));
  });
  it('bölüm: ad, metin ve "güç vermez" notu; kompakt görünümde asa yok; kaydı olmayan alt sınıfta boş', async () => {
    const tam = renderToStaticMarkup(<YadigarKarti classId="wizard" subclassId="evoker" />);
    expect(tam).toContain('Yanık Parşömen'); expect(tam).toContain('Azap Asası'); expect(tam).toContain('Güç vermez');
    expect(renderToStaticMarkup(<YadigarKarti classId="wizard" subclassId="evoker" kompakt />)).not.toContain('Azap Asası');
    expect(renderToStaticMarkup(<YadigarKarti classId="warlock" subclassId="paradoks" kompakt />)).toContain('Paradoks Değneği');
    expect(yadigarOf('wizard', undefined)).toBeNull();
    expect(renderToStaticMarkup(<YadigarKarti classId="wizard" subclassId="yok" />)).toBe('');
    const once = getLang();
    await setLang('en');
    try {
      const en = renderToStaticMarkup(<YadigarKarti classId="wizard" subclassId="evoker" />);
      expect(en).toContain('Burnt Scroll'); expect(en).toContain('Staff of Torment'); expect(en).not.toContain(t().common.descTrOnly);
      // KUCUK-ARTIK-2: her eşyanın İngilizce adı ve (varsa) metni var, fazla kayıt yok.
      const ikonlar = KAYIT.flatMap((x) => [...esyalar(x.k), ...(x.k.asa ? [{ ...x.k.asa, metin: '' }] : [])]);
      expect(Object.keys(yadigarEn()).sort()).toEqual(ikonlar.map((o) => o.ikon).sort());
      for (const o of ikonlar) { const e = yadigarEn()[o.ikon]; expect(!!e?.ad && !!e.metin === !!o.metin, o.ikon).toBe(true); expect(`${e?.ad}${e?.metin ?? ''}`.replace(/Hızır/g, '')).not.toMatch(/[çğışÇĞİŞ]/); }
    } finally { await setLang(once); }
  });
});
