/**
 * Seviyeye bağlı sınıf özelliği motoru (Görev N). Hangi özelliğin hangi seviyede geldiği SRD tablosundan
 * (`data/srd/progression.json`), ne yaptığı `data/class-features.json`'dan okunur; kodda sınıf adıyla koşul yok.
 * Özellik türleri: pasif sayı (Extra Attack, Sneak Attack zarı, hız, Unarmored Defense, uzmanlık), kaynak
 * (kullanım sayısı + yenilenme), eylem, bonus eylem, tepki ve eylemsiz (Action Surge).
 * Saf fonksiyonlar; veri `loadClassData()` ile yüklenmiş olmalı.
 */
import featureIdTraits from '../../data/ozellik-isaret.json';
import { classData, getProgression, type FeatureAlternative, type FeatureEffect, type FeatureMechanic, type FocusAction, type ReactionMechanic, type ResourceDef, type SubclassFeatureDef, type Weapon } from '../data';
import type { Ability } from './abilities';
import { defaultSubclassId, findSubclass, subclassMechanic, visibleSubclasses } from './subclasses';

export interface GainedFeature {
  /** `sınıf:özellik` ya da `sınıf/altsınıf:özellik`. */
  key: string;
  id: string;
  name: string;
  level: number;
  from: 'class' | 'subclass';
  mechanic?: FeatureMechanic;
}

/** Yapı taşı özellikleri (seçim ya da başka bir yerde ele alınanlar): eksik sayılmaz. */
const STRUCTURAL = new Set(['ability-score-improvement', 'epic-boon', 'subclass-feature']);

/** Sınıfın alt sınıfları (Görev E1: jenerik şema; Görev AS2: oyunun kendi + dış paket, tek liste). */
export function subclassesOf(classId: string) {
  return visibleSubclasses(classId);
}
/**
 * Eski kayıtlarda boş kalan alt sınıfa atanacak alt sınıf (Görev AS2: `data/alt-sinif-gorunum.json` `varsayilan`; eskiden
 * SRD'deki tek alt sınıf, kimlikler aynı, artık dış pakette). Motor bunu varsaymaz.
 */
const FEATURE_ID_TRAITS = featureIdTraits.isaretler;
const FEATURE_ATTUNE: Record<string, number | undefined> = featureIdTraits.uyumHakki;
/** Görev HARIS-ESYA: bu sınıf seviyesinde kazanılmış özelliklerin verdiği en yüksek uyum hakkı (yoksa 0; Thief 13 Use Magic Device 4). */
export function attuneSlots(classId: string, level: number, subclassId?: string): number {
  return gainedFeatures(classId, level, subclassId).reduce((n, f) => Math.max(n, FEATURE_ATTUNE[f.id] ?? 0), 0);
}
export const defaultSubclass = (classId: string): string | undefined => defaultSubclassId(classId);
/** Alt sınıfın seçildiği seviye (SRD: 3). */
export const subclassLevel = (classId: string): number | null => getProgression(classId).subclassLevel;

/**
 * Bu seviyeye dek kazanılan özellikler (sınıf + alt sınıf), seviye sırasıyla; aynı özellik bir kez (en düşük seviyesi).
 * Alt sınıf seçilmemişse alt sınıf özelliği yok (Görev P-Paladin: varsayılan alt sınıf kaldırıldı).
 */
export function gainedFeatures(classId: string, level: number, subclassId?: string): GainedFeature[] {
  const p = getProgression(classId);
  const out: GainedFeature[] = [];
  const seen = new Set<string>();
  for (const row of p.rows) {
    if (row.level > level) break;
    for (const f of row.features) {
      if (STRUCTURAL.has(f.id) || f.id === `${classId}-subclass`) continue;
      const key = `${classId}:${f.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ key, id: f.id, name: f.name.replace(/\s*\(.*\)$/, ''), level: row.level, from: 'class', mechanic: classData.mechanics.features[key] });
    }
  }
  // Alt sınıf (Görev E1: jenerik şemadan; dış içerik dahil). Etkin seviye max(özellik seviyesi, alt sınıf seviyesi):
  // alt sınıf 3. seviyede seçilir, daha önceki seviyedeki özellikler 3'te birlikte açılır. Silinmiş içerik: özellik yok.
  const sub = findSubclass(classId, subclassId);
  if (sub && p.subclassLevel !== null && level >= p.subclassLevel) {
    for (const f of sub.features) {
      const at = Math.max(f.level, p.subclassLevel);
      if (at > level) continue;
      const key = `${classId}/${sub.id}:${f.id}`;
      // Görev B93: paket metni hikâye olup motorun veriyle uyguladığı alt sınıf özelliği (`data/class-features.json` anahtarı).
      out.push({ key, id: f.id, name: f.name.en, level: at, from: 'subclass', mechanic: classData.mechanics.features[key] ?? packMechanic(f, at) });
    }
    // Kuyruk K48: alt sınıfın yerini aldığı sınıf özellikleri (Karadul: Wild Shape) ve onların kaynakları düşer.
    if (sub.replaces?.length) return out.filter((f) => !sub.replaces?.includes(f.key)).sort((a, b) => a.level - b.level);
  }
  return out.sort((a, b) => a.level - b.level);
}

/**
 * Görev P0: ek paket ilkelli özelliğin mekaniği: `effect` aynen; ilkeller varsa durum (çalışır → ok, kısmi → partial) ve
 * `buyuVer` ilkelinin büyüleri her an hazır (`alwaysPrepared`, özelliğin etkin seviyesinden). Etkiler savaşta
 * `src/battle/paket/` yorumlayıcısında; burada yalnız sınıf kiti ve tamlık uyarısı.
 */
function packMechanic(f: SubclassFeatureDef, at: number): FeatureMechanic | undefined {
  const prims = f.ilkeller ?? [];
  // Kuyruk P12: ilkelsiz hikâye özelliği "Hikâye" etiketiyle (savaş dışı; eksik sayılmaz).
  if (!prims.length) return f.effect ?? (f.status === 'hikaye' ? { type: 'passive', status: 'none', story: true } : undefined);
  const names = prims.filter((p) => p.tur === 'buyuVer').flatMap((p) => (Array.isArray(p.buyular) ? p.buyular as string[] : []));
  const base: FeatureMechanic = f.effect ?? { type: 'passive', status: f.status === 'calisir' ? 'ok' : 'partial' };
  return names.length ? { ...base, alwaysPrepared: { ...base.alwaysPrepared, [String(at)]: [...(base.alwaysPrepared?.[String(at)] ?? []), ...names] } } : base;
}

/** SRD tablosundaki değer (o seviyenin satırı). */
export function tableValue(classId: string, level: number, column: string): number | string | null {
  const row = getProgression(classId).rows.find((r) => r.level === Math.min(20, Math.max(1, level)));
  return row?.values[column] ?? null;
}

/** Tablo değerinden sayı: "3d6" → 3, "+10 ft." → 10, sayı olduğu gibi, yok → 0. */
function numberOf(v: number | string | null): number {
  if (typeof v === 'number') return v;
  if (typeof v !== 'string') return 0;
  const dice = /^(\d+)d\d+$/.exec(v);
  if (dice) return Number(dice[1]);
  const n = /[+-]?\d+/.exec(v);
  return n ? Number(n[0]) : 0;
}

/** Özelliğin sayısal değeri: sabit, tablo sütunu ya da 0. */
function valueOf(m: FeatureMechanic, classId: string, level: number): number {
  if (m.value !== undefined) return m.value;
  if (m.column) return numberOf(tableValue(classId, level, m.column));
  return 0;
}

/** Bu seviyede birden çok kez kazanılan özelliğin sayısı (Expertise 1 ve 6 → 2). */
function timesGained(classId: string, level: number, featureId: string): number {
  return getProgression(classId).rows.filter((r) => r.level <= level && r.features.some((f) => f.id === featureId)).length;
}

export interface ArmorState { type: 'none' | 'light' | 'medium' | 'heavy'; shield: boolean }

/** Sınıf özelliklerinin pasif sayıları ve eylem seçenekleri (karakter ve savaşçı kurulurken). */
export interface ClassKit {
  features: GainedFeature[];
  /** Görev F: pasif işaretler (veriden `trait`; seçenekli özelliklerde seçilen). */
  traits: string[];
  /** Görev F: kritik vuruş eşiği (Improved/Superior Critical; 20 normal). */
  critOn: number;
  /** Görev F: ek save yetkinlikleri (Slippery Mind). */
  saveProficiencies: Ability[];
  /** Attack eylemindeki saldırı sayısı (Extra Attack). */
  attacksPerAction: number;
  /** Bonus eylemle yapılabilenler (Cunning Action). */
  bonusActions: Array<'dash' | 'disengage' | 'hide'>;
  /** Sneak Attack zar sayısı (d6). */
  sneakAttackDice: number;
  /** Uzmanlık hakkı (Expertise): seçilebilecek beceri sayısı. */
  expertise: number;
  /** Kuyruk 19: sınıf özelliğinden yetenek artışı (Primal Champion, Body and Mind). */
  scoreBonus: Array<{ abilities: Ability[]; value: number; max: number }>;
  /** Kuyruk 19: yalnızca belirli becerilerde seçilebilen uzmanlık hakları (Scholar). */
  expertiseLimited: Array<{ count: number; skills: string[] }>;
  /** Zırhsız AC'ye eklenen yetenekler (Unarmored Defense); null: yok. */
  unarmoredDefense: { abilities: Ability[]; shield: boolean } | null;
  /** Görev UC-ALT-SINIF (Glargin Aç El): DEX'li silahsız vuruşun zarı (yoksa yazılmaz). */
  /** `zar`: bu seviyede elde silah/kalkan varken (229+; eskiden sabit). */
  acEl?: { zar: string };
  /** Feat seçme yuvaları (Fighting Style). */
  featSlots: Array<{ level: number; category: string; feature: string }>;
  /** Weapon Mastery: mastery'si kullanılabilen silah sayısı, yalnızca yakın dövüş mü, uzun dinlenmede kaçı değişir. */
  weaponMastery: { count: number; melee: boolean; swap: number | 'all'; feature: string } | null;
  /** Rage: direnç türleri, hasar bonusu (SRD tablosu), STR avantajı; yoksa null. */
  rage: { resist: string[]; damage: number; strAdvantage: boolean } | null;
  /** Avantajlı kurtarma zarları (Danger Sense: DEX; Incapacitated değilken). */
  saveAdvantages: Ability[];
  /** Reckless Attack kullanılabilir. */
  reckless: boolean;
  /** Frenzy (Berserker): Rage + Reckless iken ilk isabete Rage hasarı kadar d6. */
  frenzy: boolean;
  /** Ek sınıf becerisi sayısı (Primal Knowledge). */
  extraClassSkills: number;
  /** Rage sürerken STR ile yapılabilen beceriler (Primal Knowledge). */
  primalSkills: string[];
  /** Her zaman hazır büyüler (Divine Smite, yemin büyüleri); hazır büyü sayısına girmez. */
  alwaysPrepared: string[];
  /** Savaşta `use_feature` ile kullanılan özellikler (Lay On Hands, Sacred Weapon). */
  usable: Array<{ key: string; name: string; type: 'action' | 'bonus' | 'free'; resource?: string; when?: 'attackAction'; effect: FeatureEffect }>;
  /** featSlot'larda feat yerine seçilebilen seçenekler (Blessed Warrior): yuva seviyesiyle. */
  slotAlternatives: Array<FeatureAlternative & { level: number; feature: string }>;
  /** Martial Arts (Görev P-Monk): zar (SRD sütunu), Monk silahları, bonus Unarmed Strike. */
  martialArts: { die: string; simpleMelee: boolean; martialLight: boolean; bonusStrike: boolean } | null;
  /** Focus ile yapılan bonus eylemler ve harcadıkları kaynak. */
  focusActions: Array<FocusAction & { resource: string }>;
  /** Uncanny Metabolism: doldurulan kaynak, iyileşme zarı (+ seviye), kullanım kaynağı. */
  metabolism: { refill: string; die: string; resource: string } | null;
  /** Deflect Attacks: zar ve türler (+ DEX + seviye). */
  deflect: NonNullable<FeatureMechanic['deflect']> | null;
  /** Slow Fall: düşme hasarından düşülen. */
  fallReduction: number;
  /** Stunning Strike: kaynak, save, DC yeteneği, durum. */
  stunning: { resource: string; save: Ability; dcAbility: Ability; condition: string } | null;
  /** Open Hand Technique seçenekleri. */
  openHand: Array<'addle' | 'push' | 'topple'>;
  /** Tepkiler (Görev R1): özellik kimliği (SRD), adı ve mekaniği. */
  reactions: Array<ReactionMechanic & { id: string; name: string }>;
  /** Görev SORCERER: Metamagic seçenek sayısı ve bedelleri; seviye başına ek HP; seçenekten gelen dirençler. */
  metamagic: { count: number; costs: Record<string, number> } | null;
  hpPerLevel: number;
  resist: string[];
  /** Görev A5: her turda ek bonus eylem sayısı. */
  extraBonus: number;
}

/**
 * Görev CLERIC: seçenekli özelliklerden gelen eğitim (Divine Order: Protector → Heavy armor ve Martial silahlar;
 * Thaumaturge → ek cantrip). Seçilen ya da varsayılan seçenek; sınıfın bütün seçenekli özellikleri taranır.
 */
/**
 * Kuyruk P11 (ek paket `yetkinlik` ilkeli): alt sınıfın verdiği zırh/kalkan ve silah eğitimi (oluşturucu ve savaş;
 * özelliğin etkin seviyesinden). Paketsiz alt sınıfta boş.
 */
export interface PaketEgitimi { armor: string[]; martialWeapons: boolean; /** Finesse özellikli yakın dövüş harp silahları. */ cevikHarp: boolean; /** Adıyla yetkin olunan silahlar (`data/weapons.json` kimlikleri). */ silahlar: string[]; /** Bunlardan Monk silahı sayılanlar. */ monkSilahlari: string[] }
export function packTraining(classId: string, who?: { subclassId?: string; level?: number; silahEgitimiEski?: true; uc229Eski?: true }): PaketEgitimi {
  const out: PaketEgitimi = { armor: [], martialWeapons: false, cevikHarp: false, silahlar: [], monkSilahlari: [] };
  const sub = who?.subclassId ? findSubclass(classId, who.subclassId) : undefined;
  if (!sub) return out;
  const p = getProgression(classId);
  for (const f of sub.features) {
    if (Math.max(f.level, p.subclassLevel ?? 3) > (who?.level ?? 1)) continue;
    // GLARGIN-MIDE (229+, Dans Koleji): özelliğin kendi Finesse harp silahı yetkinliği.
    if (f.effect?.cevikHarp && !who?.uc229Eski) out.cevikHarp = true;
    for (const q of f.ilkeller ?? []) {
      if (q.tur !== 'yetkinlik') continue;
      const z = Array.isArray(q.zirhlar) ? q.zirhlar as string[] : [];
      out.armor.push(...z.map((x) => ({ hafif: 'light', orta: 'medium', agir: 'heavy', kalkan: 'shield' } as Record<string, string>)[x] ?? x));
      out.martialWeapons ||= Array.isArray(q.silahlar) && (q.silahlar as string[]).includes('harp');
      // ALT-SINIF-ESYA (216): 215 ve altında kurulan savaşçıda yok.
      if (who?.silahEgitimiEski) continue;
      out.cevikHarp ||= Array.isArray(q.silahlar) && (q.silahlar as string[]).includes('cevikHarp');
      const ad = Array.isArray(q.silahKimlikleri) ? q.silahKimlikleri as string[] : [];
      out.silahlar.push(...ad);
      if (q.monkSilahi === true) out.monkSilahlari.push(...ad);
    }
  }
  return out;
}

/** Paketin eğitimi bu silahı kapsıyor mu. */
export const paketSilahi = (e: PaketEgitimi, w: Pick<Weapon, 'id' | 'category' | 'ranged' | 'finesse'>): boolean => e.martialWeapons || (e.cevikHarp && w.category === 'martial' && !w.ranged && !!w.finesse) || e.silahlar.includes(w.id);

/** KUCUK-MOTOR 2 (paket `yetkinlik.kontrolEki`): alt sınıfın bir yeteneğin bütün beceri kontrollerine eklediği yetenek (Peri Cazibesi: CHA'ya WIS). */
export function packCheckAdds(classId: string, who: { subclassId?: string; level: number }): Array<{ yetenek: string; ek: string }> {
  const sub = who.subclassId ? findSubclass(classId, who.subclassId) : undefined;
  if (!sub) return [];
  const ilk = getProgression(classId).subclassLevel ?? 3;
  return sub.features.filter((f) => Math.max(f.level, ilk) <= who.level).flatMap((f) => (f.ilkeller ?? []).flatMap((q) => (q.tur === 'yetkinlik' && q.kontrolEki ? [q.kontrolEki as { yetenek: string; ek: string }] : [])));
}

export function optionTraining(classId: string, choices: Record<string, string> = {}): { armor: string[]; martialWeapons: boolean; cantrips: number } {
  const out = { armor: [] as string[], martialWeapons: false, cantrips: 0 };
  for (const [key, m] of Object.entries(classData.mechanics.features)) {
    if (!key.startsWith(`${classId}:`) || !m.options) continue;
    const pick = m.options.find((o) => o.id === choices[key]) ?? m.options.find((o) => o.id === m.default) ?? m.options[0];
    if (!pick) continue;
    out.armor.push(...(pick.armor ?? []));
    out.martialWeapons ||= pick.martialWeapons === true;
    out.cantrips += pick.cantrips ?? 0;
  }
  return out;
}

export function classKit(classId: string, level: number, subclassId?: string, choices: Record<string, string> = {}, eski229 = false): ClassKit {
  const features = gainedFeatures(classId, level, subclassId);
  const kit: ClassKit = { features, traits: [], critOn: 20, saveProficiencies: [], attacksPerAction: 1, bonusActions: [], sneakAttackDice: 0, expertise: 0, unarmoredDefense: null, featSlots: [], weaponMastery: null,
    rage: null, saveAdvantages: [], reckless: false, frenzy: false, extraClassSkills: 0, primalSkills: [], alwaysPrepared: [], usable: [], slotAlternatives: [], expertiseLimited: [], scoreBonus: [],
    martialArts: null, focusActions: [], metabolism: null, deflect: null, fallReduction: 0, stunning: null, openHand: [], reactions: [],
    metamagic: null, hpPerLevel: 0, resist: [], extraBonus: 0 };
  let ward: string | undefined;
  for (const f of features) {
    const m = f.mechanic;
    if (!m || m.status === 'missing' || (eski229 && m.yeni229)) continue;
    // Görev F: pasif işaretler, seçenekli özellikler (seçilen ya da varsayılan), kritik eşiği, ek save yetkinliği.
    if (m.trait && m.status !== 'none' && !kit.traits.includes(m.trait)) kit.traits.push(m.trait);
    // Kuyruk 19: bir özellik birden çok işaret verebilir (Archdruid: Evergreen Wild Shape + Nature Magician).
    for (const x of m.traits ?? []) if (m.status !== 'none' && !kit.traits.includes(x)) kit.traits.push(x);
    // Görev B95-B: özellik kimliğinden ek işaret (`data/ozellik-isaret.json`; etkisi kural sürümüyle kapılı).
    const idTrait = (FEATURE_ID_TRAITS as Record<string, string | undefined>)[f.key.split(':').pop() ?? ''];
    if (idTrait && m.status !== 'none' && !kit.traits.includes(idTrait)) kit.traits.push(idTrait);
    if (m.options && m.status !== 'none') {
      const pick = m.options.find((o) => o.id === choices[f.key]) ?? m.options.find((o) => o.id === m.default) ?? m.options[0];
      if (pick?.trait && !kit.traits.includes(pick.trait)) kit.traits.push(pick.trait);
      for (const r of pick?.resist ?? []) if (!kit.resist.includes(r)) kit.resist.push(r);
      for (const [l, names] of Object.entries(pick?.alwaysPrepared ?? {})) {
        if (level >= Number(l)) for (const n of names) if (!kit.alwaysPrepared.includes(n)) kit.alwaysPrepared.push(n);
      }
      if (pick?.ward) ward = pick.ward;
    }
    if (m.metamagic && m.status !== 'none') {
      const count = Math.max(0, ...Object.entries(m.metamagic.counts).filter(([l]) => level >= Number(l)).map(([, n]) => n));
      kit.metamagic = { count, costs: m.metamagic.costs };
    }
    // Görev UC-ALT-SINIF: Aç El (silahsız vuruş, iki saldırı, zırhsız AC) tek özellikte.
    if (m.acEl && m.status !== 'none') {
      const elde = Object.entries(m.acEl.silahli ?? {}).filter(([l]) => level >= Number(l)).sort((a, b) => Number(b[0]) - Number(a[0]))[0]?.[1];
      kit.acEl = { zar: (eski229 ? undefined : elde) ?? m.acEl.zar };
      kit.attacksPerAction = Math.max(kit.attacksPerAction, ...Object.entries(m.acEl.saldiri).filter(([l]) => level >= Number(l)).map(([, n]) => n));
      kit.unarmoredDefense = { abilities: m.acEl.zirhsizAc, shield: true };
    }
    if (m.hpPerLevel && m.status !== 'none') kit.hpPerLevel += m.hpPerLevel;
    if (m.stat === 'critOn' && m.value) kit.critOn = Math.min(kit.critOn, m.value);
    if (m.stat === 'extraBonusActions' && m.status !== 'none') kit.extraBonus += m.value ?? 1;
    if (m.stat === 'saveProficiency') for (const a of m.abilities ?? []) if (!kit.saveProficiencies.includes(a)) kit.saveProficiencies.push(a);
    if (m.stat === 'attacksPerAction') kit.attacksPerAction = Math.max(kit.attacksPerAction, valueOf(m, classId, level));
    if (m.stat === 'sneakAttackDice') kit.sneakAttackDice = valueOf(m, classId, level);
    // Sınıf tablosunda birden çok kez gelen özellik (Expertise 1 ve 6); alt sınıf özelliği bir kez (Görev E1).
    if (m.stat === 'scoreBonus' && m.abilities?.length) kit.scoreBonus.push({ abilities: m.abilities, value: m.value ?? 0, max: m.max ?? 20 });
    if (m.stat === 'expertise') {
      const n = valueOf(m, classId, level) * (f.from === 'subclass' ? 1 : timesGained(classId, level, f.id));
      kit.expertise += n;
      if (m.skills?.length) kit.expertiseLimited.push({ count: n, skills: m.skills });
    }
    if (m.stat === 'unarmoredDefense') kit.unarmoredDefense = { abilities: m.abilities ?? [], shield: m.shield ?? true };
    if (m.stat === 'featSlot' && m.category) kit.featSlots.push({ level: f.level, category: m.category, feature: f.key });
    for (const alt of m.alternatives ?? []) kit.slotAlternatives.push({ ...alt, level: f.level, feature: f.key });
    for (const [l, names] of Object.entries(m.alwaysPrepared ?? {})) {
      if (level >= Number(l)) for (const n of names) if (!kit.alwaysPrepared.includes(n)) kit.alwaysPrepared.push(n);
    }
    if (m.effect && (m.type === 'action' || m.type === 'bonus' || m.type === 'free') && (m.status === 'ok' || m.status === 'partial')) {
      // Görev BARD: zar boyutu SRD tablosunun sütunundan (Bardic Die: D6 → 1d6).
      const effect: FeatureEffect = m.effect.kind === 'inspire' && m.column ? { ...m.effect, die: `1${String(tableValue(classId, level, m.column) ?? 'd6').toLowerCase()}` } : m.effect;
      kit.usable.push({ key: f.key, name: f.name, type: m.type, ...(m.resource ? { resource: m.resource } : {}),
        ...(m.when === 'attackAction' ? { when: 'attackAction' as const } : {}), effect });
    }
    for (const a of m.actions ?? []) {
      if (m.status === 'ok' || m.status === 'partial') kit.usable.push({ key: `${f.key}/${a.id}`, name: a.name, type: a.type, ...(m.resource ? { resource: m.resource } : {}), effect: a.effect });
    }
    if (m.rage) {
      kit.rage = { resist: m.rage.resist, damage: numberOf(tableValue(classId, level, m.rage.damageColumn)), strAdvantage: m.rage.strAdvantage === true };
    }
    if (m.stat === 'saveAdvantage') for (const a of m.abilities ?? []) if (!kit.saveAdvantages.includes(a)) kit.saveAdvantages.push(a);
    if (m.command === 'reckless') kit.reckless = true;
    if (m.stat === 'frenzy') kit.frenzy = true;
    if (m.stat === 'classSkills') {
      kit.extraClassSkills += valueOf(m, classId, level);
      for (const sk of m.skills ?? []) if (!kit.primalSkills.includes(sk)) kit.primalSkills.push(sk);
    }
    if (m.stat === 'weaponMastery') {
      kit.weaponMastery = { count: valueOf(m, classId, level), melee: m.melee === true, swap: m.swap ?? 'all', feature: f.key };
    }
    for (const g of m.grants ?? []) if (!kit.bonusActions.includes(g)) kit.bonusActions.push(g);
    // Monk (Görev P-Monk; veriden).
    if (m.martialArts) kit.martialArts = { die: String(tableValue(classId, level, m.column ?? '') ?? '1d4'), ...m.martialArts };
    if (m.focusActions && m.resource) for (const a of m.focusActions) kit.focusActions.push({ ...a, resource: m.resource });
    if (m.metabolism && m.resource) kit.metabolism = { refill: m.metabolism.refill, die: String(tableValue(classId, level, m.metabolism.dieColumn) ?? '1d4'), resource: m.resource };
    if (m.deflect) kit.deflect = m.deflect;
    if (m.fallReduction) kit.fallReduction = m.fallReduction * level;
    if (m.stunningStrike && m.resource) kit.stunning = { resource: m.resource, ...m.stunningStrike };
    if (m.openHand) kit.openHand = m.openHand;
    if (m.reaction && m.status !== 'none') kit.reactions.push({ ...m.reaction, id: f.key, name: f.name });
  }
  // Görev DRUID: Nature's Ward: seçilen arazinin direnci.
  if (ward && kit.traits.includes('natures-ward') && !kit.resist.includes(ward)) kit.resist.push(ward);
  return kit;
}

/** Zırha göre hız artışı (Fast Movement, Unarmored Movement). */
export function speedBonus(classId: string, level: number, armor: ArmorState, subclassId?: string): number {
  let bonus = 0;
  for (const f of gainedFeatures(classId, level, subclassId)) {
    const m = f.mechanic;
    if (!m || m.status === 'missing' || m.stat !== 'speed') continue;
    if (m.when === 'noHeavyArmor' && armor.type === 'heavy') continue;
    if (m.when === 'noArmorNoShield' && (armor.type !== 'none' || armor.shield)) continue;
    bonus += valueOf(m, classId, level);
  }
  return bonus;
}

// ------------------------------------------------------------------ kaynaklar

const featureList = (d: ResourceDef) => (Array.isArray(d.feature) ? d.feature : [d.feature]);

/** Kaynağın tanımı (Görev MC4, K6: sınıf ekli kimlik `kaynak@sınıf` aynı tanımı okur). */
export const resourceDef = (id: string): ResourceDef | undefined => classData.mechanics.resources[id]
  ?? (id.includes('@') ? classData.mechanics.resources[id.slice(0, id.indexOf('@'))] : undefined);

/** Kaynağın en çok kullanım sayısı (sınıf, seviye ve yetenek değiştiricilerine göre). */
export function resourceMax(id: string, classId: string, level: number, mods: Partial<Record<Ability, number>> = {}, raceId?: string, lineageId?: string, subclassId?: string,
  /** Yetenek puanları (`uses.abilityScore`); yoksa değiştiriciden. */ scores?: Partial<Record<Ability, number>>): number {
  const d = resourceDef(id);
  if (!d) return 0;
  // F1: feat kaynağı sınıf tablosundan değil, karakterin seçimlerinden (`featResources`).
  if (d.feat) return 0;
  // Tür kaynağı (Görev R4; Dragonborn Breath Weapon): sınıftan bağımsız, türü olan karakterde. Görev K3: soy kaynağı
  // (soy büyüleri, Giant Ancestry) yalnızca o soyda ve eşik seviyesinden.
  const has = d.race
    ? d.race === raceId && (!d.lineage || d.lineage === lineageId) && level >= (d.minLevel ?? 1)
    // Görev WARLOCK: alt sınıf özelliğinin kaynağı (Dark One's Own Luck) alt sınıf verilince.
    : gainedFeatures(classId, level, subclassId).some((f) => featureList(d).includes(f.key));
  if (!has) return 0;
  const u = d.uses;
  if (u.proficiency) return 2 + Math.floor((Math.max(1, level) - 1) / 4);
  if (u.column) return numberOf(tableValue(classId, level, u.column));
  if (u.byLevel) return Object.entries(u.byLevel).filter(([l]) => level >= Number(l)).reduce((n, [, v]) => Math.max(n, v), 0);
  if (u.perLevel) return u.perLevel * level;
  if (u.abilityMod) return Math.max(u.min ?? 0, mods[u.abilityMod] ?? 0);
  if (u.abilityScore) return scores?.[u.abilityScore] ?? 10 + 2 * (mods[u.abilityScore] ?? 0);
  return u.fixed ?? 0;
}

/** Karakterin bütün sınıf kaynakları (en çok değerleriyle); sahip olmadığı kaynak listede yok. */
export function classResources(classId: string, level: number, mods: Partial<Record<Ability, number>> = {}, raceId?: string, lineageId?: string, subclassId?: string, scores?: Partial<Record<Ability, number>>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const id of Object.keys(classData.mechanics.resources)) {
    const n = resourceMax(id, classId, level, mods, raceId, lineageId, subclassId, scores);
    if (n > 0) out[id] = n;
  }
  return out;
}

/** Kaynak savaşta bir eylemle kullanılabiliyor mu (özelliği uygulanıyor). */
export function resourceUsable(id: string): boolean {
  const d = resourceDef(id);
  if (!d || d.outOfCombat) return false;
  if (d.race || d.feat) return true;
  return featureList(d).some((k) => {
    const m = classData.mechanics.features[k] ?? subclassMechanic(k);
    return !!m && (m.status === 'ok' || m.status === 'partial');
  });
}

export type RechargeKind = 'short' | 'long' | 'turn';

/**
 * Dinlenme ya da tur başı yenilenme: her kaynak tanımındaki kurala göre ("all" hepsi, sayı o kadar), en çok
 * değerini aşmadan. `level` kısa dinlenme eşiği (`shortFrom`) için.
 */
export function rechargeResources(
  current: Record<string, number>, max: Record<string, number>, kind: RechargeKind, level: number,
  /** Görev MC4: çoklu sınıfta kaynağın sınıfının seviyesi (`shortFrom` eşiği; yoksa `level`). */ levelOf?: (id: string) => number,
): Record<string, number> {
  const out = { ...current };
  for (const [id, cap] of Object.entries(max)) {
    const d = resourceDef(id);
    const now = out[id] ?? 0;
    // Kuyruk P12: sayaç kaynağı (`depot`): uzun dinlenme başlangıç değerine; kısa dinlenme yalnız 0'daysa (tur başı yok).
    if (d?.depot !== undefined) { if (kind !== 'turn') out[id] = kind === 'long' || now === 0 ? Math.min(cap, d.depot) : now; continue; }
    const rule = d?.recharge[kind];
    if (rule === undefined) continue;
    if (kind === 'short' && d?.recharge.shortFrom !== undefined && (levelOf ? levelOf(id) : level) < d.recharge.shortFrom) continue;
    out[id] = rule === 'all' ? cap : Math.min(cap, now + rule);
  }
  return out;
}

/** Kuyruk P12: sayaç kaynakları (`depot`) başlangıç değerinde (yeni karakter / savaş kaydı olmayan savaşçı). Üst sınır aynı. */
export function depotStart(resources: Record<string, number>): Record<string, number> {
  let out = resources;
  for (const [id, cap] of Object.entries(resources)) {
    const d = resourceDef(id);
    if (d?.depot !== undefined && cap !== Math.min(cap, d.depot)) out = { ...out, [id]: Math.min(cap, d.depot) };
  }
  return out;
}

/** Kaynak kaldıkça slotsuz yapılabilen büyü: kaynağın kimliği (yoksa undefined). */
export function freeSpellResource(spellName: string, have?: Record<string, number>, own?: Record<string, string>): string | undefined {
  // F1: karakterin seçtiği büyüye bağlı kaynak (Magic Initiate'in 1. seviye büyüsü; savaşçıda `freeSpells`).
  const mine = own?.[spellName];
  if (mine && (!have || (have[mine] ?? 0) > 0)) return mine;
  // Görev K3: aynı büyüyü birden çok kaynak verebilir (Darkness: Drow ve Infernal); `have` verilirse kullanımı kalanı.
  return bedavaKaynaklar(spellName).find((id) => !have || (have[id] ?? 0) > 0);
}

/** Görev YZ-DUVAR-ZAMAN (hız): büyüyü slotsuz veren kaynakların kimlikleri (veri sırasıyla; kaynak tablosu değişince yeniden). */
const bedavaBellek = new WeakMap<object, Map<string, string[]>>();
function bedavaKaynaklar(spellName: string): string[] {
  const tablo = classData.mechanics.resources;
  let m = bedavaBellek.get(tablo);
  if (!m) { m = new Map(); bedavaBellek.set(tablo, m); }
  let ids = m.get(spellName);
  if (!ids) { ids = Object.entries(tablo).filter(([, d]) => d.freeSpell === spellName || d.freeSpells?.includes(spellName)).map(([id]) => id); m.set(spellName, ids); }
  return ids;
}

// ------------------------------------------------------------------ tamlık (oluşturucu uyarısı)

/** Mekaniği eksik (missing ya da tanımsız) özellikler: bu seviyeye dek. */
export function missingFeatures(classId: string, level: number, subclassId?: string): GainedFeature[] {
  return gainedFeatures(classId, level, subclassId).filter((f) => !f.mechanic || f.mechanic.status === 'missing');
}

/** Kısmen uygulanan özellikler (notlarıyla). */
export function partialFeatures(classId: string, level: number, subclassId?: string): GainedFeature[] {
  return gainedFeatures(classId, level, subclassId).filter((f) => f.mechanic?.status === 'partial');
}

/** Sınıfın bütün özellikleri uygulanmış en yüksek seviye (0: 1. seviyede bile eksik var). Veriden hesaplanır. */
export function completeThrough(classId: string, subclassId?: string): number {
  let ok = 0;
  for (let l = 1; l <= 20; l++) {
    if (missingFeatures(classId, l, subclassId).length > 0) break;
    ok = l;
  }
  return ok;
}

/** "Deneysel" uyarısının başladığı seviye: 6 ya da sınıf daha yükseğe dek tamamsa ondan sonrası. */
export const EXPERIMENTAL_FROM = 6;
export function experimentalFrom(classId: string, subclassId?: string): number {
  return Math.max(EXPERIMENTAL_FROM, completeThrough(classId, subclassId) + 1);
}
