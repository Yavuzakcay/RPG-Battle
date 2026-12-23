/**
 * Seviye ilerlemesindeki seçimler (Görev N): yetenek artışı (ASI) ya da feat, Fighting Style feat'i, Epic Boon,
 * köken (origin) feat'i ve uzmanlık (Expertise) hakkı. Hangi seviyede hangi yuvanın açıldığı SRD sınıf tablosundan
 * (`data/srd/progression.json`), feat listesi SRD'den (`data/srd/feats.json`), feat'in oyundaki etkisi
 * `data/class-features.json` "feats"ten okunur. Saf fonksiyonlar.
 *
 * Boş yuva sorun sayılmaz (seçilmemiş artış: skorlar 1. seviyedeki gibi kalır); yalnızca kurala aykırı seçim sorundur.
 */
import { lessonsFeats } from './backgrounds';
import { classData, classDataLoaded, classes, getClass, getProgression, type FeatMechanic, type SrdFeat } from '../data';
import { ABILITIES, type Ability } from './abilities';
import { classKit } from './classFeatures';
import { originFeatOf, speciesFeatOf } from './backgrounds';
import { subclassMissing } from './subclasses';
import { I } from './issueText';
import { classesOf, isMultiSheet as isMulticlass, mcImpl } from './mcHook';
import type { ClassEntry } from './stats';
import { cmpCode } from './order';

export type Scores = Record<Ability, number>;

/** Bir seviye yuvasında yapılan seçim. */
export interface Advancement {
  /** Yuvanın seviyesi (ASI: 4, 8…; Fighting Style: 1 ya da 2; Epic Boon: 19). */
  level: number;
  /** Seçilen feat'in SRD kimliği ("ability-score-improvement" dahil). */
  featId: string;
  /** Yetenek artışı: ASI'de +2 bir skora ya da +1 iki skora; diğer feat'lerde seçilen skora +1. */
  abilities?: Partial<Scores>;
  /** F1: Magic Initiate'in büyü listesi (cleric, druid, wizard); seçimler `sheet.magicInitiate[list]`. */
  list?: string;
  /** Görev MC1: yuvanın sınıfı (çoklu sınıfta iki sınıfın aynı seviyeli yuvaları ayrılır); yoksa ilk sınıf. */
  classId?: string;
}

export type SlotKind = 'asi' | 'epic' | 'style';
/** `classId`: Görev MC2, çoklu sınıfta yuvanın sınıfı (`sheetAdvancementSlots`); tek sınıfta yok. */
export interface AdvancementSlot { level: number; kind: SlotKind; category: string; classId?: string }

/** Sınıf ve seviyede açılan yuvalar (SRD tablosundaki ASI ve Epic Boon satırları, Fighting Style özelliği). */
export function advancementSlots(classId: string, level: number, subclassId?: string): AdvancementSlot[] {
  const p = getProgression(classId);
  const out: AdvancementSlot[] = [];
  for (const s of classKit(classId, level, subclassId).featSlots) out.push({ level: s.level, kind: 'style', category: s.category });
  for (const l of p.asiLevels) if (l <= level) out.push({ level: l, kind: 'asi', category: 'General' });
  for (const l of p.epicBoonLevels) if (l <= level) out.push({ level: l, kind: 'epic', category: 'Epic Boon' });
  return out.sort((a, b) => a.level - b.level || cmpCode(a.kind, b.kind));
}

/**
 * Görev MC2: karakterin bütün seviye yuvaları. Tek sınıfta `advancementSlots` aynen. Çoklu sınıfta her sınıfın yuvaları
 * kendi sınıf seviyesiyle ve `classId` ile (ASI 4, 8… sınıf seviyesi; iki sınıfın 4. seviye yuvaları ayrı).
 */
export function sheetAdvancementSlots(sheet: { classId: string; level: number; subclassId?: string; classes?: ClassEntry[] }): AdvancementSlot[] {
  return isMulticlass(sheet) ? mcImpl().advancementSlots(sheet) : advancementSlots(sheet.classId, sheet.level, sheet.subclassId);
}

export const allFeats = (): SrdFeat[] => classData.feats;
export const featById = (id: string): SrdFeat | undefined => classData.feats.find((f) => f.id === id);
export const featMechanic = (id: string): FeatMechanic | undefined => classData.mechanics.feats[id];

/** Fighting Style yuvasında feat yerine seçilebilen seçenek (Blessed Warrior; özelliğin verisinden). */
export function slotAlternativeById(id: string) {
  for (const m of Object.values(classData.mechanics.features)) {
    const alt = (m.alternatives ?? []).find((a) => a.id === id);
    if (alt) return alt;
  }
  return undefined;
}

/** Seçim Fighting Style yuvasına mı ait (Fighting Style feat'i ya da yuvanın seçeneği). */
export const isStyleChoice = (id: string): boolean => featById(id)?.category === 'Fighting Style' || !!slotAlternativeById(id);

/** Ön koşuldaki en düşük seviye ("Level 4+" → 4). */
function prereqLevel(f: SrdFeat): number {
  const m = /Level (\d+)\+/.exec(f.prerequisite ?? '');
  return m ? Number(m[1]) : 0;
}

/**
 * Görev SRD-TAMAMLAMA-2: seviye ön koşulunun ("Level N+") sınandığı seviye. SRD'de karakter seviyesi: çoklu sınıfta toplam
 * karakter seviyesi (`ctx.charLevel`; yuvanın hangi toplam seviyede alındığı kayıtta yok), tek sınıfta yuvanın seviyesi (yuva o
 * karakter seviyesinde alındı; eskisi gibi). SRD 5.2.1 feat'lerinde sınıf seviyesi ön koşulu yok.
 */
export const prereqLevelAt = (slot: AdvancementSlot, ctx: Pick<FeatCtx, 'charLevel'>): number => ctx.charLevel ?? slot.level;

/** Feat bu yuvaya ve karaktere uygun mu; uygunsa null, değilse nedeni. */
export function featProblem(f: SrdFeat, slot: AdvancementSlot, ctx: FeatCtx): string | null {
  if (slot.kind === 'style' && f.category !== 'Fighting Style') return I().featNotStyle(f.name);
  // F1: SRD 5.2.1 "Ability Score Improvement… or another feat of your choice for which you qualify": ön koşulsuz köken
  // feat'leri de (Magic Initiate, Skilled…) seviye yuvasına alınabilir. Görev TE99 (SRD 5.2.1 s. 87 "Fighting Style Feat
  // (Prerequisite: Fighting Style Feature)"): Fighting Style özelliği olan sınıf ASI/Epic yuvasında da alır.
  const style = f.category === 'Fighting Style' && !!ctx.hasStyle;
  const level = prereqLevelAt(slot, ctx);
  // Görev SRD-TAMAMLAMA-2 (ASI "another feat of your choice for which you qualify"): seviye ön koşulu tutan Epic Boon ASI
  // yuvasına da (çoklu sınıfta toplam 19+; tek sınıfta ASI yuvaları 19'un altında, değişmez).
  const epic = f.category === 'Epic Boon' && prereqLevel(f) > 0 && prereqLevel(f) <= level;
  if (slot.kind === 'asi' && !['General', 'Origin'].includes(f.category) && !style && !epic) return I().featNotAsi(f.name);
  if (slot.kind === 'epic' && !['Epic Boon', 'General', 'Origin'].includes(f.category) && !style) return I().featNotEpic(f.name);
  if (prereqLevel(f) > level) return I().featLevel(f.name, prereqLevel(f));
  const pre = f.prerequisite ?? '';
  const ab = /(Strength|Dexterity) or (Strength|Dexterity) (\d+)\+/.exec(pre);
  if (ab && Math.max(ctx.scores.str, ctx.scores.dex) < Number(ab[3])) return I().featAbility(f.name, ab[3] as string);
  if (/Spellcasting Feature/.test(pre) && !ctx.casterClass) return I().featSpellcasting(f.name);
  return null;
}

/** Yuvaya seçilebilen feat'ler (ön koşulu tutanlar). */
/**
 * Feat ön koşul bağlamı. `casterClass`: Spellcasting özelliği (Görev TE99: SRD 5.2.1 s. 24 çoklu sınıf "the Pact Magic feature
 * … and the Spellcasting feature": Pact Magic Spellcasting sayılmaz; `casterCtx`). `hasStyle`: Fighting Style özelliği.
 */
export interface FeatCtx { scores: Scores; casterClass: boolean; hasStyle?: boolean;
  /** Görev SRD-TAMAMLAMA-2: çoklu sınıfta toplam karakter seviyesi (seviye ön koşulu; `prereqLevelAt`). Tek sınıfta yok. */
  charLevel?: number }
/** Görev TE99: sınıfın Spellcasting (Pact Magic değil) ve Fighting Style özellikleri. */
export function casterCtx(classId: string, level: number, subclassId?: string): Pick<FeatCtx, 'casterClass' | 'hasStyle'> {
  const casting = getClass(classId).casting;
  return { casterClass: !!casting && casting.type !== 'pact', hasStyle: advancementSlots(classId, level, subclassId).some((s) => s.kind === 'style') };
}
/**
 * Görev MC2: karakterin feat bağlamı. Tek sınıfta `casterCtx` aynen; çoklu sınıfta herhangi bir sınıfın Spellcasting'i ya da
 * Fighting Style özelliği (sınıf seviyesiyle).
 */
export function sheetCasterCtx(sheet: { classId: string; level: number; subclassId?: string; classes?: ClassEntry[] }): Pick<FeatCtx, 'casterClass' | 'hasStyle'> {
  return isMulticlass(sheet) ? mcImpl().casterCtx(sheet) : casterCtx(sheet.classId, sheet.level, sheet.subclassId);
}
/**
 * Görev SRD-TAMAMLAMA-2: karakterin tam feat bağlamı; oluşturucunun feat listesi, ASI yuvaları ve sorun denetimi
 * (`advancementProblems`) bunu kullanır. Çoklu sınıfta `charLevel` toplam seviye.
 */
export function sheetFeatCtx(sheet: { classId: string; level: number; subclassId?: string; classes?: ClassEntry[] }, scores: Scores): FeatCtx {
  return { scores, ...sheetCasterCtx(sheet), ...(isMulticlass(sheet) ? { charLevel: sheet.level } : {}) };
}
export function featOptions(slot: AdvancementSlot, ctx: FeatCtx): SrdFeat[] {
  return allFeats().filter((f) => featProblem(f, slot, ctx) === null);
}

export const originFeats = (): SrdFeat[] => allFeats().filter((f) => f.category === 'Origin');

/** Seçimin yetenek artışı kurala uygun mu (ASI: +2 bir skora ya da +1 iki skora; diğerleri: tek skora +amount). */
export function increaseProblem(a: Advancement): string | null {
  const m = featMechanic(a.featId)?.abilityIncrease;
  const vals = Object.entries(a.abilities ?? {}).filter(([, v]) => v);
  if (!m) return vals.length > 0 ? I().noIncrease(featById(a.featId)?.name ?? a.featId) : null;
  if (vals.length === 0) return null; // henüz dağıtılmadı
  if (m.kind === 'asi') {
    const key = vals.map(([, v]) => v).sort().join(',');
    return key === '2' || key === '1,1' ? null : I().asiRule;
  }
  if (vals.length !== 1 || vals[0]?.[1] !== (m.amount ?? 1)) return I().oneScore(m.amount ?? 1);
  const ab = vals[0]?.[0] as Ability;
  if (m.choices && !m.choices.includes(ab)) return I().onlyAbilities(m.choices.map((x) => x.toUpperCase()).join(I().orWord));
  return null;
}

/** Karakterin bütün feat'leri: köken feat'i ve yuvalarda seçilenler. */
export function sheetFeats(sheet: { originFeat?: string; backgroundId?: string; advancements?: Advancement[]; invocations?: string[]; raceId?: string; speciesFeat?: string }): string[] {
  // Görev G1: köken feat'i geçmişten (geçmiş yoksa eski serbest seçim).
  const origin = originFeatOf(sheet);
  // Görev TE99 (SRD 5.2.1 s. 86): Human Versatile ek köken feat'i.
  const species = speciesFeatOf(sheet);
  // Kuyruk 19: Lessons of the First Ones (Warlock) köken feat'leri.
  return [...(origin ? [origin] : []), ...(species ? [species] : []), ...(sheet.advancements ?? []).map((a) => a.featId), ...lessonsFeats(sheet.invocations).map((x) => x.split('@')[0] as string)];
}

/** Yetenek artışlarını sırayla uygular (her feat'in kendi tavanı: ASI 20, Epic Boon 30). */
export function applyIncreases(scores: Scores, advancements: Advancement[] = []): Scores {
  const out = { ...scores };
  for (const a of [...advancements].sort((x, y) => x.level - y.level)) {
    const max = featMechanic(a.featId)?.abilityIncrease?.max ?? 20;
    for (const ab of ABILITIES) {
      const v = a.abilities?.[ab] ?? 0;
      if (v) out[ab] = Math.max(out[ab], Math.min(max, out[ab] + v));
    }
  }
  return out;
}

/** Yetenek artışı (ASI) feat'inin kimliği. */
export const ASI_FEAT = 'ability-score-improvement';
/** Bir ASI yuvasının puanı (SRD: bir skora +2 ya da iki skora +1). */
export const ASI_POINTS = 2;

/** Yuvada kullanılan ASI puanı. */
const spent = (a: Advancement | undefined): number =>
  Object.values(a?.abilities ?? {}).reduce((n, v) => n + (v ?? 0), 0);

/** ASI yuvasında kalan puan (yuva boşsa ya da ASI seçiliyse); feat seçiliyse 0. */
export function asiPointsLeft(a: Advancement | undefined): number {
  if (a && a.featId !== ASI_FEAT) return 0;
  return Math.max(0, ASI_POINTS - spent(a));
}

/** Yuvanın seviyesinden önceki skorlar (taban + daha önceki yuvaların artışları). */
export function scoresBeforeSlot(base: Scores, advancements: Advancement[] = [], level: number): Scores {
  return applyIncreases(base, advancements.filter((a) => a.level < level));
}

/** Bu yuvada bu yeteneğe +1 verilebilir mi: puan kaldı, skor ASI tavanını (20) aşmaz. */
export function asiCanRaise(before: Scores, a: Advancement | undefined, ab: Ability): boolean {
  if (asiPointsLeft(a) <= 0) return false;
  const max = featMechanic(ASI_FEAT)?.abilityIncrease?.max ?? 20;
  return before[ab] + (a?.abilities?.[ab] ?? 0) + 1 <= max;
}

/**
 * ASI yuvasında bir yeteneğe +1 (`step` 1) ya da bu yuvadaki artışı geri alma (`step` −1). Yuva boşsa ASI olarak
 * açılır; geri alma yalnızca bu yuvadaki artış kadar. Kural dışı adımda yuva değişmez.
 */
export function asiStep(before: Scores, slotLevel: number, a: Advancement | undefined, ab: Ability, step: 1 | -1): Advancement | undefined {
  if (a && a.featId !== ASI_FEAT) return a;
  const cur = a?.abilities?.[ab] ?? 0;
  if (step === 1 && !asiCanRaise(before, a, ab)) return a;
  if (step === -1 && cur <= 0) return a;
  const abilities: Partial<Scores> = { ...(a?.abilities ?? {}) };
  if (cur + step === 0) delete abilities[ab]; else abilities[ab] = cur + step;
  return { level: slotLevel, featId: ASI_FEAT, abilities };
}

/**
 * Havuz (Görev M4): yetenek artışı seçilen bütün yuvaların puanı tek havuzda. + puanı en erken uygun yuvaya koyar
 * (yuvanın 2 puanı ve skorun 20 tavanı korunur), − en son yuvadaki artışı geri alır. `levels`: ASI seçili ya da boş
 * yuvaların seviyeleri (feat seçilenler havuza girmez).
 */
export function poolLeft(advancements: Advancement[] = [], levels: number[]): number {
  return levels.reduce((n, l) => n + asiPointsLeft(asiAt(advancements, l)), 0);
}

const asiAt = (advancements: Advancement[], level: number): Advancement | undefined =>
  advancements.find((a) => a.level === level && !isStyleChoice(a.featId));

/** Havuzdan bu yeteneğe +1 (olmuyorsa null). */
export function poolRaise(base: Scores, advancements: Advancement[] = [], levels: number[], ab: Ability): Advancement[] | null {
  const now = applyIncreases(base, advancements)[ab];
  for (const l of [...levels].sort((x, y) => x - y)) {
    const a = asiAt(advancements, l);
    if (a && a.featId !== ASI_FEAT) continue;
    if (!asiCanRaise(scoresBeforeSlot(base, advancements, l), a, ab)) continue;
    const next = [...advancements.filter((x) => x !== a), asiStep(scoresBeforeSlot(base, advancements, l), l, a, ab, 1) as Advancement]
      .sort((x, y) => x.level - y.level);
    if (applyIncreases(base, next)[ab] > now) return next;
  }
  return null;
}

/** Bu yeteneğe seviyelerden gelen artışın sonuncusunu geri alır (yoksa null). */
export function poolLower(advancements: Advancement[] = [], levels: number[], ab: Ability): Advancement[] | null {
  for (const l of [...levels].sort((x, y) => y - x)) {
    const a = asiAt(advancements, l);
    if (!a || a.featId !== ASI_FEAT || !(a.abilities?.[ab])) continue;
    const step = asiStep({} as Scores, l, a, ab, -1) as Advancement;
    return advancements.map((x) => (x === a ? step : x));
  }
  return null;
}

/** Havuzdaki yuvalarda bu yeteneğe verilen toplam artış. */
export function poolSpent(advancements: Advancement[] = [], levels: number[], ab: Ability): number {
  return levels.reduce((n, l) => {
    const a = asiAt(advancements, l);
    return n + (a?.featId === ASI_FEAT ? a.abilities?.[ab] ?? 0 : 0);
  }, 0);
}

/** Feat etkilerinin toplamı (deriveStats ve silah saldırısı için). */
export function featEffects(featIds: string[]): {
  initiativeProficiency: boolean; extraSkills: number; rangedAttackBonus: number; armoredAcBonus: number; minDamageDie: number;
  offhandModifier: boolean; traits: string[];
} {
  const ms = featIds.map((id) => featMechanic(id)).filter((m): m is FeatMechanic => !!m && m.status !== 'missing');
  return {
    initiativeProficiency: ms.some((m) => m.initiativeProficiency),
    extraSkills: ms.reduce((n, m) => n + (m.extraSkills ?? 0), 0),
    rangedAttackBonus: Math.max(0, ...ms.map((m) => m.rangedAttackBonus ?? 0)),
    armoredAcBonus: Math.max(0, ...ms.map((m) => m.armoredAcBonus ?? 0)),
    minDamageDie: Math.max(0, ...ms.map((m) => m.minDamageDie ?? 0)),
    offhandModifier: ms.some((m) => m.offhandModifier),
    traits: ms.map((m) => m.trait).filter((x): x is string => !!x),
  };
}

type AdvSheet = { classId: string; level: number; subclassId?: string; classes?: ClassEntry[]; originFeat?: string; backgroundId?: string;
  raceId?: string; speciesFeat?: string; advancements?: Advancement[] };

/** Sayfanın bütün sınıfları veride var mı (bozuk kayıtta yuva hesaplanmaz). */
export const knownClasses = (sheet: AdvSheet): boolean => classesOf(sheet).every((e) => classes.some((k) => k.id === e.classId));

/** Yuvanın karakter içindeki anahtarı (sınıf, seviye, tür); tek sınıfta sınıf karakterin sınıfı. */
export const advSlotKey = (sheet: { classId: string }, s: AdvancementSlot): string => `${s.classId ?? sheet.classId}:${s.level}:${s.kind}`;

/**
 * Görev OLUSTURUCU-YUVA-HATASI: seçimlerin yuvalara eşlenmesi; oluşturucunun, önerinin, sorun denetiminin ve kaydın tek kaynağı.
 * Seçim kendi sınıfının (`classId`, yoksa ilk sınıf) o seviyedeki boş yuvasına oturur: Fighting Style önce stil yuvasına, yoksa
 * ASI/Epic yuvasına (TE99); Blessed/Druidic Warrior yalnız kendi stil yuvasına. `loose`: yuvası olmayanlar ve tekrar alınamayan
 * feat'in ikinci kaydı (geçmiş ve türün feat'i önce sayılır); bunlar sorun sayılmaz, yok sayılır. `kept`: kalanlar (sırası aynı).
 * Sınıflarından birinin alt sınıfı yüklü değilken ("içerik eksik") `loose` boştur: uymayanların hepsi `kept`'te kalır (yuvada
 * görünmez, işlemez, silinmez); içerik gelince yerlerine oturur.
 */
export interface AdvancementFit { slots: AdvancementSlot[]; bySlot: Map<string, Advancement>; kept: Advancement[]; loose: Advancement[] }
export function fitAdvancements(sheet: AdvSheet, opts: {
  /** Oluşturucu: sınıf dağılımı yüzünden artık alınamayan seçim de (stil özelliği, büyücülük ya da seviye gitti) `loose`. */ strict?: boolean } = {}): AdvancementFit {
  const slots = sheetAdvancementSlots(sheet);
  const bySlot = new Map<string, Advancement>();
  const kept: Advancement[] = [];
  const loose: Advancement[] = [];
  const entries = classesOf(sheet);
  const out = entries.some((e) => subclassMissing(e.classId, e.subclassId)) ? kept : loose;
  const max = Object.fromEntries(ABILITIES.map((ab) => [ab, 30])) as Scores;
  const ctx = opts.strict ? sheetFeatCtx(sheet, max) : null;
  const taken = new Set([originFeatOf(sheet), speciesFeatOf(sheet)].filter((x): x is string => !!x));
  for (const a of sheet.advancements ?? []) {
    const cls = a.classId ?? sheet.classId;
    const free = slots.filter((s) => s.level === a.level && (s.classId ?? sheet.classId) === cls && !bySlot.has(advSlotKey(sheet, s)));
    const e = entries.find((x) => x.classId === cls);
    const f = featById(a.featId);
    let slot: AdvancementSlot | undefined;
    if (slotAlternativeById(a.featId)) {
      if (e && classKit(e.classId, e.level, e.subclassId).slotAlternatives.some((x) => x.id === a.featId && x.level === a.level)) slot = free.find((s) => s.kind === 'style');
    } else {
      slot = (isStyleChoice(a.featId) ? free.find((s) => s.kind === 'style') : undefined) ?? free.find((s) => s.kind !== 'style');
      if (slot && f && ((!f.repeatable && taken.has(f.id)) || (ctx && featProblem(f, slot, ctx)))) { out.push(a); continue; }
    }
    if (!slot) { out.push(a); continue; }
    bySlot.set(advSlotKey(sheet, slot), a);
    kept.push(a);
    taken.add(a.featId);
  }
  return { slots, bySlot, kept, loose };
}

/** Görev OLUSTURUCU-YUVA-HATASI: seçim karakterde zaten var mı (tekrar alınamayan feat; `except` yuvanın kendi seçimi). */
export function featTaken(sheet: AdvSheet, id: string, except?: string): boolean {
  if (id === except || featById(id)?.repeatable) return false;
  return [originFeatOf(sheet), speciesFeatOf(sheet), ...(sheet.advancements ?? []).map((a) => a.featId)].includes(id);
}

/** Türün ek köken feat'i geçmişinkiyle aynı mı (tekrar alınamaz): yok sayılır. */
export const speciesFeatClash = (sheet: AdvSheet): boolean => {
  const x = speciesFeatOf(sheet);
  return !!x && x === originFeatOf(sheet) && !featById(x)?.repeatable;
};

/**
 * Görev OLUSTURUCU-YUVA-HATASI: hesapta geçerli sayfa: yuvaya oturmayan seçimler ve geçmişle çakışan tür feat'i yok sayılır (kayıt
 * değişmez). Türetmenin girişleri (`bareScores`, `deriveStats`, `combatantFromSheet`) bunu kullanır. Değişiklik yoksa aynı nesne.
 */
export function activeSheet<T extends AdvSheet & { yuvaKapali?: boolean }>(sheet: T): T {
  if (sheet.yuvaKapali || !classDataLoaded() || (!sheet.speciesFeat && !sheet.advancements?.length) || !knownClasses(sheet)) return sheet;
  const out = speciesFeatClash(sheet) ? { ...sheet, speciesFeat: undefined } : sheet;
  if (!out.advancements?.length) return out;
  const on = new Set(fitAdvancements(out).bySlot.values());
  return on.size === out.advancements.length ? out : { ...out, advancements: out.advancements.filter((a) => on.has(a)) };
}

/**
 * Görev OLUSTURUCU-YUVA-HATASI: kaydedilecek sayfa: yuvasız seçimler ve geçmişle çakışan tür feat'i silinmiş. Yalnız oyuncu
 * kaydedince (`classScoped`); alt sınıfın içeriği yüklü değilse hiçbir şey silinmez. Değişiklik yoksa aynı nesne.
 */
export function slottedSheet<T extends AdvSheet>(sheet: T): T {
  if (!knownClasses(sheet) || classesOf(sheet).some((e) => subclassMissing(e.classId, e.subclassId))) return sheet;
  const out = speciesFeatClash(sheet) ? { ...sheet, speciesFeat: undefined } : sheet;
  if (out !== sheet) delete out.speciesFeat;
  if (!out.advancements?.length) return out;
  const { kept } = fitAdvancements(out);
  return kept.length === out.advancements.length ? out : { ...out, advancements: kept };
}

/** İlerleme sorunu; `slot`: giderileceği yuvanın anahtarı (`advSlotKey`) ya da `origin` (köken kutusu). */
export interface AdvancementIssue { text: string; slot?: string }

/**
 * Seçimlerin kurala uygunluğu (oluşturucu): sorun listesi. Boş yuva sorun değildir; yuvası olmayan ve yinelenen seçim de sorun
 * değildir, yok sayılır (`fitAdvancements`).
 */
export function advancementIssues(sheet: AdvSheet, ctx: FeatCtx): AdvancementIssue[] {
  const out: AdvancementIssue[] = [];
  // Köken feat'i ve (Görev TE99, SRD 5.2.1 s. 86 Versatile "an Origin feat of your choice") Human'ın ek köken feat'i.
  for (const id of [originFeatOf(sheet), speciesFeatOf(sheet)]) {
    if (!id) continue;
    const f = featById(id);
    if (!f) out.push({ text: I().originUnknown(id), slot: 'origin' });
    else if (f.category !== 'Origin') out.push({ text: I().originNot(f.name), slot: 'origin' });
  }
  const { slots, bySlot } = fitAdvancements(sheet);
  for (const s of slots) {
    const key = advSlotKey(sheet, s);
    const a = bySlot.get(key);
    if (!a || slotAlternativeById(a.featId)) continue;
    const f = featById(a.featId);
    if (!f) { out.push({ text: I().featUnknown(a.featId), slot: key }); continue; }
    const p = featProblem(f, s, ctx);
    if (p) out.push({ text: p, slot: key });
    const inc = increaseProblem(a);
    if (inc) out.push({ text: I().featLine(a.level, f.name, inc), slot: key });
  }
  return out;
}
export const advancementProblems = (sheet: AdvSheet, ctx: FeatCtx): string[] => advancementIssues(sheet, ctx).map((x) => x.text);
