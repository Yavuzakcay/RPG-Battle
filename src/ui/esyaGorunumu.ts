/**
 * Görev ALT-SINIF-ESYA (yalnız görünüm): eşyanın görünen adı ve ikonu, tek ortak yer. Oluşturucu, karakter kartı, Akın, savaş menüsü,
 * çekmece, günlük, tepki soruları ve oda buradan okur. Silah ya da kalkan biçimli yadigâr, taşınan sıradan silahın ("+N" dahil) adı
 * ve ikonu olur ("Paradoks Asası +1"); kendi adı olan büyülü eşya değişmez. Giyilen zırh ve zırhsız cüppe sınıfın (6. evreden alt
 * sınıfın) gövde çizimiyle, gerçek adıyla. Motorun etiketi, silah kimliği, komut ve kayıt aynı kalır: çeviri yalnız gösterirken.
 * Sahip `src/rules/altSinifEsya.ts` `esyaSahibi` (savaşta `Avatar.esya`).
 */
import data from '../../data/alt-sinif-yadigar.json';
import { armor, items, weapons, type Item } from '../data';
import type { Combatant } from '../battle/types';
import { KALKAN_CIZIMI, govdeEvresi, yadigarAilesiMi, yadigarOlan, type EsyaSahibi } from '../rules/altSinifEsya';
import type { KusanmaSatiri } from '../rules/kusanma';
import { silahEsyasi, silahTabani } from '../rules/silahKimlik';
import { t } from '../i18n';
import { govdeGenel, govdeIkonlari, govdeKucuk, type GovdeEvre } from './govdeIkon';
import { satirDegeri } from './kusanmaMetni';
import { yadigarKucuk, yadigarMetni, type YadigarKaydi } from './yadigar';

type Sahip = EsyaSahibi | undefined;
const ADLAR = new Map<string, { ikon: string; ad: string; metin: string }>(Object.values(data.siniflar as Record<string, Record<string, YadigarKaydi>>).flatMap((x) => Object.values(x))
  .flatMap((k) => [k.subclassRelic, ...(k.ek ?? []), ...(k.asa ? [{ ...k.asa, metin: '' }] : [])]).map((o) => [o.ikon, o]));
/** Yadigârın seçili dildeki adı (ikon yolundan). */
export const yadigarAdi = (ikon: string): string => { const o = ADLAR.get(ikon); return o ? yadigarMetni(o).ad : ''; };

const kacis = (x: string): string => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Taban adı + isteğe bağlı bonus; ardında yalnız motorun eki ("(fırlatma)", "(yan el)") ya da metnin sonu. */
const kalip = (taban: string): RegExp => new RegExp(`^${kacis(taban)}(?: \\+\\d)?(?= \\(|$)`);
const degistir = (metin: string, taban: string, ad: string): string => metin.replace(kalip(taban), (m) => `${ad}${m.slice(taban.length)}`);

/** Silah adının ya da motor etiketinin görünen hâli: "Quarterstaff +1 (fırlatma)" → "Paradoks Asası +1 (fırlatma)". */
export function silahAdi(s: Sahip, metin: string): string {
  for (const [id, ikon] of Object.entries(s?.silah ?? {})) {
    const ad = weapons.find((w) => w.id === id)?.name;
    if (ad && kalip(ad).test(metin)) return degistir(metin, ad, yadigarAdi(ikon));
  }
  return aileAdi(s, metin);
}
/** Aile eşyasının yadigâr adı: her evrede; yadigârın kendisi olan ailede (Keskin Ezgi Kılıcı) 17. seviyede her evre, 7. evre her zaman. */
function aileAdi(s: Sahip, metin: string): string {
  for (const a of Object.keys(s?.aile ?? {})) for (const it of items) {
    const y = it.aile === a ? yadigarOlan(s, it) : undefined;
    if (y && kalip(it.name).test(metin)) return degistir(metin, it.name, yadigarAdi(y));
  }
  return metin;
}
/** Kalkanın görünen adı ("Shield", "Shield +1"). */
export const kalkanAdi = (s: Sahip, metin: string): string => aileAdi(s, s?.kalkan ? degistir(metin, 'Shield', yadigarAdi(s.kalkan)) : metin);

/** Kendi adı olmayan büyülü eşya mı ("Weapon, +1" → `weapon-1`). */
const artili = (id: string): boolean => /^(weapon|shield|armor)-[123]$/.test(id);
/**
 * Silahın ikonu: yadigâr (düz, "+N" ve ailesinin her evresi), yoksa eşyanın kendisi. `esya` büyülü silahın kimliği.
 */
export function silahIkonYolu(s: Sahip, tabanId: string | undefined, esya?: string): string | undefined {
  const it = esya ? items.find((i) => i.id === esya) : undefined, a = aileIkonu(s, it);
  if (a) return a;
  const y = !it?.aile && (!esya || artili(esya)) ? s?.silah?.[tabanId ?? ''] : undefined;
  return y ? yadigarKucuk(y) : esya ?? tabanId;
}
/** Aile eşyasının yadigâr çizimi; yadigârın kendisi olan ailede ailenin 7. evresi. */
export function aileIkonu(s: Sahip, it: Item | undefined): string | undefined {
  const y = yadigarOlan(s, it);
  return y && it?.aile ? (yadigarAilesiMi(it.aile) ? `${it.aile}-l7` : yadigarKucuk(y)) : undefined;
}
/** Kalkanın ikonu: yadigâr kalkan (düz, "+N" ve ailesinin her evresi), sıradan Shield'de kalkan ailesinin ilk evresi, büyülü kalkanda eşyanınki. */
export function kalkanIkonYolu(s: Sahip, esya?: string): string | undefined {
  const a = esya ? aileIkonu(s, items.find((i) => i.id === esya)) : undefined;
  if (a) return a;
  if (esya && !artili(esya)) return esya;
  return s?.kalkan ? yadigarKucuk(s.kalkan) : esya ?? (KALKAN_CIZIMI ? 'knight-shield-l1' : undefined);
}
/** Savaştaki silah seçeneğinin ikonu (`<taban>#<eşya>` kimliğinden); silahsız vuruş, doğaçlama ve doğal silahta yok. */
export function silahKimlikIkonu(s: Sahip, weaponId: string | undefined): string | undefined {
  if (!weaponId) return undefined;
  const taban = silahTabani(weaponId), esya = silahEsyasi(weaponId);
  return esya || weapons.some((w) => w.id === taban) ? silahIkonYolu(s, taban, esya) : undefined;
}

/** Giyilen zırhın ya da zırhsız cüppenin çizimi (96 px kopya); kendi adı olan büyülü zırhta eşyanın ikonu kalır. */
export function zirhIkonYolu(s: Sahip, esya?: string): string | undefined {
  if (esya && !artili(esya)) return esya;
  if (!s) return esya;
  const e = `l${govdeEvresi(s.seviye)}` as GovdeEvre;
  const yol = (e === 'l6' || e === 'l7' ? govdeIkonlari(s.sinif, s.altSinif)?.[e] : undefined) ?? govdeGenel(s.sinif)?.[e];
  return yol ? govdeKucuk(yol) : esya;
}
/** Zırhın görünen adı: gerçek adı; zırhsızda "Zırhsız" / "Unarmored". */
export const zirhAdi = (ad: string): string => (armor.find((a) => a.name === ad)?.type === 'none' ? t().builder.wiz.armorKinds.none as string : ad);

/** Bir satır: ad, ikon ve değer (yadigâr görünümünde gerçek adı değerin başında: "Quarterstaff · 1d6 ezici"). */
export interface EsyaGorunumu { ad: string; ikon?: string | undefined; deger: string }
export function satirGorunumu(s: Sahip, x: KusanmaSatiri): EsyaGorunumu {
  const deger = satirDegeri(x);
  if (x.tur === 'zirh') return { ad: x.gorunen, ikon: zirhIkonYolu(s, x.it?.id), deger };
  // Katlanır Kalkan takılıyken açık, çantada kapalı çizimiyle.
  if (x.tur === 'kol') return { ad: x.gorunen, ikon: x.kapali ? `${x.id}-kapali` : x.id, deger };
  if (x.tur === 'odak' || x.tur === 'eldiven') return { ad: aileAdi(s, x.gorunen), ikon: aileIkonu(s, x.it) ?? x.id, deger };
  const kalkan = x.tur === 'kalkan';
  const ad = kalkan ? kalkanAdi(s, x.gorunen) : x.tur === 'silah' ? silahAdi(s, x.gorunen) : x.gorunen;
  const ikon = kalkan ? kalkanIkonYolu(s, x.it?.id) : x.tur === 'silah' ? silahIkonYolu(s, weapons.find((w) => w.name === x.taban)?.id, x.it?.id) : x.id;
  // Büyülü silahın değeri tür adıyla başlar (`kusanmaDegeri`); düz silahta ve kalkanda gerçek ad burada eklenir.
  return { ad, ikon, deger: ad === x.gorunen || (x.it && !kalkan) ? deger : `${x.gorunen} · ${deger}` };
}
/** Zırhsız karakterin cüppe satırı. */
export const cuppeGorunumu = (s: Sahip): EsyaGorunumu => ({ ad: t().builder.wiz.armorKinds.none as string, ikon: zirhIkonYolu(s), deger: '' });

/** Kart metinleri: üstündekiler (yadigâr adı, gerçek adı ayraçta); sayfa, PDF ve oda özeti. */
export function gorunenKusam(s: Sahip, k: { armor: string; shield: boolean; weapons: string[] }): { armor: string; shield: string; weapons: string[] } {
  const f = (ad: string, x: string) => (ad === x ? x : `${ad} (${x})`);
  return { armor: k.armor, shield: k.shield ? f(kalkanAdi(s, 'Shield'), 'Shield') : '', weapons: k.weapons.map((x) => f(silahAdi(s, x), x)) };
}

// ---------------------------------------------------------------- savaş

/** Savaşçının sahibi; biçim değiştirmişken (Wild Shape) kendi hâlinden. */
export const savasciSahibi = (c: Combatant | undefined): Combatant['avatar']['esya'] => c?.avatar?.esya ?? c?.shape?.prev?.avatar?.esya;
/** Savaşçının silah etiketi (menü, günlük, tepki sorusu): motorun etiketi görünen adıyla. */
export const savasSilahAdi = (c: Combatant | undefined, etiket: string): string => silahAdi(savasciSahibi(c), etiket);
/** Savaşçının üstündekiler (çekmece): zırh ya da cüppe, kalkan. */
export function savasGiyilen(c: Combatant): EsyaGorunumu[] {
  const s = savasciSahibi(c);
  const duz: EsyaGorunumu[] = s ? [...(s.zirh ? [{ ad: zirhAdi(s.zirh), ikon: zirhIkonYolu(s), deger: '' }] : []), ...(s.duzKalkan ? [{ ad: kalkanAdi(s, 'Shield'), ikon: kalkanIkonYolu(s), deger: '' }] : [])] : [];
  return [...duz, ...(c.giyilen ?? []).map((x) => {
    const ad = kalkanAdi(s, x.ad);
    return { ad, ikon: /^shield-\d$/.test(x.id) ? kalkanIkonYolu(s, x.id) : /^armor-/.test(x.id) ? zirhIkonYolu(s, x.id) : aileIkonu(s, items.find((i) => i.id === x.id)) ?? x.id, deger: '' };
  })];
}
