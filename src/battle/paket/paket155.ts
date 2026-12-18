/**
 * Görev PAKET-DUZELT-155 (kural sürümü 155; DECISIONS.md PAKET-DUZELT-155): ilkellerin sürüm katmanı. Veride ilkelin `s155`
 * alanı (aynı ilkelin alanları) 155+ savaşta savaş başında ilkelin üstüne yazılır, 154 ve altında atılır: eski kayıt ve
 * eski sürümle kurulan savaş eski davranışla oynar (torba savaşçıda kopya; replay paketten bağımsız). Yaprak modül.
 */
import type { Combatant } from '../types';
import type { Ilkel, PaketBag } from './bag';
import { PAKET155_VERSION } from '../paket155Surum';
import { ucusAt } from '../flightPrim';

/** İlkelin 155 katmanı (155+ birleşir, altında atılır). Katmansız ilkel aynen döner. */
export function ilkel155(p: Ilkel, rules: number): Ilkel {
  const layer = p.s155;
  if (layer === undefined) return p;
  const { s155: _s, ...rest } = p;
  return (rules >= PAKET155_VERSION && typeof layer === 'object' && layer !== null ? { ...rest, ...(layer as Record<string, unknown>) } : rest) as Ilkel;
}

/** Torbadaki bütün ilkellere sürüm katmanı. */
export function bag155(bag: PaketBag, rules: number): PaketBag {
  if (!bag.ozellikler.some((f) => f.ilkeller.some((p) => p.s155 !== undefined))) return bag;
  return { ...bag, ozellikler: bag.ozellikler.map((f) => (f.ilkeller.some((p) => p.s155 !== undefined) ? { ...f, ilkeller: f.ilkeller.map((p) => ilkel155(p, rules)) } : f)) };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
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

/** Savaş başı (`create.ts` `startBattle`): savaşçının paket torbası savaşın kural sürümüyle (katman, 155+ sınıf seviyeleri). */
export function paket155(c: Combatant, rules: number): Combatant {
  if (!c.paket) return c;
  let bag = bag155(c.paket, rules);
  if (rules >= PAKET155_VERSION) bag = bagLevels155(c, bag);
  return bag === c.paket ? c : { ...c, paket: bag };
}
