/**
 * Görev YAKINDA-SIFIR Tur 5 (kural sürümü 136; DECISIONS.md YAKINDA-SIFIR Tur 5): Mühür Taşı yuvası. Katalog Mühür Taşları
 * (`Item.muhur: 'tas'`) ve kalıcı efsun (`'efsun'`, Ancient Imbuement Relic) silah, zırh ya da tılsım yuvasına takılır; karakterde
 * `muhurYuva` (yoksa tılsım: K3 kararıyla eski davranış). Tılsım dışındaki yuvada taşın tılsım etkileri (taban `effects`, `passive`,
 * taban `paket.ilkeller`) uygulanmaz; yalnız o yuvanın güçleri (`paket.s136.ozellikler[].yuva`). Çerçeve (`Item.cerceve`) geçirildiği
 * taşın (`muhurCerceve`, yoksa taşınan ilk taş) yuvasıyla çalışır. ⚠ yorum: hangi zırh/silah parçasına takıldığı izlenmez (yuva türü
 * yeter); silah yuvası güçleri taşın bağlı silahıyla (`silahBagi`, yoksa ana silah). Saf.
 */
import { items } from '../data';
import type { CharacterSheet } from './stats';

export type MuhurYuva = 'silah' | 'zirh' | 'tilsim';
export const MUHUR_YUVALARI: readonly MuhurYuva[] = ['silah', 'zirh', 'tilsim'];
type SheetPart = Partial<Pick<CharacterSheet, 'itemNames' | 'muhurYuva' | 'muhurCerceve'>>;

const itemOf = (name: string) => items.find((i) => i.name === name);
/** Eşya yuvaya takılan türden mi (Mühür Taşı ya da kalıcı efsun). */
export const isSlotItem = (name: string): boolean => !!itemOf(name)?.muhur;
/** Eşya mühür çerçevesi mi. */
export const isFrame = (name: string): boolean => !!itemOf(name)?.cerceve;

/** Çerçevenin geçirildiği taşın adı: seçim geçerliyse o, yoksa taşınan ilk Mühür Taşı (yoksa null). */
export function framedStone(sheet: SheetPart, frame: string): string | null {
  const stones = (sheet.itemNames ?? []).filter((n) => itemOf(n)?.muhur === 'tas');
  const pick = sheet.muhurCerceve?.[frame];
  return pick && stones.includes(pick) ? pick : stones[0] ?? null;
}

/** Eşyanın yuvası: taş/efsun kendi seçimi (yoksa tılsım), çerçeve taşınınkini; yuvasız eşyada `undefined`. */
export function muhurSlot(sheet: SheetPart, name: string): MuhurYuva | undefined {
  const it = itemOf(name);
  if (it?.muhur) return sheet.muhurYuva?.[name] ?? 'tilsim';
  if (it?.cerceve) { const st = framedStone(sheet, name); return st ? muhurSlot(sheet, st) : undefined; }
  return undefined;
}

/** Taşın tılsım etkileri (taban `effects`/`passive`/`paket.ilkeller`) geçerli mi: yuvasız eşya ya da tılsım yuvası. */
export const tilsimEffectsOn = (sheet: SheetPart, name: string): boolean => {
  const s = muhurSlot(sheet, name);
  return s === undefined || s === 'tilsim';
};

/** Silah bağı geçerli mi: yuvasız eşya ya da silah yuvası (zırh/tılsım yuvasındaki taş silaha bağlanmaz). */
export const slotAllowsBind = (sheet: SheetPart, name: string): boolean => {
  const s = muhurSlot(sheet, name);
  return s === undefined || s === 'silah';
};

/** Çerçeve için bağ sorgusu: geçirildiği taşın adı (silah bağı taşınkini izler), değilse kendisi. */
export const bindNameOf = (sheet: SheetPart, name: string): string => (isFrame(name) ? framedStone(sheet, name) ?? name : name);
