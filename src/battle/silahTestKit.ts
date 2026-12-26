/** Test yardımcısı (Görev KUSANMA): 204'ten beri büyülü silahın kendi satırı var (`<taban>#<eşya>`); o tabandan büyülü satır varsa o, yoksa düz silah. */
import { silahTabani } from '../rules/silahKimlik';

export function satirlar<T extends { weaponId?: string }>(options: readonly T[], taban: string): T[] {
  const hepsi = options.filter((o) => o.weaponId && silahTabani(o.weaponId) === taban), buyulu = hepsi.filter((o) => o.weaponId!.includes('#'));
  return buyulu.length ? buyulu : hepsi;
}
