/**
 * Zar atma kuralları. Arayüzden bağımsızdır: ekran, tarayıcı veya sunucu bilmez.
 * Rastgelelik dışarıdan verilebilir (Rng), böylece testlerde sonuçları önceden belirleriz.
 */
import type { ReactHook } from './reactionChoice';

/** 0 veya daha büyük, 1'den küçük bir sayı üretir (Math.random ile aynı sözleşme). */
export type Rng = () => number;

export interface DiceSpec {
  count: number; // kaç zar
  sides: number; // kaç yüzlü
  bonus: number; // eklenen sabit sayı (negatif olabilir)
}

export type RollMode = 'normal' | 'advantage' | 'disadvantage';

/** Zarın amacı (elle zar isteğinde ve zar animasyonunda yazılır). */
export type RollKind = 'attack' | 'damage' | 'save' | 'check' | 'initiative' | 'deathSave' | 'heal' | 'percent' | 'recharge' | 'ability';

/** Zarı kimin, ne için attığı; sonuca etkisi yok, yalnızca elle giriş ve gösterim için. */
export interface RollInfo {
  kind?: RollKind;
  /** Zarı atan yaratığın kimliği (yoksa ortam / Game Master). */
  by?: string;
  /** Zara eklenen sabit (saldırı bonusu, kurtarma zarı değiştiricisi...). */
  bonus?: number;
}

/** Bir zar grubu isteği: `count` adet `sides` yüzlü zar (avantajda iki d20, kritikte iki kat zar). */
export interface DiceRequest extends RollInfo {
  sides: number;
  count: number;
  mode?: RollMode;
  critical?: boolean;
}

/**
 * Zar kancası (isteğe bağlı): Rng bir fonksiyondur; üstünde `dice` varsa zar fonksiyonları sayıyı kendileri
 * üretmek yerine bütün grubu ona sorar (elle zar girişi, zar kaydı; `src/rules/manualDice.ts`). Kancasız Rng'de
 * (Math.random, tohumlu, testlerin betikli Rng'si) hiçbir şey değişmez: aynı çağrılar, aynı sonuçlar.
 */
export type DiceHook = (req: DiceRequest) => number[];
type HookedRng = Rng & { /** Bkz. `durumsuz`. */ durumsuz?: true; dice?: DiceHook; react?: ReactHook };

/** Sabit 0,5 (kancasız): yapay zekâ denemesi ve Counterspell öncesi geçerlilik denemesi aynı Rng'yi kullanır (sonuç paylaşılabilir). */
export const YARIM: Rng = () => 0.5;

const clean = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

/**
 * Görev YZ-DUVAR-ZAMAN (hız): yanıtı istek sırasından bağımsız, soru sormayan Rng (yapay zekâ önizlemesi). Counterspell öncesi
 * geçerlilik denemesi yalnız büyü gerçekten durdurulunca gerekir.
 */
export const durumsuz = (rng: Rng): boolean => !!(rng as HookedRng).durumsuz;

export const diceHookOf = (rng: Rng): DiceHook | undefined => (rng as HookedRng).dice;

/**
 * Zar bilgisini (kim, ne için) Rng'ye iliştirir. Kancasız Rng'yi olduğu gibi döndürür. İçteki (zara yakın)
 * bilgi dıştakinden önceliklidir: `resolveSave` 'save' der, çağıran yer yalnızca kimin attığını söyler.
 */
export function rollTag(rng: Rng, info: RollInfo): Rng {
  const parent = diceHookOf(rng);
  if (!parent) return rng;
  const outer = clean(info);
  const tagged = (() => rng()) as HookedRng;
  tagged.dice = (req) => parent({ ...outer, ...clean(req) });
  // Tepki kancası (Görev R1, `reactionChoice.ts`) etiketli Rng'de de geçerli.
  const react = (rng as HookedRng).react;
  if (react) tagged.react = react;
  if ((rng as HookedRng).durumsuz) tagged.durumsuz = true;
  return tagged;
}

const DICE_PATTERN = /^\s*(\d*)\s*d\s*(\d+)\s*(?:([+-])\s*(\d+))?\s*$/i;

/** "2d6+3", "d20", "1d8-1" gibi bir ifadeyi ayrıştırır. */
export function parseDice(expression: string): DiceSpec {
  // Sabit hasar ("4"; silahsız vuruş 1 + STR, Görev F): zar yok.
  const constant = /^\s*(-?\d+)\s*$/.exec(expression);
  if (constant) return { count: 0, sides: 1, bonus: Number(constant[1]) };
  // Görev METIN-DUZELT PR B: iki sabitin toplamı ("1+1"): eski kayıttaki büyülü Blowgun'ın hasarı böyle yazılı.
  const sums = /^\s*(\d+)\s*([+-])\s*(\d+)\s*$/.exec(expression);
  if (sums) return { count: 0, sides: 1, bonus: Number(sums[1]) + (sums[2] === '-' ? -1 : 1) * Number(sums[3]) };
  const match = DICE_PATTERN.exec(expression);
  if (!match) {
    throw new Error(`Geçersiz zar ifadesi: "${expression}"`);
  }
  const count = match[1] === '' || match[1] === undefined ? 1 : Number(match[1]);
  const sides = Number(match[2]);
  const bonus = match[3] ? (match[3] === '-' ? -1 : 1) * Number(match[4]) : 0;
  if (count < 1 || sides < 2) {
    throw new Error(`Geçersiz zar ifadesi: "${expression}"`);
  }
  return { count, sides, bonus };
}

/**
 * A1: zar ifadesini yeniden yazar. Zar sayısı 0 ise yalnızca sabit ("70"; "0d1+70" yazılmaz, `parseDice` reddeder).
 * Zar ifadesi üreten her yer bunu kullanır (Heal çökmesi: sabit iyileştirme "0d1+70" olup istisna fırlatıyordu).
 */
export function formatDice(count: number, sides: number, bonus = 0): string {
  if (count <= 0) return String(bonus);
  return `${count}d${sides}${bonus === 0 ? '' : bonus > 0 ? `+${bonus}` : String(bonus)}`;
}

/** Tek bir zar atar: 1 ile `sides` arasında bir tam sayı. */
export function rollDie(sides: number, rng: Rng): number {
  const hook = diceHookOf(rng);
  if (hook) return hook({ sides, count: 1 })[0] as number;
  const value = Math.floor(rng() * sides) + 1;
  return Math.min(sides, Math.max(1, value));
}

export interface DiceResult {
  rolls: number[]; // atılan her zarın değeri
  bonus: number;
  total: number; // zarların toplamı + bonus
}

/**
 * Bir zar ifadesini atar. `critical` doğruysa zar sayısı iki katına çıkar,
 * sabit bonus ise ikiye katlanmaz (5E kritik vuruş kuralı).
 */
export function rollDice(
  spec: DiceSpec | string,
  rng: Rng,
  critical = false,
): DiceResult {
  const s = typeof spec === 'string' ? parseDice(spec) : spec;
  const count = critical ? s.count * 2 : s.count;
  const hook = diceHookOf(rng);
  const rolls = count === 0 ? [] : hook
    ? hook({ sides: s.sides, count, ...(s.bonus ? { bonus: s.bonus } : {}), ...(critical ? { critical: true } : {}) })
    : Array.from({ length: count }, () => rollDie(s.sides, rng));
  const total = rolls.reduce((sum, r) => sum + r, 0) + s.bonus;
  return { rolls, bonus: s.bonus, total };
}

/**
 * Kuyruk P12 (paket `zarHavuzu.patlar`): patlayan zar. En yüksek yüz gelen her zar için bir zar daha atılır ve eklenir;
 * ek zar da en yüksekse zincir sürer (en çok `max` ek zar). Her ek zar ayrı atılır (zar defteri / elle zar; replay aynı).
 */
export function rollExploding(spec: DiceSpec | string, rng: Rng, critical = false, max = 10): DiceResult {
  const s = typeof spec === 'string' ? parseDice(spec) : spec;
  const first = rollDice(s, rng, critical);
  const rolls = [...first.rolls];
  let pending = s.sides > 1 ? rolls.filter((r) => r === s.sides).length : 0;
  let extra = 0;
  while (pending > 0 && extra < max) {
    const r = rollDice({ count: 1, sides: s.sides, bonus: 0 }, rng).rolls[0] ?? 0;
    rolls.push(r);
    extra++;
    pending += r === s.sides ? 0 : -1;
  }
  return { rolls, bonus: s.bonus, total: rolls.reduce((n, r) => n + r, 0) + s.bonus };
}

export interface D20Result {
  rolls: number[]; // 1 zar (normal) veya 2 zar (avantaj/dezavantaj)
  kept: number; // sayılan zar
  mode: RollMode;
}

/** d20 atar. Avantajda iki zardan yükseği, dezavantajda düşüğü sayılır. */
export function rollD20(mode: RollMode = 'normal', rng: Rng): D20Result {
  const hook = diceHookOf(rng);
  if (hook) {
    const [a, b] = hook({ sides: 20, count: mode === 'normal' ? 1 : 2, ...(mode !== 'normal' ? { mode } : {}) }) as [number, number];
    if (mode === 'normal') return { rolls: [a], kept: a, mode };
    return { rolls: [a, b], kept: mode === 'advantage' ? Math.max(a, b) : Math.min(a, b), mode };
  }
  const first = rollDie(20, rng);
  if (mode === 'normal') {
    return { rolls: [first], kept: first, mode };
  }
  const second = rollDie(20, rng);
  const kept = mode === 'advantage' ? Math.max(first, second) : Math.min(first, second);
  return { rolls: [first, second], kept, mode };
}

/** Tohumlu zar (mulberry32): aynı tohum aynı dizi. Simülasyon ve tekrarlanabilir yerleşim için. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
