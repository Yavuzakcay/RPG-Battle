/** Görev KUSANMA PR 2: büyülü silah, zırh ve kalkanın tek satırlık değeri (hasar ya da AC, bonusuyla). Oluşturucu, kart ve Akın ortak. */
import { armor, weapons, type Item } from '../data';
import { kalkanAc, kusanmaTuru, zirhKarti, type KusanmaSatiri } from '../rules/kusanma';
import { silahKarti, type SilahKarti } from '../rules/silahKarti';
import { turAdi } from '../rules/turAdi';
import { t } from '../i18n';
import { armorSummary, hasarAdi } from './equipmentText';
import { siradanYuva, yuvaMetni } from './yuvaMetni';

const hasar = (zar: string, bonus: number, tur: string, menzilli: boolean): string => {
  const e = t().equip;
  return `${zar}${bonus ? ` +${bonus}` : ''} ${hasarAdi(tur)} · ${menzilli ? e.ranged : e.melee}`;
};
/** Erişim ve menzil, silahın gerçek hâliyle: "20/60 ft, geri döner", "yakın dövüş ya da 30/60 ft", "erişim 10 ft". */
export function menzilMetni(k: Pick<SilahKarti, 'erisimFt' | 'menzil' | 'doner'>): string {
  const e = t().equip;
  const uzak = k.menzil ? `${e.prop.range(k.menzil[0], k.menzil[1])}${k.doner ? `, ${e.doner}` : ''}` : '';
  return [...k.erisimFt.map((ft) => (ft > 5 ? e.erisim(ft) : e.melee)), uzak].filter(Boolean).join(` ${e.veya} `);
}
/** "1d8 (1d10) +3 kesici · yakın dövüş · INT". */
export function silahKartMetni(k: SilahKarti): string {
  const e = t().equip, b = k.bonus ? ` +${k.bonus}` : '';
  const zar = k.turler.length > 1 ? `${k.turler.map((x) => `${k.zar} ${hasarAdi(x)}`).join(' + ')}${b}` : `${k.zar}${k.ikiEl ? ` (${k.ikiEl})` : ''}${b} ${hasarAdi(k.turler[0] as string)}`;
  return [zar, menzilMetni(k), k.yetenek ? e.saldiriYetenegi[k.yetenek] ?? k.yetenek.toUpperCase() : ''].filter(Boolean).join(' · ');
}
/** Büyülü eşyanın tür adı (`rules/turAdi.ts`), değeri ve taş yuvası; `taban` seçilmemişse yalnız bonus. */
export const kusanmaDegeri = (it: Item, taban: string | null): string => [deger(it, taban), yuvaMetni(it)].filter(Boolean).join(' · ');
function deger(it: Item, taban: string | null): string {
  const tur = kusanmaTuru(it), ad = turAdi(it, taban);
  if (tur === 'kalkan') return `AC +${kalkanAc(it)}`;
  if (tur === 'kol') return t().equip.kol(it.effects.acBonus ?? 0);
  if (tur === 'odak') return t().equip.odak(it.bonus?.spellAttack ?? 0);
  if (tur === 'eldiven') return t().equip.eldiven(it.bonus?.unarmed ?? 0);
  if (tur === 'zirh') { const a = taban ? zirhKarti(it, taban) : null; return a ? `${ad} · ${armorSummary(a)}` : ''; }
  const k = taban ? silahKarti(it, taban) : null;
  return k ? `${ad} · ${silahKartMetni(k)}` : it.bonus?.weapon ? `+${it.bonus.weapon}` : '';
}
export function satirDegeri(x: KusanmaSatiri): string {
  if (x.tur === 'tas') return t().builder.wiz.stoneInBag;
  if (x.it) return kusanmaDegeri(x.it, x.taban);
  if (x.tur === 'kalkan') return `${t().equip.shield} · ${siradanYuva()}`;
  const a = armor.find((y) => y.name === x.ad), w = weapons.find((y) => y.name === x.ad);
  const d = a ? armorSummary(a) : w ? hasar(w.damage, 0, w.damageType, w.ranged) : '';
  return d && `${d} · ${siradanYuva()}`;
}
