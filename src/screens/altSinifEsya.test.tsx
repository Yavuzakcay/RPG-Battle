/** Görev ALT-SINIF-ESYA: alt sınıfın kendi silahı ve yadigârı, sınıf silahı önerisi, ortak ad ve ikon, eski kayıt, hazır karakterler. */
import { existsSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { classData, classes, items, weapons } from '../data';
import veri from '../../data/alt-sinif-esya.json';
import yadigarVeri from '../../data/alt-sinif-yadigar.json';
import { applyStoredContent, loadLocalFolder } from '../content/store';
import { combatantFromSheet } from '../battle';
import { setDefaultRuleVersion } from '../battle/create';
import { effectiveAc } from '../battle/divine';
import { CURRENT_RULES } from '../battle/ruleVersion';
import type { BattleEvent, BattleState } from '../battle/types';
import { kalkanSirasi, kalkanlari, kolKalkani, sinifKalkani, sinifKalkaniMi, acikAltSiniflar, esyaSahibi, esyaSayisi, govdeEvresi, silahEvresi, sinifSilahi, sinifSilahiMi, sinifSilahlari, yadigarBicimi, yanSilah } from '../rules/altSinifEsya';
import { characterIssues, newCharacter, savableCharacter, suggestedScores, switchClass, withSkills, type SavedCharacter } from '../rules/builder';
import { subclassesOf } from '../rules/classFeatures';
import { itemTier } from '../rules/itemCategory';
import { kusan, kusanmaSatirlari, kusanmaYetkin } from '../rules/kusanma';
import { sheetWeaponProficient } from '../rules/mastery';
import { ustalikSilahi } from '../rules/turAdi';
import { takmaEngeli } from '../rules/takmaKosulu';
import { attunementCount, deriveStats, maxAttuned, type CharacterSheet } from '../rules/stats';
import { setLang } from '../i18n';
import { cuppeGorunumu, kalkanIkonYolu, satirGorunumu, savasSilahAdi, silahAdi, silahIkonYolu, yadigarAdi, zirhIkonYolu } from '../ui/esyaGorunumu';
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
  const c = switchClass({ ...newCharacter('x'), buyuluOneri: buyulu }, classId, { baseScores: suggestedScores(classId) });
  const cins = subclassId && subclassesOf(classId).find((s) => s.id === subclassId)?.cinsiyet;
  return withSuggestions({ ...c, sheet: { ...c.sheet, level, ...(subclassId ? { subclassId } : {}), ...(cins ? { gender: cins } : {}), ...ek } });
}
const sorun = (c: SavedCharacter) => characterIssues(withSkills(c), { carryRule: 'srd' }).map((i) => `[${i.step}] ${i.text}`);
const evresi7 = (ad: string) => items.find((i) => i.name === ad)?.evre === 7;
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
    for (const c of classes) for (const L of [3, 5, 8, 10, 11, 14]) expect(sinifSilahi({ classId: c.id, level: L, ...(['fighter', 'paladin'].includes(c.id) ? { subclassId: c.id === 'fighter' ? 'samuray' : 'intikam-yemini' } : {}) })?.it.uyumSinif, `${c.id} ${L}`).toContain(c.id);
  });
});

describe('önerilen donanım', () => {
  const TUM = () => classes.flatMap((c) => Object.keys(KAYIT[c.id]!).map((a) => [c.id, a] as const));
  it.each([1, 3, 5, 11, 17, 20])('121 alt sınıf, %i. seviye: kendi eşyası seçili, eksik yok, kapı ve yetkinlik tamam, sayı ve uyum sınırı aşılmaz', (L) => {
    expect(TUM()).toHaveLength(121);
    const degismeyen: string[] = [];
    for (const [cls, alt] of TUM()) {
      const ad = `${cls}/${alt} ${L}`, c = yeni(cls, alt, L), s = c.sheet;
      expect(s.subclassId, ad).toBe(alt);
      const acik = acikAltSiniflar(s).length > 0;
      expect(acik, ad).toBe(L >= 3);
      expect(yadigarOf(cls, alt)?.subclassRelic.ad, ad).toBeTruthy();
      expect(sorun(c), ad).toEqual([]);
      expect(isAutoKit(c), ad).toBe(true);
      // Silah ya da kalkan biçimli yadigâr üstünde ve kendi adı/ikonuyla.
      const g = gorunen(s);
      for (const y of (veri.yadigar as Array<{ sinif: string; altSinif: string; ikon: string; taban: string[]; oner?: boolean; buyur?: boolean; aile?: string }>).filter((q) => acik && q.sinif === cls && q.altSinif === alt && q.oner !== false && !q.aile)) {
        const satir = y.buyur && L < 17 ? g.find((r) => (r.g.ikon ?? '').startsWith('arcane-staff-l')) : g.find((r) => r.g.ikon === yadigarKucuk(y.ikon));
        expect(satir, `${ad}: ${y.ikon}`).toBeTruthy();
        if (!satir!.x.it) { expect(satir!.g.ad, ad).toBe(yadigarAdi(y.ikon)); expect(satir!.g.deger, ad).toMatch(y.taban[0] === 'shield' ? /^Shield · / : /^(Quarterstaff|Dagger|Rapier) · 1d[468] /); }
      }
      // Sınıf silahı doğru evrede; nadirlik başına sayı ve uyum sınırı.
      const own = sinifSilahlari(s);
      if (own.length) { expect(own, ad).toEqual([...(yanSilah(s) ? [yanSilah(s)!.it.name] : []), sinifSilahi(s)!.it.name]); expect(evresi7(own[0]!), ad).toBe(false); } else if (sinifSilahi(s)) degismeyen.push(`${cls}/${alt}`);
      const kalkanli = !!s.shield || kalkanlari(s).some(sinifKalkaniMi), kalkan = kalkanli ? sinifKalkani(s) : kolKalkani(s);
      expect(kalkanlari(s), ad).toEqual(kalkan ? [kalkan.name] : []);
      if (!kalkanli) expect(kalkan?.evre, ad).toBe(L >= 17 ? 6 : L >= 11 ? 4 : undefined);
      for (const i of s.itemNames) expect(takmaEngeli(s, items.find((x) => x.name === i)!), `${ad} ${i}`).toBeNull();
      const silahlar = g.filter((r) => r.x.tur === 'silah').map((r) => ({ r, w: weapons.find((w) => w.name === r.x.taban)! }));
      for (const { r, w } of silahlar) expect(sheetWeaponProficient(s, w) || (r.x.it?.aile === 'pact-blade' && s.pactWeapon === r.x.ad), `${ad} ${r.x.ad}`).toBe(true);
      if (cls === 'rogue') expect(silahlar.some(({ w }) => w.finesse || w.ranged), `${ad} Sneak Attack`).toBe(true);
      const n = esyaSayisi(L), say: Record<string, number> = {};
      for (const i of s.itemNames) { const t = itemTier(items.find((x) => x.name === i)!); say[t] = (say[t] ?? 0) + 1; }
      for (const [t, k] of Object.entries(say)) expect(k, `${ad} ${t}`).toBeLessThanOrEqual(n[t as keyof typeof n] ?? 0);
      expect(attunementCount(s.itemNames, s), ad).toBeLessThanOrEqual(maxAttuned(s));
      // Kalkanla iki elli silah önerilmez.
      if (s.shield) for (const r of g) expect(weapons.find((w) => w.name === r.x.taban)?.twoHanded ?? false, `${ad} ${r.x.ad}`).toBe(false);
    }
    expect(degismeyen).toEqual([]);
  });
  it('alt sınıfın kendi silahı (kullanıcının listesi)', () => {
    const ailesi = (c: string, a: string, L = 11) => { const s = yeni(c, a, L).sheet; return [items.find((i) => i.name === sinifSilahlari(s)[0])?.aile ?? sinifSilahlari(s)[0] ?? null, !!s.shield]; };
    for (const a of ['asi-yemin-bozan', 'intikam-yemini', 'kefaret-yemini']) expect(ailesi('paladin', a), a).toEqual(['oath-greatsword', false]);
    for (const a of ['oath-of-devotion', 'biat-yemini', 'muhafiz-yemini', 'antik-yemin', 'zafer-yemini']) expect(ailesi('paladin', a), a).toEqual(['knight-sword', true]);
    expect(ailesi('paladin', 'fetih-yemini')).toEqual(['war-yataghan', true]);
    expect(ailesi('paladin', 'imza_hizir')[0]).toBeNull();
    for (const a of ['champion', 'capkin-kavalye', 'imza_imparator', 'cift-dikis']) expect(ailesi('fighter', a), a).toEqual(['knight-sword', true]);
    for (const a of ['pehlivan', 'hokkabaz']) expect(ailesi('fighter', a), a).toEqual(['knight-sword', false]);
    expect([ailesi('fighter', 'samuray'), ailesi('fighter', 'sahin-gozlu')]).toEqual([['war-yataghan', false], ['war-bow', false]]);
    for (const a of ['sancaktar', 'hissi-kablel']) expect(ailesi('fighter', a), a).toEqual(['war-halberd', false]);
    expect(ailesi('fighter', 'ninja')).toEqual(['throwing-star', false]);
    expect(yeni('fighter', 'ninja', 5).sheet.weapons!.map((w) => w.name)).toEqual(['Shortsword', 'Scimitar']);
    expect(yeni('fighter', 'hokkabaz', 5).sheet.weapons!.map((w) => w.name)).toContain('Dagger');
    for (const [a, f] of [['silahsor', 'duelist-rapier'], ['dedektif', 'duelist-rapier'], ['suikastci', 'wrist-blade'], ['psisik-hancerler-kirpi', 'crystal-dagger'], ['thief', 'duelist-rapier'], ['kamufle', 'wrist-blade'], ['imza_infazci', 'headsman-axe'], ['kasif', 'shadow-whip']]) expect(ailesi('rogue', a!)[0], a).toBe(f);
    expect(yeni('rogue', 'taktisyen', 5).sheet.weapons!.map((w) => w.name)).toEqual(expect.arrayContaining(['Quarterstaff', 'Shortsword']));
    const sirali = (c: string, a: string) => [3, 5, 11, 17].map((L) => sinifSilahlari(yeni(c, a, L).sheet)[0] ?? yeni(c, a, L).sheet.weapons![0]!.name);
    expect(yeni('rogue', 'kamufle', 5).sheet.weapons!.map((w) => w.name)).toEqual(['Shortbow']);
    for (const a of Object.keys(KAYIT.barbarian!)) expect(ailesi('barbarian', a), a).toEqual([a === 'heybet-yolu' ? 'siege-hammer' : 'war-axe', a === 'varis-yolu']);
    for (const [a, f] of [['hunter', 'war-bow'], ['izci', 'war-bow'], ['seyyah', 'war-yataghan'], ['ibliskiran', 'duelist-rapier'], ['ejder-muhafizi', 'duelist-rapier'], ['imza_dalgic', 'harpoon-gun'], ['kovanci', 'boomerang'], ['avare', 'boomerang']]) expect(ailesi('ranger', a!), a).toEqual([f, false]);
    for (const a of Object.keys(KAYIT.monk!)) if (a !== 'keskinlik-disiplini') expect(ailesi('monk', a)[0], a).toBe(['ayyaslik-disiplini', 'isik-disiplini', 'imza_bilge'].includes(a) ? 'wayfarer-staff' : 'chakram');
    expect(sirali('bard', 'akrobat-koleji')).toEqual(['Dagger', 'Nightscout Dagger', 'Frostbite Dagger', 'Bükrek Fang']);
    expect([3, 5, 8, 10, 11, 14, 17].map((L) => sinifSilahi(yeni('monk', 'keskinlik-disiplini', L).sheet)!.it.id)).toEqual([1, 2, 3, 4, 5, 6, 6].map((n) => `katana-l${n}`));
    expect(ailesi('monk', 'keskinlik-disiplini')).toEqual(['katana', false]);
    expect([ailesi('cleric', 'demirci-alani'), ailesi('cleric', 'savas-alani'), ailesi('bard', 'harp-koleji')]).toEqual([['siege-hammer', true], ['censer-mace', true], ['knight-sword', true]]);
    for (const a of Object.keys(KAYIT.warlock!)) { const s = yeni('warlock', a, 5).sheet, haric = ['imza_astrolog', 'paradoks', 'muhterem'].includes(a); expect([s.invocations!.includes('pact-of-the-blade'), sinifSilahlari(s).length], a).toEqual(haric ? [false, 0] : [true, 1]); }
    for (const c of ['fighter', 'paladin']) for (const L of [1, 2]) { const s = yeni(c, undefined, L).sheet; expect([s.shield, s.weapons![0]!.name, s.itemNames], `${c} ${L}`).toEqual([true, 'Longsword', []]); }
  });
  it('kılıç + kalkan birlikte büyür: 5–10 kılıç 2–4 + kalkan 1, 11–16 kılıç 5 + kalkan 4, 17–20 ikisi de 6; oyuncu değiştirse de seviyeyle yenilenir', () => {
    const evre = (s: CharacterSheet) => [...sinifSilahlari(s), ...kalkanlari(s)].map((n) => items.find((i) => i.name === n)!.evre);
    const plan = [[3, [1]], [5, [2, 1]], [8, [3, 1]], [10, [4, 1]], [11, [5, 4]], [14, [5, 4]], [16, [5, 4]], [17, [6, 6]], [20, [6, 6]]] as const;
    for (const [cls, alt] of [['paladin', 'biat-yemini'], ['fighter', 'capkin-kavalye'], ['bard', 'harp-koleji']] as const) for (const [L, e] of plan) expect(evre(yeni(cls, alt, L).sheet), `${alt} ${L}`).toEqual(e);
    // Yadigâr kalkanlı ve kalkansız kılıç: kalkan ailesi yok, kılıç kendi sırasında.
    for (const [cls, alt, kol] of [['fighter', 'champion', []], ['fighter', 'pehlivan', [4]], ['cleric', 'savas-alani', []]] as const) expect(evre(yeni(cls, alt, 14).sheet), alt).toEqual([6, ...kol]);
    let c = yeni('paladin', 'biat-yemini', 5);
    c = afterStep(c, { ...c, sheet: { ...c.sheet, weapons: [...c.sheet.weapons!, { name: 'Dagger' }] } }, true);
    for (const [L, e] of plan.slice(1)) { c = seviye(c, L); expect(evre(c.sheet), `elle ${L}`).toEqual(e); }
    c = buyuluOneriSec(c, false);
    expect([evre(c.sheet), c.sheet.shield]).toEqual([[], true]);
  });
  it('sıradan kalkan ailenin ilk çizimiyle; yadigâr ve büyülü kalkan kendi çizimiyle; asa evre evre büyür', () => {
    const s = esyaSahibi(yeni('paladin', 'biat-yemini', 11).sheet);
    expect([kalkanIkonYolu(s), kalkanIkonYolu(s, 'shield-2'), kalkanIkonYolu(s, 'knight-shield-l4')]).toEqual([veri.kalkanCizimi ? 'knight-shield-l1' : undefined, 'shield-2', 'knight-shield-l4']);
    // Çizimler kesilince anahtar açılır.
    for (const k of ['', 'kucuk/']) expect(existsSync(`public/esya/${k}knight-shield-l1.webp`), k).toBe(veri.kalkanCizimi);
    expect(kalkanIkonYolu(esyaSahibi(yeni('fighter', 'champion', 11).sheet), 'shield-1')).toMatch(/yadigar-fighter-champion/);
    const asa = (c: string, a: string, L: number, esya?: string) => silahIkonYolu(esyaSahibi(yeni(c, a, L).sheet), 'quarterstaff', esya);
    expect([3, 5, 11, 14, 17].map((L) => asa('warlock', 'paradoks', L))).toEqual(['arcane-staff-l2', 'arcane-staff-l3', 'arcane-staff-l5', 'arcane-staff-l6', 'esya/yadigar/kucuk/yadigar-warlock-paradoks-2.webp']);
    expect([asa('wizard', 'evoker', 5, 'arcane-staff-l2'), asa('wizard', 'evoker', 5, 'arcane-staff-l7'), asa('wizard', 'evoker', 17, 'arcane-staff-l6')]).toEqual(['arcane-staff-l2', 'esya/yadigar/kucuk/asa-wizard-evoker.webp', 'esya/yadigar/kucuk/asa-wizard-evoker.webp']);
    for (const [c, a] of [['paladin', 'imza_hizir'], ['ranger', 'coban'], ['ranger', 'imza_ciftci'], ['bard', 'hatip-koleji'], ['rogue', 'taktisyen']] as const) expect(asa(c, a, 3), a).toMatch(/^esya\/yadigar\/kucuk\//);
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
    for (const L of [5, 8, 10, 11, 14, 20, 4]) { c = seviye(c, L); expect(sinifSilahlari(c.sheet), String(L)).toEqual([sinifSilahi(c.sheet)!.it.name]); }
    c = seviye(c, 1);
    expect(c.sheet.itemNames).toEqual([]);
    c = sinif(seviye(c, 5), 'cleric');
    expect(c.sheet.itemNames).toEqual([sinifSilahi(c.sheet)!.it.name]);
  });
  it('oyuncunun zırhı, silahı ve eşyası kalır; çıkardığı sınıf silahı geri gelmez', () => {
    let c = yeni('rogue', 'suikastci', 5);
    c = afterStep(c, { ...c, sheet: { ...c.sheet, armorName: 'Leather Armor', weapons: [...c.sheet.weapons!, { name: 'Shortsword' }] } }, true);
    c = afterStep(c, { ...c, sheet: kusan(c.sheet, 'Cloak of Protection') }, true);
    c = seviye(c, 11);
    expect([c.sheet.armorName, c.sheet.weapons!.map((w) => w.name)]).toEqual(['Leather Armor', expect.arrayContaining(['Shortsword', 'Shortbow'])]);
    expect(c.sheet.itemNames).toEqual(expect.arrayContaining(['Cloak of Protection', sinifSilahi(c.sheet)!.it.name]));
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
  it('Wizard: asa, sınıf ailesinin asasında yalnız ikon; sıradan kılıç kendi adıyla', () => {
    const s = yeni('wizard', 'evoker', 5).sheet, r = gorunen(s).find((x) => x.x.tur === 'silah')!;
    expect([r.g.ad, r.g.ikon]).toEqual([sinifSilahi(s)!.it.name, 'arcane-staff-l2']);
    const k = { ...yeni('wizard', 'kilic-sarkisi-ogretisi', 5, false).sheet, weapons: [{ name: 'Quarterstaff' }, { name: 'Rapier' }, { name: 'Shortsword' }] };
    expect(gorunen(k).filter((x) => x.x.tur === 'silah').map((x) => x.g.ad)).toEqual(['Keskin Ezgi Asası', 'Rapier', 'Shortsword']);
  });
  it('Keskin Ezgi: Uçan Kılıç asanın yanında; kılıç önce büyür, asa 11\'de 4., 17\'de 6. evre; sıradan Rapier gelmez', () => {
    const say = (L: number, acik = true) => { const s = yeni('wizard', 'kilic-sarkisi-ogretisi', L, acik).sheet; return [...s.weapons!.map((w) => w.name), ...s.itemNames.map((n) => items.find((i) => i.name === n)!.id)]; };
    expect(say(3)).toEqual(['Quarterstaff', 'flying-sword-l1']);
    expect([5, 8, 10].map((L) => say(L))).toEqual([2, 3, 4].map((n) => ['Quarterstaff', `flying-sword-l${n}`]));
    expect(say(11)).toEqual(['arcane-staff-l4', 'flying-sword-l5', 'folding-buckler-l4']);
    expect(say(14)).toEqual(['arcane-staff-l4', 'flying-sword-l6', 'folding-buckler-l4']);
    expect(say(17)).toEqual(['arcane-staff-l6', 'flying-sword-l6', 'folding-buckler-l6']);
    expect(say(11, false)).toEqual(['Quarterstaff']);
    const ad = (s: CharacterSheet) => gorunen(s).filter((r) => r.x.tur === 'silah').map((r) => [r.g.ad, r.g.ikon]);
    const s5 = yeni('wizard', 'kilic-sarkisi-ogretisi', 5).sheet, s17 = yeni('wizard', 'kilic-sarkisi-ogretisi', 17).sheet;
    expect(ad(s5)).toEqual(expect.arrayContaining([['Keskin Ezgi Asası', 'arcane-staff-l3'], ['Steel Flying Sword', 'flying-sword-l2']]));
    expect(ad(s17)).toEqual(expect.arrayContaining([['Keskin Ezgi Kılıcı', 'flying-sword-l7']]));
    expect(silahAdi(esyaSahibi(s5), 'Keen Melody Sword (fırlatma, döner)')).toBe('Keskin Ezgi Kılıcı (fırlatma, döner)');
    expect(yadigarBicimi('esya/yadigar/yadigar-wizard-kilic-sarkisi-ogretisi-2.webp')).toBeNull();
    // "Alt sınıf eşyan" kutusunda ailenin 7. evresinin çizimi, eski yadigâr çizimi değil.
    const kutu = renderToStaticMarkup(<KusanmaPaneli sheet={s5} onIslem={() => undefined} />);
    expect([kutu.includes('esya/kucuk/flying-sword-l7.webp'), kutu.includes('kilic-sarkisi-ogretisi-2.webp')]).toEqual([true, false]);
    // Oyuncu donanıma dokunmuş olsa da ikisi seviyeyle büyür; kutu kapanınca asa düz kalır, kılıç gider.
    let c = yeni('wizard', 'kilic-sarkisi-ogretisi', 11);
    c = afterStep(c, { ...c, sheet: { ...c.sheet, weapons: [...c.sheet.weapons!, { name: 'Light crossbow' }] } }, true);
    c = seviye(c, 17);
    expect(sinifSilahlari(c.sheet).map((n) => items.find((i) => i.name === n)!.id).sort()).toEqual(['arcane-staff-l6', 'flying-sword-l6']);
    const k = buyuluOneriSec(c, false).sheet;
    expect([sinifSilahlari(k), k.weapons!.map((w) => w.name).sort()]).toEqual([[], ['Light crossbow', 'Quarterstaff']]);
    // Yalnız Keskin Ezgi takar; Rapier ailesi seçilebilir kalır.
    const u = items.find((i) => i.id === 'flying-sword-l3')!;
    expect([takmaEngeli(s5, u), !!takmaEngeli(yeni('wizard', 'evoker', 5).sheet, u)]).toEqual([null, true]);
  });
  it('savaş: menü ve günlük yadigârın adıyla, motorun etiketi ve silah kimliği aynı', async () => {
    const a = combatantFromSheet(paradoks(), { id: 'A', ownerId: 'p1' });
    const o = a.weaponOptions.find((x) => x.weaponId === 'quarterstaff')!;
    expect(o.label).toBe('Quarterstaff');
    const b = { ...combatantFromSheet({ ...paradoks(), name: 'Hedef' }, { id: 'B', ownerId: 'p2' }), side: 'enemies' as const };
    const state = { combatants: { A: { ...a, pos: { col: 0, row: 0 } }, B: { ...b, pos: { col: 1, row: 0 } } }, order: ['A', 'B'], turnIndex: 0, round: 1, status: 'active' } as unknown as BattleState;
    const ch = attackChoices(state, 'A', 'B').find((x) => x.label === 'Paradoks Asası')!;
    expect(ch.ikon).toBe('arcane-staff-l3');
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

describe('Katlanır Kalkan ve yeni silahlar', () => {
  const kol = (n: number) => items.find((i) => i.id === `folding-buckler-l${n}`)!.name;
  const boyali = (s: CharacterSheet, n: number) => kusan({ ...s, itemNames: s.itemNames.filter((x) => !kalkanlari(s).includes(x)) }, kol(n));
  const tam = (...a: Parameters<typeof yeni>) => withSkills(yeni(...a)).sheet;
  const savas = (s: CharacterSheet) => combatantFromSheet(s, { id: 'A', ownerId: 'p1' });
  it('kalkan sayılmaz: Monk, zırhsız Barbarian ve Mage Armor\'lu Wizard AC\'sinin üstüne yalnız kendi eki gelir, Martial Arts ve hız sürer', () => {
    for (const [cls, alt] of [['monk', 'karanlik-disiplini'], ['barbarian', 'path-of-the-berserker']] as const) {
      const s = { ...tam(cls, alt, 11, false), armorName: 'Zırhsız', shield: false }, d = deriveStats(s);
      for (const [n, ek] of [[1, 0], [4, 0], [5, 1], [6, 1], [7, 2]] as const) {
        const x = deriveStats(boyali(s, n));
        expect([x.ac - d.ac, x.speed], `${cls} ${n}`).toEqual([ek, d.speed]);
        expect(savas(boyali(s, n)).ac, `${cls} ${n}`).toBe(d.ac + ek);
      }
      // Yetkin olmadığı düz kalkan ise Unarmored Defense'i (Monk) ya da büyüyü bozar: Katlanır Kalkan bozmaz.
      if (cls === 'monk') { const z = (y: CharacterSheet) => savas(y).weaponOptions.map((o) => [o.label, o.damage]); expect(z(boyali(s, 4))).toEqual(z(s)); expect(z(boyali(s, 4))).not.toEqual(z({ ...s, shield: true })); }
    }
    const w = tam('wizard', 'evoker', 11, false);
    const buyulu = (x: CharacterSheet) => { const c = savas(x), taban = 13 + c.modifiers.dex; return effectiveAc({ combatants: { A: c }, order: ['A'], kuralSurumu: 216 } as never, { ...c, effects: [...(c.effects ?? []), { id: 'mage-armor', name: 'Mage Armor', sourceId: 'A', acMin: taban, acBase: taban }] }) - taban; };
    expect([1, 4, 5, 6, 7].map((n) => buyulu(boyali(w, n)))).toEqual([0, 0, 1, 1, 2]);
    expect(deriveStats(boyali(w, 6)).ac).toBe(deriveStats(w).ac + 1);
  });
  it('iki elli silah, yan el ve Versatile ile takılır; kalkanla birlikte takılmaz, yenisi eskisini çantaya yollar', () => {
    const s = { ...tam('fighter', 'hissi-kablel', 11, false) }, iki = boyali(s, 6);
    expect(iki.weapons).toEqual(s.weapons);
    expect(savas(iki).weaponOptions.map((o) => o.label)).toEqual(savas(s).weaponOptions.map((o) => o.label));
    const v = { ...s, weapons: [{ name: 'Longsword' }] };
    expect(savas(boyali(v, 6)).weaponOptions.find((o) => o.label === 'Longsword')!.damage).toBe(savas(v).weaponOptions.find((o) => o.label === 'Longsword')!.damage);
    const yan = { ...s, weapons: [{ name: 'Shortsword' }, { name: 'Dagger' }], offHand: 'Dagger' };
    expect(boyali(yan, 6).offHand).toBe('Dagger');
    const kalkanli = kusan(iki, items.find((i) => i.id === 'knight-shield-l5')!.name);
    expect([kalkanli.itemNames.includes(kol(6)), kalkanli.canta]).toEqual([false, expect.arrayContaining([kol(6)])]);
    const duz = kusan(iki, 'Shield');
    expect([duz.shield, duz.itemNames.includes(kol(6))]).toEqual([true, false]);
    const geri = kusan(duz, kol(6));
    expect([!!geri.shield, geri.itemNames.includes(kol(6))]).toEqual([false, true]);
    const g = gorunen(iki).find((r) => r.x.tur === 'kol')!, c = kusanmaSatirlari(duz).canta.find((x) => x.tur === 'kol')!;
    expect([g.g.ikon, satirGorunumu(undefined, c).ikon]).toEqual(['folding-buckler-l6', 'folding-buckler-l6-kapali']);
    // İkisi birden yazılmış sayfada kalkan sayılır, kol kalkanı işlemez.
    const bozuk = { ...iki, shield: true };
    expect(deriveStats(bozuk).ac).toBe(deriveStats({ ...s, shield: true }).ac);
  });
  it('herkes takar: 12 sınıfta kapı ve eğitim uyarısı yok', () => {
    for (const c of classes) { const s = tam(c.id, undefined, 1, false), it = items.find((i) => i.name === kol(5))!; expect([takmaEngeli(s, it), kusanmaYetkin(s, it)], c.id).toEqual([null, true]); }
  });
  it('cellat baltası: DEX ile 1d8 kesici, Sneak Attack\'e uygun; Rapier adı hiçbir yerde yazmaz', () => {
    const c = withSkills(yeni('rogue', 'imza_infazci', 11)), s = c.sheet, o = savas(s).weaponOptions.find((x) => x.weaponId?.includes('headsman-axe'))!;
    const dex = Math.floor((deriveStats(s).scores.dex - 10) / 2);
    expect([o.damage, o.damageType, o.finesse]).toEqual([expect.stringMatching(new RegExp(`^1d8\\+${dex + 2}$`)), 'slashing', true]);
    const donanim = renderToStaticMarkup(<EquipmentStep sheet={s} set={() => undefined} carryRule="srd" />), kart = renderToStaticMarkup(<KusanmaPaneli sheet={s} onIslem={() => undefined} />);
    expect(donanim.slice(donanim.indexOf('eq-chosen'), donanim.indexOf('eq-chosen') + 2500)).not.toContain('Rapier');
    for (const x of [kart, JSON.stringify(sheetModel(c, 'tr')), JSON.stringify(sheetModel(c, 'en')), ustalikSilahi(s, 'rapier')]) expect(x).not.toContain('Rapier');
    expect(ustalikSilahi({ weapons: [{ name: 'Rapier' }], itemNames: s.itemNames }, 'rapier')).toBe('Rapier');
  });
  it('DEX\'i yüksek kılıçlı Fighter yatağan alır; Demirci alt sınıfında yetkin değilse Light Hammer', () => {
    const d = tam('fighter', 'capkin-kavalye', 11, true, { baseScores: { str: 8, dex: 15, con: 14, int: 10, wis: 13, cha: 12 }, backgroundBonuses: { dex: 2, con: 1 } });
    expect([sinifSilahlari(d).map((n) => items.find((i) => i.name === n)!.aile), kalkanlari(d).length]).toEqual([['war-yataghan'], 1]);
    const h = withSuggestions({ ...switchClass({ ...newCharacter('h'), buyuluOneri: true }, 'cleric', { baseScores: suggestedScores('cleric') }), sheet: { ...switchClass(newCharacter('h'), 'cleric', { baseScores: suggestedScores('cleric') }).sheet, level: 5, subclassId: 'demirci-alani', featureChoices: { 'cleric:divine-order': 'thaumaturge' } } }).sheet;
    expect(sheetWeaponProficient(h, weapons.find((w) => w.id === 'warhammer')!) ? 'yetkin' : h.weapons![0]!.name).toBe('Light hammer');
  });
  it('Kılıç Şarkısı ve Keskinlik yetkinliği: katana DEX ve Martial Arts ile; duelist-rapier wizard\'da yalnız Kılıç Şarkısı\'na açık', () => {
    const k = tam('wizard', 'kilic-sarkisi-ogretisi', 11);
    for (const [id, y] of [['longsword', true], ['rapier', true], ['shortsword', true], ['greatsword', false], ['warhammer', false]] as const) expect(sheetWeaponProficient(k, weapons.find((w) => w.id === id)!), id).toBe(y);
    const mec = items.find((i) => i.id === 'duelist-rapier-l4')!;
    expect([takmaEngeli(k, mec), !!takmaEngeli(tam('wizard', 'evoker', 11), mec), takmaEngeli(tam('ranger', 'hunter', 11), mec)]).toEqual([null, true, null]);
    const m = withSkills(yeni('monk', 'keskinlik-disiplini', 17)), o = savas(m.sheet).weaponOptions.find((x) => x.weaponId?.includes('katana-l6'))!;
    expect([!!o.martialArts, /^1d12\+/.test(o.damage)]).toEqual([true, true]);
    // 215 ve altındaki savaş eski yetkinlikle açılır.
    setDefaultRuleVersion(215);
    const eski = savas(m.sheet).weaponOptions.find((x) => x.weaponId?.includes('katana-l6'))!;
    setDefaultRuleVersion(CURRENT_RULES);
    expect(eski.attackBonus).toBeLessThan(o.attackBonus);
  });
  it('Fighting Style önerisi asıl silaha uyar', () => {
    const stil = (c: string, a: string) => (tam(c, a, 11).advancements ?? []).map((x) => x.featId).filter((x) => ['archery', 'defense', 'great-weapon-fighting', 'two-weapon-fighting'].includes(x))[0];
    expect([stil('ranger', 'hunter'), stil('ranger', 'imza_dalgic'), stil('fighter', 'sahin-gozlu'), stil('ranger', 'seyyah'), stil('fighter', 'samuray'), stil('paladin', 'fetih-yemini')]).toEqual(['archery', 'archery', 'archery', 'defense', 'defense', 'defense']);
    expect(tam('ranger', 'hunter', 5).weaponMasteries).toContain('longbow');
    expect(tam('fighter', 'samuray', 5).weaponMasteries).toContain('longsword');
  });
});

describe('hazır karakterler', () => {
  it('32 karakterin yadigârı kendiliğinden gelir; sınıf silahı doğru evrede', () => {
    for (const p of HAZIRLAR) for (const L of [3, 5, 8, 11, 14, 20]) {
      const s = hazirKarakter(p, { seviye: L }).sheet, ad = `${p.id} ${L}`;
      expect(acikAltSiniflar(s), ad).toEqual([{ classId: p.sinif, subclassId: p.altSinif }]);
      const own = s.itemNames.filter((n) => sinifSilahiMi(s, n));
      expect(own, ad).toEqual(p.sinifSilahi !== undefined ? [sinifSilahi(s, p.kalkan && kalkanSirasi(s) ? (p.kalkanOnce ? 'kalkanOnce' : 'silahOnce') : null)?.it.name].filter(Boolean) : []);
    }
    expect(gorunen(hazirKarakter(HAZIRLAR.find((p) => p.id === 'zaman-gezgini')!, { seviye: 5 }).sheet).map((r) => r.g.ad).join()).toContain('Paradoks Asası');
  });
});
