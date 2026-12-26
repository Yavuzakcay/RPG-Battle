/**
 * Görev AKIN-20: Akın savaşının görevi. Yeri, nesneleri ve adı haritanın kendi kaydında (`gorevler`, `oneriHedef`); burada yalnız
 * durağa bağlanması. Biten savaştan sonucu `gorevDurumu.ts`.
 */
import akin from '../../data/akin.json';
import { goalsFromData, leafGoals } from '../battle/goals';
import type { Goal, Goals } from '../battle/types';
import type { JourneyStop } from '../journey/types';
import { getMap, type MapOneri } from '../map/maps';

/** Durağın görevi; görevsiz durakta (ve görevi artık olmayan eski kayıtta) null. */
export function durakGorevi(stop: Pick<JourneyStop, 'harita' | 'gorev'> | undefined): MapOneri | null {
  if (!stop?.harita || !stop.gorev) return null;
  const m = getMap(stop.harita.mapId, { variantId: stop.harita.variantId });
  return (stop.gorev === 'oneri' ? m.oneriHedef : m.gorevler?.[stop.gorev]) ?? null;
}

/** Yok etme görevi tek atışla savaşı bitirmesin: aynı seçenek bu kadar tur da dayanmayı ister. */
const YOK_ET_TUR = akin.tabloKosusu.yokEtEnAzTur;
const dayanarak = (l: Goal[]): Goal[] => (l.some((x) => x.kind === 'destroy') && !l.some((x) => x.kind === 'survive') ? [...l, { id: `${(l[0] as Goal).id}-dayan`, kind: 'survive', rounds: YOK_ET_TUR }] : l);

/**
 * Görevin savaş hedefi. Haritanın kaydından farkı (`ad` ekranda görevin adı): yok etme en az birkaç tur sürer, taşınacak eşya kırılırsa savaş bitmez
 * ("düşmanı yen" seçeneği açık kalır; görev yapılmamış sayılır).
 */
function hedefler(g: MapOneri): Goals {
  const h = goalsFromData(g.goals) as Goals;
  const secenekler = h.mode === 'any' ? h.list.map((x) => [x]) : [h.list];
  const acik = secenekler.flatMap((o) => (o.length === 1 && o[0]?.kind === 'veya' ? o[0].options ?? [] : [o])).map(dayanarak);
  const tasima = leafGoals(h.list).some((x) => x.kind === 'retrieve');
  const yenmek = tasima && !acik.some((o) => o.every((x) => x.kind === 'defeat')) ? [[{ id: 'gorev-yen', kind: 'defeat' as const }]] : [];
  const son = [...acik, ...yenmek];
  return { ...h, ad: g.ad, ...(son.length === 1 ? { mode: 'all' as const, list: son[0] as Goal[] } : { mode: 'any' as const, list: [{ id: 'gorev', kind: 'veya' as const, options: son }] }) };
}

/** `createMapBattle`'a giden parça: hedefler, görevin nesneleri ve masumlar. */
export const gorevKurulumu = (g: MapOneri | null) => ({
  goals: g ? hedefler(g) : null,
  ...(g?.nesneler.length ? { ekNesneler: g.nesneler } : {}),
  ...(g?.secenekler ? { options: g.secenekler } : {}),
});
