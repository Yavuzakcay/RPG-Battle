/**
 * Kuyruk 31: Serüven düğümü ↔ savaş. Yolculuğun parçaları yeniden kullanılır: düğümün durağı (`nodeStop`) tek duraklı
 * bir yolculuk durumuna konur, katılımcılar ve XP `stopParticipants`, savaş `createMapBattle`, sonuç
 * `battleResultCommand` (karakter durumları `applyBattleResult`). Gece seçiliyse haritanın gece varyantı (ya da düğümün
 * gece senaryosu); "keşfe devam" açıksa savaş `explore` ile kurulur (çıkış = parti başlangıç altıgenleri).
 */
import type { BattleState } from '../battle';
import { goalsFromData } from '../battle/goals';
import { homeSide } from '../battle/allegiance';
import { disHedef, disHexler, getMap, izgaraOf, type Izgara } from '../map/maps';
import type { Rng } from '../rules/dice';
import type { JourneyState } from '../journey/types';
import { linkById, nodeKapiAt, nodeKey, nodeStop, pageById, toggleOn, type HapisBulgu, type SeruvenCommand, type SeruvenNode, type SeruvenState } from '../journey/seruven';
import { HAPIS, confiscated, sucById } from '../journey/hapishane';
import { combatantFromMonster, sheetFoe, type Combatant } from '../battle';
import { getMonster } from '../data';
import { prisonerOutfit } from '../battle/avatar';
import { DEFAULT_LEVEL, SCENARIOS, enemiesAt } from '../sim/balance';
import { seruvenEnemyPlan } from '../journey/seruvenEnemies';
import { crXp } from '../journey/encounter';
import bossData from '../../data/sim-boss.json';
import { GM_CONTEXT, dispatch } from '../ui/session';
import { battleResultCommand, stopParticipants } from './journeyBattle';
import { kapiAt, varis, yerlesimById, yerlesimHarita } from '../yerlesim/yerlesim';
import { createMapBattle } from './setup';
import { combatantCr } from './sheetFoe';
import type { Session } from '../ui/session';

/**
 * Boss savaşlarının senaryoları (`data/sim-boss.json`): üreteç almaz. RENKLI-KADIM-DENGE: `renkli` satırlar (SRD renkli/metalik
 * ejderha boss ölçümü) yalnız sim içindir, sıradan senaryoları (orman, col…) paylaşır: Serüven üretecini kapatmaz.
 */
const BOSS_SCENARIOS = new Set((bossData as { bosslar: Array<{ senaryo: string; renkli?: boolean; mahser?: boolean }> }).bosslar.filter((b) => !b.renkli && !b.mahser).map((b) => b.senaryo));

/**
 * 2026-11-19: 6+ seviyede düğümün düşmanları (`journey/seruvenEnemies`): tam liste → en yakın alt 6+ liste → (yalnız sıradan
 * düğümde) bölge üreteci → 5. seviye. 1–5. seviyede `undefined` (eski yol `enemiesAt`). Tohum Serüven kimliği + anahtar +
 * seviye: kurulum ve sonuç XP'si aynı listeyi görür.
 */
export function seruvenEnemies(s: SeruvenState, scenarioId: string, ozel: boolean, key: string): Record<string, number> | undefined {
  if (s.level <= DEFAULT_LEVEL) return undefined;
  const sc = SCENARIOS.find((x) => x.id === scenarioId);
  if (!sc) return undefined;
  const partySize = s.party.filter((m) => !m.status.dead && m.status.hp > 0).length;
  return seruvenEnemyPlan(sc, s.level, { ozel: ozel || BOSS_SCENARIOS.has(scenarioId), partySize, seed: `${s.id}:${s.seed}:${key}:${s.level}` }).enemies;
}

/**
 * 6+ seviyede kazanılan savaşın XP'si savaştaki düşmanlardan (canavar kimliği olan, çağrılmamış düşmanlar; SRD XP): kayıtlı
 * eski bir savaş eski listesiyle sürer, XP de o listeden gelir (düğümün yeni planından değil).
 */
export function battleEnemyXp(final: BattleState): number {
  const monsters = Object.values(final.combatants).filter((c) => homeSide(c) === 'enemies' && c.monsterId && !c.summon && !c.civilian)
    .reduce((n, c) => { try { return n + crXp(getMonster(c.monsterId as string).cr); } catch { return n; } }, 0);
  // Görev DUSMAN-KAGIT-1: karakter kâğıdından düşmanlar (CR tahmini, `combatantCr`).
  return monsters + Object.values(final.combatants).filter((c) => sheetFoe(c.allegiance ? { ...c, side: c.allegiance.side, allegiance: undefined } : c)).reduce((n, c) => n + crXp(combatantCr(c).cr), 0);
}

/** Kuyruk K48: Moral tam modu (Serüven anahtarları `moralSistemi` + `moralTam`) savaşta ev kuralı `moralSistemi`. */
export const moralHouse = (s: SeruvenState): { houseRules?: Record<string, boolean> } =>
  (toggleOn(s, 'moralSistemi') && toggleOn(s, 'moralTam') ? { houseRules: { moralSistemi: true } } : {});
/**
 * Görev SAKATLIK-S2 (G1): Serüven savaşlarının ev kuralları: Moral tam modu (`moralHouse`) + sakatlık (Serüven anahtarı `sakatlik`,
 * varsayılan açık; hızlı savaş ve Game Master kurulumunda ev kuralı varsayılanı kapalı).
 */
export const seruvenHouse = (s: SeruvenState): { houseRules: Record<string, boolean> } =>
  ({ houseRules: { ...(moralHouse(s).houseRules ?? {}), sakatlik: toggleOn(s, 'sakatlik') } });

export function seruvenNode(s: SeruvenState, nodeId: string): SeruvenNode | undefined {
  return pageById(s.page)?.nodes.find((n) => n.id === nodeId);
}
export const isNight = (s: SeruvenState, nodeId: string) => s.night.includes(nodeKey(s.page, nodeId));

/** Düğümün tek duraklı yolculuk durumu (yolculuk savaş parçalarına verilir). */
export function nodeJourney(s: SeruvenState, nodeId: string): JourneyState | null {
  const node = seruvenNode(s, nodeId);
  const stop0 = node ? nodeStop(node, s.level, isNight(s, nodeId)) : null;
  if (!stop0 || !node) return null;
  // 2026-11-19: 6+ seviyede listesi verilmemiş savaş durağına düşman planı (sefer ve boss düğümü özel: üreteç yok).
  const planned = stop0.kind === 'battle' && !stop0.enemies && stop0.scenario
    ? seruvenEnemies(s, stop0.scenario, !!node.sefer || !!node.boss, nodeKey(s.page, nodeId)) : undefined;
  const stop = planned ? { ...stop0, enemies: planned } : stop0;
  return {
    id: `seruven:${s.id}`, route: { id: 'seruven', name: { tr: 'Serüven', en: 'Adventure' }, level: s.level, stops: [stop] },
    seed: s.seed, difficulty: 'normal', progression: 'milestone', stop: 0, stopDone: false, hour: 0, lastLongRest: 0, shortRests: 0,
    gold: s.gold, potions: s.potions, xp: s.xp, level: s.level, party: s.party, result: null, flags: s.flags,
  };
}

/** Kapı ve varış altıgenleri oynanan ızgarada (veri v1 altıgeniyle yazılı; v2 haritada derlenmiş karşılığı). */
function kapilariCevir<T extends { kapilar?: Array<{ hexes: Array<[number, number]>; to: string | null }>; girisler?: Record<string, Array<[number, number]>> }>(h: T, mapId: string, izgara?: Izgara): T {
  return { ...h, ...(h.kapilar ? { kapilar: h.kapilar.map((k) => ({ ...k, hexes: disHexler(mapId, k.hexes, izgara) })) } : {}),
    ...(h.girisler ? { girisler: Object.fromEntries(Object.entries(h.girisler).map(([k, l]) => [k, disHexler(mapId, l, izgara)])) } : {}) };
}

/** Haritanın gece varyantı var mı (düğümde gündüz/gece anahtarı). */
export function nightVariant(s: SeruvenState, nodeId: string): string | null {
  const node = seruvenNode(s, nodeId);
  const j = node ? nodeJourney({ ...s, night: [] }, nodeId) : null;
  const p = j ? stopParticipants(j) : null;
  if (!node || !p?.scenario.map) return null;
  if (node.gece) return 'gece';
  const m = getMap(p.scenario.map.mapId);
  return m.variants.some((v) => v.id === 'gece') ? 'gece' : null;
}

/** Düğümün savaş oturumu (kurulumda; Game Master yerine oyuncu yerleştirir ve başlatır). */
export function seruvenBattleSession(s: SeruvenState, nodeId: string, rng: Rng): Session | null {
  if (s.hapis && s.page === HAPIS.sayfa) return hapisSession(s, nodeId, rng);
  const j = nodeJourney(s, nodeId);
  const p = j ? stopParticipants(j) : null;
  if (!j || !p?.scenario.map) return null;
  const stop = j.route.stops[0];
  const night = isNight(s, nodeId) && !seruvenNode(s, nodeId)?.gece && nightVariant(s, nodeId) === 'gece';
  const goals = stop?.goals ? goalsFromData(disHedef(p.scenario.map.mapId, stop.goals)) : undefined;
  const partyStart = (stop?.partyStart && disHexler(p.scenario.map.mapId, stop.partyStart))?.map(([c, r]) => ({ col: c - 1, row: r - 1 }));
  const map = getMap(p.scenario.map.mapId, { variantId: night ? 'gece' : p.scenario.map.variantId });
  const exits = partyStart ?? map.startZones.players;
  return createMapBattle(p.participants, {
    ...p.scenario.map, ...(night ? { variantId: 'gece' } : {}), mirrored: false, ...(goals ? { goals } : {}), ...seruvenHouse(s),
    ...(partyStart ? { partyStart } : {}),
    ...(toggleOn(s, 'kesfeDevam') ? { explore: { exits } } : {}),
    ...(s.flags.length ? { flags: s.flags } : {}),
  }, rng);
}

/**
 * Kuyruk 35: "Savaşları atla (önizleme)": savaş oynanmadan kazanılmış sayılır. XP ve ödül normal yoldan (düğümün
 * düşmanlarının XP'si, durak ödülü); parti durumu değişmez; olayda `skipped`.
 */
export function seruvenSkipCommand(s: SeruvenState, nodeId: string) {
  const j = nodeJourney(s, nodeId);
  const p = j ? stopParticipants(j) : null;
  if (!p) return null;
  const statuses = Object.fromEntries(s.party.map((m) => [m.id, m.status]));
  // Kuyruk 36: adada atlanan düğümün nesneleri de alınmış sayılır (emanet sandığı, tasma anahtarı).
  const objs = s.hapis ? getMap(p.scenario.map?.mapId ?? '').objects ?? [] : [];
  const hapisBulgu: HapisBulgu | undefined = s.hapis ? { iade: objs.some((o) => o.id === 'emanet'), tasmaAnahtari: objs.some((o) => o.id === 'tasmaAnahtari') } : undefined;
  return { type: 'battle_result' as const, node: nodeId, outcome: 'won' as const, statuses, xp: p.xp, skipped: true, ...(hapisBulgu ? { hapisBulgu } : {}) };
}

/** Biten savaştan Serüven komutu. */
export function seruvenResultCommand(s: SeruvenState, nodeId: string, final: BattleState) {
  const j = nodeJourney(s, nodeId);
  if (!j) return null;
  const r = battleResultCommand(j, final);
  if (r.type !== 'battle_result') return null;
  const xp = s.level > DEFAULT_LEVEL && r.outcome === 'won' ? battleEnemyXp(final) : r.xp;
  return { type: 'battle_result' as const, node: nodeId, outcome: r.outcome, statuses: r.statuses, xp, ...(r.flags ? { flags: r.flags } : {}) };
}

/**
 * Kuyruk 32: bağlantı koridoru (yeraltı nehri). Savaşsız "keşfe devam" yürüyüşü: parti bulunduğu ucun altıgenlerinden
 * başlar, karşı ucun altıgenleri çıkıştır. "Koridor pususu" açıksa senaryonun seviyedeki 1–2 SRD yaratığıyla savaş olur;
 * kapalıyken düşman yok (savaş başlar başlamaz biter, keşif kipi açılır).
 */
export function linkSession(s: SeruvenState, linkId: string, rng: Rng): Session | null {
  const link = linkById(linkId);
  if (!link) return null;
  const fromA = s.page === link.a.page && s.at === link.a.node;
  const j = nodeJourney({ ...s, night: [] }, s.at);
  const linkEnemies = seruvenEnemies(s, link.scenario, true, `link:${link.id}`);
  const shim = j ? { ...j, route: { ...j.route, stops: [{ id: link.id, kind: 'battle' as const, name: { tr: link.id, en: link.id }, travelHours: 0, scenario: link.scenario, ...(linkEnemies ? { enemies: linkEnemies } : {}) }] } } : null;
  const p = shim ? stopParticipants(shim) : null;
  if (!p?.scenario.map) return null;
  const uc = (l: Array<[number, number]>) => disHexler(p.scenario.map!.mapId, l).map(([c, r]) => ({ col: c - 1, row: r - 1 }));
  const start = uc(fromA ? link.uclar.a : link.uclar.b), exits = uc(fromA ? link.uclar.b : link.uclar.a);
  const party = p.participants.filter((c) => c.side === 'party');
  const ambush = toggleOn(s, 'koridorPususu');
  return createMapBattle(ambush ? p.participants : party, { ...p.scenario.map, mirrored: false, partyStart: start, explore: { exits }, ...seruvenHouse(s) }, rng);
}

/** Biten koridordan Serüven komutu: bir parti üyesi çıkış altıgenine vardıysa geçiş, yoksa null (Serüven'de kalınır). */
export function linkCrossCommand(s: SeruvenState, linkId: string, final: BattleState) {
  const exits = new Set((final.explore?.exits ?? []).map((h) => `${h.col},${h.row}`));
  const out = Object.values(final.combatants).some((c) => homeSide(c) === 'party' && c.hp > 0 && c.pos && exits.has(`${c.pos.col},${c.pos.row}`));
  if (!out) return null;
  const j = nodeJourney({ ...s, night: [] }, s.at);
  const r = j ? battleResultCommand(j, final) : null;
  return { type: 'link_cross' as const, link: linkId, ...(r?.type === 'battle_result' ? { statuses: r.statuses, ...(r.flags ? { flags: r.flags } : {}) } : {}) };
}


/**
 * Kuyruk 34b: yerleşim haritasında keşif (düşmansız) oturumu. Parti gelinen kapının varış altıgenlerinde (yoksa haritanın
 * parti başlangıcında) başlar; çıkışlar kapı altıgenleri (kapı geçişi kapalıysa yalnızca hub'a dönüş: başlangıç
 * altıgenleri). HP, kaynak ve durumlar parti durumundan.
 */
export function yerlesimSession(s: SeruvenState, rng: Rng): Session | null {
  const cur = s.yerlesim;
  const y = cur ? yerlesimById(cur.id) : undefined;
  const h0 = y && cur?.map ? yerlesimHarita(y, cur.map) : undefined;
  if (!cur || !h0) return null;
  const h = kapilariCevir(h0, h0.mapId);
  const j = { ...partyJourney(s), route: { id: 'seruven', name: { tr: 'Serüven', en: 'Adventure' }, level: s.level, stops: [{ id: h.id, kind: 'battle' as const, name: { tr: h.id, en: h.id }, travelHours: 0, scenario: 'dungeon' }] } };
  const p = stopParticipants(j);
  if (!p) return null;
  const party = p.participants.filter((c) => c.side === 'party' && !c.civilian);
  const map = getMap(h.mapId, { variantId: h.variantId });
  const start = varis(h, cur.from) ?? map.startZones.players;
  const doors = toggleOn(s, 'yerlesimKapi') ? h.kapilar.flatMap((k) => k.hexes.map(([c, r]) => ({ col: c - 1, row: r - 1 }))) : [];
  const exits = doors.length ? doors : start;
  // Kuyruk 35: varış altıgenleri partiden azsa kalanlar haritanın parti bölgesine; kapı altıgenine kimse konmaz
  // (yoksa çıkışta hemen geri dönülürdü).
  const onDoor = (o: { col: number; row: number }) => doors.some((d) => d.col === o.col && d.row === o.row);
  const partyStart = [...start, ...map.startZones.players.filter((o) => !onDoor(o) && !start.some((x) => x.col === o.col && x.row === o.row))];
  return createMapBattle(party, { mapId: h.mapId, variantId: h.variantId, mirrored: false, partyStart, explore: { exits }, ...seruvenHouse(s) }, rng);
}

/** Yerleşim haritasından dönüş: kapıya varıldıysa hedef haritaya (null = hub), varılmadıysa hub'a; durumlar korunur. */
export function yerlesimCrossCommand(s: SeruvenState, final: BattleState) {
  const cur = s.yerlesim;
  const y = cur ? yerlesimById(cur.id) : undefined;
  const h0 = y && cur?.map ? yerlesimHarita(y, cur.map) : undefined;
  if (!cur || !h0) return null;
  const h = kapilariCevir(h0, h0.mapId, izgaraOf(final.map));
  // Keşif oturumu düşmansız olduğundan savaş bitmiş sayılmayabilir: parti durumu her durumda okunur.
  const r = battleResultCommand(partyJourney(s), { ...final, status: 'finished' });
  const statuses = r.type === 'battle_result' ? r.statuses : undefined;
  const at = toggleOn(s, 'yerlesimKapi') ? Object.values(final.combatants).find((c) => homeSide(c) === 'party' && c.hp > 0 && c.pos && kapiAt(h, c.pos)) : undefined;
  const door = at?.pos ? kapiAt(h, at.pos) : undefined;
  return door?.to
    ? { type: 'yerlesim_map' as const, map: door.to, via: 'kapi' as const, ...(statuses ? { statuses } : {}) }
    : { type: 'yerlesim_map' as const, map: null, ...(statuses ? { statuses } : {}) };
}

/** Parti durumu için tek duraklı yolculuk kabuğu (sonuç komutu, katılımcılar). */
function partyJourney(s: SeruvenState): JourneyState {
  return {
    id: `seruven:${s.id}`, route: { id: 'seruven', name: { tr: 'Serüven', en: 'Adventure' }, level: s.level, stops: [{ id: 'yerlesim', kind: 'battle', name: { tr: 'Yerleşim', en: 'Settlement' }, travelHours: 0, scenario: 'dungeon' }] },
    seed: s.seed, difficulty: 'normal', progression: 'milestone', stop: 0, stopDone: false, hour: 0, lastLongRest: 0, shortRests: 0,
    gold: s.gold, potions: s.potions, xp: s.xp, level: s.level, party: s.party, result: null, flags: s.flags,
  };
}

// ——— Kuyruk 36: Hapishane Adası ve Büyük suç savaşları ———

/** Senaryodan tek duraklı yolculuk (Büyük suç savaşları; düğümsüz). */
function scenarioJourney(s: SeruvenState, scenario: string, enemies?: Record<string, number>): JourneyState {
  return {
    id: `seruven:${s.id}`, route: { id: 'seruven', name: { tr: 'Serüven', en: 'Adventure' }, level: s.level,
      stops: [{ id: scenario, kind: 'battle', name: { tr: scenario, en: scenario }, travelHours: 0, scenario, ...(enemies ? { enemies } : {}) }] },
    seed: s.seed, difficulty: 'normal', progression: 'milestone', stop: 0, stopDone: false, hour: 0, lastLongRest: 0, shortRests: 0,
    gold: s.gold, potions: s.potions, xp: s.xp, level: s.level, party: s.party, result: null, flags: s.flags,
  };
}

/** Büyük suç zincirinin sıradaki savaşı (ön savaş ya da muhafız baskını). */
export function sucSession(s: SeruvenState, rng: Rng): Session | null {
  const suc = s.suc ? sucById(s.suc.id) : undefined;
  if (!s.suc || !suc) return null;
  const sid = s.suc.asama === 'on' ? suc.scenario : HAPIS.baskin;
  const j = scenarioJourney(s, sid, seruvenEnemies(s, sid, true, `suc:${s.suc.id}:${s.suc.asama}`));
  const p = stopParticipants(j);
  return p?.scenario.map ? createMapBattle(p.participants, { ...p.scenario.map, mirrored: false, ...seruvenHouse(s) }, rng) : null;
}
/** Büyük suç savaşından komut. */
export function sucResultCommand(s: SeruvenState, final: BattleState): SeruvenCommand | null {
  const suc = s.suc ? sucById(s.suc.id) : undefined;
  if (!s.suc || !suc) return null;
  const sid = s.suc.asama === 'on' ? suc.scenario : HAPIS.baskin;
  const j = scenarioJourney(s, sid, seruvenEnemies(s, sid, true, `suc:${s.suc.id}:${s.suc.asama}`));
  const r = battleResultCommand(j, final);
  return r.type === 'battle_result' ? { type: 'suc_sonuc', outcome: r.outcome, statuses: r.statuses, xp: r.xp } : null;
}

/** Adadaki düğümün düşmanları: senaryonun seviyedeki listesi, kolayda eksik, alarm başına takviye; geçilmiş düğümde yok. */
export function hapisEnemies(s: SeruvenState, node: SeruvenNode): Record<string, number> {
  if (s.done.includes(nodeKey(HAPIS.sayfa, node.id))) return {};
  const sc = SCENARIOS.find((x) => x.id === node.scenario);
  if (!sc) return {};
  const list = { ...(seruvenEnemies(s, sc.id, true, nodeKey(HAPIS.sayfa, node.id)) ?? enemiesAt(sc, s.level)) };
  if (toggleOn(s, 'hapishaneKolay')) {
    let left = HAPIS.kolay.eksik;
    for (const id of Object.keys(list).sort((a, b) => (a === 'guard' ? -1 : b === 'guard' ? 1 : 0))) {
      while (left > 0 && (list[id] ?? 0) > 0 && Object.values(list).reduce((a, b) => a + b, 0) > 1) { list[id] = (list[id] ?? 0) - 1; left--; }
    }
  }
  const extra = Math.min(HAPIS.takviye.enCok, (s.hapis?.alarm ?? 0) * HAPIS.takviye.alarmBasina);
  if (extra > 0) list[HAPIS.takviye.monster] = (list[HAPIS.takviye.monster] ?? 0) + extra;
  return Object.fromEntries(Object.entries(list).filter(([, n]) => n > 0));
}

/**
 * Kuyruk 41b: mahkûm görünümü (turuncu ton): Hapishane kurallarıyla ekipman emanetteyken ve tasma takılıyken. Tasma
 * çıkınca, emanet iade edilince ya da ada bitince (durumda `hapis` yok) normal görünüm.
 */
export const prisonerLook = (s: Pick<SeruvenState, 'hapis' | 'tasma'>): boolean => !!s.hapis?.kurallar && !s.hapis.iade && !!s.tasma;

/**
 * Mahkûm kıyafeti: sınıfın yerine Keşiş jetonu (aynı tür, cinsiyet ve soy rengi) + turuncu hale; kural `avatar.ts` `prisonerOutfit`
 * (Dragonborn: Keşiş Gariban jetonu, eski sınıf-genel jeton yok).
 */
function prisonerAvatar(c: Combatant, sheet: SeruvenState['party'][number]['sheet']): Combatant {
  return { ...c, avatar: prisonerOutfit(c.avatar, sheet, HAPIS.kostum.sinif) };
}
/** Büyü bastırıcı tasma: savaşçının büyüleri yok (sınıf özellikleri, kaynaklar ve silahsız saldırılar kalır). */
function collared(c: Combatant): Combatant {
  const { freeSpells: _f, spellStats: _s, ...rest } = c;
  return { ...rest, spellNames: [] };
}
function npc(id: string, monster: string, name: string, ownerId: string | null, hp?: number): Combatant {
  const c = combatantFromMonster(getMonster(monster), { id, name });
  return { ...c, side: 'party', ownerId, ...(hp ? { hp, maxHp: hp } : {}) };
}

/**
 * Adadaki düğümün savaşı: Hapishane kuralları açıksa ekipman emanette (iade edilene dek), tasma büyüleri keser,
 * mahkûm kıyafeti; mahkûm (hücre bloğu geçilene dek hedef hücrede, sonra partiyle) ve hücre arkadaşı (veride
 * düğümlerde) partinin yanında; çıkışlar kapı altıgenleri, varış gelinen düğümün girişi.
 */
export function hapisSession(s: SeruvenState, nodeId: string, rng: Rng): Session | null {
  const node = seruvenNode(s, nodeId);
  const h = s.hapis;
  if (!node || !h) return null;
  const kural = h.kurallar;
  const armed = !kural || !!h.iade;
  const party = s.party.map((m) => ({ ...m, sheet: armed ? m.sheet : confiscated(m.sheet) }));
  const j = { ...scenarioJourney({ ...s, party }, node.scenario ?? '', hapisEnemies(s, node)) };
  const p = stopParticipants(j);
  if (!p?.scenario.map) return null;
  const sheets = new Map(s.party.map((m) => [m.id, m.sheet]));
  const owner = p.participants.find((c) => c.side === 'party')?.ownerId ?? null;
  const list = p.participants.map((c) => {
    if (c.side !== 'party' || !kural) return c;
    const sh = c.ownerId ? sheets.get(c.ownerId) : undefined;
    let x = s.tasma ? collared(c) : c;
    if (prisonerLook(s) && sh) x = prisonerAvatar(x, sh);
    return x;
  });
  const freed = s.done.includes(nodeKey(HAPIS.sayfa, HAPIS.baslangic));
  const M = HAPIS.mahkum, A = HAPIS.hucreArkadasi;
  list.push(npc(M.id, M.monster, M.tr, owner, M.hp));
  if (A.dugumler.includes(node.id)) list.push(npc(A.id, A.monster, A.tr, owner));
  const map = getMap(p.scenario.map.mapId, { variantId: p.scenario.map.variantId });
  const dn = kapilariCevir(node, p.scenario.map.mapId);
  const doors = (dn.kapilar ?? []).flatMap((k) => k.hexes.map(([c, r]) => ({ col: c - 1, row: r - 1 })));
  const arrive = (h.from ? dn.girisler?.[h.from] : undefined)?.map(([c, r]) => ({ col: c - 1, row: r - 1 }));
  const start = arrive ?? map.startZones.players;
  const onDoor = (o: { col: number; row: number }) => doors.some((d) => d.col === o.col && d.row === o.row);
  const partyStart = [...start, ...map.startZones.players.filter((o) => !onDoor(o) && !start.some((x) => x.col === o.col && x.row === o.row))];
  let ss = createMapBattle(list, { ...p.scenario.map, mirrored: false, partyStart, ...(toggleOn(s, 'kesfeDevam') && doors.length ? { explore: { exits: doors } } : {}), ...seruvenHouse(s) }, rng);
  // Hücre bloğu geçilmeden mahkûm hedef hücrede; hücre arkadaşı kendi hücresinde.
  const place = (id: string, at: [number, number]) => { const v2 = disHexler(p.scenario.map!.mapId, [at])[0]!; const next = dispatch(ss, { type: 'place', actorId: id, at: { col: v2[0] - 1, row: v2[1] - 1 } }, rng, GM_CONTEXT); if (!next.error) ss = next; };
  if (!freed && node.id === HAPIS.baslangic) place(M.id, M.hucre);
  if (node.id === HAPIS.baslangic && !freed) place(A.id, A.yer);
  return ss;
}

/** Adadaki bulgular: nöbetçiler alarm verdi mi, emanet sandığı ya da tasma anahtarı parti üyesinde mi. */
export function hapisBulgu(final: BattleState): HapisBulgu {
  const carried = (id: string) => {
    const o = final.map?.objects?.find((x) => x.id === id);
    const c = o?.carriedBy ? final.combatants[o.carriedBy] : undefined;
    return !!c && homeSide(c) === 'party';
  };
  return { alarm: (final.groups ?? []).some((g) => g.state === 'alarmed'), iade: carried('emanet'), tasmaAnahtari: carried('tasmaAnahtari') };
}

/**
 * Adadaki savaştan komutlar: ilk kez oynanan düğümde `battle_result` (bulgularla); kazanılmış ya da geçilmiş düğümde
 * bir parti üyesi kapı altıgenindeyse `hapis_kapi` (komşu düğüm ya da kaçış), değilse durumlar için `hapis_kapi` (kal).
 */
export function hapisResultCommands(s: SeruvenState, nodeId: string, final: BattleState): SeruvenCommand[] {
  const node0 = seruvenNode(s, nodeId);
  if (!node0 || !s.hapis) return [];
  const node = final.map ? kapilariCevir(node0, final.map.id, izgaraOf(final.map)) : node0;
  const cleared = s.done.includes(nodeKey(HAPIS.sayfa, nodeId));
  // Bitmemiş savaştan çıkış sonuç sayılmaz (geçilmiş düğümde keşif oturumu her zaman sayılır).
  if (!cleared && final.status !== 'finished') return [];
  const j = scenarioJourney(s, node.scenario ?? '', hapisEnemies(s, node));
  const finished = cleared ? { ...final, status: 'finished' as const, winner: 'party' as const } : final;
  const r = battleResultCommand(j, finished);
  if (r.type !== 'battle_result') return [];
  const bulgu = hapisBulgu(final);
  const out: SeruvenCommand[] = [];
  if (!cleared) out.push({ type: 'battle_result', node: nodeId, outcome: r.outcome, statuses: r.statuses, xp: r.xp, hapisBulgu: bulgu, ...(r.flags ? { flags: r.flags } : {}) });
  if (r.outcome !== 'won') return out;
  // Birden çok kapıda parti varsa mahkûmun durduğu kapı (kurtarılan onunla gider), yoksa ilk bulunan.
  const onDoor = Object.values(final.combatants).filter((c) => homeSide(c) === 'party' && c.hp > 0 && c.pos && nodeKapiAt(node, c.pos));
  const at = onDoor.find((c) => c.id === HAPIS.mahkum.id) ?? onDoor[0];
  const door = at?.pos ? nodeKapiAt(node, at.pos) : undefined;
  if (door) out.push({ type: 'hapis_kapi', to: door.to, ...(cleared ? { statuses: r.statuses, hapisBulgu: bulgu } : {}) });
  else if (cleared) out.push({ type: 'hapis_kapi', to: nodeId, statuses: r.statuses, hapisBulgu: bulgu });
  return out;
}
