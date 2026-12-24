/**
 * Görev DONUSUM-ANIM (yalnız görünüm): biçim değişimi ve diriltme animasyonunun planı. Saf: React/DOM yok, motoru değiştirmez.
 * - `donusum`: yeni biçime geçiş (Wild Shape, Polymorph ailesi, Karadul örümceği); `donus`: asıl hâle dönüş (bırakma, biçim canı
 *   bitince, konsantrasyon düşünce, 0 HP); `diriltme`: ölmüş yaratık yeniden ayakta (Revivify, dirilten nefes, küllerinden doğma).
 * - Ele geçirme (`shape.possession`) biçim değişimi sayılmaz.
 * - Animasyon yalnız "önceki hâl"i taşır; yeni hâl her çizimde güncel durumdan okunur, bu yüzden art arda olayda son biçim doğru kalır.
 * Süreler ve sprite'lar data/efekt-baglama.json `donusumAnim`.
 */
import type { BattleEvent, BattleState, Combatant } from '../../battle/types';
import { sameHex } from '../../rules/hex';
import { B, FX, onBoard, type FxShot } from './fxPlan';
import type { DiceAnimSpeed } from '../diceAnim';
import type { DonusumKaydi } from '../donusumDepo';

export type DonusumTuru = 'donusum' | 'donus' | 'diriltme';
/** `once`: olaylardan önceki yaratık (eski biçimin görünümü ve yeri). */
export interface DonusumPlani { id: string; tur: DonusumTuru; once: Combatant }

export const VERI = (B as unknown as { donusumAnim: {
  sureMs: Record<DonusumTuru, number>; hizli: number;
  flas: { sprite: string; olcek: number }; isik: { sprite: string; hue: number; olcek: number };
} }).donusumAnim;

/** Animasyonun süresi (ms): zar hızı "Hızlı" iken yarısı. */
export const donusumSuresi = (tur: DonusumTuru, hiz: DiceAnimSpeed): number => VERI.sureMs[tur] * (hiz === 'fast' ? VERI.hizli : 1);

const bicimOf = (c: Combatant): string | null => c.shape?.form ?? null;
/** İki hâl aynı görünüyor mu (aynı biçim ya da ikisi de asıl hâl). */
export const ayniBicim = (a: Combatant, b: Combatant): boolean => bicimOf(a) === bicimOf(b);

/**
 * Günlük öncekinin canlı devamı mı. Değilse (kayıt yüklendi, odaya geç katılındı, tam anlık geldi) ya da gelenler yeniden
 * bağlanınca yakalanan geçmişse (`gecmisSonu`: günlüğün bu sıraya kadarı geçmiş) eski olayların efekti oynamaz.
 */
export function canliDevam(once: readonly BattleEvent[], simdi: readonly BattleEvent[], gecmisSonu = 0): boolean {
  const n = once.length;
  return simdi.length >= n && gecmisSonu <= n && (n === 0 || simdi[n - 1] === once[n - 1]);
}

/** Bu olaylarda görünümü değişen jetonlar; başta ve sonda aynı biçimde olan (girip çıkan) atlanır. */
export function donusumPlan(events: readonly BattleEvent[], before: BattleState, after: BattleState): DonusumPlani[] {
  const out: DonusumPlani[] = [];
  const degisen = new Set<string>(); const dirilen = new Set<string>();
  for (const e of events) {
    if (e.type === 'shape_changed') degisen.add(e.actorId);
    if (e.type === 'life_restored' && e.life === 'alive') dirilen.add(e.targetId);
  }
  for (const a of Object.values(after.combatants)) {
    const b = before.combatants[a.id];
    if (!b?.pos || b.summon?.gone || !onBoard(a) || a.hp <= 0 && !degisen.has(a.id)) continue;
    // Ölüsü haritada çizilmeyen (ölü ya da 0 HP) yaratık yeniden ayakta.
    if (a.hp > 0 && (dirilen.has(a.id) || !onBoard(b) && (b.life === 'dead' || b.hp <= 0))) { out.push({ id: a.id, tur: 'diriltme', once: b }); continue; }
    if (!degisen.has(a.id) || !onBoard(b) || b.shape?.possession || a.shape?.possession || ayniBicim(a, b)) continue;
    out.push({ id: a.id, tur: a.shape ? 'donusum' : 'donus', once: b });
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

/** Bir çizimlik karar: hangi olaylar yeni, hangi jetonlar oynar. `suren`: şu an oynayan kayıtlar, `an`: şimdi (ms). */
export function donusumAdimi(p: {
  onceki: { state: BattleState; events: readonly BattleEvent[] }; state: BattleState; events: readonly BattleEvent[]; gecmisSonu?: number;
  /** Efekt ayarı açık ve hareketi azalt kapalı. */
  acik: boolean; an: number; hiz: DiceAnimSpeed; suren: ReadonlyMap<string, Pick<DonusumKaydi, 'once' | 'an' | 'gecikme'>>;
  merkez: (c: Combatant) => { x: number; y: number }; lead: (taze: BattleEvent[]) => number;
}): DonusumAdimi {
  const before = p.onceki.state;
  const canli = canliDevam(p.onceki.events, p.events, p.gecmisSonu);
  const taze = canli ? p.events.slice(p.onceki.events.length) : [];
  const plan = p.acik && taze.length ? donusumPlan(taze, before, p.state) : [];
  if (!plan.length) return { canli, taze, before, plan, yaz: [] };
  const gecikme = p.lead(taze);
  const yaz = plan.map((x): [string, YeniKayit | null] => {
    const c = p.state.combatants[x.id]!;
    // Önceki değişim daha başlamadıysa (zarlar dönüyor) ekranda hâlâ onun eski hâli var: oradan devam.
    const suren = p.suren.get(x.id);
    const once = suren && x.tur !== 'diriltme' && p.an < suren.an + suren.gecikme ? suren.once : x.once;
    if (x.tur !== 'diriltme' && ayniBicim(once, c)) return [x.id, null];
    const m0 = once.pos && c.pos && sameHex(once.pos, c.pos) ? p.merkez(once) : null, m1 = p.merkez(c);
    return [x.id, { id: x.id, tur: x.tur, once, sure: donusumSuresi(x.tur, p.hiz), gecikme, an: p.an, kay: m0 ? { x: m0.x - m1.x, y: m0.y - m1.y } : { x: 0, y: 0 } }];
  });
  return { canli, taze, before, plan, yaz };
}

/**
 * Animasyonu oynayan jetonda aynı işin genel efekti çizilmez (Polymorph ailesinin flaşı, dirilmenin iyileşme ışığı: ikisi de
 * animasyonun içinde); biçimle gelen geçici can parıltısı dönüşüm bitince oynar.
 */
export function donusumSuz(shots: FxShot[], plan: readonly DonusumPlani[], sure: (t: DonusumTuru) => number): FxShot[] {
  if (!plan.length) return shots;
  const turOf = new Map(plan.map((p) => [p.id, p.tur]));
  const can = (B as unknown as { tempHp?: string }).tempHp;
  return shots.flatMap((s) => {
    const tur = s.targetId ? turOf.get(s.targetId) : undefined;
    if (!tur) return [s];
    if (s.sprite.id === (tur === 'diriltme' ? VERI.isik.sprite : VERI.flas.sprite)) return [];
    return [s.sprite.id === can ? { ...s, delay: s.delay + sure(tur), gizli: true as const } : s];
  });
}

export const FLAS = FX[VERI.flas.sprite] ?? null;
export const ISIK = FX[VERI.isik.sprite] ?? null;
