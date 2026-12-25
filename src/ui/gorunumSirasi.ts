/**
 * Görev GORUNUM-SIRASI (yalnız görünüm): savaş ekranı sonucu zar durmadan göstermez. Motorun durumu, tıklama, hedef seçimi ve komutlar
 * hep güncel `session.state`'tir; burası yalnız çizilen durumu üretir. Canlı gelen olaylar önceki durumun üstünde tek tek oynatılır, her
 * yaratığın hangi anda nasıl göründüğü çıkarılır: hasar sayısı ya da ✔/✖ işareti çıktığı anda (`damageFloats.ts`; var olan gecikme) o
 * vuruşun hâline geçer. Kendi yürüyüşü hemen görünür, itilme ve düşme sonuçla birlikte.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { applyEvent } from '../battle/reduce';
import type { BattleEvent, BattleState, Combatant } from '../battle/types';
import { FLOAT_STAGGER_MS, damageHits, outcomeMarks } from './damageFloats';

/**
 * Günlük öncekinin canlı devamı mı. Değilse (kayıt yüklendi, odaya geç katılındı, tam anlık geldi) ya da gelenler yeniden
 * bağlanınca yakalanan geçmişse (`gecmisSonu`: günlüğün bu sıraya kadarı geçmiş) eski olayların efekti oynamaz.
 */
export function canliDevam(once: readonly BattleEvent[], simdi: readonly BattleEvent[], gecmisSonu = 0): boolean {
  const n = once.length;
  return simdi.length >= n && gecmisSonu <= n && (n === 0 || simdi[n - 1] === once[n - 1]);
}

/** Her olayın ekranda belirdiği an (ms): kendi sayısının ya da işaretinin anı; işareti olmayan olay öncekininkiyle. */
export function olayAnlari(events: readonly BattleEvent[], lead: number): number[] {
  let an = lead, hasar = 0, isaret = 0;
  return events.map((e) => {
    const h = damageHits([e]).length, m = outcomeMarks([e]).length;
    if (h || m) an = lead + (h ? hasar : isaret) * FLOAT_STAGGER_MS;
    hasar += h; isaret += m;
    return an;
  });
}

type Surum<T> = Array<{ an: number; deger: T | undefined }>;
type Nesne = NonNullable<NonNullable<BattleState['map']>['objects']>[number];
export interface GorunumPlani {
  once: BattleState; son: BattleState;
  /** Görünümün değiştiği anlar (ms, artan); sonuncusunda çizilen durum motorunkidir. */
  anlar: number[];
  /** Zemin (büyü alanları) efektle birlikte: zarlar durunca. */
  lead: number;
  kisiler: ReadonlyMap<string, Surum<Combatant>>;
  nesneler: ReadonlyMap<string, Surum<Nesne>>;
  /** Kendi hareketiyle yer değiştiren (yeni yeri hemen görünür); ötekinin yeri sonuçla birlikte değişir. */
  yuruyen: ReadonlySet<string>;
  /** Alanı taşınan büyüler: yeni yeri hemen. */
  tasinan: ReadonlySet<string>;
}

/** Olayla kendi isteğiyle (1) ya da zorla (−1) yer değiştirenler. */
function hareketi(e: BattleEvent): Array<[string, 1 | -1]> {
  switch (e.type) {
    case 'moved': case 'jumped': case 'teleported': case 'placed': return [[e.actorId, 1]];
    case 'swapped': return [[e.actorId, 1], [e.otherId, 1]];
    case 'mounted': return [[e.actorId, 1]];
    case 'dismounted': return [[e.actorId, e.fell ? -1 : 1]];
    case 'altitude_changed': return e.targetId ? [[e.targetId, e.byId === e.targetId ? 1 : -1]] : [];
    case 'pushed': case 'exiled': return [[e.targetId, -1]];
    case 'fell_into_lava': return [[e.actorId, -1]];
    default: return [];
  }
}

/** Canlı gelen olayların görünüm planı; bekleyecek bir şey yoksa `null` (çizilen durum hemen motorunki). `lead`: zarların süresi (ms). */
export function gorunumPlani(once: BattleState, events: readonly BattleEvent[], son: BattleState, lead: number): GorunumPlani | null {
  // Savaş başı ve sonu beklemez (biten savaşta zar tepsisi de kalkar); kat değişince harita başkadır.
  if (!events.length || once.status !== 'active' || son.status !== 'active' || once.map?.id !== son.map?.id || once.map?.variantId !== son.map?.variantId) return null;
  const an = olayAnlari(events, lead);
  if (!an.some((x) => x > 0)) return null;
  const kisiler = new Map<string, Surum<Combatant>>(), nesneler = new Map<string, Surum<Nesne>>();
  const ekle = <T,>(m: Map<string, Surum<T>>, id: string, ilk: T | undefined, deger: T | undefined, zaman: number) => {
    const v = m.get(id) ?? [{ an: 0, deger: ilk }];
    m.set(id, v);
    const o = v[v.length - 1]!, z = Math.max(o.an, zaman);
    if (v.length > 1 && o.an === z) o.deger = deger; else v.push({ an: z, deger });
  };
  const gonullu = new Set<string>(), zorla = new Set<string>(), tasinan = new Set<string>();
  let s = once;
  events.forEach((e, i) => {
    const y = applyEvent(s, e);
    if (y.combatants !== s.combatants) for (const [id, c] of Object.entries(y.combatants)) if (s.combatants[id] !== c) ekle(kisiler, id, s.combatants[id], c, an[i]!);
    const a = s.map?.objects ?? [], b = y.map?.objects ?? [];
    if (a !== b) {
      const eski = new Map(a.map((o) => [o.id, o])), yeni = new Map(b.map((o) => [o.id, o]));
      for (const id of new Set([...eski.keys(), ...yeni.keys()])) if (eski.get(id) !== yeni.get(id)) ekle(nesneler, id, eski.get(id), yeni.get(id), an[i]!);
    }
    // Yürürken sur tepesine ya da kata çıkanın yükselişi de kendi hareketi.
    for (const [id, tur] of hareketi(e)) (tur > 0 || (e.type === 'altitude_changed' && e.stand && gonullu.has(id)) ? gonullu : zorla).add(id);
    if (e.type === 'zone_moved') tasinan.add(e.zoneId);
    s = y;
  });
  // Binici ve binek aynı anda yer değiştirir.
  const cift = (id: string) => [once, son].flatMap((d) => [d.combatants[id]?.riding, d.combatants[id]?.rider]).filter((x): x is string => !!x);
  const yuruyen = new Set([...gonullu].flatMap((id) => [id, ...cift(id)]).filter((id) => ![id, ...cift(id)].some((x) => zorla.has(x)) && !!son.combatants[id]?.pos));
  const anlar = [...new Set([lead, ...an, ...[...kisiler.values(), ...nesneler.values()].flatMap((v) => v.map((x) => x.an))])].filter((x) => x > 0).sort((x, y) => x - y);
  return { once, son, anlar, lead, kisiler, nesneler, yuruyen, tasinan };
}

const surum = <T,>(v: Surum<T> | undefined, an: number, son: T): T | undefined => {
  if (!v) return son;
  let i = v.length - 1;
  while (i > 0 && v[i]!.an > an) i--;
  return i === v.length - 1 ? son : v[i]!.deger;
};
/** `alanlar`ı `kaynak`tan alır (kaynakta olmayan alan silinir). */
function al(c: Combatant, kaynak: Combatant, alanlar: ReadonlyArray<keyof Combatant>): Combatant {
  const out = { ...c } as Record<string, unknown>, k = kaynak as unknown as Record<string, unknown>;
  for (const a of alanlar) { if (a in k) out[a] = k[a]; else delete out[a]; }
  return out as unknown as Combatant;
}
const YER = ['pos', 'altitudeFt', 'altitudeGentle', 'climbing', 'burrowed', 'inWater', 'riding', 'rider', 'controlledBy', 'offFloor'] as const;
/** Biçim değişimi ya da diriltme animasyonu oynayan jetonda bekleyenler: figürün eski hâlini animasyon çizer (`JetonFigur`). */
const DONUSURKEN = ['hp', 'maxHp', 'tempHp', 'moral', 'faz', 'exhaustion', 'concentration', 'conditions', 'mapStatus'] as const;

/** `an` ms'de çizilecek durum. `donusen`: jetonunda dönüşüm animasyonu olanlar. */
export function gorunumDurumu(p: GorunumPlani, an: number, donusen: { has(id: string): boolean } = new Set<string>()): BattleState {
  const { once, son } = p;
  if (an >= p.anlar[p.anlar.length - 1]!) return son;
  const combatants: Record<string, Combatant> = {};
  for (const [id, yeni] of Object.entries(son.combatants)) {
    const c = surum(p.kisiler.get(id), an, yeni);
    if (!c) continue; // Henüz belirmedi.
    if (c === yeni) { combatants[id] = yeni; continue; }
    if (donusen.has(id)) { combatants[id] = al(yeni, c, c.life === yeni.life ? DONUSURKEN : ['hp']); continue; }
    const yerli = p.yuruyen.has(id) ? al(c, yeni, YER) : c;
    // Gizlenen düşman bir an bile fazla görünmez, bulunan düşman zarından önce belirmez; kendi tarafının gizlenmesi zarını bekler.
    combatants[id] = c.side === 'party' && yeni.side === 'party' && !yeni.civilian ? yerli : { ...yerli, hidden: c.hidden ?? yeni.hidden };
  }
  if (!son.map) return { ...son, combatants };
  const bekler = an < p.lead;
  const yeniAlan = new Map((son.map.zones ?? []).map((z) => [z.id, z]));
  const zones = bekler ? (once.map?.zones ?? []).map((z) => (p.tasinan.has(z.id) ? yeniAlan.get(z.id) ?? z : z)) : son.map.zones;
  const nesneler = new Map((son.map.objects ?? []).map((o) => [o.id, o]));
  const eskiNesne = new Map((once.map?.objects ?? []).map((o) => [o.id, o]));
  const objects = p.nesneler.size ? [...new Set([...eskiNesne.keys(), ...nesneler.keys()])].flatMap((id) => {
    const o = surum<Nesne | undefined>(p.nesneler.get(id), an, nesneler.get(id));
    return o ? [o] : [];
  }) : son.map.objects;
  return { ...son, combatants, goals: once.goals, map: { ...son.map, zones, objects } };
}

interface Akis { state: BattleState; events: readonly BattleEvent[] }
/** `lead`: bu olayların zar süresi; zar animasyonu kapalıysa `null`. `hemen`: sekme gizli, savaş bitti ya da oyuncudan zar/tepki isteniyor. */
export interface GorunumAyari { gecmisSonu?: number; lead: ((taze: readonly BattleEvent[]) => number) | null; hemen: boolean }

/** Ekrandaki akıştan (`once`) yenisine geçişin planı; yalnız canlı devam bekler (yüklenen kayıt, odaya dönüş ve geçmiş olaylar değil). */
export function akisPlani(once: Akis, simdi: Akis, o: GorunumAyari): GorunumPlani | null {
  if (!o.lead || o.hemen || simdi.events === once.events || !canliDevam(once.events, simdi.events, o.gecmisSonu)) return null;
  const taze = simdi.events.slice(once.events.length);
  return gorunumPlani(once.state, taze, simdi.state, o.lead(taze));
}

/** Çizilecek durum. Yeni komut öncekinin planını bırakır (yeni plan son durumdan başlar); reddedilen komut (olaysız) bırakmaz. */
export function useGorunumSirasi(o: Akis & GorunumAyari & { donusen: { has(id: string): boolean } }): BattleState {
  const { state, events } = o;
  const onceki = useRef<Akis>({ state, events });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const plan = useMemo(() => akisPlani(onceki.current, { state, events }, o), [events, state]);
  const [gecen, setGecen] = useState<{ plan: GorunumPlani | null; an: number }>({ plan: null, an: 0 });
  useLayoutEffect(() => { onceki.current = { state, events }; }, [events, state]);
  const birak = o.hemen || !o.lead;
  useEffect(() => {
    if (!plan) return undefined;
    // Bırakılan plan geri dönmez (sekme yeniden açılınca, istem kapanınca).
    if (birak) { setGecen({ plan, an: Infinity }); return undefined; }
    const saatler = plan.anlar.map((an) => window.setTimeout(() => setGecen((g) => (g.plan === plan && g.an >= an ? g : { plan, an })), an));
    return () => saatler.forEach((s) => window.clearTimeout(s));
  }, [plan, birak]);
  const an = gecen.plan === plan ? gecen.an : 0;
  return useMemo(() => (plan && !birak ? gorunumDurumu(plan, an, o.donusen) : state), [plan, birak, an, o.donusen, state]);
}
