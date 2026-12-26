/**
 * Görev METIN-DUZELT PR B testlerinin ortak sahnesi (yalnız testler içe aktarır): eşyalı kahraman A (`esyaSahnesi`) ya da bizim yaratık X
 * (`yaratikSahnesi`), açık zeminde. Zarlar türüne göre verilir (saldırı 14, kurtarma 1, hasar ortası); düşmanların kurtarmaları −5.
 */
import { getMonster, items } from '../data';
import { blankCharacter } from '../rules/builder';
import type { DiceHook, Rng } from '../rules/dice';
import { firstAnswer, type ReactHook, type ReactionRequest } from '../rules/reactionChoice';
import type { CharacterSheet } from '../rules/stats';
import { execute } from './commands';
import { combatantFromMonster, combatantFromSheet, setDefaultRuleVersion, startBattle } from './create';
import { mk } from './fixtures';
import { satirlar } from './silahTestKit';
import type { Offset } from '../rules/hex';
import { FRESH_ECONOMY, type AttackOption, type BattleEvent, type BattleState, type Combatant, type Command } from './types';

export const o = (col: number, row: number): Offset => ({ col, row });
type Deger = number | Record<string, number>;
export interface Zarlar { saldiri?: Deger; kurtulma?: Deger; kontrol?: Deger; hasar?: 'orta' | 'max' | 'min'; tepki?: (req: ReactionRequest) => ReturnType<ReactHook>; sorulan?: ReactionRequest[] }
/** Zar yöneticisi: kim, ne için atıyor → değer. Tepkide öneri, öneri yoksa A'nın ilk seçeneği. */
export function zar(z: Zarlar = {}): Rng {
  const pick = (v: Deger | undefined, by: string | undefined, def: number): number => (v === undefined ? def : typeof v === 'number' ? v : v[by ?? ''] ?? def);
  const dice: DiceHook = (req) => {
    const v = req.sides === 20 ? (req.kind === 'attack' ? pick(z.saldiri, req.by, 14) : req.kind === 'save' ? pick(z.kurtulma, req.by, 1) : req.kind === 'deathSave' ? 10 : pick(z.kontrol, req.by, 14))
      : z.hasar === 'max' ? req.sides : z.hasar === 'min' ? 1 : Math.ceil(req.sides / 2);
    return Array.from({ length: req.count }, () => v);
  };
  const react: ReactHook = (req) => { z.sorulan?.push(req); if (z.tepki) return z.tepki(req); if (req.options.some((q) => /knock/i.test(`${q.id} ${q.name}`))) return null; return req.suggested ?? (req.reactorId === 'A' ? firstAnswer(req.options[0]) : null); };
  return Object.assign((() => 0.5) as Rng, { dice, react });
}

const KOTU = { str: -5, dex: -5, con: -5, int: -5, wis: -5, cha: -5 };
export interface Kur { surum: number; place?: Record<string, Offset>; tiles?: string[]; extra?: Combatant[]; state?: Partial<BattleState> }
export type Sonuc = { hata?: string; events: BattleEvent[] };

function sahne(list: Combatant[], x: Kur, satir: number, sutun: number) {
  const s0 = startBattle('metin', 'metin', list, zar(), { map: { id: 'col' }, kuralSurumu: x.surum }).state;
  const combatants: Record<string, Combatant> = { ...s0.combatants };
  for (const [id, pos] of Object.entries(x.place ?? {})) { const c = combatants[id]; if (c) combatants[id] = { ...c, pos }; }
  const ids = Object.keys(combatants), ilk = combatants.X ? 'X' : 'A';
  const r = {
    events: [] as BattleEvent[],
    state: { ...s0, status: 'active', order: [ilk, ...ids.filter((i) => i !== ilk)], turnIndex: 0, combatants,
      map: { ...(s0.map as NonNullable<BattleState['map']>), tiles: x.tiles ?? Array.from({ length: satir }, () => '.'.repeat(sutun)), objects: [], zones: [] }, ...x.state } as BattleState,
    c: (id: string): Combatant => r.state.combatants[id] as Combatant,
    /** Komut; reddedilirse `hata`. Sahibi oyuncuysa oyuncu, değilse Game Master verir. */
    yap(cmd: Command, rng: Rng = zar()): Sonuc {
      const c = 'actorId' in cmd ? r.state.combatants[cmd.actorId] : undefined;
      const res = execute(r.state, cmd, c?.ownerId ? { playerId: c.ownerId, isGm: false } : { playerId: 'gm', isGm: true }, rng);
      if (!res.ok) return { hata: res.error, events: [] };
      r.state = res.state; r.events.push(...res.events);
      return { events: res.events };
    },
    yama(id: string, p: Partial<Combatant>): void { r.state = { ...r.state, combatants: { ...r.state.combatants, [id]: { ...r.c(id), ...p } } }; },
    taze(id: string): void { r.yama(id, { economy: FRESH_ECONOMY, traitTurns: {}, rechargeUsed: [] }); },
    sira: (): string => r.state.order[r.state.turnIndex] as string,
    son: (rng?: Rng): Sonuc => r.yap({ type: 'end_turn', actorId: r.sira() }, rng),
    /** Sıra `id`'ye gelene dek turları bitirir. */
    turaGel(id: string, rng?: Rng): BattleEvent[] { const out: BattleEvent[] = []; for (let k = 0; k < 40; k++) { out.push(...r.son(rng).events); if (r.sira() === id || r.state.status !== 'active') break; } return out; },
  };
  return r;
}
export type Sahne = ReturnType<typeof sahne>;

export const esyaAdi = (id: string): string => { const i = items.find((x) => x.id === id); if (!i) throw new Error(`eşya yok: ${id}`); return i.name; };
export interface Kahraman { cls?: string; level?: number; scores?: Partial<Record<keyof typeof KOTU, number>>; sheet?: Partial<CharacterSheet>; silah?: string; B?: Partial<Combatant>; C?: Partial<Combatant>; D?: Partial<Combatant> }
/** A: eşyayı takan kahraman (silahı eşyaya bağlı), C: dost, B ve D: Humanoid düşman (300 can). */
export function esyaSahnesi(esya: string | string[], k: Kahraman, x: Kur): Sahne {
  setDefaultRuleVersion(x.surum);
  const ids = [esya].flat(), wid = k.silah?.toLowerCase().replace(/ /g, '-');
  const A = combatantFromSheet({ ...blankCharacter('metin').sheet, name: 'A', raceId: 'human', classId: k.cls ?? 'fighter', level: k.level ?? 9, gender: 'kadin',
    baseScores: { str: 18, dex: 16, con: 14, int: 14, wis: 14, cha: 14, ...k.scores }, itemNames: ids.map(esyaAdi),
    ...(k.silah && wid ? { weapons: [{ name: k.silah }], silahBagi: Object.fromEntries(ids.map((i) => [i, wid])) } : { weapons: [] }), ...k.sheet } as CharacterSheet, { id: 'A', ownerId: 'p1' });
  const dusman = (id: string, p?: Partial<Combatant>) => mk(id, { side: 'enemies', hp: 300, maxHp: 300, monsterId: 'bandit', creatureType: 'humanoid', saves: KOTU, ...p });
  return sahne([A, mk('C', { ownerId: 'p1', hp: 20, maxHp: 60, ...k.C }), dusman('B', k.B), dusman('D', k.D), ...(x.extra ?? [])],
    { ...x, place: { A: o(3, 3), B: o(4, 3), C: o(2, 3), D: o(5, 4), ...x.place } }, 9, 15);
}

/** A'nın saldırı seçeneği (taban silah kimliğiyle; KUSANMA'dan beri o tabandan büyülü silahın kendi satırı). */
export const opsiyon = (r: Sahne, wid: string, menzilli?: boolean): AttackOption => satirlar(r.c('A').weaponOptions, wid).find((q) => menzilli === undefined || q.ranged === menzilli) as AttackOption;
export const vur = (r: Sahne, wid: string, z: Zarlar = {}, hedef = 'B', menzilli?: boolean): Sonuc => r.yap({ type: 'attack', actorId: 'A', targetId: hedef, option: opsiyon(r, wid, menzilli) }, zar(z));
/** Eşya gücünün düğmesi (`<eşya>/<güç>`; `tetik` birden çok düğme varsa). */
export const guc = (r: Sahne, key: string, x: { hedef?: string | null; to?: { col: number; row: number }; tetik?: string; z?: Zarlar } = {}): Sonuc => {
  const f = (r.c('A').features ?? []).find((q) => q.key.includes(`${key}:`) && (!x.tetik || q.key.endsWith(x.tetik)));
  if (!f) return { hata: 'dugme-yok', events: [] };
  const hedefli = 'target' in f.effect && !!f.effect.target, yerli = 'hex' in f.effect && !!f.effect.hex;
  const to = x.to ?? (yerli ? o(4, 3) : undefined);
  return r.yap({ type: 'use_feature', actorId: 'A', feature: f.key, ...(x.hedef !== null && (hedefli || x.hedef) ? { targetId: x.hedef ?? 'B' } : {}), ...(to ? { to } : {}) }, zar(x.z));
};
export const isabet = (s: Sonuc | BattleEvent[]) => (Array.isArray(s) ? s : s.events).filter((e) => e.type === 'attack_resolved');
export const olay = <T extends BattleEvent['type']>(s: Sonuc | BattleEvent[], tur: T) => (Array.isArray(s) ? s : s.events).filter((e): e is Extract<BattleEvent, { type: T }> => e.type === tur);

/** Komutun olaylarında bir güçten gelen hasarlar (`tür:miktar`): kurtarmalı hasar ve isabetin ek hasarları. */
export const hasarlar = (s: Sonuc, ad: RegExp): string[] => s.events.flatMap((e) => (e.type === 'save_resolved' && e.appliedDamage && ad.test(e.label ?? '') ? [`${e.damageType}:${e.appliedDamage}`]
  : e.type === 'attack_resolved' ? (e.extra ?? []).filter((x) => ad.test(x.label)).map((x) => `${x.type}:${x.applied}`) : []));

export interface Yaratik { X?: Partial<Combatant>; A?: Partial<Combatant>; B?: Partial<Combatant>; C?: Partial<Combatant>; side?: 'party' | 'enemies' }
/** X: bizim yaratık (sırada ilk), A yanında, B ve C uzakta (400 can). */
export function yaratikSahnesi(id: string, k: Yaratik, x: Kur): Sahne & { idx: (ad: string) => number } {
  setDefaultRuleVersion(x.surum);
  const X = { ...combatantFromMonster(getMonster(id), { id: 'X' }), side: k.side ?? 'enemies', ...k.X } as Combatant;
  const pc = (i: string, p?: Partial<Combatant>) => mk(i, { side: 'party', ownerId: 'p1', hp: 400, maxHp: 400, creatureType: 'humanoid', saves: KOTU, ...p });
  const r = sahne([X, pc('A', k.A), pc('B', k.B), pc('C', k.C), ...(x.extra ?? [])], { ...x, place: { X: o(5, 5), A: o(6, 5), B: o(10, 5), C: o(5, 9), ...x.place } }, 15, 24);
  return Object.assign(r, { idx: (ad: string) => r.c('X').attacks.findIndex((a) => a.name === ad) });
}
/** Büyü yapabilen kukla alanları. */
export const buyucu = (spellNames: string[]): Partial<Combatant> => ({ spellNames, spellSlots: [9, 9, 9, 9, 9, 9, 9, 9, 9], spellSaveDc: 16, spellAttack: 9, spellMod: 5, level: 17 });
export { mk };
