/**
 * AD-HAVUZU: yeni karakterin önerilen adı sınıf × cinsiyet × dil havuzundan (`data/onerilen-baslangic.json` `adHavuzu`).
 * Her sınıf × cinsiyet × dilde en az 6 ad; adlar kısa ve tek parça; yasak listeden ad yok (telifli/tescilli eser karakteri,
 * peygamber/aziz ve dinî figür, yaşayan dinlerin tanrıları, yakın dönem siyasi kişi); aynı partide aynı ad iki kez önerilmez.
 */
import { describe, expect, it } from 'vitest';
import { classes } from '../data';
import { newCharacter, switchClass, type SavedCharacter } from '../rules/builder';
import { isAutoName, namePool, reSuggestAfterClassSwitch, reSuggestName, suggestedName, withSuggestions } from './builderDefaults';
import data from '../../data/onerilen-baslangic.json';

type Entry = { ad: string; kaynak: string; gercek?: 'hukumdar' | 'hanedan' | 'komutan' };
const HAVUZ = data.adHavuzu as unknown as Record<'tr' | 'en', Record<string, Record<'erkek' | 'kadin', Entry[]>>>;
const LANGS = ['tr', 'en'] as const;
const GENDERS = ['erkek', 'kadin'] as const;

/** Yasak adlar (küçük harf karşılaştırma). Liste örnektir; kural DECISIONS.md AD-HAVUZU'nda. */
const YASAK = [
  // telifli/tescilli eser karakterleri
  'gandalf', 'geralt', 'conan', 'drizzt', 'elminster', 'aragorn', 'frodo', 'legolas', 'gimli', 'bilbo', 'sauron', 'saruman',
  'galadriel', 'arwen', 'eowyn', 'raistlin', 'tanis', 'mordenkainen', 'tasha', 'bigby', 'vecna', 'strahd', 'minsc', 'jaheira',
  'ciri', 'yennefer', 'triss', 'rand', 'harry', 'hermione', 'dumbledore', 'voldemort', 'kratos', 'link', 'zelda', 'mielikki',
  'thor', 'loki', 'hela', 'aladdin', 'mulan', 'memed',
  // peygamber, aziz, dinî figür
  'muhammed', 'ali', 'hasan', 'hüseyin', 'ömer', 'musa', 'isa', 'meryem', 'yusuf', 'yunus', 'ibrahim', 'nuh', 'süleyman', 'davud',
  'âdem', 'havva', 'lokman', 'hızır', 'ilyas', 'eyüp', 'yakup', 'ismail', 'yahya', 'jesus', 'mary', 'moses', 'abraham', 'noah',
  'solomon', 'david', 'adam', 'eve', 'joseph', 'jonah', 'elijah', 'peter', 'paul', 'george', 'patrick', 'brigid', 'nicholas',
  'francis', 'joan', 'jeanne', 'michael', 'gabriel', 'raphael', 'lucifer', 'azrael', 'azrail', 'cebrail', 'lilith', 'delila',
  'sarı saltuk', 'saltuk', 'evliya', 'mevlana', 'rumi', 'buddha', 'siddhartha', 'zerdüşt', 'zarathustra',
  // yaşayan dinlerin tanrıları
  'allah', 'yahweh', 'jehovah', 'krishna', 'shiva', 'vishnu', 'brahma', 'kali', 'ganesha', 'lakshmi', 'indra', 'rama', 'hanuman',
  'durga', 'amaterasu', 'susanoo', 'inari', 'guanyin', 'ahura', 'mazda', 'mithra', 'ahriman', 'tengri', 'pele',
  // yakın dönem siyasi kişiler
  'atatürk', 'inönü', 'menderes', 'hitler', 'stalin', 'lenin', 'churchill', 'mao', 'gandhi', 'kennedy', 'reagan',
];
const TURK = /Türk|Dede Korkut|Köroğlu|Manas|Oğuz|Alpamış|Ural|Göktürk|Selçuklu|Osmanlı|Hun|Saka|Anadolu|Hitit|ozan|Kutadgu|Töştük|Fuzuli|halk hikâyesi|astronom|Artuklu|Terken|17\. yy|Memlük|Kaşgarlı|Kazdağı/;

const fresh = (id: string, classId = 'fighter', gender?: 'erkek' | 'kadin'): SavedCharacter => {
  const c = newCharacter(id);
  return { ...c, sheet: { ...c.sheet, classId, ...(gender ? { gender } : {}) } };
};

describe('AD-HAVUZU', () => {
  it('her sınıf × cinsiyet × dilde en az 6 ad; adlar kısa, tek parça, kaynağı yazılı; dil içinde tekrar yok', () => {
    for (const l of LANGS) {
      const seen = new Set<string>();
      for (const k of classes) {
        for (const g of GENDERS) {
          const list = HAVUZ[l][k.id]?.[g] ?? [];
          expect(list.length, `${l} ${k.id} ${g}`).toBeGreaterThanOrEqual(6);
          for (const e of list) {
            expect(e.ad, `${l} ${k.id}`).toMatch(/^\S{2,14}$/u);
            expect(e.kaynak.length, e.ad).toBeGreaterThan(2);
            expect(seen.has(e.ad), `${l} tekrar: ${e.ad}`).toBe(false);
            seen.add(e.ad);
          }
        }
      }
    }
  });
  it('yasak listeden ad yok', () => {
    const yasak = new Set(YASAK);
    for (const l of LANGS) for (const byG of Object.values(HAVUZ[l])) for (const list of Object.values(byG)) {
      for (const e of list) expect(yasak.has(e.ad.toLocaleLowerCase('tr')), `${l}: ${e.ad}`).toBe(false);
    }
  });
  it('gerçek hükümdar, hanedan üyesi ve komutanlar Rogue ve Warlock listelerinde yok', () => {
    // Veride işaretli (`gercek`); ayrıca kaynak metninde hükümdar/hanedan/komutan sözcüğü de olmamalı (işaretsiz kaçak için).
    const unvan = /kraliçe|kral|sultan|kağan|hükümdar|hanedan|Hatun|vezir|komutan|denizci|Osmanlı|Selçuklu|Göktürk|Memlük|Saka|Hun\b|Palmira/i;
    for (const l of LANGS) for (const k of ['rogue', 'warlock']) for (const g of GENDERS) {
      for (const e of HAVUZ[l][k]?.[g] ?? []) {
        expect(e.gercek, `${l} ${k}: ${e.ad}`).toBeUndefined();
        expect(unvan.test(e.kaynak), `${l} ${k}: ${e.ad} (${e.kaynak})`).toBe(false);
      }
    }
    // İşaret gerçekten kullanılıyor (ör. Attila, Tomris işaretli).
    expect(HAVUZ.tr.barbarian?.erkek.find((e) => e.ad === 'Attila')?.gercek).toBe('hukumdar');
  });
  it('TR havuzunda Türk mitolojisi, destanları ve tarihi ağırlıklı (en az yarısı)', () => {
    const all = Object.values(HAVUZ.tr).flatMap((g) => [...g.erkek, ...g.kadin]);
    expect(all.filter((e) => TURK.test(e.kaynak)).length * 2).toBeGreaterThanOrEqual(all.length);
  });
  it('TR arayüzde TR havuzu, EN arayüzde EN havuzu; sınıf ve cinsiyete göre', () => {
    const tr = suggestedName('k1', { classId: 'bard', gender: 'kadin' }, [], 'tr');
    const en = suggestedName('k1', { classId: 'bard', gender: 'kadin' }, [], 'en');
    expect(namePool('bard', 'kadin', 'tr')).toContain(tr);
    expect(namePool('bard', 'kadin', 'en')).toContain(en);
    expect(namePool('druid', 'erkek', 'tr')).toContain(suggestedName('k2', { classId: 'druid', gender: 'erkek' }, [], 'tr'));
  });
  it('aynı partide aynı ad iki kez önerilmez (6 karakter, aynı sınıf ve cinsiyet)', () => {
    const taken: string[] = [];
    for (let i = 0; i < 6; i++) {
      const c = withSuggestions(fresh(`parti-${i}`, 'wizard', 'erkek'), taken);
      expect(taken).not.toContain(c.sheet.name);
      taken.push(c.sheet.name);
    }
    expect(new Set(taken).size).toBe(6);
  });
  it('dokunulmamış ad sınıf ya da cinsiyet değişince yeni havuzdan; kendi yazdığı ad kalır', () => {
    const c = withSuggestions(fresh('ad-x', 'fighter', 'erkek'));
    expect(isAutoName(c.sheet)).toBe(true);
    const wiz = reSuggestAfterClassSwitch(c, switchClass(c, 'wizard', {}));
    expect(namePool('wizard', 'erkek')).toContain(wiz.sheet.name);
    const fem = reSuggestName(wiz, { ...wiz, sheet: { ...wiz.sheet, gender: 'kadin' } });
    expect(namePool('wizard', 'kadin')).toContain(fem.sheet.name);
    const own = { ...c, sheet: { ...c.sheet, name: 'Bozkır Kuşu' } };
    expect(reSuggestAfterClassSwitch(own, switchClass(own, 'wizard', {})).sheet.name).toBe('Bozkır Kuşu');
  });
});
