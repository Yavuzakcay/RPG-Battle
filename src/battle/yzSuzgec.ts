/**
 * Görev YZ-HIZ: yapay zekâ denemesinde erken bitirme (yaprak modül). Yapay zekâ bir komutu çoğu kez yalnız "yapılabilir mi, alanda
 * dost var mı, koşulu kötü mü" diye dener; yanıt belli olur olmaz (save, hasar, tepki ve komut sonu kancalarından önce) süzgece
 * sorulur, süzgeç doğru derse komut kendi hatasıyla biter. Süzgeç yalnız `alanSuzgeci`/`saldiriSuzgeci` içinde ve bir kez sorulur
 * (iç içe patlama ve saldırılara karışmaz); oyuncu komutunda, gerçek adımda ve önizlemede süzgeç yoktur: motor aynen çalışır.
 */
import type { RollMode } from '../rules/dice';
import type { Offset } from '../rules/hex';
import type { Combatant } from './types';

/** Yapay zekânın hız kısayolları (yalnız testte kapatılır: kısayollu ve kısayolsuz karar aynı olmalı, `yzHiz.test.ts`). */
export const yzHiz = { acik: true };

/**
 * `etkilenen`: save atacaklar (korunanlar çıkmış); `alan`: alandaki herkes; `siper`: etkilenenlerin en yüksek siperi (0, 2, 5).
 * `tur` verilmişse (kalıcı alan büyüsü) siper kesindir: her etkilenenin kurtarma olayı bu siperle ve bu hasar türüyle ('' = türsüz) yazılacak.
 * Doğruysa deneme biter (alan reddedilir ya da sorunun yanıtı bellidir).
 */
export type AlanSuzgec = (etkilenen: readonly Combatant[], alan: readonly Combatant[], siper: number, tur?: string) => boolean;
/** Saldırı zarından hemen önce bilinenler: olayda yazılacak hedef, kip, siper, otomatik ıska ve ana hasar türü. */
export interface SaldiriOnu { targetId: string; mode: RollMode; cover: number; autoMiss: boolean; damageType: string }
/** Doğruysa deneme biter: komut geçerli, ilk saldırısı bu koşullarda. */
export type SaldiriSuzgec = (on: SaldiriOnu) => boolean;
/** Süzgecin bitirdiği denemenin hatası (komutun kendi sonucu değildir: deneme önbelleğine yazılmaz). */
export const SUZULDU = 'yz-suzuldu';

let alan: AlanSuzgec | null = null;
let karsiRed = true;
let saldiri: SaldiriSuzgec | null = null;
/** `karsiSavaRed`: büyücünün Counterspell'e karşı save'i de ret sayılır (kendi tarafına save attıran alan seçilmeyecekse). */
export function alanSuzgeci<T>(f: AlanSuzgec, run: () => T, karsiSavaRed = true): T {
  alan = f; karsiRed = karsiSavaRed;
  try { return run(); } finally { alan = null; }
}
export function saldiriSuzgeci<T>(f: SaldiriSuzgec, run: () => T): T {
  saldiri = f;
  try { return run(); } finally { saldiri = null; }
}
/** Kurulacak kalıcı alanın altıgenleri belli olunca (menzil, görüş, slot denetimleri geçmiş). Doğruysa deneme biter. */
export type ZeminSuzgec = (hexes: Offset[]) => boolean;
let zemin: ZeminSuzgec | null = null;
export function zeminSuzgeci<T>(f: ZeminSuzgec, run: () => T): T {
  zemin = f;
  try { return run(); } finally { zemin = null; }
}
export const zeminSuzgeciVar = (): boolean => zemin !== null;
export function zeminSuzuldu(hexes: Offset[]): boolean {
  if (!zemin) return false;
  const f = zemin;
  zemin = null;
  return f(hexes);
}
/**
 * Yapay zekâ denemesi reddin nedenini okumaz: bütçede yolu olmayan yürüyüş, gereken hareketi yazmak için bütçesiz ikinci yol
 * aramasını (haritanın tamamı) yapmaz. Yalnız ret metni değişir.
 */
let nedensiz = false;
export function nedensizDene<T>(run: () => T): T {
  const once = nedensiz;
  nedensiz = yzHiz.acik;
  try { return run(); } finally { nedensiz = once; }
}
export const nedenGerekmez = (): boolean => nedensiz;
export const alanSuzgeciVar = (): boolean => alan !== null;
export const karsiSaveRed = (): boolean => alan !== null && karsiRed;
export function alanSuzuldu(etkilenen: ReadonlyArray<{ c: Combatant; lof?: { cover: number } | null }>, hepsi: ReadonlyArray<{ c: Combatant }>, tur?: string): boolean {
  if (!alan) return false;
  const f = alan;
  alan = null;
  return f(etkilenen.map((x) => x.c), hepsi.map((x) => x.c), etkilenen.reduce((m, x) => Math.max(m, x.lof?.cover ?? 0), 0), tur);
}
/** `temiz` değilse (yönü değişmiş saldırı, fırsat saldırısı, önce başka olay) süzgeç sorulmadan kalkar, deneme tam yürür. */
export function saldiriSuzuldu(on: SaldiriOnu, temiz: boolean): boolean {
  if (!saldiri) return false;
  const f = saldiri;
  saldiri = null;
  return temiz && f(on);
}
/** Kurulu saldırı süzgecini kaldırıp verir (büyüye yapım tepkisi, Counterspell, olabilir: `executeCastWith2` ayrıca sorar). */
export function saldiriSuzgeciAl(): SaldiriSuzgec | null {
  const f = saldiri;
  saldiri = null;
  return f;
}
