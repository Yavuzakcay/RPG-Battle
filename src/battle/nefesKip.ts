/**
 * Görev NEFES-IKI-KIP (kural sürümü 171): aynı nefesin kipleri (ışın = çizgi, nefes = koni; 203+ sütun = gökten inen çember, Görev
 * METIN-DUZELT PR C), ortak şarj, alandaki dostu iyileştiren ve
 * hedefin her zayıflığını tetikleyen saldırılar. Hepsi canavar kaydındaki genel alanlardan (`MonsterAttack` `kip`, `kipler`, `sarj`,
 * `dostIyilestir`, `herZayiflik`, `direncYokSay`, `surum`); kodda yaratık adı yok.
 *
 * - Kipler savaşçıda ayrı saldırı girdisi: kaydın kendisi ışın (170 ve altı savaşın nefesiyle aynı sırada), koniler listenin sonunda,
 *   sonradan gelen kipler (`kipler[].surum`: sütun) onların da ardında: eski savaşın dizinleri aynı kalır.
 *   Adları aynı: ekler ve efektler ada, kip alanın şekline (`area_used.shape`) bakar.
 * - Ortak şarj: aynı `sarj` grubunun saldırıları tek hak; `rechargeUsed` gruptaki ilk saldırının dizinini tutar (`sarjIndex`).
 */
import type { DostIyilestir, MonsterAttack } from '../data/types';
import { damageProfile } from './common';
import { NEFES_KIP_VERSION } from './nefesKipSurum';
import type { BattleState, Combatant, CombatantAttack } from './types';

/** Kaydın saldırıları savaşın sürümünde: 171+ kipler açılır (koniler sonda), altında kip alanları ve sürümü yeni saldırılar yok. */
export function kipliSaldirilar(attacks: MonsterAttack[], v: number): MonsterAttack[] {
  const own = attacks.filter((a) => (a.surum ?? 0) <= v);
  if (v < NEFES_KIP_VERSION) return own.some((a) => a.kipler || a.sarj) ? own.map(kipsiz) : own;
  const ac = (sonradan: boolean) => own.flatMap((a) => (a.kipler ?? []).filter((k) => !!k.surum === sonradan && (k.surum ?? 0) <= v).map((k): MonsterAttack => {
    const { kipler: _k, dostIyilestir: _d, ...rest } = a;
    return { ...rest, ...k, surum: Math.max(NEFES_KIP_VERSION, a.surum ?? 0, k.surum ?? 0) };
  }));
  const kipler = [...ac(false), ...ac(true)];
  return kipler.length ? [...own, ...kipler] : own;
}

/** Kip alanları olmayan saldırı (170 ve altı savaşın gördüğü). */
function kipsiz<T extends Partial<Pick<MonsterAttack, 'kip' | 'kipler' | 'sarj' | 'dostIyilestir' | 'herZayiflik' | 'direncYokSay' | 'saveEk' | 'surum' | 'adTr'>>>(a: T): T {
  const { kip: _a, kipler: _b, sarj: _c, dostIyilestir: _d, herZayiflik: _e, direncYokSay: _i, saveEk: _f, surum: _g, adTr: _h, ...rest } = a;
  return rest as T;
}

/** Savaşçı saldırısına taşınan kip alanları. */
export const kipAlanlari = (a: MonsterAttack): Partial<CombatantAttack> => ({
  ...(a.kip ? { kip: a.kip } : {}), ...(a.sarj ? { sarj: a.sarj } : {}), ...(a.dostIyilestir ? { dostIyilestir: a.dostIyilestir } : {}),
  ...(a.herZayiflik ? { herZayiflik: true as const } : {}), ...(a.direncYokSay ? { direncYokSay: true as const } : {}), ...(a.saveEk ? { saveEk: a.saveEk } : {}), ...(a.surum ? { surum: a.surum } : {}),
  ...(a.adTr ? { adTr: a.adTr } : {}),
});

/**
 * Güncel veriden kurulmuş savaşçı eski savaşta: sürümü yeni saldırı ve kipler yok (sonda olduklarından dizinler aynı kalır); 170 ve
 * altında yalnız bugünkü çizgi nefes.
 */
export function nefesKipRevert(c: Combatant, v: number): Combatant {
  if (!c.attacks.some((a) => a.sarj || a.kip || a.surum)) return c;
  if (v >= NEFES_KIP_VERSION) return c.attacks.some((a) => (a.surum ?? 0) > v) ? { ...c, attacks: c.attacks.filter((a) => (a.surum ?? 0) <= v) } : c;
  return { ...c, attacks: c.attacks.filter((a) => (a.surum ?? 0) <= v).map(kipsiz) };
}

/** Şarj kaydının dizini: ortak şarj grubunda gruptaki ilk saldırı, yoksa kendisi. */
export function sarjIndex(c: Pick<Combatant, 'attacks'>, index: number): number {
  const g = c.attacks[index]?.sarj;
  return g ? c.attacks.findIndex((a) => a.sarj === g) : index;
}

/** Recharge'lı saldırı (ya da şarj grubu) kullanılmış, şarj bekliyor mu. */
export const sarjBekler = (c: Pick<Combatant, 'attacks' | 'rechargeUsed'>, index: number): boolean =>
  c.attacks[index]?.recharge !== undefined && c.rechargeUsed.includes(sarjIndex(c, index));

/** Hedefin (kalıcı ya da süren etkiden) herhangi bir hasar türüne zayıflığı var mı. */
export const zayifligiVar = (t: Combatant): boolean => damageProfile(t).vulnerabilities.length > 0;
/** Hedefin herhangi bir hasar türüne bağlı kurtarma dezavantajı (alt soy `saveDisVs`) var mı. */
export const hasarKurtarmaDezavantaji = (t: Pick<Combatant, 'effects'>): boolean => !!t.effects?.some((e) => e.saveDisVs?.some((r) => !!r.damage));
/** `herZayiflik` saldırısı bu hedefte tetiklenir mi. */
export const herZayiflikTetikler = (t: Combatant): boolean => zayifligiVar(t) || hasarKurtarmaDezavantaji(t);

/**
 * `herZayiflik`: herhangi bir zayıflık nefesin türüne zayıflık sayılır (birden çok zayıflık da bir kez ×2). Direnç ve bağışıklık nefesin
 * gerçek türüne göre kalır; sıra SRD 5.2.1 s. 17: önce direnç, sonra zayıflık.
 */
export function herZayiflikProfili<P extends { vulnerabilities: string[]; srdOrder?: boolean }>(p: P, type: string | undefined): P {
  if (!type || !p.vulnerabilities.length) return p;
  return { ...p, srdOrder: true, vulnerabilities: p.vulnerabilities.includes(type) ? p.vulnerabilities : [...p.vulnerabilities, type] };
}

/**
 * `direncYokSay`: direnç, bağışıklık ve emme (Fire Absorption…) yok; zayıflık ve sabit azaltma kalır. Kürenin (Resilient Sphere, `sealed`)
 * içindeki ve zihni başka bedende olan (`immuneAll`) hedefin koruması yaratığın direnci ya da bağışıklığı değildir: profil aynen kalır.
 */
export function direncsizProfil<P extends { resistances: string[]; immunities: string[]; absorb?: string[]; immuneAll?: boolean }>(p: P, t: Pick<Combatant, 'effects'>): P {
  if (p.immuneAll || t.effects?.some((e) => e.sealed)) return p;
  return { ...p, resistances: [], immunities: [], absorb: undefined };
}

/** Dostun `dostIyilestir`den gerçekte kazanacağı HP (eksik can, iyileşme yasağı ve çarpanı; `engelsiz` ikisini de tanımaz). */
export function iyilesmeMiktari(c: Combatant, d: DostIyilestir): number {
  const n = Math.max(0, Math.min(c.maxHp - c.hp, d.hp));
  if (d.engelsiz) return n;
  if (c.auraNoHeal || c.effects?.some((e) => e.noHeal || e.k109?.sealed)) return 0;
  return Math.floor(n * Math.min(1, c.auraHealMult ?? 1, ...(c.effects ?? []).map((e) => e.k109?.healMult ?? 1)));
}

/** `diriltir`: bu savaşta ölmüş, bedeni duran dost (kaybolmuş çağrı, sürgün edilen ve atomlarına ayrılan değil). */
export const dirilebilir = (c: Combatant, side: Combatant['side']): boolean =>
  c.side === side && c.life === 'dead' && c.diedRound !== undefined && !c.bedensiz && !c.summon?.gone && !c.exiled && !!c.pos && c.maxHp > 0;

/** Alan taraması için durum: dirilebilecek ölüler ayakta sayılır (alanın içinde mi, görüş var mı aynı koddan sorulsun). */
export function dirilirDurum(state: BattleState, side: Combatant['side']): BattleState {
  const olu = Object.values(state.combatants).filter((c) => dirilebilir(c, side));
  if (!olu.length) return state;
  return { ...state, combatants: { ...state.combatants, ...Object.fromEntries(olu.map((c) => [c.id, { ...c, hp: 1, life: 'alive' as const }])) } };
}
