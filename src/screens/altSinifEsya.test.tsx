/** Görev ALT-SINIF-ESYA: alt sınıfın kendi silahı ve yadigârı, sınıf silahı önerisi, ortak ad ve ikon, eski kayıt, hazır karakterler. */
import { existsSync, readFileSync } from 'node:fs';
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
import { acikAltSiniflar, aileEsyasiMi, esyaSahibi, esyaSayisi, govdeEvresi, onerilenTakim, oneriEsyalari, takimAdlari, takimEvresi, yadigarBicimi, type TakimYeri } from '../rules/altSinifEsya';
import { SocketPanel } from './builder/Sockets';
import { TAS_YERLERI, socketHosts, weaponSocketHits } from '../rules/sockets';
import { characterIssues, newCharacter, savableCharacter, suggestedScores, switchClass, withSkills, type SavedCharacter } from '../rules/builder';
import { subclassesOf } from '../rules/classFeatures';
import { itemTier } from '../rules/itemCategory';
import { kusan, kusanmaSatirlari, kusanmaYetkin } from '../rules/kusanma';
import { silahKarti } from '../rules/silahKarti';
import { esyaYetkin, sheetWeaponProficient } from '../rules/mastery';
import { ustalikSilahi } from '../rules/turAdi';
import { takmaEngeli } from '../rules/takmaKosulu';
import { attunementCount, deriveStats, maxAttuned, type CharacterSheet } from '../rules/stats';
import { setLang } from '../i18n';
import { cuppeGorunumu, aileIkonu, kalkanIkonYolu, satirGorunumu, savasSilahAdi, silahAdi, yadigarAdi, zirhIkonYolu } from '../ui/esyaGorunumu';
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
const YERLER: TakimYeri[] = ['ana', 'yan', 'kalkan'];
/** Yerin kuşanılan aile eşyaları (`aile/evre`); boş yerde boş metin. */
const yerde = (s: CharacterSheet, yer: TakimYeri): string => s.itemNames.map((n) => items.find((i) => i.name === n)!).filter((i) => i.yer === yer).map((i) => `${i.aile}/${i.evre}`).join('+');
const aileler = (s: CharacterSheet) => YERLER.map((y) => yerde(s, y).replace(/\/\d/g, ''));
const evreler = (s: CharacterSheet) => YERLER.map((y) => Number(yerde(s, y).split('/')[1] ?? 0));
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
  it('yer ve seviye → evre; 7. evre önerilmez', () => {
    expect([1, 4, 5, 7, 8, 9, 10, 11, 16, 17, 20].map((n) => takimEvresi('ana', n))).toEqual([1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6]);
    for (const y of ['yan', 'kalkan'] as const) expect([1, 5, 10, 11, 16, 17, 20].map((n) => takimEvresi(y, n)), y).toEqual([1, 1, 1, 4, 4, 6, 6]);
    expect([1, 2, 3, 4, 5, 7, 8, 10, 11, 13, 14, 16, 17, 20].map(govdeEvresi)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]);
  });
});

describe('önerilen donanım', () => {
  /** Görev UC-ALT-SINIF: yadigâr ikonu bekleyen üç alt sınıf (yadigâr kaydı yok). */
  const YENI: Record<string, string[]> = { bard: ['imza_dans'], warlock: ['imza_binbir_suret', 'imza_glargin'] };
  /** GLARGIN-MIDE: elleri boş dövüşen alt sınıf: ana silah boş; küçük asa ve Katlanır Kalkan önerilir. */
  const BOS_ELLI = ['imza_glargin'];
  const TUM = () => classes.flatMap((c) => [...Object.keys(KAYIT[c.id]!), ...(YENI[c.id] ?? [])].map((a) => [c.id, a] as const));
  it.each([1, 3, 5, 11, 17, 20])('124 alt sınıf, %i. seviye: dört yer dolu, yetkin, sayı ve uyum sınırı aşılmaz, taş yalnız kendi silahına', (L) => {
    expect(TUM()).toHaveLength(124);
    for (const [cls, alt] of TUM()) {
      const ad = `${cls}/${alt} ${L}`, c = yeni(cls, alt, L), s = c.sheet, acik = acikAltSiniflar(s).length > 0;
      expect([s.subclassId, acik], ad).toEqual([alt, L >= 3]);
      if (!YENI[cls]?.includes(alt)) expect(yadigarOf(cls, alt)?.subclassRelic.ad, ad).toBeTruthy();
      expect(sorun(c), ad).toEqual([]);
      expect(isAutoKit(c), ad).toBe(true);
      // Katlanır Kalkan'ın evreleri 4 (11+) ve 6 (17+).
      if (acik && BOS_ELLI.includes(alt)) { const [ana, yan, kalkan] = evreler(s); expect([s.weapons ?? [], s.shield, ana, yan, (kalkan ?? 0) > 0], ad).toEqual([[], false, 0, takimEvresi('yan', L), true]); continue; }
      // Dört yer: her yerde tek eşya; ana evre önce büyür, öbürleri 11'de 4., 17'de 6. evre.
      const [ana, yan, kalkan] = evreler(s), buyuk = takimEvresi('ana', L), obur = takimEvresi('yan', L);
      expect([ana, yan, kalkan], ad).toEqual([buyuk, obur, obur]);
      expect(YERLER.filter((y) => yerde(s, y).includes('+')), ad).toEqual([]);
      // Yadigâr silahı ve kalkanı her evrede kendi adı ve çizimiyle.
      const g = gorunen(s);
      for (const y of (veri.yadigar as Array<{ sinif: string; altSinif: string; ikon: string; taban: string[]; oner?: boolean; hep?: boolean; aile?: string }>).filter((q) => acik && q.sinif === cls && q.altSinif === alt && q.oner !== false && q.hep)) {
        const satir = g.find((r) => r.g.ikon === yadigarKucuk(y.ikon));
        expect([satir?.g.ad, satir?.x.it?.aile], `${ad}: ${y.ikon}`).toEqual([yadigarAdi(y.ikon), y.aile]);
      }
      for (const i of s.itemNames) expect(takmaEngeli(s, items.find((x) => x.name === i)!), `${ad} ${i}`).toBeNull();
      const silahlar = g.filter((r) => r.x.tur === 'silah').map((r) => ({ r, w: weapons.find((w) => w.name === r.x.taban)! }));
      for (const { r, w } of silahlar) expect(esyaYetkin(s, r.x.it, w) || (r.x.it?.aile === 'pact-blade' && s.pactWeapon === r.x.ad), `${ad} ${r.x.ad}`).toBe(true);
      if (cls === 'rogue') expect(silahlar.some(({ w }) => w.finesse || w.ranged), `${ad} Sneak Attack`).toBe(true);
      // Sıradan hâl (1. evre) eşya hakkından düşmez; aile eşyası uyum hakkı harcamaz.
      const n = esyaSayisi(L), say: Record<string, number> = {};
      for (const i of s.itemNames) { const it = items.find((x) => x.name === i)!; if (it.evre === 1) continue; const t = itemTier(it); say[t] = (say[t] ?? 0) + 1; }
      for (const [t, k] of Object.entries(say)) expect(k, `${ad} ${t}`).toBeLessThanOrEqual(n[t as keyof typeof n] ?? 0);
      expect(attunementCount(s.itemNames, s), ad).toBeLessThanOrEqual(maxAttuned(s));
      expect(attunementCount(oneriEsyalari(s), s), ad).toBe(0);
      if (s.itemNames.some((i) => items.find((x) => x.name === i)!.aile === 'knight-shield')) for (const r of g.filter((x) => x.x.it?.yer !== 'yan')) expect(weapons.find((w) => w.name === r.x.taban)?.twoHanded ?? false, `${ad} ${r.x.ad}`).toBe(false);
      // Her yerde en çok bir yuva; aynı anda takılan dört taş ayrı ayrı işler, silahtaki taş yalnız kendi silahına bağlı.
      const h = socketHosts(s);
      expect(TAS_YERLERI.filter((y) => h.filter((x) => x.yer === y).length > 1), ad).toEqual([]);
      if (L < 11) continue;
      expect(h.map((x) => x.yer), ad).toEqual(['govde', 'kalkan', 'ana', 'yan']);
      const tas = ['cracked-elemental-stone-fire', 'cracked-elemental-stone-cold', 'cracked-elemental-stone-acid', 'cracked-elemental-stone-poison'];
      const dolu = { ...s, yuvalar: Object.fromEntries(h.map((x, i) => [x.key, [tas[i]!]])) }, hits = combatantFromSheet({ ...withSkills(c).sheet, yuvalar: dolu.yuvalar }, { id: 'A', ownerId: 'p1' }).itemHits ?? [];
      for (const x of weaponSocketHits(dolu)) expect(hits.filter((q) => q.type === x.type && q.dice === '1d8').map((q) => q.bound?.split('#')[1]), `${ad} ${x.type}`).toEqual([items.find((i) => i.name === x.itemName)!.id]);
    }
  });
  it('alt sınıfın dört yeri (kullanıcının listesi)', () => {
    const say = (c: string, a: string, L = 11) => aileler(yeni(c, a, L).sheet);
    const KOL = 'folding-buckler', K = 'knight-shield', W = 'spell-wand';
    for (const a of Object.keys(KAYIT.barbarian!)) expect(say('barbarian', a), a).toEqual([a === 'heybet-yolu' ? 'siege-hammer' : 'war-axe', 'boomerang', a === 'varis-yolu' ? K : KOL]);
    for (const a of Object.keys(KAYIT.bard!)) expect(say('bard', a), a).toEqual(a === 'hatip-koleji' ? ['arcane-staff', 'war-fan', KOL] : a === 'harp-koleji' ? ['knight-sword', 'war-fan', K] : ['duelist-rapier', a === 'akrobat-koleji' ? 'throwing-dagger' : 'war-fan', KOL]);
    for (const a of Object.keys(KAYIT.cleric!)) expect(say('cleric', a), a).toEqual([a === 'demirci-alani' ? 'siege-hammer' : a === 'mezar-alani' ? 'arcane-staff' : 'censer-mace', W, K]);
    for (const a of Object.keys(KAYIT.druid!)) expect(say('druid', a), a).toEqual([['circle-of-the-land', 'curuyus-cemberi'].includes(a) ? 'arcane-staff' : 'moon-sickle', W, K]);
    const FIGHTER: Record<string, string[]> = { champion: ['knight-sword', 'chakram', K], 'capkin-kavalye': ['knight-sword', 'chakram', K], 'cift-dikis': ['knight-sword', 'chakram', K], imza_imparator: ['knight-sword', 'chakram', K],
      samuray: ['war-yataghan', 'chakram', KOL], 'sahin-gozlu': ['war-bow', 'boomerang', KOL], pehlivan: ['knight-sword', 'boomerang', KOL], sancaktar: ['war-halberd', 'boomerang', KOL], 'hissi-kablel': ['war-halberd', 'crystal-dagger', KOL],
      hokkabaz: ['knight-sword', 'throwing-dagger', KOL], ninja: ['katana', 'throwing-star', KOL] };
    for (const a of Object.keys(KAYIT.fighter!)) expect(say('fighter', a), a).toEqual(FIGHTER[a]);
    for (const a of Object.keys(KAYIT.monk!)) expect(say('monk', a), a).toEqual([a === 'keskinlik-disiplini' ? 'katana' : 'wayfarer-staff', a === 'karanlik-disiplini' ? 'throwing-star' : 'chakram', KOL]);
    for (const a of Object.keys(KAYIT.paladin!)) expect(say('paladin', a), a).toEqual(['asi-yemin-bozan', 'intikam-yemini', 'kefaret-yemini'].includes(a) ? ['oath-greatsword', 'chakram', KOL]
      : a === 'imza_hizir' ? ['arcane-staff', 'flying-sword', K] : [a === 'fetih-yemini' ? 'war-yataghan' : 'knight-sword', 'chakram', K]);
    const RANGER: Record<string, string> = { hunter: 'war-bow', izci: 'war-bow', kovanci: 'war-bow', avare: 'war-bow', seyyah: 'war-yataghan', ibliskiran: 'duelist-rapier', 'ejder-muhafizi': 'duelist-rapier', coban: 'arcane-staff', imza_ciftci: 'arcane-staff', imza_dalgic: 'tide-trident' };
    for (const a of Object.keys(KAYIT.ranger!)) expect(say('ranger', a), a).toEqual([RANGER[a], a === 'imza_dalgic' ? 'harpoon-gun' : 'boomerang', KOL]);
    const ROGUE: Record<string, string[]> = { suikastci: ['duelist-rapier', 'wrist-blade'], kasif: ['shadow-whip', 'throwing-dagger'], imza_infazci: ['headsman-axe', 'throwing-dagger'], taktisyen: ['wayfarer-staff', 'throwing-dagger'], 'psisik-hancerler-kirpi': ['duelist-rapier', 'crystal-dagger'], illuzyonist: ['shadow-whip', 'crystal-dagger'] };
    for (const a of Object.keys(KAYIT.rogue!)) expect(say('rogue', a), a).toEqual([...(ROGUE[a] ?? ['duelist-rapier', 'throwing-dagger']), KOL]);
    for (const a of Object.keys(KAYIT.sorcerer!)) expect(say('sorcerer', a), a).toEqual(['eye-medallion', W, KOL]);
    for (const a of Object.keys(KAYIT.warlock!)) expect(say('warlock', a), a).toEqual([['muhterem', 'paradoks'].includes(a) ? 'arcane-staff' : a === 'imza_astrolog' ? 'eye-medallion' : 'pact-blade', W, KOL]);
    for (const a of Object.keys(KAYIT.wizard!)) expect(say('wizard', a), a).toEqual(['arcane-staff', a === 'kilic-sarkisi-ogretisi' ? 'flying-sword' : W, KOL]);
    // Alt sınıf açılmadan önce sınıfın kendi takımı.
    for (const c of ['fighter', 'paladin']) for (const L of [1, 2]) expect(aileler(yeni(c, undefined, L).sheet), `${c} ${L}`).toEqual(['knight-sword', 'chakram', K]);
  });
  it('dördü birlikte büyür; oyuncu düz silahını değiştirse de seviyeyle yenilenir', () => {
    const plan = [[3, [1, 1, 1]], [5, [2, 1, 1]], [8, [3, 1, 1]], [10, [4, 1, 1]], [11, [5, 4, 4]], [16, [5, 4, 4]], [17, [6, 6, 6]], [20, [6, 6, 6]]] as const;
    for (const [cls, alt] of [['paladin', 'biat-yemini'], ['fighter', 'champion'], ['wizard', 'evoker'], ['monk', 'imza_bilge'], ['bard', 'college-of-lore'], ['cleric', 'demirci-alani']] as const) for (const [L, e] of plan) expect(evreler(yeni(cls, alt, L).sheet), `${alt} ${L}`).toEqual(e);
    let c = yeni('paladin', 'biat-yemini', 5);
    c = afterStep(c, { ...c, sheet: { ...c.sheet, weapons: [...c.sheet.weapons!, { name: 'Dagger' }] } }, true);
    for (const [L, e] of plan.slice(1)) { c = seviye(c, L); expect(evreler(c.sheet), `elle ${L}`).toEqual(e); }
    c = buyuluOneriSec(c, false);
    expect([evreler(c.sheet), c.sheet.shield]).toEqual([[0, 0, 0], true]);
  });
  it('adı ve çizimi: yadigâr asa ve kalkan her evrede kendisi; sıradan kalkan ailenin ilk çizimiyle, büyülü kalkan kendi çizimiyle', () => {
    const s = esyaSahibi(yeni('paladin', 'biat-yemini', 11).sheet);
    expect([kalkanIkonYolu(s), kalkanIkonYolu(s, 'shield-2'), kalkanIkonYolu(s, 'knight-shield-l4')]).toEqual([veri.kalkanCizimi ? 'knight-shield-l1' : undefined, 'shield-2', 'knight-shield-l4']);
    for (const k of ['', 'kucuk/']) expect(existsSync(`public/esya/${k}knight-shield-l1.webp`), k).toBe(veri.kalkanCizimi);
    expect(kalkanIkonYolu(esyaSahibi(yeni('fighter', 'champion', 11).sheet), 'shield-1')).toMatch(/yadigar-fighter-champion/);
    const ad = (c: string, a: string, L: number, yer: TakimYeri) => { const r = gorunen(yeni(c, a, L).sheet).find((x) => x.x.it?.yer === yer)!; return `${r.g.ad} ${r.g.ikon}`; };
    const SEVIYE = [3, 5, 8, 10, 11, 17, 20];
    const HEP: Array<[string, string, TakimYeri, string]> = [['warlock', 'paradoks', 'ana', 'yadigar-warlock-paradoks-2'], ['wizard', 'evoker', 'ana', 'asa-wizard-evoker'], ['bard', 'hatip-koleji', 'ana', 'yadigar-bard-hatip-koleji'], ['cleric', 'mezar-alani', 'ana', 'yadigar-cleric-mezar-alani'],
      ['druid', 'circle-of-the-land', 'ana', 'yadigar-druid-circle-of-the-land'], ['druid', 'curuyus-cemberi', 'ana', 'yadigar-druid-curuyus-cemberi'], ['paladin', 'imza_hizir', 'ana', 'yadigar-paladin-imza_hizir'], ['ranger', 'coban', 'ana', 'yadigar-ranger-coban'], ['ranger', 'imza_ciftci', 'ana', 'yadigar-ranger-imza_ciftci'],
      ['warlock', 'muhterem', 'ana', 'yadigar-warlock-muhterem'], ['warlock', 'imza_astrolog', 'ana', 'yadigar-warlock-imza_astrolog'], ['rogue', 'taktisyen', 'ana', 'yadigar-rogue-taktisyen'], ['barbarian', 'varis-yolu', 'kalkan', 'yadigar-barbarian-varis-yolu'], ['fighter', 'champion', 'kalkan', 'yadigar-fighter-champion'], ['cleric', 'savas-alani', 'kalkan', 'yadigar-cleric-savas-alani']];
    for (const [c, a, yer, ikon] of HEP) {
      const l = new Set(SEVIYE.map((L) => ad(c, a, L, yer)));
      expect([l.size, [...l][0]!.includes(ikon)], `${a}: ${[...l].join(' | ')}`).toEqual([1, true]);
    }
    for (const a of Object.keys(KAYIT.wizard!)) expect(ad('wizard', a, 5, 'ana'), a).toContain(`asa-wizard-${a}`);
    // Paradoks Değneği küçük asanın yerinde.
    const k = kusanmaSatirlari(yeni('warlock', 'paradoks', 11).sheet), p = esyaSahibi(yeni('warlock', 'paradoks', 11).sheet);
    expect(k.ustunde.length).toBeGreaterThan(0);
    expect(aileIkonu(p, items.find((i) => i.id === 'spell-wand-l4'))).toContain('yadigar-warlock-paradoks-3');
  });
  it('büyülü eşya kapalıyken aile eşyası yok, düz karşılıkları var', () => {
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
  it('124 alt sınıf × 5, 11, 17, 20: dört taş yeri de dolu (Warlock Pact of the Blade ile ve onsuz)', () => {
    const PAKT = 'pact-of-the-blade', bos: string[] = [];
    for (const [cls, alt] of TUM().filter(([, a]) => !BOS_ELLI.includes(a))) for (const L of [5, 11, 17, 20]) {
      const c = yeni(cls, alt, L), inv = c.sheet.invocations ?? [];
      const haller = cls !== 'warlock' ? [c.sheet] : [[...inv.filter((x) => x !== PAKT).slice(1), PAKT], inv.filter((x) => x !== PAKT)].map((invocations) => afterStep(c, { ...c, sheet: { ...c.sheet, invocations } }, true).sheet);
      for (const s of haller) {
        const h = new Set(socketHosts(s).map((x) => x.yer)), dolu: Record<string, boolean> = { ana: !!yerde(s, 'ana'), yan: !!yerde(s, 'yan'), kalkan: !!yerde(s, 'kalkan'), govde: L < 11 || h.has('govde') };
        for (const [y, var_] of Object.entries(dolu)) if (!var_) bos.push(`${cls}/${alt} ${L}${cls === 'warlock' ? (s.invocations?.includes(PAKT) ? ' pakt' : ' paktsız') : ''}: ${y}`);
        if (cls === 'warlock') expect(aileler(s)[0], `${alt} ${L}`).toBe(['muhterem', 'paradoks'].includes(alt) ? 'arcane-staff' : alt === 'imza_astrolog' || !s.invocations?.includes(PAKT) ? 'eye-medallion' : 'pact-blade');
      }
    }
    expect(bos).toEqual([]);
  });
  it('yetkinlik yalnız ailenin eşyasında: Bard düello meçinde, Demirci kuşatma çekicinde yetkin; sıradan Rapier ve Warhammer aynı; 216 savaşında yok', async () => {
    for (const [cls, alt, taban, ek] of [['bard', 'college-of-lore', 'Rapier', {}], ['cleric', 'demirci-alani', 'Warhammer', { featureChoices: { 'cleric:divine-order': 'thaumaturge' } }]] as const) {
      const s = withSkills(yeni(cls, alt, 5, true, ek)).sheet, ad = s.itemNames.find((n) => items.find((i) => i.name === n)?.yer === 'ana')!, it = items.find((i) => i.name === ad)!, duz = weapons.find((w) => w.name === taban)!;
      expect([it.katalog!.taban, sheetWeaponProficient(s, duz), esyaYetkin(s, it, duz), kusanmaYetkin(s, it)], cls).toEqual([duz.id, false, true, true]);
      const vur = () => { const l = combatantFromSheet({ ...s, weapons: [...(s.weapons ?? []), { name: taban }] }, { id: 'A', ownerId: 'p1' }).weaponOptions; return ['#', ''].map((x) => l.find((o) => (x ? o.weaponId === `${duz.id}#${it.id}` : o.weaponId === duz.id))!.attackBonus); };
      const pb = deriveStats(s).proficiency, [esya, sade] = vur();
      expect(esya! - sade!, `${cls}: yetkinlik`).toBe(pb);
      setDefaultRuleVersion(216);
      expect(vur()[0], `${cls} 216`).toBe(esya! - pb);
      setDefaultRuleVersion(CURRENT_RULES);
      const ad2 = cls === 'bard' ? 'Bard' : 'Cleric';
      expect(it.katalog!.kimlerKullanamaz).toContain(`${ad2} bu silahta yetkin sayılır.`);
      expect(readFileSync('data/katalog-en.json', 'utf8')).toContain(`${ad2}s count as proficient with this weapon.`);
    }
  });
  it('Pakt Kılıcı ↔ Göz Madalyonu: Pact of the Blade seçilince ve bırakılınca aynı evrede geçer (elle değişmiş donanımda ve kayıtlı karakterde de), taş çantaya döner', () => {
    const tas = items.find((i) => i.id === 'cracked-elemental-stone-fire')!;
    for (const oneri of [true, false]) {
      let c = yeni('warlock', 'kargisci', 11);
      const inv = c.sheet.invocations!, sec = (invocations: string[]) => { c = afterStep(c, { ...c, sheet: { ...c.sheet, invocations } }, oneri); };
      c = { ...c, sheet: { ...c.sheet, weapons: [...c.sheet.weapons!, { name: 'Sickle' }], yuvalar: { 'pact-blade': [tas.id] } } };
      sec(inv.filter((x) => x !== 'pact-of-the-blade'));
      expect([yerde(c.sheet, 'ana'), c.sheet.canta?.filter((x) => x === tas.name).length, c.sheet.yuvalar?.['pact-blade'], oneriEsyalari(c.sheet).length], `bırak ${oneri}`).toEqual(['eye-medallion/5', 1, undefined, 3]);
      expect(silahKarti(items.find((i) => i.id === 'eye-medallion-l5')!, 'Dart')?.yetenek).toBe('cha');
      c = { ...c, sheet: { ...c.sheet, canta: [], yuvalar: { 'eye-medallion': [tas.id] } } };
      sec(inv);
      expect([yerde(c.sheet, 'ana'), c.sheet.canta, c.sheet.yuvalar?.['eye-medallion'], c.sheet.pactWeapon], `seç ${oneri}`).toEqual(['pact-blade/5', [tas.name], undefined, items.find((i) => i.id === 'pact-blade-l5')!.name]);
    }
  });
  it('Pakt Kılıcı yalnız Pact of the Blade ile, pact silahı o olur; Invocation bırakılınca Göz Madalyonu, yan silah ve kalkan kalır', () => {
    const c = yeni('warlock', 'kargisci', 5);
    expect(c.sheet.invocations).toContain('pact-of-the-blade');
    expect([aileler(c.sheet), c.sheet.pactWeapon]).toEqual([['pact-blade', 'spell-wand', 'folding-buckler'], 'Steel Pact Blade']);
    const siz = afterStep(c, { ...c, sheet: { ...c.sheet, invocations: [] } }, true);
    expect(aileler(siz.sheet)).toEqual(['eye-medallion', 'spell-wand', 'folding-buckler']);
    expect(siz.sheet.weapons!.length).toBeGreaterThan(0);
  });
});

describe('Donanım: dört taş yeri', () => {
  const ciz = (s: CharacterSheet) => renderToStaticMarkup(<SocketPanel sheet={s} set={() => undefined} />);
  const hucre = (h: string, yer: string) => new RegExp(`<li data-yer="${yer}".*?</li>`, 's').exec(h)![0];
  it('tek satırda dört hücre; boş yer "taş takılabilir", takılı taşın adı seçim kutusunun dışında da yazar; eşyasız yer seçimsiz', () => {
    const s = yeni('fighter', 'champion', 17).sheet, h = ciz({ ...s, yuvalar: { 'knight-sword': ['awakened-elemental-stone-fire'] } });
    expect([...h.matchAll(/data-yer="(\w+)"/g)].map((m) => m[1])).toEqual([...TAS_YERLERI]);
    for (const y of ['govde', 'kalkan', 'yan']) expect(hucre(h, y), y).toMatch(/<small class="tas-yeri-tas"[^>]*>taş takılabilir</);
    expect(hucre(h, 'ana')).toMatch(/<small class="tas-yeri-tas"[^>]*>Awakened Elemental Stone \(Fire\)</);
    const bard = ciz({ ...yeni('bard', 'college-of-lore', 11).sheet, itemNames: yeni('bard', 'college-of-lore', 11).sheet.itemNames.filter((n) => !/Rapier/.test(n)) });
    expect([hucre(bard, 'ana').includes('<select'), hucre(bard, 'yan').includes('<select')]).toEqual([false, true]);
  });
  it('dar ekranda da dört sütun', () => {
    const css = readFileSync('src/styles.css', 'utf8');
    expect(css).toMatch(/\.tas-yerleri \{ display: grid; grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/);
    expect(/\.tas-yerleri \{[^}]*grid-template-columns: (?!repeat\(4)/.test(css)).toBe(false);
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
  it('seviye ve sınıf değişince dört yer yenilenir', () => {
    let c = yeni('rogue', 'suikastci', 3);
    const bekle = () => expect([...oneriEsyalari(c.sheet)].sort(), `${c.sheet.classId} ${c.sheet.level}`).toEqual(takimAdlari(onerilenTakim(c.sheet)).sort());
    for (const L of [5, 8, 10, 11, 14, 20, 4, 1]) { c = seviye(c, L); bekle(); }
    c = sinif(seviye(c, 5), 'cleric');
    bekle();
    expect(aileler(c.sheet)).toEqual(['censer-mace', 'spell-wand', 'knight-shield']);
  });
  it('oyuncunun zırhı, silahı ve eşyası kalır; çıkardığı aile eşyası geri gelmez', () => {
    let c = yeni('rogue', 'suikastci', 5);
    c = afterStep(c, { ...c, sheet: { ...c.sheet, armorName: 'Leather Armor', weapons: [...c.sheet.weapons!, { name: 'Shortsword' }] } }, true);
    c = afterStep(c, { ...c, sheet: kusan(c.sheet, 'Cloak of Protection') }, true);
    c = seviye(c, 11);
    expect([c.sheet.armorName, c.sheet.weapons!.map((w) => w.name)]).toEqual(['Leather Armor', expect.arrayContaining(['Shortsword', 'Shortbow'])]);
    expect(c.sheet.itemNames).toEqual(expect.arrayContaining(['Cloak of Protection']));
    expect(aileler(c.sheet)).toEqual(['duelist-rapier', 'wrist-blade', 'folding-buckler']);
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
  it('Wizard: düz asa da alt sınıfın asası görünür; sıradan kılıç kendi adıyla', () => {
    const k = { ...yeni('wizard', 'kilic-sarkisi-ogretisi', 5, false).sheet, weapons: [{ name: 'Quarterstaff' }, { name: 'Rapier' }, { name: 'Shortsword' }] };
    expect(gorunen(k).filter((x) => x.x.tur === 'silah').map((x) => x.g.ad)).toEqual(['Keskin Ezgi Asası', 'Rapier', 'Shortsword']);
  });
  it('Keskin Ezgi: asa ana, Uçan Kılıç yan yerde; sıradan Rapier gelmez; yalnız Keskin Ezgi ve Hızır takar', () => {
    const say = (L: number, acik = true) => { const s = yeni('wizard', 'kilic-sarkisi-ogretisi', L, acik).sheet; return [...s.weapons!.map((w) => w.name), ...YERLER.map((y) => yerde(s, y)).filter(Boolean)]; };
    expect([3, 5, 11, 17].map((L) => say(L))).toEqual([[1, 1, 1], [2, 1, 1], [5, 4, 4], [6, 6, 6]].map(([a, y, k]) => [`arcane-staff/${a}`, `flying-sword/${y}`, `folding-buckler/${k}`]));
    expect(say(11, false)).toEqual(['Quarterstaff']);
    const ad = (s: CharacterSheet) => gorunen(s).filter((r) => r.x.tur === 'silah').map((r) => [r.g.ad, r.g.ikon]);
    const s5 = yeni('wizard', 'kilic-sarkisi-ogretisi', 5).sheet, s17 = yeni('wizard', 'kilic-sarkisi-ogretisi', 17).sheet;
    expect(ad(s5)).toEqual(expect.arrayContaining([['Keskin Ezgi Asası', 'esya/yadigar/kucuk/asa-wizard-kilic-sarkisi-ogretisi.webp']]));
    expect(ad(s17)).toEqual(expect.arrayContaining([['Keskin Ezgi Kılıcı', 'flying-sword-l7']]));
    expect(silahAdi(esyaSahibi(s5), 'Keen Melody Sword (fırlatma, döner)')).toBe('Keskin Ezgi Kılıcı (fırlatma, döner)');
    expect(yadigarBicimi('esya/yadigar/yadigar-wizard-kilic-sarkisi-ogretisi-2.webp')).toBeNull();
    const kutu = renderToStaticMarkup(<KusanmaPaneli sheet={s5} onIslem={() => undefined} />);
    expect([kutu.includes('esya/kucuk/flying-sword-l7.webp'), kutu.includes('kilic-sarkisi-ogretisi-2.webp')]).toEqual([true, false]);
    let c = yeni('wizard', 'kilic-sarkisi-ogretisi', 11);
    c = afterStep(c, { ...c, sheet: { ...c.sheet, weapons: [...c.sheet.weapons!, { name: 'Light crossbow' }] } }, true);
    c = seviye(c, 17);
    expect(evreler(c.sheet)).toEqual([6, 6, 6]);
    const k = buyuluOneriSec(c, false).sheet;
    expect([oneriEsyalari(k), k.weapons!.map((w) => w.name).sort()]).toEqual([[], ['Light crossbow', 'Quarterstaff']]);
    const u = items.find((i) => i.id === 'flying-sword-l3')!;
    expect([takmaEngeli(s5, u), !!takmaEngeli(yeni('wizard', 'evoker', 5).sheet, u), takmaEngeli(yeni('paladin', 'imza_hizir', 5).sheet, u)]).toEqual([null, true, null]);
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

describe('Katlanır Kalkan ve yeni silahlar', () => {
  const kol = (n: number) => items.find((i) => i.id === `folding-buckler-l${n}`)!.name;
  const boyali = (s: CharacterSheet, n: number) => kusan({ ...s, itemNames: s.itemNames.filter((x) => items.find((i) => i.name === x)?.yer !== 'kalkan') }, kol(n));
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
  it('DEX\'i yüksek kılıçlı Fighter yatağan alır; Demirci Alanı Warhammer yetkinliği olmadan da kuşatma çekici', () => {
    const d = tam('fighter', 'capkin-kavalye', 11, true, { baseScores: { str: 8, dex: 15, con: 14, int: 10, wis: 13, cha: 12 }, backgroundBonuses: { dex: 2, con: 1 } });
    expect(aileler(d)).toEqual(['war-yataghan', 'chakram', 'knight-shield']);
    const h = withSuggestions({ ...switchClass({ ...newCharacter('h'), buyuluOneri: true }, 'cleric', { baseScores: suggestedScores('cleric') }), sheet: { ...switchClass(newCharacter('h'), 'cleric', { baseScores: suggestedScores('cleric') }).sheet, level: 5, subclassId: 'demirci-alani', featureChoices: { 'cleric:divine-order': 'thaumaturge' } } }).sheet;
    expect([sheetWeaponProficient(h, weapons.find((w) => w.id === 'warhammer')!), aileler(h)[0]]).toEqual([false, 'siege-hammer']);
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
    expect([stil('ranger', 'hunter'), stil('ranger', 'imza_dalgic'), stil('fighter', 'sahin-gozlu'), stil('ranger', 'seyyah'), stil('fighter', 'samuray'), stil('paladin', 'fetih-yemini')]).toEqual(['archery', 'defense', 'archery', 'defense', 'defense', 'defense']);
    expect(tam('ranger', 'hunter', 5).weaponMasteries).toContain('longbow');
    expect(tam('fighter', 'samuray', 5).weaponMasteries).toContain('longsword');
  });
});

describe('hazır karakterler', () => {
  it('32 karakterin yadigârı kendiliğinden gelir; dört yer eşlemeden, doğru evrede', () => {
    for (const p of HAZIRLAR) for (const L of [3, 5, 8, 11, 14, 20]) {
      const s = hazirKarakter(p, { seviye: L }).sheet, ad = `${p.id} ${L}`;
      expect(acikAltSiniflar(s), ad).toEqual([{ classId: p.sinif, subclassId: p.altSinif }]);
      expect([...s.itemNames.filter(aileEsyasiMi)].sort(), ad).toEqual(takimAdlari(onerilenTakim(hazirKarakter(p, { seviye: L, esyali: false }).sheet, p.kalkanOnce)).sort());
    }
    expect(gorunen(hazirKarakter(HAZIRLAR.find((p) => p.id === 'zaman-gezgini')!, { seviye: 5 }).sheet).map((r) => r.g.ad).join()).toContain('Paradoks Asası');
  });
});
