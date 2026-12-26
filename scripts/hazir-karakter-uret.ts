/**
 * Görev HAZIR-24: 30 hazır karakterin 1–20. seviye planı → `data/hazir-karakterler.json`.
 * Her karakter 1. seviyeden 20'ye adım adım yükseltilir: açılan her hak önce tip tablosundan (`scripts/hazir-karakter-tip.ts`), kalanı
 * oluşturucunun öneri yolundan (`src/screens/builderDefaults.ts`) dolar; önceki seçimler kalır. Büyüde her yeni seviyede en çok bir eski
 * büyü yerini yenisine bırakır. Üretimden sonra `npx vitest run src/screens/hazirKarakter.test.tsx` 600 hâli denetler.
 *
 * `npx vite-node scripts/hazir-karakter-uret.ts`
 */
import { writeFileSync } from 'node:fs';
import { items, loadClassData, loadMonsters, monsters, spells } from '../src/data';
import { loadSimContent } from '../src/sim/simIcerik';
import { altSinifSekli, eligibleForms, shapeLimits } from '../src/battle/druid';
import { ABILITIES } from '../src/rules/abilities';
import { ASI_FEAT, fitAdvancements, isStyleChoice, type Advancement } from '../src/rules/advancement';
import { backgroundSkills, speciesSkillChoice } from '../src/rules/backgrounds';
import { classSkillTotal, discoveredSpells, discoveryCap, expertiseKit, featSkillCount, newCharacter, spellCounts, spellLimits, spellOptions, withSkills, type SavedCharacter } from '../src/rules/builder';
import { classKit, gainedFeatures, subclassLevel } from '../src/rules/classFeatures';
import { invocationSlots, parseInvocation } from '../src/rules/invocations';
import { lineageSpells } from '../src/rules/lineage';
import { masteryRight } from '../src/rules/mastery';
import type { Skill } from '../src/rules/skills';
import { proficientSkills } from '../src/rules/stats';
import { recommendedSkills, recommendedSpells, withCountedChoices, withExpertise, withMagicInitiate, withMasteries, withRecommendedAsi, withSpeciesSkills } from '../src/screens/builderDefaults';
import type { HazirEsya, HazirPlan, Zamanli } from '../src/screens/builder/hazir';
import { TIPLER, type Tip } from './hazir-karakter-tip';

await Promise.all([loadMonsters(), loadClassData()]);
await loadSimContent();

const DIZI = [15, 14, 13, 12, 10, 8];
const buyu = (n: string) => { const x = spells.find((y) => y.name === n); if (!x) throw new Error(`büyü yok: ${n}`); return x; };
const esya = (y: string): HazirEsya => { const [x, son] = y.split('<') as [string, string?], [ad, taban] = x.split('@') as [string, string?]; if (!items.some((i) => i.name === ad)) throw new Error(`eşya yok: ${ad}`); return { ad, ...(taban ? { taban } : {}), ...(son ? { birak: Number(son) } : {}) }; };

function plan(t: Tip): HazirPlan {
  const c0 = newCharacter(t.id);
  let c: SavedCharacter = { ...c0, sheet: { ...c0.sheet, name: t.id, raceId: t.tur, classId: t.sinif, gender: t.cinsiyet, level: 1, backgroundId: t.gecmis, backgroundBonuses: t.bonus,
    baseScores: Object.fromEntries(t.sira.split(',').map((a, i) => [a, DIZI[i]])) as never, armorName: t.zirh[0]![0], shield: !!t.kalkan, weapons: t.silah.map((name) => ({ name })),
    ...(t.yanEl ? { offHand: t.yanEl } : {}), ...(t.soy ? { lineageId: t.soy } : {}), ...(t.turFeat ? { speciesFeat: t.turFeat } : {}),
    spellNames: [], advancements: [], expertise: [] } };
  const istek = (t.buyu ?? []).map((x) => ({ ad: x.replace(/^~/, ''), gecici: x.startsWith('~') }));
  for (const x of istek) buyu(x.ad);
  const p = { buyu: [] as Zamanli[], kitap: [] as Zamanli[], sinifBeceri: [] as Array<Zamanli<Skill>>, featBeceri: [] as Array<Zamanli<Skill>>, uzmanlik: [] as Array<Zamanli<Skill>>,
    ustalik: [] as Zamanli[], metamagic: [] as Zamanli[], invocation: [] as Zamanli[], bicim: [] as Zamanli[], secim: [] as Array<[string, string, number]> };
  /** Listede olmayanları bu seviyeyle yazar. */
  const yaz = <T,>(list: Array<Zamanli<T>>, now: readonly T[] | undefined, L: number) => { for (const x of now ?? []) if (!list.some(([y]) => JSON.stringify(y) === JSON.stringify(x))) list.push([x, L]); };
  const put = (patch: Partial<SavedCharacter['sheet']>) => { c = { ...c, sheet: { ...c.sheet, ...patch } }; };

  // Magic Initiate (yalnız geçmişten): liste ve büyü yeteneği öneri yolundan.
  if (t.mi) {
    const [list, m] = Object.entries(withMagicInitiate(c).sheet.magicInitiate ?? {})[0]!;
    put({ magicInitiate: { [list]: { ...m, cantrips: [t.mi[0], t.mi[1]], spell: t.mi[2] } } });
  }
  for (let L = 1; L <= 20; L++) {
    const once = c.sheet;
    put({ level: L, armorName: t.zirh.filter(([, n]) => n <= L).pop()![0], ...(L >= (subclassLevel(t.sinif) ?? 3) ? { subclassId: t.altSinif } : {}) });
    // Sınıf özelliklerinin seçenekleri ve büyü yuvaları (Mystic Arcanum, Spell Mastery…).
    for (const f of gainedFeatures(t.sinif, L, c.sheet.subclassId)) {
      const anahtar = [...(f.mechanic?.options ? [[f.key, f.mechanic.default ?? f.mechanic.options[0]!.id]] : []), ...(f.mechanic?.spellPicks ?? []).filter((x) => L >= (x.minClassLevel ?? 1)).map((x) => [`${f.key}/${x.slot}`, ''])] as Array<[string, string]>;
      for (const [k, def] of anahtar) if (!p.secim.some(([y]) => y === k)) {
        const v = t.secim?.[k] ?? def;
        if (!v) throw new Error(`${t.id}: ${k} tip tablosunda yok`);
        p.secim.push([k, v, L]);
      }
    }
    if (p.secim.length) put({ featureChoices: Object.fromEntries(p.secim.map(([k, v]) => [k, v])) });

    // Seviye yuvaları: tip tablosu, sonra öneri.
    const adv: Advancement[] = [...(c.sheet.advancements ?? [])];
    const dolu = fitAdvancements({ ...c.sheet, advancements: adv }).bySlot;
    let stil = adv.filter((a) => isStyleChoice(a.featId)).length;
    for (const slot of fitAdvancements({ ...c.sheet, advancements: adv }).slots.filter((x) => !dolu.has(`${t.sinif}:${x.level}:${x.kind}`))) {
      if (slot.kind === 'style') { const f = t.stil?.[stil++]; if (f) adv.push({ level: slot.level, featId: f }); continue; }
      const s = t.ilerleme?.[slot.level];
      if (s) adv.push({ level: slot.level, featId: s[0] || ASI_FEAT, ...(s[1] ? { abilities: s[1] } : {}) });
    }
    c = { ...c, sheet: withRecommendedAsi({ ...c.sheet, advancements: adv }) };

    // Beceriler: sınıf, tür, Skilled; sonra uzmanlık ve ustalık.
    const hak = classSkillTotal(c.sheet), bg = backgroundSkills(c.sheet);
    const sb = [...c.classSkills];
    for (const k of [...(t.beceri ?? []), ...recommendedSkills(t.sinif, L, c.sheet.subclassId, bg)] as Skill[]) if (sb.length < hak && !sb.includes(k) && !bg.includes(k)) sb.push(k);
    const tb = c.otherSkills.length ? c.otherSkills : ((t.turBeceri ?? []) as Skill[]).slice(0, speciesSkillChoice(c.sheet)?.count ?? 0);
    const fb = c.featSkills ?? ((t.featBeceri ?? []) as Skill[]).slice(0, featSkillCount(c));
    c = withSpeciesSkills({ ...c, classSkills: sb, otherSkills: tb, ...(fb.length ? { featSkills: fb } : {}) });
    const uz = [...(c.sheet.expertise ?? [])], ustun = proficientSkills(withSkills(c).sheet);
    for (const k of (t.uzmanlik ?? []) as Skill[]) if (uz.length < expertiseKit(c.sheet).expertise && !uz.includes(k) && ustun.includes(k)) uz.push(k);
    c = withExpertise({ ...c, sheet: { ...c.sheet, expertise: uz } });
    const us = [...(c.sheet.weaponMasteries ?? [])];
    for (const k of t.ustalik ?? []) if (us.length < (masteryRight(c.sheet)?.count ?? 0) && !us.includes(k)) us.push(k);
    c = withMasteries({ ...c, sheet: { ...c.sheet, weaponMasteries: us } });

    buyuler(L, once);

    // Metamagic ve Invocation: tip sırası, kalan hak öneriden.
    const mm = classKit(t.sinif, L, c.sheet.subclassId).metamagic;
    if (mm) { const now = [...(c.sheet.metamagic ?? [])]; for (const x of t.metamagic ?? []) if (now.length < mm.count && !now.includes(x)) now.push(x); put({ metamagic: now }); }
    const inv = invocationSlots(t.sinif, L);
    if (inv) {
      const now = [...(c.sheet.invocations ?? [])], idler = () => now.map((x) => parseInvocation(x)[0]);
      for (const x of t.invocation ?? []) {
        const v = inv.list.find((y) => y.id === parseInvocation(x)[0]);
        if (!v) throw new Error(`Invocation yok: ${x}`);
        if (now.length < inv.count && !now.includes(x) && v.minLevel <= L && (!v.requires || idler().includes(v.requires))) now.push(x);
      }
      put({ invocations: now });
    }
    if (mm || inv) c = withCountedChoices(c);
    // Wild Shape biçimleri: tip sırası, sonra en güçlüleri.
    const ws = classKit(t.sinif, L, c.sheet.subclassId).usable.find((u) => u.effect.kind === 'wildShape');
    if (ws) {
      const ek = altSinifSekli(t.sinif, c.sheet.subclassId, L), uygun = eligibleForms(monsters, ws, L, undefined, ek), now = [...(c.sheet.wildShapeForms ?? [])];
      const sira = [...(t.bicim ?? []).filter((id) => uygun.some((m) => m.id === id)), ...[...uygun].sort((a, b) => Number(b.cr) - Number(a.cr) || b.hp - a.hp || (a.id < b.id ? -1 : 1)).map((m) => m.id)];
      for (const id of sira) if (now.length < shapeLimits({ ...ws }, L, ek).known && !now.includes(id)) now.push(id);
      put({ wildShapeForms: now });
    } else if (p.bicim.length) {
      // Alt sınıf Wild Shape'i değiştirince biçimler düşer.
      for (const x of p.bicim) x[2] ??= L;
      put({ wildShapeForms: undefined });
    }
    yaz(p.sinifBeceri, c.classSkills, L); yaz(p.featBeceri, c.featSkills, L); yaz(p.uzmanlik, c.sheet.expertise, L); yaz(p.ustalik, c.sheet.weaponMasteries, L);
    yaz(p.metamagic, c.sheet.metamagic, L); yaz(p.invocation, c.sheet.invocations, L); yaz(p.bicim, c.sheet.wildShapeForms, L);
  }

  /** Bu seviyenin büyüleri: yeni haklar, sonra (varsa) tek değişim. */
  function buyuler(L: number, once: SavedCharacter['sheet']) {
    const limit = () => spellLimits(t.sinif, L, c.sheet.featureChoices, c.sheet.invocations, c.sheet.subclassId);
    const lim = limit();
    if (!lim.cantrips && !lim.prepared) return;
    const kit = classKit(t.sinif, L, c.sheet.subclassId, c.sheet.featureChoices);
    const surer = () => p.buyu.filter((x) => x[2] === undefined);
    const birak = (ad: string) => { surer().find(([y]) => y === ad)![2] = L; };
    const koy = () => put({ spellNames: surer().map(([y]) => y), ...(lim.spellbook !== null ? { spellbook: p.kitap.map(([y]) => y) } : {}) });
    const al = (ad: string) => { p.buyu.push([ad, L]); koy(); };
    // Alt sınıfla her zaman hazır olan büyünün yeri boşalır.
    for (const [ad] of surer()) if (kit.alwaysPrepared.includes(ad)) birak(ad);
    koy();
    /** Başka kaynaktan zaten bilinenler (Magic Initiate, soy, alt sınıf). */
    const baska = new Set([...kit.alwaysPrepared, ...classKit(t.sinif, 20, t.altSinif, c.sheet.featureChoices).alwaysPrepared, ...lineageSpells({ ...c.sheet, level: 20 }).map((x) => (typeof x === 'string' ? x : x.name)),
      ...Object.values(c.sheet.magicInitiate ?? {}).flatMap((m) => [...(m?.cantrips ?? []), m?.spell ?? '']), ...(L >= 11 ? p.secim.filter(([k]) => k.includes('arcanum')).map(([, v]) => v) : [])]);
    const secilebilir = new Set(spellOptions(t.sinif, L, c.sheet.subclassId));
    const alinabilir = (ad: string) => secilebilir.has(ad) && !baska.has(ad) && buyu(ad).level <= lim.maxLevel;
    /** Bırakılan büyü 17. seviyeye dek geri alınmaz. */
    const birakilan = (ad: string) => L < 17 && p.buyu.some(([y, , b]) => y === ad && b !== undefined);
    const sirali = (f: (n: number) => boolean) => istek.filter((x) => f(buyu(x.ad).level) && alinabilir(x.ad) && !birakilan(x.ad)).sort((a, b) => buyu(b.ad).level - buyu(a.ad).level).map((x) => x.ad);
    const yok = (ad: string) => !surer().some(([y]) => y === ad);
    // Magical Discoveries (College of Lore): başka listeden, her zaman hazır.
    for (const ad of t.kesif ?? []) if (discoveredSpells(c.sheet).length < (discoveryCap(t.sinif, L, c.sheet.subclassId) ?? 0) && yok(ad)) al(ad);
    for (const ad of sirali((n) => n === 0)) if (spellCounts(c.sheet).cantrips < lim.cantrips && yok(ad)) al(ad);
    // Büyü kitabı (Wizard): yalnız eklenir; Evocation Savant'ın okul payı korunur.
    if (lim.spellbook !== null) {
      const okul = lim.bookSchool, dis = () => p.kitap.filter(([y]) => buyu(y).school !== okul?.school).length;
      const sigar = (ad: string) => !okul || buyu(ad).school === okul.school || dis() < lim.spellbook! - okul.count;
      for (const ad of sirali((n) => n > 0)) if (p.kitap.length < lim.spellbook && !p.kitap.some(([y]) => y === ad) && sigar(ad)) p.kitap.push([ad, L]);
      koy();
      if (p.kitap.length < lim.spellbook) for (const ad of recommendedSpells(c.sheet, { ...once, spellbook: undefined, level: 0 as never }).spellbook ?? []) if (p.kitap.length < lim.spellbook && !p.kitap.some(([y]) => y === ad) && sigar(ad) && !baska.has(ad)) p.kitap.push([ad, L]);
      for (const x of spells.filter((y) => y.level > 0 && y.level <= lim.maxLevel && secilebilir.has(y.name)).sort((a, b) => b.level - a.level)) if (p.kitap.length < lim.spellbook && !p.kitap.some(([y]) => y === x.name) && sigar(x.name) && !baska.has(x.name) && !x.mechanics.offCombat) p.kitap.push([x.name, L]);
      koy();
    }
    const kitapta = (ad: string) => lim.spellbook === null || p.kitap.some(([y]) => y === ad);
    const oneri = () => {
      // Öneri yolu: bildikleri kalır, yalnız kalan hak dolar.
      const r = recommendedSpells(c.sheet).spellNames;
      const kalan = recommendedSpells(c.sheet, { ...c.sheet, level: Math.max(1, L - 1) }).spellNames;
      return [...kalan, ...r].filter((ad) => yok(ad) && alinabilir(ad) && kitapta(ad) && !birakilan(ad));
    };
    for (const cantrip of [true, false]) {
      const sayi = () => { const n = spellCounts(c.sheet); return cantrip ? lim.cantrips - n.cantrips : lim.prepared - n.prepared; };
      const uyan = (ad: string) => (buyu(ad).level === 0) === cantrip;
      for (const ad of sirali((n) => (n === 0) === cantrip)) if (sayi() > 0 && yok(ad) && kitapta(ad)) al(ad);
      for (const ad of oneri().filter(uyan)) if (sayi() > 0 && yok(ad)) al(ad);
      for (const x of spells.filter((y) => uyan(y.name) && alinabilir(y.name) && kitapta(y.name) && !y.mechanics.unsupported).sort((a, b) => Number(!!a.mechanics.offCombat) - Number(!!b.mechanics.offCombat) || b.level - a.level)) if (sayi() > 0 && yok(x.name)) al(x.name);
    }
    // Değişim: istenen bir büyü yer bulamadıysa en düşük seviyeli öneri (ya da geçici istek) yerini bırakır.
    const bekleyen = L > 1 ? sirali((n) => n > 0).filter((ad) => yok(ad) && kitapta(ad))[0] : undefined;
    const cikan = bekleyen && surer().map(([ad]) => ad).filter((ad) => { const i = istek.find((x) => x.ad === ad); return buyu(ad).level > 0 && (!i || i.gecici) && !(t.kesif ?? []).includes(ad) && !p.buyu.some(([y, a]) => y === ad && a === L) && buyu(ad).level < buyu(bekleyen).level; })
      .sort((a, b) => buyu(a).level - buyu(b).level)[0];
    if (bekleyen && cikan) { birak(cikan); al(bekleyen); }
  }

  const s = c.sheet;
  return {
    id: t.id, baslik: { tr: t.baslik[0], en: t.baslik[1] }, tanitim: { tr: t.tanitim[0], en: t.tanitim[1] },
    tur: t.tur, ...(t.soy ? { soy: t.soy } : {}), sinif: t.sinif, altSinif: t.altSinif, cinsiyet: t.cinsiyet, gecmis: t.gecmis,
    ...(t.soyYetenek ? { soyYetenek: t.soyYetenek } : {}), ...(s.speciesFeat ? { turFeat: s.speciesFeat } : {}),
    puan: Object.fromEntries(ABILITIES.map((a) => [a, s.baseScores[a]])) as HazirPlan['puan'], bonus: t.bonus,
    sinifBeceri: p.sinifBeceri, turBeceri: c.otherSkills, featBeceri: p.featBeceri, uzmanlik: p.uzmanlik,
    zirh: t.zirh, kalkan: !!t.kalkan, silah: t.silah, ...(t.yanEl ? { yanEl: t.yanEl } : {}), ustalik: p.ustalik,
    ilerleme: (s.advancements ?? []).map((a) => (a.abilities ? { ...a, abilities: Object.fromEntries(ABILITIES.filter((k) => a.abilities![k]).map((k) => [k, a.abilities![k]])) } : a)), secim: p.secim, metamagic: p.metamagic, invocation: p.invocation, bicim: p.bicim,
    buyu: p.buyu, ...(p.kitap.length ? { kitap: p.kitap } : {}), ...(s.magicInitiate && Object.keys(s.magicInitiate).length ? { magicInitiate: s.magicInitiate } : {}),
    esya: { siradan: [{ ad: 'Potion of Healing' }, { ad: 'Potion of Climbing' }], olagandisi: t.esya.olagandisi.map(esya), nadir: t.esya.nadir.map(esya), cokNadir: t.esya.cokNadir.map(esya) },
  };
}

const karakterler = TIPLER.map(plan);
const cikti = {
  _aciklama: 'Görev HAZIR-24: ÜRETİLİR (`npx vite-node scripts/hazir-karakter-uret.ts`), elle düzenlenmez; tip düzeltmeleri scripts/hazir-karakter-tip.ts içinde. Karakter başına tek plan: [seçim, geldiği seviye, (değişen büyüde) bırakıldığı seviye]; ilerleme yuvanın seviyesiyle; secim [özellik anahtarı, seçenek, seviye]; esya nadirlik başına sıralı, sayısı esyaTablosu (SRD 5.2.1 s. 24 Starting Equipment at Higher Levels) kadar. Okuyan src/screens/builder/hazir.ts.',
  seviye: 3,
  esyaTablosu: [{ enAz: 2, siradan: 1, olagandisi: 0, nadir: 0, cokNadir: 0 }, { enAz: 5, siradan: 1, olagandisi: 1, nadir: 0, cokNadir: 0 }, { enAz: 11, siradan: 2, olagandisi: 3, nadir: 1, cokNadir: 0 }, { enAz: 17, siradan: 2, olagandisi: 4, nadir: 3, cokNadir: 1 }],
  karakterler,
};
/** Kısa diziler tek satırda. */
const metin = JSON.stringify(cikti, null, 1).replace(/\[\n\s+([^[\]{}]*?)\n\s+\]/g, (_, x: string) => `[${x.replace(/\n\s+/g, ' ')}]`).replace(/\{\n\s+([^[\]{}]*?)\n\s+\}/g, (_, x: string) => `{ ${x.replace(/\n\s+/g, ' ')} }`);
writeFileSync('data/hazir-karakterler.json', `${metin}\n`);
console.log(`${karakterler.length} plan, ${Math.round(metin.length / 1024)} kB`);
