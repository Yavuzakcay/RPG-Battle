/**
 * Görev GEM-TAM Faz 2 (kural sürümü 134): imza verisi (`data/gem-tam2.json`) ve saf sorgular. Yaprak modül (yalnız veri, sürüm
 * ve konum; `areaAttack.ts`, `maprules.ts`, `hexResolver.ts`, `create.ts` buradan okur, döngü yok).
 */
import data from '../../data/gem-tam2.json';
import { hexToFt } from '../rules/hexScale';
import { GEM_TAM2_VERSION, gemTam2On } from './gemTam2Surum';
import type { Monster } from '../data';
import type { BattleState, Combatant } from './types';
import { uzak166 } from './mesafe166';

export type GemHat5 = 'alpha' | 'omega' | 'delta' | 'sigma' | 'gamma';
interface Nefes { ad: string; eski: string; durum?: string[]; etki?: Record<string, unknown> & { name: string; icon?: string }; yuzeyEk?: string; /** METIN-DUZELT PR B (199+): görünmez/gizlenmiş hedefin yeri açığa çıkar. */ acigaCikar?: boolean }
interface Veri {
  kimlikler: Record<GemHat5, string[]>;
  kademe: { yok: number; bir: number };
  nefes: Record<GemHat5, Nefes>;
  korku: { menzilFt: number[] };
  ortu: { yaricapFt: number[]; algiCeza: number; baris: string[] };
  prizma: { oran: number[]; baris: string[] };
  dalga: { yaricapFt: number[]; itmeFt: number[]; pay: number; recharge: number; suTur: number };
  yut: { boyut: Array<string | null>; zar: Array<string | null>; kusmaOran: number; s141: { boyut: Array<string | null>; kurtarma: 'dex'; kacis: 'str' } };
  yoldas: Record<GemHat5, Record<string, unknown>>;
  kilit: { dusenMenzilFt: number };
}
export const GEM2 = data as unknown as Veri;

const HAT_OF = new Map<string, { hat: GemHat5; evre: number }>();
for (const [hat, ids] of Object.entries(GEM2.kimlikler)) ids.forEach((id, evre) => HAT_OF.set(id, { hat: hat as GemHat5, evre }));
/** Canavar kimliğinin hattı ve evresi (0 Yavru … 3 Kadim; sürümden bağımsız). */
export const gemHatOf = (monsterId: string | undefined): { hat: GemHat5; evre: number } | undefined => (monsterId ? HAT_OF.get(monsterId) : undefined);
/** Savaşçının hattı ve evresi (134+; kendi canavar kimliği). */
export const gem2Of = (s: Pick<BattleState, 'kuralSurumu'> | undefined, c: Pick<Combatant, 'monsterId'> | undefined): { hat: GemHat5; evre: number } | undefined =>
  (gemTam2On(s) ? gemHatOf(c?.monsterId) : undefined);

/** İmza nefesinin kaydı (saldırı adı yeni ya da eski adla; 134+). */
export function gemNefes(s: Pick<BattleState, 'kuralSurumu'>, monsterId: string | undefined, attackName: string): (Nefes & { hat: GemHat5; evre: number }) | undefined {
  const h = gemTam2On(s) ? gemHatOf(monsterId) : undefined;
  if (!h) return undefined;
  const n = GEM2.nefes[h.hat];
  return n.ad === attackName || n.eski === attackName ? { ...n, ...h } : undefined;
}
/** Kurtarma toplamından kademe: 0 ek etki yok, 1 ×1, 2 ×2. */
export const gemKademe = (total: number): 0 | 1 | 2 => (total >= GEM2.kademe.yok ? 0 : total >= GEM2.kademe.bir ? 1 : 2);

/** Yüzey tepkimesi için nefesin ek elementi (Blue Lightning: gök gürültüsü + yıldırım; 134+, etiketten). */
export function gemYuzeyEk(s: Pick<BattleState, 'kuralSurumu'>, label: string): string | undefined {
  if (!gemTam2On(s)) return undefined;
  return Object.values(GEM2.nefes).find((n) => n.ad === label)?.yuzeyEk;
}

/**
 * 132 ve altında kurulan savaşçının kaydı: imza adları eski adlarına döner, Tidal Surge yok (kayıtlı 132 savaşları ve
 * regresyon aynen). 134+ aynen.
 */
export function gemTam2Monster(m: Monster, v: number): Monster {
  if (v >= GEM_TAM2_VERSION || !gemHatOf(m.id)) return m;
  const back = new Map(Object.values(GEM2.nefes).map((n) => [n.ad, n.eski]));
  if (!m.attacks.some((a) => back.has(a.name) || a.name === 'Tidal Surge')) return m;
  return { ...m, attacks: m.attacks.filter((a) => a.name !== 'Tidal Surge').map((a) => (back.has(a.name) ? { ...a, name: back.get(a.name)! } : a)) };
}

/** Delta Storm Veil: yaratık (Delta'nın düşmanı) bir Delta'nın örtüsü içinde mi (134+; Delta ayakta). */
export function gemStormVeilOn(state: BattleState, c: Combatant | undefined, at = c?.pos): boolean {
  if (!c || !at || !gemTam2On(state)) return false;
  for (const o of Object.values(state.combatants)) {
    const h = gemHatOf(o.monsterId);
    if (!h || h.hat !== 'delta' || o.hp <= 0 || !o.pos || o.side === c.side || o.summon?.gone) continue;
    if (hexToFt(uzak166(state, o, at), state) <= (GEM2.ortu.yaricapFt[h.evre] ?? 0)) return true;
  }
  return false;
}

const BOYUT = ['T', 'S', 'M', 'L', 'H', 'G'];
/**
 * Görev GEM-IMZA-DOGRULA (140+): Omega (Swallow evresi) yakaladığı, boyutu yutmaya sığan canlı bir rakibi tutuyor mu.
 * Tutarken imzayla kazmaz (kazı yakalamayı bitirir, Swallow'un ikinci Bite'ı hiç gelmez).
 */
export function omegaHolds(s: BattleState, c: Combatant | undefined): boolean {
  const h = gem2Of(s, c);
  if (!c || !h || h.hat !== 'omega') return false;
  const max = GEM2.yut.boyut[h.evre];
  if (!max) return false;
  return Object.values(s.combatants).some((t) => t.grapple?.by === c.id && t.hp > 0 && !!t.pos
    && BOYUT.indexOf(t.size ?? 'M') <= BOYUT.indexOf(max) && !t.effects?.some((x) => x.swallowedBy));
}
