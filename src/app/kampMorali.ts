/**
 * Görev METIN-DUZELT PR A: Game Master kurulumundaki "Herkes uzun dinlensin" de kamp sayılır: Gece Şiiri (Şair Koleji) ve Gök Rehberi
 * (Astrolog, açık havada) Serüven kampındaki Moral kazancını orada da verir (`journey/moral.ts` `imzaKampKazanci`). Yalnız Aktif ve
 * ayaktaki karakterlere, yalnız Moral'ı eksilmiş olana (`status.moral`; Moral ev kuralı açık savaştan sonra yazılır; yoksa zaten dolu),
 * en çoğuna kadar. Karakter listesindeki tek kişilik dinlenme kamp değil. Saf.
 */
import { currentStatus } from '../rules/characterRest';
import { aktifMi } from '../rules/kadro';
import { imzaKampKazanci, memberMoral, memberMoralMax } from '../journey/moral';
import type { SavedCharacter } from '../rules/builder';

export function kampMorali(characters: SavedCharacter[], acikHava: boolean): SavedCharacter[] {
  const kamp = characters.filter(aktifMi).map((c) => ({ id: c.id, name: c.sheet.name, sheet: c.sheet, status: currentStatus(c.sheet, c.status) }));
  const kazanc = imzaKampKazanci(kamp, acikHava);
  return characters.map((c) => {
    const m = kamp.find((x) => x.id === c.id);
    const n = kazanc[c.id] ?? 0;
    if (!m || !n || !c.status || c.status.moral === undefined || c.status.dead) return c;
    const moral = Math.min(memberMoralMax(m), memberMoral(m) + n);
    return moral === c.status.moral ? c : { ...c, status: { ...c.status, moral } };
  });
}
