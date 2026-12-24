/**
 * Görev DOKUNMA: sihirbazda kaydedilmemiş değişiklik var mı (çıkışta sorulur). Taslak, sihirbazın açıldığı hâliyle karşılaştırılır:
 * hazır gelen öneriler ve açılıştaki kendiliğinden düzeltmeler değişiklik sayılmaz; değiştirip geri alınan seçim de sayılmaz.
 * `geriGelen`: sayfa yenilenince geri gelen yarım taslak (Görev SAGLAMLIK) hep kaydedilmemiş sayılır.
 */
import type { SavedCharacter } from '../../rules/builder';
import { cleanStory } from '../../rules/story';

/** Alan sırasından ve boş (`undefined`) alanlardan bağımsız yazım. */
function yaz(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(yaz).join(',')}]`;
  if (!v || typeof v !== 'object') return JSON.stringify(v) ?? 'null';
  const o = v as Record<string, unknown>;
  return `{${Object.keys(o).filter((k) => o[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${yaz(o[k])}`).join(',')}}`;
}

export function degisti(ilk: SavedCharacter, son: SavedCharacter, geriGelen = false): boolean {
  if (geriGelen) return true;
  if (ilk === son) return false;
  return yaz({ ...ilk, hikaye: cleanStory(ilk.hikaye) }) !== yaz({ ...son, hikaye: cleanStory(son.hikaye) });
}
