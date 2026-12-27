/**
 * Görev AKIN: zafer ödülleri ve koşu sonu eşyası. Havuz var olan eşya verisinden: Dungeondex'te "Savaşta çalışır" etiketli
 * (`itemTone` ok), partide en az bir canlı üyenin kullanabileceği eşyalar; "Kısmen çalışır" ve savaş dışı olan girmez. Sayılar ve
 * dışarıda bırakılanlar `data/akin.json`. Saf; zar `rng` ile.
 */
import data from '../../data/akin.json';
import tasinan from '../../data/canavar-esya.json';
import { armor, items, type Item } from '../data';
import { seededRng, type Rng } from '../rules/dice';
import { bindableItem } from '../rules/itemBinding';
import { esyaSil, esyasiVar, kusan, kusanmaTuru, kusanmaUygun } from '../rules/kusanma';
import { kusanili } from '../rules/kusanmaHook';
import { ITEM_TIERS, itemKind, itemTier, type ItemTier } from '../rules/itemCategory';
import { itemHasMechanic, itemTone } from '../rules/itemWorks';
import { isStone } from '../rules/sockets';
import { attunementCount, bareScores, deriveStats, maxAttuned, requirementMet, type CharacterSheet } from '../rules/stats';
import { takmaEngeli } from '../rules/takmaKosulu';
import { dirilecekVar } from '../journey/kosu';
import type { JourneyMember, JourneyPrize, JourneyState } from '../journey/types';

const HARIC = new Set<string>(data.haricEsya.idler);
const SADE_ZIRH = new RegExp(data.haricEsya.zirhKalibi);
const SEVIYE = data.esya as Record<ItemTier, number>;
/** Katalog zırhının giyildiği tür (`KatalogEsya.yuva`). */
const YUVA_TUR: Record<string, string> = { 'ağır': 'heavy', orta: 'medium', hafif: 'light', 'zırhsız': 'none' };

/** Tek kullanımlık mı: savaşta bitince kopyanın çantasından düşer (iksir, yağ, bomba; yüklü ya da her savaş dolan eşya değil). */
export const tekKullanimlik = (it: Item): boolean => !!it.use && (it.katalog?.tur === 'tuketilebilir' || !!it.srd?.startsWith('gear:') || new RegExp(data.tukenenKalibi).test(it.name));

/** Görev CANAVAR-ESYA: bu canavarların üstünde taşıdığı eşyalar (`data/canavar-esya.json`). */
export const canavarEsyasi = (ids: readonly string[]): Set<string> => new Set(ids.flatMap((id) => (tasinan.canavarlar as Record<string, string[]>)[id] ?? []));

/** Ödül havuzu: çalışan, tek kullanımlık olmayan, tek parça ve satılabilir büyülü eşyalar (kim kullanır bakılmadan). */
let havuz: Item[] | null = null;
export function odulHavuzu(): Item[] {
  havuz ??= items.filter((it) => {
    if (itemTone(it) !== 'ok' || !itemHasMechanic(it) || it.gizli || HARIC.has(it.id)) return false;
    const kind = itemKind(it);
    if (kind === 'tuketilebilir' || kind === 'arac' || isStone(it.id) || it.muhur || it.cerceve) return false;
    if (it.katalog) return (kind !== 'sihirli' || !!it.duduk) && it.katalog.fiyatGp !== null && (!it.katalog.uyumKosulu || !!it.uyumSinif);
    return kind === 'zirh' ? SADE_ZIRH.test(it.name) : kind === 'silah' ? bindableItem(it.name) : true;
  });
  return havuz;
}

/** Karakter bu eşyayı alınca işler mi: yok, uyum hakkı, sınıf kilidi ve uyum koşulu, giyme şartı, uygun silah / zırh / kalkan, büyücülük. */
export function esyaUygun(sheet: CharacterSheet, it: Item): boolean {
  if (esyasiVar(sheet, it.name) || takmaEngeli(sheet, it)) return false;
  // Görev KUSANMA: büyülü silah, zırh ve kalkan kuşanılınca işlemeli (yetkinlik, eğitim, AC düşmemesi, boş el); yerinden çıkanın uyumu boşalır.
  const tur = kusanmaTuru(it);
  if (it.attunement && attunementCount(tur ? kusan(sheet, it.name).itemNames : [...kusanili(sheet).itemNames, it.name], kusanili(sheet)) > maxAttuned(sheet)) return false;
  // TAS-VE-DORT-YER: bir ana ve bir yan silah birlikte; aynı yerde eşit ya da yüksek evreli aile eşyası varsa işlemez.
  if (it.yer && sheet.itemNames.some((n) => { const x = items.find((i) => i.name === n); return x?.yer === it.yer && (x?.evre ?? 0) >= (it.evre ?? 0); })) return false;
  if (it.requires && !requirementMet(it, bareScores(sheet))) return false;
  if (tur && !kusanmaUygun(sheet, it)) return false;
  if (!tur && itemKind(it) === 'zirh') {
    const giyilen = armor.find((a) => a.name === kusanili(sheet).armorName)?.type ?? 'none';
    const tur = it.katalog ? YUVA_TUR[it.katalog.yuva] : undefined;
    if (it.katalog ? tur !== giyilen : giyilen === 'none') return false;
  }
  if (it.spells?.length || it.bonus?.spell || it.bonus?.spellAttack || it.bonus?.spellDc) return deriveStats(sheet).spellSaveDc !== null;
  return true;
}

const canli = (party: readonly JourneyMember[]) => party.filter((m) => !m.status.dead);
/** Eşyayı alabilecek canlı üyeler. */
export const alabilenler = (party: readonly JourneyMember[], it: Item): JourneyMember[] => canli(party).filter((m) => esyaUygun(m.sheet, it));
/** İksiri taşıyabilecek canlı üyeler (aynı iksirden bir üyede bir adet). */
export const iksirAlabilenler = (party: readonly JourneyMember[], ad: string): JourneyMember[] => canli(party).filter((m) => !m.sheet.itemNames.includes(ad));

const sec = <T>(list: readonly T[], rng: Rng): T | undefined => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];
function agirlikli<T extends { agirlik: number }>(list: readonly T[], rng: Rng): T | undefined {
  let left = rng() * list.reduce((n, x) => n + x.agirlik, 0);
  return list.find((x) => (left -= x.agirlik) < 0) ?? list[list.length - 1];
}

/** `once`: varsa önce bunlardan (yenilen canavarların eşyası); kademe, havuz ve kullanabilme süzgeçleri aynı, zar sayısı da. */
function esyaSec(party: readonly JourneyMember[], level: number, verilen: readonly string[], rng: Rng, once: ReadonlySet<string> = new Set()): JourneyPrize | null {
  const acik = ITEM_TIERS.filter((k) => level >= (SEVIYE[k] ?? 99));
  const ust = acik.slice(-2);
  const uyan = odulHavuzu().filter((it) => ust.includes(itemTier(it)) && !verilen.includes(it.id) && alabilenler(party, it).length > 0);
  // En üst nadirlik daha seyrek (aynı seçim zarı: önce kademe, sonra eşya).
  const kademe = rng() < data.ustNadirlikOrani ? ust[ust.length - 1] : ust[0];
  const list = uyan.filter((it) => itemTier(it) === kademe);
  const tasidigi = uyan.filter((it) => once.has(it.id));
  const it = sec(tasidigi.length ? tasidigi : list.length ? list : uyan, rng);
  return it ? { tur: 'esya', id: it.id, ad: it.name } : null;
}

function iksirSec(party: readonly JourneyMember[], level: number, rng: Rng, haric?: string): JourneyPrize | null {
  const x = agirlikli(data.iksirler.filter((p) => level >= p.enAz && level <= p.enCok && p.id !== haric && iksirAlabilenler(party, p.ad).length > 0), rng);
  return x ? { tur: 'iksir', id: x.id, ad: x.ad } : null;
}

/** TAS-VE-DORT-YER: partide kullanabilecek biri olan son evre (7) aile eşyaları; satılmaz (fiyatı yok), yalnız koşu sonunda sunulur. */
const sonEvreHavuzu = (party: readonly JourneyMember[], verilen: readonly string[]): Item[] =>
  items.filter((it) => it.yer && it.evre === 7 && !it.gizli && !verilen.includes(it.id) && alabilenler(party, it).length > 0);

/**
 * Uzun koşuyu bitirene sunulan yeni eşyalar (biri seçilir; koşuda kazanılanlardan ayrı). Tohumdan: ekran yeniden açılınca aynı. Eşya
 * asıl karaktere gideceği için kopyanın koşuda aldığı eşyalar ve ölümü sayılmaz. `sonEvreSeviye` ve üstünde tekliflerden biri 7. evre
 * aile silahı ya da kalkanıdır.
 */
export function akinEkOdulleri(j: JourneyState): string[] {
  const rng = seededRng((j.seed ^ ((j.route.stops.length + 1) * 0x9e3779b1)) >>> 0);
  const alinan = new Set(items.filter((it) => j.items?.includes(it.id)).map((it) => it.name));
  const party = j.party.map((m) => ({ ...m, status: { ...m.status, dead: false }, sheet: [...alinan].reduce((s, n) => (esyasiVar(s, n) ? esyaSil(s, n) : s), m.sheet) }));
  const son = j.level >= data.kosuSonu.sonEvreSeviye ? sec(sonEvreHavuzu(party, j.items ?? []), rng) : undefined;
  const out: string[] = son ? [son.id] : [];
  for (let i = out.length; i < data.kosuSonu.ekOdulTeklif; i++) {
    const p = esyaSec(party, j.level, [...(j.items ?? []), ...out], rng);
    if (p?.tur === 'esya') out.push(p.id);
  }
  return out;
}

/** Zaferden sonra sunulan üç ödül: eşya, iksir (partide ölü üye ya da yoldaş varsa onun yerine Diriltme) ve ek kısa dinlenme. `gorevPayi`: tamamlanan görev için sona ikinci bir eşya. `yenilen`: yenilen canavarların kimlikleri; üstlerindeki eşya ilk teklifte önceliklidir. */
export function akinOdulleri(j: JourneyState, party: readonly JourneyMember[], gorevPayi = false, yenilen: readonly string[] = []): JourneyPrize[] {
  const rng = seededRng((j.seed ^ ((j.stop + 1) * 0x9e3779b1)) >>> 0);
  const olu = dirilecekVar(party);
  const iksir = iksirSec(party, j.level, rng);
  const esya = esyaSec(party, j.level, j.items ?? [], rng, canavarEsyasi(yenilen)) ?? (olu ? iksir : iksirSec(party, j.level, rng, iksir && 'id' in iksir ? iksir.id : undefined));
  const pay = gorevPayi ? esyaSec(party, j.level, [...(j.items ?? []), ...(esya && 'id' in esya ? [esya.id] : [])], rng) : null;
  return [esya, olu ? { tur: 'diriltme' } as const : iksir, { tur: 'kisa' } as const, pay].filter((x): x is JourneyPrize => !!x);
}
