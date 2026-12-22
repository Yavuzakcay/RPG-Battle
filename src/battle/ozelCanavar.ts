/**
 * Görev BOSS-ATOLYESI (B, kural sürümü 124+): Game Master'ın kayıtlı canavarı (`src/app/bossAtolye.ts`). Savaşçının `monsterId`'si
 * şablonun kimliği; şablonun verisi (yetenekler, pasifler, efsanevi eylemler, tepkiler, büyüler, saldırı ekleri) bu kimlikle
 * bulunur, kapatılanlar burada süzülür. Kaydın kendi notları (hız, durum bağışıklığı, özellikler) şablonunkilerin yerine okunur.
 * Biçim değişince (Wild Shape/Polymorph) biçimin kaydı geçerli, süzgeç yok. Canavar adına özel kod yok.
 */
import type { Combatant } from './types';
import { formMonsterId } from './shapeMonsterCore';

/** Kayıtlı canavar kendi şablonuyla mı (biçim değişmemiş) savaşıyor; öyleyse kaydın bilgisi. */
export function ozelOf(c: Pick<Combatant, 'ozel' | 'monsterId' | 'shape'>, id?: string): Combatant['ozel'] {
  if (!c.ozel) return undefined;
  const now = formMonsterId(c);
  return now === c.monsterId && (id === undefined || id === now) ? c.ozel : undefined;
}

/** Şablon yeteneği kapatılmış mı (`yetenek:<id>`, `efsanevi:<id>`, `tepki:<id>`, `buyu`, `pasif`). */
export const ozelKapali = (c: Pick<Combatant, 'ozel' | 'monsterId' | 'shape' | 'tabanId' | 'bossProfil'>, key: string, id?: string): boolean =>
  !!kapaliListe(c, id)?.includes(key);

/** Kapatılanlar: kayıtlı canavarın şablonu ya da kâğıt bossun canavar tabanı (Görev MAHSER-YOL-A), biçim değişmemişken. */
export const kapaliListe = (c: Pick<Combatant, 'ozel' | 'monsterId' | 'shape' | 'tabanId' | 'bossProfil'>, id?: string): string[] | undefined =>
  ozelOf(c, id)?.kapali ?? (c.tabanId && !c.shape?.monster && (id === undefined || id === c.tabanId) ? c.bossProfil?.canavarTabani?.kapali : undefined);

/** Canavar notları (`Monster.unsupported`): kayıtlı canavarda kaydın kendi notları, yoksa canavar kaydının. */
export function notesOf(c: Pick<Combatant, 'ozel' | 'monsterId' | 'shape'>, m: { id: string; unsupported?: string[] }): string[] {
  return ozelOf(c, m.id)?.notlar ?? m.unsupported ?? [];
}
