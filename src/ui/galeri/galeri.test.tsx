/**
 * Görsel envanter galerisi (#galeri): sekme kayıtları eşlemeden, arama ve "yalnız eksikler" süzgeci, eksik/yedek kare
 * kırmızı çerçeve sınıfı, animasyon bütçesi (en çok 8) ve sunucu çizimi. Görsel açılmaz. Eşya sekmesi sabit sayı yerine veriden
 * (items + weapons + SRD kimlikli armor) türetilir; ikonsuz eşya yalnız `data/esya-ikonsuz-izin.json` izin listesindekiler.
 */
import { describe, expect, it } from 'vitest';
import { armor, items, weapons } from '../../data';
import izin from '../../../data/esya-ikonsuz-izin.json';
import { renderToStaticMarkup } from 'react-dom/server';
import Galeri, { GALERI_TABS, filterRecords, spriteOf, tabRecords } from './Galeri';
import { MAX_ANIMATED } from '../statusFx';
import { setLang } from '../../i18n';

/** Dungeondex eşya kayıtları (src/dungeondex/catalog.ts `buildDex` ile aynı kaynak): eşya + silah + SRD kimlikli zırh. */
const esyaKimlikleri = () => new Set([
  ...items.map((i) => i.id), ...weapons.map((w) => w.id),
  ...(armor as Array<{ srd?: string }>).filter((a) => a.srd).map((a) => String(a.srd).split(':')[1]!),
]);
// Görev IKON-KUCUK-TUR: liste boş kalabilir (`gruplar: {}`); tür JSON'dan çıkmaz.
const IZIN = new Set(Object.values(izin.gruplar as Record<string, string[]>).flat());

describe('görsel galerisi', () => {
  it('sekmeler: 12 Dungeondex kategorisi + yüzey, nesne, alan, zar, bağlanmamış, boyut', () => {
    expect(GALERI_TABS).toHaveLength(18);
    expect(tabRecords('sinif')).toHaveLength(12); // DUNGEONDEX-DUZEN: Invocation ve Metamagic ayrı sekme
    expect(tabRecords('invocation')).toHaveLength(28);
    expect(tabRecords('metamagic')).toHaveLength(10);
    expect(tabRecords('buyu')).toHaveLength(339);
    expect(new Set(tabRecords('esya').map(([id]) => id))).toEqual(esyaKimlikleri()); // sayı veriden (KATALOG-1 ile 449 → 771)
    expect(tabRecords('canavar')).toHaveLength(568); // EMMARE-KAMILE: + 2; KOZMIK-IKI: + 3, KOZMIK-BESLI: + 6; BIYOM-BINEK: + 13; BINEK-DENIZ-HAVA: + 7; FUZYON-56: + 6 füzyon; MALEK-CAGIRMA: + Çekirdek Kulu; CUGGUL-KAYIT: + 36 Cuggul; KARA-MALEK-KAGIT: + Malek'in yedi hâli (kâğıt boss); FUZYON-50: + 20 füzyon (veri farkı; orada güncellenmemişti); KATALOG-F2(-DUZELT): 330 SRD + 22 Dungeondex kadim kaydı (MONSTER-BOSS-DENGE: + 5 Kadim evre = 27); KATALOG-DEX-DENGE-HAZIRLIK: + 30 Mühür Ruhu; BOSS-ADLARI-DEX: + 3 kâğıt boss (Hex, Tarvok, Mora); KESIM-VE-EKLEME: + 35 yeni yaratık, + 26 füzyon (veri farkı; A2/B'de güncellenmemişti)
    // IBLIS-CUGGUL-KES: bağlanmamış kesimler 7 iblis + 7 sunak + 32 Cuggul + 7 kadim taş ejderhası (EJDERHA-ICE-AKTAR; MONSTER-BOSS-DENGE: 5 Kadim evre bağlandı, SIGMA-GAMMA-YENI-BICIM: + sigmadrake-b, gammadrake-b)
    // KESIM-VE-EKLEME: + 7 Kara Malek rengi + 2 Kaşgarlı Mamut görünümü (veri farkı, A1'de güncellenmemişti); KARA-MALEK-KAGIT: yedi renk bağlandı (75 → 68)
    // MAHSER-YOL-A: pilotta iblis-hodbin ve melek-cesaret (68 → 66, #205), PR3b'de kalan yedi iblis (66 → 59, #221), melek PR'ında yedi melek (59 → 52) kâğıt boss jetonu oldu
    // KESIM-MELEK-NUR: + 7 melek, 4 Cuggul light, 2 Dragonborn ara formu; KESIM-MELEK-NUR-2: + Cömertlik, Cebin, armadillo
    // CUGGUL-KAYIT: 36 Cuggul görseli kayda bağlandı (52 → 16)
    // KUL-KESIM: + 6 Çekirdek Kulu jetonu; MALEK-CAGIRMA bağladı (22 → 16)
    // UNUTULANLAR-1: + 16 Mahşer kartı (515 → 531); yedi sunak hayvanı kadroya bağlandı (16 → 9)
    expect(tabRecords('bagsiz')).toHaveLength(9);
    expect(tabRecords('altsinif')).toHaveLength(124); // UC-ALT-SINIF: + Dans Koleji, Binbir Suret, Glargin (sınıfın taban jetonu)
    expect(tabRecords('nesne').length).toBeGreaterThan(30);
  });

  it('arama ve yalnız eksikler süzgeci', () => {
    const all = tabRecords('buyu');
    expect(filterRecords(all, 'fireball', false).map(([id]) => id)).toContain('fireball');
    const miss = filterRecords(all, '', true);
    expect(miss.length).toBeGreaterThan(0);
    expect(miss.every(([, r]) => r.durum !== 'var')).toBe(true);
  });

  it('eşya: izin listesi dışında ikonsuz eşya yok; ikon kazanan izinli eşya uyarılır', () => {
    const eksik = filterRecords(tabRecords('esya'), '', true).map(([id]) => id);
    expect(eksik.filter((id) => !IZIN.has(id)), 'ikonsuz eşya (izin listesinde değil)').toEqual([]);
    const kayit = esyaKimlikleri(); const eksikSet = new Set(eksik);
    const kazanan = [...IZIN].filter((id) => kayit.has(id) && !eksikSet.has(id));
    const kayitsiz = [...IZIN].filter((id) => !kayit.has(id));
    if (kazanan.length) console.warn(`data/esya-ikonsuz-izin.json: ikon kazandı, listeden çıkar: ${kazanan.join(', ')}`);
    if (kayitsiz.length) console.warn(`data/esya-ikonsuz-izin.json: eşya kaydı yok (kimlik değişti mi?), listeden çıkar: ${kayitsiz.join(', ')}`);
  });

  it('efekt şeritleri çözülüyor (fxPlan kaydı ya da durum döngüsü)', () => {
    for (const [id, r] of [...tabRecords('buyu'), ...tabRecords('durum')]) if (r.efekt && !r.efekt.startsWith('isaret-')) expect(spriteOf(r), id).not.toBeNull();
  });

  it('sunucu çizimi: büyü sekmesi, yedek kare kırmızı çerçeve sınıfı, en çok 8 animasyon', () => {
    setLang('tr');
    const html = renderToStaticMarkup(<Galeri onClose={() => {}} initialTab="buyu" />);
    expect(html).toContain('Görsel galerisi');
    expect(html).toContain('gal-tile yedek');
    expect(html).toContain('gal-tile var');
    const animatedCount = (html.match(/data-animated="1"/g) ?? []).length;
    expect(animatedCount).toBeGreaterThan(0);
    expect(animatedCount).toBeLessThanOrEqual(MAX_ANIMATED);
    expect(renderToStaticMarkup(<Galeri onClose={() => {}} initialTab="boyut" />)).toContain('gal-size-grid');
  });
});
