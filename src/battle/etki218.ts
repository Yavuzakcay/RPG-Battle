/**
 * Görev KATALOG-GUC (kural sürümü 218): eşya gücünün kartında yazan sınır ve koşullar, süren etkide `e218`. Yalnız 218+ eşya
 * verisinden gelir; 217 ve altı savaşta hiçbiri yoktur. Yaprak modül, saf.
 */
import type { ActiveEffect, BattleState, Combatant } from './types';

export interface Etki218 {
  /** İtilme koruması yalnız bu mesafeye (ft) kadar olan itme ve çekmelere karşı (Kaya Duruşu). */
  itmeEnCokFt?: number;
  /** Bu mesafedeki (ft) buhar yüzeyi görüşünü kesmez (Buhar Gözü). */
  buharGozuFt?: number;
  /** Etki, taşıyanın geçici canı bitince biter (zırh iksirleri). */
  tempBitince?: true;
  /** Yalnız menzilli büyü saldırısı zarına eklenen (paket `buyuGucu.yalnizMenzilli`). */
  menzilliBuyu?: number;
  /** Dodge gibi: hızı 0 olan, Blinded ya da Incapacitated yaratığa `attackedDis` işlemez (Çevik Takla İksiri). */
  savusma?: true;
  /** Bu etki sürerken isabet eden saldırı, vurulanın yerinde bu yarıçapta (ft) gürültü yapar (alarm; Gürleyen İtme Oku). */
  gurultuFt?: number;
  /** Ölüm kurtarma zarları dezavantajlı (Kumar Bedeli). */
  olumDez?: true;
  /** Yalnız bu hasar yüzey tepkimesinden geliyorsa bağışık: türün, taşıyan sudayken (Yalıtımlı Taban). */
  tepkimeBagisik?: string;
  /** Bu etki ateş ve ışıltıyı birlikte içeren bir etkiyle o turun sonuna dek kapanır (Kozmik Alev Çatlağı). */
  catlakKapatir?: true;
  /** Çatlak işareti: işaretli güçler kapalı; tur bitince kalkar. */
  catlak?: true;
  /** Hedef, etkiyi koyanın bu okuldan ilk büyüsüne karşı kurtarmalarını dezavantajlı atar (Çürütme). */
  okulDez?: string;
}

type Etkili = Pick<Combatant, 'effects'>;
export const buharGozuFt = (c: Etkili | undefined): number => Math.max(0, ...(c?.effects ?? []).map((e) => e.e218?.buharGozuFt ?? 0));
export const olumDez218 = (c: Etkili): boolean => !!c.effects?.some((e) => e.e218?.olumDez);
/** İtilme koruması bu mesafedeki harekete işliyor mu (sınırı olmayan koruma her zaman; mesafe verilmezse sınırlı koruma da işler). */
export const itmeKapsar = (e: ActiveEffect, ft?: number): boolean => ft === undefined || e.e218?.itmeEnCokFt === undefined || ft <= e.e218.itmeEnCokFt;

/** Reducer sonu: geçici cana bağlı etki, geçici can kalmayınca biter. Böyle etki yokken durum aynen döner. */
export function gecici218(next: BattleState): BattleState {
  let out = next;
  for (const [id, c] of Object.entries(next.combatants)) {
    if ((c.tempHp ?? 0) > 0 || !c.effects?.some((e) => e.e218?.tempBitince)) continue;
    out = { ...out, combatants: { ...out.combatants, [id]: { ...c, effects: c.effects.filter((e) => !e.e218?.tempBitince) } } };
  }
  return out;
}

/**
 * Rage'e benzer savaş duruşu: sahibinin kendi sınıf özelliğiyle (eşyayla değil) açtığı, en az 1 dakika süren ve AC, direnç, ek hasar,
 * saldırı avantajı ya da geçici can veren biçim (paket `bicim`; Kılıç Şarkısı, Sivri Kemik Biçimi…).
 */
export function savasDurusu218(c: Pick<Combatant, 'id' | 'effects' | 'paket'>): boolean {
  if (!c.effects?.length) return false;
  return !!c.paket?.ozellikler.some((f) => !f.key.startsWith('esya:') && f.ilkeller.some((p) => p.tur === 'bicim' && typeof p.sure === 'number' && p.sure >= 10
    && (['acBonusu', 'direncler', 'ekHasar', 'saldiriAvantaji', 'gecicCan'] as const).some((k) => p[k] !== undefined) && c.effects!.some((e) => e.id === `pk-bicim:${p.id as string}:${c.id}`)));
}

// ------------------------------------------------------------------ Kozmik Alev Çatlağı

const CATLAK_ID = 'k218:catlak';
/** Çatlak açık: işaretli güçler bu turun sonuna dek kapalı. */
export const catlakta = (c: Pick<Combatant, 'effects'> | undefined): boolean => !!c?.effects?.some((e) => e.e218?.catlak);
/** Tek vuruş (ya da büyü) ateş ve ışıltı hasarını birlikte taşıyor mu. */
export function kozmikVurus(vurus: ReadonlyArray<{ raw: number; type?: string | undefined }> | undefined): boolean {
  if (!vurus || !vurus.some((p) => p.raw > 0)) return false;
  const tur = (t: string) => vurus.some((p) => (p.type ?? '').trim().toLowerCase() === t);
  return tur('fire') && tur('radiant');
}
/** Çatlağın kapatacağı bir gücü var mı (218+ eşya verisi `catlakKapatir`). */
export const catlakAcilir = (c: Pick<Combatant, 'effects' | 'paket'>): boolean => !!c.effects?.some((e) => e.e218?.catlakKapatir)
  || !!c.paket?.ozellikler.some((f) => f.ilkeller.some((p) => p.catlakKapatir === true));
/** Çatlağın savaşçıya yazdığı: işaret ve kapanan görünmezlik (`suppressed`: etki sürüyorsa tur sonunda geri gelir). */
export function catlakYamasi(c: Combatant): Partial<Combatant> | null {
  if (catlakta(c)) return null;
  const perde = c.effects?.find((e) => e.e218?.catlakKapatir && e.grants?.includes('Invisible'));
  const gizli = !!perde && c.conditions.includes('Invisible') && !c.effects?.some((e) => e !== perde && !e.e218?.catlakKapatir && e.grants?.includes('Invisible'));
  return {
    effects: [...(c.effects ?? []), { id: CATLAK_ID, name: 'Kozmik Alev Çatlağı', sourceId: c.id, icon: '☄', e218: { catlak: true }, ...(gizli ? { suppressed: [{ condition: 'Invisible', by: perde!.id }] } : {}) }],
    ...(gizli ? { conditions: c.conditions.filter((x) => x !== 'Invisible') } : {}),
  };
}

/** Menzilli büyü saldırısına eklenen (süren etkilerin toplamı). */
export const menzilliBuyu218 = (c: Pick<Combatant, 'effects'>): number => (c.effects ?? []).reduce((n, e) => n + (e.e218?.menzilliBuyu ?? 0), 0);
/** Yüzey tepkimesinin (suda yayılan yıldırım) hasarına bağışık mı. */
export const tepkimeBagisik = (c: Pick<Combatant, 'effects'>, tur: string): boolean => !!c.effects?.some((e) => e.e218?.tepkimeBagisik === tur);
