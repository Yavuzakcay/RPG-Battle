/**
 * Görev METIN-DUZELT PR B (kural sürümü 201): kartında yazıp oyunda olmayan küçük eşya parçaları; savaşçının kendi verisinden okuyan
 * yardımcılar. Yaprak modül (motor modüllerini içe aktarmaz): `create.ts`, `features.ts`, `objectMotion.ts`, `commands.ts` okur.
 */
import { metinDuzelt2On } from './metinDuzelt2Surum';
import type { BattleState, Combatant, Command, UsableFeature } from './types';

type Paket = NonNullable<Combatant['paket']>;
type Ilkel = Paket['ozellikler'][number]['ilkeller'][number];
const esyaIlkelleri = (c: Pick<Combatant, 'paket'>): Ilkel[] => (c.paket?.ozellikler ?? []).flatMap((f) => (f.key.startsWith('esya:') ? f.ilkeller : []));
/**
 * Direnç delen etki bu vuruşta işler mi (`option`: silah saldırısı; yoksa büyü, alan ya da süren hasar): bağlı silahı olan eşya (Zırh Kıran
 * Balyoz, Vorpal Sword) yalnız o silahla, `saldiri: yakin` yalnız yakın dövüşte. Eşyadan gelmeyen etki hep.
 */
export function delmeGecerli(c: Pick<Combatant, 'paket'>, effectId: string, option?: { weaponId?: string; ranged: boolean; spell?: boolean }): boolean {
  const m = /^pk:(esya:[^#]+)#(\d+)/.exec(effectId);
  const f = m && c.paket?.ozellikler.find((x) => x.key === m[1]);
  if (!f) return true;
  const silah = option && !option.spell ? option : undefined;
  if (f.silah !== undefined && f.silah !== silah?.weaponId) return false;
  return f.ilkeller[Number(m[2])]?.saldiri !== 'yakin' || (!!silah && !silah.ranged);
}

const pasif = (p: Ilkel): boolean => p.tetik === undefined || p.tetik === 'pasif';

/** Son Kaçış (Karanlık Kanat Muskası): canı yarıda ya da altındayken hareketi fırsat saldırısı tetiklemez. */
export const firsatsizGecis = (state: BattleState, c: Combatant): boolean => metinDuzelt2On(state)
  && esyaIlkelleri(c).some((p) => p.tur === 'hiz' && p.firsatYok === true && pasif(p) && ((p.kosul as string[] | undefined) ?? []).every((k) => k === 'yariCan' && c.hp * 2 <= c.maxHp));

/** "Nesne Fırlat" atışına eklenen zarlar (Fırlatma Ustası Eldiveni, Kurnaz Fırlatış Yüzüğü; fırlatılan silahtaki ekin aynısı). */
export const firlatmaEki = (state: BattleState, c: Combatant): string[] => (metinDuzelt2On(state)
  ? esyaIlkelleri(c).flatMap((p) => (p.tur === 'ekHasar' && p.saldiri === 'firlatma' && pasif(p) && !p.kosul && typeof p.zar === 'string' ? [p.zar] : [])) : []);

/**
 * Harcanmış sınıf kaynağını geri veren güç (Channel Divinity, Focus) karakterin en çoğunu bilir: `kaynakYenile.enCok` = `full` (savaşçı
 * kurulurken dolu kaynak). Eskiden eşik bilinmiyor, hak harcanıp kaynak gelmiyordu.
 */
export function kaynakSinirlari(bag: Paket, full: Record<string, number>): Paket {
  return { ...bag, ozellikler: bag.ozellikler.map((f) => (!f.key.startsWith('esya:') ? f : { ...f, ilkeller: f.ilkeller.map((p) => {
    const y = p.tur === 'kaynakYenile' ? p.yenile as { id: string; maliyet?: number } | undefined : undefined;
    if (!y || bag.kaynaklar?.[y.id]) return p;
    // Çoklu sınıfta havuz sınıf başına (`channelDivinity@cleric`): ilk havuz.
    const id = full[y.id] !== undefined ? y.id : Object.keys(full).find((k) => k.startsWith(`${y.id}@`));
    return id ? { ...p, yenile: { ...y, id }, enCok: full[id] } : p;
  }) })) };
}

/** Yeri hep kendi altıgeni olan düğme (`yuzeyOlustur`, menzil 0): altıgen istemez. */
const kendiMerkezli = (c: Combatant, key: string): boolean => {
  const m = /^pk:(esya:[^:]+):([^:]+)$/.exec(key);
  const f = m && c.paket?.ozellikler.find((x) => x.key === m[1]);
  const yerli = (f ? f.ilkeller : []).filter((p) => p.tetik === m?.[2] && (p.hedef === 'alan' || p.tur === 'isinlan' || p.tur === 'yuzeyOlustur' || (p.tur === 'alanKurtulma' && p.sekil !== 'yayilim')));
  return yerli.length > 0 && yerli.every((p) => p.tur === 'yuzeyOlustur' && p.menzilFt === 0);
};

/** Savaş başında: kendi altıgeninde açılan güçlerin düğmesi altıgen seçtirmez. */
export function kendiMerkezliDugmeler(state: BattleState): BattleState {
  if (!metinDuzelt2On(state)) return state;
  let degisti = false;
  const combatants = Object.fromEntries(Object.entries(state.combatants).map(([id, c]) => {
    const feats = c.features?.map((f): UsableFeature => (f.effect.kind === 'paket' && f.effect.hex && kendiMerkezli(c, f.key) ? { ...f, effect: (({ hex: _h, ...e }) => e)(f.effect) } : f));
    if (!feats || feats.every((f, i) => f === c.features?.[i])) return [id, c];
    degisti = true;
    return [id, { ...c, features: feats }];
  }));
  return degisti ? { ...state, combatants } : state;
}

/** O güçlerin komutu: yer hep kullananın altıgeni (başka altıgen verilse de). */
export function kendiMerkezinde(state: BattleState, cmd: Command): Command {
  if (cmd.type !== 'use_feature' || !cmd.feature.startsWith('pk:esya:') || !metinDuzelt2On(state)) return cmd;
  const c = state.combatants[cmd.actorId];
  return c?.pos && kendiMerkezli(c, cmd.feature) ? { ...cmd, to: c.pos } : cmd;
}
