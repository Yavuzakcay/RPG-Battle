/**
 * Kuyruk KQ4 CK1: karakter kâğıdı veri modeli (saf; çizimden bağımsız, testlenir). Değerler motorun türetmelerinden
 * (`deriveStats`, `combatantFromSheet`, `carryLoad`) gelir; yeni kural yok. Adlar İngilizce, açıklamalar Türkçe (SD4;
 * `featureSummary` EN arayüzde mevcut davranışı verir). Boş hikâye alanı modelde yoktur.
 */
import { classesOf } from '../../rules/mcHook';
import { sheetClassName } from '../../ui/classLabel';
import { classes, getRace, items, spells as allSpells, aciklamaOf, weapons } from '../../data';
import srdSpecies from '../../../data/srd/species.json';
import { ABILITIES, type Ability } from '../../rules/abilities';
import { deriveStats, finalScores, expertSkills, proficientSkills, sheetArmorProficient, type CharacterSheet } from '../../rules/stats';
import { SKILLS, SKILL_IDS, skillBonus, type Skill } from '../../rules/skills';
import { backgroundOf } from '../../rules/backgrounds';
import { gainedFeatures } from '../../rules/classFeatures';
import { findSubclass, subclassMissing, textOf } from '../../rules/subclasses';
import { lineageName, lineageOf } from '../../rules/lineage';
import { carryLoad, type CarryRule } from '../../rules/carry';
import { combatantFromSheet, defaultRuleVersion } from '../../battle/create';
import { kartSecenekleri } from '../../battle/weapons';
import { acElDurumu, acElGuncel } from '../../battle/glarginCore';
import type { BattleState } from '../../battle/types';
import { acElMetni } from '../../ui/acElMetni';
import { acikAltSiniflar, esyaSahibi } from '../../rules/altSinifEsya';
import { kusanilanlar } from '../../rules/kusanma';
import { gorunenKusam, silahAdi } from '../../ui/esyaGorunumu';
import { yadigarMetni, yadigarOf } from '../../ui/yadigar';
import { kaliciOzellik } from '../../battle/boyutSurum';
import { featureSummary } from '../../ui/descriptions';
import { hasarAdi } from '../../ui/equipmentText';
import { menzilMetni } from '../../ui/kusanmaMetni';
import { savastaki } from '../../rules/silahKarti';
import { silahEsyasi, silahTabani } from '../../rules/silahKimlik';
import { saldiriTurAdi } from '../../rules/turAdi';
import { spellComponents } from '../../rules/spellComponents';
import { alignmentOf, labelOf } from '../../rules/alignment';
import { filledStory, type StoryField } from '../../rules/story';
import type { SavedCharacter } from '../../rules/builder';
import { currentStatus } from '../../rules/characterRest';
import { yurtMetni } from '../../battle/biyom';
import { hasHeroic } from '../../rules/heroicInspiration';
import type { Lang } from '../../i18n/strings';

export interface SheetModel {
  name: string; race: string; /** Görev ZEMIN-SRD: ırkının yurdu (tek satır). */ yurt: string | null; klass: string; subclass: string | null; level: number; background: string | null; tokenSrc: string | null;
  scores: Array<{ ability: Ability; score: number; mod: number }>;
  proficiency: number; ac: number; maxHp: number; speed: number; initiative: number; passivePerception: number;
  saves: Array<{ ability: Ability; bonus: number; proficient: boolean }>;
  skills: Array<{ skill: Skill; name: string; bonus: number; proficient: boolean; expertise: boolean }>;
  attacks: Array<{ /** Görünen adı (yadigâr silahında kendi adı). */ name: string; attack: number; damage: string; type: string; /** Tür adı (kendi adı olan eşyada; yadigâr adıyla görünen silahta gerçek adı), erişim ve menzil. */ menzil: string }>;
  features: Array<{ name: string; level: number; text: string; from: 'class' | 'subclass' | 'species' }>;
  spells: null | { dc: number | null; attack: number | null; slots: number[]; groups: Array<{ level: number; list: Array<{ name: string; comps: string }> }> };
  gear: { armor: string; /** Kalkanın adı (yoksa boş). */ shield: string; weapons: string[]; items: string[]; /** Alt sınıf eşyaları (adları). */ relics: string[]; weight: number; capacity: number;
    /** Zırh ve kalkan eğitimi (sınıf + alt sınıf; KUCUK-MOTOR 3). */ training: Array<'light' | 'medium' | 'heavy' | 'shield'> };
  alignment: string | null;
  /** Görev HEROIC-INSPIRATION-TAM: kayıtlı (ya da dinlenmiş) durumda Heroic Inspiration var mı. */
  heroic: boolean;
  story: Array<{ field: StoryField; text: string }>;
  missing: string[];
}

const sign = (n: number): string => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);
export { sign as signed };

export function sheetModel(c: SavedCharacter, lang: Lang, opts: { carryRule?: CarryRule; alignmentOn?: boolean } = {}): SheetModel {
  const sheet: CharacterSheet = c.sheet;
  const missing: string[] = [];
  const d = deriveStats(sheet);
  const scores = finalScores(sheet);
  // Görev MC5: çoklu sınıfta "Fighter 3 · Wizard 2".
  const klass = sheetClassName(sheet);
  let race = sheet.raceId;
  try { race = getRace(sheet.raceId).name; } catch { missing.push(sheet.raceId); }
  const lin = (() => { try { return lineageOf(sheet); } catch { return undefined; } })();
  if (lin) race = `${race} (${lineageName(lin, lang === 'en' ? 'en' : 'tr')})`;
  // Alt sınıf (dış içerik yüklü değilse "içerik eksik": çökme yok).
  let subclass: string | null = null;
  if (sheet.subclassId) {
    const sub = findSubclass(sheet.classId, sheet.subclassId);
    if (sub) subclass = textOf(sub.name, lang === 'en' ? 'en' : 'tr');
    else if (subclassMissing(sheet.classId, sheet.subclassId)) { subclass = sheet.subclassId; missing.push(sheet.subclassId); }
  }
  // Görev BECERI-SRD (D15): bonus savaştaki ortak yoldan (`skillBonus`: yetkin olunmayan beceride Jack of All Trades); yetkinlik
  // alt sınıf ve çoklu sınıf becerileri dahil (`proficientSkills`), alt soy eki yetkinlik sayılmaz.
  const prof = new Set(proficientSkills(sheet));
  const exp = new Set(expertSkills(sheet));
  const skills = SKILL_IDS.map((s) => ({ skill: s, name: SKILLS[s].name, bonus: skillBonus(d, s), proficient: prof.has(s), expertise: exp.has(s) }));
  const passive = 10 + skillBonus(d, 'perception');
  // Silah satırları: savaşçının saldırı seçenekleri (aynı hesap: yeterlilik, yetenek, büyülü bonus).
  let attacks: SheetModel['attacks'] = [];
  const sahip = esyaSahibi(sheet), kusam = kusanilanlar(sheet);
  try {
    const cb = combatantFromSheet(sheet, { id: 'sheet', ownerId: 'sheet' });
    // GLARGIN-MIDE: Aç El zarı o anki ellere göre, nedeniyle.
    const durum = { kuralSurumu: defaultRuleVersion() } as BattleState;
    const liste = kartSecenekleri(cb.weaponOptions).filter((o) => !o.spell && o.weaponId !== 'improvised');
    attacks = liste.map((o) => {
      // Fırlatılıp dönen eşya silahının (`silahFirlat`) atışı savaş başında eklenir: menzili yakın satırda.
      const it = items.find((x) => x.id === silahEsyasi(o.weaponId)), k = it && savastaki(it, weapons.find((w) => w.id === silahTabani(o.weaponId ?? ''))?.name ?? '');
      const ek = !o.range && k?.menzil && !liste.some((x) => x.weaponId === o.weaponId && x.range) ? k : null;
      const menzil = menzilMetni({ erisimFt: o.range ? [] : [o.reachFt ?? 5], menzil: o.range ?? ek?.menzil ?? null, doner: !!(o.returns || o.bumerang || ek?.doner) });
      const name = silahAdi(sahip, o.label), gercek = name === o.label ? saldiriTurAdi(o.weaponId) : o.label.replace(/ \(.*$/, '');
      const el = acElDurumu(durum, cb, o);
      return { name, attack: o.attackBonus, damage: acElGuncel(durum, cb, o).damage, type: hasarAdi(o.damageType ?? ''), menzil: [gercek, menzil, el ? acElMetni(el) : ''].filter(Boolean).join(' · ') };
    });
  } catch { /* sınıf verisi yüklü değil: silah satırı yok */ }
  // Özellikler: sınıf/alt sınıf (ad İngilizce, açıklama Türkçe) + tür özellikleri.
  const features: SheetModel['features'] = [];
  try {
    // Görev MC5: çoklu sınıfta her sınıfın özellikleri kendi seviyesiyle.
    for (const e of classesOf(sheet)) {
      for (const f of gainedFeatures(e.classId, e.level, e.subclassId)) {
        features.push({ name: f.name, level: f.level, from: f.from, text: featureSummary(f, e.classId, e.subclassId, lang) });
      }
      const k = kaliciOzellik(e.classId, e.level, lang);
      if (k) features.push({ name: k.ad, level: k.seviye, from: 'class', text: k.metin });
    }
  } catch { /* ilerleme verisi yok */ }
  // Tür özellikleri (SRD tür kaydı; açıklama dile göre `aciklamalar-tr.json` / `aciklamalar-en.json` `tur`).
  try {
    const sp = srdSpecies.species.find((x) => x.id === sheet.raceId);
    for (const tr of sp?.traits ?? []) features.push({ name: tr.name, level: 1, from: 'species', text: aciklamaOf('tur', `${sheet.raceId}/${tr.id}`, lang) ?? '' });
  } catch { /* tür verisi yok */ }
  // Büyüler: seviye gruplarına.
  const known = [...new Set([...(sheet.spellNames ?? [])])];
  const groups = new Map<number, Array<{ name: string; comps: string }>>();
  for (const n of known) {
    const sp = allSpells.find((x) => x.name === n);
    const lv = sp?.level ?? 0;
    const cm = sp ? spellComponents(sp) : null;
    const comps = cm ? `${cm.v ? 'V' : ''}${cm.s ? 'S' : ''}${cm.m ? 'M' : ''}` : '';
    groups.set(lv, [...(groups.get(lv) ?? []), { name: n, comps }]);
  }
  const hasSlots = d.spellSlots.some((x) => x > 0);
  const spellsBlock = known.length || hasSlots || d.spellSaveDc !== null
    ? { dc: d.spellSaveDc, attack: d.spellAttack, slots: d.spellSlots, groups: [...groups].sort((a, b) => a[0] - b[0]).map(([level, list]) => ({ level, list })) } : null;
  const load = carryLoad(sheet, opts.carryRule ?? 'srd');
  const bg = backgroundOf(sheet);
  const a = opts.alignmentOn && c.hizalanma && !c.hizalanma.gizli ? labelOf(alignmentOf(c.hizalanma), lang === 'en' ? 'en' : 'tr') : null;
  return {
    name: sheet.name, race, yurt: yurtMetni(sheet.raceId, lin?.id)?.[lang === 'en' ? 'en' : 'tr'] ?? null, klass, subclass, level: sheet.level, background: bg ? (typeof bg.name === 'string' ? bg.name : bg.name[lang === 'en' ? 'en' : 'tr']) : null, tokenSrc: null,
    scores: ABILITIES.map((ab) => ({ ability: ab, score: scores[ab], mod: d.modifiers[ab] })),
    proficiency: d.proficiency, ac: d.ac, maxHp: d.maxHp, speed: d.speed, initiative: d.initiative, passivePerception: passive,
    saves: ABILITIES.map((ab) => ({ ability: ab, bonus: d.saves[ab], proficient: d.saveProficiencies.includes(ab) })),
    skills, attacks, features, spells: spellsBlock,
    gear: { ...kusam, ...gorunenKusam(sahip, kusam), relics: acikAltSiniflar(sheet).flatMap((e) => { const k = yadigarOf(e.classId, e.subclassId); return k ? [k.subclassRelic, ...(k.ek ?? [])].map((o) => yadigarMetni(o).ad) : []; }), weight: load.weight, capacity: load.capacity,
      training: (['light', 'medium', 'heavy', 'shield'] as const).filter((x) => sheetArmorProficient(sheet, x)) },
    alignment: a, heroic: (() => { try { return hasHeroic(currentStatus(sheet, c.status)); } catch { return false; } })(), story: filledStory(c.hikaye).map(([field, text]) => ({ field, text })), missing,
  };
}
