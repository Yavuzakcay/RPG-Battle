/** Görev KUSANMA PR 2: zırh ya da kalkan değişince yuvasından çantaya dönen Mühür Taşlarının notu (bir sonraki değişikliğe dek). */
import { useRef } from 'react';
import { items } from '../data';
import type { CharacterSheet } from '../rules/stats';

const takili = (s: CharacterSheet): string[] => Object.values(s.yuvalar ?? {}).flat();
/** `once`'de yuvada olup `sonra`'da çantaya inmiş taşların adları. */
export const donenTaslar = (once: CharacterSheet, sonra: CharacterSheet): string[] => {
  if (!once.yuvalar || once.yuvalar === sonra.yuvalar) return [];
  const simdi = new Set(takili(sonra));
  return [...new Set(takili(once))].filter((id) => !simdi.has(id)).map((id) => items.find((i) => i.id === id)?.name).filter((n): n is string => !!n && !!sonra.canta?.includes(n));
};
export function useTasNotu(sheet: CharacterSheet): string[] {
  const son = useRef({ sheet, not: [] as string[] });
  if (son.current.sheet !== sheet) {
    const { itemNames, armorName, shield, yuvalar } = son.current.sheet;
    // Donanıma dokunmayan değişiklik (ad, puan) notu silmez.
    const ayni = itemNames === sheet.itemNames && armorName === sheet.armorName && shield === sheet.shield && yuvalar === sheet.yuvalar;
    son.current = { sheet, not: ayni ? son.current.not : donenTaslar(son.current.sheet, sheet) };
  }
  return son.current.not;
}
