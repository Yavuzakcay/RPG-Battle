/**
 * ALT-SINIF-KAPI-2: kapı verisi şeması ve doğrulayıcı. Fikstür kurgusal (alt sınıf kimlikleri depodaki imza/SRD fikstürü ya
 * da uydurma). Gerçek veri: şema her zaman; depodaki alt sınıf kimlikleri her zaman, paket kimlikleri yerel `icerik/` tamken
 * (`as2.test.ts` düzeni; yoksa atlanır).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { classData, classes } from '../data';
import { applyStoredContent, loadLocalFolder } from '../content/store';
import { findSubclass, isOtherClassSubclass, setExternalSubclasses } from '../rules/subclasses';
import {
  KAPI_VERISI, KAPI_YERLERI, kapiAnahtari, kapiDurumu, kapiKimlikSorunlari, kapiSayimi, kapiSemaSorunlari, type AltSinifKapisi,
} from './altSinifKapi';

const FILES = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const RAWS = await Promise.all(Object.values(FILES).map((f) => f()));
const COUNT = RAWS.reduce((n, r) => { try { return n + ((JSON.parse(r) as { subclasses?: unknown[] }).subclasses?.length ?? 0); } catch { return n; } }, 0);
const HAS = Object.keys(FILES).length === 12 && COUNT === 108;
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };

/** Kurgusal kapı (kimlik depodaki imza alt sınıfı; ad ve metin uydurma). */
const kapi = (p: Partial<AltSinifKapisi> = {}): AltSinifKapisi => ({
  altSinif: 'imza_birlik', sinif: 'cleric', tur: 'mentor', ad: { tr: 'Deneme Rahibi', en: 'Test Priest' }, nerede: 'dag',
  aciklama: { tr: 'Kurgusal deneme kaydı.', en: 'Fictional test record.' }, ...p,
});
const veri = (kapilar: unknown[]) => ({ surum: 1, kapilar });
/** Bilinen kimlik: sınıfta tanımlıysa true; başka sınıfın kimliğiyse false; tanımsızsa paket yüklüyken false, değilse null (denetlenmez). */
const bilinen = (paketYuklu: boolean) => (sinif: string, id: string): boolean | null => {
  if (findSubclass(sinif, id)?.id === id) return true;
  if (isOtherClassSubclass(sinif, id)) return false;
  return paketYuklu ? false : null;
};

describe('ALT-SINIF-KAPI-2: şema doğrulayıcı (kurgusal fikstür)', () => {
  it('geçerli kayıt sorunsuz; yerler Serüven sayfalarından (gizli sayfa yok)', () => {
    expect(kapiSemaSorunlari(veri([kapi()]))).toEqual([]);
    expect(KAPI_YERLERI).toContain('buzul');
    expect(KAPI_YERLERI).toContain('bati-kiyisi');
    expect(KAPI_YERLERI).not.toContain('hapishane-adasi');
    expect(kapiAnahtari('imza_birlik')).toBe('kapi:imza_birlik');
  });
  it('eksik alan, geçersiz tür/yer, TR/EN simetrisi, bilinmeyen alan', () => {
    const s = kapiSemaSorunlari(veri([
      kapi({ altSinif: '' }),
      kapi({ altSinif: 'a1', tur: 'ayna' as never }),
      kapi({ altSinif: 'a2', nerede: 'ay', ad: { tr: 'A2', en: 'A2e' } }),
      kapi({ altSinif: 'a3', ad: { tr: 'Yalnız TR', en: '' } }),
      { ...kapi({ altSinif: 'a4', ad: { tr: 'A4', en: 'A4e' } }), fazla: 1 },
    ]));
    expect(s.some((x) => x.includes('altSinif boş'))).toBe(true);
    expect(s.some((x) => x.includes('(a1)') && x.includes('tur'))).toBe(true);
    expect(s.some((x) => x.includes('(a2)') && x.includes('nerede'))).toBe(true);
    expect(s.some((x) => x.includes('(a3)') && x.includes('simetrik'))).toBe(true);
    expect(s.some((x) => x.includes('(a4)') && x.includes('bilinmeyen alan fazla'))).toBe(true);
    expect(kapiSemaSorunlari(null)).toEqual(['veri nesne değil']);
    expect(kapiSemaSorunlari({ surum: 1 })).toContain('kapilar dizi değil');
  });
  it('yinelenen alt sınıf ve yinelenen ad (dil başına, büyük/küçük harf duyarsız)', () => {
    const s = kapiSemaSorunlari(veri([kapi(), kapi({ ad: { tr: 'Başka', en: 'Other' } }), kapi({ altSinif: 'x', ad: { tr: 'deneme rahibi', en: 'Yet another' } })]));
    expect(s.some((x) => x.includes('yinelenen alt sınıf'))).toBe(true);
    expect(s.some((x) => x.includes('ad yineleniyor'))).toBe(true);
  });
  it('kimlik: başka sınıfın kimliği red; tanımsız kimlik paket yokken denetlenmez, paket varken red', () => {
    const ks = [kapi(), kapi({ altSinif: 'imza_birlik', sinif: 'wizard' }), kapi({ altSinif: 'uydurma-alt', sinif: 'bard' })];
    expect(kapiKimlikSorunlari(ks, bilinen(false))).toEqual(['wizard/imza_birlik: alt sınıf bu sınıfta yok']);
    expect(kapiKimlikSorunlari(ks, bilinen(true))).toHaveLength(2);
  });
  it('durum ve sayım veriden: yazılmış "var", yazılmamış kapalı, tanımsız "yok"', () => {
    const ks = [kapi(), kapi({ altSinif: 'uydurma-alt', sinif: 'cleric', ad: { tr: 'U', en: 'U' } })];
    expect(kapiDurumu('cleric', 'imza_birlik', ks)).toBe('var');
    expect(kapiDurumu('cleric', 'imza_birlik', [])).toBe('yazilmamis');
    expect(kapiDurumu('cleric', 'uydurma-alt', ks)).toBe('yok');
    expect(kapiDurumu('wizard', 'imza_birlik', ks)).toBe('yok');
    const say = kapiSayimi(['cleric'], ks);
    const c = say.siniflar.cleric!;
    expect(c.kapili).toBe(1);
    expect(c.kapali).toBe(c.yuklu - 1);
    expect(say.yuklenmemis).toBe(1);
    expect(say.toplam).toEqual(c);
  });
});

describe('ALT-SINIF-KAPI-2: gerçek veri (data/alt-sinif-kapilari.json)', () => {
  it('şema sorunsuz; depodaki kimlikler (imza, Karadul, SRD fikstürü) geçerli', () => {
    expect(kapiSemaSorunlari(KAPI_VERISI)).toEqual([]);
    expect(kapiKimlikSorunlari(KAPI_VERISI.kapilar, bilinen(false))).toEqual([]);
  });
  it('sayım veriden tutarlı (kapılı + kapalı = yüklü; sabit sayı yok)', () => {
    const say = kapiSayimi(classes.map((c) => c.id));
    expect(say.toplam.kapili + say.toplam.kapali).toBe(say.toplam.yuklu);
    const yukluKapili = KAPI_VERISI.kapilar.length - say.yuklenmemis;
    expect(say.toplam.kapili).toBe(yukluKapili);
    // Depodaki (bizim: imza + Karadul) alt sınıflar her zaman yüklü ve ALT-SINIF-KAPI-5'ten beri hepsinin kapısı var.
    const bizim = classData.subclasses.filter((s) => s.ev);
    expect(bizim.length).toBeGreaterThan(0);
    expect(bizim.filter((s) => kapiDurumu(s.class, s.id) !== 'var').map((s) => s.id)).toEqual([]);
  });
});

describe.skipIf(!HAS)('ALT-SINIF-KAPI-2: paket kimlikleri (yerel icerik/)', () => {
  const saved = [...classData.subclasses];
  beforeAll(async () => {
    classData.subclasses = saved.filter((s) => s.ev);
    await loadLocalFolder(mem(), FILES);
    applyStoredContent(mem());
  });
  afterAll(() => { classData.subclasses = saved; setExternalSubclasses([]); });
  it('her kapının alt sınıfı yüklü pakette ya da depoda; yüklenmemiş kapı yok', () => {
    expect(kapiKimlikSorunlari(KAPI_VERISI.kapilar, bilinen(true))).toEqual([]);
    const say = kapiSayimi(classes.map((c) => c.id));
    expect(say.yuklenmemis).toBe(0);
    // ALT-SINIF-KAPI-5: yüklü her alt sınıfın kapısı var (kapalı yok); sayı veriden.
    expect(say.toplam.kapali).toBe(0);
    expect(say.toplam.kapili).toBe(KAPI_VERISI.kapilar.length);
  });
});
