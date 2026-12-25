/**
 * Görev DONUSUM-ANIM (yalnız görünüm): jetonun kendi yerinde oynayan görünüm değişimlerinin planı. Saf: React/DOM yok, motoru değiştirmez.
 * - `donusum`: yeni biçime geçiş (Wild Shape, Polymorph ailesi, Karadul örümceği, likantrop, ek paketin biçim gücü); `donus`: asıl hâle
 *   dönüş (bırakma, biçim canı bitince, konsantrasyon düşünce, 0 HP); `diriltme`: ölmüş yaratık yeniden ayakta (Revivify, dirilten
 *   nefes, küllerinden doğma).
 * - PR-2: `faz` bossun faz geçişi, kendi renginde (görseli değişmeyen boss aynı figürle döner); `boy` boyut değişimi, silüetsiz
 *   (Size Shift; 189+ savaşta Large Form ve Enlarge/Reduce, 190+ iksirler, paketin büyüten güçleri ve uzayan kılık, bitişleri dahil); `uyanis` Celestial'ın Göksel Uyanış'ı;
 *   `uyanma` uyuyan ejderha.
 * - Ele geçirme (`shape.possession`) biçim değişimi sayılmaz. Gaseous Form ve Alter Self kapsam dışı (kullanıcı kararı).
 * - Animasyon yalnız "önceki hâl"i taşır; yeni hâl her çizimde güncel durumdan okunur, bu yüzden art arda olayda son biçim doğru kalır.
 * Süreler ve sprite'lar data/efekt-baglama.json `donusumAnim`; boss rengi data/canavar-efekt.json `faz`.
 */
import type { BattleEvent, BattleState, Combatant } from '../../battle/types';
import { AWAKEN_KEY, CELESTIAL } from '../../battle/celestial';
import { LYCAN_FLOOR, lycanFormId } from '../../battle/lycanthrope';
import { sameHex } from '../../rules/hex';
import { B, FX, onBoard, type FxShot } from './fxPlan';
import { FAZ_SPRITE, fazGorunumu } from './monsterFx';
import { ayniBoy } from '../tokenSize';
import type { DiceAnimSpeed } from '../diceAnim';
import type { DonusumKaydi, DonusumTuru } from '../donusumDepo';

export type { DonusumTuru };
/** `once`: olaylardan önceki yaratık (eski görünüm ve yer). */
export interface DonusumPlani { id: string; tur: DonusumTuru; once: Combatant; renk?: string; uyanis?: string }

/** Bossun silüet rengi: kendi satırı, yoksa hasar türünün rengi (darbe tonu), o da yoksa patlamanın kızılı. */
function fazRengi(e: Extract<BattleEvent, { type: 'phase_changed' }>, c: Combatant): string {
  const { renk, type } = fazGorunumu(e, c);
  return renk ?? (B as unknown as { darbeTon: Record<string, string> }).darbeTon[type ?? ''] ?? VERI.faz.renk;
}

/** Uyanışın ışığı. `taban`: karenin bu oranı (üstten) jetonun tabanına oturur, yoksa kare jetona ortalı; `filtre`: sprite'ın CSS filtresi. */
export interface UyanisIsigi { sprite: string; renk: string; olcek: number; taban?: number; filtre?: string }
export const VERI = (B as unknown as { donusumAnim: {
  sureMs: Record<DonusumTuru, number>; hizli: number;
  flas: { sprite: string; olcek: number }; isik: { sprite: string; hue: number; olcek: number };
  faz: { renk: string }; uyanis: Record<string, UyanisIsigi>; paketHaric: string[];
} }).donusumAnim;

/** Flaşın anı: animasyonun bu oranında başlar, bu oranı kadar sürer (en parlak karesi yeni biçimin belirdiği an). */
export const FLAS_AN = { donusum: [0.6, 0.4], donus: [0.48, 0.46], faz: [0.6, 0.4] } as const;

/** Animasyonun süresi (ms): zar hızı "Hızlı" iken yarısı. */
export const donusumSuresi = (tur: DonusumTuru, hiz: DiceAnimSpeed): number => VERI.sureMs[tur] * (hiz === 'fast' ? VERI.hizli : 1);

const bicimOf = (c: Combatant): string | null => c.shape?.form ?? null;
/** İki hâl aynı görünüyor mu (aynı biçim ya da ikisi de asıl hâl). */
export const ayniBicim = (a: Combatant, b: Combatant): boolean => bicimOf(a) === bicimOf(b);

const PAKET_BICIM = 'pk-bicim:';
/** Ek paketin etkin biçim gücü (alt sınıf özelliği; silahı bileyen, ezgi çalan güçler `paketHaric`, eşyanınkiler biçim değil). */
function paketBicimi(c: Combatant): string | null {
  for (const e of c.effects ?? []) {
    if (!e.id.startsWith(PAKET_BICIM)) continue;
    const id = e.id.slice(PAKET_BICIM.length).split(':')[0]!;
    if (!VERI.paketHaric.includes(id) && c.paket?.ozellikler.some((f) => !f.key.startsWith('esya:') && f.ilkeller.some((p) => p.tur === 'bicim' && p.id === id))) return id;
  }
  return null;
}

/**
 * Günlük öncekinin canlı devamı mı. Değilse (kayıt yüklendi, odaya geç katılındı, tam anlık geldi) ya da gelenler yeniden
 * bağlanınca yakalanan geçmişse (`gecmisSonu`: günlüğün bu sıraya kadarı geçmiş) eski olayların efekti oynamaz.
 */
export function canliDevam(once: readonly BattleEvent[], simdi: readonly BattleEvent[], gecmisSonu = 0): boolean {
  const n = once.length;
  return simdi.length >= n && gecmisSonu <= n && (n === 0 || simdi[n - 1] === once[n - 1]);
}

/** Bu olaylarda görünümü değişen jetonlar (yaratık başına en çok bir, önemlisi önce); başta ve sonda aynı biçimde olan (girip çıkan) atlanır. */
export function donusumPlan(events: readonly BattleEvent[], before: BattleState, after: BattleState): DonusumPlani[] {
  const out: DonusumPlani[] = [];
  const degisen = new Set<string>(), dirilen = new Set<string>(), uyanan = new Set<string>();
  const faz = new Map<string, string>(), uyanis = new Map<string, string>(), likantrop = new Map<string, string>();
  for (const e of events) {
    if (e.type === 'shape_changed') degisen.add(e.actorId);
    else if (e.type === 'life_restored' && e.life === 'alive') dirilen.add(e.targetId);
    else if (e.type === 'dragon_woke') uyanan.add(e.actorId);
    else if (e.type === 'phase_changed') { const c = before.combatants[e.targetId]; if (c) faz.set(c.id, fazRengi(e, c)); }
    else if (e.type === 'effect_added' && e.effect.id === AWAKEN_KEY) {
      const id = Object.entries(CELESTIAL.awakening.secenekler).find(([, o]) => o.icon === e.effect.icon)?.[0];
      if (id && VERI.uyanis[id]) uyanis.set(e.targetId, id);
    } else if (e.type === 'retreated' && e.floor === LYCAN_FLOOR) for (const id of e.ids) likantrop.set(lycanFormId(id), id);
  }
  for (const a of Object.values(after.combatants)) {
    // Likantrop: asıl karakter savaştan çekilir, aynı altıgende canavar olarak yeni savaşçı girer.
    const kurt = before.combatants[a.id] ? undefined : before.combatants[likantrop.get(a.id) ?? ''];
    if (kurt) { if (onBoard(kurt) && onBoard(a)) out.push({ id: a.id, tur: 'donusum', once: kurt }); continue; }
    const b = before.combatants[a.id];
    if (!b?.pos || b.summon?.gone || !onBoard(a) || a.hp <= 0 && !degisen.has(a.id)) continue;
    // Ölüsü haritada çizilmeyen (ölü ya da 0 HP) yaratık yeniden ayakta.
    if (a.hp > 0 && (dirilen.has(a.id) || !onBoard(b) && (b.life === 'dead' || b.hp <= 0))) { out.push({ id: a.id, tur: 'diriltme', once: b }); continue; }
    if (!onBoard(b)) continue;
    const renk = faz.get(a.id);
    if (renk) { out.push({ id: a.id, tur: 'faz', once: b, renk }); continue; }
    if (degisen.has(a.id) && !b.shape?.possession && !a.shape?.possession && !ayniBicim(a, b)) { out.push({ id: a.id, tur: a.shape ? 'donusum' : 'donus', once: b }); continue; }
    const guc = paketBicimi(a);
    // BOYUT-GERCEK-2: büyüten ya da uzatan biçim gücü (Monolit Sureti, Korku Kılığı) silüetsiz boy geçişiyle.
    const boyu = ayniBicim(a, b) && !ayniBoy(a, b);
    if (guc !== paketBicimi(b)) { out.push({ id: a.id, tur: boyu ? 'boy' : guc ? 'donusum' : 'donus', once: b }); continue; }
    if (uyanan.has(a.id) && b.asleep && !a.asleep) { out.push({ id: a.id, tur: 'uyanma', once: b }); continue; }
    const isik = uyanis.get(a.id);
    if (isik) { out.push({ id: a.id, tur: 'uyanis', once: b, uyanis: isik, renk: VERI.uyanis[isik]!.renk }); continue; }
    if (boyu) out.push({ id: a.id, tur: 'boy', once: b });
  }
  return out;
}

/** Yeni kayıt (numarası ve çizen bileşeni `donusumAkis.ts` ekler). */
export type YeniKayit = Omit<DonusumKaydi, 'no' | 'Ciz'>;
export interface DonusumAdimi {
  /** Günlük canlı mı sürüyor; değilse süren animasyonlar da eskimiştir (silinir). */
  canli: boolean;
  taze: BattleEvent[]; before: BattleState; plan: DonusumPlani[];
  /** Yazılacak kayıtlar (`null`: süren kayıt kalkar, jeton düz çizilir). */
  yaz: Array<[string, YeniKayit | null]>;
}

/** Silüetsiz, kısa değişimler: süren bir dönüşümü kesmez (o da güncel figürü çizer). */
const HAFIF: ReadonlySet<DonusumTuru> = new Set(['boy', 'uyanis', 'uyanma']);
/** Değişim başlamadan geri alındı mı: ekranda zaten yeni hâlin aynısı var. */
function bosa(tur: DonusumTuru, once: Combatant, c: Combatant): boolean {
  if (tur === 'boy') return ayniBoy(once, c);
  return (tur === 'donusum' || tur === 'donus') && once.id === c.id && ayniBicim(once, c) && paketBicimi(once) === paketBicimi(c);
}

/** Bir çizimlik karar: hangi olaylar yeni, hangi jetonlar oynar. `suren`: şu an oynayan kayıtlar, `an`: şimdi (ms). */
export function donusumAdimi(p: {
  onceki: { state: BattleState; events: readonly BattleEvent[] }; state: BattleState; events: readonly BattleEvent[]; gecmisSonu?: number;
  /** Efekt ayarı açık ve hareketi azalt kapalı. */
  acik: boolean; an: number; hiz: DiceAnimSpeed; suren: ReadonlyMap<string, Pick<DonusumKaydi, 'tur' | 'once' | 'an' | 'gecikme' | 'sure'>>;
  merkez: (c: Combatant) => { x: number; y: number }; lead: (taze: BattleEvent[]) => number;
}): DonusumAdimi {
  const before = p.onceki.state;
  const canli = canliDevam(p.onceki.events, p.events, p.gecmisSonu);
  const taze = canli ? p.events.slice(p.onceki.events.length) : [];
  const plan = p.acik && taze.length ? donusumPlan(taze, before, p.state) : [];
  if (!plan.length) return { canli, taze, before, plan, yaz: [] };
  const gecikme = p.lead(taze);
  const yaz = plan.flatMap((x): Array<[string, YeniKayit | null]> => {
    const c = p.state.combatants[x.id]!;
    const suren = p.suren.get(x.id);
    if (suren && HAFIF.has(x.tur) && !HAFIF.has(suren.tur) && p.an < suren.an + suren.gecikme + suren.sure) return [];
    // Önceki değişim daha başlamadıysa (zarlar dönüyor) ekranda hâlâ onun eski hâli var: oradan devam.
    const once = suren && x.tur !== 'diriltme' && p.an < suren.an + suren.gecikme ? suren.once : x.once;
    if (bosa(x.tur, once, c)) return [[x.id, null]];
    const m0 = once.pos && c.pos && sameHex(once.pos, c.pos) ? p.merkez(once) : null, m1 = p.merkez(c);
    return [[x.id, { id: x.id, tur: x.tur, once, sure: donusumSuresi(x.tur, p.hiz), gecikme, an: p.an, kay: m0 ? { x: m0.x - m1.x, y: m0.y - m1.y } : { x: 0, y: 0 },
      ...(x.renk ? { renk: x.renk } : {}), ...(x.uyanis ? { uyanis: x.uyanis } : {}) }]];
  });
  return { canli, taze, before, plan, yaz };
}

/** Genel efektlere giden olaylar: likantropun yeni savaşçısı çağrı sayılmaz (kendi dönüşümü oynar). */
export const donusumOlaylari = (events: BattleEvent[], plan: readonly DonusumPlani[]): BattleEvent[] =>
  plan.some((p) => p.once.id !== p.id) ? events.filter((e) => !(e.type === 'summoned' && plan.some((p) => p.id === e.combatant.id))) : events;

/**
 * Animasyonu oynayan jetonda aynı işin genel efekti çizilmez (Polymorph ailesinin flaşı, dirilmenin iyileşme ışığı, likantropun ölüm
 * tozu: hepsi animasyonun içinde); biçimle gelen geçici can parıltısı dönüşüm bitince oynar. Faz geçişinin patlaması silüetin çözüldüğü
 * ana kayar: ikinci bir flaş yok, o patlama flaştır.
 */
export function donusumSuz(shots: FxShot[], plan: readonly DonusumPlani[], sure: (t: DonusumTuru) => number): FxShot[] {
  if (!plan.length) return shots;
  const planOf = new Map(plan.map((p) => [p.id, p]));
  const cekilen = plan.flatMap((p) => (p.once.id !== p.id && p.once.pos ? [p.once.pos] : []));
  const V = B as unknown as { tempHp?: string; olum?: string };
  return shots.flatMap((s) => {
    if (s.at && s.sprite.id === V.olum && cekilen.some((h) => sameHex(h, s.at!))) return [];
    const x = s.targetId ? planOf.get(s.targetId) : undefined;
    if (!x) return [s];
    if (x.tur === 'faz' && s.sprite.id === FAZ_SPRITE) {
      const [an, pay] = FLAS_AN.faz;
      return [{ ...s, sprite: { ...s.sprite, ms: sure('faz') * pay }, delay: s.delay + sure('faz') * an, gizli: true as const }];
    }
    const kendi = x.tur === 'diriltme' ? VERI.isik.sprite : x.tur === 'uyanis' ? VERI.uyanis[x.uyanis!]!.sprite : x.tur === 'donusum' || x.tur === 'donus' ? VERI.flas.sprite : null;
    if (s.sprite.id === kendi) return [];
    return [s.sprite.id === V.tempHp && !HAFIF.has(x.tur) ? { ...s, delay: s.delay + sure(x.tur), gizli: true as const } : s];
  });
}

export const FLAS = FX[VERI.flas.sprite] ?? null;
export const ISIK = FX[VERI.isik.sprite] ?? null;
