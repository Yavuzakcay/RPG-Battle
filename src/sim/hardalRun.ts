/**
 * Görev HARDAL-BUILD (yalnız ölçüm): Hardal'ın bölünmelerini `boss-hedef` partisinde Fighter'ın (bh-bor) yerine koyar.
 * Diğer üç üye (bh-tavi Cleric, bh-mira Wizard, bh-sela Rogue) aynı; senaryo düşmanları `data/sim-senaryolar.json`.
 *
 * PowerShell:
 *   npx vite-node src/sim/hardalRun.ts -- --seviye 20 --build A --senaryo col --tohum 100 [--silah "Sacred Yataghan"|"Under Flame"|yok] [--kit orta-kalkan|agir-kalkan|orta-iki-el] [--soy khadyrga|tenhausser] [--defense]
 *   npx vite-node src/sim/hardalRun.ts -- --seviye 20 --build bor --senaryo col --tohum 100   # karşılaştırma: partinin kendi Fighter'ı
 *   npx vite-node src/sim/hardalRun.ts -- --incele --seviye 20 --build A                         # kâğıt ve savaş başı değerleri
 *   npx vite-node src/sim/hardalRun.ts -- --fikstur --build A                                    # tests/fixtures/hardal.json
 * Çıktı tek JSON satırı (`HARDAL {...}`): parti kazanma, Hardal'ın hayatta kalması, düşme, kendi komutlarında verdiği hasar,
 * Rage, büyü, ölümden dönüş sayaçları. Tohumlar 1..N; sonuç tekrarlanabilir.
 */
import { loadClassData, loadMonsters, getMonster } from '../data';
import { loadTrExtra } from '../i18n';
import { combatantFromMonster, combatantFromSheet, execute, type BattleEvent, type BattleState, type Combatant, type Command } from '../battle';
import { currentActorId } from '../battle/common';
import { chooseCommand } from '../battle/ai';
import { effectiveAc } from '../battle/divine';
import { contextFor } from '../ui/session';
import { createMapBattle } from '../app/setup';
import { SCENARIOS, enemiesAt, partyAt, roundLimit, seeded } from './balance';
import { BUILDS, CATALOG_WEAPONS, hardalSheet, type ArmorKit, type CatalogWeapon } from './hardalBuilds';
import type { CharacterSheet } from '../rules/stats';
import type { Rng } from '../rules/dice';

declare const process: { argv: string[]; exit(n: number): never };
await Promise.all([loadMonsters(), loadClassData(), loadTrExtra()]);
await (await import('./simIcerik')).loadSimContent();

const argv = process.argv.slice(2).filter((a) => a !== '--');
const opt = (f: string, d?: string) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : d; };
const level = Number(opt('--seviye', '20'));
const splitId = opt('--build', 'A')!;
const silahArg = opt('--silah', 'Sacred Yataghan')!;
const silah = silahArg === 'yok' ? undefined : silahArg as CatalogWeapon;
if (silah && !CATALOG_WEAPONS.includes(silah)) throw new Error(`--silah ${CATALOG_WEAPONS.join('|')}|yok olmalı`);
const kit = opt('--kit', 'orta-kalkan') as ArmorKit;
const lineage = opt('--soy', 'khadyrga') as 'khadyrga' | 'tenhausser';
const defense = argv.includes('--defense');
const seeds = Number(opt('--tohum', '100'));
const scenarioId = opt('--senaryo', 'col')!;

/** Build: A ya da B (`BUILDS`, seviye 12 ya da 20). `bor`: partinin kendi Fighter'ı (karşılaştırma). */
function split() {
  const b = BUILDS[splitId as 'A' | 'B'];
  if (!b) throw new Error(`Bilinmeyen build: ${splitId}`);
  const sp = b[level as 12 | 20];
  if (!sp) throw new Error('seviye 12 ya da 20');
  return sp;
}
function hardal(): CharacterSheet | null {
  return splitId === 'bor' ? null : hardalSheet(split(), { kit, lineage, defense, silah });
}

function participants(level: number): Combatant[] {
  const team = partyAt(level, 'boss-hedef'); // bh-bor, bh-tavi, bh-mira, bh-sela
  const h = hardal();
  const sheets = h ? [h, ...team.slice(1)] : team;
  const party = sheets.map((sheet, i) => combatantFromSheet(sheet, { id: `pc${i + 1}`, ownerId: `p${i + 1}` }));
  const s = SCENARIOS.find((x) => x.id === scenarioId)!;
  const foes: Combatant[] = [];
  for (const [id, count] of Object.entries(enemiesAt(s, level))) {
    for (let i = 1; i <= count; i++) foes.push(combatantFromMonster(getMonster(id), { id: `${id}-${i}`, name: `${getMonster(id).name} ${i}` }));
  }
  return [...party, ...foes];
}

function setup(rng: Rng): BattleState {
  const s = SCENARIOS.find((x) => x.id === scenarioId);
  if (!s?.map) throw new Error(`Haritalı senaryo değil: ${scenarioId}`);
  const session = createMapBattle(participants(level), { ...s.map, mirrored: false }, rng);
  const r = execute(session.state, { type: 'start_battle' }, { playerId: 'gm', isGm: true }, rng);
  if (!r.ok) throw new Error(`${s.id}: ${r.error}`);
  return r.state;
}

interface Tally { win: number; timeout: number; rounds: number; alive: number; downOnce: number; dead: number; dmg: number; rage: number; ragedTurns: number; turns: number; spells: number; hits: number; attacks: number; olum: number; partyDead: number }
const T: Tally = { win: 0, timeout: 0, rounds: 0, alive: 0, downOnce: 0, dead: 0, dmg: 0, rage: 0, ragedTurns: 0, turns: 0, spells: 0, hits: 0, attacks: 0, olum: 0, partyDead: 0 };
const HID = 'pc1';

function play(start: BattleState, rng: Rng, maxRounds: number): BattleState {
  let state = start;
  let wentDown = false;
  const apply = (cmd: Command): boolean => {
    const actorId = 'actorId' in cmd ? cmd.actorId : '';
    const r = execute(state, cmd, contextFor(state, actorId), rng);
    if (!r.ok) return false;
    if (actorId === HID) {
      for (const [id, b] of Object.entries(state.combatants)) {
        const a = r.state.combatants[id];
        if (!a || b.side === 'party') continue;
        T.dmg += Math.max(0, (b.hp + (b.tempHp ?? 0)) - (Math.max(0, a.hp) + (a.tempHp ?? 0)));
      }
    }
    for (const e of r.events as BattleEvent[]) {
      if (e.type === 'rage_started' && e.actorId === HID) T.rage++;
      if (e.type === 'spell_cast' && e.actorId === HID) T.spells++;
      if (e.type === 'attack_resolved' && e.actorId === HID) { T.attacks++; if ((e as { hit?: boolean }).hit) T.hits++; }
      if (e.type === 'trait_turn' && e.actorId === HID && e.trait.startsWith('pk-olum:')) T.olum++;
    }
    state = r.state;
    if ((state.combatants[HID]?.hp ?? 1) <= 0) wentDown = true;
    return true;
  };
  for (let guard = 0; guard < 2000 && state.status === 'active' && state.round <= maxRounds; guard++) {
    const actorId = currentActorId(state);
    if (actorId === HID) { T.turns++; if (state.combatants[HID]?.rage) T.ragedTurns++; }
    for (let step = 0; step < 12; step++) {
      const cmd = chooseCommand(state);
      if (cmd.type === 'end_turn' || !apply(cmd)) break;
      if (state.status !== 'active' || currentActorId(state) !== actorId) break;
    }
    if (state.status === 'active' && currentActorId(state) === actorId) apply({ type: 'end_turn', actorId });
  }
  if (wentDown) T.downOnce++;
  return state;
}

if (argv.includes('--incele')) {
  const st = setup(seeded(1));
  const h = st.combatants[HID] as Combatant;
  const foe = Object.values(st.combatants).find((c) => c.side !== 'party') as Combatant;
  console.log(JSON.stringify({
    ad: h.name, seviye: h.level, sinif: h.classLevels, maxHp: h.maxHp, acKagit: h.ac, acSavas: effectiveAc(st, h, foe),
    direncler: h.resistances, bagisik: h.immunities, saldiriSayisi: h.attacksPerAction, rageHasari: h.rageDamage, agirZirh: h.heavyArmor,
    etkiler: (h.effects ?? []).map((e) => `${e.id} ${e.name}${e.ac ? ` ac+${e.ac}` : ''}${e.resist ? ` direnç:${e.resist.join(',')}` : ''}`),
    paket: (h.paket?.ozellikler ?? []).map((f) => `${f.key} [${f.ilkeller.map((p) => p.tur).join(',')}]`),
    kaynaklar: h.resources, saves: h.saves, buyuler: h.spellNames ?? [], slotlar: h.spellSlots,
  }, null, 1));
  process.exit(0);
}

// `--fikstur`: önerilen build'i (20. seviye + YOLDAS-KARAR katılış kâğıdı, 10. seviye Cleric 8 / Barbarian 2)
// `tests/fixtures/hardal.json`'a yazar.
if (argv.includes('--fikstur')) {
  const { writeFileSync } = await import('node:fs');
  const { hardalSaved, splitLabel, KATILIS, KATILIS_SEVIYESI } = await import('./hardalBuilds');
  const b = BUILDS[splitId as 'A' | 'B'];
  const o = { kit, lineage, defense, silah };
  const k20 = { ...hardalSaved(hardalSheet(b[20], o)), surum: 4 };
  const kKatilis = { ...hardalSaved(hardalSheet(KATILIS, o)), surum: 4 };
  writeFileSync('tests/fixtures/hardal.json', JSON.stringify({
    _aciklama: `Görev HARDAL-BUILD + YOLDAS-KARAR: build ${splitId} (${splitLabel(b[20])}; Human/Khadyrga, orta zırh + kalkan, ${silah ?? 'katalogsuz'} uzun kılıca bağlı). Partiye ${KATILIS_SEVIYESI}. seviyede ${splitLabel(KATILIS)} (Cleric ilk sınıf) olarak katılır, sonraki seviyeler yalnız Barbarian. Üreten: npx vite-node src/sim/hardalRun.ts -- --fikstur --build ${splitId}. Ölçüm harita/belgeler/HARDAL-BUILD.md; test src/sim/hardal.test.ts.`,
    katilisSeviyesi: KATILIS_SEVIYESI,
    karakter: k20,
    yol: [{ seviye: KATILIS_SEVIYESI, etiket: splitLabel(KATILIS), katilis: true, karakter: kKatilis }],
  }, null, 2) + '\n');
  console.log('yazıldı: tests/fixtures/hardal.json');
  process.exit(0);
}

const limit = roundLimit(level);
for (let seed = 1; seed <= seeds; seed++) {
  const rng = seeded(seed);
  const end = play(setup(rng), rng, limit);
  const winner = end.status === 'finished' ? (end.winner ?? 'timeout') : 'timeout';
  if (winner === 'party') T.win++;
  if (winner === 'timeout') T.timeout++;
  T.rounds += end.round;
  const h = end.combatants[HID]!;
  if (h.life !== 'dead') T.alive++; else T.dead++;
  T.partyDead += Object.values(end.combatants).filter((c) => c.side === 'party' && !c.civilian && !c.summon && c.life === 'dead').length;
}
const n = seeds;
console.log('HARDAL ' + JSON.stringify({
  seviye: level, build: splitId, bolunme: splitId === 'bor' ? 'bor' : split().id, silah: silah ?? 'yok', kit, soy: lineage, defense, senaryo: scenarioId, tohum: n,
  kazanma: T.win / n, berabere: T.timeout / n, tur: T.rounds / n, hayatta: T.alive / n, dustu: T.downOnce / n, oldu: T.dead / n,
  partiOlu: T.partyDead / n, hasar: T.dmg / n, hasarTur: T.turns ? T.dmg / T.turns : 0, rage: T.rage / n, rageOrani: T.turns ? T.ragedTurns / T.turns : 0,
  buyu: T.spells / n, isabet: T.attacks ? T.hits / T.attacks : 0, saldiri: T.attacks / n, olumdenDon: T.olum / n,
}));
