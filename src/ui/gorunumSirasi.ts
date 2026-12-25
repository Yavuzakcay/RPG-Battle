/**
 * Görev GORUNUM-SIRASI (yalnız görünüm): savaş ekranı sonucu zar durmadan göstermez. Motorun durumu, tıklama, hedef seçimi ve komutlar
 * hep güncel `session.state`'tir; burası yalnız çizilen durumu üretir. Canlı gelen olaylar önceki durumun üstünde tek tek oynatılır, her
 * yaratığın hangi anda nasıl göründüğü çıkarılır: hasar sayısı ya da ✔/✖ işareti çıktığı anda (`damageFloats.ts`; var olan gecikme) o
 * vuruşun hâline geçer. Kendi yürüyüşü hemen görünür, itilme ve düşme sonuçla birlikte.
 *
 * GORUNUM-SIRASI-2: oyuncunun dokunmadan gelen paketler (yapay zekâ turları, odadaki başkaları) sıraya girer: her paket öncekinin son
 * sonucundan sonra başlar, kendi zarı durunca görünür. Oyun beklemez; görüntü ondan en çok `gecikmeMs` geride kalsın diye sıradaki zarlar
 * kısalır, sığmayan eskiler hemen gösterilir.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { applyEvent } from '../battle/reduce';
import type { BattleEvent, BattleState, Combatant } from '../battle/types';
import AYAR from '../../data/gorunum-sirasi.json';
import { FLOAT_STAGGER_MS, damageHits, outcomeMarks } from './damageFloats';
import { diceLead, liveDiceRolls } from './diceAnim';

/**
 * Günlük öncekinin canlı devamı mı. Değilse (kayıt yüklendi, odaya geç katılındı, tam anlık geldi) ya da gelenler yeniden
 * bağlanınca yakalanan geçmişse (`gecmisSonu`: günlüğün bu sıraya kadarı geçmiş) eski olayların efekti oynamaz.
 */
export function canliDevam(once: readonly BattleEvent[], simdi: readonly BattleEvent[], gecmisSonu = 0): boolean {
  const n = once.length;
  return simdi.length >= n && gecmisSonu <= n && (n === 0 || simdi[n - 1] === once[n - 1]);
}

/** Her olayın ekranda belirdiği an (ms): kendi sayısının ya da işaretinin anı; işareti olmayan olay öncekininkiyle. */
export function olayAnlari(events: readonly BattleEvent[], lead: number, aralik = FLOAT_STAGGER_MS): number[] {
  let an = lead, hasar = 0, isaret = 0;
  return events.map((e) => {
    const h = damageHits([e]).length, m = outcomeMarks([e]).length;
    if (h || m) an = lead + (h ? hasar : isaret) * aralik;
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

const sirali = (once: BattleState, son: BattleState): boolean => once.status === 'active' && son.status === 'active' && once.map?.id === son.map?.id && once.map?.variantId === son.map?.variantId;

/** Canlı gelen olayların görünüm planı; bekleyecek bir şey yoksa `null` (çizilen durum hemen motorunki). `lead`: zarların süresi (ms). */
export function gorunumPlani(once: BattleState, events: readonly BattleEvent[], son: BattleState, lead: number, aralik = FLOAT_STAGGER_MS): GorunumPlani | null {
  // Savaş başı ve sonu beklemez (biten savaşta zar tepsisi de kalkar); kat değişince harita başkadır.
  if (!events.length || !sirali(once, son)) return null;
  const an = olayAnlari(events, lead, aralik);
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
export interface GorunumAyari {
  gecmisSonu?: number;
  /** Bir zar grubunun süresi; zar animasyonu kapalıysa `null`: hiçbir şey beklemez. */
  zar: { spin: number; show: number } | null;
  /** Sekme gizli, savaş bitti ya da oyuncudan zar/tepki isteniyor: hemen son hâl. */
  hemen: boolean;
  /** Tur komut komut gelse de yapay zekâ oynuyor (odada, oyuncu cihazından yönetilen çağrı ve yoldaş). */
  otomatik?: (once: BattleState) => boolean;
}
/** Bir paketin (tek oturum güncellemesi) ekrandaki yeri: `bas`'tan önce önceki paket görünür, `biter`'de hepsi görünmüş olur (ms, mutlak). */
export interface Dilim { plan: GorunumPlani | null; son: BattleState; bas: number; biter: number }
export interface Kuyruk {
  dilimler: readonly Dilim[];
  /** Son paketin geldiği an ve arka arkaya gelenlerin arası (sıradaki düşmanın ne zaman geleceğinin tahmini). */
  geldi: number; ara: number;
  /** Bekleyen eski sonuçların kaçıncı kez öne alındığı (`useGorunumSirasi` `oneCek`). */
  kesildi: number;
}
export const BOS_KUYRUK: Kuyruk = { dilimler: [], geldi: -Infinity, ara: AYAR.aralikMs, kesildi: 0 };
/** Bu paketin sayı, işaret, efekt ve zarlarının zamanı: zarların başlayacağı ve ilk sonucun görüneceği an (mutlak), sonuçlar arası, zar grubu (ms; `null`: ayardaki süre). */
export interface PaketZamani { bas: number; ilk: number; aralik: number; grup: number | null }
/** Paketin saati, çizimi ekrana çıkınca (`simdi`) işlemeye başlar: yavaş çizimde zar, sayı ve can birlikte kayar. */
export function saatiBaslat({ kuyruk, zaman }: { kuyruk: Kuyruk; zaman: PaketZamani }, son: BattleState, simdi: number): void {
  const kay = Math.max(0, simdi - zaman.bas), d = kuyruk.dilimler[kuyruk.dilimler.length - 1];
  zaman.bas += kay; zaman.ilk += kay;
  if (d?.son === son) { d.bas += kay; d.biter += kay; }
}

/** Paket bir yaratığın baştan sona oynanmış turu mu (yapay zekâ turu tek güncellemede gelir; elle oynanan komut komut). */
function tamTur(events: readonly BattleEvent[]): boolean {
  const i = events.findIndex((e) => e.type === 'turn_ended'), biten = events[i];
  return biten?.type === 'turn_ended' && events.slice(0, i).some((e) => (e.type === 'action_used' || e.type === 'moved' || e.type === 'jumped' || e.type === 'attack_resolved') && 'actorId' in e && e.actorId === biten.actorId);
}
/** Sıradaki, araya oyuncu girmeden oynayacak düşman sayısı. */
function siradakiDusman(s: BattleState): number {
  let n = 0;
  for (let i = 0; i < s.order.length; i++) {
    const c = s.combatants[s.order[(s.turnIndex + i) % s.order.length] ?? ''];
    if (!c || c.life === 'dead' || (c.hp <= 0 && c.life === 'alive') || c.summon?.gone || c.offFloor) continue;
    if (c.side !== 'enemies') break;
    n++;
  }
  return n;
}

/** Yeni paketi sıraya koyar (`an`: şimdi, ms). Canlı devam değilse, savaş biterken ve `hemen` iken sıra boşalır. */
export function kuyrugaEkle(k: Kuyruk, once: Akis, simdi: Akis, o: GorunumAyari, an: number): { kuyruk: Kuyruk; zaman: PaketZamani } {
  if (simdi.events === once.events) return { kuyruk: simdi.state === once.state ? k : { ...k, dilimler: [] }, zaman: { bas: an, ilk: an, aralik: FLOAT_STAGGER_MS, grup: null } };
  const canli = canliDevam(once.events, simdi.events, o.gecmisSonu), taze = canli ? simdi.events.slice(once.events.length) : [];
  const grup = liveDiceRolls(taze, 0).length, bekleyen = k.dilimler.filter((d) => d.biter > an);
  const kes = bekleyen.length ? k.kesildi + 1 : k.kesildi, bos = { ...k, dilimler: [], kesildi: kes };
  if (!o.zar || o.hemen || !canli || simdi.state.status === 'finished') return { kuyruk: bos, zaman: { bas: an, ilk: an, aralik: FLOAT_STAGGER_MS, grup: null } };
  const lead = diceLead(grup, o.zar), tek = o.zar.spin + o.zar.show;
  // Savaş başı beklemez; ilk düşmanlar inisiyatif zarını en çok sınır kadar bekler.
  if (!sirali(once.state, simdi.state)) return { kuyruk: { ...bos, geldi: an, dilimler: lead ? [{ plan: null, son: simdi.state, bas: an, biter: an + Math.min(lead, AYAR.gecikmeMs) }] : [] }, zaman: { bas: an, ilk: an + lead, aralik: FLOAT_STAGGER_MS, grup: null } };
  const dogal = Math.max(0, ...olayAnlari(taze, lead)), tur = tamTur(taze), parca = !tur && !!o.otomatik?.(once.state);
  const kalan = tur ? siradakiDusman(simdi.state) : parca ? 1 : 0;
  // Sınırı aşacak kadar beklemek yerine eskiler hemen gösterilir.
  const son = bekleyen[bekleyen.length - 1]?.biter ?? an, asti = son > an + AYAR.gecikmeMs;
  const kalir = asti ? [] : bekleyen, bas = asti ? an : son;
  const ara = kalir.length && tur ? Math.min(AYAR.gecikmeMs, Math.max(AYAR.aralikMs / 2, an - k.geldi)) : k.ara;
  // Oyuncunun komutu zarın olağan süresini bekler. Yapay zekânın turu (ve önü dolu olan) sınıra sığar; arkası gelecekse süreyi paylaşır.
  const toplam = kalir.length || tur || parca ? Math.min(dogal, an + AYAR.gecikmeMs - bas, (an + kalan * ara + AYAR.gecikmeMs - bas) / (kalan + 1)) : dogal;
  const oran = dogal ? toplam / dogal : 1, L = lead * oran, aralik = FLOAT_STAGGER_MS * oran;
  // Yapay zekânın çok zarlı turunda bütün zarlar ilk sonuca sığar; elle oynananda zarlar ayardaki hızda.
  const sure = grup && (oran < 1 || tur || parca) && L / grup < tek ? L / grup : null;
  const dilim: Dilim = { plan: gorunumPlani(once.state, taze, simdi.state, L, aralik), son: simdi.state, bas, biter: bas + toplam };
  return { kuyruk: { dilimler: dilim.biter > an ? [...kalir, dilim] : kalir, geldi: an, ara, kesildi: asti ? kes : k.kesildi }, zaman: { bas, ilk: bas + L, aralik, grup: sure } };
}

/** `an`'da çizilecek durum: sonucu henüz tamamlanmamış ilk paketin hâli. Güncel durumda gizlenmiş düşman hiçbir pakette görünmez. */
export function kuyrukDurumu(k: Kuyruk, an: number, guncel: BattleState, donusen?: { has(id: string): boolean }): BattleState {
  const d = k.dilimler.find((x) => x.biter > an);
  if (!d) return guncel;
  const s = d.plan ? gorunumDurumu(d.plan, an - d.bas, donusen) : d.son;
  if (s === guncel) return s;
  const gizli = Object.values(s.combatants).filter((c) => !c.hidden && guncel.combatants[c.id]?.hidden && (c.side !== 'party' || guncel.combatants[c.id]!.side !== 'party' || c.civilian));
  return gizli.length ? { ...s, combatants: { ...s.combatants, ...Object.fromEntries(gizli.map((c) => [c.id, { ...c, hidden: guncel.combatants[c.id]!.hidden }])) } } : s;
}
/** Görünümün `an`'dan sonraki ilk değişme anı. */
export function sonrakiAn(k: Kuyruk, an: number): number | null {
  const l = k.dilimler.flatMap((d) => [d.biter, ...(d.plan?.anlar ?? []).map((x) => d.bas + x)]).filter((x) => x > an);
  return l.length ? Math.min(...l) : null;
}

/**
 * Çizilecek durum (`durum`), bu paketin zamanı, ilk sonuca kalan süre (`ilkSonuca`, yalnız etkide çağrılır) ve `oneCek`: her arttığında
 * bekleyen sayı, işaret ve efektler hemen başlar. Oyuncunun
 * dokunuşu (ya da tuşu) sırayı boşaltır; dokunmadan gelen paket boşaltmaz, sıraya girer.
 */
export function useGorunumSirasi(o: Akis & GorunumAyari & { donusen: { has(id: string): boolean } }): { durum: BattleState; zaman: PaketZamani; ilkSonuca: () => number; oneCek: number } {
  const { state, events } = o;
  const onceki = useRef<{ akis: Akis; kuyruk: Kuyruk }>({ akis: { state, events }, kuyruk: BOS_KUYRUK });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const adim = useMemo(() => { const an = performance.now(); return { an, basladi: false, ...kuyrugaEkle(onceki.current.kuyruk, onceki.current.akis, { state, events }, o, an) }; }, [events, state]);
  const [saat, setSaat] = useState(0);
  // Boşaltılan sıra geri dönmez (sekme yeniden açılınca, istem kapanınca).
  const [bosalan, setBosalan] = useState<{ adim: typeof adim | null; kez: number }>({ adim: null, kez: 0 });
  // Önce soran başlatır (alt bileşenlerin etkileri daha erken çalışır).
  const ilkSonuca = () => {
    const simdi = performance.now();
    if (!adim.basladi) { adim.basladi = true; saatiBaslat(adim, state, simdi); }
    return Math.max(0, adim.zaman.ilk - simdi);
  };
  useLayoutEffect(() => { ilkSonuca(); onceki.current = { akis: { state, events }, kuyruk: adim.kuyruk }; }, [adim]); // eslint-disable-line react-hooks/exhaustive-deps
  const an = Math.max(saat, adim.an), birak = o.hemen || !o.zar, bos = birak || bosalan.adim === adim;
  const bekliyor = bosalan.adim !== adim && sonrakiAn(adim.kuyruk, an) !== null;
  useEffect(() => {
    if (!bekliyor) return undefined;
    const bosalt = () => { onceki.current = { ...onceki.current, kuyruk: { ...onceki.current.kuyruk, dilimler: [] } }; setBosalan((b) => ({ adim, kez: b.kez + 1 })); };
    if (birak) { bosalt(); return undefined; }
    const olaylar = ['pointerdown', 'keydown'] as const;
    for (const ad of olaylar) document.addEventListener(ad, bosalt, { capture: true, passive: true });
    return () => { for (const ad of olaylar) document.removeEventListener(ad, bosalt, { capture: true }); };
  }, [adim, bekliyor, birak]);
  useEffect(() => {
    const sonraki = bos ? null : sonrakiAn(adim.kuyruk, an);
    if (sonraki === null) return undefined;
    const t = window.setTimeout(() => setSaat(Math.max(sonraki, performance.now()) + 0.5), Math.max(0, sonraki - performance.now()));
    return () => window.clearTimeout(t);
  }, [adim, an, bos]);
  const durum = useMemo(() => (bos ? state : kuyrukDurumu(adim.kuyruk, an, state, o.donusen)), [bos, adim, an, o.donusen, state]);
  return { durum, zaman: adim.zaman, ilkSonuca, oneCek: bosalan.kez + adim.kuyruk.kesildi };
}

/** Haritada bir süre görünüp kalkan öğe (hasar sayısı, ✔/✖ işareti, toz, patlama): `delay` ms sonra, `an`'da başlar. */
export interface Anlik { id: number; delay: number; an: number }
/** Öne alınan bekleyenler: sırayla, kısa aralıkla (ms). */
const ONE_ARA = 60;
export function oneAl<T extends Anlik>(liste: readonly T[], simdi: number): Map<T, T> {
  const bekleyen = liste.filter((x) => x.delay > 0 && x.an > simdi + ONE_ARA).sort((a, b) => a.an - b.an);
  return new Map(bekleyen.map((x, i) => { const delay = Math.min(x.an - simdi, i * ONE_ARA); return [x, { ...x, id: Math.random(), delay, an: simdi + delay }]; }));
}
/** Anlık öğelerin listesi: her öğe kendi süresinde kalkar (yeni olay öncekinin zamanlayıcısını iptal etmez), `oneCek` artınca bekleyenler hemen başlar. */
export function useAnlik<T extends object>(sure: number, oneCek: number): [Array<T & Anlik>, (yeni: Array<T & { delay: number }>) => void] {
  const [liste, setListe] = useState<Array<T & Anlik>>([]);
  const kaldir = (xs: Array<T & Anlik>) => { const s = new Set(xs); window.setTimeout(() => setListe((l) => l.filter((x) => !s.has(x))), Math.max(...xs.map((x) => x.delay)) + sure); };
  useEffect(() => {
    const one = oneAl(liste, performance.now());
    if (!one.size) return;
    setListe((l) => l.map((x) => one.get(x) ?? x));
    kaldir([...one.values()]);
  }, [oneCek]); // eslint-disable-line react-hooks/exhaustive-deps
  return [liste, (yeni) => {
    if (!yeni.length) return;
    const xs = yeni.map((x) => ({ ...x, id: Math.random(), an: performance.now() + x.delay }));
    setListe((l) => [...l, ...xs]);
    kaldir(xs);
  }];
}
