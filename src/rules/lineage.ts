/**
 * Tür soyları (Görev K3; SRD 5.2.1): Dragonborn ata türü, Tiefling Fiendish Legacy, Elf Elven Lineage, Gnome Gnomish
 * Lineage, Goliath Giant Ancestry. Veri `data/races.json` (`lineages`; her seçenekte TR/EN `summary`), kaynaklar
 * `data/class-features.json` (`race` + `lineage` + `minLevel`). Saf: ekran ya da depolama bilmez.
 */
import { getRace, races, spells, type Lineage, type LineageEtki } from '../data';
import type { CharacterSheet } from './stats';

type LineageSheet = Pick<CharacterSheet, 'raceId' | 'lineageId' | 'soyKapali'>;

/** Karakterin soyu (seçilmemişse türün varsayılanı); soyu olmayan türde undefined. */
export function lineageOf(sheet: LineageSheet): Lineage | undefined {
  const race = races.find((r) => r.id === sheet.raceId);
  const id = sheet.lineageId ?? race?.defaultLineage;
  return race?.lineages?.find((l) => l.id === id);
}

/**
 * Kuyruk AS1b: alt soyun mekaniği (veriden `lineages[].etki`); `sheet.soyKapali` (savaş sürümü < 71'de oluşan savaşçı) ya da
 * soy seçilmemişse (soyu isteğe bağlı türün eski kaydı: "seçilene dek bonus yok") undefined.
 */
export function lineageEtki(sheet: LineageSheet): LineageEtki | undefined {
  if (sheet.soyKapali) return undefined;
  return lineageOf(sheet)?.etki;
}

/** Türün ve soyun hızı (Wood Elf 35 ft; AS1b: alt soyun hız farkı). */
export function raceSpeed(sheet: LineageSheet): number {
  return (lineageOf(sheet)?.speed ?? getRace(sheet.raceId).speed) + (lineageEtki(sheet)?.hiz ?? 0);
}

/** Türün ve soyun karanlık görüşü (Drow 120 ft; AS1b: Yeraltı Gnome). */
export function raceDarkvision(sheet: LineageSheet): number {
  return lineageEtki(sheet)?.karanlikGorus ?? lineageOf(sheet)?.darkvision ?? getRace(sheet.raceId).darkvision;
}

/** Görev YAKINDA-SIFIR: soy cantrip'i değişiminin seçim anahtarı (`featureChoices`; High Elf: `tur:elf/high-elf/<büyü>`). */
export const lineageSwapKey = (raceId: string, lineageId: string, spell: string): string => `tur:${raceId}/${lineageId}/${spell}`;
/** Değiştirilebilir soy cantrip'inin seçenekleri (aynı sınıf listesinin cantrip'leri, ad sırası). */
export const lineageSwapOptions = (cls: string): string[] => spells.filter((x) => x.level === 0 && x.classes.includes(cls)).map((x) => x.name).sort();

/** Bu seviyede soydan gelen büyüler (cantrip'ler her zaman; seviyeli büyüler eşikten itibaren, slotsuz kullanımla). */
export function lineageSpells(sheet: LineageSheet & Pick<CharacterSheet, 'level'> & { featureChoices?: Record<string, string> }): string[] {
  const l = lineageOf(sheet);
  return (l?.spells ?? []).filter((s) => sheet.level >= s.level).map((s) => {
    // Görev YAKINDA-SIFIR: değiştirilebilir cantrip (High Elf): seçim geçerli bir sınıf cantrip'iyse onun yerine.
    const pick = s.degistir && l ? sheet.featureChoices?.[lineageSwapKey(sheet.raceId, l.id, s.name)] : undefined;
    return pick && lineageSwapOptions(s.degistir as string).includes(pick) ? pick : s.name;
  });
}

/** Kuyruk AS1a: soyun görünen adı (TR/EN `ad`; yoksa `name`). */
export const lineageName = (l: Lineage, lang: 'tr' | 'en'): string => l.ad?.[lang] ?? l.name;

/** Soy seçeneğinin özeti (geçerli dilde). */
export const lineageSummary = (l: Lineage, lang: 'tr' | 'en'): string => l.summary[lang] ?? l.summary.tr;

/** Kartta ve özette gösterilen soy yeteneği: "Drow: Faerie Fire"; oyunda olmayan ya da kısmi olanın notu ipucunda. */
export interface LineageAbility { label: string; status: 'ok' | 'partial' | 'none' | 'off'; note?: string }

/**
 * Seçili soyun karakterin bu seviyesinde verdiği yetenekler (büyüler, Giant Ancestry, oyunda olmayan özellikler).
 * Büyünün oyundaki durumu büyü verisinden: savaş dışı ya da desteklenmeyen büyü `none`, yaklaşık olan `partial`.
 */
export function lineageAbilities(sheet: LineageSheet & Pick<CharacterSheet, 'level'> & { featureChoices?: Record<string, string> }, lang: 'tr' | 'en', notes: LineageNotes): LineageAbility[] {
  const l = lineageOf(sheet);
  if (!l) return [];
  const out: LineageAbility[] = [];
  const names = lineageSpells(sheet);
  for (const name of names) {
    const m = spells.find((x) => x.name === name)?.mechanics;
    // Görev YAKINDA-SIFIR: savaş dışı büyü `off` (göstermelik değil; ipucu "savaş dışı").
    const status = !m || m.unsupported ? 'none' : m.offCombat ? 'off' : m.approx ? 'partial' : 'ok';
    const note = !m || m.unsupported ? notes.notInGame : m.offCombat ? notes.offCombat : m.approx;
    out.push({ label: `${l.name}: ${name}`, status, ...(note ? { note } : {}) });
  }
  if (l.giant) {
    const g = notes.giant[l.giant];
    out.push({ label: `${getRace(sheet.raceId).name}: ${l.name}`, status: g.status, ...(g.note ? { note: g.note } : {}) });
  }
  for (const x of l.extras ?? []) out.push({ label: `${l.name}: ${x.name[lang]}`, status: x.status, note: x.note[lang] });
  return out;
}

/** Durum notları (ekran metinlerinden; kural modülü dil dosyasını içe aktarmaz). */
export interface LineageNotes {
  notInGame: string;
  offCombat: string;
  giant: Record<NonNullable<Lineage['giant']>, { status: 'ok' | 'partial'; note?: string }>;
}

/**
 * Eski kayıtlar (Görev K3): soyu boş (ya da artık bulunmayan) karakterlere türün ilk soyu atanır; kimlere atandığı döner
 * (bir kerelik not). Soyu olmayan türler ve geçerli soy değişmez; değişiklik yoksa aynı liste. Kuyruk AS1a: soyu isteğe bağlı
 * türde (`lineageOptional`) atama yok, `pending` döner ("alt soy seç" bildirimi).
 */
export function migrateLineages<T extends { sheet: CharacterSheet; id?: string }>(list: T[]): { list: T[]; assigned: Array<{ name: string; lineage: string }>; pending: Array<{ id?: string; name: string; race: string }> } {
  const assigned: Array<{ name: string; lineage: string }> = [];
  const pending: Array<{ id?: string; name: string; race: string }> = [];
  const out = list.map((c) => {
    const race = races.find((r) => r.id === c.sheet.raceId);
    const first = race?.lineages?.[0];
    if (!race || !first || race.lineages?.some((l) => l.id === c.sheet.lineageId)) return c;
    // Kuyruk AS1a: soyu isteğe bağlı tür (Dwarf, Halfling, Orc, Human) eski kayıtta soysuz kalır; yalnızca bildirilir.
    if (race.lineageOptional) { pending.push({ ...(c.id ? { id: c.id } : {}), name: c.sheet.name, race: race.name }); return c; }
    const pick = race.lineages?.find((l) => l.id === race.defaultLineage) ?? first;
    assigned.push({ name: c.sheet.name, lineage: `${race.name} ${pick.name}` });
    return { ...c, sheet: { ...c.sheet, lineageId: pick.id } };
  });
  return { list: assigned.length > 0 ? out : list, assigned, pending };
}
