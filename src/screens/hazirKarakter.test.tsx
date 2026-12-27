/** Görev HAZIR-24: 32 hazır karakterin 1–20. seviye planı (640 hâl), büyülü eşya tablosu, savaşa giriş, düzenleme ve ekran. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { existsSync } from 'node:fs';
import { classData, classes, getMonster, items, monsters, weapons } from '../data';
import srdEsya from '../../data/srd/magic-items.json';
import { applyStoredContent, loadLocalFolder } from '../content/store';
import { createMapBattle, planParticipants } from '../app/setup';
import { dispatch } from '../ui/session';
import { sheetAvatar } from '../battle/avatar';
import { effectiveAc } from '../battle/divine';
import { altSinifSekli, eligibleForms, shapeLimits } from '../battle/druid';
import { seeded } from '../sim/balance';
import { fitAdvancements, advSlotKey, isStyleChoice } from '../rules/advancement';
import { backgroundSkills, magicInitiateAll, speciesSkillChoice } from '../rules/backgrounds';
import { characterIssues, classSkillTotal, expertiseKit, featSkillCount, newCharacter, savableCharacter, spellCounts, spellLimits, withSkills, type SavedCharacter } from '../rules/builder';
import { classKit, gainedFeatures, subclassLevel, subclassesOf } from '../rules/classFeatures';
import { invocationSlots } from '../rules/invocations';
import { itemHasMechanic, itemTone } from '../rules/itemWorks';
import { kusanili } from '../rules/kusanmaHook';
import { eskidenKusan, kilitliyiCantaya, kusanmaEsyasi, kusanmaUygun, yuvaDuzelt } from '../rules/kusanma';
import { changeCounts, fitChanges } from '../rules/levelChoices';
import { masteryRight, sheetWeaponProficient } from '../rules/mastery';
import { attunementCount, deriveStats, maxAttuned, proficientSkills } from '../rules/stats';
import { findSubclass } from '../rules/subclasses';
import { takmaEngeli } from '../rules/takmaKosulu';
import { setLang, t } from '../i18n';
import { afterStep, emptyBoonIssues, namePool, reSuggestAfterLevel } from './builderDefaults';
import { Builder } from './Builder';
import Hazirlar from './builder/Hazirlar';
import { HAZIRLAR, HAZIR_SEVIYE, NADIRLIKLER, esyaSayisi, esyalarAt, hazirKarakter, type HazirPlan, type Nadirlik } from './builder/hazir';
import { hazirAltSinif, hazirCinsiyet, hazirHali, hazirSeviye, hazirSinif } from './builder/hazirDuzen';

const FILES = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };
const eskiAlt = [...classData.subclasses];
beforeAll(async () => {
  classData.subclasses = eskiAlt.filter((s) => s.ev);
  const store = mem();
  await loadLocalFolder(store, FILES);
  applyStoredContent(store);
});
afterAll(() => { classData.subclasses = eskiAlt; });

const SEVIYELER = Array.from({ length: 20 }, (_, i) => i + 1);
const plan = (id: string): HazirPlan => HAZIRLAR.find((p) => p.id === id)!;
const sorunlar = (c: SavedCharacter) => [...characterIssues(withSkills(c), { carryRule: 'srd' }), ...emptyBoonIssues(c.sheet)].map((i) => `[${i.step}] ${i.text}`);

/** Kullanılmamış seçim hakları (oluşturucunun sorun saymadıkları dahil). */
function bosHaklar(c: SavedCharacter): string[] {
  const s = c.sheet, L = s.level, out: string[] = [], bak = (ad: string, var_: number, hak: number) => { if (var_ !== hak) out.push(`${ad} ${var_}/${hak}`); };
  const kit = classKit(s.classId, L, s.subclassId, s.featureChoices);
  bak('sınıf becerisi', new Set(c.classSkills).size, classSkillTotal(s));
  bak('tür becerisi', c.otherSkills.length, speciesSkillChoice(s)?.count ?? 0);
  bak('Skilled', c.featSkills?.length ?? 0, featSkillCount(c));
  const beceri = [...backgroundSkills(s), ...c.classSkills, ...c.otherSkills, ...(c.featSkills ?? [])];
  bak('beceri çakışması', new Set(beceri).size, beceri.length);
  bak('uzmanlık', (s.expertise ?? []).length, expertiseKit(s).expertise);
  const yetkin = proficientSkills(withSkills(c).sheet);
  for (const k of s.expertise ?? []) if (!yetkin.includes(k)) out.push(`uzmanlık yetkinsiz ${k}`);
  bak('ustalık', (s.weaponMasteries ?? []).length, masteryRight(s)?.count ?? 0);
  bak('Metamagic', (s.metamagic ?? []).length, kit.metamagic?.count ?? 0);
  bak('Invocation', (s.invocations ?? []).length, invocationSlots(s.classId, L)?.count ?? 0);
  const lim = spellLimits(s.classId, L, s.featureChoices, s.invocations, s.subclassId), n = spellCounts(s);
  bak('cantrip', n.cantrips, lim.cantrips); bak('hazır büyü', n.prepared, lim.prepared);
  if (lim.spellbook !== null) bak('büyü kitabı', (s.spellbook ?? []).length, lim.spellbook);
  bak('büyü tekrarı', new Set(s.spellNames).size, (s.spellNames ?? []).length);
  for (const x of kit.alwaysPrepared) if (s.spellNames?.includes(x)) out.push(`zaten hazır büyü seçili: ${x}`);
  const { slots, bySlot } = fitAdvancements(s);
  for (const x of slots) if (!bySlot.has(advSlotKey(s, x))) out.push(`boş yuva ${x.level} ${x.kind}`);
  if ((s.advancements ?? []).length !== slots.length) out.push('yuvasız seçim');
  for (const m of magicInitiateAll(s)) if (m.cantrips.length !== 2 || !m.spell) out.push('Magic Initiate');
  for (const f of gainedFeatures(s.classId, L, s.subclassId)) {
    if (f.mechanic?.options && !s.featureChoices?.[f.key]) out.push(`seçenek ${f.key}`);
    for (const x of f.mechanic?.spellPicks ?? []) if (L >= (x.minClassLevel ?? 1) && !s.featureChoices?.[`${f.key}/${x.slot}`]) out.push(`büyü yuvası ${f.key}/${x.slot}`);
  }
  const ws = kit.usable.find((u) => u.effect.kind === 'wildShape');
  if (ws) { const ek = altSinifSekli(s.classId, s.subclassId, L), uygun = eligibleForms(monsters, ws, L, undefined, ek).map((m) => m.id); bak('Wild Shape biçimi', (s.wildShapeForms ?? []).filter((x) => uygun.includes(x)).length, Math.min(uygun.length, shapeLimits(ws, L, ek)!.known)); } else bak('Wild Shape biçimi', (s.wildShapeForms ?? []).length, 0);
  if (L >= (subclassLevel(s.classId) ?? 3) && !s.subclassId) out.push('alt sınıf');
  return out;
}

const NADIR: Record<Nadirlik, string> = { siradan: 'Common', olagandisi: 'Uncommon', nadir: 'Rare', cokNadir: 'Very Rare' };
/** SRD'nin "Varies" yazdığı eşyaların kendi nadirliği (SRD 5.2.1 metnindeki tablolar). */
const DEGISKEN: Record<string, string> = {
  'Potion of Healing': 'Common', 'Potion of Greater Healing': 'Uncommon', 'Potion of Superior Healing': 'Rare', 'Weapon, +1': 'Uncommon', 'Weapon, +3': 'Very Rare', 'Shield, +1': 'Uncommon',
  'Armor, +1': 'Rare', 'Ammunition, +1': 'Uncommon', 'Wand of the War Mage, +1': 'Uncommon',
};
const nadirlikOf = (ad: string): string | undefined => {
  const it = items.find((i) => i.name === ad), srd = (srdEsya as { items?: Array<{ id: string; rarity: string }> }).items?.find((x) => `magic-items:${x.id}` === it?.srd);
  // ALT-SINIF-ESYA: sınıf silahının nadirliği katalog kaydında.
  if (it?.katalog) return (NADIR as Record<string, string>)[it.katalog.nadirlik];
  return !srd ? undefined : /^(Common|Uncommon|Rare|Very Rare|Legendary)$/.test(srd.rarity) ? srd.rarity : DEGISKEN[ad];
};

describe('plan verisi', () => {
  it('32 karakter: her sınıf en az iki, 31 ayrı alt sınıf (yalnız Pehlivan iki kez), başlıklar tekil, 26 erkek 6 kadın; düz Human kültürsüz', () => {
    expect(HAZIRLAR).toHaveLength(32);
    for (const k of classes) expect(HAZIRLAR.filter((p) => p.sinif === k.id).length, k.id).toBeGreaterThanOrEqual(2);
    for (const f of [(p: HazirPlan) => p.id, (p: HazirPlan) => p.baslik.tr, (p: HazirPlan) => p.baslik.en]) expect(new Set(HAZIRLAR.map(f)).size).toBe(32);
    expect(HAZIRLAR.filter((p, i) => HAZIRLAR.some((q, k) => k !== i && q.altSinif === p.altSinif)).map((p) => p.id)).toEqual(['buyuyen-dev', 'pehlivan']);
    expect(HAZIRLAR.filter((p) => p.cinsiyet === 'kadin').map((p) => p.id)).toEqual(['kullerden-dogan', 'ejder-kanli-varis', 'zaferin-kizi', 'zehirli-cicek', 'kilic-ustasi', 'sessiz-ecel']);
    for (const p of HAZIRLAR.filter((x) => x.tur === 'human')) { const s = hazirKarakter(p, { seviye: 5 }).sheet; expect([p.soy, s.lineageId, s.exileCulture, s.skinTone], p.id).toEqual([undefined, undefined, undefined, undefined]); }
  });
  it('alt sınıf jetonu iki cinsiyette de dosyada; metinler iki dilde', () => {
    for (const p of HAZIRLAR) {
      expect(findSubclass(p.sinif, p.altSinif), p.id).toBeDefined();
      for (const gender of ['erkek', 'kadin'] as const) {
        if (p.id === 'zehirli-cicek' && gender === 'erkek') continue;
        const src = sheetAvatar({ ...hazirKarakter(p, { seviye: 3 }).sheet, gender }).src;
        expect(src, p.id).toMatch(new RegExp(`^characters/${p.tur}-${gender}-${p.sinif}-(ID\\d+|SC-\\d+|WL-\\d+|WZ-[AB]\\d)\\.webp$`));
        expect(existsSync(`public/${src}`) && existsSync(`public/${src.replace('characters/', 'characters/kucuk/')}`), src).toBe(true);
      }
      expect(p.tanitim.tr && p.tanitim.en && p.tanitim.tr !== p.tanitim.en, p.id).toBeTruthy();
      expect(`${p.baslik.en} ${p.tanitim.en}`, p.id).not.toMatch(/[çğıöşüÇĞİÖŞÜ]/);
    }
  });
});

describe('640 hâl', () => {
  for (const p of HAZIRLAR) {
    it(`${p.id}: 1–20 sorunsuz, boş hak yok, eşyalar tabloda, seçimler korunur, savaşa girer`, () => {
      let once: SavedCharacter | null = null;
      for (const L of SEVIYELER) {
        for (const esyali of [true, false]) {
          const c = hazirKarakter(p, { seviye: L, esyali }), s = c.sheet, ad = `${p.id} ${L}${esyali ? '' : ' eşyasız'}`;
          expect(sorunlar(c), ad).toEqual([]);
          expect(bosHaklar(c), ad).toEqual([]);
          expect([s.level, s.raceId, s.classId, s.subclassId, s.gender], ad).toEqual([L, p.tur, p.sinif, L < 3 ? undefined : p.altSinif, p.cinsiyet]);
          expect(namePool(p.sinif, p.cinsiyet)).toContain(s.name);
          if (!esyali) { expect(s.itemNames, ad).toEqual([]); continue; }
          // Eşyalar: SRD tablosu (sıradan hâldeki aile eşyası, 1. evre, sayılmaz), nadirlik, çalışan mekanik, sınıf koşulu, uyum hakkı, yetkinlik.
          const beklenen = L < 2 ? [0, 0, 0, 0] : L < 5 ? [1, 0, 0, 0] : L < 11 ? [1, 1, 0, 0] : L < 17 ? [2, 3, 1, 0] : [2, 4, 3, 1];
          const liste = esyalarAt(p, L), n = esyaSayisi(L);
          expect(NADIRLIKLER.map((k) => n[k]), ad).toEqual(beklenen);
          expect([...s.itemNames].sort(), ad).toEqual(liste.map((e) => e.ad).sort());
          expect(NADIRLIKLER.map((k) => liste.filter((e) => items.find((i) => i.name === e.ad)?.evre !== 1 && nadirlikOf(e.ad) === NADIR[k]).length), `${ad}: ${liste.map((e) => `${e.ad}=${nadirlikOf(e.ad)}`).join(', ')}`).toEqual(beklenen);
          expect(s.canta ?? [], `${ad}: çantaya düşen`).toEqual([]);
          expect(attunementCount(s.itemNames), `${ad}: uyum`).toBeLessThanOrEqual(maxAttuned(s));
          for (const e of liste) {
            const it = items.find((i) => i.name === e.ad)!;
            expect([itemTone(it), itemHasMechanic(it) || !!it.aile, takmaEngeli(s, it)], `${ad}: ${e.ad}`).toEqual(['ok', true, null]);
            if (kusanmaEsyasi(e.ad)) expect(kusanmaUygun(withSkills(c).sheet, it), `${ad}: ${e.ad} kuşanılır`).toBe(true);
          }
          expect(deriveStats(withSkills(c).sheet).ac, `${ad}: AC`).toBeGreaterThanOrEqual(deriveStats(withSkills(hazirKarakter(p, { seviye: L, esyali: false })).sheet).ac);
        }
        const c = hazirKarakter(p, { seviye: L, esyali: false });
        for (const w of c.sheet.weapons ?? []) expect(sheetWeaponProficient(c.sheet, weapons.find((x) => x.name === w.name)!), `${p.id} ${L}: ${w.name}`).toBe(true);
        if (once) {
          // Büyü dışındaki her seçim kalır; büyü değişimi sınıfın seviye penceresine sığar.
          const { cantrip, hazir, ...kalan } = changeCounts(once.sheet, c.sheet);
          const zirhli = { ...kalan };
          expect(zirhli, `${p.id} ${L}`).toEqual({});
          expect(fitChanges(p.sinif, { ...(cantrip ? { cantrip } : {}), ...(hazir ? { hazir } : {}) }, { seviye: true, dinlenme: true }, {}).ok, `${p.id} ${L}: büyü değişimi`).toBe(true);
          expect(hazir ?? 0, `${p.id} ${L}`).toBeLessThanOrEqual(2);
          for (const f of ['classSkills', 'otherSkills', 'featSkills'] as const) expect(c[f] ?? [], `${p.id} ${L} ${f}`).toEqual(expect.arrayContaining(once[f] ?? []));
        }
        once = c;
      }
      for (const L of [3, 11, 20]) {
        const kisiler = planParticipants({ party: [withSkills(hazirKarakter(p, { seviye: L }))], enemies: [{ monster: getMonster('goblin-warrior'), count: 1 }], mapId: 'col', variantId: 'gunduz' });
        const rng = seeded(L), son = dispatch(createMapBattle(kisiler, { mapId: 'col', variantId: 'gunduz' }, rng), { type: 'start_battle' }, rng).state;
        expect(son.order, `${p.id} ${L}: savaş`).toEqual(expect.arrayContaining(['pc1', 'foe1']));
        expect(son.combatants.pc1!.hp).toBeGreaterThan(0);
      }
    });
  }
});

describe('HAZIR-TANITIM: Kalkanlı Paladin', () => {
  it('kalkanı seviyeyle büyür: tek kalkan, takılı, doğru AC ile savaşa girer', () => {
    const p = plan('kalkanli-yuzbasi');
    // TAS-VE-DORT-YER: bu karakterde kalkan kılıçtan önce büyür (`kalkanOnce`). AC = zırh + kalkan (2 + büyüsü) + Defense 1 + Cloak of Protection 1 (11+) + Armor +1 (17+).
    for (const [L, kalkan, kilic, ac] of [[5, 'Bannerlord Shield', 'Militia Longsword', 21], [11, 'Lionheart Shield', 'Bannerlord Longsword', 24], [17, "Warmaster's Shield", "Warmaster's Longsword", 25], [20, "Warmaster's Shield", "Warmaster's Longsword", 25]] as const) {
      const c = withSkills(hazirKarakter(p, { seviye: L }));
      expect([...c.sheet.itemNames, ...(c.sheet.canta ?? [])].filter((n) => /Shield/.test(n)), `${L}`).toEqual([kalkan]);
      expect(c.sheet.itemNames, `${L}: kılıç`).toContain(kilic);
      expect(kusanili(c.sheet).shield, `${L}: takılı`).toBe(true);
      const kisiler = planParticipants({ party: [c], enemies: [{ monster: getMonster('goblin-warrior'), count: 1 }], mapId: 'col', variantId: 'gunduz' }), rng = seeded(L);
      const s = dispatch(createMapBattle(kisiler, { mapId: 'col', variantId: 'gunduz' }, rng), { type: 'start_battle' }, rng).state;
      expect([deriveStats(c.sheet).ac, effectiveAc(s, s.combatants.pc1!)], `${L}: AC`).toEqual([ac, ac]);
    }
  });
});

describe('düzenleme', () => {
  const sade = (c: SavedCharacter) => savableCharacter(c);
  it('dokunulmamış karakter her seviyede planın o seviyedeki hâli', () => {
    for (const p of HAZIRLAR) {
      let c = hazirKarakter(p, { id: 'x' });
      for (const L of [5, 12, 20, 9, 2, 1, 3, 17]) {
        c = hazirSeviye(c, L)!;
        const b = hazirKarakter(p, { seviye: L, id: 'x' });
        for (const f of ['advancements', 'spellNames', 'spellbook', 'expertise', 'weaponMasteries', 'invocations', 'metamagic', 'wildShapeForms', 'itemNames', 'weapons', 'armorName', 'shield', 'offHand', 'featureChoices', 'subclassId', 'name'] as const) {
          const duz = (v: unknown) => (Array.isArray(v) ? [...v].map((x) => JSON.stringify(x)).sort() : v ?? (['expertise', 'invocations', 'metamagic', 'wildShapeForms', 'weaponMasteries', 'spellbook'].includes(f) ? [] : null));
          expect(duz(c.sheet[f]), `${p.id} ${L} ${f}`).toEqual(duz(b.sheet[f]));
        }
        expect(c.hazirIz?.alan, `${p.id} ${L}`).toBeUndefined();
        expect(sorunlar(c)).toEqual([]);
      }
      expect(sade(c)).not.toHaveProperty('hazirIz');
    }
  });
  it('değiştirilen büyü, feat, silah, eşya ve beceri seviye değişince kalır; gerisi plandan gelir', () => {
    const p = plan('ejder-kanli-varis');
    let c = hazirKarakter(p, { seviye: 5, id: 'x' });
    const degis = (list: string[], a: string, b: string) => { expect(list).toContain(a); return list.map((x) => (x === a ? b : x)); };
    c = { ...c, sheet: { ...c.sheet, name: 'Benim Adım', spellNames: degis(c.sheet.spellNames!, 'Fireball', 'Lightning Bolt'), metamagic: degis(c.sheet.metamagic!, 'quickened', 'distant'),
      advancements: c.sheet.advancements!.map((a) => (a.level === 4 ? { level: 4, featId: 'savage-attacker' } : a)), weapons: degis((c.sheet.weapons ?? []).map((w) => w.name), 'Quarterstaff', 'Light crossbow').map((name) => ({ name })),
      // ALT-SINIF-ESYA: oyuncu madalyonu gözlükle değiştirir, hiçbir evresi geri gelmez; yan silah ve kalkan kalır.
      itemNames: degis(c.sheet.itemNames, 'Steel Eye Medallion', 'Goggles of Night') } };
    for (const L of [12, 20, 3, 1, 5, 17, 11]) {
      c = hazirSeviye(c, L)!;
      const s = c.sheet, ad = `${L}. seviye`;
      expect([s.name, s.level], ad).toEqual(['Benim Adım', L]);
      expect(s.spellNames!.includes('Lightning Bolt'), ad).toBe(L >= 5);
      expect(s.spellNames, ad).not.toContain('Fireball');
      expect((s.metamagic ?? []).includes('distant'), ad).toBe(L >= 2);
      expect((s.metamagic ?? []).includes('quickened'), ad).toBe(false);
      expect(s.advancements!.find((a) => a.level === 4)?.featId, ad).toBe(L >= 4 ? 'savage-attacker' : undefined);
      if (L >= 19) expect(s.advancements!.find((a) => a.level === 19)?.featId, ad).toBe('boon-of-spell-recall');
      expect((s.weapons ?? []).map((w) => w.name).sort(), ad).toEqual(['Dagger', 'Light crossbow']);
      expect(s.itemNames, ad).toContain('Goggles of Night');
      expect(s.itemNames.map((n) => items.find((i) => i.name === n)?.aile).filter(Boolean).sort(), ad).toEqual(['folding-buckler', 'spell-wand']);
      expect(s.itemNames.includes('Pearl of Power'), ad).toBe(L >= 11);
      expect(s.itemNames.includes('Helm of Brilliance'), ad).toBe(L >= 17);
      expect(sorunlar(c), ad).toEqual([]);
      expect(bosHaklar(c), ad).toEqual([]);
    }
    expect(hazirHali(c)!.sheet.spellNames).toContain('Fireball');
  });
  it('zırhı değiştirenin zırhı kalır; planın alacağı feat önce alınırsa yuva öneriyle dolar', () => {
    let c = hazirKarakter(plan('surgun-kral'), { seviye: 5, id: 'x' });
    c = { ...c, sheet: { ...c.sheet, armorName: 'Chain Shirt' } };
    for (const L of [11, 17, 2]) { c = hazirSeviye(c, L)!; expect(c.sheet.armorName).toBe('Chain Shirt'); expect(sorunlar(c)).toEqual([]); }
    let d = hazirKarakter(plan('buyuyen-dev'), { seviye: 8, id: 'x' });
    d = { ...d, sheet: { ...d.sheet, advancements: d.sheet.advancements!.map((a) => (a.level === 8 ? { level: 8, featId: 'alert' } : a)) } };
    d = hazirSeviye(d, 20)!;
    expect(d.sheet.advancements!.filter((a) => a.featId === 'alert')).toHaveLength(1);
    expect([...sorunlar(d), ...bosHaklar(d)]).toEqual([]);
    expect(d.sheet.advancements!.some((a) => isStyleChoice(a.featId))).toBe(true);
  });
  it('sınıf değişince kalan öneriden gelir, kültür boş kalır; planın sınıfına dönünce plan gelir', () => {
    for (const p of HAZIRLAR) for (const [k, L] of [['wizard', 5], ['fighter', 11], ['cleric', 3], ['warlock', 20], ['rogue', 1]] as const) {
      if (k === p.sinif) continue;
      const c = hazirKarakter(p, { seviye: L, id: 'x' });
      const y = hazirSinif({ ...c, sheet: { ...c.sheet, name: 'Benim Adım' } }, k)!;
      expect([y.sheet.classId, y.sheet.level, y.sheet.name, y.sheet.raceId, y.sheet.lineageId, y.sheet.gender], p.id).toEqual([k, L, 'Benim Adım', p.tur, p.soy, p.cinsiyet]);
      expect(sorunlar(y), `${p.id} → ${k} ${L}`).toEqual([]);
      expect(hazirSeviye(y, 7), 'plan dışında öneri yolu').toBeNull();
      const geri = hazirSinif(y, p.sinif)!;
      expect({ ...geri.sheet, name: '' }, `${p.id} geri`).toEqual({ ...c.sheet, name: '' });
    }
  });
  it('alt sınıf değişince var olan öneri yolu: her seviyede sorunsuz', () => {
    for (const p of HAZIRLAR) for (const L of [3, 9, 20]) {
      const c = hazirKarakter(p, { seviye: L, id: 'x' });
      const baska = subclassesOf(p.sinif).find((x) => x.id !== p.altSinif && (!x.cinsiyet || x.cinsiyet === p.cinsiyet))!;
      const y = hazirAltSinif(c, { ...c, sheet: { ...c.sheet, subclassId: baska.id } })!;
      expect([y.sheet.subclassId, ...sorunlar(y)], `${p.id} → ${baska.id} ${L}`).toEqual([baska.id]);
      expect(hazirSeviye(y, 12), 'plan dışında öneri yolu').toBeNull();
      expect(hazirAltSinif(y, { ...y, sheet: { ...y.sheet, subclassId: p.altSinif } }), `${p.id} geri`).toEqual(c);
      const z = afterStep(y, reSuggestAfterLevel(y, { ...y, sheet: { ...y.sheet, level: 20 } }), true);
      expect(sorunlar(z), `${p.id} → ${baska.id} ${L} → 20`).toEqual([]);
    }
  });
  it('Zehirli Çiçek erkek yapılınca druid önerisine döner, yeniden kadın yapılınca plan geri gelir', () => {
    const p = plan('zehirli-cicek');
    for (const L of SEVIYELER) {
      const c = hazirKarakter(p, { seviye: L, id: 'x' });
      const e = hazirCinsiyet(c, { ...c, sheet: { ...c.sheet, gender: 'erkek' } })!;
      expect([e.sheet.gender, e.sheet.subclassId !== p.altSinif], `${L}`).toEqual(['erkek', true]);
      expect(!!e.sheet.subclassId, `${L}`).toBe(L >= 3);
      expect(sorunlar(e), `erkek ${L}`).toEqual([]);
      const k = hazirCinsiyet(e, { ...e, sheet: { ...e.sheet, name: 'Başka Ad', gender: 'kadin' } })!;
      expect(k, `kadın ${L}`).toEqual({ ...c, sheet: { ...c.sheet, name: 'Başka Ad' } });
    }
    expect(hazirCinsiyet(hazirKarakter(plan('kilic-ustasi')), { ...hazirKarakter(plan('kilic-ustasi')), sheet: { ...hazirKarakter(plan('kilic-ustasi')).sheet, gender: 'erkek' } })).toBeNull();
  });
});

describe('ekran', () => {
  const ciz = (seviye?: number) => renderToStaticMarkup(<Hazirlar id="x" {...(seviye ? { seviye } : {})} onSave={() => {}} onEdit={() => {}} onClose={() => {}} />);
  it('yeni karakter ilk seçimle açılır; kayıtlı karakter doğrudan sihirbazla', () => {
    const html = renderToStaticMarkup(<Builder initial={newCharacter('q')} suggest onSave={() => {}} onCancel={() => {}} />);
    expect(html).toContain(t().builder.hazir.dugme);
    expect(html).toContain(t().builder.hazir.sifirdan);
    const kayitli = savableCharacter(withSkills(hazirKarakter(plan('sessiz-okcu'), { id: 'q' })));
    expect(renderToStaticMarkup(<Builder initial={kayitli} onSave={() => {}} onCancel={() => {}} />)).not.toContain(t().builder.hazir.sifirdan);
  });
  it('30 kart iki dilde; 2. seviyede alt sınıf notu; istenen seviye önerilir', async () => {
    expect(ciz().match(/data-hazir=/g)).toHaveLength(32);
    expect(ciz()).toContain(`<option value="${HAZIR_SEVIYE}" selected="">`);
    expect(ciz()).not.toContain(t().builder.hazir.altSinif(3));
    expect(ciz(2).split(t().builder.hazir.altSinif(3))).toHaveLength(33);
    expect(ciz(9)).toContain(t().builder.hazir.oneri(9));
    await setLang('en');
    expect(ciz()).toContain('Axe of the Mountain');
    await setLang('tr');
  });
});

describe('HEX-TAKIM: kilitli silah adımı hazır karaktere dokunmaz', () => {
  it('32 karakter 3, 11 ve 20. seviyede açılır, kaydedilir, yeniden açılır: silahları ve eşyaları elinde, çanta boş', () => {
    expect(HAZIRLAR).toHaveLength(32);
    for (const p of HAZIRLAR) for (const seviye of [3, 11, 20]) {
      const ad = `${p.id} ${seviye}`, c = hazirKarakter(p, { seviye });
      const elde = (x: SavedCharacter) => [x.sheet.weapons, x.sheet.offHand, x.sheet.armorName, x.sheet.shield, x.sheet.itemNames, x.sheet.canta ?? []];
      expect(kilitliyiCantaya(c.sheet), ad).toBe(c.sheet);
      const kayit = JSON.parse(JSON.stringify(savableCharacter(withSkills(c)))) as SavedCharacter;
      expect(elde(kayit), `${ad}: kayıt`).toEqual(elde(c));
      // Oluşturucunun açılış yolu (`Builder` `boot`).
      const yeniden = { ...kayit, sheet: yuvaDuzelt(kilitliyiCantaya(eskidenKusan(kayit.sheet).sheet)).sheet };
      expect(elde(yeniden), `${ad}: yeniden açılış`).toEqual(elde(c));
      expect(yeniden.sheet.canta ?? [], ad).toEqual([]);
      expect(sorunlar(yeniden), ad).toEqual([]);
      const h = renderToStaticMarkup(<Builder initial={kayit} step={'equipment' as never} onSave={() => {}} onCancel={() => {}} />);
      expect(h, ad).not.toContain('eq-bag');
      for (const w of c.sheet.weapons ?? []) expect(h, ad).toContain(w.name.replace(/'/g, '&#x27;').replace(/&(?!#x27;)/g, '&amp;'));
    }
  });
});
