/**
 * Görev BINEK-GORSEL (yalnız görünüm): Find Steed ve Phantom Steed bineğinin jetonu. Motor, kayıt ve kural bilmez: savaş ekranı
 * çizdiği durumda (`gorunenDurum` gibi) bineğin görselini değiştirir. Eşleme `data/binek-gorsel.json`, çizim ölçüsü
 * `binekFigur.ts`. Yalnız savaş parçasında; ana parça bu modülü içe aktarmaz.
 */
import gorsel from '../../data/binek-gorsel.json';
import { fliesOrHovers } from '../battle/flight';
import type { BattleState, Combatant } from '../battle/types';
import { BINEK_KLASOR, figurOf } from './binekFigur';

const STEED = gorsel['find-steed'];
const RUTBE = STEED.rutbe as Record<string, Array<{ enAz: number; gorsel: string }>>;
const ALT = STEED.altSinif as Record<string, string>;

/** Çağıranın alt sınıfları (çoklu sınıfta hepsi): paket özellikleri, imza ve alt soylu jetonun kaydı. */
function altSiniflar(c: Combatant): string[] {
  return [c.paket?.altSinif, ...(c.paket?.ozellikler ?? []).map((o) => o.altSinif), ...(c.imzalar ?? []), c.imza, c.avatar.look?.subclassId].filter((x): x is string => !!x);
}

const turOf = (b: Combatant): string => [b.summon?.choice, b.creatureType].find((x) => !!x && STEED.turler.includes(x)) ?? STEED.turler[0]!;

/** Bineğin görsel kimliği (`public/binek/<kimlik>.webp`); büyüyle çağrılmamış yaratıkta null. */
export function binekKimligi(state: Pick<BattleState, 'combatants'>, b: Combatant): string | null {
  if (b.summon?.spellId === 'phantom-steed') return gorsel['phantom-steed'].varsayilan;
  if (b.summon?.spellId !== 'find-steed') return null;
  const sahip = state.combatants[b.summon.by], alt = sahip ? altSiniflar(sahip) : [];
  const asi = alt.find((x) => RUTBE[x]);
  const ad = asi ? RUTBE[asi]!.filter((r) => (sahip?.level ?? 1) >= r.enAz).at(-1)!.gorsel : ALT[alt.find((x) => ALT[x]) ?? ''] ?? STEED.varsayilan;
  return `${ad}-${turOf(b)}`;
}

const kopyalar = new WeakMap<Combatant, Combatant>();
const durumlar = new WeakMap<object, unknown>();
/** Çizim için savaş durumu: çağrılan bineklerin görseli yerinde (binek yoksa durumun kendisi). Kayda ve komuta girmez. */
export function binekliDurum<S extends BattleState>(state: S): S {
  const hazir = durumlar.get(state);
  if (hazir) return hazir as S;
  const degisen: Record<string, Combatant> = {};
  for (const c of Object.values(state.combatants)) {
    const ad = c.summon ? binekKimligi(state, c) : null;
    if (!ad) continue;
    const src = `${BINEK_KLASOR}${ad}.webp`;
    let k = kopyalar.get(c);
    if (k?.avatar.src !== src) kopyalar.set(c, k = { ...c, avatar: { ...c.avatar, src, fallbacks: [c.avatar.src, ...(c.avatar.fallbacks ?? [])] } });
    degisen[c.id] = k;
  }
  const out = Object.keys(degisen).length ? { ...state, combatants: { ...state.combatants, ...degisen } } : state;
  durumlar.set(state, out);
  return out;
}

export interface BinekIsik { src: string; /** Işığın kökü (görsel oranı, bineğin görselinde). */ sirt: [number, number] }
/** Uçuş ışığı: havadaki Find Steed bineğinde, yaratık türünün renginde. Yerde, tırmanırken, düşmüşken ve Asi'nin atında yok (`sirt` yok). */
export function binekIsigi(b: Combatant): BinekIsik | null {
  const f = figurOf(b.avatar.src);
  if (b.summon?.spellId !== 'find-steed' || !f?.sirt || b.hp <= 0 || !((b.altitudeFt ?? 0) > 0) || !fliesOrHovers(b)) return null;
  return { src: `${BINEK_KLASOR}isik-${turOf(b)}.webp`, sirt: [f.sirt[0]!, f.sirt[1]!] };
}

export const ISIK = gorsel.isik;
