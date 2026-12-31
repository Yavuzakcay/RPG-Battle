/**
 * Görev PAKET-DUZELT-155 (kural sürümü 155; DECISIONS.md PAKET-DUZELT-155): ilkellerin sürüm katmanı. Veride ilkelin `s155`
 * alanı (aynı ilkelin alanları) 155+ savaşta savaş başında ilkelin üstüne yazılır, 154 ve altında atılır: eski kayıt ve
 * eski sürümle kurulan savaş eski davranışla oynar (torba savaşçıda kopya; replay paketten bağımsız). Yaprak modül.
 */
import type { Combatant } from '../types';
import type { Ilkel, PaketBag } from './bag';
import { PAKET155_VERSION } from '../paket155Surum';
import { PAKET156_VERSION } from '../paket156Surum';
import { ALT_SINIF_VERI2_VERSION, ALT_SINIF_VERI3_VERSION, ALT_SINIF_VERI_VERSION, KUCUK_MOTOR_VERSION, KUCUK_MOTOR2_VERSION, KUCUK_MOTOR3_VERSION } from '../altSinifVeriSurum';
import { METIN_DUZELT6_VERSION } from '../metinDuzelt6Surum';
import { KATALOG_GUC_VERSION } from '../katalogGucSurum';
import { FIRLATMA_YUZEY_VERSION } from '../firlatmaYuzeySurum';
import { HASAR_YUZEY_VERSION } from '../hasarYuzeySurum';
import { YAKIN_KARSILIK_VERSION } from '../yakinKarsilikSurum';
import { UC_VERSION } from '../ucAltSinifSurum';
import { ucusAt } from '../flightPrim';
import { classData } from '../../data';
import { externalSubclasses } from '../../rules/subclasses';

/** İlkelin 155 katmanı (155+ birleşir, altında atılır). Katmansız ilkel aynen döner. */
export function ilkel155(p: Ilkel, rules: number): Ilkel {
  const layer = p.s155;
  if (layer === undefined) return p;
  const { s155: _s, ...rest } = p;
  return (rules >= PAKET155_VERSION && typeof layer === 'object' && layer !== null ? { ...rest, ...(layer as Record<string, unknown>) } : rest) as Ilkel;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** 156 ve sonrasının katmanları (artan sürüm sırası; ALT-SINIF-VERI-1: `s195`–`s197`; KUCUK-MOTOR: `s198`–`s202`; METIN-DUZELT PR H: `s211`; KATALOG-GUC: `s218`; FIRLATMA-YUZEY: `s219`; HASAR-YUZEY: `s220`; YAKIN-KARSILIK: `s222`; UC-ALT-SINIF: `s228`). Yeni katman şemaya da yazılır (`ilkelSema.ts`). */
const KATMANLAR = [['s156', PAKET156_VERSION], ['s195', ALT_SINIF_VERI_VERSION], ['s196', ALT_SINIF_VERI2_VERSION], ['s197', ALT_SINIF_VERI3_VERSION], ['s198', KUCUK_MOTOR_VERSION], ['s199', KUCUK_MOTOR2_VERSION], ['s202', KUCUK_MOTOR3_VERSION], ['s211', METIN_DUZELT6_VERSION], ['s218', KATALOG_GUC_VERSION], ['s219', FIRLATMA_YUZEY_VERSION], ['s220', HASAR_YUZEY_VERSION], ['s222', YAKIN_KARSILIK_VERSION], ['s228', UC_VERSION]] as const;

/**
 * PAKET-DUZELT-156: ilkelin sürüm katmanları ve sürüm alt sınırı. `surumMin: N` olan ilkel N'nin altındaki savaşta yok (bu
 * sürümle gelen yeni ilkel); `s<N>` N+ savaşta ilkelin üstüne yazılır, `s<N>.kapali: true` ilkeli N+ savaştan çıkarır (yerini
 * yeni ilkel alır), altında katman atılır. Düşen ilkel `null`.
 */
export function ilkel156(p: Ilkel, rules: number): Ilkel | null {
  if (typeof p.surumMin === 'number' && rules < p.surumMin) return null;
  // Görev BOYUT-ALT-SINIF: `surumMax: N` olan ilkel N'nin üstündeki savaşta yok (yerini yeni ilkel aldı).
  if (typeof p.surumMax === 'number' && rules > p.surumMax) return null;
  let q = p;
  if (q.surumMax !== undefined) { const { surumMax: _x, ...rest } = q; q = rest as Ilkel; }
  if (q.surumMin !== undefined) { const { surumMin: _m, ...rest } = q; q = rest as Ilkel; }
  for (const [ad, surum] of KATMANLAR) {
    const layer = q[ad];
    if (layer === undefined) continue;
    const { [ad]: _s, ...rest } = q;
    if (rules < surum || !isObj(layer)) { q = rest as Ilkel; continue; }
    if (layer.kapali === true) return null;
    q = { ...rest, ...layer } as Ilkel;
  }
  return q;
}

const layered = (p: Ilkel): boolean => p.s155 !== undefined || p.surumMin !== undefined || p.surumMax !== undefined || KATMANLAR.some(([ad]) => p[ad] !== undefined);

/** Torbadaki bütün ilkellere sürüm katmanları (155, 156, 195; düşen ilkeller çıkar). */
export function bag155(bag: PaketBag, rules: number): PaketBag {
  if (!bag.ozellikler.some((f) => f.ilkeller.some(layered))) return bag;
  return { ...bag, ozellikler: bag.ozellikler.map((f) => (f.ilkeller.some(layered)
    ? { ...f, ilkeller: f.ilkeller.map((p) => ilkel156(ilkel155(p, rules), rules)).filter((p): p is Ilkel => p !== null) } : f)) };
}
/** Seviye tablosu (`{ "3": x, "11": y }`): bütün anahtarlar sayı (`core.ts` `byLevel` ile aynı okuma). */
const isLevelTable = (v: Record<string, unknown>): boolean => { const k = Object.keys(v); return k.length > 0 && k.every((x) => /^\d+$/.test(x)); };

/**
 * Değerdeki seviye belirteçleri (`$lvlYari`, `$lvl2`, `$lvl`; `core.ts` `formul` ile aynı sıra) ve seviye tabloları verilen
 * seviyeyle çözülür (tablo eşiğin altındaysa 0: `formul` gibi). İç içe nesne/dizi gezilir; başka alan aynen.
 */
export function atLevel(v: unknown, level: number): unknown {
  if (typeof v === 'string') return v.replace(/\$(lvlYari|lvl2|lvl)/g, (_, k: string) => String(k === 'lvlYari' ? Math.max(1, Math.floor(level / 2)) : k === 'lvl2' ? 2 * level : level));
  if (Array.isArray(v)) return v.map((x) => atLevel(x, level));
  if (!isObj(v)) return v;
  if (isLevelTable(v)) {
    const hit = Object.entries(v).filter(([l]) => level >= Number(l)).sort((a, b) => Number(b[0]) - Number(a[0]))[0];
    return hit ? atLevel(hit[1], level) : 0;
  }
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, atLevel(x, level)]));
}

/** İlkel kendi sınıf seviyesiyle: belirteçler ve tablolar, uçuş eşiği (`ucusAt`), çağrının seviyesi (`seviye155`). */
function ilkelAt(p: Ilkel, level: number): Ilkel {
  const q = (typeof p.seviyeEsigi === 'number' ? (({ seviyeEsigi: _e, esikSonrasi: _s, ...rest }) => rest)(ucusAt(p, level)) : p) as Ilkel;
  const out = atLevel(q, level) as Ilkel;
  return q.tur === 'cagir' ? { ...out, seviye155: level } : out;
}

/**
 * PAKET-DUZELT-155 (155+): çoklu sınıfta birleşen torbanın `$lvl`'i (`core.ts` `paketLevel`) torbanın ilk alt sınıfının sınıf
 * seviyesini okur. İlk alt sınıftan başka alt sınıfın özellikleri ve çağırdıkları yaratıklar savaş başında kendi sınıf
 * seviyesiyle çözülür (`classLevels`, alt sınıf kimliği → o sınıfın seviyesi). Tek sınıflı savaşçıda ve ilk alt sınıfta değişmez.
 */
export function bagLevels155(c: Pick<Combatant, 'classLevels'>, bag: PaketBag): PaketBag {
  const levels = c.classLevels;
  if (!levels) return bag;
  const own = (f: { altSinif?: string }) => (f.altSinif && f.altSinif !== bag.altSinif ? levels[f.altSinif] : undefined);
  if (!bag.ozellikler.some((f) => own(f) !== undefined)) return bag;
  const yaratiklar = { ...(bag.yaratiklar ?? {}) };
  const ozellikler = bag.ozellikler.map((f) => {
    const level = own(f);
    if (level === undefined) return f;
    for (const p of f.ilkeller) {
      const ref = p.tur === 'cagir' && typeof p.yaratik === 'string' ? p.yaratik : undefined;
      if (ref && bag.yaratiklar?.[ref]) yaratiklar[ref] = atLevel(bag.yaratiklar[ref], level) as Record<string, unknown>;
    }
    return { ...f, ilkeller: f.ilkeller.map((p) => ilkelAt(p, level)) };
  });
  return { ...bag, ozellikler, ...(bag.yaratiklar ? { yaratiklar } : {}) };
}

/** Alt sınıfın sınıfı (oyunun kendi alt sınıfları ve dış paketler). */
const classOfSub = (sub: string | undefined): string | undefined =>
  sub ? (classData.subclasses.find((s) => s.id === sub) ?? externalSubclasses().find((s) => s.id === sub))?.class : undefined;
/** Kaynak başvurusu taşıyan alanlar (`{ id, maliyet }`). */
const KAYNAK_ALANLARI = ['kaynak', 'yenile', 'ekKaynak', 'yedek'] as const;

/**
 * PAKET-DUZELT-156 (156+): çoklu sınıfta birden çok sınıfın verdiği kaynak sınıf başına ayrı havuz (`mcImpl.renames`:
 * Cleric + Paladin'de `channelDivinity@cleric` / `channelDivinity@paladin`). Paket ilkelinin kaynak başvurusu (`kaynak`,
 * `yenile`, `ekKaynak`, `yedek`) savaşçıda yoksa özelliğin alt sınıfının sınıfının havuzuna çevrilir. Tek sınıfta değişmez.
 */
export function bagPools156(c: Pick<Combatant, 'resources'>, bag: PaketBag): PaketBag {
  const res = c.resources ?? {};
  if (!Object.keys(res).some((k) => k.includes('@'))) return bag;
  const fix = (p: Ilkel, cls: string): Ilkel => {
    let out = p;
    for (const k of KAYNAK_ALANLARI) {
      const ref = out[k] as { id?: unknown } | undefined;
      if (!isObj(ref) || typeof ref.id !== 'string' || ref.id in res) continue;
      const to = `${ref.id}@${cls}`;
      if (to in res) out = { ...out, [k]: { ...ref, id: to } } as Ilkel;
    }
    return out;
  };
  let changed = false;
  const ozellikler = bag.ozellikler.map((f) => {
    const cls = classOfSub(f.altSinif ?? bag.altSinif);
    if (!cls) return f;
    const ilkeller = f.ilkeller.map((p) => fix(p, cls));
    if (ilkeller.every((p, i) => p === f.ilkeller[i])) return f;
    changed = true;
    return { ...f, ilkeller };
  });
  return changed ? { ...bag, ozellikler } : bag;
}

/** Savaş başı (`create.ts` `startBattle`): savaşçının paket torbası savaşın kural sürümüyle (katman, 155+ sınıf seviyeleri, 156+ sınıf havuzları). */
export function paket155(c: Combatant, rules: number): Combatant {
  if (!c.paket) return c;
  let bag = bag155(c.paket, rules);
  if (rules >= PAKET155_VERSION) bag = bagLevels155(c, bag);
  if (rules >= PAKET156_VERSION) bag = bagPools156(c, bag);
  return bag === c.paket ? c : { ...c, paket: bag };
}
