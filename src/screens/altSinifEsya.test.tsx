/** Görev ALT-SINIF-ESYA: alt sınıfın kendi silahı ve yadigârı, sınıf silahı önerisi, ortak ad ve ikon, eski kayıt, hazır karakterler. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { classData, classes, items, weapons } from '../data';
import veri from '../../data/alt-sinif-esya.json';
import yadigarVeri from '../../data/alt-sinif-yadigar.json';
import { applyStoredContent, loadLocalFolder } from '../content/store';
import { combatantFromSheet } from '../battle';
import type { BattleEvent, BattleState } from '../battle/types';
import { acikAltSiniflar, esyaSahibi, esyaSayisi, govdeEvresi, silahEvresi, sinifSilahi, sinifSilahiMi, sinifSilahlari } from '../rules/altSinifEsya';
import { characterIssues, newCharacter, savableCharacter, switchClass, withSkills, type SavedCharacter } from '../rules/builder';
import { subclassesOf } from '../rules/classFeatures';
import { itemTier } from '../rules/itemCategory';
import { kusan, kusanmaSatirlari } from '../rules/kusanma';
import { attunementCount, deriveStats, maxAttuned, type CharacterSheet } from '../rules/stats';
import { setLang } from '../i18n';
import { cuppeGorunumu, satirGorunumu, savasSilahAdi, silahAdi, yadigarAdi, zirhIkonYolu } from '../ui/esyaGorunumu';
import { attackChoices } from '../ui/mapView';
import { describeEvent } from '../ui/log';
import { KusanmaPaneli } from '../ui/KusanmaPaneli';
import { yadigarKucuk, yadigarOf, type YadigarKaydi } from '../ui/yadigar';
import { afterStep, applyReco, buyuluOneriSec, clearReco, isAutoKit, reSuggestAfterClassSwitch, reSuggestAfterLevel, reSuggestAfterSubclass, withSuggestions } from './builderDefaults';
import { EquipmentStep } from './builder/Equipment';
import { HAZIRLAR, hazirKarakter } from './builder/hazir';
import { sheetModel } from './sheet/sheetModel';

const FILES = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };
const eskiAlt = [...classData.subclasses];
beforeAll(async () => {
  classData.subclasses = eskiAlt.filter((s) => s.ev);
  const store = mem();
  await loadLocalFolder(store, FILES);
  applyStoredContent(store);
});
afterAll(async () => { classData.subclasses = eskiAlt; await setLang('tr'); });

const KAYIT = yadigarVeri.siniflar as Record<string, Record<string, YadigarKaydi>>;
/** Yeni karakterin önerilen hâli (oluşturucunun yolu). */
function yeni(classId: string, subclassId: string | undefined, level: number, buyulu = true, ek: Partial<CharacterSheet> = {}): SavedCharacter {
  const c = switchClass({ ...newCharacter('x'), buyuluOneri: buyulu }, classId, {});
  const cins = subclassId && subclassesOf(classId).find((s) => s.id === subclassId)?.cinsiyet;
  return withSuggestions({ ...c, sheet: { ...c.sheet, level, ...(subclassId ? { subclassId } : {}), ...(cins ? { gender: cins } : {}), ...ek } });
}
const sorun = (c: SavedCharacter) => characterIssues(withSkills(c), { carryRule: 'srd' }).map((i) => `[${i.step}] ${i.text}`);
const gorunen = (s: CharacterSheet) => kusanmaSatirlari(s).ustunde.map((x) => ({ x, g: satirGorunumu(esyaSahibi(s), x) }));
const altDegis = (c: SavedCharacter, subclassId: string) => afterStep(c, reSuggestAfterSubclass(c, { ...c, sheet: { ...c.sheet, subclassId } }), true);
const seviye = (c: SavedCharacter, level: number) => afterStep(c, reSuggestAfterLevel(c, { ...c, sheet: { ...c.sheet, level } }), true);
const sinif = (c: SavedCharacter, id: string) => afterStep(c, reSuggestAfterClassSwitch(c, switchClass(c, id, {})), true);

describe('veri', () => {
  it('silah biçimli yadigârların ikonu yadigâr verisinde, tabanı silah listesinde', () => {
    for (const y of veri.yadigar as Array<{ sinif: string; altSinif: string; ikon: string; taban: string[] }>) {
      const k = KAYIT[y.sinif]![y.altSinif]!;
      expect([k.subclassRelic, ...(k.ek ?? []), ...(k.asa ? [k.asa] : [])].map((o) => o.ikon), y.altSinif).toContain(y.ikon);
      for (const t of y.taban) expect(t === 'shield' || weapons.some((w) => w.id === t), t).toBe(true);
    }
  });
  it('seviye → evre; 7. evre önerilmez; her sınıfın ailesi her evrede var', () => {
    expect([1, 2, 4, 5, 7, 8, 9, 10, 11, 13, 14, 20].map(silahEvresi)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6]);
    expect([1, 2, 3, 4, 5, 7, 8, 10, 11, 13, 14, 16, 17, 20].map(govdeEvresi)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]);
    for (const c of classes) for (const L of [2, 5, 8, 10, 11, 14]) expect(sinifSilahi(c.id, L)?.it.uyumSinif, `${c.id} ${L}`).toContain(c.id);
  });
});

describe('önerilen donanım', () => {
  const TUM = () => classes.flatMap((c) => Object.keys(KAYIT[c.id]!).map((a) => [c.id, a] as const));
  it.each([3, 5, 11, 20])('121 alt sınıf, %i. seviye: kendi eşyası seçili, eksik yok, sayı ve uyum sınırı aşılmaz', (L) => {
    expect(TUM()).toHaveLength(121);
    const degismeyen: string[] = [];
    for (const [cls, alt] of TUM()) {
      const ad = `${cls}/${alt} ${L}`, c = yeni(cls, alt, L), s = c.sheet;
      expect(s.subclassId, ad).toBe(alt);
      expect(acikAltSiniflar(s), ad).toEqual([{ classId: cls, subclassId: alt }]);
      expect(yadigarOf(cls, alt)?.subclassRelic.ad, ad).toBeTruthy();
      expect(sorun(c), ad).toEqual([]);
      expect(isAutoKit(c), ad).toBe(true);
      // Silah ya da kalkan biçimli yadigâr üstünde ve kendi adı/ikonuyla.
      const g = gorunen(s);
      for (const y of (veri.yadigar as Array<{ sinif: string; altSinif: string; ikon: string; taban: string[]; oner?: boolean }>).filter((q) => q.sinif === cls && q.altSinif === alt && q.oner !== false)) {
        const satir = g.find((r) => r.g.ikon === yadigarKucuk(y.ikon));
        expect(satir, `${ad}: ${y.ikon}`).toBeTruthy();
        if (!satir!.x.it) { expect(satir!.g.ad, ad).toBe(yadigarAdi(y.ikon)); expect(satir!.g.deger, ad).toMatch(y.taban[0] === 'shield' ? /^Shield · / : /^(Quarterstaff|Dagger) · 1d[46] /); }
      }
      // Sınıf silahı doğru evrede; nadirlik başına sayı ve uyum sınırı.
      const own = sinifSilahlari(s);
      if (own.length) expect(own, ad).toEqual([sinifSilahi(cls, L)!.it.name]); else degismeyen.push(`${cls}/${alt}`);
      const n = esyaSayisi(L), say: Record<string, number> = {};
      for (const i of s.itemNames) { const t = itemTier(items.find((x) => x.name === i)!); say[t] = (say[t] ?? 0) + 1; }
      for (const [t, k] of Object.entries(say)) expect(k, `${ad} ${t}`).toBeLessThanOrEqual(n[t as keyof typeof n] ?? 0);
      expect(attunementCount(s.itemNames), ad).toBeLessThanOrEqual(maxAttuned(s));
      // Kalkanla iki elli silah önerilmez.
      if (s.shield) for (const r of g) expect(weapons.find((w) => w.name === r.x.taban)?.twoHanded ?? false, `${ad} ${r.x.ad}`).toBe(false);
    }
    // Kalkanlı ya da okçu setli Fighter ve Paladin, paktı olmayan Warlock.
    expect([...new Set(degismeyen.map((x) => x.split('/')[0]))].sort()).toEqual(['fighter', 'paladin', 'warlock']);
    for (const c of ['fighter', 'paladin']) expect(degismeyen.filter((x) => x.startsWith(c)).length, c).toBe(Object.keys(KAYIT[c]!).length);
    for (const x of degismeyen.filter((y) => y.startsWith('warlock'))) expect(yeni('warlock', x.split('/')[1], L).sheet.invocations ?? [], x).not.toContain('pact-of-the-blade');
  });
  it('1. seviyede sıradan silah; büyülü eşya kapalıyken sınıf silahı yok, yadigâr silahı var', () => {
    expect(yeni('rogue', undefined, 1).sheet.itemNames).toEqual([]);
    const c = yeni('barbarian', 'varis-yolu', 5, false);
    expect(c.sheet.itemNames).toEqual([]);
    expect([c.sheet.shield, c.sheet.weapons!.map((w) => w.name)]).toEqual([true, ['Battleaxe', 'Handaxe']]);
  });
  it('Warhammer yalnız taşırsa: Titan Çekici önerilmez, taşınınca adı görünür', () => {
    const s = yeni('sorcerer', 'titan-kani', 5).sheet;
    expect(s.weapons!.map((w) => w.name)).not.toContain('Warhammer');
    const t = { ...s, weapons: [...s.weapons!, { name: 'Warhammer' }] };
    expect(gorunen(t).map((r) => r.g.ad)).toContain('Titan Çekici');
  });
  it('Pakt Kılıcı yalnız Pact of the Blade ile, pact silahı o olur; Invocation bırakılınca eski öneri döner', () => {
    const c = yeni('warlock', 'kargisci', 5);
    expect(c.sheet.invocations).toContain('pact-of-the-blade');
    expect(sinifSilahlari(c.sheet)).toEqual(['Steel Pact Blade']);
    expect(c.sheet.pactWeapon).toBe('Steel Pact Blade');
    const siz = afterStep(c, { ...c, sheet: { ...c.sheet, invocations: [] } }, true);
    expect(siz.sheet.itemNames).toEqual([]);
    expect(siz.sheet.weapons!.length).toBeGreaterThan(0);
  });
});

describe('değişim ve oyuncunun seçimi', () => {
  it('alt sınıf değişince yadigâr silahı ve kalkanı da değişir', () => {
    let c = yeni('warlock', 'paradoks', 5);
    expect(gorunen(c.sheet).map((r) => r.g.ad)).toContain('Paradoks Asası');
    c = altDegis(c, 'muhterem');
    expect(gorunen(c.sheet).map((r) => r.g.ad)).toContain('Kara Dal Asa');
    let b = yeni('barbarian', 'path-of-the-berserker', 5);
    expect(b.sheet.shield).toBeFalsy();
    b = altDegis(b, 'varis-yolu');
    expect(gorunen(b.sheet).map((r) => r.g.ad)).toContain('Ata Kalkanı');
    b = altDegis(b, 'path-of-the-berserker');
    expect(b.sheet.shield).toBeFalsy();
  });
  it('seviye ve sınıf değişince sınıf silahı yenilenir', () => {
    let c = yeni('rogue', 'suikastci', 3);
    for (const L of [5, 8, 10, 11, 14, 20, 4]) { c = seviye(c, L); expect(sinifSilahlari(c.sheet), String(L)).toEqual([sinifSilahi('rogue', L)!.it.name]); }
    c = seviye(c, 1);
    expect(c.sheet.itemNames).toEqual([]);
    c = sinif(seviye(c, 5), 'cleric');
    expect(c.sheet.itemNames).toEqual([sinifSilahi('cleric', 5)!.it.name]);
  });
  it('oyuncunun zırhı, silahı ve eşyası kalır; çıkardığı sınıf silahı geri gelmez', () => {
    let c = yeni('rogue', 'suikastci', 5);
    c = afterStep(c, { ...c, sheet: { ...c.sheet, armorName: 'Leather Armor', weapons: [...c.sheet.weapons!, { name: 'Shortsword' }] } }, true);
    c = afterStep(c, { ...c, sheet: kusan(c.sheet, 'Cloak of Protection') }, true);
    c = seviye(c, 11);
    expect([c.sheet.armorName, c.sheet.weapons!.map((w) => w.name)]).toEqual(['Leather Armor', expect.arrayContaining(['Shortsword', 'Dagger'])]);
    expect(c.sheet.itemNames).toEqual(expect.arrayContaining(['Cloak of Protection', sinifSilahi('rogue', 11)!.it.name]));
    expect(c.sheet.itemNames).toHaveLength(2);
    c = altDegis(c, 'taktisyen');
    expect(c.sheet.armorName).toBe('Leather Armor');
    const x = afterStep(c, { ...c, sheet: { ...c.sheet, itemNames: ['Cloak of Protection'] } }, true);
    expect(seviye(x, 14).sheet.itemNames).toEqual(['Cloak of Protection']);
  });
  it('"Büyülü eşyalarla" kutusu, "Önerilenleri seç" ve "Temizle"', () => {
    const c = yeni('cleric', 'mezar-alani', 5), kapali = buyuluOneriSec(c, false);
    expect(kapali.sheet.itemNames).toEqual([]);
    expect(kapali.sheet.weapons!.map((w) => w.name)).toEqual(expect.arrayContaining(['Warhammer', 'Quarterstaff']));
    expect(buyuluOneriSec(kapali, true).sheet.itemNames).toEqual(c.sheet.itemNames);
    const bos = clearReco(c, 'kit');
    expect([bos.sheet.itemNames, bos.sheet.weapons]).toEqual([[], []]);
    expect(applyReco(bos, 'kit').sheet.itemNames).toEqual(c.sheet.itemNames);
    expect(savableCharacter(c)).not.toHaveProperty('buyuluOneri');
  });
  it('kayıtlı karakterin donanımı değişmez, yalnız görünümü gelir', () => {
    const c = newCharacter('eski');
    const s: CharacterSheet = { ...c.sheet, classId: 'warlock', subclassId: 'paradoks', level: 5, armorName: 'Leather Armor', shield: false, weapons: [{ name: 'Quarterstaff' }, { name: 'Dagger' }], itemNames: [] };
    const once = JSON.stringify(s);
    expect(gorunen(s).map((r) => [r.g.ad, r.g.deger])).toEqual([['Leather Armor', expect.any(String)], ['Paradoks Asası', expect.stringMatching(/^Quarterstaff · 1d6 ezici/)], ['Dagger', expect.stringMatching(/^1d4 /)]]);
    expect(JSON.stringify(s)).toBe(once);
    expect(JSON.stringify(afterStep({ ...c, sheet: s }, { ...c, sheet: { ...s, name: 'X' } }, false).sheet)).toBe(JSON.stringify({ ...s, name: 'X' }));
    expect(deriveStats(s).ac).toBe(deriveStats({ ...s, subclassId: undefined }).ac);
  });
});

describe('ortak ad ve ikon', () => {
  const paradoks = (): CharacterSheet => ({ ...newCharacter('p').sheet, name: 'Zaman', classId: 'warlock', subclassId: 'paradoks', level: 5, armorName: 'Leather Armor', weapons: [{ name: 'Quarterstaff' }, { name: 'Dagger' }], itemNames: [] });
  it('+N silah ve zırh yadigârın adını alır, kendi adı olan eşya değişmez', () => {
    const arti = kusan(paradoks(), 'Weapon, +1', { taban: 'Quarterstaff' }), g = gorunen(arti).map((r) => r.g.ad);
    expect(g).toContain('Paradoks Asası +1');
    const asa = kusan(paradoks(), 'Staff of Striking'), r = gorunen(asa).find((x) => x.x.ad === 'Staff of Striking')!;
    expect([r.g.ad, r.g.ikon]).toEqual(['Staff of Striking', 'staff-of-striking']);
    const s = esyaSahibi(paradoks());
    expect(zirhIkonYolu(s)).toBe('esya/govde/kucuk/govde-warlock-l3.webp');
    expect(zirhIkonYolu(s, 'armor-1')).toBe('esya/govde/kucuk/govde-warlock-l3.webp');
    expect(zirhIkonYolu(s, 'elven-chain')).toBe('elven-chain');
    expect([14, 17].map((seviye) => zirhIkonYolu({ ...s, altSinif: 'kraken', seviye }))).toEqual(['esya/govde/kucuk/govde-warlock-kraken-l6.webp', 'esya/govde/kucuk/govde-warlock-kraken-l7.webp']);
    expect(zirhIkonYolu({ ...s, seviye: 14 })).toBe('esya/govde/kucuk/govde-warlock-l6.webp');
    expect(cuppeGorunumu(s).ad).toBe('Zırhsız');
    expect(silahAdi(s, 'Quarterstaff +2 (fırlatma)')).toBe('Paradoks Asası +2 (fırlatma)');
    expect(silahAdi(s, 'Quarterstaffs')).toBe('Quarterstaffs');
  });
  it('Wizard: asa, sınıf ailesinin asasında yalnız ikon; Keskin Ezgi Kılıcı taşınan ilk tek elli kılıçta', () => {
    const s = yeni('wizard', 'evoker', 5).sheet, r = gorunen(s).find((x) => x.x.tur === 'silah')!;
    expect([r.g.ad, r.g.ikon]).toEqual([sinifSilahi('wizard', 5)!.it.name, 'esya/yadigar/kucuk/asa-wizard-evoker.webp']);
    const k = { ...yeni('wizard', 'kilic-sarkisi-ogretisi', 5, false).sheet, weapons: [{ name: 'Quarterstaff' }, { name: 'Rapier' }, { name: 'Shortsword' }] };
    expect(gorunen(k).filter((x) => x.x.tur === 'silah').map((x) => x.g.ad)).toEqual(['Keskin Ezgi Asası', 'Keskin Ezgi Kılıcı', 'Shortsword']);
  });
  it('savaş: menü ve günlük yadigârın adıyla, motorun etiketi ve silah kimliği aynı', async () => {
    const a = combatantFromSheet(paradoks(), { id: 'A', ownerId: 'p1' });
    const o = a.weaponOptions.find((x) => x.weaponId === 'quarterstaff')!;
    expect(o.label).toBe('Quarterstaff');
    const b = { ...combatantFromSheet({ ...paradoks(), name: 'Hedef' }, { id: 'B', ownerId: 'p2' }), side: 'enemies' as const };
    const state = { combatants: { A: { ...a, pos: { col: 0, row: 0 } }, B: { ...b, pos: { col: 1, row: 0 } } }, order: ['A', 'B'], turnIndex: 0, round: 1, status: 'active' } as unknown as BattleState;
    const ch = attackChoices(state, 'A', 'B').find((x) => x.label === 'Paradoks Asası')!;
    expect(ch.ikon).toBe('esya/yadigar/kucuk/yadigar-warlock-paradoks-2.webp');
    const olay = { type: 'extra_damage', actorId: 'A', targetId: 'B', label: 'Quarterstaff', rolls: [3], raw: 3, applied: 3, damageType: 'Bludgeoning' } as unknown as BattleEvent;
    expect(describeEvent(olay, state)).toContain('Paradoks Asası');
    await setLang('en');
    expect(savasSilahAdi(a, 'Quarterstaff +1 (thrown)')).toBe('Paradox Staff +1 (thrown)');
    expect(describeEvent(olay, state)).toContain('Paradox Staff');
    await setLang('tr');
  });
  it('oluşturucu, kart ve karakter sayfası aynı adı yazar', () => {
    const s = paradoks();
    const donanim = renderToStaticMarkup(<EquipmentStep sheet={s} set={() => undefined} carryRule="srd" />), kart = renderToStaticMarkup(<KusanmaPaneli sheet={s} onIslem={() => undefined} />);
    for (const h of [donanim, kart]) for (const x of ['Alt sınıf eşyan', 'Pirinç Cep Saati', 'Paradoks Asası', 'yadigar-warlock-paradoks-2.webp', 'Quarterstaff · 1d6 ezici', 'govde-warlock-l3.webp', 'Leather Armor']) expect(h, x).toContain(x);
    expect(donanim.indexOf('Alt sınıf eşyan')).toBeLessThan(donanim.indexOf('eq-chosen'));
    const m = sheetModel({ ...newCharacter('p'), sheet: s }, 'tr');
    expect(m.gear.weapons).toContain('Paradoks Asası (Quarterstaff)');
    expect(m.attacks.find((x) => x.menzil.startsWith('Quarterstaff · '))?.name).toBe('Paradoks Asası');
    expect(m.gear.relics).toEqual(['Pirinç Cep Saati', 'Paradoks Asası', 'Paradoks Değneği']);
  });
});

describe('hazır karakterler', () => {
  it('30 karakterin yadigârı kendiliğinden gelir; sınıf silahı doğru evrede', () => {
    for (const p of HAZIRLAR) for (const L of [3, 5, 8, 11, 14, 20]) {
      const s = hazirKarakter(p, { seviye: L }).sheet, ad = `${p.id} ${L}`;
      expect(acikAltSiniflar(s), ad).toEqual([{ classId: p.sinif, subclassId: p.altSinif }]);
      const own = s.itemNames.filter((n) => sinifSilahiMi(s, n));
      expect(own, ad).toEqual(p.sinifSilahi !== undefined ? [sinifSilahi(p.sinif, L)!.it.name] : []);
    }
    expect(gorunen(hazirKarakter(HAZIRLAR.find((p) => p.id === 'zaman-gezgini')!, { seviye: 5 }).sheet).map((r) => r.g.ad).join()).toContain('Paradoks Asası');
  });
});
