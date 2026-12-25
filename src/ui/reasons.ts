/**
 * Kuyruk K58 G2: "neden yapamıyorsun" satırları tek tablodan (`data/neden-metinleri.json`). `whyTable(lang)` arayüz
 * gerekçeleri (`battle.why` bundan kurulur); `reasonText(msg, lang)` motorun Türkçe gerekçesini dile çevirir (kalıp
 * eşleşmezse Türkçe kalır); `reasonOr(msg)` gerekçesiz devre dışı düğmeye genel satır. KUCUK-ARTIK-2: motorun ekrana çıkan
 * bütün metinleri (günlük notu, etiket, ad) aynı tablodan; İngilizce bölüm tembel (`data/neden-metinleri-en.json`, `motorEn.ts`).
 */
import table from '../../data/neden-metinleri.json';
import { getLang } from '../i18n/dil';
import { motorEn, veriEn, yaratikEn, type MotorEn } from './motorEn';
import { setCevirici } from './motorText';

type Lang = 'tr' | 'en';
interface Row { tr: string; en: string }
const T = table as unknown as { genel: Row; arayuz: Record<string, Row>; tamamla: Array<{ kalip: string; tr: string; en: string }>; saveKipi: Record<string, Row | string>;
  bossSavunma: Record<string, Row | string> & { ozellikSilahTur: { tr: Record<string, string>; en: Record<string, string> } } };
const completed = T.tamamla.map((p) => ({ re: new RegExp(p.kalip), tr: p.tr, en: p.en }));

/** Derlenmiş kural: `sabit` metnin değişmez en uzun parçası (hızlı eleme), `agirlik` değişmez harf sayısı (uzun olan önce denenir). */
interface Kural { re: RegExp; en: string; sabit: string; agirlik: number }
let derlenen: { kaynak: MotorEn; kurallar: Kural[] } | null = null;
const kacir = (x: string): string => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function kurallar(): Kural[] {
  const kaynak = motorEn();
  if (!kaynak) return [];
  if (derlenen?.kaynak === kaynak) return derlenen.kurallar;
  const out: Kural[] = kaynak.motor.map((p) => ({ re: new RegExp(p.kalip, 's'), en: p.en, sabit: '', agirlik: p.kalip.replace(/\\.|[()^$.+*]/g, '').length }));
  for (const [tr, en] of Object.entries(kaynak.sablon)) {
    const parca = tr.split(/\{\d+\}/);
    if (parca.length === 1) continue;
    out.push({
      re: new RegExp(`^${parca.map(kacir).join('(.*?)')}$`, 's'), en: en.replace(/\{(\d+)\}/g, '$$$1'),
      sabit: parca.reduce((a, b) => (b.length > a.length ? b : a)), agirlik: parca.join('').length,
    });
  }
  out.sort((a, b) => b.agirlik - a.agirlik);
  derlenen = { kaynak, kurallar: out };
  bellek.clear();
  return out;
}

/** Savaşçı adları çevrilmez (adı "Mavi" olan kahraman "Blue" olmasın). */
let adlar = '\n';
/** Ek paketin (ve eşyanın) çağırdığı yaratık adları: Türkçesi → İngilizcesi, çağıranın taşıdığı pakette (`yaratiklar[].ad`) yazılı. */
const cagriAdlari = new Map<string, string>();
const okunanlar = new WeakSet<object>();
type Adli = { name: string; monsterId?: string | null; summon?: unknown; paket?: { yaratiklar?: Record<string, Record<string, unknown>> } };
export function adlariKoru(savascilar: Record<string, Adli>): void {
  for (const c of Object.values(savascilar)) {
    const y = c.paket?.yaratiklar;
    if (!y || okunanlar.has(y)) continue;
    okunanlar.add(y);
    for (const { ad } of Object.values(y) as Array<{ ad?: { tr?: string; en?: string } }>) {
      if (!ad?.tr || !ad.en || ad.tr === ad.en || cagriAdlari.has(ad.tr)) continue;
      cagriAdlari.set(ad.tr, ad.en);
      bellek.clear();
    }
  }
  const y = `\n${Object.values(savascilar).filter((c) => gorunenAd(c) === c.name).map((c) => c.name).join('\n')}\n`;
  if (y !== adlar) { adlar = y; bellek.clear(); }
}

const bellek = new Map<string, string | null>();
/** Motor metni → İngilizcesi; tabloda yoksa null. Yakalanan parçalar (zemin, etki adı, iç gerekçe) da çevrilir. */
function ingilizcesi(msg: string): string | null {
  const liste = kurallar();
  const hazir = bellek.get(msg);
  if (hazir !== undefined) return hazir;
  let out: string | null = motorEn()?.sablon[msg] ?? motorEn()?.veri[msg] ?? veriEn()?.[msg] ?? cagriAdlari.get(msg) ?? null;
  if (out === null) {
    for (const p of liste) {
      if (!msg.includes(p.sabit)) continue;
      const m = p.re.exec(msg);
      if (!m) continue;
      out = p.en.replace(/\$(\d)/g, (_, i: string) => parcaMetni(m[Number(i)] ?? ''));
      break;
    }
  }
  // Birleştirilmiş metin ("ad: not", "a; b", "a, b", "ad (ek)"): parçalar ayrı ayrı.
  if (out === null) {
    for (const ayrac of ['; ', ' — ', ' · ', ': ', ', ']) {
      if (!msg.includes(ayrac)) continue;
      const cikan = msg.split(ayrac).map(parcaMetni).join(ayrac);
      if (cikan !== msg) { out = cikan; break; }
    }
  }
  if (out === null) {
    const m = /^(.+) \((.+)\)(\.?)$/s.exec(msg);
    const cikan = m && `${parcaMetni(m[1] ?? '')} (${parcaMetni(m[2] ?? '')})${m[3] ?? ''}`;
    if (cikan && cikan !== msg) out = cikan;
  }
  if (out === null && msg.endsWith('.')) { const x = ingilizcesi(msg.slice(0, -1)); if (x) out = `${x}.`; }
  if (bellek.size > 2000) bellek.clear();
  bellek.set(msg, out);
  return out;
}
const parcaMetni = (x: string): string => (!x || adlar.includes(`\n${x}\n`) ? x : ingilizcesi(x) ?? x);

/** Arayüz gerekçe anahtarları → metin. */
export function whyTable(lang: Lang): Record<WhyKey, string> {
  return Object.fromEntries(Object.entries(T.arayuz).map(([k, v]) => [k, v[lang]])) as Record<WhyKey, string>;
}

/** Motor gerekçesi (Türkçe) → seçili dil. */
export function reasonText(msg: string, lang: Lang): string {
  if (lang === 'tr') return msg;
  return ingilizcesi(msg) ?? msg;
}

/**
 * SD7: "Yapılamaz" mesajı tam cümle ve ne yapılabileceğiyle (`tamamla` tablosu); tabloda yoksa motor gerekçesi aynen (dile çevrilmiş).
 * Motor metni değişmez; yalnız gösterim.
 */
export function completeReason(msg: string, lang: Lang): string {
  for (const p of completed) {
    const m = p.re.exec(msg);
    if (m) return p[lang].replace(/\$(\d)/g, (_, i: string) => m[Number(i)] ?? '');
  }
  return reasonText(msg, lang);
}

/** Kalıbı olan mı (test). */
export const hasPattern = (msg: string): boolean => ingilizcesi(msg) !== null;

setCevirici((msg) => parcaMetni(msg));
export { motorText } from './motorText';

/** Gerekçe yoksa genel satır. */
export const reasonOr = (msg: string | null | undefined, lang: Lang): string => (msg ? reasonText(msg, lang) : T.genel[lang]);

export type WhyKey = keyof typeof table.arayuz;

/**
 * G01 (yalnız görünüm): save kipinin kaynakları (`save_resolved.modeWhy`) → günlük satırı için tür ('adv', 'dis' ya da
 * birbirini götüren 'cancel') ve ad listesi (`data/neden-metinleri.json` `saveKipi`). Kaynak yoksa null (eski görünüm).
 */
export function saveWhyParts(why: ReadonlyArray<{ kip: 'adv' | 'dis'; key: string; name?: string }> | undefined, lang: Lang): { kind: 'adv' | 'dis' | 'cancel'; names: string } | null {
  if (!why?.length) return null;
  const label = (w: { key: string; name?: string }): string => {
    const row = T.saveKipi[w.key];
    const tpl = row && typeof row === 'object' ? row[lang] : (T.saveKipi.bilinmeyen as Row)[lang];
    return tpl.includes('{ad}') ? tpl.replace('{ad}', w.name ?? (T.saveKipi.bilinmeyen as Row)[lang]) : tpl;
  };
  const adv = why.filter((w) => w.kip === 'adv'), dis = why.filter((w) => w.kip === 'dis');
  const uniq = (xs: string[]) => [...new Set(xs)];
  if (adv.length && dis.length) return { kind: 'cancel', names: `${uniq(adv.map(label)).join(', ')} / ${uniq(dis.map(label)).join(', ')}` };
  return { kind: adv.length ? 'adv' : 'dis', names: uniq((adv.length ? adv : dis).map(label)).join(', ') };
}

/** Görev BOSS-ATOLYESI (124+): savunma nedeni ve özellik satırları (`data/neden-metinleri.json` `bossSavunma`). */
export type DefenseKey = 'silahBagisik' | 'silahDirenc' | 'buyuBagisik' | 'ozellikBuyu' | 'ozellikBuyuSifir' | 'faz';
export function defenseReason(key: DefenseKey, lang: Lang, vars: Record<string, string | number> = {}): string {
  const row = T.bossSavunma[key] as Row;
  return row[lang].replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}
/** Büyüsüz silah savunmasının özellik satırı. */
export function weaponDefenseLine(kind: 'bagisik' | 'direnc', lang: Lang): string {
  return (T.bossSavunma.ozellikSilah as Row)[lang].replace('{tur}', T.bossSavunma.ozellikSilahTur[lang][kind] ?? kind);
}
/** Büyü seviyesi bağışıklığının özellik satırı. */
export const spellDefenseLine = (n: number, lang: Lang): string => (n === 0 ? defenseReason('ozellikBuyuSifir', lang) : defenseReason('ozellikBuyu', lang, { n }));

/** Motorun yaratık adına eklediği Türkçe ek ("Orc (takviye 2)", "Zombi (Mara)"): görünen ad. Oyuncunun verdiği ad değişmez. */
export function gorunenAd(c: { name: string; monsterId?: string | null; summon?: unknown }): string {
  if (getLang() !== 'en' || !(c.monsterId || c.summon)) return c.name;
  // Mahşer kadrosunun hayvanı ("Haris'in Kuzgunu", ikincisi "Haris'in Kuzgunu 2").
  const sayi = / \d+$/.exec(c.name)?.[0] ?? '';
  const ozel = yaratikEn(c.name.slice(0, c.name.length - sayi.length));
  if (ozel) return ozel + sayi;
  return /\(.*\)$/.test(c.name) ? ingilizcesi(c.name) ?? c.name : c.name;
}

const gorunumler = new WeakMap<object, unknown>();
/** Çizim için savaş durumu: yaratık adları dile göre (Türkçede ve değişen ad yoksa durumun kendisi). Kayda ve komuta girmez. */
export function gorunenDurum<S extends { combatants: Record<string, Adli> }>(state: S): S {
  if (getLang() !== 'en') return state;
  const hazir = gorunumler.get(state);
  if (hazir) return hazir as S;
  adlariKoru(state.combatants);
  const degisen = Object.entries(state.combatants).filter(([, c]) => gorunenAd(c) !== c.name);
  const out = degisen.length ? { ...state, combatants: { ...state.combatants, ...Object.fromEntries(degisen.map(([id, c]) => [id, { ...c, name: gorunenAd(c) }])) } } : state;
  gorunumler.set(state, out);
  return out;
}
