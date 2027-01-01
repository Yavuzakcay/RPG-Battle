/**
 * Denge ölçümü (Adım 11): 5 kişilik 5. seviye parti, farklı haritalarda tohumlu simülasyon.
 * Her iki taraf `battle/ai.ts` ile oynar. Arayüzü bilmez; `npm run sim` raporu basar.
 */
import aiData from '../../data/yapay-zeka.json';
import { combatantFromMonster, combatantFromSheet, execute, startBattle, type BattleEvent, type BattleState, type Combatant, type Command } from '../battle';
import { currentActorId } from '../battle/common';
import { lateMonster } from '../battle/monsterSetup';
import { chooseCommand } from '../battle/ai';
import { getMonster, races } from '../data';
import { seededRng, type Rng } from '../rules/dice';
import type { CharacterSheet } from '../rules/stats';
import type { Ability } from '../rules/abilities';
import { alternativeCantrips, spellOptions } from '../rules/builder';
import { classKit } from '../rules/classFeatures';
import { syncClassFields } from '../rules/multiclass';
import { isMultiSheet } from '../rules/mcHook';
import { createMapBattle } from '../app/setup';
import { isKagitKey, kagitSheet, sheetFoeCombatant } from '../app/sheetFoe';
import { contextFor } from '../ui/session';

/** Simülasyon partisinin seviyesi (varsayılan 5; `npm run sim -- --seviye N`). */
export const DEFAULT_LEVEL = 5;

/** Tohumlu zar (mulberry32): aynı tohum aynı savaş. */
export const seeded = seededRng;

import partyData from '../../data/sim-partiler.json';
import scenarioData from '../../data/sim-senaryolar.json';

/** Parti üyesi verisi (`data/sim-partiler.json`): 5. seviye sheet ve seviyeye göre üstüne yazılan alanlar. */
interface MemberData { sheet: CharacterSheet; levels?: Record<string, Partial<CharacterSheet>> }
const MEMBERS = partyData.members as unknown as Record<string, MemberData>;
const PARTIES = partyData.parties as Record<string, { ad: string; members: string[] }>;
const membersOf = (kind: string): MemberData[] => {
  const p = PARTIES[kind];
  if (!p) throw new Error(`Bilinmeyen parti: ${kind}`);
  return p.members.map((id) => {
    const m = MEMBERS[id];
    if (!m) throw new Error(`Bilinmeyen parti üyesi: ${id}`);
    return m;
  });
};

/** 5. seviye parti: savaşçı, büyücü, rahip, haydut, korucu (oluşturucu kurallarına uyar; veri `data/sim-partiler.json`). */
export const PARTY: CharacterSheet[] = membersOf('standart').map((m) => m.sheet);

/**
 * Barbarian partisi (Görev P-Barbarian): Bor (Fighter) yerine Grum (Barbarian); diğer dört üye aynı.
 * Greataxe (Cleave) + Handaxe (Vex), zırhsız (Unarmored Defense: 10 + DEX + CON = 14).
 */
export const BARBARIAN: CharacterSheet = (MEMBERS.grum as MemberData).sheet;
export const BARBARIAN_PARTY: CharacterSheet[] = membersOf('barbar').map((m) => m.sheet);

/**
 * Yan el partisi (Görev P1): Sela (Rogue) Rapier yerine Shortsword (Vex) + yan elde Dagger (Nick); diğer üyeler
 * standart. Yan el saldırısının ve yapay zekâsının etkisini ölçmek için; varsayılan parti değişmez.
 */
export const OFFHAND_PARTY: CharacterSheet[] = membersOf('yanel').map((m) => m.sheet);

/** Simülasyon partileri (`data/sim-partiler.json` `parties`): kimlik → görünen ad. */
export const PARTY_KINDS: Record<string, string> = Object.fromEntries(Object.entries(PARTIES).map(([k, v]) => [k, v.ad]));
export type PartyKind = string;
let partyKind: PartyKind = 'standart';
/** Simülasyonun partisi (betik başında seçilir; varsayılan standart parti). */
export function setPartyKind(kind: PartyKind): void {
  if (!PARTIES[kind]) throw new Error(`Bilinmeyen parti: ${kind}`);
  partyKind = kind;
}

export interface Scenario {
  id: string;
  name: string;
  /** Haritasız savaşta yok (soyut "Düz" ortamı). */
  /** Masumlar varsayılan olarak düşmandan en uzak altıgenlere; `middle` haritanın ortasına. */
  map?: {
    mapId: string; variantId: string; options?: string[]; civilians?: number; civilianPlacement?: 'far' | 'middle';
    /** Uyuyan ejderha varyantı: ejderha ve yapay zekâ düşmanlarının uyandırma kipi. */
    dragon?: string; dragonWake?: 'never' | 'chance' | 'gm'; dragonWakeChance?: number;
  };
  enemies: Record<string, number>;
  /** Seviyeye göre ayrı düşman listesi (Görev B1; `data/sim-senaryolar.json` `enemies.<seviye>`). Yoksa `enemies`. */
  byLevel?: Record<number, Record<string, number>>;
}

/** CR → XP (SRD 5.2.1, tüm CR'ler). */
const XP: Record<string, number> = {
  '0': 10, '1/8': 25, '1/4': 50, '1/2': 100, '1': 200, '2': 450, '3': 700, '4': 1100, '5': 1800, '6': 2300, '7': 2900,
  '8': 3900, '9': 5000, '10': 5900, '11': 7200, '12': 8400, '13': 10000, '14': 11500, '15': 13000, '16': 15000,
  '17': 18000, '18': 20000, '19': 22000, '20': 25000, '21': 33000, '22': 41000, '23': 50000, '24': 62000, '30': 155000, '40': 400000,
};
export const scenarioXp = (s: Scenario, level: number = DEFAULT_LEVEL) =>
  Object.entries(enemiesAt(s, level)).reduce((n, [id, k]) => n + (XP[getMonster(id).cr] ?? 0) * k, 0)
  // Uyuyan ejderha varyantın kendisinden gelir (listede yok); XP'ye eklenir.
  + (s.map?.dragon ? XP[getMonster(s.map.dragon).cr] ?? 0 : 0);

/**
 * Senaryolar `data/sim-senaryolar.json`'dan. `enemies` 5. seviye listesi; diğer seviyeler `byLevel`'da.
 */
export const SCENARIOS: Scenario[] = (scenarioData.scenarios as unknown as Array<Omit<Scenario, 'enemies' | 'byLevel'> & { enemies: Record<string, Record<string, number>> }>)
  .map(({ enemies, ...rest }) => {
    const byLevel = Object.fromEntries(Object.entries(enemies).filter(([l]) => Number(l) !== DEFAULT_LEVEL).map(([l, e]) => [Number(l), e]));
    const five = enemies[String(DEFAULT_LEVEL)];
    if (!five) throw new Error(`${rest.id}: 5. seviye düşman listesi yok`);
    return { ...rest, enemies: five, ...(Object.keys(byLevel).length > 0 ? { byLevel } : {}) };
  });


/**
 * Seviyeye göre parti üreteci (Görev B1). Üye verisi `data/sim-partiler.json`: 5. seviye sheet, `levels.<N>` o seviyenin
 * gerçek seçimleri (SRD tablosundaki cantrip ve hazır büyü sayısı kadar büyü; donanım başlangıç altınıyla alınabilir).
 * Her seviyede seçilemeyen büyüler, gelmemiş seviye yuvaları (ASI/feat) ve hakkı aşan silah ustalıkları kesilir;
 * tanımsız seviye (8, 11…) 5. seviye sheet'inden bu kesmeyle üretilir. 5. seviyede veri sheet'i birebir döner.
 */
export function partyAt(level: number = DEFAULT_LEVEL, kind: PartyKind = partyKind): CharacterSheet[] {
  if (!Number.isInteger(level) || level < 1 || level > 20) throw new Error(`Seviye 1–20 olmalı: ${level}`);
  return membersOf(kind).map((m) => memberAt(m, level));
}

function memberAt(m: MemberData, level: number): CharacterSheet {
  const patch = m.levels?.[String(level)];
  if (level === DEFAULT_LEVEL && !patch) return m.sheet;
  // Görev MC7: çoklu sınıflı üye yalnız verisi olan seviyede (sınıf dağılımı veride; kesme yok, veri eksiksiz yazılır).
  if (isMultiSheet(m.sheet)) {
    if (!patch) throw new Error(`${m.sheet.name}: çoklu sınıflı üyenin ${level}. seviye verisi yok (levels.${level})`);
    const sheet = syncClassFields({ ...m.sheet, ...patch });
    if (sheet.level !== level) throw new Error(`${m.sheet.name}: levels.${level} sınıf seviyeleri toplamı ${sheet.level}`);
    return sheet;
  }
  const sheet = { ...m.sheet, ...patch, level };
  // Sınıf listesi ve yuva seçeneğinin (Blessed Warrior) cantrip'leri.
  const allowed = new Set([...spellOptions(sheet.classId, level, sheet.subclassId), ...alternativeCantrips({ ...sheet, advancements: (sheet.advancements ?? []).filter((a) => a.level <= level) }).options]);
  const masteries = classKit(sheet.classId, level, sheet.subclassId).weaponMastery?.count ?? 0;
  return {
    ...sheet, spellNames: (sheet.spellNames ?? []).filter((n) => allowed.has(n)),
    advancements: (sheet.advancements ?? []).filter((a) => a.level <= level),
    weaponMasteries: (sheet.weaponMasteries ?? []).slice(0, masteries),
  };
}

/** Senaryonun bu seviyede kendi düşman listesi var mı (yoksa 5. seviye listesi kullanılır). */
export const hasLevelList = (s: Scenario, level: number) => level === DEFAULT_LEVEL || !!s.byLevel?.[level];

/** Senaryonun bu seviyedeki düşmanları: `byLevel`'da varsa o liste, yoksa 5. seviye listesi (iskelet). */
export function enemiesAt(s: Scenario, level: number = DEFAULT_LEVEL): Record<string, number> {
  return s.byLevel?.[level] ?? s.enemies;
}

/** Denge turu (madde 4): ölçüm için partinin karanlık görüşünü sabitler (ft; null: ırktan). */
let partyDarkvision: number | null = null;
export const setPartyDarkvision = (ft: number | null) => { partyDarkvision = ft; };

/** Kuyruk K20: ırk karşılaştırması: bütün parti bu türde (soy türün varsayılanı; null: veri sheet'i). */
let partyRace: string | null = null;
let partyLineage: string | undefined;
/** `lineageId` verilmezse türün varsayılan soyu. */
export const setPartyRace = (raceId: string | null, lineageId?: string) => { partyRace = raceId; partyLineage = lineageId; };
/** Kuyruk K20: simülasyonda ev kuralları (Celestial `celestialIrki`). */
let simHouseRules: Record<string, boolean> | null = null;
export const setSimHouseRules = (r: Record<string, boolean> | null) => { simHouseRules = r; };

/** Kuyruk K48: alt sınıf karşılaştırması (Karadul ↔ Toprak): bu sınıftaki üyelerin alt sınıfı ve isteğe bağlı skor değişimi. */
let partySubclass: { classId: string; subclassId: string; swap?: [Ability, Ability] } | null = null;
export const setPartySubclass = (v: typeof partySubclass) => { partySubclass = v; };
function withSubclass(sheet: CharacterSheet): CharacterSheet {
  if (!partySubclass || sheet.classId !== partySubclass.classId) return sheet;
  const [a, b] = partySubclass.swap ?? [];
  const base = a && b && sheet.baseScores ? { ...sheet.baseScores, [a]: sheet.baseScores[b], [b]: sheet.baseScores[a] } : sheet.baseScores;
  return { ...sheet, subclassId: partySubclass.subclassId, ...(base ? { baseScores: base } : {}) };
}

function participants(s: Scenario, level: number = DEFAULT_LEVEL): Combatant[] {
  const party = partyAt(level).map(withSubclass).map((sheet) => (partyRace === null ? sheet : { ...sheet, raceId: partyRace, lineageId: partyLineage ?? races.find((r) => r.id === partyRace)?.defaultLineage }))
    .map((sheet, i) => combatantFromSheet(sheet, { id: `pc${i + 1}`, ownerId: `p${i + 1}` }))
    .map((c) => (partyDarkvision === null ? c : { ...c, darkvision: partyDarkvision }));
  const foes: Combatant[] = [];
  for (const [id, count] of Object.entries(enemiesAt(s, level))) {
    // Görev BOSS-ESYA-KANCA: `kagit:<kimlik>` (data/kagit-dusmanlar.json) karakter kâğıdı düşman (boss profiliyle).
    if (isKagitKey(id)) {
      const sheet = kagitSheet(id);
      if (!sheet) throw new Error(`kâğıt yok: ${id}`);
      for (let i = 1; i <= count; i++) foes.push(sheetFoeCombatant(sheet, { id: `${id.slice(6)}-${i}`, ...(count > 1 ? { name: `${sheet.name} ${i}` } : {}) }));
      continue;
    }
    for (let i = 1; i <= count; i++) foes.push(combatantFromMonster(getMonster(id), { id: `${id}-${i}`, name: `${getMonster(id).name} ${i}` }));
  }
  return [...party, ...foes];
}

/** Görev Y1: simülasyonda yüzey etkileşimi (regresyon karşılaştırması için kapatılabilir; varsayılan açık). */
let surfaceReactions = true;
export const setSurfaceReactions = (on: boolean) => { surfaceReactions = on; };

/** Görev S4: alarmın iki ucu: `hemen` (bütün gruplar baştan alarmda), `yok` (tetikler kapalı); varsayılan normal. */
let alarmMode: 'normal' | 'hemen' | 'yok' = 'normal';
export const setAlarmMode = (m: 'normal' | 'hemen' | 'yok') => { alarmMode = m; };

/**
 * Y1: simülasyonda yapay zekâ ayarı. `setSimYz` ya da ortam değişkenleri (paralel süreçlere geçer): `YZ_ESKI=1` (Y1
 * öncesi kural zinciri), `YZ_ZORLUK` (parti) ve `YZ_ZORLUK_DUSMAN` (düşman): kolay | normal | usta.
 */
let simYz: BattleState['yz'] | undefined;
export const setSimYz = (y: BattleState['yz'] | undefined) => { simYz = y; };
function yzOf(): BattleState['yz'] | undefined {
  if (simYz) return simYz;
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const lv = (v: string | undefined) => (v === 'kolay' || v === 'normal' || v === 'usta' ? v : undefined);
  const party = lv(env.YZ_ZORLUK);
  const enemies = lv(env.YZ_ZORLUK_DUSMAN);
  const eski = env.YZ_ESKI === '1';
  if (!party && !enemies && !eski) return undefined;
  return { ...(eski ? { eski: true } : {}), ...(party || enemies ? { zorluk: { ...(party ? { party } : {}), ...(enemies ? { enemies } : {}) } } : {}) };
}

/**
 * KATALOG-1 F (yalnız sim): hazırlıklı parti kolu. Savaş başında parti üyelerine süresiz direnç etkisi (`resist`; mevcut
 * etki alanı, oyun mekaniği değil). `null`: kapalı (dirençsiz kol).
 */
let partyResist: string[] | null = null;
export const setPartyResist = (types: string[] | null) => { partyResist = types?.length ? types : null; };
const withPartyResist = (st: BattleState): BattleState => (!partyResist ? st : {
  ...st,
  combatants: Object.fromEntries(Object.entries(st.combatants).map(([id, c]) => [id, c.side !== 'party' || c.civilian ? c
    : { ...c, effects: [...(c.effects ?? []).filter((e) => e.id !== 'sim:hazirlik'), { id: 'sim:hazirlik', name: 'Hazırlık (sim)', sourceId: id, resist: [...partyResist!] }] }])),
});

/**
 * DENGE-SIFIR (yalnız sim, Kolay kolu): boss satırının `kolayDestek`'i (Game Master'ın Kolay'da verdiği hazırlık desteği; oyun
 * mekaniği değil, mevcut alanlarla). `geciciCan`: savaş başında her parti üyesine bu kadar geçici HP (`tempHp`).
 * `kurtarmaAvantaji`: savaş boyunca bu yeteneklerin kurtarma zarlarında avantaj (süresiz süren etki `saveAdv`; Gümüş Kadim'in her
 * tur Paralyzing Breath'ine karşı). `null`: kapalı.
 */
export type PartySupport = { geciciCan?: number; kurtarmaAvantaji?: Ability[] };
let partySupport: PartySupport | null = null;
export const setPartySupport = (v: PartySupport | null) => {
  partySupport = v && ((v.geciciCan ?? 0) > 0 || (v.kurtarmaAvantaji ?? []).length > 0) ? v : null;
};
const withPartySupport = (st: BattleState): BattleState => {
  const ps = partySupport;
  if (!ps) return st;
  return {
    ...st,
    combatants: Object.fromEntries(Object.entries(st.combatants).map(([id, c]) => [id, c.side !== 'party' || c.civilian || c.summon ? c : {
      ...c,
      ...((ps.geciciCan ?? 0) > 0 ? { tempHp: Math.max(c.tempHp ?? 0, ps.geciciCan!) } : {}),
      ...((ps.kurtarmaAvantaji ?? []).length > 0
        ? { effects: [...(c.effects ?? []), { id: 'kolay-destek', name: 'Kolay desteği', sourceId: c.id, saveAdv: [...ps.kurtarmaAvantaji!] }] }
        : {}),
    }])),
  };
};

/**
 * DENGE-SIFIR (B, yalnız sim): binicili boss ölçümü. `binici` canavarı savaş başında düşman tarafındaki ilk `binek` canavarının
 * üstünde başlar (Taşıyıcı; bağımsız binek: ejderha kendi turunu oynar, binici sırada hemen ardında, bineğin altıgeninde). Taş ejderha Genç bağları
 * (Alfa `binekBag.tepkiSaldiri`) yalnız binici varken işler. Motor değişmez; kurulum `binekStart.ts` `mountedStart` gibi.
 */
let enemyRider: { binici: string; binek: string } | null = null;
export const setEnemyRider = (v: { binici: string; binek: string } | null) => { enemyRider = v; };
const withEnemyRider = (st: BattleState): BattleState => {
  if (!enemyRider) return st;
  const mount = Object.values(st.combatants).find((c) => c.side === 'enemies' && c.monsterId === enemyRider!.binek && c.pos && !c.rider);
  if (!mount) throw new Error(`binicili ölçüm: binek yok (${enemyRider.binek})`);
  const base = combatantFromMonster(getMonster(enemyRider.binici), { id: `binici-${mount.id}`, kuralSurumu: st.kuralSurumu });
  const set = lateMonster(st, { ...base, side: 'enemies', ownerId: mount.ownerId, pos: mount.pos, riding: mount.id, initiative: mount.initiative });
  const order = [...st.order];
  order.splice(order.indexOf(mount.id) + 1, 0, set.combatant.id);
  return {
    ...st, order,
    combatants: { ...st.combatants, [mount.id]: { ...mount, rider: set.combatant.id }, [set.combatant.id]: set.combatant },
    ...(set.zones.length && st.map ? { map: { ...st.map, zones: [...(st.map.zones ?? []), ...set.zones] } } : {}),
  };
};

/** Görev V2-KILIT (yalnız ölçüm): çok altıgen açık/kapalı zorlaması (`createMapBattle` `multiHex`; yoksa haritanın varsayılanı). */
let simMultiHex: boolean | undefined;
export function setMultiHex(v: boolean | undefined): void { simMultiHex = v; }

export function setupBattle(s: Scenario, rng: Rng, level: number = DEFAULT_LEVEL): BattleState {
  const alarm = (st: BattleState): BattleState => (!st.groups?.length || alarmMode === 'normal' ? st
    : alarmMode === 'yok' ? { ...st, alarmEnabled: false } : { ...st, groups: st.groups.map((g) => ({ ...g, state: 'alarmed' as const })) });
  const yz = yzOf();
  const flag = (st: BattleState): BattleState => withPartyResist(alarm({ ...(surfaceReactions ? st : { ...st, yuzeyEtkilesimi: false }), ...(yz ? { yz } : {}) }));
  if (!s.map) return withEnemyRider(withPartySupport(flag(startBattle('sim', 'd-z-zemin', participants(s, level), rng).state)));
  const session = createMapBattle(participants(s, level), { ...s.map, mirrored: false, ...(simHouseRules ? { houseRules: simHouseRules } : {}), ...(simMultiHex !== undefined ? { multiHex: simMultiHex } : {}) }, rng);
  const gm = { playerId: 'gm', isGm: true };
  const state = session.state;
  const r = execute(flag(state), { type: 'start_battle' }, gm, rng);
  if (!r.ok) throw new Error(`${s.id}: ${r.error}`);
  setupEvents = r.events;
  return withEnemyRider(withPartySupport(r.state));
}
let setupEvents: BattleEvent[] = [];
/** Görev MORA-CUBBE-VE-DENGE (yalnız ölçüm): son `setupBattle`'ın `start_battle` olayları (açılış hamlesi sayımı). */
export const lastSetupEvents = (): BattleEvent[] => setupEvents;

export interface BattleResult {
  winner: 'party' | 'enemies' | 'timeout';
  rounds: number;
  /** Ölen oyuncu karakteri sayısı (ölüm save'leri ya da anında ölüm). */
  pcDead: number;
  /** Savaş sonunda 0 HP'deki (ölmekte/stabil) ama ölmemiş karakterler. */
  pcDown: number;
  /** Hayatta kalan masum (masumları koru açıksa; bilgi amaçlı, sonucu etkilemez). */
  civiliansSaved: number;
  /** Uyuyan ejderha savaşında ejderha uyandı mı (ejderhasız savaşta null). */
  dragonWoke: boolean | null;
}

/** Bir savaşı sonuna kadar oynar (en çok `maxRounds` tur; aşarsa berabere sayılır). */
export function simulate(s: Scenario, seed: number, maxRounds = 20, level: number = DEFAULT_LEVEL): BattleResult {
  const rng = seeded(seed);
  const state = playBattle(setupBattle(s, rng, level), rng, maxRounds);
  const pcs = Object.values(state.combatants).filter((c) => c.side === 'party' && !c.civilian);
  return {
    winner: state.status === 'finished' ? (state.winner ?? 'timeout') : 'timeout',
    rounds: state.round,
    pcDead: pcs.filter((c) => c.life === 'dead').length,
    pcDown: pcs.filter((c) => c.life !== 'dead' && c.hp <= 0).length,
    civiliansSaved: Object.values(state.combatants).filter((c) => c.civilian && c.hp > 0).length,
    dragonWoke: state.map?.dragon ? state.combatants[state.map.dragon.id]?.asleep !== true : null,
  };
}

/** MAHSER-YOL-A pilot: ölçüm gözlemcisi (`sim:boss -- --katki`): her komutun olayları ve komuttan önceki durum. Sonucu değiştirmez. */
type Gozlemci = (once: BattleState, olaylar: readonly BattleEvent[], sonra: BattleState) => void;
let gozlemci: Gozlemci | null = null;
export const setGozlemci = (g: Gozlemci | null): void => { gozlemci = g; };

/** Başlamış savaşı yapay zekâyla sonuna (ya da tur sınırına) dek oynatır (Görev Y4 zinciri de kullanır). */
export function playBattle(start: BattleState, rng: Rng, maxRounds = 20): BattleState {
  let state = start;
  const apply = (cmd: Command): boolean => {
    const actorId = 'actorId' in cmd ? cmd.actorId : '';
    const r = execute(state, cmd, contextFor(state, actorId), rng);
    if (!r.ok) return false;
    gozlemci?.(state, r.events, r.state);
    state = r.state;
    return true;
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
  return state;
}

export interface Summary {
  scenario: Scenario;
  runs: number;
  partyWins: number;
  timeouts: number;
  avgRounds: number;
  avgDead: number;
  avgDown: number;
  /** En az bir karakterin öldüğü savaşların oranı. */
  anyDeath: number;
  /** Ortalama kurtarılan masum; masumsuz senaryoda null. */
  avgSaved: number | null;
  /** Uyuyan ejderha: uyanma oranı ve uyandığı savaşlarda parti kazanma oranı (yoksa null). */
  dragonWokeRate: number | null;
  winWhenWoke: number | null;
}

/**
 * Kuyruk 41b: simülasyon tur sınırı (`data/yapay-zeka.json`): Üst seviye (6–10) partilerde 30, kapalıyken (1–5) 20.
 */
export function roundLimit(level: number): number {
  const t = aiData.turSiniri;
  return level >= t.ustSeviyeAlt ? t.ustSeviye : t.varsayilan;
}

export function measure(s: Scenario, runs: number, firstSeed = 1, level: number = DEFAULT_LEVEL): Summary {
  let wins = 0, timeouts = 0, rounds = 0, dead = 0, down = 0, anyDeath = 0, saved = 0, woke = 0, wokeWins = 0, dragon = false;
  for (let i = 0; i < runs; i++) {
    const r = simulate(s, firstSeed + i, roundLimit(level), level);
    if (r.winner === 'party') wins++;
    if (r.winner === 'timeout') timeouts++;
    rounds += r.rounds;
    dead += r.pcDead;
    down += r.pcDown;
    if (r.pcDead > 0) anyDeath++;
    saved += r.civiliansSaved;
    if (r.dragonWoke !== null) dragon = true;
    if (r.dragonWoke) { woke++; if (r.winner === 'party') wokeWins++; }
  }
  const hasCivilians = s.map?.options?.includes('objective') ?? false;
  return { scenario: s, runs, partyWins: wins, timeouts, avgRounds: rounds / runs, avgDead: dead / runs, avgDown: down / runs, anyDeath: anyDeath / runs,
    avgSaved: hasCivilians ? saved / runs : null,
    dragonWokeRate: dragon ? woke / runs : null, winWhenWoke: dragon && woke > 0 ? wokeWins / woke : null };
}
