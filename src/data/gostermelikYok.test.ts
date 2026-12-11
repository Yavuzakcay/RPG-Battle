/**
 * Görev YAKINDA-SIFIR kilit testi: oyunda "göstermelik" kayıt (kartta/listede görünüp oyunda çalışmayan: oluşturucunun
 * "yakında" etiketi, alt sınıf/katalog durumu `planli`/`calismiyor`, büyüde `unsupported`, Dungeondex "Yalnız açıklama" /
 * "Game Master işler", günlükte "ek etki uygulanmadı") kalmaz. Ölçüt tek yerde (`src/data/gostermelik.ts`; envanter
 * `harita/belgeler/YAKINDA-ENVANTER.md`). Tek istisna `harita/belgeler/UYGULANAMAYAN.md` ("kullanıcı kararı bekliyor").
 * Alt sınıf paketleri depodaki `icerik/` klasöründen (uygulamadaki gibi); yeni göstermelik içerik bu testte kırmızı yanar.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { classData, type SubclassDef } from './index';
import { gostermelikEnvanter, gostermelikler, type GKayit } from './gostermelik';
import { loadLocalFolder } from '../content/store';
import { setExternalSubclasses } from '../rules/subclasses';
import uygulanamayan from '../../harita/belgeler/UYGULANAMAYAN.md?raw';
import stringsTr from '../i18n/strings.ts?raw';
import stringsEn from '../i18n/strings.en.ts?raw';
import stringsTr2 from '../i18n/strings.tr2.ts?raw';
import { buildDex, loadDexExtras } from '../dungeondex/catalog';
import { loadClassData, loadMonsters } from './index';
import { setLang } from '../i18n';

const FILES = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };

/** UYGULANAMAYAN.md tablo satırları: kategori, kimlik, ad, denenen yollar, neden olmadı, durum. */
function istisnalar(): Array<{ kategori: string; kimlik: string; denenen: string; neden: string; durum: string }> {
  return uygulanamayan.split('\n').filter((l) => l.startsWith('|') && !/^\|\s*(Kategori|---)/.test(l)).map((l) => {
    const c = l.split('|').slice(1, -1).map((x) => x.trim());
    return { kategori: c[0] ?? '', kimlik: c[1] ?? '', denenen: c[3] ?? '', neden: c[4] ?? '', durum: c[5] ?? '' };
  });
}
const fmt = (l: GKayit[]) => l.map((k) => `${k.kategori} | ${k.kaynak} | ${k.kimlik} | ${k.ad}${k.neden ? ` (${k.neden})` : ''}`).join('\n');

describe('YAKINDA-SIFIR kilit: göstermelik özellik yok', () => {
  const saved = [...classData.subclasses];
  let all: GKayit[] = [];
  beforeAll(async () => {
    // Test kurulumunun SRD fikstürü yerine uygulamadaki gibi: oyunun kendi alt sınıfları + depodaki paketler.
    classData.subclasses = saved.filter((s: SubclassDef) => s.ev);
    await loadLocalFolder(mem(), FILES);
    all = gostermelikEnvanter();
  });
  afterAll(async () => {
    classData.subclasses = saved;
    await loadLocalFolder(mem(), {});
    setExternalSubclasses([]);
  });

  it('depodaki paketler yüklendi (boş klasörle sessizce geçmez)', () => {
    expect(Object.keys(FILES).length).toBe(12);
    const ext = all.filter((k) => k.kategori === 'altsinif').length;
    expect(ext, 'alt sınıf kayıtları envantere girmeli (kısmi/hikâye)').toBeGreaterThan(0);
  });

  it('göstermelik kayıt yok (istisna yalnız UYGULANAMAYAN.md, kullanıcı kararı bekliyor)', () => {
    const ist = new Set(istisnalar().map((r) => `${r.kategori}|${r.kimlik}`));
    const kalan = gostermelikler(all).filter((k) => !ist.has(`${k.kategori}|${k.kimlik}`));
    expect(kalan.length, `Göstermelik kayıtlar (uygula ya da UYGULANAMAYAN.md'ye gerekçesiyle yaz):\n${fmt(kalan)}`).toBe(0);
  });

  it('UYGULANAMAYAN.md satırları gerekçeli, kullanıcı kararı bekliyor ve hâlâ göstermelik', () => {
    const yok = new Set(gostermelikler(all).map((k) => `${k.kategori}|${k.kimlik}`));
    for (const r of istisnalar()) {
      expect(r.denenen.length, `${r.kimlik}: denenen yollar`).toBeGreaterThan(10);
      expect(r.neden.length, `${r.kimlik}: neden olmadı`).toBeGreaterThan(10);
      expect(r.durum, r.kimlik).toMatch(/kullanıcı kararı bekliyor/);
      expect(yok.has(`${r.kategori}|${r.kimlik}`), `${r.kimlik}: artık çalışıyor, satırı sil`).toBe(true);
    }
  });

  it('arayüzde "yakında" rozet/metin yolu yok (oyunun kendi içeriği için)', () => {
    for (const [ad, src] of [['strings.ts', stringsTr], ['strings.en.ts', stringsEn], ['strings.tr2.ts', stringsTr2]] as const) {
      for (const key of ['soonTag', 'comingFeatures', 'comingSoon', 'spellNotWorking', 'masteryNotWorking', 'notYet:', 'lineageNotYet', 'notInGame:', 'spellNotInGame']) {
        expect(src.includes(key), `${ad}: ${key}`).toBe(false);
      }
      expect(/Yakında oyuna|henüz oyunda (yok|çalışmıyor)|Coming to the game|not (yet )?(working )?in the game yet/.test(src), `${ad}: "yakında" metni`).toBe(false);
      // Görev TEMIZLIK-DND E: Serüven/yerleşim yer tutucuları hikâye dilinde ("Kapıları kapalı"); geliştirme dili ve "Yakında" etiketi yok.
      // (İçe aktarılan paketin "N özellik çalışmıyor"/"Deneysel" uyarısı kullanıcının paketi içindir, bu taramaya girmez.)
      expect(/['"`]\s*(Yakında|Coming soon)\s*['"`]/.test(src), `${ad}: "Yakında" etiketi`).toBe(false);
      expect(/henüz hazır değil|sonraki görevde dolacak|Kuyruk \d+[’']?(te|ta|de|da) dolacak|not ready yet|filled in a later task|arrives in Queue/.test(src), `${ad}: geliştirme dili yer tutucu`).toBe(false);
    }
  });

  // YAKINDA-SIFIR Tur 7: envanter ölçütü yeni yaratıkların "(planlı)" imza satırlarını kaçırmıştı; Dungeondex'in kendisi de taranır.
  it('Dungeondex satırlarında planlı / yakında / yalnız açıklama yok (TR ve EN)', async () => {
    const re = /\(planl[ıi]\)|\(planned\)|"Planlı:|"Planned:|yakında oyun|coming (soon|to the game)|henüz oyunda|not (yet )?in the game|yalnız açıklama|description only|Game Master işler|Game Master handles/i;
    const hits: string[] = [];
    try {
      for (const lang of ['tr', 'en'] as const) {
        setLang(lang);
        await Promise.all([loadMonsters(), loadClassData()]);
        const dex = buildDex({ ...(await loadDexExtras()), mapNames: {} }) as unknown as Record<string, unknown>;
        for (const [cat, list] of Object.entries(dex)) {
          if (!Array.isArray(list)) continue;
          for (const e of list as Array<{ id: string; sections?: Array<{ rows?: Array<{ name: string; tag?: string; text?: unknown }> }>; facts?: Array<[string, string]>; tags?: unknown[] }>) {
            for (const s of e.sections ?? []) for (const r of s.rows ?? []) {
              const t = `${r.name} ${r.tag ?? ''} ${JSON.stringify(r.text ?? '')}`;
              if (re.test(t)) hits.push(`${lang} ${cat} ${e.id} | ${r.name} | ${r.tag ?? ''}`);
            }
            for (const [a, b] of e.facts ?? []) if (re.test(`${a} ${b}`)) hits.push(`${lang} ${cat} ${e.id} | ${a}: ${b}`);
            for (const tg of e.tags ?? []) if (re.test(String(tg))) hits.push(`${lang} ${cat} ${e.id} | etiket ${String(tg)}`);
          }
        }
      }
    } finally { setLang('tr'); }
    expect(hits.length, `Dungeondex göstermelik satırları:\n${hits.slice(0, 60).join('\n')}`).toBe(0);
  });
});
