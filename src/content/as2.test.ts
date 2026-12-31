/**
 * Görev AS2: 124 alt sınıf (108 paket + 16 bizim: 11 imza + Karadul Çemberi + Dalgıç (KANCA-122 B3) + Dans Koleji, Binbir Suret, Glargin (UC-ALT-SINIF)). Sayım `icerik/ek-<sınıf>.json`
 * dosyalarıyla (ICERIK-DEPOYA: depoda; ICERIK-DEPOYA-AL: test hiç atlanmaz, klasör eksik ya da boşsa kırmızı). Paket dosyalarında 108 alt sınıf: yalnız Barış Alanı
 * (2026-11-21 ad temizliği; kimliği `eskiKimlik` ile Birlik Manastırı'na yönlenir) paket dosyasında yok. Yaşam Manastırı
 * (`life-domain`) pakette kalır (2026-11-22 kullanıcı kararı: yalnız Barış Alanı kaldırılmıştı). Ayrıca SRD'nin 12
 * alt sınıfının paketteki kaydı mekanikte depodaki fikstürle birebir aynı (özellik, seviye, durum, etki; yalnız TR adlar
 * ve açıklamalar kitapçıktan) ve hepsi her zaman seçilebilir.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { classData, type SubclassDef } from '../data';
import { applyStoredContent, loadLocalFolder } from './store';
import { findSubclass, genderVisible, setExternalSubclasses, visibleSubclasses } from '../rules/subclasses';
import { defaultSubclass, subclassesOf } from '../rules/classFeatures';
import fixture from '../rules/fixtures/srd-alt-siniflar.json';

const FILES = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
/** Depodaki `icerik/`: 12 sınıf dosyası, toplam 108 paket alt sınıfı (Barış Alanı paket dosyasında yok). ICERIK-DEPOYA-AL: atlanmaz. */
const RAWS = await Promise.all(Object.values(FILES).map((f) => f()));
const COUNT = RAWS.reduce((n, r) => { try { return n + ((JSON.parse(r) as { subclasses?: unknown[] }).subclasses?.length ?? 0); } catch { return n; } }, 0);
const SRD = (fixture as unknown as { subclasses: SubclassDef[] }).subclasses;
/** Görev kararı: sınıf başına yerelleştirilen (paket) + bizim (imza/Karadul). */
const EXPECTED: Record<string, [number, number]> = {
  barbarian: [8, 1], bard: [8, 2], cleric: [7, 1], druid: [7, 1], fighter: [10, 1], monk: [10, 1],
  paladin: [9, 1], ranger: [8, 2], rogue: [9, 1], sorcerer: [8, 1], warlock: [10, 3], wizard: [14, 1],
};
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };

describe('Görev AS2: 124 alt sınıf (depodaki icerik/)', () => {
  const saved = [...classData.subclasses];
  let rows: ReturnType<typeof applyStoredContent> = [];
  beforeAll(async () => {
    // Test kurulumu SRD fikstürünü oyunun kendi alt sınıflarına ekler; burada uygulamadaki gibi yalnız imza + Karadul.
    classData.subclasses = saved.filter((s) => s.ev);
    await loadLocalFolder(mem(), FILES);
    rows = applyStoredContent(mem());
  });
  afterAll(async () => {
    classData.subclasses = saved;
    await loadLocalFolder(mem(), {});
    setExternalSubclasses([]);
  });

  it('ICERIK-DEPOYA-AL: icerik/ depoda tam (12 dosya, 108 paket alt sınıfı); eksik ya da boş klasör testi kırar', () => {
    expect(Object.keys(FILES).map((f) => f.split('/').pop()).sort()).toEqual(Object.keys(EXPECTED).map((c) => `ek-${c}.json`).sort());
    expect(COUNT).toBe(108);
  });
  it('12 paket dosyası geçerli; 108 paket alt sınıfı (Barış Alanı paket dosyasında yok, Yaşam Manastırı var)', () => {
    expect(rows.map((r) => [r.pack.id, r.errors.length]).filter(([, n]) => n !== 0)).toEqual([]);
    expect(rows.reduce((n, r) => n + r.pack.subclasses.length, 0)).toBe(108);
    expect(rows.some((r) => r.pack.subclasses.some((s) => s.id === 'baris-alani'))).toBe(false);
    expect(rows.some((r) => r.pack.subclasses.some((s) => s.id === 'life-domain'))).toBe(true);
  });
  it('108 + 16 = 124, sınıf başına beklenen sayılar; Barış Alanı listede yok', () => {
    let total = 0;
    for (const [cls, [pack, own]] of Object.entries(EXPECTED)) {
      const list = visibleSubclasses(cls);
      expect([cls, list.filter((s) => !s.ev).length, list.filter((s) => s.ev).length]).toEqual([cls, pack, own]);
      total += list.length;
    }
    expect(total).toBe(124);
    expect(Object.values(EXPECTED).reduce((n, [p]) => n + p, 0)).toBe(108);
    expect(visibleSubclasses('cleric').some((s) => s.id === 'baris-alani')).toBe(false);
    expect(findSubclass('cleric', 'baris-alani')?.id).toBe('imza_birlik');
    // 2026-11-22: Yaşam Manastırı listede ve kendi kimliğiyle; Birlik Manastırı onun yanında.
    expect(visibleSubclasses('cleric').map((s) => s.id)).toEqual(expect.arrayContaining(['life-domain', 'imza_birlik']));
    expect(findSubclass('cleric', 'life-domain')?.id).toBe('life-domain');
  });
  it('ICERIK-DEPOYA-AL: oluşturucunun alt sınıf listesi (`subclassesOf` + cinsiyet süzgeci, Builder ClassStep) sınıf başına paket + bizim', () => {
    const female = { gender: 'kadin' as const };
    const male = { gender: 'erkek' as const };
    let total = 0;
    for (const [cls, [pack, own]] of Object.entries(EXPECTED)) {
      const all = subclassesOf(cls);
      expect([cls, all.filter((s) => !s.ev).length, all.filter((s) => s.ev).length]).toEqual([cls, pack, own]);
      // Cinsiyete göre en çok bir eksik (İmparator yalnız erkek, Karadul yalnız kadın); paket alt sınıflarının hepsi ikisinde de.
      for (const g of [female, male]) {
        const shown = all.filter((s) => genderVisible(s, g));
        expect([cls, shown.filter((s) => !s.ev).length]).toEqual([cls, pack]);
        expect(shown.length).toBeGreaterThanOrEqual(pack + own - 1);
      }
      total += all.length;
    }
    expect(total).toBe(124);
    // Kullanıcının gördüğü belirti: Fighter'da yalnız İmparator. Paketlerden gelen Fighter alt sınıfları da listede.
    const fighter = subclassesOf('fighter').filter((s) => genderVisible(s, male)).map((s) => s.id);
    expect(fighter).toContain('imza_imparator');
    expect(fighter.length).toBe(11);
  });
  it('SRD 12 pakette aynı kimlik ve mekanikle (özellik, seviye, durum, etki); EN adlar aynı; varsayılan alt sınıf', () => {
    for (const r of SRD) {
      const p = findSubclass(r.class, r.id);
      expect(p?.pack).toBeTruthy();
      if (!p) continue;
      expect(p.name.en).toBe(r.name.en);
      expect(defaultSubclass(r.class)).toBe(r.id);
      for (const f of r.features) {
        const g = p.features.find((x) => x.id === f.id);
        expect([f.id, g?.level, g?.status, g?.effect, g?.name.en]).toEqual([f.id, f.level, f.status, f.effect, f.name.en]);
      }
      // Kitapçıktaki ek özellikler planlı (etkisiz) eklenir; kayıttaki hiçbir özellik silinmez.
      const extra = p.features.filter((x) => !r.features.some((f) => f.id === x.id));
      expect(extra.every((x) => x.status === 'planli' && !x.effect)).toBe(true);
    }
  });
  it('cinsiyet kuralı alt sınıfta: Karadul yalnız kadın, İmparator yalnız erkek; diğerleri herkese', () => {
    const female = { gender: 'kadin' as const };
    const male = { gender: 'erkek' as const };
    const all = Object.keys(EXPECTED).flatMap((c) => visibleSubclasses(c));
    expect(all.filter((s) => !genderVisible(s, female)).map((s) => s.id)).toEqual(['imza_imparator']);
    expect(all.filter((s) => !genderVisible(s, male)).map((s) => s.id)).toEqual(['karadul-cemberi']);
  });
});
