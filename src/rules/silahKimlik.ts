/**
 * Görev KUSANMA (204): büyülü silahın kimliği `<taban silah>#<eşya>` (`AttackOption.weaponId`; ör. `longsword#stormbrand`). Aynı tabandan
 * düz silahla ayrı satır, ayrı bonus, ayrı isabet eki. Silah tablosunda arayan kod (`data/weapons.json`) `silahTabani` ile arar; kimlik
 * karşılaştırması (elde tutulan, bırakılan, bağlı, yüklenen silah) olduğu gibi. Yaprak modül.
 */
export const silahKimligi = (taban: string, esya?: string): string => (esya ? `${taban}#${esya}` : taban);
/** Silah kimliğinin tabanı (düz silahta kendisi). */
export const silahTabani = (id: string): string => { const i = id.indexOf('#'); return i < 0 ? id : id.slice(0, i); };
/** Büyülü silahın eşya kimliği (düz silahta undefined). */
export const silahEsyasi = (id: string | undefined): string | undefined => { const i = id?.indexOf('#') ?? -1; return i < 0 ? undefined : (id as string).slice(i + 1); };
