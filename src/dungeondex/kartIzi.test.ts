/**
 * Görev METIN-DUZELT PR C kilit testi: hiçbir kartta geliştirici izi görünmez (kural sürümü, görev adı, dosya adı, kod sözcüğü).
 * Taranan: Dungeondex'in bütün kartları ve prospektüsleri, oluşturucunun eşya ve soy yazıları, Akın'ın ödül kartı, alt sınıf
 * yadigârları (TR ve EN).
 * Katalog eşyasında geliştirici notu veride `not` alanında kalır, karta çıkmaz; oyuncunun bilmesi gereken fark `oyuncuNotu`dur
 * (düz dille, kısmen çalışan her güçte zorunlu).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { classData, classes, items, loadClassData, loadMonsters, races, type SubclassDef } from '../data';
import { loadLocalFolder } from '../content/store';
import { setExternalSubclasses, visibleSubclasses } from '../rules/subclasses';
import { setLang, t, type Lang } from '../i18n';
import { esyaAciklama } from '../screens/AkinScreen';
import { itemDetail } from '../ui/equipmentText';
import { lineageAbilityList, lineageLine } from '../ui/lineageText';
import { buildDex, loadDexBosses, loadDexExtras } from './catalog';
import { altSinifProspektus, BUYU_DATA, buyuProspektus, esyaIds, esyaProspektus, featProspektus, OZELLIK_DATA, sinifOzellikProspektus, turOzellikProspektus } from './prospektus';
import yadigar from '../../data/alt-sinif-yadigar.json';
import yadigarEn from '../../data/alt-sinif-yadigar-en.json';

const FILES = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const EKRAN = import.meta.glob(['../screens/**/*.tsx', '../ui/**/*.tsx', '!**/*.test.tsx'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };

const IZLER: Array<[string, RegExp]> = [
  ['kural sürümü', /kural sürüm|(?<!\p{L})sürüm[üu]? \d|rule version/iu],
  ['görev adı', /(?<!\p{L})(Görev \p{Lu}|Kuyruk (\d|\p{Lu}+\d))|(?<!\p{L})\p{Lu}{3,}(-[\p{Lu}\d]+)*-[\p{Lu}\d]{2,}/u],
  ['dosya adı', /[\w-]\.(json|tsx?|mjs|cjs|py|md|css)(?!\w)/],
  ['kod sözcüğü', /`|(?<!\p{L})paket\.\p{L}|(?<![\p{L}\d])[a-z]+[A-Z][A-Za-z]+/u],
];
const iz = (s: string): string | null => IZLER.find(([, re]) => re.test(s))?.[0] ?? null;

/** Kartın bütün yazıları (görsel yolu, kimlik ve süzgeç anahtarı yazı değil). */
const YAZI_DEGIL = new Set(['id', 'cat', 'key', 'img', 'banner', 'f', 'sort', 'filter', 'glif', 'tone', 'ikon']);
function yazilar(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => yazilar(x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!YAZI_DEGIL.has(k)) yazilar(x, out);
  return out;
}

const katalog = () => items.flatMap((x) => (x.katalog?.ozellikler ?? []).map((o, i) => ({ id: `${x.id}#${i}`, esya: x.id, o })));

describe('METIN-DUZELT PR C kilit: kartta geliştirici izi yok', () => {
  const saved = [...classData.subclasses];
  let extras: Awaited<ReturnType<typeof loadDexExtras>>, bosslar: Awaited<ReturnType<typeof loadDexBosses>>;
  beforeAll(async () => {
    await Promise.all([loadMonsters(), loadClassData()]);
    classData.subclasses = saved.filter((s: SubclassDef) => s.ev);
    await loadLocalFolder(mem(), FILES);
    [extras, bosslar] = await Promise.all([loadDexExtras(), loadDexBosses()]);
  });
  afterAll(async () => { classData.subclasses = saved; await loadLocalFolder(mem(), {}); setExternalSubclasses([]); setLang('tr'); });

  /** Kart kimliği → yazıları. */
  function kartlar(lang: Lang): Map<string, string[]> {
    setLang(lang);
    const P = t().dex.pro, out = new Map<string, string[]>();
    const ekle = (k: string, v: unknown) => out.set(k, [...(out.get(k) ?? []), ...yazilar(v)]);
    for (const [cat, list] of Object.entries(buildDex({ ...extras, mapNames: {}, bosslar }))) for (const e of list) ekle(`${cat}/${e.id}`, e);
    for (const ids of Object.values(esyaIds())) for (const id of ids) ekle(`prospektüs/eşya/${id}`, esyaProspektus(id, P, lang));
    for (const id of Object.keys(BUYU_DATA.kayitlar)) ekle(`prospektüs/büyü/${id}`, buyuProspektus(id, P, lang));
    for (const id of Object.keys(OZELLIK_DATA.feat.kayitlar)) ekle(`prospektüs/feat/${id}`, featProspektus(id, P, lang));
    for (const id of Object.keys(OZELLIK_DATA.tur.kayitlar)) ekle(`prospektüs/tür/${id}`, turOzellikProspektus(id, P, lang));
    for (const id of Object.keys(OZELLIK_DATA.sinif.kayitlar)) ekle(`prospektüs/sınıf/${id}`, sinifOzellikProspektus(id, P, lang));
    for (const c of classes) for (const s of visibleSubclasses(c.id)) ekle(`prospektüs/alt sınıf/${s.id}`, altSinifProspektus(s, P, lang));
    for (const it of items) { ekle(`oluşturucu/eşya/${it.id}`, itemDetail(it)); ekle(`akın/ödül/${it.id}`, esyaAciklama(it)); }
    for (const r of races) for (const l of r.lineages ?? []) { const s = { raceId: r.id, lineageId: l.id, level: 20 }; ekle(`oluşturucu/soy/${r.id}/${l.id}`, [lineageLine(s), lineageAbilityList(s)]); }
    // Dosyanın başındaki açıklama kart değil.
    for (const [k, v] of Object.entries(lang === 'tr' ? yadigar : yadigarEn)) if (typeof v !== 'string') ekle(`yadigâr/${k}`, v);
    return out;
  }

  it('ölçüt: eski notlar yakalanır, kart dili yakalanmaz', () => {
    for (const s of ['YAKINDA-SIFIR (kural sürümü 136) ile bağlandı.', 'HARIS-ESYA (180+): varış loş olmalı', '144 (sürüm 81+)', 'before rule version 16', 'Cunning Strike: Poison (Kuyruk 19)', 'Görev WIZARD',
      'aile yuvası src/rules/sockets.ts', 'data/yuva-kurallari.json', 'sabit azaltma `k109.flatReduce`', 'itilme (forcedMove)', 'koşul hedefYariCan', '`paket.s122` canCal']) expect(iz(s), s).not.toBeNull();
    for (const s of ['Kuyruk Darbesi 2d6', '1/UD, Eylem', 'STR 15 ve AC 17+', '100+ GP değerinde', 'Two-Handed', 'KD ya da UD', 'DC 15 DEX', 'CR 1/4 · HP 11', 'Sv.3 Mühür Taşı', 'Kaya paketi']) expect(iz(s), s).toBeNull();
  });

  it.each(['tr', 'en'] as const)('bütün kartlar temiz (%s)', (lang) => {
    const k = kartlar(lang);
    // Boş listeyle sessizce geçmez.
    const say = (on: string) => [...k].filter(([id, y]) => id.startsWith(on) && y.length).length;
    expect(say('prospektüs/alt sınıf/'), 'alt sınıf').toBe(121);
    expect(say('prospektüs/eşya/'), 'eşya').toBeGreaterThan(850);
    expect(say('prospektüs/büyü/'), 'büyü').toBe(339);
    expect(say('prospektüs/sınıf/'), 'sınıf özelliği').toBeGreaterThan(150);
    expect(say('oluşturucu/soy/'), 'soy').toBeGreaterThan(35);
    expect(k.size).toBeGreaterThan(3000);
    const kirli = [...k].flatMap(([id, y]) => y.flatMap((s) => { const ne = iz(s); return ne ? [`${id} (${ne}): ${s.slice(0, 200)}`] : []; }));
    expect(kirli, kirli.join('\n')).toEqual([]);
  });

  it('katalog eşyasında geliştirici notu karta çıkmaz; kısmen çalışan her gücün oyuncu notu var', () => {
    setLang('tr');
    const guc = katalog();
    expect(guc.length).toBeGreaterThan(1000);
    const kart = new Map([...new Set(guc.map((g) => g.esya))].map((id) => [id, yazilar(esyaProspektus(id, t().dex.pro, 'tr')).join('\n')]));
    for (const { id, esya, o } of guc) {
      if (o.not) expect(kart.get(esya)!.includes(o.not), `${id}: geliştirici notu kartta`).toBe(false);
      if (o.durum === 'kismi') expect(o.oyuncuNotu, `${id}: oyundaki farkı düz dille yaz (oyuncuNotu)`).toBeTruthy();
      if (!o.oyuncuNotu) continue;
      expect(kart.get(esya)!.includes(o.oyuncuNotu), `${id}: oyuncu notu kartta yok`).toBe(true);
      expect(iz(o.oyuncuNotu), `${id}: ${o.oyuncuNotu}`).toBeNull();
      expect(o.oyuncuNotu, id).toMatch(/^\p{Lu}.*\.$/u);
      expect(o.oyuncuNotu.length, `${id}: kısa yaz`).toBeLessThan(220);
    }
  });

  it('büyünün en eski kurala ait geliştirici notu (`approx`) ekranlarda okunmaz', () => {
    expect(Object.keys(EKRAN).length).toBeGreaterThan(50);
    expect(Object.entries(EKRAN).filter(([, s]) => /mechanics\.approx|\.approx\b/.test(s)).map(([f]) => f)).toEqual([]);
  });
});
