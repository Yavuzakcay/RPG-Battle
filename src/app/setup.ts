/**
 * Bütünleşik uygulamanın saf yardımcıları (Adım 13): GM'in savaş kurması (parti, düşmanlar,
 * harita), özel canavar, savaş sonu özeti. Ekranı bilmez.
 */
import { tuzakHexleri } from '../battle/ornekTuzak';
import { allyOnlyMonster } from '../battle/katalog109Data';
import { characterHouseRules } from './features';
import type { CarryRule } from '../rules/carry';
import { CUSTOM_ATTACK_MAX, CUSTOM_HP_MAX, CUSTOM_IMAGE_MAX, CUSTOM_NAME_MAX, MAX_PARTY } from './limits';
import { CR_STEPS, estimateCr, type CrEstimate } from '../rules/crEstimate';
import { withStatus } from './partyStatus';
import { sheetFoeCombatant } from './sheetFoe';
import { yoldasSavascisi } from './yoldas';
import type { Yoldas } from '../rules/yoldas';
import type { CharacterStatus } from '../rules/characterRest';
import { applyEvents, combatantFromMonster, combatantFromSheet, defaultRuleVersion, startBattle, type BattleEvent, type BattleState, type Combatant } from '../battle';
import type { Monster } from '../data';
import { getMap, resolveMapChoice, type BattleMap } from '../map/maps';
import { gargantuanRoomAt, yeniIzgara as yeniIzgaraOf } from '../battle/gargantuanRoom';
import { dataHexes, hexesWithin } from '../rules/hexScale';
import { GARGANTUAN_MIN_5FT, gargantuanFits } from '../rules/footprint';
import type { Rng } from '../rules/dice';
import { parseDice, seededRng } from '../rules/dice';
import { costsFrom, distance, hexKey, type Offset } from '../rules/hex';
import { enterCost, haritaZemini, terrainOf } from '../map/terrain';
import { isRiskyHex, ruleHex, ruleOf, trapHexes } from '../battle/maprules';
import { bodyAt, isMultiHex } from '../battle/body';
import { bekliyorNotu, girisBoylari, yoldasGirisi, yoldassizBaslangic } from '../battle/yoldasYeri';
import { swimSpeedAt } from '../battle/srdD1';
import { deepWaterHex } from '../battle/underwaterCore';
import { isMultiSize } from '../rules/footprint';
import type { DiceRoll, DragonWakeMode, Goals, GroupState } from '../battle/types';
import { isRecording, type DiceMode } from '../rules/manualDice';
import type { CharacterSheet } from '../rules/stats';
import { teslimOldu } from '../battle/teslimSurum';
import { describeEvents } from '../ui/log';
import { GM_CONTEXT, createSession, diceRoll, dispatch, type Session } from '../ui/session';

/** GM'in elle tanımladığı canavar (tek saldırılı). */
export interface CustomMonsterInput {
  name: string;
  ac: number;
  hp: number;
  speed: number;
  attackName: string;
  attackBonus: number;
  /** "1d8+2" biçiminde. */
  damage: string;
  damageType: string;
  ranged: boolean;
  /** GM'in düzelttiği CR; yoksa `estimateCr` ile hesaplanır. */
  cr?: string;
  /** Kuyruk 18 H10: yerel görsel (küçültülmüş data URL; jeton). */
  image?: string;
}

/** Kuyruk 18 H10: yerel görselin en büyük boyutu (data URL karakteri; Görev BOSS-ATOLYESI: 200.000 → 400.000, `limits.ts`). */
export { CUSTOM_IMAGE_MAX };

/** Özel canavarın sorunları; boşsa geçerli. */
export function customMonsterProblems(m: CustomMonsterInput): string[] {
  const out: string[] = [];
  if (m.name.trim() === '') out.push('Ad boş olamaz.');
  if (m.name.length > CUSTOM_NAME_MAX) out.push(`Ad en fazla ${CUSTOM_NAME_MAX} karakter olabilir.`);
  if (m.image !== undefined && (!m.image.startsWith('data:image/') || m.image.length > CUSTOM_IMAGE_MAX)) out.push('Görsel geçersiz ya da çok büyük.');
  if (!Number.isInteger(m.ac) || m.ac < 1 || m.ac > 30) out.push('AC 1–30 olmalı.');
  if (!Number.isInteger(m.hp) || m.hp < 1 || m.hp > CUSTOM_HP_MAX) out.push(`HP 1–${CUSTOM_HP_MAX} olmalı.`);
  if (!Number.isInteger(m.speed) || m.speed < 0 || m.speed > 120 || m.speed % 5 !== 0) out.push('Hız 0–120 ft, 5\'in katı olmalı.');
  if (!Number.isInteger(m.attackBonus) || m.attackBonus < -5 || m.attackBonus > 20) out.push('Saldırı bonusu −5..+20 olmalı.');
  if (m.attackName.length > CUSTOM_ATTACK_MAX) out.push(`Saldırı en fazla ${CUSTOM_ATTACK_MAX} karakter olabilir.`);
  if (m.cr !== undefined && !CR_STEPS.includes(m.cr)) out.push('CR geçerli bir değer olmalı (0, 1/8, 1/4, 1/2, 1–30).');
  try {
    parseDice(m.damage);
  } catch {
    out.push('Hasar "1d8+2" biçiminde olmalı.');
  }
  return out;
}

/** Özel canavarın tahmini CR'si (hasar ifadesi geçersizse null). */
export function customMonsterCr(m: CustomMonsterInput): CrEstimate | null {
  try {
    return estimateCr({ hp: m.hp, ac: m.ac, attackBonus: m.attackBonus, damage: m.damage });
  } catch {
    return null;
  }
}

/** Özel canavarı motorun canavar kaydına çevirir (ability'ler 10, tek saldırı; CR GM'in ya da tahmin). */
export function customMonster(m: CustomMonsterInput, id: string): Monster {
  return {
    id, name: m.name.trim(), ac: m.ac, hp: m.hp, speed: m.speed,
    abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, cr: m.cr ?? customMonsterCr(m)?.cr ?? '0',
    attacks: [{
      name: m.attackName.trim() || 'Saldırı', bonus: m.attackBonus, damage: `${m.damage} ${m.damageType}`.trim(),
      damageDice: m.damage, damageType: m.damageType, ranged: m.ranged,
      ...(m.ranged ? { range: [80, 320] as [number, number] } : { reachFt: 5 }),
    }],
    traits: 'Özel canavar (GM)',
    ...(m.image ? { avatar: m.image } : {}),
  };
}

export interface BattlePlan {
  /** Oyuncu karakterleri; `status` savaşlar arası durum (yaralı başlama, Görev N). */
  party: Array<{ id: string; sheet: CharacterSheet; status?: CharacterStatus; /** Görev YOLDAS-SAVAS: yoldaşları (götürdüğü ayrı savaşçı). */ yoldaslar?: Yoldas[]; yoldasSecili?: string }>;
  /** Düşmanlar: canavar ve adedi. */
  enemies: Array<{ monster: Monster; count: number; /** Kendi adı (Mahşer kadrosunun hayvanı); yoksa canavarın adı. */ name?: string; /** Can çarpanı (Akın'ın ölçeği; yoksa 1). */ can?: number }>;
  /**
   * Görev DUSMAN-KAGIT-1: karakter kâğıdından düşmanlar (`id` kayıtlı karakterin kimliği: partiyle çakışma denetimi).
   * Savaşçı kâğıdın tam kopyası; savaş sonu karaktere yazılmaz.
   */
  sheetEnemies?: Array<{ id: string; sheet: CharacterSheet; count?: number; can?: number }>;
  mapId: string;
  variantId: string;
  /** Kuyruk 19: yalnızca eski kurulumlar (kural sürümü < 16); yeni savaşta yok sayılır. */
  mirrored?: boolean;
  /** Görev K5: taşıma yükü kuralı (Ayarlar; kademelide hız ve dezavantaj). */
  carryRule?: CarryRule;
  options?: string[];
  civilians?: number;
  /** Masumların yeri: düşmanlardan en uzak (varsayılan), ortada, rastgele (tohumlu) ya da elle. */
  civilianPlacement?: CivilianPlacement;
  /** Rastgele yerleşimin tohumu (aynı tohum aynı yerleşim). */
  civilianSeed?: number;
  /** Elle yerleşim: masumların altıgenleri (savaştaki yönüyle, aynalıysa aynalı). */
  civilianHexes?: Offset[];
  /** Sıkı kural: masumların yarısı ölürse düşmanlar kazanır (varsayılan kapalı, bilgi amaçlı). */
  strictObjective?: boolean;
  /** Uyuyan ejderha varyantı: ejderha ve yapay zekâ düşmanlarının uyandırma kipi (`dragonWake`). */
  dragon?: string;
  dragonWake?: DragonWakeMode;
  dragonWakeChance?: number;
}

/** Varyantın uyuyan ejderha kuralı (kurulum ekranı için): seçilebilir ejderhalar ve varsayılanlar. */
export function dragonSetup(mapId: string, variantId: string): { dragons: string[]; dragon: string; mode: DragonWakeMode; chancePct: number } | null {
  const v = getMap(mapId, { variantId, izgara: yeniIzgara() }).variants.find((x) => x.id === variantId);
  const r = v?.rules.find((x) => x.id === 'sleepingDragon');
  if (!r) return null;
  const dragon = String(r.dragon);
  return {
    dragons: (r.dragons as string[] | undefined) ?? [dragon], dragon,
    mode: (r.dragonWake as DragonWakeMode | undefined) ?? 'never', chancePct: typeof r.chancePct === 'number' ? r.chancePct : 2,
  };
}

/** Yeni savaşın harita ızgarası (kural sürümünden; v2'si olmayan haritada v1). */
const yeniIzgara = yeniIzgaraOf;

export type CivilianPlacement = 'far' | 'middle' | 'random' | 'manual';

/** Masum sayacının mutlak sınırları. */
export const CIVILIAN_LIMIT = 12;

/** Haritanın masum kuralı (varsa): varsayılan sayı ve özellikler. */
export function civilianRule(mapId: string, variantId: string): { default: number; hp: number; ac: number; speedHexes: number } | null {
  const map = getMap(mapId, { izgara: yeniIzgara() });
  const rule = (map.variants.find((v) => v.id === variantId) ?? map.variants[0])?.rules.find((r) => r.id === 'objective');
  const c = rule?.civilians as { min: number; default?: number; hp: number; ac: number; speedFt?: number; speedHexes?: number } | undefined;
  // Görev V2-HARITA B2: hız veride ft (`speedFt`), burada haritanın ızgarasında altıgen.
  return c ? { default: c.default ?? c.min, hp: c.hp, ac: c.ac, speedHexes: dataHexes(c, 'speedFt', map, 'speedHexes') ?? hexesWithin(30, map) } : null;
}

/**
 * Masum bir altıgene neden konamaz; konabilirse null. Engel, lav, alev, batak, tuzak ve düşman
 * başlangıç bölgesi geçersiz (partinin bölgesi geçerli: masumlar partinin arkasında durabilir).
 */
export function civilianHexProblem(mapId: string, variantId: string, mirrored: boolean, h: Offset): string | null {
  const map = getMap(mapId, { variantId, mirrored, izgara: yeniIzgara() });
  const ch = map.tiles[h.row]?.[h.col];
  if (ch === undefined) return 'harita dışı';
  const t = haritaZemini(ch, () => (map.variants.find((v) => v.id === variantId) ?? map.variants[0])?.rules ?? []);
  if (t.movement === 'blocked') return `engel (${t.name})`;
  if (t.movement === 'deadly') return 'lav';
  if (t.hazard) return `tehlikeli (${t.name})`;
  if (t.rule === 'trap') return 'tuzak';
  if (t.rule === 'bog') return 'derin batak';
  if (map.startZones.enemies.some((z) => z.col === h.col && z.row === h.row)) return 'düşman başlangıç bölgesi';
  return null;
}

/** Bu haritada en çok kaç masum: 12 ve uygun (yürünebilir, tehlikesiz) altıgen sayısından küçüğü. */
export function maxCivilians(mapId: string, variantId: string, mirrored = false): number {
  let ok = 0;
  for (let row = 0; row < 7; row++) for (let col = 0; col < 15; col++) if (!civilianHexProblem(mapId, variantId, mirrored, { col, row })) ok++;
  return Math.min(CIVILIAN_LIMIT, ok);
}

/** Aynalama: elle konan masumlar zeminle birlikte yatay aynalanır. */
export function mirrorHexes(hexes: Offset[]): Offset[] {
  return hexes.map((h) => ({ col: 14 - h.col, row: h.row }));
}

/** Plandaki sorunlar (boşsa savaş kurulabilir). */
/**
 * Kuyruk K69: çok altıgen açıkken Gargantuan (5 ft'te 19 altıgen) yalnız orta/geniş haritaya (en az 21×11) sığar; klasik (15×7)
 * haritada Game Master seçicisi reddeder (motorun yedeği: yine kurulursa Huge şekli, `multiHexMax`). Görev V2-HARITA B3: sınır
 * fiziksel (`gargantuanMinGrid`): 3 ft haritada 35×18. `hexFeet` haritanın ölçeği (yoksa 5).
 */
export const MULTIHEX_GARGANTUAN_MIN = GARGANTUAN_MIN_5FT;
export function gargantuanTooBig(size: { cols: number; rows: number } | undefined, enemies: ReadonlyArray<{ monster: Pick<Monster, 'size'> }>, multiHex: boolean, hexFeet?: number): boolean {
  const s = size ?? { cols: 15, rows: 7 };
  return multiHex && !gargantuanFits(s, { hexFeet }) && enemies.some((e) => e.monster.size === 'G');
}

/**
 * GARGANTUAN-UCUS (yalnız arayüz): Game Master seçicisi yalnız harita boyutuna değil, içindeki açık alana da bakar. Haritanın
 * (varyantın) en az bir çapasında Gargantuan gövdesinin bütün altıgenleri geçerli zemindeyse (`placeProblem`: harita içi, engel,
 * ölümcül zemin, yüzemeyen için derin su değil) yer var. Diğer yaratıklar hesaba katılmaz (kurulumda Game Master taşıyabilir).
 * Boyut sınırının altındaki haritada motorun yedek şekli (Huge, `multiHexMax`) denenir. Sonuç harita/varyant/yüzme başına önbellekte.
 */
export const gargantuanHasRoom = (mapId: string, variantId: string, swims = false): boolean => gargantuanRoomAt(mapId, variantId, swims, 'auto');
/** Çok altıgen açıkken plandaki bir Gargantuan için haritada sığacak çapa yok mu (boyut reddinden bağımsız). */
export function gargantuanNoRoom(mapId: string | undefined, variantId: string | undefined, enemies: ReadonlyArray<{ monster: Pick<Monster, 'size'> & Partial<Pick<Monster, 'id' | 'swim'>> }>, multiHex: boolean): boolean {
  if (!multiHex || !mapId || !variantId) return false;
  const hexFeet = getMap(mapId, { variantId, izgara: yeniIzgara() }).hexFeet ?? 5;
  return enemies.some((e) => e.monster.size === 'G' && isMultiSize('G', hexFeet) && !gargantuanHasRoom(mapId, variantId, !!((e.monster.id ? swimSpeedAt(e.monster.id, defaultRuleVersion()) : undefined) ?? e.monster.swim)));
}

export function planProblems(plan: BattlePlan): string[] {
  const out: string[] = [];
  if (plan.party.length === 0) out.push('En az bir oyuncu karakteri seçilmeli.');
  if (plan.party.length > MAX_PARTY) out.push(`Partide en fazla ${MAX_PARTY} karakter olabilir.`);
  const foes = plan.enemies.reduce((n, e) => n + e.count, 0) + (plan.sheetEnemies ?? []).reduce((n, e) => n + (e.count ?? 1), 0);
  // Görev DUSMAN-KAGIT-1: aynı karakter aynı savaşta hem partide hem düşman olamaz.
  for (const e of plan.sheetEnemies ?? []) if (plan.party.some((p) => p.id === e.id)) out.push(`${e.sheet.name} hem partide hem düşman olamaz.`);
  if (foes === 0) out.push('En az bir düşman seçilmeli.');
  // Görev KATALOG-GUC-TAM: yalnız dost katalog yaratığı (Dragon of Hexonia) düşman olamaz.
  for (const e of plan.enemies) if (e.monster?.id && allyOnlyMonster(e.monster.id)) out.push(`${e.monster.name} yalnız dost olabilir, düşman seçilemez.`);
  const map = getMap(plan.mapId, { variantId: plan.variantId, izgara: yeniIzgara() });
  if (plan.party.length > map.startZones.players.length) out.push(`Haritada en çok ${map.startZones.players.length} oyuncu yeri var.`);
  if (foes > map.startZones.enemies.length) out.push(`Haritada en çok ${map.startZones.enemies.length} düşman yeri var.`);
  if (plan.options?.includes('objective') && plan.civilianPlacement === 'manual') {
    const want = plan.civilians ?? civilianRule(plan.mapId, plan.variantId)?.default ?? 0;
    const placed = (plan.civilianHexes ?? []).filter((h) => !civilianHexProblem(plan.mapId, plan.variantId, !!plan.mirrored, h)).length;
    if (placed < want) out.push(`Elle yerleşim: ${want - placed} masum daha yerleştirin (${placed}/${want}).`);
  }
  return out;
}

/** Savaşçının canı çarpanla (Akın ve hazır savaş; en az 1). */
export const canCarpani = (c: Combatant, k = 1): Combatant => { const hp = Math.max(1, Math.round(c.maxHp * k)); return k === 1 ? c : { ...c, hp, maxHp: hp }; };

/** Plandaki savaşçılar: her karakterin sahibi kendisi (tek cihaz), düşmanlar numaralı. */
export function planParticipants(plan: BattlePlan): Combatant[] {
  const party = plan.party.map((p, i) => withStatus(combatantFromSheet(p.sheet, { id: `pc${i + 1}`, ownerId: p.id, ...(plan.carryRule ? { carryRule: plan.carryRule } : {}) }), p));
  // Görev YOLDAS-SAVAS: karakter başına götürülen yoldaş parti tarafında ayrı savaşçı (parti sınırına sayılmaz).
  const yoldaslar = plan.party.flatMap((p, i) => yoldasSavascisi(p, `yol${i + 1}`) ?? []);
  const enemies: Combatant[] = [];
  for (const e of plan.enemies) {
    for (let i = 1; i <= e.count; i++) {
      const n = enemies.length + 1;
      enemies.push(canCarpani(combatantFromMonster(e.monster, { id: `foe${n}`, name: e.count > 1 ? `${e.name ?? e.monster.name} ${i}` : e.name ?? e.monster.name }), e.can));
    }
  }
  // Görev DUSMAN-KAGIT-1: kâğıt düşmanlar canavarlardan sonra, aynı numaralamayla (kayıtlı durumu değil, tam kopya).
  for (const e of plan.sheetEnemies ?? []) {
    const count = e.count ?? 1;
    for (let i = 1; i <= count; i++) {
      const n = enemies.length + 1;
      enemies.push(canCarpani(sheetFoeCombatant(e.sheet, { id: `foe${n}`, name: count > 1 ? `${e.sheet.name} ${i}` : e.sheet.name, ...(plan.carryRule ? { carryRule: plan.carryRule } : {}) }), e.can));
    }
  }
  return [...party, ...yoldaslar, ...enemies];
}

/** Kuyruk 43: bölgenin dışındaki, bölgeye en çok `enCok` altıgen uzak altıgenler (en yakından); `yasak` (karşı bölge) hariç. */
function nearZone(state: BattleState, zone: Offset[], enCok = 3, yasak: Offset[] = []): Offset[] {
  const tiles = state.map?.tiles ?? [];
  const out: Array<{ h: Offset; d: number }> = [];
  for (let row = 0; row < tiles.length; row++) {
    for (let col = 0; col < (tiles[row]?.length ?? 0); col++) {
      const h = { col, row };
      if (zone.some((z) => z.col === col && z.row === row)) continue;
      if (yasak.some((z) => z.col === col && z.row === row)) continue;
      const d = Math.min(...zone.map((z) => distance(z, h)));
      if (d <= enCok) out.push({ h, d });
    }
  }
  return out.sort((a, b) => a.d - b.d || a.h.row - b.h.row || a.h.col - b.h.col).map((x) => x.h);
}

/** AKIN-20: derin su altıgenleri, bölgeye en yakından; parti bölgesinin 30 ft yakını hariç. */
const suYerleri = (state: BattleState, zone: Offset[], parti: Offset[]): Offset[] =>
  nearZone(state, zone, 99, parti).filter((h) => deepWaterHex(state, h) && !parti.some((p) => distance(p, h) < 10));

/** Başlangıç bölgesindeki altıgenler, haritanın ortasına (satır 4) yakın olanlar önce. */
function preferred(zone: Offset[], orta = 3): Offset[] {
  return [...zone].sort((a, b) => Math.abs(a.row - orta) - Math.abs(b.row - orta) || a.row - b.row || a.col - b.col);
}

/**
 * Haritalı savaş oturumu: kurulum aşamasında başlar, herkes kendi başlangıç bölgesine
 * otomatik yerleşir (istenirse `place` ile değiştirilir); GM başlatır. Masumlar varsayılan
 * olarak düşmanlardan en uzak, partinin bölgesinden yürüyerek ulaşılabilen, tehlikesiz
 * (alev, batak, buz, tuzak olmayan) altıgenlere; istenirse haritanın ortasına.
 */
export function createMapBattle(participants: Combatant[], choice: Parameters<typeof haritaKurulumu>[1], rng: Rng): Session {
  const ilk = haritaKurulumu(participants, choice, rng);
  const { bekleyen } = ilk;
  if (!bekleyen.length) return ilk.session;
  // Görev YOLDAS-SIGMA: haritaya sığmayan yoldaş savaşa girmez: aynı başlangıç (aynı inisiyatif) onsuz yerleşir, günlük söyler.
  const state = yoldassizBaslangic(ilk.start.state, bekleyen);
  const son = haritaKurulumu(participants, choice, rng, { state, events: ilk.start.events.map((e) => (e.type === 'battle_started' ? { ...e, state } : e)) });
  return olayEkle(son.session, bekleyen.map((c) => ({ type: 'map_note', text: bekliyorNotu(c.name) })));
}

/** Kurulumda oturuma olay ekler (durum, günlük). */
function olayEkle(s: Session, events: BattleEvent[]): Session {
  const state = applyEvents(s.state, events);
  return { ...s, state, events: [...s.events, ...events], lines: [...s.lines, ...describeEvents(events, state)] };
}

/** `createMapBattle`'ın kurulumu; `hazir`: atılmış başlangıç (yeni inisiyatif atılmaz). `bekleyen`: haritaya sığmayan yoldaşlar. */
function haritaKurulumu(
  participants: Combatant[],
  choice: {
    /** Kuyruk 19: aynalama yalnızca kural sürümü < 16 (eski sim/test); yeni savaşta yok sayılır. */
    mapId: string; variantId: string; mirrored?: boolean; options?: string[]; civilians?: number;
    civilianPlacement?: CivilianPlacement; civilianSeed?: number; civilianHexes?: Offset[]; strictObjective?: boolean;
    dragon?: string; dragonWake?: DragonWakeMode; dragonWakeChance?: number; civilianArtSeed?: number;
    diceMode?: DiceMode;
    /** Kuyruk KQ3 NA1: Taşıma yükü kuralı (nesne ağırlığı sınırı). */ carryRule?: CarryRule;
    /** Kuyruk 24: harita mekaniği anahtarları ve parametreleri (Game Master kurulumu). */
    ruleToggles?: Record<string, boolean>; ruleParams?: Record<string, Record<string, number | string>>;
    /** Görev K13B: ev kuralları (kurulum listesi). */
    houseRules?: Record<string, boolean>;
    /** Görev S3: Game Master'ın hedef listesi (null = hedefsiz; yoksa haritanınki). */
    goals?: Goals | null;
    /** HARITA-HEDEF: önerilen hedefin nesneleri (yalnız öneri seçiliyken). */
    ekNesneler?: BattleMap['objects'];
    /** Görev S4: grup durumları ve komşuları (Game Master kurulumu). */
    groupStates?: Record<string, { state?: GroupState; links?: string[] }>;
    /** Kuyruk 18 V2 (sefer): parti başlangıç altıgenleri (0 tabanlı); yoksa haritanın bölgesi. */
    partyStart?: Offset[];
    /** Kuyruk 31: Serüven savaşı: bitince keşfe devam (çıkış altıgenleri). */
    explore?: { exits: Offset[] };
    /** DERINLIKLER-BAGLA: yolculuk/Serüven bayrakları (bayraklı kapı ve `floorLink`). */ flags?: string[];
    /** Kuyruk 43 (deneysel, varsayılan kapalı): büyük yaratıklar birden çok altıgen kaplar (Görev A6). */
    multiHex?: boolean;
    /** AKIN-20: yalnız yüzen düşmanlar (savaşçı kimlikleri): düşman bölgesine en yakın derin suya konur; su yoksa öbürleri gibi. */
    suda?: ReadonlySet<string>;
    /** Kuyruk K58 G5: yapay zekâ zorluğu (taraf başına). */
    yz?: BattleState['yz'];
    /** HAVA-H1: Game Master'ın seçtiği hava (varsayılan "yok"; HAVA-H3: 125+ mekanik). */
    weather?: string;
    /** HAVA-H3-EK: kapalı haritada hava tavan altında da işler (Game Master kararı). */
    weatherIndoor?: boolean;
  },
  rng: Rng,
  hazir?: ReturnType<typeof startBattle>,
): { session: Session; bekleyen: Combatant[]; start: ReturnType<typeof startBattle> } {
  const resolved = resolveMapChoice(choice.mapId, choice.variantId);
  choice = { ...choice, mapId: resolved.id, variantId: resolved.variantId, mirrored: defaultRuleVersion() < 16 && !!choice.mirrored };
  const map = getMap(choice.mapId, { mirrored: choice.mirrored, variantId: choice.variantId, izgara: yeniIzgara() });
  const start = hazir ?? startBattle('harita', map.environmentId, participants, rng, {
    map: {
      id: choice.mapId, variantId: choice.variantId, mirrored: choice.mirrored,
      ...(choice.options ? { options: choice.options } : {}), ...(choice.civilians !== undefined ? { civilians: choice.civilians } : {}),
      ...(choice.strictObjective ? { strictObjective: true } : {}),
      ...(choice.dragon ? { dragon: choice.dragon } : {}), ...(choice.dragonWake ? { dragonWake: choice.dragonWake } : {}),
      ...(choice.dragonWakeChance !== undefined ? { dragonWakeChance: choice.dragonWakeChance } : {}),
      ...(choice.civilianArtSeed !== undefined ? { civilianArtSeed: choice.civilianArtSeed } : {}),
      ...(choice.ruleToggles ? { ruleToggles: choice.ruleToggles } : {}), ...(choice.ruleParams ? { ruleParams: choice.ruleParams } : {}),
      ...(choice.weather && choice.weather !== 'yok' ? { weather: choice.weather, ...(choice.weatherIndoor ? { weatherIndoor: true } : {}) } : {}),
    },
    ...(choice.diceMode ? { diceMode: choice.diceMode } : {}),
    ...(choice.carryRule ? { tasima: choice.carryRule } : {}),
    // Kuyruk K20: Celestial ev kuralı Ayarlar'dan (Game Master kurulumunun seçimi önce gelir).
    ...(choice.houseRules || Object.values(characterHouseRules()).some(Boolean) ? { houseRules: { ...Object.fromEntries(Object.entries(characterHouseRules()).filter(([, v]) => v)), ...choice.houseRules } } : {}),
    ...(choice.goals !== undefined ? { goals: choice.goals } : {}),
    ...(choice.ekNesneler?.length ? { ekNesneler: choice.ekNesneler } : {}),
    ...(choice.groupStates ? { groupStates: choice.groupStates } : {}),
    ...(choice.explore ? { explore: choice.explore } : {}),
    ...(choice.flags?.length ? { flags: choice.flags } : {}),
    // Görev V2-HARITA B2: açıkça kapatılan da geçer (3 ft haritada varsayılan açık; 5 ft'te `false` = eski varsayılan).
    ...(choice.multiHex !== undefined ? { multiHex: choice.multiHex } : {}),
    ...(choice.yz ? { yz: choice.yz } : {}),
  });
  const { state, events } = start;
  // İnisiyatif zarları (kaydedici Rng ile kurulduysa): animasyon ve elle girilen zarların kaydı için.
  const rolled = isRecording(rng) ? rng.groups() : [];
  let session = createSession(state, rolled.length ? [...events, { type: 'dice_rolled', rolls: rolled.map(diceRoll) }] : events);
  const placement = choice.civilianPlacement ?? 'far';
  const civilians = Object.values(session.state.combatants).filter((x) => x.civilian);
  const placeAt = (id: string, candidates: Offset[], gmHexes?: Offset[]) => {
    for (const at of candidates) {
      // Kuyruk 35: veride verilen parti başlangıcı (sefer, yerleşim varışı) haritanın oyuncu bölgesi dışında da
      // geçerlidir: o altıgenler Game Master bağlamıyla yerleştirilir (geçerli zemin denetimi aynı).
      const gm = gmHexes?.some((h) => h.col === at.col && h.row === at.row);
      const next = dispatch(session, { type: 'place', actorId: id, at }, rng, gm ? GM_CONTEXT : undefined);
      if (next.error === null) { session = next; return true; }
    }
    return false;
  };
  // Elle: masumlar GM'in seçtiği altıgenlere önce yerleşir; savaşçılar bölgelerinin boş kalanına.
  const manual = placement === 'manual'
    ? (choice.civilianHexes ?? []).filter((h) => !civilianHexProblem(choice.mapId, choice.variantId, !!choice.mirrored, h)) : [];
  const unplaced = civilians.filter((c, i) => !(manual[i] && placeAt(c.id, [manual[i] as Offset])));
  // v2 haritada bölgenin kendi orta satırı (v1'in sabit 4. satırı ince ızgarada üst kenara düşer).
  const ortaSatir = (z: Offset[]): number => (map.izgara === 2 && z.length ? Math.round(z.reduce((t, h) => t + h.row, 0) / z.length) : 3);
  const zones = { party: choice.partyStart?.length ? [...choice.partyStart, ...preferred(map.startZones.players, ortaSatir(map.startZones.players))] : preferred(map.startZones.players, ortaSatir(map.startZones.players)), enemies: preferred(map.startZones.enemies, ortaSatir(map.startZones.enemies)) };
  // Uyuyan ejderha kuralın altıgenine (aynalıda aynalanır).
  const sleeping = ruleOf(session.state, 'sleepingDragon');
  // Kuyruk 43: çok altıgende büyük gövdeler önce yerleşir (bölgede yer daralmadan); bölgeye sığmazsa bölgenin en çok
  // 3 altıgen yakınındaki boş yerlere (en yakından).
  const multi = !!session.state.multiHex;
  const all = Object.values(session.state.combatants);
  const sirali = multi ? [...all].sort((a, b) => bodyAt(session.state, b, { col: 0, row: 0 }).length - bodyAt(session.state, a, { col: 0, row: 0 }).length) : all;
  // Görev YOLDAS-SAVAS: yoldaş en son: büyük gövdesi karakterlerin yerini almaz.
  for (const c of sirali) {
    if (c.yoldas) continue;
    const zone = zones[c.side];
    // v2 (3 ft): kalabalık düşman bölgeden daha uzağa (30 ft) taşabilir; karşı tarafın bölgesine konmaz.
    const yakin = map.izgara === 2 ? nearZone(session.state, zone, 10, zones[c.side === 'party' ? 'enemies' : 'party']) : null;
    const list = yakin ? [...zone, ...yakin] : multi && isMultiHex(session.state, c) ? [...zone, ...nearZone(session.state, zone)] : zone;
    if (choice.suda?.has(c.id) && placeAt(c.id, suYerleri(session.state, zone, zones.party), suYerleri(session.state, zone, zones.party))) continue;
    if (c.asleep && sleeping) placeAt(c.id, [ruleHex(session.state, sleeping.at)]);
    else if (!c.civilian) placeAt(c.id, list, c.side === 'party' ? choice.partyStart : undefined);
  }
  // Görev YOLDAS-SIGMA: boyu değişmeyen yoldaşlar önce (irisi başta), Size Shift'i olan kalan yere sığdığı en büyük boyda.
  const yoldaslar = sirali.filter((c) => c.yoldas).map((c) => ({ c, boylar: girisBoylari(session.state, c) })).sort((a, b) => Number(a.boylar.length > 1) - Number(b.boylar.length > 1));
  const bekleyen = yoldaslar.filter(({ c }) => {
    const g = yoldasGirisi(session.state, session.state.combatants[c.id] ?? c, zones.party, nearZone(session.state, zones.party, 99, zones.enemies));
    if (g.at) session = olayEkle(session, g.events);
    return !g.at;
  }).map(({ c }) => c);
  // Kalan masumlar (elle eksik bırakılanlar dahil) seçilen moda göre.
  const spots = civilianSpots(session.state, placement === 'manual' ? 'far' : placement, choice.civilianSeed ?? 1);
  for (const c of unplaced) placeAt(c.id, spots);
  return { session: { ...session, error: null }, bekleyen, start };
}

/**
 * Masumlar için aday altıgenler, en iyiden başlayarak (yerleştirme komutu ayrıca denetler).
 * `random`: güvenli ve yürünebilir altıgenler tohumla karışık (aynı tohum aynı sıra).
 */
export function civilianSpots(state: BattleState, placement: CivilianPlacement, seed = 1): Offset[] {
  const size = { cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 };
  const spots: Offset[] = [];
  for (let row = 0; row < size.rows; row++) for (let col = 0; col < size.cols; col++) spots.push({ col, row });
  if (placement === 'middle') {
    const middle = { col: Math.floor(size.cols / 2), row: Math.floor(size.rows / 2) };
    // Masuma uygun olmayanlar (engel, lav, tehlike, tuzak, batak, düşman bölgesi) elenir; komut GM'e bunları da açar.
    return spots.filter((h) => !state.map || !civilianHexProblem(state.map.id, state.map.variantId, state.map.mirrored, h))
      .sort((a, b) => distance(a, middle) - distance(b, middle) || a.row - b.row || a.col - b.col);
  }
  const foes = Object.values(state.combatants).filter((c) => c.side === 'enemies' && c.pos).map((c) => c.pos as Offset);
  const party = Object.values(state.combatants).find((c) => c.side === 'party' && !c.civilian && c.pos)?.pos;
  // Yürünebilir: partinin bir üyesinden yürüyerek ulaşılabilen altıgen (adacık, duvar arkası değil).
  const tile = (h: Offset) => terrainOf(state.map?.tiles[h.row]?.[h.col] ?? '#');
  const walk = party ? costsFrom(party, size, (h) => enterCost(tile(h))) : null;
  const traps = new Set([...trapHexes(state), ...tuzakHexleri(state)].map(hexKey));
  const safe = (h: Offset) => !isRiskyHex(state, h) && !traps.has(hexKey(h)) && (!walk || walk.has(hexKey(h)));
  const far = (h: Offset) => (foes.length > 0 ? Math.min(...foes.map((f) => distance(h, f))) : 0);
  const ok = spots.filter((h) => safe(h) && (!state.map || !civilianHexProblem(state.map.id, state.map.variantId, state.map.mirrored, h)));
  if (placement === 'random') {
    const rng = seededRng(seed);
    for (let i = ok.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [ok[i], ok[j]] = [ok[j] as Offset, ok[i] as Offset];
    }
    return ok;
  }
  return ok.sort((a, b) => far(b) - far(a) || a.row - b.row || a.col - b.col);
}

export interface SummaryRow {
  id: string;
  name: string;
  side: Combatant['side'];
  civilian: boolean;
  dealt: number;
  taken: number;
  healed: number;
  downed: number;
  hpEnd: number;
  maxHp: number;
  status: 'ayakta' | 'düştü' | 'öldü' | 'teslim';
}

/** Savaş sonu özeti: tur sayısı, kazanan ve savaşçı başına verilen/alınan hasar, iyileştirme, düşürme. */
export function battleSummary(events: BattleEvent[], state: BattleState): {
  rounds: number; winner: BattleState['winner']; rows: SummaryRow[];
  /** Masumları koru açıksa: kurtarılan (hayatta) ve ölen masum (bilgi amaçlı, sonucu etkilemez). */
  civilians: { total: number; saved: number; dead: number } | null;
} {
  const rows = new Map<string, SummaryRow>();
  for (const c of Object.values(state.combatants)) {
    rows.set(c.id, {
      id: c.id, name: c.name, side: c.allegiance?.side ?? c.side, civilian: c.civilian, dealt: 0, taken: 0, healed: 0, downed: 0,
      hpEnd: c.hp, maxHp: c.maxHp, status: teslimOldu(c) ? 'teslim' : c.life === 'dead' ? 'öldü' : c.hp > 0 ? 'ayakta' : 'düştü',
    });
  }
  const hit = (actorId: string | null, targetId: string, amount: number, hpAfter: number) => {
    const t = rows.get(targetId);
    if (t) t.taken += amount;
    const a = actorId ? rows.get(actorId) : undefined;
    if (a && actorId !== targetId) {
      a.dealt += amount;
      if (hpAfter === 0 && amount > 0) a.downed += 1;
    }
  };
  for (const e of events) {
    if (e.type === 'attack_resolved') hit(e.actorId, e.targetId, e.appliedDamage, e.targetHpAfter);
    if (e.type === 'save_resolved') hit(e.actorId, e.targetId, e.appliedDamage, e.targetHpAfter);
    // Görev SAVAS-SONU: isabete eklenen ayrı hasar (Eldritch Smite, Hellish Rebuke) da sayılır.
    if (e.type === 'extra_damage') hit(e.actorId, e.targetId, e.applied, e.targetHpAfter);
    if (e.type === 'map_effect' && e.damage) hit(null, e.targetId, e.damage.applied, e.hpAfter ?? 1);
    if (e.type === 'mastery_applied' && e.damage) hit(e.actorId, e.targetId, e.damage.applied, e.hpAfter ?? 1);
    if (e.type === 'healed') { const a = rows.get(e.actorId); if (a) a.healed += e.amount; }
  }
  const civ = Object.values(state.combatants).filter((c) => c.civilian);
  const saved = civ.filter((c) => c.hp > 0).length;
  return {
    rounds: state.round, winner: state.winner, rows: [...rows.values()],
    civilians: civ.length > 0 ? { total: civ.length, saved, dead: civ.length - saved } : null,
  };
}
