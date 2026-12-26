/**
 * Eşya yükünün kaynak kimliği `pk-esya-<sahip>-<havuz>`: sahip eşyanın kendisi, evreli ailede (`Item.aile`) aile. Böylece kalkan evre
 * atlayınca harcanan yük yeni evreye taşınır (yuvadaki taş gibi). Yaprak, saf.
 */
import type { Item } from '../data';

export const yukSahibi = (it: Pick<Item, 'id' | 'aile'>): string => it.aile ?? it.id;
