/**
 * Görev KESIM-VE-EKLEME A2: yeni yaratıkların taban kayıtları (`data/canavarlar-yeni.json`, `scripts/yeni-canavarlar.mjs`; kaynak belge
 * harita/belgeler/YENI-CANAVARLAR-TASARIM.md). Kimlik, görsel, ortam, Game Master seçicisi, Dungeondex, taban stat kuralı (eğri, boss
 * çarpanı, Legendary Resistance, efsanevi eylem), görev metnindeki hareketler, Gonca-i Bükrek'in onaylı sayıları, Kara Malek ve
 * Kaşgarlı Mamut görsellerinin bağlanmamış olması. Görseller yalnız dosya adıyla denetlenir.
 */
import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { combatantFromMonster } from '../battle';
import { isFusionForm } from '../battle/fuzyonBicim';
import { maps } from '../map/maps';
import { setLang } from '../i18n';
import { buildDex, loadDexExtras, type DexEntry } from '../dungeondex/catalog';
import { envProblems, fitsMap, monsterEnv, type MonsterEnv } from './monsterEnv';
import { fuzyonEk, getMonster, isFusionMonster, katalogEnvs, loadMonsters, monsters, selectableKatalogMonsters, yeniMonsters, type Monster } from './index';
import yeniJson from '../../data/canavarlar-yeni.json';
import gorselJson from '../../data/yeni-canavar-gorsel.json';
import efsanevi from '../../data/efsanevi.json';
import crAyar from '../../data/boss-cr-ayar.json';

/** ANLATI-VE-MEKANIK 7: ölçüm ayar turu (düğme CR, `data/boss-cr-ayar.json` `kaydir`); tablo CR'si + kaydırma. */
const KAYDIR = (crAyar as unknown as { kaydir: Record<string, number> }).kaydir;

type Yer = { tema: string; ortam: string[] };
type Gorunum = { id: string; ad: { tr: string; en: string }; dosya: string; savas?: boolean };
const Y = yeniJson as unknown as { canavarlar: Monster[]; yer: Record<string, Yer>; adlar: Record<string, { tr: string; en: string }>;
  gorunumler: Record<string, Gorunum[]>; giris: Record<string, string>; taban: Record<string, { cr: number; rol: string; ac: number; hp: number; atk: number; dc: number; tur: number; turGercek: number; lr?: number }> };
const G = gorselJson as unknown as Record<string, Record<string, { dosya: string; jeton?: string; bagli?: boolean; kayit?: string }>>;
const EF = (efsanevi as unknown as { monsters: Record<string, { uses: number; actions: Array<{ kind: string; attack?: string }> }> }).monsters;
const pub = (f: string) => fs.existsSync(new URL(`../../public/${f}`, import.meta.url));

/** Görev metnindeki tablo (kimlik → rol, boyut, tür, CR). */
const TABLO: Record<string, [string, string, string, number]> = {
  scarecrow: ['pusu', 'M', 'construct', 1], 'orc-hornblower': ['destek', 'M', 'humanoid', 1], snatcher: ['kacak', 'M', 'humanoid', 2], yeti: ['siradan', 'L', 'monstrosity', 3],
  'quill-pard': ['suru', 'L', 'monstrosity', 4], 'lake-horse': ['pusu', 'L', 'fey', 4], 'bone-serpent': ['pusu', 'L', 'undead', 5], 'bukrek-yavrusu': ['pusu', 'L', 'monstrosity', 5],
  'ice-lurker': ['pusu', 'L', 'monstrosity', 5], 'ash-reptile': ['suru', 'M', 'monstrosity', 6], nazire: ['tekil', 'M', 'monstrosity', 6], 'mora-company': ['boluk', 'H', 'humanoid', 7],
  'moss-giant': ['tekil', 'H', 'giant', 8], 'yar-i-kadim': ['tekil', 'M', 'aberration', 9], 'han-i-yagma': ['boss', 'H', 'construct', 9], 'drowned-crew': ['boluk', 'H', 'undead', 9],
  'bone-keeper': ['boss', 'H', 'undead', 10], 'statue-golem': ['boss', 'H', 'construct', 10], 'mire-catfish': ['pusu', 'H', 'monstrosity', 10],
  'cursed-gladiator': ['boss', 'L', 'monstrosity', 11], 'cursed-king': ['boss', 'M', 'undead', 12], zulmet: ['boss', 'L', 'aberration', 12], hullworm: ['tekil', 'H', 'monstrosity', 12],
  'cursed-oathbreaker': ['boss', 'L', 'undead', 13], 'taht-i-yagma': ['boss', 'H', 'construct', 13], 'leech-mother': ['boss', 'H', 'monstrosity', 13],
  'cursed-executioner': ['boss', 'L', 'undead', 14], efsunbaga: ['boss', 'H', 'monstrosity', 14], 'horned-huntsman': ['boss', 'M', 'fey', 14], 'cursed-judge': ['boss', 'L', 'undead', 15],
  'maelstrom-maw': ['boss', 'H', 'monstrosity', 15], 'walking-grove': ['boss', 'H', 'plant', 15], 'cursed-jailer': ['boss', 'H', 'aberration', 16],
  'koro-yi-nisyan': ['boss', 'H', 'aberration', 17], 'gonca-i-bukrek': ['buyukBoss', 'G', 'monstrosity', 27],
  // Görev BINEK-DENIZ-HAVA: füzyon olmayan iki binek kuş.
  'night-raven': ['siradan', 'L', 'beast', 2], 'white-eagle': ['siradan', 'L', 'beast', 2],
  // Görev BIYOM-BINEK: füzyon olmayan biyom ve lav yaratıkları.
  'polar-horse': ['siradan', 'L', 'beast', 1],
  'polar-camel': ['siradan', 'L', 'beast', 2],
  'desert-bear': ['siradan', 'L', 'beast', 3],
  'ember-axolotl': ['siradan', 'L', 'beast', 3],
  'lava-seadragon-young': ['siradan', 'L', 'beast', 2],
  'lava-seadragon': ['siradan', 'H', 'beast', 6],
  'lava-seadragon-elder': ['siradan', 'H', 'beast', 12],
  'swarm-of-cinder-piranhas': ['suru', 'M', 'beast', 2],
  // Görev KOZMIK-IKI: iki Warlock hamisi ve Sima Parçası.
  glargin: ['boss', 'H', 'aberration', 24], 'bicimlenemeyen-sima': ['boss', 'H', 'ooze', 20], 'sima-parcasi': ['siradan', 'L', 'ooze', 5],
  // Görev KOZMIK-BESLI: beş boss ve Kefen Kurdu'nun küçük sürüsü.
  // EMMARE-KAMILE: + 2 (54 → 56).
  'nefs-i-emmare': ['boss', 'G', 'fiend', 40], 'nefs-i-kamile': ['boss', 'G', 'celestial', 40],
  'mah-i-mevt': ['boss', 'G', 'undead', 25], karabasan: ['boss', 'G', 'aberration', 23], 'fecr-i-kazip': ['boss', 'H', 'aberration', 22],
  'hiclik-billuru': ['boss', 'H', 'construct', 22], 'kefen-kurdu': ['boss', 'H', 'undead', 21], 'kefen-surusu': ['siradan', 'M', 'undead', 5],
};
const LANETLI = ['cursed-gladiator', 'cursed-king', 'cursed-oathbreaker', 'cursed-executioner', 'cursed-judge', 'cursed-jailer'];
/** Görev metninde eğriden ayrı verilen Legendary Resistance (KOZMIK-IKI). */
const LR_OZEL: Record<string, number> = { /* EMMARE-KAMILE */ 'nefs-i-emmare': 6, 'nefs-i-kamile': 6, 'bicimlenemeyen-sima': 2 };
const lrBeklenen = (cr: number) => (cr >= 27 ? 4 : cr >= 17 ? 3 : cr >= 13 ? 2 : cr >= 9 ? 1 : 0);

let dex: DexEntry[];
beforeAll(async () => {
  await loadMonsters();
  setLang('tr');
  dex = buildDex({ ...(await loadDexExtras()), mapNames: {} }).canavar;
});

describe('KESIM-VE-EKLEME: yeni yaratık kayıtları', () => {
  it('56 kayıt, görev tablosundaki kimlik, boyut, tür ve CR; SRD ile çakışmaz; imza yazıldı (ANLATI-VE-MEKANIK)', () => {
    expect(Y.canavarlar.map((m) => m.id).sort()).toEqual(Object.keys(TABLO).sort());
    expect(yeniMonsters().map((m) => m.id)).toEqual(Y.canavarlar.map((m) => m.id));
    expect(monsters).toHaveLength(330);
    for (const m of Y.canavarlar) {
      const [rol, size, tur, cr] = TABLO[m.id]!;
      expect(m.id, m.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(monsters.some((x) => x.id === m.id), m.id).toBe(false);
      expect([m.size, m.creatureType, m.cr, Y.taban[m.id]!.rol], m.id).toEqual([size, tur, String(cr + (KAYDIR[m.id] ?? 0)), rol]);
      expect(getMonster(m.id).kaynak, m.id).toBe('yeni-1');
      // ANLATI-VE-MEKANIK 1: imzalar `scripts/lib/yeni-imza.mjs`'ten yazıldı; "bekliyor" kalmadı.
      expect(m.imza, m.id).toBe('var');
      expect(Y.adlar[m.id]!.en, m.id).toBe(m.name);
    }
    expect(Y.canavarlar.some((m) => m.id === 'kasgarli-mamut')).toBe(false);
  });

  it('görsel: savaş jetonu ve Dungeondex görünümleri kesilmiş dosyalar; Gonca-i Bükrek jetonu baş, vitrini tam boy, giriş kartı', () => {
    for (const m of Y.canavarlar) {
      expect(m.avatar, m.id).toBeTruthy();
      expect(pub(m.avatar!), m.id).toBe(true);
      for (const v of Y.gorunumler[m.id] ?? []) expect(pub(v.dosya), `${m.id}/${v.id}`).toBe(true);
    }
    const gonca = getMonster('gonca-i-bukrek');
    expect(gonca.avatar).toBe(G.yaratik!['gonca-i-bukrek']!.jeton);
    expect(gonca.jetonOlcek).toBeGreaterThan(3);
    expect(Y.gorunumler['gonca-i-bukrek']!.map((v) => v.dosya)).toEqual(['boss/gonca-i-bukrek.webp']);
    expect(Y.giris).toEqual({ 'gonca-i-bukrek': 'boss-giris/gonca-i-bukrek.webp' });
    // İki görünümlü kayıtlar: savaşta ilk görünüm (kaydın jetonu); ikinci görünüm Dungeondex'te. Han-ı Yağma'nın masum görünümü savaşta yok.
    for (const [id, n] of [['mora-company', 2], ['yar-i-kadim', 2], ['han-i-yagma', 2], ['drowned-crew', 2]] as const) {
      const v = Y.gorunumler[id]!;
      expect(v, id).toHaveLength(n);
      expect(v.filter((x) => x.savas).map((x) => x.dosya), id).toEqual([getMonster(id).avatar]);
    }
    expect(getMonster('han-i-yagma').avatar).not.toContain('masum');
  });

  it('ortam ve grup: harita kimlikleri gerçek; altı lanetli "Lanetliler"; Game Master seçicisinde ve haritasına uyuyor', () => {
    const ids = maps.map((m) => m.id);
    const envs = Y.canavarlar.map((m): MonsterEnv => ({ id: m.id, ad: m.name, cr: m.cr, crSayi: Number(m.cr), ...Y.yer[m.id]! }));
    expect(envProblems(envs, ids)).toEqual([]);
    for (const e of envs) expect(e.ortam.length, e.id).toBeGreaterThan(0);
    expect(Y.canavarlar.filter((m) => Y.yer[m.id]!.tema === 'Lanetliler').map((m) => m.id).sort()).toEqual([...LANETLI].sort());
    expect(Y.yer['han-i-yagma']!.ortam).toContain('kasaba-han');
    expect(Y.yer['taht-i-yagma']!.ortam).toEqual(['kale-taht-salonu']);
    expect(Y.yer['koro-yi-nisyan']!.ortam).toEqual(['kasaba-lagim', 'derinlikler-mantar-magarasi']); // ESKI-HARITA: lağım seçicide gizli, benzer v2 harita eklendi
    for (const id of ['drowned-crew', 'hullworm', 'maelstrom-maw']) expect(Y.yer[id]!.ortam, id).toEqual(expect.arrayContaining(['gemi', 'ada']));
    const sec = new Set(selectableKatalogMonsters().map((m) => m.id));
    for (const m of Y.canavarlar) {
      expect(sec.has(m.id), m.id).toBe(true);
      expect(monsterEnv(m.id)?.tema, m.id).toBe(Y.yer[m.id]!.tema);
      expect(katalogEnvs.get(m.id)?.ortam, m.id).toEqual(Y.yer[m.id]!.ortam);
      expect(fitsMap(m.id, Y.yer[m.id]!.ortam[0]!), m.id).toBe(true);
    }
    expect(fitsMap('gonca-i-bukrek', 'kasaba-han')).toBe(false);
  });

  it('taban stat kuralı: eğri, boss çarpanı, Legendary Resistance ve efsanevi eylem yalnız bosslarda; tur hasarı eğriye yakın', () => {
    for (const m of Y.canavarlar) {
      const T = Y.taban[m.id]!;
      const boss = T.rol === 'boss' || T.rol === 'buyukBoss';
      expect([m.ac, m.hp], m.id).toEqual([T.ac, T.hp]);
      // Kurtarma zarlı imza saldırıları (nefes, bakış) isabet bonusu taşımaz; DC eğriden.
      for (const a of m.attacks) expect(a.save ? a.save.dc : a.bonus, `${m.id}/${a.name}`).toBe(a.save ? T.dc : T.atk);
      expect(Math.abs(T.turGercek - T.tur) / T.tur, m.id).toBeLessThan(0.15);
      const lr = Number(/Legendary Resistance \((\d+)\/Day/.exec(m.traits)?.[1] ?? 0);
      expect(lr, m.id).toBe(boss ? LR_OZEL[m.id] ?? lrBeklenen(T.cr) : 0);
      const ef = EF[m.id];
      if (!boss) { expect(ef, m.id).toBeUndefined(); continue; }
      expect(ef?.uses, m.id).toBe(m.id.startsWith('nefs-i-') ? 5 : 3);
      // ANLATI-VE-MEKANIK 1: efsanevi eylemler imzalardan seçilir (1–3 eylem); strike eylemleri kaydın saldırısına bağlı.
      expect(ef!.actions.length, m.id).toBeGreaterThan(0);
      for (const a of ef!.actions.filter((x) => x.kind === 'strike')) expect(m.attacks.some((x) => x.name === a.attack), `${m.id}/${a.attack}`).toBe(true);
    }
    // Gonca-i Bükrek: kullanıcı onaylı sayılar (AC 24, can 610, saldırı +18, DC 25, tur hasarı ≈ 120).
    const g = Y.taban['gonca-i-bukrek']!;
    expect([g.ac, g.hp, g.atk, g.dc, g.tur]).toEqual([24, 610, 18, 25, 120]);
    expect(Math.abs(g.turGercek - 120)).toBeLessThanOrEqual(6);
    // Boynuzlu Avcı uzun yayla (menzilli), Kaçırıcı sopayla.
    expect(getMonster('horned-huntsman').attacks.find((a) => a.name === 'Longbow')).toMatchObject({ ranged: true, range: [150, 600] });
    expect(getMonster('snatcher').attacks.map((a) => a.name)).toEqual(['Club']);
  });

  it('hareket: yüzme (su solur), kazma, hız 0/5/60 savaşçıya geçer', () => {
    const yuzme: Record<string, number> = { 'lake-horse': 60, 'mire-catfish': 40, 'ice-lurker': 40, 'drowned-crew': 30, hullworm: 40, 'maelstrom-maw': 20, 'leech-mother': 30 };
    for (const m of Y.canavarlar) {
      const c = combatantFromMonster(m, { id: m.id });
      expect(c.swimFt ?? 0, m.id).toBe(yuzme[m.id] ?? 0);
      if (yuzme[m.id]) expect(m.unsupported, m.id).toContain('Trait: Amphibious');
      expect(c.burrowFt ?? 0, m.id).toBe({ 'bukrek-yavrusu': 30, 'gonca-i-bukrek': 40 }[m.id] ?? 0);
      expect(c.resources.legendaryResistance ?? 0, m.id).toBe(Y.taban[m.id]!.lr ?? 0);
      expect(c.creatureType, m.id).toBe(m.creatureType);
    }
    expect([getMonster('han-i-yagma').speed, getMonster('taht-i-yagma').speed, getMonster('maelstrom-maw').speed, getMonster('cursed-oathbreaker').speed]).toEqual([0, 0, 5, 60]);
  });

  it('Dungeondex: hepsi Canavarlar listesinde, "yakında" satırı yok, imza özel kuralları çalışan satırda, grup etiketi, TR ad, görünüm seçici ve giriş bandı', () => {
    for (const m of Y.canavarlar) {
      const e = dex.find((x) => x.id === m.id);
      expect(e, m.id).toBeDefined();
      expect(Object.fromEntries(e!.facts)['İmza özellikleri'], m.id).toBeUndefined();
      // FUZYON-EK-4: füzyon sayılan dörtte ilk etiket "Füzyon", sonra grup.
      expect(e!.tags[fuzyonEk.has(m.id) ? 1 : 0], m.id).toBe(Y.yer[m.id]!.tema);
      if (Y.adlar[m.id]!.tr !== m.name) expect(e!.alt, m.id).toBe(Y.adlar[m.id]!.tr);
    }
    const naz = dex.find((x) => x.id === 'nazire')!;
    // YAKINDA-SIFIR Tur 7: eskiden "(planlı)" duran Mirror Copy çalışan satır (136+ `yeniImza.ts`); planlı satır kalmadı.
    const nazRows = naz.sections.flatMap((x) => x.rows);
    expect(nazRows.some((r) => r.name === 'Mirror Copy')).toBe(true);
    expect(nazRows.some((r) => /planl|planned/i.test(r.name))).toBe(false);
    const han = dex.find((x) => x.id === 'han-i-yagma')!;
    expect(han.views?.map((v) => v.label)).toEqual(['Önce', 'Sonra']);
    expect(han.img).toBe('boss/han-i-yagma.webp');
    const gonca = dex.find((x) => x.id === 'gonca-i-bukrek')!;
    expect(gonca.img).toBe('boss/gonca-i-bukrek.webp');
    expect(gonca.banner).toBe('boss-giris/gonca-i-bukrek.webp');
    expect(Object.fromEntries(gonca.facts)['Hız']).toContain('kazma 40 ft');
  });

  it('ANLATI-VE-MEKANIK 6: her yeni yaratık ve füzyonun TR/EN anlatısı; Dungeondex kartında açıklama; Ayı Köpek beyaz', async () => {
    const F = (await import('../../data/canavarlar-fuzyon.json')).default as unknown as { canavarlar: Monster[]; anlati: Record<string, { tr: string; en: string }> };
    const A = (yeniJson as unknown as { anlati: Record<string, { tr: string; en: string }> }).anlati;
    const cumle = (t: string) => t.split(/(?<=[.!?])\s+/).filter(Boolean).length;
    for (const m of Y.canavarlar) {
      const a = A[m.id]!;
      expect(a?.tr && a.en, m.id).toBeTruthy();
      // BINEK-DENIZ-HAVA: binek kuşların anlatısı tek cümle.
      expect(cumle(a.tr), m.id).toBeGreaterThanOrEqual(m.creatureType === 'beast' ? 1 : 2);
      expect(cumle(a.tr), m.id).toBeLessThanOrEqual(4);
      expect(dex.find((x) => x.id === m.id)!.desc?.tr, m.id).toBe(a.tr);
    }
    for (const m of F.canavarlar) {
      expect(F.anlati[m.id]?.tr && F.anlati[m.id]?.en, m.id).toBeTruthy();
      // FUZYON-50: yeni 20 kaydın tek cümlesine Kara Malek köken cümlesi eklenir (FUZYON-EK-4 ile aynı not).
      const ekNot = F.anlati[m.id]!.tr.endsWith("Kara Malek'in deneylerinden.");
      expect(cumle(F.anlati[m.id]!.tr), m.id).toBe(ekNot ? 2 : 1);
      expect(dex.find((x) => x.id === m.id)!.desc?.en, m.id).toBe(F.anlati[m.id]!.en);
    }
    expect(F.anlati.bearhound!.tr).toContain('beyaz');
  });

  it('Malek (yedi hâl) kâğıt kimliğiyle bağlı, canavar kaydı yok; Kaşgarlı Mamut (iki görünüm) yalnız görsel, bağlanmamış', () => {
    const km = Object.entries(G.karaMalek!);
    expect(km.map(([id]) => id).sort()).toEqual(['malek-ak', 'malek-altin', 'malek-azurit', 'malek-kara', 'malek-kizil', 'malek-mor', 'malek-yesim']);
    for (const [id, k] of km) {
      expect(k.bagli, id).toBe(true);
      expect(pub(k.dosya), id).toBe(true);
      expect(() => getMonster(id), id).toThrow();
    }
    const npc = Object.values(G.npc!);
    expect(npc.map((k) => k.kayit)).toEqual(['kasgarli-mamut', 'kasgarli-mamut']);
    for (const k of npc) expect([k.bagli, pub(k.dosya)]).toEqual([false, true]);
    expect(() => getMonster('kasgarli-mamut')).toThrow();
  });

  it("FUZYON-EK-4: dört yaratık füzyon sayılır (yalnız etiket ve hikâye); kaynak, tür, CR ve biçim havuzu aynı; üç canavar dışarıda", () => {
    const E = (yeniJson as unknown as { ebeveyn: Record<string, Array<{ tr: string; en: string }>>; anlati: Record<string, { tr: string; en: string }> });
    const DORT: Record<string, [string, string, string, string, string]> = {
      'quill-pard': ['Dikenli Kaplan', 'Thorned Tiger', 'monstrosity', '4', 'Tiger + Kirpi'],
      'lake-horse': ['Göl Atı', 'Lake Horse', 'fey', '4', 'Riding Horse + Yılan balığı'],
      'ice-lurker': ['Buz Altı Kapanı', 'Ice Lurker', 'monstrosity', '5', 'Giant Toad + Balık'],
      zulmet: ['Zulmet', 'Zulmet', 'aberration', '12', 'Fener balığı + Maymun'],
    };
    expect([...fuzyonEk].sort()).toEqual(Object.keys(DORT).sort());
    for (const [id, [tr, en, tur, cr, ebeveyn]] of Object.entries(DORT)) {
      const m = getMonster(id), e = dex.find((x) => x.id === id)!;
      expect([Y.adlar[id], m.name, m.creatureType, m.cr, m.kaynak], id).toEqual([{ tr, en }, en, tur, cr, 'yeni-1']);
      expect([isFusionMonster(m), isFusionForm(id), e.f.grup, e.tags[0]], id).toEqual([true, false, 'fuzyon', 'Füzyon']);
      expect(Object.fromEntries(e.facts).Ebeveynler, id).toBe(ebeveyn);
      expect(E.anlati[id]!.tr, id).toContain("İki yaratığın füzyonu, Kara Malek'in deneylerinden.");
      expect(E.anlati[id]!.en, id).toContain("A fusion of two creatures, one of Kara Malek's experiments.");
    }
    for (const id of ['walking-grove', 'bone-keeper', 'horned-huntsman']) {
      expect([isFusionMonster(getMonster(id)), dex.find((x) => x.id === id)!.f.grup], id).toEqual([false, undefined]);
      expect(E.anlati[id]!.tr, id).not.toContain('Malek');
    }
  });
});
