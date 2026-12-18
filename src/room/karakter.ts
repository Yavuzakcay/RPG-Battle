/**
 * Görev ODA-6a: canlı karakter kâğıdı (ODA-TASARIM.md §9). Saf: karakter kopyasının yol tabanlı farkı, yaması ve üç
 * yönlü birleştirmesi. Savaş dışı ayrı bir hat: savaş olaylarına, kural sürümüne ve kayıt sürümüne dokunmaz.
 *
 * - Yol: düz nesnelerde alan adları; diziler ve ilkel değerler tek yaprak (dizinin tamamı bir yol). `id` hiç değişmez.
 * - Birleştirme: aynı tabandan iki değişiklik; farklı yollar ikisi de kalır, çakışan yolda (biri ötekinin öneki) `ust`
 *   (Game Master ya da odadaki güncel hâl) kazanır.
 */
import type { SavedCharacter } from '../rules/builder';
import { kanonikJson } from './hash';

/** Tek değişiklik: `yol` alanına `deger` yazılır; `sil` ise alan kaldırılır. */
export interface YamaAdimi { yol: string[]; deger?: unknown; sil?: true }
export type Yama = YamaAdimi[];

/** Bir yamada en çok bu kadar adım (protokol doğrulaması; tam kopya da değişmeyen alanları göndermez). */
export const YAMA_AZAMI = 400;

const duz = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const esit = (a: unknown, b: unknown): boolean => a === b || kanonikJson(a) === kanonikJson(b);
const kopyala = <T>(v: T): T => (v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T));
/** Prototip kirlenmesine karşı: bu adlar yol parçası olamaz. */
const YASAK = new Set(['__proto__', 'prototype', 'constructor']);

function farkIc(a: unknown, b: unknown, yol: string[], out: Yama): void {
  if (esit(a, b)) return;
  if (duz(a) && duz(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (yol.length === 0 && k === 'id') continue;
      if (!(k in b) || b[k] === undefined) { if (k in a && a[k] !== undefined) out.push({ yol: [...yol, k], sil: true }); continue; }
      farkIc(a[k], b[k], [...yol, k], out);
    }
    return;
  }
  out.push({ yol, deger: kopyala(b) });
}

/** `a`'dan `b`'ye yama (aynı karakter; `id` değişmez). Değişiklik yoksa boş. */
export function karakterFarki(a: SavedCharacter, b: SavedCharacter): Yama {
  const out: Yama = [];
  farkIc(a, b, [], out);
  return out;
}

/** Yama geçerli mi: yol dizisi dolu, `id`'ye ve yasak adlara dokunmuyor, adım sayısı sınırda. */
export function yamaGecerli(y: unknown): y is Yama {
  if (!Array.isArray(y) || y.length > YAMA_AZAMI) return false;
  return y.every((s) => duz(s) && Array.isArray(s.yol) && s.yol.length > 0 && s.yol.every((p) => typeof p === 'string' && !YASAK.has(p))
    && !(s.yol.length === 1 && s.yol[0] === 'id') && (s.sil === undefined || s.sil === true) && (s.sil === true || 'deger' in s));
}

/** Yamayı uygular (girdi değişmez). Yol üstünde düz nesne olmayan bir ara düğüm varsa o adım nesneyle değiştirilir. */
export function yamaUygula<T>(x: T, y: Yama): T {
  const kok = kopyala(x) as unknown as Record<string, unknown>;
  for (const s of y) {
    let d = kok;
    for (const p of s.yol.slice(0, -1)) {
      if (!duz(d[p])) d[p] = {};
      d = d[p] as Record<string, unknown>;
    }
    const son = s.yol[s.yol.length - 1] as string;
    if (s.sil) delete d[son];
    else d[son] = kopyala(s.deger);
  }
  return kok as unknown as T;
}

const onekMi = (a: string[], b: string[]): boolean => a.length <= b.length && a.every((p, i) => b[i] === p);
const cakisir = (a: string[], b: string[]): boolean => onekMi(a, b) || onekMi(b, a);

export interface Birlesim<T> { sonuc: T; /** `alt`'ın `ust` yüzünden atılan yolları (nokta ile birleşik). */ cakisan: string[] }

/**
 * Üç yönlü birleştirme: `taban`'dan çıkan iki sürüm. `ust` (Game Master / odadaki güncel hâl) önce, `alt`'ın (oyuncu)
 * `ust` ile çakışmayan değişiklikleri üstüne. Çakışan yolda `ust` kazanır.
 */
export function ucYonluBirlestir(taban: SavedCharacter, ust: SavedCharacter, alt: SavedCharacter): Birlesim<SavedCharacter> {
  const du = karakterFarki(taban, ust);
  const da = karakterFarki(taban, alt);
  const kalan: Yama = [];
  const cakisan: string[] = [];
  for (const s of da) {
    const c = du.find((u) => cakisir(u.yol, s.yol));
    // Aynı değeri yazan iki taraf çakışma sayılmaz.
    if (c && !(esit(c.yol, s.yol) && esit(c.deger, s.deger) && c.sil === s.sil)) cakisan.push(s.yol.join('.'));
    else if (!c) kalan.push(s);
  }
  return { sonuc: yamaUygula(ust, kalan), cakisan };
}

/** Yamanın dokunduğu üst düzey alanlar (bildirim metni için; `sheet.level` gibi iki düzey). */
export function yamaAlanlari(y: Yama): string[] {
  return [...new Set(y.map((s) => s.yol.slice(0, s.yol[0] === 'sheet' || s.yol[0] === 'status' ? 2 : 1).join('.')))];
}
