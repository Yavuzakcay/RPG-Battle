/** Görev KARAKTER-SABLON: 24 hazır karakter her seviyede sorunsuz ve savaşa giriyor; arama; ekran. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { existsSync } from 'node:fs';
import { armor, classData, classes, getMonster, races, weapons } from '../data';
import { applyStoredContent, loadLocalFolder } from '../content/store';
import { createMapBattle, planParticipants } from '../app/setup';
import { dispatch } from '../ui/session';
import { sheetAvatar } from '../battle/avatar';
import { seeded } from '../sim/balance';
import { characterIssues, newCharacter, withSkills, type SavedCharacter } from '../rules/builder';
import { findSubclass, genderVisible } from '../rules/subclasses';
import { sheetWeaponProficient } from '../rules/mastery';
import { finalScores, sheetArmorProficient } from '../rules/stats';
import { setLang, t } from '../i18n';
import { afterStep, emptyBoonIssues, namePool, recommendedKit } from './builderDefaults';
import { Builder, withLevel } from './Builder';
import Sablonlar from './builder/Sablonlar';
import { SABLONLAR, SABLON_SEVIYESI, enYakinSablonlar, sablonAra, sablondan, sablonSayfasi, type Sablon } from './builder/sablon';

const FILES = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };
const eski = [...classData.subclasses];
beforeAll(async () => {
  classData.subclasses = eski.filter((s) => s.ev);
  const store = mem();
  await loadLocalFolder(store, FILES);
  applyStoredContent(store);
});
afterAll(() => { classData.subclasses = eski; });

const yeni = () => newCharacter('sablon-test');
/** Oluşturucudaki yol: şablon seçilir, sonra seviye değişir. */
const sec = (x: Sablon): SavedCharacter => { const c = yeni(); return afterStep(c, sablondan(c, x), true); };
const seviye = (c: SavedCharacter, n: number) => afterStep(c, withLevel(c, n, true), true);
const sorunlar = (c: SavedCharacter) => [...characterIssues(withSkills(c), { carryRule: 'srd' }), ...emptyBoonIssues(c.sheet)].map((i) => `[${i.step}] ${i.text}`);
const kimlikler = (q: string) => sablonAra(q).map((x) => x.id);

describe('şablon verisi', () => {
  it('24 şablon, sınıf başına iki; bütün türler; kimlik ve başlıklar tekil', () => {
    expect(SABLONLAR).toHaveLength(24);
    for (const k of classes) expect(SABLONLAR.filter((x) => x.sinif === k.id), k.id).toHaveLength(2);
    expect(new Set(SABLONLAR.map((x) => x.tur)).size).toBe(races.length);
    for (const f of [(x: Sablon) => x.id, (x: Sablon) => x.baslik.tr, (x: Sablon) => x.baslik.en, (x: Sablon) => `${x.sinif}/${x.altSinif}`]) expect(new Set(SABLONLAR.map(f)).size).toBe(24);
  });
  it('alt sınıf var ve cinsiyete uyuyor; alt sınıf jetonu dosyada (küçük kopyasıyla)', () => {
    for (const x of SABLONLAR) {
      const sub = findSubclass(x.sinif, x.altSinif);
      expect(sub, x.id).toBeDefined();
      expect(genderVisible(sub!, { gender: x.cinsiyet }), x.id).toBe(true);
      const src = sheetAvatar(sablonSayfasi(x)).src;
      expect(src, x.id).toMatch(/^characters\/[a-z]+-(erkek|kadin)-[a-z]+-(ID\d+|SC-\d+|WL-\d+|WZ-[AB]\d)\.webp$/);
      expect(existsSync(`public/${src}`), src).toBe(true);
      expect(existsSync(`public/${src.replace('characters/', 'characters/kucuk/')}`), src).toBe(true);
    }
  });
  it('TR ve EN metinler dolu; İngilizcesinde Türkçe harf yok', () => {
    for (const x of SABLONLAR) {
      expect([x.baslik.tr, x.tanitim.tr].every(Boolean) && x.etiketler.tr.length > 3 && x.etiketler.en.length > 3, x.id).toBe(true);
      const en = [x.baslik.en, x.tanitim.en, ...x.etiketler.en].join(' ');
      expect(en, x.id).not.toMatch(/[çğıöşüÇĞİÖŞÜ]/);
      expect(x.tanitim.en).not.toBe(x.tanitim.tr);
    }
  });
});

describe('şablondan karakter', () => {
  for (const x of SABLONLAR) {
    it(`${x.id}: 1–20 arası sorunsuz, kimlik ve donanım tercihi korunur, savaşa girer`, () => {
      const ilk = sec(x);
      expect(ilk.sheet.level).toBe(SABLON_SEVIYESI);
      expect(sorunlar(ilk)).toEqual([]);
      expect(namePool(x.sinif, x.cinsiyet)).toContain(ilk.sheet.name);
      // Seviye sırayla yükselir, sonra 20'den 1'e iner ve yeniden çıkar.
      let c = ilk;
      for (const n of [1, 3, 5, 11, 20, 1, 20]) {
        c = seviye(c, n);
        const s = c.sheet;
        expect(sorunlar(c), `${n}. seviye`).toEqual([]);
        expect([s.level, s.raceId, s.lineageId, s.classId, s.subclassId, s.gender, s.backgroundId, s.offHand])
          .toEqual([n, x.tur, x.soy, x.sinif, x.altSinif, x.cinsiyet, x.gecmis, x.donanim.yanEl]);
        // Eğitimi alt sınıfından gelen donanım (Harp Koleji) 3. seviyenin altında sınıfın önerilen donanımına iner, 3'te döner.
        const don = (k: { armorName: string; shield?: boolean; weapons?: Array<{ name: string }> }) => [k.armorName, !!k.shield, ...(k.weapons ?? []).map((w) => w.name)];
        const tercih = [x.donanim.zirh, x.donanim.kalkan, ...x.donanim.silahlar];
        expect(n < 3 ? [tercih, don(recommendedKit(s.classId, s))] : [tercih]).toContainEqual(don(s));
        const a = armor.find((y) => y.name === s.armorName)!;
        expect(sheetArmorProficient(s, a.type) && (!s.shield || sheetArmorProficient(s, 'shield')), `${n}: zırh eğitimi`).toBe(true);
        expect(a.strength ?? 0).toBeLessThanOrEqual(finalScores(s).str);
        expect((s.weapons ?? []).filter((w) => !sheetWeaponProficient(s, weapons.find((y) => y.name === w.name)!)), `${n}: silah yetkinliği`).toEqual([]);
        // Doğrudan bu seviyede seçilen de sorunsuz.
        if (n > 1) expect(sorunlar(sablondan({ ...yeni(), sheet: { ...yeni().sheet, level: n } }, x)), `doğrudan ${n}`).toEqual([]);
        const kisiler = planParticipants({ party: [withSkills(c)], enemies: [{ monster: getMonster('goblin-warrior'), count: 1 }], mapId: 'col', variantId: 'gunduz' });
        const rng = seeded(n);
        const son = dispatch(createMapBattle(kisiler, { mapId: 'col', variantId: 'gunduz' }, rng), { type: 'start_battle' }, rng).state;
        expect(son.order, `${n}: savaş`).toEqual(expect.arrayContaining(['pc1', 'foe1']));
        expect(son.combatants.pc1!.hp).toBeGreaterThan(0);
      }
    });
  }
  it("oyuncunun yazdığı ad ve yükselttiği seviye kalır; partideki ad yeniden önerilmez", () => {
    const x = SABLONLAR[0]!;
    const c = { ...yeni(), sheet: { ...yeni().sheet, name: 'Benim Adım', level: 7 } };
    expect([sablondan(c, x).sheet.name, sablondan(c, x).sheet.level]).toEqual(['Benim Adım', 7]);
    const ad = sablondan(yeni(), x).sheet.name;
    expect(sablondan(yeni(), x, [ad]).sheet.name).not.toBe(ad);
    // Başka şablona geçince önceki şablonun seçimi kalmaz.
    expect(sablondan(sablondan(yeni(), x), SABLONLAR[23]!).sheet).toEqual(sablondan(yeni(), SABLONLAR[23]!).sheet);
  });
});

describe('arama', () => {
  it('görevin sözcükleri iki dilde doğru şablonları bulur', () => {
    const tur = (q: string) => new Set(sablonAra(q).map((x) => x.tur));
    expect(tur('cüce')).toEqual(new Set(['dwarf']));
    expect(tur('dwarf')).toEqual(new Set(['dwarf']));
    expect(kimlikler('balta').sort()).toEqual(['bozkir-kasirgasi', 'dagin-baltasi']);
    expect(kimlikler('axe').sort()).toEqual(['bozkir-kasirgasi', 'dagin-baltasi']);
    for (const q of ['gizli', 'stealth']) expect(kimlikler(q), q).toEqual(expect.arrayContaining(['golge-suikastci', 'gece-kesisi', 'sessiz-okcu']));
    for (const k of ['wizard', 'sorcerer', 'warlock']) expect(sablonAra('büyücü').filter((x) => x.sinif === k), k).toHaveLength(2);
    for (const q of ['okçu', 'archer']) expect(kimlikler(q), q).toContain('sessiz-okcu');
    for (const q of ['korsan', 'pirate']) expect(kimlikler(q), q).toEqual(['korsan-kaptan']);
  });
  it('Türkçe harf ve büyük/küçük harf duyarsız, ekli yazım ve çok sözcük', () => {
    for (const [a, b] of [['cüce', 'CUCE'], ['okçu', 'OKCU'], ['büyücü', 'buyucu'], ['şövalye', 'SOVALYE'], ['ışık', 'isik'], ['cüce', 'cüceler'], ['balta', ' baltalı ']]) expect(kimlikler(b!), b).toEqual(kimlikler(a!));
    expect(kimlikler('cüce büyücü')).toEqual(['yasli-bilge']);
    expect(kimlikler('')).toHaveLength(24);
  });
  it('sonuç yoksa en yakın üç şablon', () => {
    expect(sablonAra('korzan')).toEqual([]);
    expect(enYakinSablonlar('korzan')[0]!.id).toBe('korsan-kaptan');
    expect(enYakinSablonlar('baltta').map((x) => x.id)).toEqual(expect.arrayContaining(['bozkir-kasirgasi', 'dagin-baltasi']));
    for (const q of ['korzan', 'xyzw', 'uzay gemisi']) expect(new Set(enYakinSablonlar(q)).size, q).toBe(3);
  });
});

describe('ekran', () => {
  const ciz = (ara?: string) => renderToStaticMarkup(<Sablonlar ara={ara} onPick={() => {}} onClose={() => {}} />);
  it('Hızlı kurda düğme; ekranda 24 kart, iki dilde', async () => {
    const html = renderToStaticMarkup(<Builder initial={newCharacter('q')} suggest onSave={() => {}} onCancel={() => {}} />);
    expect(html).toContain(t().builder.sablon.dugme);
    expect(ciz().match(/data-sablon=/g)).toHaveLength(24);
    expect(ciz()).toContain('Dağın Baltası');
    await setLang('en');
    expect(ciz()).toContain('Axe of the Mountain');
    await setLang('tr');
  });
  it('sonuç yoksa üç kart ve "Sıfırdan yarat"', () => {
    const html = ciz('korzan');
    expect(html.match(/data-sablon=/g)).toHaveLength(3);
    expect(html).toContain(t().builder.sablon.sifirdan);
    expect(ciz('korsan')).not.toContain(t().builder.sablon.sifirdan);
  });
});
