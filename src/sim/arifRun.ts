/**
 * Görev ARIF-BUILD: Arif Hitabet bölünmelerinin ölçümü (yalnız sim; oyun kuralı değişmez).
 * Parti: Arif (tests/fixtures/arif.json `adaylar.<bölünme>.levels.<seviye>`) + boss-hedef partisinin üç üyesi (bh-bor Fighter,
 * bh-tavi Cleric, bh-mira Wizard; aynı seviye). Düşmanlar senaryonun seviye listesi (`data/sim-senaryolar.json`).
 *
 * Ölçülenler (savaş başına toplam; çıktı JSON):
 * - kazanma, tur, ölen/düşen PC, Arif'in ölümü/düşmesi;
 * - düşman tur kaybı: sırası gelen (turn_ended.nextActorId) asıl tarafı düşman, canlı yaratık Incapacitated ailesi
 *   (Incapacitated, Stunned, Paralyzed, Unconscious, Petrified), Charmed, Frightened ya da Command etkisi altındaysa; `arif`
 *   alanı yalnız kaynağı Arif olan durum/etki (durum sayacı `sourceId` ya da süren etkinin `sourceId`'si); yönetilen (taraf
 *   değiştirmiş) düşmanın turu ayrı (`yonetilenTur`);
 * - taraf değiştirme: asıl tarafı düşman olan yaratığın tarafının partiye geçişi (Dominate/Charm Person kolu), Arif kaynaklısı ayrı;
 * - partinin aldığı hasar: PC'lerin (çağrı değil) HP + geçici HP düşüşü, komut başına;
 * - Arif'in hasarı: Arif'in turundaki komutlarda düşmanların HP + geçici HP düşüşü;
 * - Arif'in kullandığı büyüler, özellikler, tepkiler (yapay zekâ kullanıyor mu).
 *
 *   npx vite-node src/sim/arifRun.ts -- --bolunme A --seviye 11 --senaryo col --n 100 [--tohum 1] [--cikti sim-sonuc/arif]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { loadTrExtra } from '../i18n';
import { loadClassData, loadMonsters, getMonster } from '../data';
import { combatantFromMonster, combatantFromSheet, execute, type BattleEvent, type BattleState, type Combatant, type Command } from '../battle';
import { currentActorId } from '../battle/common';
import { chooseCommand } from '../battle/ai';
import { homeSide } from '../battle/allegiance';
import { createMapBattle } from '../app/setup';
import { contextFor } from '../ui/session';
import { SCENARIOS, enemiesAt, partyAt, roundLimit, seeded } from './balance';
import type { CharacterSheet } from '../rules/stats';
import fixture from '../../tests/fixtures/arif.json';

await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();

declare const process: { argv: string[] };

export const ARIF_ID = 'pc4';
const KAYIP = new Set(['Incapacitated', 'Stunned', 'Paralyzed', 'Unconscious', 'Petrified', 'Charmed', 'Frightened']);
type Fx = { adaylar: Record<string, { ad: string; levels: Record<string, CharacterSheet> }> };

export function arifSheet(bolunme: string, level: number): CharacterSheet {
  const s = (fixture as unknown as Fx).adaylar[bolunme]?.levels[String(level)];
  if (!s) throw new Error(`arif.json: ${bolunme} ${level} yok`);
  return s;
}

/** Arif + üç yoldaş (boss-hedef partisinden Sela hariç). */
export function arifParty(bolunme: string, level: number): Combatant[] {
  const yoldas = partyAt(level, 'boss-hedef').filter((s) => s.classId !== 'rogue').slice(0, 3);
  return [...yoldas, arifSheet(bolunme, level)].map((sheet, i) => combatantFromSheet(sheet, { id: `pc${i + 1}`, ownerId: `p${i + 1}` }));
}

export function arifSetup(bolunme: string, level: number, scenarioId: string, rng: ReturnType<typeof seeded>): BattleState {
  const s = SCENARIOS.find((x) => x.id === scenarioId);
  if (!s?.map) throw new Error(`senaryo yok: ${scenarioId}`);
  const foes: Combatant[] = [];
  for (const [id, n] of Object.entries(enemiesAt(s, level))) for (let i = 1; i <= n; i++) foes.push(combatantFromMonster(getMonster(id), { id: `${id}-${i}`, name: `${getMonster(id).name} ${i}` }));
  const session = createMapBattle([...arifParty(bolunme, level), ...foes], { ...s.map, mirrored: false }, rng);
  const r = execute(session.state, { type: 'start_battle' }, { playerId: 'gm', isGm: true }, rng);
  if (!r.ok) throw new Error(`${scenarioId}: ${r.error}`);
  return r.state;
}

export interface ArifStat {
  savas: number; kazanma: number; berabere: number; tur: number; olenPc: number; dusenPc: number; arifOldu: number; arifDustu: number;
  kayipTur: number; arifKayipTur: number; yonetilenTur: number; taraf: number; arifTaraf: number;
  partiHasar: number; arifHasar: number; dusmanTuru: number;
  buyu: Record<string, number>; ozellik: Record<string, number>; tepki: Record<string, number>; komut: Record<string, number>;
}
const bos = (): ArifStat => ({ savas: 0, kazanma: 0, berabere: 0, tur: 0, olenPc: 0, dusenPc: 0, arifOldu: 0, arifDustu: 0,
  kayipTur: 0, arifKayipTur: 0, yonetilenTur: 0, taraf: 0, arifTaraf: 0, partiHasar: 0, arifHasar: 0, dusmanTuru: 0,
  buyu: {}, ozellik: {}, tepki: {}, komut: {} });
const inc = (m: Record<string, number>, k: string) => { m[k] = (m[k] ?? 0) + 1; };
const can = (c: Combatant | undefined) => (c ? Math.max(0, c.hp) + (c.tempHp ?? 0) : 0);
const dusman = (c: Combatant) => homeSide(c) === 'enemies' && !c.civilian;

/** Tur kaybı sınıfı: null (kayıp değil), 'yonetilen' (taraf değiştirmiş), ya da kayıp (kaynağı Arif mi). */
function kayip(c: Combatant): null | 'yonetilen' | { arif: boolean } {
  if (c.hp <= 0 || c.life === 'dead' || c.summon?.gone) return null;
  if (c.allegiance && c.side !== homeSide(c)) return 'yonetilen';
  const conds = c.conditions.filter((x) => KAYIP.has(x));
  const cmd = (c.effects ?? []).filter((e) => e.command);
  if (!conds.length && !cmd.length) return null;
  const arifEtki = (c.effects ?? []).some((e) => e.sourceId === ARIF_ID && (e.command || e.charm || e.dominate || (e.grants ?? []).some((g) => KAYIP.has(g))));
  const arifSayac = (c.conditionTimers ?? []).some((t) => t.sourceId === ARIF_ID && KAYIP.has(t.condition));
  return { arif: arifEtki || arifSayac };
}

export function arifBattle(bolunme: string, level: number, scenarioId: string, seed: number, st: ArifStat): void {
  const rng = seeded(seed);
  let state = arifSetup(bolunme, level, scenarioId, rng);
  const maxRounds = roundLimit(level);
  const apply = (cmd: Command): boolean => {
    const actorId = 'actorId' in cmd ? cmd.actorId : '';
    const prev = state;
    const r = execute(state, cmd, contextFor(state, actorId), rng);
    if (!r.ok) return false;
    state = r.state;
    olc(prev, state, r.events, cmd, actorId);
    return true;
  };
  const olc = (prev: BattleState, next: BattleState, events: BattleEvent[], cmd: Command, actorId: string) => {
    const arifTuru = currentActorId(prev) === ARIF_ID;
    for (const [id, a] of Object.entries(prev.combatants)) {
      const b = next.combatants[id];
      if (!b) continue;
      const d = can(a) - can(b);
      if (d > 0 && homeSide(a) === 'party' && !a.civilian && !a.summon) st.partiHasar += d;
      if (d > 0 && arifTuru && dusman(a)) st.arifHasar += d;
      if (dusman(a) && !(a.allegiance && a.side !== homeSide(a)) && b.allegiance && b.side !== homeSide(b)) {
        st.taraf++;
        if ((b.effects ?? []).some((e) => e.sourceId === ARIF_ID && (e.dominate || e.charm))) st.arifTaraf++;
      }
    }
    for (const e of events) {
      if (e.type === 'turn_ended') {
        const c = next.combatants[e.nextActorId];
        if (!c || !dusman(c) || c.hp <= 0 || c.summon?.gone) continue;
        st.dusmanTuru++;
        const k = kayip(c);
        if (k === 'yonetilen') st.yonetilenTur++;
        else if (k) { st.kayipTur++; if (k.arif) st.arifKayipTur++; }
      }
      if (e.type === 'reaction_used' && e.actorId === ARIF_ID) inc(st.tepki, e.name);
    }
    if (actorId === ARIF_ID) {
      inc(st.komut, cmd.type);
      if (cmd.type === 'cast_spell') inc(st.buyu, cmd.spellName);
      if (cmd.type === 'use_feature') inc(st.ozellik, cmd.feature);
    }
  };
  for (let guard = 0; guard < 2000 && state.status === 'active' && state.round <= maxRounds; guard++) {
    const actorId = currentActorId(state);
    for (let step = 0; step < 12; step++) {
      const cmd = chooseCommand(state);
      if (cmd.type === 'end_turn' || !apply(cmd)) break;
      if (state.status !== 'active' || currentActorId(state) !== actorId) break;
    }
    if (state.status === 'active' && currentActorId(state) === actorId) apply({ type: 'end_turn', actorId });
  }
  const pcs = Object.values(state.combatants).filter((c) => c.side === 'party' && !c.civilian && !c.summon && !c.monsterId);
  const arif = state.combatants[ARIF_ID]!;
  st.savas++;
  const w = state.status === 'finished' ? (state.winner ?? 'timeout') : 'timeout';
  if (w === 'party') st.kazanma++;
  if (w === 'timeout') st.berabere++;
  st.tur += state.round;
  st.olenPc += pcs.filter((c) => c.life === 'dead').length;
  st.dusenPc += pcs.filter((c) => c.life !== 'dead' && c.hp <= 0).length;
  if (arif.life === 'dead') st.arifOldu++;
  else if (arif.hp <= 0) st.arifDustu++;
}

// Komut satırı (yalnız doğrudan çalıştırılınca).
const argv = process.argv.slice(2);
const arg = (k: string, d?: string) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
if (arg('--bolunme')) {
  const bolunme = arg('--bolunme')!;
  const level = Number(arg('--seviye', '11'));
  const senaryo = arg('--senaryo', 'col')!;
  const n = Number(arg('--n', '100'));
  const tohum = Number(arg('--tohum', '1'));
  const out = arg('--cikti', 'sim-sonuc/arif')!;
  const st = bos();
  const t0 = Date.now();
  for (let i = 0; i < n; i++) arifBattle(bolunme, level, senaryo, tohum + i, st);
  mkdirSync(out, { recursive: true });
  writeFileSync(`${out}/${bolunme}-${level}-${senaryo}.json`, `${JSON.stringify({ bolunme, level, senaryo, n, tohum, sure: (Date.now() - t0) / 1000, ...st })}\n`);
  console.log(`${bolunme} ${level} ${senaryo}: ${st.kazanma}/${st.savas} kazanma, kayıp tur ${st.kayipTur} (Arif ${st.arifKayipTur}), taraf ${st.taraf} (Arif ${st.arifTaraf}), ${((Date.now() - t0) / 1000).toFixed(0)} sn`);
}
