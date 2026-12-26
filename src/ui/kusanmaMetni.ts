/** Görev KUSANMA PR 2: büyülü silah, zırh ve kalkanın tek satırlık değeri (hasar ya da AC, bonusuyla). Oluşturucu, kart ve Akın ortak. */
import { armor, weapons, type Item } from '../data';
import { kalkanAc, kusanmaTuru, silahKarti, zirhKarti, type KusanmaSatiri } from '../rules/kusanma';
import { t } from '../i18n';
import { armorSummary } from './equipmentText';

const hasar = (zar: string, bonus: number, tur: string, menzilli: boolean): string => {
  const e = t().equip;
  return `${zar}${bonus ? ` +${bonus}` : ''} ${e.damageType[tur] ?? tur} · ${menzilli ? e.ranged : e.melee}`;
};
/** Büyülü eşya; `taban` seçilmemişse yalnız bonus. */
export function kusanmaDegeri(it: Item, taban: string | null): string {
  const tur = kusanmaTuru(it);
  if (tur === 'kalkan') return `AC +${kalkanAc(it)}`;
  if (tur === 'zirh') { const a = taban ? zirhKarti(it, taban) : null; return a ? armorSummary(a) : ''; }
  const k = taban ? silahKarti(it, taban) : null;
  return k ? hasar(k.zar, k.bonus, k.tur, k.silah.ranged) : it.bonus?.weapon ? `+${it.bonus.weapon}` : '';
}
export function satirDegeri(x: KusanmaSatiri): string {
  if (x.tur === 'tas') return t().builder.wiz.stoneInBag;
  if (x.it) return kusanmaDegeri(x.it, x.taban);
  if (x.tur === 'kalkan') return t().equip.shield;
  const a = armor.find((y) => y.name === x.ad), w = weapons.find((y) => y.name === x.ad);
  return a ? armorSummary(a) : w ? hasar(w.damage, 0, w.damageType, w.ranged) : '';
}
