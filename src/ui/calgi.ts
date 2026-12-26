/** UNUTULANLAR-1 PR 3: çalgı çizimleri (`data/calgi.json`; yalnız görünüm, tembel parçalar içe aktarır). */
import data from '../../data/calgi.json';
import { getLang } from '../i18n';
import type { CharacterSheet } from '../rules/stats';

const CALGILAR = data.calgilar as Record<string, { tr: string; dosya: string }>;
export const CALGI_IDS = Object.keys(CALGILAR);
/** Bir çalgının çizim numaraları (1–3). */
export const CALGI_GORUNUM = Array.from({ length: data.gorunum }, (_, i) => i + 1);
/** Donanım adımında çalgı bölümü seçim yapılmadan da görünen sınıflar. */
export const calgiSinifi = (classId: string): boolean => data.siniflar.includes(classId);
export const isCalgi = (id: string): boolean => id in CALGILAR;
/** Türkçe arayüzde İngilizce adın yanına yazılan ad; aynıysa ya da İngilizcede boş. */
export const calgiTr = (id: string, name: string): string => { const tr = CALGILAR[id]?.tr ?? ''; return getLang() === 'en' || tr === name ? '' : tr; };
/** Çizim yolu (`public/`): 256 px ya da 96 px kopya; geçersiz numara 1. çizim. */
export const calgiGorsel = (id: string, n = 1, kucuk = false): string =>
  `esya/calgi/${kucuk ? 'kucuk/' : ''}${CALGILAR[id]?.dosya ?? ''}-${CALGI_GORUNUM.includes(n) ? n : 1}.webp`;
export const calgiSecimi = (s: Pick<CharacterSheet, 'calgiGorunum'>, id: string): number => {
  const n = s.calgiGorunum?.[id] ?? 1;
  return CALGI_GORUNUM.includes(n) ? n : 1;
};
