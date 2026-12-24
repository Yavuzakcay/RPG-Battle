/**
 * Görev YZ-DUVAR-ZAMAN (kural sürümü 176+; kapı `boss176`): boss profilli kâğıt düşmanın Time Stop kararı. Değer, ek turlarda büyüyü
 * bozmadan yapılabilecek hazırlıklardan: kendine güçlendirme, kimseye değmeyen duvar, Delayed Blast Fireball boncuğu, kendini
 * iyileştirme, tehdit altından çekilme. Power Word Kill'e uygun (100 HP ve altı, menzilde) düşman varken Time Stop aday değil: tek 9.
 * seviye yuva ona kalır. Durmuş turda (`timeStop.left > 0`) büyüyü bozan komut geçersiz sayılır; son ek tur serbesttir. Parametreler
 * `data/yapay-zeka.json` `yz176.zaman`. Saf, yalnız karar.
 */
import type { Spell } from '../../data/types';
import { parseDice } from '../../rules/dice';
import { mechanicsAt } from '../spellVersion';
import { boss176 } from '../duvarIzi176';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, Command } from '../types';
import type { AiHelpers } from './actions';
import { konsSakli, Y176 } from './duvar176';

const Z = Y176.zaman;
const averageOf = (d: string | null | undefined): number => {
  if (!d) return 0;
  try { const x = parseDice(d); return (x.count * (x.sides + 1)) / 2 + x.bonus; } catch { return Number(d) || 0; }
};
export const TIME_STOP = 'Time Stop';
export interface Hazirlik { cmd: Command; deger: number; kons: boolean; bonus: boolean }
type Dene = (cmd: Command) => { ok: boolean; events?: ReadonlyArray<{ type: string }> };

/** Zaman durmuş ve bu, büyüyü bozmaması gereken bir tur mu (son ek tur değil). */
export const zamanda = (state: BattleState, actor: Combatant): boolean => boss176(state, actor) && state.timeStop?.actorId === actor.id && state.timeStop.left > 0;
/** Komutun olayları durmuş zamanı bozuyor mu (yalnız `zamanda` iken). */
export const zamaniBozar = (state: BattleState, actor: Combatant, events: readonly BattleEvent[]): boolean => zamanda(state, actor) && events.some((e) => e.type === 'time_stop_ended');

/** Süren etkinin kendine değeri (düşmanların toplam tehdidinin oranı); zarar veren ya da seçim isteyen etki 0. */
function etkiOrani(e: Record<string, unknown>): number {
  if (e.breakOnAct || e.noAttack || e.speedZero || e.ethereal || e.polymorph || e.antimagic || e.choices || e.lethargy) return 0;
  const W = Z.etki as Record<string, number>;
  let v = 0;
  if (Number(e.images) > 0) v += W.images ?? 0;
  if (e.attackedDis) v += W.attackedDis ?? 0;
  if (e.blink) v += W.blink ?? 0;
  if (e.deathWard) v += W.deathWard ?? 0;
  if (e.extraAction) v += W.extraAction ?? 0;
  if (Number(e.spellGlobe) > 0) v += W.spellGlobe ?? 0;
  if (typeof e.ac === 'number') v += (W.ac ?? 0) * e.ac;
  if (Array.isArray(e.grants) && e.grants.includes('Invisible')) v += W.gorunmez ?? 0;
  if (Array.isArray(e.resist) && e.resist.includes('slashing')) v += W.silahDirenci ?? 0;
  return v;
}
const suruyor = (actor: Combatant, sp: Spell): boolean => (actor.effects ?? []).some((x: ActiveEffect) => x.name === sp.name || (!!sp.srd && x.id.startsWith(`${sp.srd}:`)));

/**
 * Şu an büyüyü bozmadan yapılabilecek hazırlıklar (değer sırasıyla). `spells` yapılabilir büyüler (`castable`), `duvarlar` duvar
 * adayları, `boncuk` Delayed Blast Fireball komutu (varsa). Geçerlilik `dene` ile yalnız sıradaki en iyi adaylarda sınanır.
 */
export function hazirliklar(state: BattleState, actor: Combatant, spells: Spell[], h: Pick<AiHelpers, 'foes' | 'threat'>, duvarlar: Array<{ cmd: Command; deger: number }>, boncuk: Command | null, dene: Dene): Hazirlik[] {
  const tehdit = h.foes.reduce((n, f) => n + h.threat(f), 0);
  const eksik = Math.max(0, actor.maxHp - actor.hp);
  const out: Hazirlik[] = duvarlar.map((d) => ({ ...d, kons: true, bonus: false }));
  const boncukB = boncuk ? spells.find((x) => x.name === (boncuk as { spellName: string }).spellName) : undefined;
  if (boncuk && boncukB && !konsSakli(state, actor, spells, boncukB)) {
    out.push({ cmd: boncuk, deger: averageOf(boncukB.mechanics.damage ?? undefined), kons: true, bonus: false });
  }
  for (const sp of spells) {
    const bonus = sp.castingTime === 'bonus';
    if ((bonus ? actor.economy.bonus : actor.economy.action) || konsSakli(state, actor, spells, sp)) continue;
    const m = mechanicsAt(state, sp);
    let deger = 0;
    if (m.kind === 'effect' && m.effect?.side === 'ally' && !suruyor(actor, sp)) {
      const e = m.effect as unknown as Record<string, unknown>;
      deger = etkiOrani(e) * tehdit * Z.tur;
      if (deger > 0 || !e.breakOnAct) deger += typeof e.tempHpNow === 'string' ? Math.max(0, averageOf(e.tempHpNow) - (actor.tempHp ?? 0)) : 0;
    } else if (m.kind === 'heal' && !sp.area) deger = Math.min(eksik, averageOf((m as { healing?: string }).healing ?? undefined) + 5);
    if (deger > 0) out.push({ cmd: { type: 'cast_spell', actorId: actor.id, spellName: sp.name, targetId: actor.id }, deger, kons: !!sp.concentration, bonus });
  }
  return out.sort((a, b) => b.deger - a.deger).filter((x) => dene(x.cmd).ok);
}

/** Power Word Kill'in şu an öldürebileceği düşman var mı (tek 9. seviye yuva ona ayrılır). */
export const olumSozuVar = (actor: Combatant, spells: Spell[], foes: Combatant[], dene: Dene): boolean =>
  spells.some((s) => s.name === 'Power Word Kill') && foes.some((f) => f.hp > 0 && f.hp <= 100 && dene({ type: 'cast_spell', actorId: actor.id, spellName: 'Power Word Kill', targetId: f.id }).ok);

/** Time Stop'un değeri: en iyi `hazirlikEnCok` hazırlık (konsantrasyonlu en çok bir) + tehdit altından çekilme. */
export function zamanDegeri(list: Hazirlik[], yakinTehdit: number): number {
  let v = yakinTehdit * Z.cekil, n = 0, kons = false;
  for (const x of list) {
    if (n >= Z.hazirlikEnCok) break;
    if (x.kons && kons) continue;
    v += x.deger; n++; kons ||= x.kons;
  }
  return v;
}
