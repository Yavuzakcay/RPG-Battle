/**
 * Görev ASTROLOG-BURC: Astrolog'un Burç Ruhu seçimi (`data/burclar.json`). Seçim karakterde `featureChoices[BURC_KEY]`;
 * uzun dinlenmede değişir (`data/secim-degisim.json`). Savaştaki etkisi `src/battle/burc.ts`. Saf.
 */
import data from '../../data/burclar.json';
import type { CharacterSheet } from './stats';

export interface Burc {
  id: string; simge: string; ad: { tr: string; en: string }; kisa: { tr: string; en: string };
  /** Süren etki alanları (`ActiveEffect`); `dostFt`: yalnız bu uzaklıkta dost varken, `auraFt`: bu yarıçaptaki dostlara da. */
  etki?: Record<string, unknown>; dostFt?: number; auraFt?: number;
  /** Turda bir isabete ek hasar, menzilli saldırıda isabet eki, Yardım menzili, yürüme hızı kadar yüzme hızı. */
  isabet?: { zar: string; tur: string }; menzilliIsabet?: number; yardimFt?: number; yuzme?: boolean;
}
export const BURCLAR = data.burclar as unknown as Burc[];
/** Seçimin `featureChoices` anahtarı = özelliğin kimliği (`<sınıf>/<alt sınıf>:<özellik>`). */
export const BURC_KEY = data.ozellik;
export const BURC_VARSAYILAN = data.varsayilan;
/** Başak'ın iyileştirme hakkı (`data/imza.json` `kaynaklar`): yalnız bu burçta. */
export const BURC_KAYNAK = 'imzaBurcSifa';
const [SINIF, ALT] = (BURC_KEY.split(':')[0] as string).split('/') as [string, string];
const BY_ID = new Map(BURCLAR.map((b) => [b.id, b]));

export const burcById = (id: string | undefined): Burc | undefined => (id ? BY_ID.get(id) : undefined);
export const burcIkon = (id: string, kucuk = false): string => `${import.meta.env?.BASE_URL ?? '/'}burc/${kucuk ? 'kucuk/' : ''}${id}.webp`;

type Kagit = Pick<CharacterSheet, 'classId' | 'level' | 'subclassId' | 'classes' | 'featureChoices'>;
/** Kâğıtta Burç Ruhu var mı (3+ seviye Astrolog; çoklu sınıfta o sınıfın seviyesi). */
export const burcluMu = (s: Kagit): boolean => (s.classes?.length ? s.classes.some((e) => e.classId === SINIF && e.subclassId === ALT && e.level >= 3)
  : s.classId === SINIF && s.subclassId === ALT && s.level >= 3);
/** Kâğıdın burcu: seçilen; boş ya da bilinmeyense Koç. Burç Ruhu yoksa `undefined`. */
export function sheetBurc(s: Kagit): string | undefined {
  if (!burcluMu(s)) return undefined;
  const id = s.featureChoices?.[BURC_KEY];
  return burcById(id) ? id : BURC_VARSAYILAN;
}

/** Başak dışındaki burçta iyileştirme hakkı yoktur (dinlenme ekranı ve savaş aynı listeyi görür). */
export function burcKaynaklari(s: Kagit, r: Record<string, number>): Record<string, number> {
  if (!(BURC_KAYNAK in r) || sheetBurc(s) === 'basak') return r;
  const { [BURC_KAYNAK]: _b, ...rest } = r;
  return rest;
}

/** Eski kayıt: burcu seçilmemiş Astrolog Koç olur; adları döner (bir kerelik bildirim). Değişiklik yoksa aynı liste. */
export function migrateBurc<T extends { sheet: CharacterSheet }>(list: T[]): { list: T[]; adlar: string[] } {
  const adlar: string[] = [];
  const out = list.map((c) => {
    const id = sheetBurc(c.sheet);
    if (!id || c.sheet.featureChoices?.[BURC_KEY] === id) return c;
    adlar.push(c.sheet.name);
    return { ...c, sheet: { ...c.sheet, featureChoices: { ...(c.sheet.featureChoices ?? {}), [BURC_KEY]: id } } };
  });
  return adlar.length ? { list: out, adlar } : { list, adlar };
}
