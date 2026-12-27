/** Görev TAS-VE-DORT-YER: kartlardaki taş yuvası satırı ("Sv.2 taş yuvası"; `rules/yuvaKademe.ts`). Zırh yerinin seviyeyle büyüyen payı burada yok. */
import type { Item } from '../data';
import { t } from '../i18n';
import { esyaYuvasi } from '../rules/yuvaKademe';

/** Eşyanın yuvası; yuva almayan eşyada boş metin. */
export const yuvaMetni = (it: Item): string => { const y = esyaYuvasi(it); return y ? t().equip.tasYuvasi(y.kademe, y.sayi) : ''; };
/** Sıradan zırh, kalkan ve silahın yuvası. */
export const siradanYuva = (): string => t().equip.tasYuvasi(1, 1);
