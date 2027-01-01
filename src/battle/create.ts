/** Karakter formundan ve canavar şablonundan savaşçı oluşturma, savaşı başlatma. */
import { withYurt, yurtEtkisi } from './biyom';
import { ZEMIN225_VERSION } from './zemin225Surum';
import { METIN_DUZELT5_VERSION } from './metinDuzelt5Surum';
import { kipAlanlari, kipliSaldirilar, nefesKipRevert } from './nefesKip';
import { BECERI_SRD_VERSION } from './beceriSrdSurum';
import { YENILENME_VERSION, YENILENME151_VERSION, sifirdanKalkar } from './yenilenmeSurum';
import { hexV2On } from './hexV2Surum';
import { izgaraSurumu } from './v2HaritaSurum';
import ayakIzi from '../../data/ayak-izi.json';
import { HEX_FEET_DEFAULT, dataFt } from '../rules/hexScale';
import { gargantuanFits } from '../rules/footprint';
import { bossDengeMonster } from './bossDenge';
import { gemTamMonster } from './gemTamEski';
import { gemTam2Monster } from './gemTam2Core';
import { gemTam3Monster } from './gemTam3Core';
import { withSakatlikMarks } from './sakatlik';
import { yoldaslariBaslat } from './yoldasHak';
import { familySpellWeapon, odakTasi, socketedStones, socketParts, socketPowerNames, stoneOf, weaponSocketHits } from '../rules/sockets';
import { BOSS_ESYA113_VERSION } from './bossEsya113Surum';
import { MORA_DENGE_VERSION } from './moraDengeSurum';
import { soulBondSetup } from './katalog109Ozel';
import { KARAR104_VERSION } from './karar104Surum';
import { boundWeaponId, esyaSilahi } from '../rules/itemBinding';
import { buyusuzSilah, kusanmaSatirlari } from '../rules/kusanma';
import { DORT_YER_VERSION } from './dortYerSurum';
import { KATALOG_GUC_VERSION } from './katalogGucSurum';
import { SILAH_EGITIMI_VERSION } from './silahEgitimiSurum';
import { MIDE_VERSION } from './mideSurum';
import { ELDIVEN_VERSION } from './eldivenSurum';
import { eldivenKur, eldivensiz } from './eldiven';
import { kusanili } from '../rules/kusanmaHook';
import { silahTabani } from '../rules/silahKimlik';
import { KUSANMA_VERSION, TEK_YUVA_VERSION } from './kusanmaSurum';
import { SINIF97_VERSION } from './sinif97Surum';
import { TE99_VERSION, te99On } from './te99Surum';
import { KANCA122_VERSION } from './kanca122Surum';
import { KARAR101_VERSION } from './karar101Surum';
import { KAPSAM103_VERSION } from './kapsam103Surum';
import { FAZ2_VERSION, faz2Kopya } from './faz2Surum';
import { KOZMIK_VERSION } from './kozmikSurum';
import { kayittanSuzul } from './suzulmeCore';
import { monsterSenses } from '../rules/duyu';
export { monsterSenses };
import { BOSS_ATOLYE_VERSION } from './bossAtolyeSurum';
import { bossGuardsOf, stripBossGuards } from './bossFazlar';
import { bossProfilHatalari, withBossProfil } from './bossProfil';
import { withTaban } from './taban';
import { TABAN_VERSION } from './tabanSurum';
import { STONE_ID } from './karar101';
import srdSpells from '../../data/srd/spells.json';
import { B94_VERSION } from './b94Surum';
import { WS92_VERSION } from './ws92Surum';
import { creatureTypeAt, hasSrdD1, monsterAt, swimSpeedAt } from './srdD1';
import { SRD_D1_VERSION } from './srdD1Surum';
import { withMonsterAbilities } from './monsterAbilities';
import { globalRule } from './ruleControl';
import { presetObjects } from './objects';
import { goalsFromData } from './goals';
import { groupsFrom } from './alarm';
import { invocationKit } from '../rules/invocations';
import { ABILITIES, abilityModifier, type Ability } from '../rules/abilities';
import { isIncapacitated, type Height } from '../rules/conditions';
import type { Offset } from '../rules/hex';
import { rollD20, rollDie, rollTag, type Rng } from '../rules/dice';
import type { DiceMode } from '../rules/manualDice';
import { skillBonus, type Skill } from '../rules/skills';
import { activeItemNames, armorProficient, effectItemNames, deriveStats, raceResistances, type CharacterSheet, type Scores } from '../rules/stats';
import { bindNameOf, muhurSlot, slotAllowsBind } from '../rules/sigilSlot';
import { armor, getClass, getMonster, getRace, items, spells, weapons, type Item, type Lineage, type MasteryId, type Monster, type ReactionMechanic } from '../data';
import { lineageOf, lineageSpells, raceDarkvision } from '../rules/lineage';
import { activeSheet, featEffects, sheetFeats } from '../rules/advancement';
import { backgroundById, featFreeSpells, featResources, magicInitiateAbilities, magicInitiateSpells } from '../rules/backgrounds';
import { carryLoad, carrySpeedPenalty, heavilyLoaded, type CarryRule } from '../rules/carry';
import { GIANT_RESOURCE } from './giant';
import { boonResources } from './boons';
import { itemParts, type ItemParts } from './itemEffects';
import { speciesParts } from './species';
import { heroic112On } from './heroic112Surum';
import { celestialFeatures, withCelestial } from './celestial';
import { withMorale } from './morale';
import { karadulFeatures, withKaradul } from './karadul';
import { imzaFeatures, imzaId, isImza, withImza } from './imza';
import { burcBaslat, syncBurc } from './burc';
import { burcKaynaklari, sheetBurc } from '../rules/burc';
import { itemBag, itemSpells136, itemStat136, mergeBags, paketBag, weaponProps136, bumerangProps, type PaketBag, type WeaponProps136 } from './paket/bag';
import { YAKINDA_VERSION } from './yakindaSurum';
import { METIN_DUZELT2_VERSION } from './metinDuzelt2Surum';
import { lrSonraOf, METIN_DUZELT3_VERSION, metinDuzelt3On } from './metinDuzelt3Surum';
import { METIN_DUZELT4_VERSION } from './metinDuzelt4Surum';
import { kaynakSinirlari, kendiMerkezliDugmeler } from './esya201';
import { BUMERANG_VERSION } from './bumerangSurum';
import { SILAH_AILE_VERSION } from './silahAileSurum';
import { ESYA180_VERSION } from './esya180Surum';
import { paketInitAdv, withPaket } from './paket/core';
import { bag155, paket155 } from './paket/paket155';
import { withMonsterTraits } from './monsterTraits';
import { monsterPhase } from './phase';
import yuzeyler from '../../data/yuzeyler.json';
import { CURRENT_RULES } from './ruleVersion';
import { matrisOn } from './matrisSurum';
import { genel96On } from './genel96Surum';
import { ALT_SOY_VERSION } from './altSoySurum';
import { soyEffects, soyFeatures, soyInitMod, withSoy } from './soyEtki';
import { controlState, defaultRuleToggles } from './ruleControl';
import { applyForestStart } from './forestStart';
import monsterReactions from '../../data/monster-reactions.json';
import { monsterAvatar, sheetAvatar } from './avatar';
import { savasSahibi } from '../rules/altSinifEsya';
import { sinifYetenegi } from '../rules/takmaKosulu';
import { monsterAttackArea } from '../rules/areaParse';
import { hasBonusUnarmed, kalkanSilahlari, offHandAttackOption, unarmedStrikeOption, weaponAttackOptions } from './weapons';
import { METIN_DUZELT7_VERSION } from './metinDuzelt7Surum';
import { HEX_TAKIM_VERSION } from './hexTakim214Surum';
import { ikiFormKur } from './ikiForm214';
import { activeMasteries, masteryWorks, weaponMasteryId } from '../rules/mastery';
import { classKit, classResources, depotStart, gainedFeatures, resourceDef } from '../rules/classFeatures';
import { environmentFor, getMap, resolveMapChoice } from '../map/maps';
import { FRESH_ECONOMY, FRESH_MAP_STATUS, NO_RESOURCES, type ReactionSpec, type AttackOption, type UsableFeature, type Avatar, type BattleEvent, type BattleState, type ActiveEffect, type Combatant, type DragonWakeMode, type Goals, type GroupState, type MapState, type SleepGroup, type SpellZone, type SurfaceKind, type Side } from './types';
import { civilianLook, defaultCivilianLook } from './civilianLooks';
import { exhaustionD20Penalty } from '../rules/exhaustion';
import { classesOf, isMultiSheet, keyClassOf, mcImpl, sheetClassLevel } from '../rules/mcHook';
import { BOYUT3_VERSION, sinifBuyumesi } from './boyutSurum';
import { MC3_VERSION } from './mc3Surum';
import { YUVA_IADE_VERSION } from './yuvaIadeSurum';
import { mcCombatant } from './mc3';

/**
 * Karakterin tepkileri (Görev R1): sınıf özellikleri (veriden) ve bildiği tepki büyüleri (`mechanics.reaction`;
 * kimlik SRD büyü kimliği, save büyünün save'i).
 */
function sheetReactions(kit: ReturnType<typeof classKit>, known: string[]): ReactionSpec[] {
  const fromSpells = known
    .map((n) => spells.find((s) => s.name === n))
    .filter((s): s is NonNullable<typeof s> => !!s?.mechanics.reaction)
    .map((s) => ({ ...(s.mechanics.reaction as ReactionMechanic), id: s.srd, name: s.name, spell: s.name,
      ...(s.mechanics.save ? { save: s.mechanics.save } : {}), ...(s.rangeFt > 0 ? { rangeFt: s.rangeFt } : {}) }));
  return [...kit.reactions, ...fromSpells];
}

/** Canavarın çalışan tepkileri (data/monster-reactions.json; `none` olanlar alınmaz) ve kullanım havuzları. */
type MonsterReaction = ReactionMechanic & { id: string; name: string; status: string; note?: string };
export function monsterReactionsOf(monsterId: string): MonsterReaction[] {
  return ((monsterReactions.monsters as unknown as Record<string, MonsterReaction[]>)[monsterId] ?? []);
}
function monsterReactionFields(monsterId: string, kapali: readonly string[] = []): Partial<Combatant> {
  // Görev BOSS-ATOLYESI (B): kayıtlı canavarda kapatılan şablon tepkileri (`tepki:<id>`) yok.
  const list = monsterReactionsOf(monsterId).filter((r) => r.status !== 'none' && !kapali.includes(`tepki:${r.id}`))
    .map(({ status: _s, note: _n, ...r }) => r as ReactionSpec);
  if (list.length === 0) return {};
  const uses: Record<string, number> = {};
  for (const r of list) if (r.pool && r.uses !== undefined) uses[r.pool] = r.uses;
  return { reactions: list, ...(Object.keys(uses).length ? { reactionUses: uses } : {}) };
}

/** Görev K3: Goliath Cloud's Jaunt (bonus eylemle 30 ft ışınlanma; Giant Ancestry kaynağı). */
/** Kuyruk 19 (görev 7): tür özelliklerinin kalanları (`species.ts`) anahtar açıkken savaş başında eklenir. */
function withSpecies(state: BattleState): BattleState {
  // Görev TE99 (sürüm 99+, SRD 5.2.1 s. 84–86 "regain … when you finish a Long/Short Rest"): tür kaynakları savaş başında
  // yeniden dolmaz; savaşçıdaki (kayıtlı durumdan gelen) değer kalır. 98 ve altı: her savaş dolu (eski davranış).
  const keep = te99On(state);
  const combatants: Record<string, Combatant> = {};
  for (const [id, c0] of Object.entries(state.combatants)) {
    const sp = c0.raceId && !c0.monsterId ? speciesParts(c0.raceId, c0.level, c0.proficiency, c0.speed, id) : null;
    combatants[id] = !sp || (!sp.effects.length && !sp.features.length && !sp.traits.length) ? c0 : {
      ...c0,
      effects: [...(c0.effects ?? []), ...sp.effects],
      ...(sp.features.length ? { features: [...(c0.features ?? []), ...sp.features] } : {}),
      resources: keep ? { ...sp.resources, ...c0.resources } : { ...c0.resources, ...sp.resources },
      ...(sp.traits.length ? { traits: [...new Set([...(c0.traits ?? []), ...sp.traits])] } : {}),
    };
  }
  return { ...state, combatants };
}

/**
 * Kuyruk 19 (SRD denetimi): eşyanın savaş etkileri (`item:` süren etkileri, isabet ekleri, yüklü büyüler) `srdK19`
 * anahtarıyla; kapalıyken savaş başında kaldırılır (eski davranış: yalnızca AC/save/yetenek bonusları ve iksirler).
 */
function stripItemsWhenOff(state: BattleState): BattleState {
  if (globalRule(state, 'srdK19')) return withMonsterAbilities(withMonsterTraits(withSpecies(state)));
  const combatants: Record<string, Combatant> = {};
  for (const [id, c] of Object.entries(state.combatants)) {
    const effects = (c.effects ?? []).filter((e) => !e.id.startsWith('item:') && !e.id.startsWith('srd19:'));
    const features = (c.features ?? []).filter((f) => !f.key.startsWith('srd19:'));
    const freeSpells = Object.fromEntries(Object.entries(c.freeSpells ?? {}).filter(([, r]) => !r.startsWith('item:')));
    const itemSpells = new Set(Object.entries(c.freeSpells ?? {}).filter(([, r]) => r.startsWith('item:')).map(([n]) => n));
    const { itemHits: _h, itemTraits: _t, itemSpellCost: _ic, ...rest } = c;
    const traits = (c.traits ?? []).filter((t) => !(c.itemTraits ?? []).includes(t));
    const reactions = (c.reactions ?? []).filter((r) => !r.id.startsWith('item:') && !r.resource?.startsWith('item:'));
    combatants[id] = { ...rest, effects, ...(c.features ? { features } : {}), ...(c.traits ? { traits } : {}), ...(c.reactions ? { reactions } : {}), ...(Object.keys(freeSpells).length || c.freeSpells ? { freeSpells } : {}),
      spellNames: c.spellNames.filter((n) => !itemSpells.has(n) || !(c.itemOnlySpells ?? []).includes(n)) } as Combatant;
  }
  return { ...state, combatants };
}

/** Kuyruk 19 (Epic Boon): Blink Steps ve Merge with Shadows kullanılabilir özellik olarak (savaş menüsü). */
function boonFeatures(traits: string[]): UsableFeature[] {
  const out: UsableFeature[] = [];
  if (traits.includes('blink-steps')) out.push({ key: 'feat:blink-steps', name: 'Blink Steps', type: 'free', resource: 'blinkSteps', effect: { kind: 'blinkStep', rangeFt: 30 } });
  if (traits.includes('night-spirit')) out.push({ key: 'feat:merge-with-shadows', name: 'Merge with Shadows', type: 'bonus', effect: { kind: 'shadowMerge' } });
  return out;
}

function lineageFeatures(lineage: Lineage | undefined): UsableFeature[] {
  if (lineage?.giant !== 'cloud') return [];
  return [{ key: 'species:goliath/clouds-jaunt', name: "Cloud's Jaunt", type: 'bonus', resource: GIANT_RESOURCE, effect: { kind: 'teleport', rangeFt: 30, sight: true } }];
}

/** Görev K3: Goliath Stone's Endurance (hasarı 1d12 + CON azaltır) ve Storm's Thunder (60 ft, 1d8 Thunder) tepkileri. */
function lineageReactions(lineage: Lineage | undefined, conMod: number): ReactionSpec[] {
  if (lineage?.giant === 'stone') {
    return [{ id: 'species:goliath/stones-endurance', name: "Stone's Endurance", kind: 'reduce', dice: `1d12${conMod >= 0 ? '+' : ''}${conMod}`, resource: GIANT_RESOURCE }];
  }
  if (lineage?.giant === 'storm') {
    return [{ id: 'species:goliath/storms-thunder', name: "Storm's Thunder", kind: 'thunder', dice: '1d8', damageType: 'thunder', rangeFt: 60, resource: GIANT_RESOURCE }];
  }
  return [];
}

/** Türün nefesi (Dragonborn): zar karakter seviyesinden, hasar türü mirasın direncinden. */
function breathOf(sheet: CharacterSheet, conMod: number, proficiency: number): Partial<Combatant> {
  const b = getRace(sheet.raceId).breathWeapon;
  if (!b) return {};
  const dice = Object.entries(b.dice).filter(([l]) => sheet.level >= Number(l)).map(([, v]) => v).pop() ?? '1d10';
  const damageType = raceResistances(sheet)[0] ?? 'fire';
  return { breath: { srd: b.srd, resource: b.resource, save: b.save, dc: 8 + conMod + proficiency, dice, damageType, shapes: b.shapes } };
}

/** Uyuyan ejderhanın savaşçı kimliği. */
export const DRAGON_ID = 'ejderha';

export { characterTokenFile, monsterAvatar, sheetAvatar } from './avatar';

const armorStealthDisadvantage = (name: string): boolean =>
  armor.find((a) => a.name === name)?.stealthDisadvantage === true;

/**
 * Kuyruk 19 (SRD denetimi): sihirli eşyaların savaş parçaları (`itemEffects.ts`) temel savaşçıya eklenir: kalıcı
 * etkiler, isabet ekleri, silah ve büyü bonusu, yüklü büyüler (slotsuz, kaynak `item:<id>`).
 */
export function combatantFromSheet(
  sheet: CharacterSheet,
  opts: { id: string; ownerId: string; height?: Height; carryRule?: CarryRule; side?: Side },
): Combatant {
  const { bossProfili, ...plain } = sheet;
  // Görev MAHSER-YOL-A (164+): canavar tabanı (yalnız düşman ve geçerli profil).
  const v = defaultRuleVersion();
  const tp = opts.side === 'enemies' && v >= TABAN_VERSION && bossProfili?.canavarTabani && !bossProfilHatalari(bossProfili).length ? bossProfili.canavarTabani : undefined;
  if (tp) {
    const m = getMonster(tp.kimlik);
    const c = combatantFromSheetSide({ ...plain, tabanPuanlari: { ...m.abilities } }, opts);
    return withBossProfil({ ...withTaban(c, combatantFromMonster(m, { id: opts.id, kuralSurumu: v }), tp), side: 'enemies', ownerId: null }, bossProfili, v);
  }
  const c = combatantFromSheetSide(bossProfili ? plain : sheet, opts);
  // Görev DUSMAN-KAGIT-1: karakter kâğıdından düşman (Game Master'ın tarafı: sahibi yok, ölüm save'i yok, savaş sonu
  // karaktere yazılmaz). Varsayılan parti: savaşçı aynen.
  // Görev DUSMAN-KAGIT-2 (A): boss profili yalnız düşman tarafında (partide yok sayılır; savaşçı profilsiz kâğıtla aynı).
  // Görev ALT-SINIF-ESYA: oyuncu karakterinin eşya görünümü (yalnız çizim).
  return opts.side === 'enemies' ? withBossProfil({ ...c, side: 'enemies', ownerId: null }, bossProfili, defaultRuleVersion()) : { ...c, avatar: { ...c.avatar, esya: savasSahibi(sheet) } };
}

/**
 * Görev DUSMAN-KAGIT-1: karakter kâğıdından kurulan düşman mı (canavar kimliği yok; çağrı, masum ya da yönetilen değil;
 * seviyeli). Yapay zekâ ve Serüven XP'si için; savaşçıda ayrı alan yok.
 */
export const sheetFoe = (c: Combatant): boolean => c.side === 'enemies' && !c.monsterId && !c.summon && !c.civilian && !c.allegiance && c.level > 0;

function combatantFromSheetSide(
  raw: CharacterSheet,
  opts: { id: string; ownerId: string; height?: Height; carryRule?: CarryRule },
): Combatant {
  // Görev HARIS-ESYA (180+): Use Magic Device'ın dördüncü uyum hakkı; 179 ve altında kurulan savaşçıda sınır 3.
  // Görev KUSANMA (204+): büyülü silah, zırh ve kalkan kuşanılmış hâliyle; 203 ve altında eski bağ kuralı (`silahBagi`, giyilen zırha ek).
  const v0 = defaultRuleVersion();
  // Görev TAS-VE-DORT-YER (217+): dört taş yeri ve uyumsuz aile eşyaları; 216 ve altında eski konaklar ve uyum.
  const raw0 = v0 < DORT_YER_VERSION ? { ...raw, dortYerEski: true as const } : raw;
  // Görev KATALOG-GUC (218+): zırhta tam DEX, ek yuva ve sargıyla Unarmed Strike.
  const raw1 = v0 < KATALOG_GUC_VERSION ? { ...raw0, katalogEski: true as const } : raw0;
  const kus = v0 < KUSANMA_VERSION ? { ...raw1, kusanmaKapali: true as const } : kusanili(v0 < TEK_YUVA_VERSION ? { ...raw1, yuvaCift: true as const } : raw1);
  // Görev HEX-TAKIM (214+): kaynaşmış taş sayısına göre uyum bedeli; 213 ve altında her uyumlu eşya bir yuva.
  const kus1 = v0 < HEX_TAKIM_VERSION ? { ...kus, uyumBedelsiz: true as const } : kus;
  // Görev ALT-SINIF-ESYA (216+): Keskin Ezgi Öğretisi ve Keskinlik Disiplini'nin silah yetkinliği.
  const kus2 = v0 < SILAH_EGITIMI_VERSION ? { ...kus1, silahEgitimiEski: true as const } : kus1;
  // Görev GLARGIN-MIDE (229+): Aç El zar tablosu, Dans Koleji'nin silah yetkinliği ve Extra Attack'ı.
  const kus3 = v0 < MIDE_VERSION ? { ...kus2, uc229Eski: true as const } : kus2;
  const sheet = activeSheet(v0 < ESYA180_VERSION ? { ...kus3, uyumEski: true as const } : kus3);
  // Görev BOYUT-ALT-SINIF (193+): 7. seviyeden paladin kalıcı bir kademe büyür.
  const buyume = defaultRuleVersion() >= BOYUT3_VERSION ? sinifBuyumesi(classesOf(sheet)) : 0;
  const c = eldivenli(sheet, sargili(sheet, withSockets(sheet, ((): Combatant => {
    if (!isMultiSheet(sheet)) return combatantFromSheet0(sheet, opts);
    // Görev MC3: kural sürümü 104 ve altında çoklu sınıflı sayfa MC öncesi gibi (ilk sınıf + toplam seviye); 105+ büyü parçaları.
    if (defaultRuleVersion() < MC3_VERSION) { const { classes: _c, spellClass: _s, ...old } = sheet; return combatantFromSheet0({ ...old, yuvaKapali: true }, opts); }
    return mcCombatant(combatantFromSheet0(sheet, opts), sheet);
  })())));
  return buyume ? { ...c, kaliciBoy: buyume } : c;
}

/**
 * Görev KATALOG-GUC (218+): el ya da ayak sargısı (`Item.silahsizVurus`): silah satırı kalkar; Unarmed Strike ve bonus vuruşu eşyanın
 * zarıyla (Martial Arts zarı yüksekse o), Finesse, Light, büyülü bonus ve seçiliyse ustalıkla. Eşyaya bağlı taş ve güçler de ona geçer.
 */
function sargili(sheet: CharacterSheet, c0: Combatant): Combatant {
  if (sheet.katalogEski) return c0;
  return sheet.itemNames.reduce((c, n) => {
    const it = items.find((i) => i.name === n);
    const silah = it?.silahsizVurus ? c.weaponOptions.find((o) => o.weaponId?.endsWith(`#${it.id}`)) : undefined;
    if (!it?.silahsizVurus || !silah?.weaponId) return c;
    const zar = it.silahsizVurus.zar, kimlik = silah.weaponId;
    const etkin = effectItemNames(sheet).includes(n);
    const vurus = (o: AttackOption): AttackOption => {
      const kendi = /^\d+d\d+/.exec(o.damage)?.[0];
      const mod = Math.max(c.modifiers.str, c.modifiers.dex);
      const d = kendi && zarOrta(kendi) > zarOrta(zar) ? kendi : zar;
      return withWeaponBonus({ ...o, label: it.name, attackBonus: mod + c.proficiency, damage: mod === 0 ? d : `${d}${mod > 0 ? '+' : ''}${mod}`, abilityMod: mod,
        ability: c.modifiers.str >= c.modifiers.dex ? 'str' : 'dex', finesse: true, light: true,
        ...(silah.mastery ? { mastery: silah.mastery, weaponDamage: `${d}${it.bonus?.weapon && etkin ? `+${it.bonus.weapon}` : ''}`, masteryDc: 8 + mod + c.proficiency } : {}) }, etkin ? it.bonus?.weapon ?? 0 : 0);
    };
    return { ...c, weaponOptions: c.weaponOptions.filter((o) => o.weaponId !== kimlik).map((o) => (o.weaponId === 'unarmed-strike' ? vurus(o) : o)),
      ...(c.bonusStrike ? { bonusStrike: vurus(c.bonusStrike) } : {}),
      ...(c.itemHits ? { itemHits: c.itemHits.map((h) => (h.bound === kimlik ? { ...h, bound: 'unarmed-strike' } : h)) } : {}),
      ...(c.paket ? { paket: { ...c.paket, ozellikler: c.paket.ozellikler.map((f) => (f.silah === kimlik ? { ...f, silah: 'unarmed-strike' } : f)) } } : {}) };
  }, c0);
}
/** Görev ELDIVEN-AILESI (234+): etkin dövüş eldiveni (sınıf kilidi ve uyumu tutan; aynı anda bir tane). */
function eldivenli(sheet: CharacterSheet, c: Combatant): Combatant {
  if (defaultRuleVersion() < ELDIVEN_VERSION) return c;
  const it = activeItemNames(sheet).map((n) => items.find((i) => i.name === n)).find((i) => i?.eldiven);
  return it ? eldivenKur(c, it.bonus?.unarmed ?? 0, new Set(weaponSocketHits(sheet).map((h) => h.label)), withWeaponBonus) : c;
}
const zarOrta = (d: string): number => { const m = /^(\d+)d(\d+)/.exec(d); return m ? (Number(m[1]) * (Number(m[2]) + 1)) / 2 : 0; };

/** Görev KATALOG-GUC-TAM D: yuvadaki mühür taşlarının etkileri ve Hükümdar Vuruşu (yuva yoksa aynen). */
function withSockets(sheet: CharacterSheet, c: Combatant): Combatant {
  if (!sheet.yuvalar) return c;
  const sk = socketParts(sheet);
  // Görev SILAH-AILELERI (154+; plan §4.4): aile silah yuvasındaki taş bağlı silahın isabet eki (yalnız o silahla: `bound`, kritikte zar
  // iki kat: `rollDice` critical; Sv.3 turda bir). Büyü silahında (`buyuSilahi`) silahın kendi hasarı da taşın türüne döner (KANCA-122
  // `forceType`, savaş başında seçeneğe yazılır). Eşya etkin değilse (uyum sınırı, sınıf kilidi) ek yok. 153 ve altında ek yok.
  const active = defaultRuleVersion() >= SILAH_AILE_VERSION ? new Set(activeItemNames(sheet)) : null;
  const wh = active ? weaponSocketHits(sheet).filter((h) => h.duz || active.has(h.itemName)).flatMap((h) => {
    // Görev ELDIVEN-AILESI: eldivenin taşı 234'ten beri (233 ve altında kurulan savaşçıda yok).
    const eldiven = !!items.find((i) => i.name === h.itemName)?.eldiven;
    if (eldiven && defaultRuleVersion() < ELDIVEN_VERSION) return [];
    const bound = h.silah ?? boundWeaponId(sheet, h.itemName);
    const spellW = items.find((i) => i.name === h.itemName && i.aile && familySpellWeapon(i.aile));
    return [{ label: h.label, dice: h.dice, type: h.type, bound, ...(h.once ? { turdaBir: `tas:${h.family}` } : {}), ...(spellW ? { forceType: h.type } : {}), ...(eldiven ? { eldiven: true as const } : {}) }];
  }) : [];
  if (!sk.effects.length && !sk.hits.length && !wh.length) return c;
  // Görev BOSS-ESYA-KANCA (113): Hükümdar Vuruşu turda bir ve kaynaşmış taşların türünden seçilir (112 ve altı: her isabet, ilk taş).
  const hits = defaultRuleVersion() >= BOSS_ESYA113_VERSION ? sk.hits.map((h) => ({ ...h, turdaBir: `hukumdar:${h.label}`, ...(h.types.length > 1 ? { secim: h.types } : {}) })) : sk.hits;
  // METIN-DUZELT PR F (209+): 10 taşta seçilen türün direnci yok sayılır.
  const all = [...hits.map(({ types: _t, direncYokSay: d, ...h }) => ({ ...h, ...(d && defaultRuleVersion() >= METIN_DUZELT5_VERSION ? { direncYokSay: true as const } : {}) })), ...wh];
  return { ...c, effects: [...(c.effects ?? []), ...sk.effects.map((e) => ({ ...e, sourceId: c.id }) as unknown as ActiveEffect)],
    ...(all.length ? { itemHits: [...(c.itemHits ?? []), ...all] } : {}) };
}

function combatantFromSheet0(
  sheet: CharacterSheet,
  opts: { id: string; ownerId: string; height?: Height; carryRule?: CarryRule },
): Combatant {
  const c = combatantFromSheet0Items(sheet, opts);
  // Görev BOSS-ATOLYESI (A1, 124+): büyülü eşyanın bağlı olduğu silahlar (eşya kancası ya da bonusu olmasa da büyülü; 123 ve
  // altı savaşta `startBattle` çıkarır).
  // Görev YAKINDA-SIFIR Tur 5: zırh/tılsım yuvasındaki Mühür Taşı silaha bağlanmaz (`slotAllowsBind`).
  // Görev KUSANMA: büyüsüz Quarterstaff olarak kullanılan asa (SRD s. 204) büyülü silah sayılmaz.
  const magicW = [...new Set(activeItemNames(sheet).filter((n) => slotAllowsBind(sheet, n) && !buyusuzSilah(n)).map((n) => esyaSilahi(sheet, n)).filter((x): x is string => !!x))];
  return magicW.length ? { ...c, buyuluSilahlar: magicW } : c;
}

/**
 * Görev TAS-VE-DORT-YER: aile eşyasının `sinif` yeteneği kilidi açan sınıfın büyü yeteneğine çevrilir (asalar, Uçan Kılıç); küçük
 * asanın taşı büyü saldırısı isabetine turda bir ek hasar gücü olarak eklenir (217+).
 */
function aileGucleri(sheet: CharacterSheet, l: NonNullable<Combatant['paket']>['ozellikler']): NonNullable<Combatant['paket']>['ozellikler'] {
  const out = l.map((f) => (f.ilkeller.some((p) => p.yetenek === 'sinif')
    ? { ...f, ilkeller: f.ilkeller.map((p) => (p.yetenek === 'sinif' ? { ...p, yetenek: sinifYetenegi(sheet, items.find((i) => f.key.startsWith(`esya:${i.id}/`) || f.key === `esya:${i.id}`)) } : p)) } : f));
  const t = defaultRuleVersion() >= DORT_YER_VERSION && sheet.yuvalar ? odakTasi(sheet) : null;
  if (!t || !activeItemNames(sheet).includes(t.itemName)) return out;
  return [...out, { key: `esya:${t.family}-tas`, ad: t.label, ilkeller: [{ tur: 'ekHasar', tetik: 'isabet', zar: t.dice, hasarTuru: t.type, saldiri: 'buyu', turdaBir: true }] } as typeof l[number]];
}

function combatantFromSheet0Items(
  sheet: CharacterSheet,
  opts: { id: string; ownerId: string; height?: Height; carryRule?: CarryRule },
): Combatant {
  // Kuyruk AS1b: savaş sürümü < 71'de oluşan savaşçıda alt soy mekaniği kapalı (türetme `lineageEtki`).
  const c0 = combatantFromSheetBase(defaultRuleVersion() < ALT_SOY_VERSION ? { ...sheet, soyKapali: true } : sheet, opts);
  // Görev P7: eşya kancaları (eşyanın paket ilkelleri savaşçının paketine).
  // KANCA-122 (A1b): eşya özelliğine bağlı silah (122+ savaşta isabet ilkelleri yalnız onunla; `featWeaponOk`).
  // Görev YAKINDA-SIFIR Tur 5 (136+): Mühür Taşı yuvası (`sigilSlot.ts`): silah yuvasında bağlı silah, çerçeve taşınkiyle.
  // Görev METIN-DUZELT PR B (201+): Hex'in Paladin Zırhı'na ya da Koruyucu Ejderha Mührü'ne kaynaşmış taşların Boss Savaş Sanatı.
  const v201 = defaultRuleVersion() >= METIN_DUZELT2_VERSION;
  const taslar = sheet.yuvalar && v201 ? socketPowerNames(sheet) : [];
  const ib0 = itemBag([...activeItemNames(sheet), ...taslar], defaultRuleVersion(), (n) => {
    const bn = bindNameOf(sheet, n);
    return slotAllowsBind(sheet, n) ? esyaSilahi(sheet, bn) : undefined;
  }, (n) => muhurSlot(sheet, n));
  // TAS-VE-DORT-YER: gücü olmayan değneğin taşı da işler (eşya paketi boşsa yalnız taş).
  const gucler = aileGucleri(sheet, ib0?.bag.ozellikler ?? []);
  const ib = ib0 ? { ...ib0, bag: { ...ib0.bag, ozellikler: gucler } } : gucler.length ? { bag: { altSinif: 'esya', ozellikler: gucler }, resources: {} } : undefined;
  // METIN-DUZELT PR B (201+): sınıf kaynağını geri veren eşya gücü en çoğu bilir (`esya201.ts`).
  // METIN-DUZELT PR D (205+): `zirhsiz` koşulu alt sınıf paketi olmayan (3. seviyeden önce, ilkelsiz alt sınıf) karakterde de okunur.
  const zirhsiz = defaultRuleVersion() >= METIN_DUZELT4_VERSION && (!sheet.armorName || sheet.armorName === 'Zırhsız') ? { zirhsiz: true } : {};
  const c1 = ib ? { ...c0, paket: { ...mergeBags(c0.paket, v201 ? kaynakSinirlari(ib.bag, c0.resources) : ib.bag), ...zirhsiz }, resources: { ...c0.resources, ...ib.resources } } : c0;
  // Kurulumda okunan güçler (büyü DC'si, büyü, silah özelliği) savaşın sürümüyle: `surumMin`/`surumMax` ilkelleri `startBattle`'da süzülüyor.
  const kurBag = ib && bag155(ib.bag, defaultRuleVersion());
  // Görev YAKINDA-SIFIR (136+): eşya güçlerinin büyü DC'si / büyü saldırısı (`buyuGucu`; beceri ekleri süren etkiyle, `passiveBody`).
  const st = defaultRuleVersion() >= YAKINDA_VERSION && ib ? itemStat136(kurBag) : null;
  const wp = st ? weaponProps136(kurBag) : [];
  // Görev KUSANMA (204+): eşyanın özellikleri ve bonusu yan eldeki seçeneğe de (eskiden yalnız ana eldekine).
  const v204 = defaultRuleVersion() >= KUSANMA_VERSION;
  const yanEl = <T extends Combatant>(x: T, f: (o: AttackOption) => AttackOption): T => (v204 && x.offHandOption ? { ...x, offHandOption: f(x.offHandOption) } : x);
  const c2w = wp.length ? yanEl({ ...c1, weaponOptions: c1.weaponOptions.map((o) => withWeaponProps136(o, c1, wp)) }, (o) => withWeaponProps136(o, c1, wp)) : c1;
  // Görev BUMERANG PR 1 (147+): bumerang eşyasının bağlı silahının atış seçeneği (`bumerang` ilkeli).
  const bp = st && defaultRuleVersion() >= BUMERANG_VERSION ? bumerangProps(kurBag) : [];
  const c2b = bp.length ? { ...c2w, weaponOptions: c2w.weaponOptions.map((o) => withBumerang(o, bp)) } : c2w;
  // METIN-DUZELT PR B (201+): eşyanın bağlı silahında kartının yazdığı kalan özellikler (`Item.silahEk`).
  const se = v201 ? activeItemNames(sheet).flatMap((n) => { const ek = items.find((i) => i.name === n)?.silahEk; const w = ek ? esyaSilahi(sheet, n) : undefined; return ek && w ? [{ ...ek, silah: w }] : []; }) : [];
  const c2s = se.length ? { ...c2b, weaponOptions: c2b.weaponOptions.map((o) => withSilahEk(o, se)), ...(c2b.offHandOption ? { offHandOption: withSilahEk(c2b.offHandOption, se) } : {}) } : c2b;
  // Görev HEX-TAKIM (214+): iki formlu silah (`Item.ikiForm`): kılıç ve zincir satırları; şart koştuğu zırh etkin değilse kilitli.
  const c2a = defaultRuleVersion() < HEX_TAKIM_VERSION ? c2s : activeItemNames(sheet).reduce((x, n) => {
    const veri = items.find((i) => i.name === n)?.ikiForm;
    const silah = veri ? esyaSilahi(sheet, n) : undefined;
    const zirh = veri ? items.find((i) => i.id === veri.kilit) : undefined;
    if (!veri || !silah || !zirh) return x;
    const taslar = (socketedStones(sheet).find((y) => y.host.key === veri.kilit)?.stones ?? []).map((id) => stoneOf(id)?.tur ?? '');
    return ikiFormKur(x, { veri, silah, esya: n, zirh: zirh.katalog?.tr ?? zirh.name, kilitli: !activeItemNames(sheet).includes(zirh.name), taslar }, withWeaponBonus);
  }, c2s);
  // Tur 4 (`zarEtkisi.yanElDegistirici`): yan el saldırısının hasarına artı yetenek değiştiricisi (Two-Weapon Fighting yoksa).
  const c2 = st?.offhand && !featEffects(sheetFeats(sheet)).offhandModifier && c2a.offHandOption
    ? { ...c2a, offHandOption: withOffhandMod136(c2a.offHandOption) } : c2a;
  const c = !st ? c2 : {
    ...c2,
    ...(st.dc && c1.spellSaveDc !== null ? { spellSaveDc: c1.spellSaveDc + st.dc } : {}),
    ...(st.atk && c1.spellAttack !== null ? { spellAttack: c1.spellAttack + st.atk } : {}),
    // Eşya gücünün verdiği büyüler (`buyuVer`): bilinen büyülere (cantrip sınırsız; seviyeliler yuvayla).
    ...(itemSpells136(kurBag, c2.spellNames).length ? { spellNames: [...c2.spellNames, ...itemSpells136(kurBag, c2.spellNames)] } : {}),
  };
  // Görev KARAR104 (A10): silah eşyasının bağlı silahı (yalnız 104+ savaşta kullanılır: `k104Alt`, `k104` işareti).
  // Tur 5: yuvaya takılı taşın taban etkileri yalnız tılsım yuvasında (`effectItemNames`).
  const p = itemParts(effectItemNames(sheet), opts.id, (n) => esyaSilahi(sheet, n), defaultRuleVersion(), sheet.esyaDirenc);
  // Görev MORA-CUBBE-VE-DENGE 3b (118+): büyü saldırısı ve DC'si ayrı bonus (`bonus.spellAttack`/`spellDc`); en büyüğü geçerli.
  const odak = defaultRuleVersion() >= MORA_DENGE_VERSION;
  const spellAtk = Math.max(p.spellBonus, odak ? p.spellAttackBonus : 0);
  const spellDc = Math.max(p.spellBonus, odak ? p.spellDcBonus : 0);
  if (!p.effects.length && !p.hits.length && !p.weaponBonus && !spellAtk && !spellDc && !p.addSpells.length && !Object.keys(p.addResources).length && !p.traits.length && !p.fallReduction && !p.noStealthDis && !p.rangedReduce) return c;
  const newSpells = p.addSpells.filter((n) => !c.spellNames.includes(n));
  // METIN-DUZELT PR B (201+): eşyanın yüklü tepki büyüsü (Counterspell) yalnız eşyanın yüküyle; büyüyü bilen zaten kendi tepkisinden kullanıyor.
  const esyaTepkileri = v201 ? newSpells.flatMap((n) => { const s = spells.find((x) => x.name === n); return s?.mechanics.reaction && p.addFree[n] ? [{ ...(s.mechanics.reaction as ReactionMechanic), id: s.srd, name: s.name, spell: s.name, resource: p.addFree[n],
    ...(s.mechanics.save ? { save: s.mechanics.save } : {}), ...(s.rangeFt > 0 ? { rangeFt: s.rangeFt } : {}) } as ReactionSpec] : []; }) : [];
  return {
    ...c,
    ...(p.effects.length ? { effects: [...(c.effects ?? []), ...p.effects] } : {}),
    ...(p.hits.length ? { itemHits: p.hits } : {}),
    ...(p.traits.length ? { traits: [...new Set([...(c.traits ?? []), ...p.traits])], itemTraits: [...(c.itemTraits ?? []), ...p.traits.filter((t) => !(c.traits ?? []).includes(t))] } : {}),
    ...(p.fallReduction ? { fallReduction: Math.max(c.fallReduction ?? 0, p.fallReduction) } : {}),
    ...(p.noStealthDis ? { stealthDisadvantage: false } : {}),
    // Gloves of Missile Snaring: menzilli silah isabetine tepkiyle 1d10 + DEX azaltma.
    ...(p.rangedReduce ? { reactions: [...(c.reactions ?? []), { id: 'item:gloves-of-missile-snaring', name: 'Gloves of Missile Snaring', kind: 'reduce' as const, dice: `${p.rangedReduce}${c.modifiers.dex >= 0 ? '+' : ''}${c.modifiers.dex}`, ranged: true }] } : {}),
    ...(esyaTepkileri.length ? { reactions: [...(c.reactions ?? []), ...esyaTepkileri] } : {}),
    ...(Object.keys(p.casts).length ? { itemCasts: p.casts } : {}),
    ...(p.weaponBonus ? { weaponOptions: c.weaponOptions.map((o) => {
      if (o.weaponId === 'unarmed-strike') return o;
      const old = withWeaponBonus(o, p.weaponBonus);
      // Görev TE99 (99+, SRD 5.2.1 s. 209 "attack rolls and damage rolls made with this piece of magic ammunition"): cephane
      // bonusu yalnız cephaneli silaha; 99 seçeneği `te99Alt` (savaş başında sürüme göre seçilir).
      const n99 = o.ammo ? Math.max(p.weaponBonusNoAmmo, p.ammoBonus) : p.weaponBonusNoAmmo;
      const alt = n99 > 0 ? withWeaponBonus(o, n99) : o;
      // Görev KARAR104 (A10, 104+): silah eşyasının bonusu yalnız bağlı silaha (SRD "made with this magic weapon"); cephane TE99 gibi.
      const n104 = Math.max(p.looseBonus, p.boundBonus[o.weaponId ?? ''] ?? 0, o.ammo ? p.ammoBonus : 0);
      const k104 = n104 > 0 ? withWeaponBonus(o, n104) : o;
      const base = JSON.stringify(alt) === JSON.stringify(old) ? old : { ...old, te99Alt: alt };
      return JSON.stringify(k104) === JSON.stringify(base.te99Alt ?? base) ? base : { ...base, k104Alt: k104 };
    }), ...(v204 && c.offHandOption ? { offHandOption: withWeaponBonus(c.offHandOption, Math.max(p.looseBonus, p.boundBonus[c.offHandOption.weaponId ?? ''] ?? 0)) } : {}) } : {}),
    ...(spellDc && c.spellSaveDc !== null ? { spellSaveDc: c.spellSaveDc + spellDc } : {}),
    ...(spellAtk && c.spellAttack !== null ? { spellAttack: c.spellAttack + spellAtk } : {}),
    ...(p.addSpells.length ? {
      spellNames: [...c.spellNames, ...newSpells],
      ...(newSpells.length ? { itemOnlySpells: newSpells } : {}),
      resources: { ...c.resources, ...p.addResources },
      freeSpells: { ...p.addFree, ...(c.freeSpells ?? {}) },
      // Görev YAKINDA-SIFIR Tur 6 (136+): eşya büyüsünün yapım seviyesi ve yük bedeli (yalnız kaynağı eşya olan büyüde).
      ...itemCastParts(p, c),
    } : Object.keys(p.addResources).length ? { resources: { ...c.resources, ...p.addResources } } : {}),
  };
}

function itemCastParts(p: ItemParts, c: Combatant): Pick<Combatant, 'castLevels' | 'itemSpellCost'> {
  if (defaultRuleVersion() < YAKINDA_VERSION) return {};
  const own = (n: string) => c.freeSpells?.[n] === undefined;
  const lv = Object.entries(p.spellLevels).filter(([n]) => own(n));
  const cost = Object.entries(p.spellCosts).filter(([n]) => own(n));
  return { ...(lv.length ? { castLevels: { ...Object.fromEntries(lv), ...(c.castLevels ?? {}) } } : {}),
    ...(cost.length ? { itemSpellCost: Object.fromEntries(cost) } : {}) };
}

/** Büyülü silah bonusu (eşya: Weapon +N): saldırı ve hasar; silahın kendi büyüsü büyükse o kalır. */
function withWeaponBonus(o: AttackOption, n: number): AttackOption {
  const extra = Math.max(0, n - (o.enchant ?? 0));
  if (!extra) return o;
  const m = /^(.*?)([+-]\d+)?$/.exec(o.damage.replace(/\s/g, ''));
  const base = m?.[1] ?? o.damage;
  const bonus = Number(m?.[2] ?? 0) + extra;
  // Görev METIN-DUZELT PR B: sabit hasarlı silahta (Blowgun "1") bonus sayıya eklenir; "1+1" okunamıyor, her isabet hata veriyordu.
  if (/^\d+$/.test(base)) return { ...o, attackBonus: o.attackBonus + extra, damage: String(Number(base) + bonus), enchant: n };
  return { ...o, attackBonus: o.attackBonus + extra, damage: bonus === 0 ? base : `${base}${bonus > 0 ? '+' : ''}${bonus}`, enchant: n };
}

function combatantFromSheetBase(
  sheet: CharacterSheet,
  opts: { id: string; ownerId: string; height?: Height; carryRule?: CarryRule },
): Combatant {
  const d = deriveStats(sheet);
  // Görev K5: kademeli taşıma kuralında yük hızı düşürür, ağır yükte STR/DEX/CON d20 testleri ve saldırılar dezavantajlı.
  const carryRule = opts.carryRule ?? 'off';
  const load = carryLoad(sheet, carryRule);
  const heavy = heavilyLoaded(load.level, carryRule);
  // Görev K9d: eğitimsiz zırh (SRD 5.2.1 Armor Training): STR/DEX d20 testleri (saldırı, save, kontrol) dezavantajlı, büyü
  // yok. Kalkanın cezası yalnızca AC (`deriveStats`).
  const untrained = !sheet.zirhMuaf?.egitim && !armorProficient(sheet.classId, armor.find((a) => a.name === sheet.armorName)?.type, sheet.featureChoices, sheet);
  const standing: ActiveEffect[] = [
    ...(heavy ? [{ id: 'load:heavy', name: 'Ağır yüklü', sourceId: opts.id, attackDis: {}, saveDis: ['str', 'dex', 'con'], checkDis: ['str', 'dex', 'con'] } satisfies ActiveEffect] : []),
    ...soyEffects(sheet, opts.id),
    ...(defaultRuleVersion() >= ZEMIN225_VERSION ? yurtEtkisi(sheet.raceId, lineageOf(sheet)?.id, opts.id) : []),
    ...(untrained ? [{ id: 'armor:untrained', name: 'Eğitimsiz zırh', sourceId: opts.id, attackDis: { strDex: true }, saveDis: ['str', 'dex'], checkDis: ['str', 'dex'], noCast: true } satisfies ActiveEffect] : []),
  ];
  const race = getRace(sheet.raceId);
  const cls = getClass(sheet.classId);
  // Görev MC4 (kural sürümü 105; çoklu sınıflı sayfa buraya yalnız 105+ savaşta gelir): sınıf kiti, Invocation ve kaynaklar
  // her sınıfın kendi seviyesiyle birleşik (`mcImpl.ts`); sınıfa bağlı başka parçalar sınıf görünümünden (`views`).
  const multi = isMultiSheet(sheet);
  const views: CharacterSheet[] = multi ? classesOf(sheet).map((e) => ({ ...sheet, classes: undefined, classId: e.classId, level: e.level, subclassId: e.subclassId })) : [sheet];
  /** Özellik anahtarının sınıfının seviyesi (tek sınıfta karakter seviyesi). */
  const lvlOf = (key: string | undefined): number => (multi && key ? sheetClassLevel(sheet, keyClassOf(key)) : sheet.level);
  const kit = multi ? mcImpl().kit(sheet) : classKit(sheet.classId, sheet.level, sheet.subclassId, sheet.featureChoices, !!sheet.uc229Eski);
  // Görev WARLOCK: Eldritch Invocations (veriden).
  const inv = multi ? mcImpl().invocations(sheet) : invocationKit(sheet.classId, sheet.level, sheet.invocations);
  // Görev K3: soy (soy büyüleri, karanlık görüş, Giant Ancestry); kaynaklar soya göre.
  const lineage = lineageOf(sheet);
  // F1: feat kaynakları (Magic Initiate'in uzun dinlenmede bir kez slotsuz büyüsü) sınıf kaynaklarına eklenir.
  const resources = { ...burcKaynaklari(sheet, multi ? mcImpl().resources(sheet, d.modifiers, sheet.raceId, lineage?.id, d.scores)
    : classResources(sheet.classId, sheet.level, d.modifiers, sheet.raceId, lineage?.id, sheet.subclassId, d.scores)), ...featResources(sheet) };
  // Kaynakla slotsuz yapılan büyü her zaman hazır (Favored Enemy → Hunter's Mark).
  const freeSpells = Object.keys(resources).map((id) => resourceDef(id)?.freeSpell).filter((x): x is string => !!x);
  // Her zaman hazır büyüler (Divine Smite, yemin büyüleri; Görev P-Paladin) seçilenlere eklenir.
  // Unarmed Strike (Martial Arts geçerliyken; Görev P-Monk).
  const unarmed0 = unarmedStrikeOption(sheet);
  // K17 G2: Empowered Strikes: Unarmed Strike Bludgeoning ya da Force (hedefe göre etkili olan; Sacred Weapon kancası).
  const unarmed = unarmed0 && kit.traits.includes('empowered-strikes') ? { ...unarmed0, altDamageType: 'force' } : unarmed0;
  const known0 = [...(sheet.spellNames ?? []), ...kit.alwaysPrepared.filter((n) => !(sheet.spellNames ?? []).includes(n))];
  // Görev G1: Magic Initiate (geçmişten) büyüleri soy büyüleri gibi bilinenlere eklenir (slotsuz kullanım yok).
  const fromLineage = [...lineageSpells(sheet), ...magicInitiateSpells(sheet)];
  const known1 = [...known0, ...fromLineage.filter((n) => !known0.includes(n))];
  // Slotsuz büyüler (Invocation) bilinenlere eklenir.
  const known2 = [...known1, ...Object.keys(inv.atWill).filter((n) => !known1.includes(n))];
  // Kuyruk 19: Pact of the Tome ritüelleri (her zaman hazır).
  const known3 = [...known2, ...inv.rituals.filter((n) => !known2.includes(n))];
  // Kuyruk 19 (görev 3): Mystic Arcanum gibi bütün sınıf listesinden seçilen büyüler (seçilmezse savaşta işe yarayan ilk).
  const known4 = [...known3, ...views.flatMap(arcanumPicks).filter((n, i, a) => !known3.includes(n) && a.indexOf(n) === i)];
  // Görev B93: kitaptan seçilen her zaman hazır büyüler (Spell Mastery, Signature Spells; `spellPicks[].fromBook`).
  const known5 = [...known4, ...views.flatMap(bookPicks).filter((n, i, a) => !known4.includes(n) && a.indexOf(n) === i)];
  // Görev B93: Ritual Adept: kitaptaki SRD ritüel büyüleri hazırlanmadan, yalnız ritüel olarak (`ritualOnly`).
  const ritualOnly = views.some((v) => gainedFeatures(v.classId, v.level, v.subclassId).some((f) => f.mechanic?.ritualFromBook))
    ? (sheet.spellbook ?? []).filter((n) => !known5.includes(n) && srdRitual(n)) : [];
  const known = [...known5, ...ritualOnly];
  // Soy büyülerinin yeteneği (SRD: INT, WIS ya da CHA, soy seçilirken): büyücü sınıfta sınıfın yeteneği, değilse en
  // yükseği (yaklaşık; DECISIONS.md, Görev K3).
  // Görev TE99 (SRD 5.2.1 s. 85–86 "choose the ability when you select the lineage"): oyuncunun seçtiği yetenek (`lineageAbility`).
  const castAbility = cls.casting?.ability
    ?? (fromLineage.length > 0 ? sheet.lineageAbility ?? (['int', 'wis', 'cha'] as const).reduce((a, b) => (d.modifiers[b] > d.modifiers[a] ? b : a)) : null);
  const castMod = castAbility ? d.modifiers[castAbility] : 0;
  return {
    id: opts.id,
    name: sheet.name,
    avatar: sheetAvatar(sheet),
    raceId: sheet.raceId,
    ...(lineage ? { lineageId: lineage.id } : {}),
    ...(sheet.backgroundId ? { backgroundId: sheet.backgroundId } : {}),
    ...(lineage?.giant ? { giant: lineage.giant } : {}),
    side: 'party',
    ownerId: opts.ownerId,
    ac: d.ac,
    // Görev TE99: AC'nin taban dışı parçaları (kalkan, feat, eşya, alt soy): Mage Armor tabanı bunları yutmaz.
    ...((): Partial<Combatant> => { const x = d.acParts.filter((p) => p.kind === 'shield' || p.kind === 'feat' || p.kind === 'item').reduce((n, p) => n + p.value, 0); return x ? { acExtra: x } : {}; })(),
    hp: d.maxHp,
    maxHp: d.maxHp,
    speed: Math.max(0, d.speed - carrySpeedPenalty(load.level, carryRule)),
    // Kuyruk KQ3 NA1: nesne taşıma kapasitesi (boyut ve Powerful Build dahil) ve kendi yükü.
    carryCapLb: load.capacity, carryUsedLb: load.weight,
    ...(load.level !== 'ok' ? { load: load.level } : {}),
    ...((): Partial<Combatant> => {
      // Görev WARLOCK: savaştan önce yapılmış sayılan büyü (Armor of Shadows: zırhsızsa Mage Armor; 8 saat).
      const pre: ActiveEffect[] = inv.preCast.flatMap((n) => {
        const fx = spells.find((s) => s.name === n)?.mechanics.effect;
        if (!fx?.acMin || armor.find((a) => a.name === sheet.armorName)?.type !== 'none') return [];
        const ac = fx.acMin === 'mageArmor' ? 13 + d.modifiers.dex : fx.acMin;
        // Görev TE99: taban AC (`acBase`; 99+ kalkan/eşya üstüne eklenir), 98 ve altı `acMin`.
        return [{ id: `invocation:${n}`, name: n, sourceId: opts.id, acMin: ac, ...(fx.acMin === 'mageArmor' ? { acBase: ac } : {}) } satisfies ActiveEffect];
      });
      const all = [...standing, ...pre];
      return all.length > 0 ? { effects: all } : {};
    })(),
    initiativeBonus: d.initiative,
    initiative: 0,
    height: opts.height ?? 0,
    pos: null,
    movementUsed: 0,
    fly: 0,
    strScore: d.scores.str,
    dexScore: d.scores.dex,
    run: null,
    hidden: null,
    stealthDisadvantage: armorStealthDisadvantage(sheet.armorName),
    heavyArmor: armor.find((a) => a.name === sheet.armorName)?.type === 'heavy',
    // Kuyruk AS1b: orta zırh (Kanat Süzülüşü kullanılamaz).
    ...(armor.find((a) => a.name === sheet.armorName)?.type === 'medium' ? { mediumArmor: true as const } : {}),
    // Kuyruk A6: zırh giyiyor (Mage Armor zırhlıya yapılamaz).
    ...((armor.find((a) => a.name === sheet.armorName)?.type ?? 'none') !== 'none' ? { armored: true } : {}),
    // Kuyruk S2: metal zırh (Heat Metal; zırh verisinde `metal`).
    ...((armor.find((a) => a.name === sheet.armorName) as { metal?: boolean } | undefined)?.metal ? { metalArmor: true } : {}),
    ...(sheet.shield ? { shieldHeld: true } : {}),
    ...((l) => (l.length ? { giyilen: l } : {}))(sheet.kusanmaKapali ? [] : kusanmaSatirlari(sheet).ustunde.filter((x) => x.tur !== 'silah' && x.it).map((x) => ({ id: x.id, ad: x.gorunen }))),
    // KARAR101: kalkanın AC katkısı (tak/çıkar komutu; yalnız 101+ savaşta okunur).
    ...(d.shieldAc ? { shieldAc: d.shieldAc } : {}),
    // Devil's Sight (Görev WARLOCK): 120 ft (büyülü karanlık dahil; `maprules.canSee`).
    darkvision: inv.traits.includes('devils-sight') ? Math.max(120, raceDarkvision(sheet)) : raceDarkvision(sheet),
    civilian: false,
    mapStatus: FRESH_MAP_STATUS,
    economy: FRESH_ECONOMY,
    attacksPerAction: kit.attacksPerAction,
    // K13: Thirsting Blade yalnızca pact silahıyla (`economy.actionAttacks`).
    ...(inv.attacks > kit.attacksPerAction ? { pactAttacks: inv.attacks } : {}),
    // Kuyruk 19: savaşta HP zarı harcayan özellik (Lifedrinker) varsa HP zarı havuzu (dinlenme durumu `withStatus` ile).
    // Görev MC4: çoklu sınıfta zar türü başına havuz (`hitDice.pool`; harcama büyük zardan).
    ...(inv.traits.includes('lifedrinker') ? { hitDice: multi ? mcImpl().battleHitDice(sheet) : { die: cls.hitDie, left: sheet.level } } : {}),
    // Kuyruk 19: Witch Sight (SRD 5.2.1): 30 ft Truesight.
    ...(inv.traits.includes('witch-sight') ? { senses: { truesight: 30 } } : {}),
    bonusActions: kit.bonusActions,
    conditions: [],
    modifiers: d.modifiers,
    // Kuyruk 39: Aura of Protection (Paladin 6; kısmi): kendi save'lerine CHA değiştiricisi (en az +1).
    saves: kit.traits.includes('aura-of-protection') ? Object.fromEntries(Object.entries(d.saves).map(([k, v]) => [k, v + Math.max(1, d.modifiers.cha)])) as typeof d.saves : d.saves,
    // Görev WS92: eşyalardan gelen kurtarma eki (Wild Shape biçiminde eşya kaynaşır: biçimde düşülür).
    ...(d.itemSaveBonus ? { itemSaveBonus: d.itemSaveBonus } : {}),
    skills: d.skills,
    // Görev BECERI-SRD (144+): alt soy ekiyle `skills`'e girmiş yetkinsiz beceriler (143 ve altı savaşta `startBattle` siler).
    ...(d.soySkills?.length ? { nonProfSkills: d.soySkills } : {}),
    // Görev TE99: alet yetkinliği (sınıf ve geçmiş verisinden; Thieves' Tools kilit açma).
    ...((): Partial<Combatant> => { const t = [...new Set([...(multi ? mcImpl().tools(sheet) : cls.tools ?? []), ...(backgroundById(sheet.backgroundId)?.toolId ? [backgroundById(sheet.backgroundId)!.toolId!] : [])])]; return t.length ? { toolProfs: t } : {}; })(),
    ...(d.jack ? { jack: d.jack } : {}),
    // Görev DRUID: bilinen Wild Shape biçimleri (seçilmediyse uygun bütün biçimler).
    ...(sheet.wildShapeForms?.length ? { wildShapeForms: sheet.wildShapeForms } : {}),
    climbMod: Math.max(skillBonus(d, 'athletics'), skillBonus(d, 'acrobatics')),
    spellSlots: d.spellSlots,
    ...(d.spellSlots.some((n) => n > 0) ? { yuvaTam: [...d.spellSlots] } : {}),
    resistances: [...new Set([...raceResistances(sheet), ...kit.resist])],
    immunities: [],
    vulnerabilities: [],
    packTactics: false,
    level: sheet.level,
    spellMod: castMod,
    spellSaveDc: d.spellSaveDc ?? (castAbility ? 8 + d.proficiency + castMod : null),
    spellAttack: d.spellAttack ?? (castAbility ? d.proficiency + castMod : null),
    // Kuyruk 19: Wild Companion Find Familiar'ı bilinen büyülere ekler (yalnızca oradan biliniyorsa ritüel yapılamaz: `wild-companion-only`).
    spellNames: [...known, ...freeSpells.filter((n) => !known.includes(n)), ...(kit.traits.includes('wild-companion') && !known.includes('Find Familiar') && !freeSpells.includes('Find Familiar') ? ['Find Familiar'] : [])],
    // Kuyruk 43: savaşta kullanılabilen sarf eşyaları (seçilen her iksir bir adet).
    ...((): Partial<Combatant> => {
      const own = (sheet.itemNames ?? []).map((n) => items.find((i) => i.name === n)).filter((i) => i?.use);
      return own.length ? { consumables: Object.fromEntries(own.map((i) => [i!.id, 1])) } : {};
    })(),
    // Görev KATALOG-GUC-TAM (109): taşınan katalog eşyaları ve zırh yuvasına takılı mühür taşları (Seal Pull, Armor's Betrayal; yalnız veri).
    ...((): Partial<Combatant> => {
      const carried = [...new Set([...(sheet.itemNames ?? []).map((n) => items.find((i) => i.name === n)).filter((i) => i?.kaynak === 'katalog-1').map((i) => i!.id),
        ...Object.values(sheet.yuvalar ?? {}).flat()])];
      return carried.length ? { carried } : {};
    })(),
    ...((): Partial<Combatant> => {
      // Kuyruk 41b: Divine Intervention gibi listeli kaynak, bilinen uygun büyülere slotsuz kullanım bağlar (feat önce).
      const free = { ...featFreeSpells(sheet) };
      // Görev B94: `alwaysPreparedOnly` listede her zaman hazır olmayan eşleşmeler (93 ve altı savaşta geri eklenir).
      const legacy: Record<string, string> = {};
      for (const id of Object.keys(resources)) {
        const list = resourceDef(id)?.freeSpellList;
        if (!list) continue;
        const taken: Record<number, number> = {};
        // Kuyruk 19: oluşturucuda seçilen büyüler (Spell Mastery, Signature Spells) önce; seçilmeyen seviyede ilk bilinen.
        const feat = resourceDef(id)?.feature;
        // Görev B93: `pickSlot`: kaynak yalnız o yuvadaki seçime (Signature Spells: her büyüye ayrı kullanım).
        const slot = resourceDef(id)?.pickSlot;
        const picks = Object.entries(sheet.featureChoices ?? {}).filter(([k]) => typeof feat === 'string' && (slot ? k === `${feat}/${slot}` : k.startsWith(`${feat}/`))).map(([, v]) => v);
        const pickedLevels = new Set(picks.map((n) => spells.find((x) => x.name === n)?.level));
        for (const n of [...picks.filter((x) => known.includes(x)), ...known.filter((x) => !pickedLevels.has(spells.find((y) => y.name === x)?.level))]) {
          const sp = spells.find((x) => x.name === n);
          if (sp && (!list.castingTime || sp.castingTime === list.castingTime) && ((sp.level >= (list.minLevel ?? 1) && sp.level <= list.maxLevel && sp.castingTime !== 'reaction'
            && (list.names ? list.names.includes(sp.name) : sp.classes.some((c) => list.classes.includes(c)))) || list.extraNames?.includes(sp.name))) {
            // Kuyruk 18 H3: `perLevel` (Spell Mastery 1, Signature Spells 2): seviye başına ilk N bilinen büyü.
            if (list.perLevel !== undefined && (taken[sp.level] ?? 0) >= list.perLevel) continue;
            if (list.alwaysPreparedOnly && !kit.alwaysPrepared.includes(sp.name)) { if (free[n] === undefined && legacy[n] === undefined) legacy[n] = id; continue; }
            if (free[n] === undefined) { free[n] = id; taken[sp.level] = (taken[sp.level] ?? 0) + 1; }
          }
        }
      }
      return { ...(Object.keys(free).length ? { freeSpells: free } : {}), ...(Object.keys(legacy).length ? { freeSpellsPre94: legacy } : {}) };
    })(),
    // F1: Magic Initiate büyüleri feat'in yeteneğiyle (sınıf büyüsü olarak da biliniyorsa sınıfınki geçerli).
    ...((): Partial<Combatant> => {
      const own = new Set([...(sheet.spellNames ?? []), ...kit.alwaysPrepared]);
      // Görev TE99: seçilen soy büyüsü yeteneği (büyücü sınıfta da; sınıf listesinde bilinen büyü sınıfınkiyle).
      const la = sheet.lineageAbility;
      const lin: Record<string, 'int' | 'wis' | 'cha'> = la ? Object.fromEntries(lineageSpells(sheet).map((n) => [n, la])) : {};
      const stats = Object.fromEntries(Object.entries({ ...lin, ...magicInitiateAbilities(sheet) }).filter(([n]) => !own.has(n))
        .map(([n, ab]) => [n, { dc: 8 + d.proficiency + d.modifiers[ab], attack: d.proficiency + d.modifiers[ab] }]));
      return Object.keys(stats).length ? { spellStats: stats } : {};
    })(),
    ...(ritualOnly.length ? { ritualOnly } : {}),
    casterTag: `${race.name} ${cls.name}`.toLowerCase(),
    attacks: [],
    multiattack: false,
    undeadFortitude: false,
    regeneration: 0,
    rechargeUsed: [],
    regenBlocked: false,
    regenPending: false,
    life: 'alive',
    deathSaves: { successes: 0, failures: 0 },
    weaponOptions: [...(sheet.weapons ?? []).flatMap((w) => weaponAttackOptions(sheet, w.name, w.enchant ?? 0, w)), ...(defaultRuleVersion() >= METIN_DUZELT7_VERSION ? kalkanSilahlari(sheet, activeItemNames(sheet)) : []), ...(unarmed ? [unarmed] : [])],
    // Yan el (Light ek saldırısı; Görev P1): Nick'li yan el silahıyla Attack eyleminin içinde.
    ...((): Partial<Combatant> => {
      const off = offHandAttackOption(sheet);
      return off ? { offHandOption: off, ...(off.weaponId && weaponMasteryId(silahTabani(off.weaponId)) === 'nick' && activeMasteries(sheet).has(silahTabani(off.weaponId)) ? { nickOffhand: true } : {}) } : {};
    })(),
    concentration: null,
    // Kuyruk P12: sayaç kaynağı (`depot`) durumsuz savaşçıda başlangıç değerinde (üst sınır `resourceCaps`).
    ...(resources.imzaMide ? { mideEnCok: resources.imzaMide } : {}),
    resources: depotStart({ ...resources, ...boonResources(featEffects(sheetFeats(sheet)).traits) }),
    // Kuyruk 19 (SRD Ammunition): taşınan cephaneli silahların türü başına 20 (sadak/kese).
    ...((): Partial<Combatant> => {
      const types = [...new Set((sheet.weapons ?? []).map((w) => weapons.find((x) => x.name === w.name)?.ammo).filter((x): x is string => !!x))];
      return types.length ? { ammo: Object.fromEntries(types.map((t) => [t, 20])) } : {};
    })(),
    // Kuyruk 19: kaynak tavanları (Persistent Rage, Perfect Focus gibi "yeniden doldur" etkileri).
    resourceCaps: { ...resources },
    sneakAttackDice: kit.sneakAttackDice,
    // Barbarian (veriden): Rage, Danger Sense, Reckless Attack, Frenzy, Primal Knowledge.
    ...(kit.rage ? { rageDamage: kit.rage.damage, rageResist: kit.rage.resist, rageStrAdvantage: kit.rage.strAdvantage, rage: null } : {}),
    ...(kit.saveAdvantages.length > 0 ? { saveAdvantage: kit.saveAdvantages } : {}),
    ...(kit.reckless ? { canReckless: true } : {}),
    ...(kit.frenzy ? { frenzy: true } : {}),
    ...(kit.primalSkills.length > 0 ? { primalSkills: kit.primalSkills as Skill[] } : {}),
    // Savaşta kullanılan sınıf özellikleri (Lay On Hands, Sacred Weapon; veriden).
    ...((): Partial<Combatant> => { const f = [...kit.usable, ...lineageFeatures(lineage), ...soyFeatures(sheet, d.speed), ...celestialFeatures(sheet.raceId, sheet.level, sheet.celestialAwakening), ...views.flatMap(karadulFeatures), ...views.flatMap(imzaFeatures), ...boonFeatures(featEffects(sheetFeats(sheet)).traits)]; return f.length > 0 ? { features: f } : {}; })(),
    // Kuyruk K50: imza alt sınıfı (pasifler ve saldırı kancası; kural kapalıysa `withImza` etkisiz bırakır).
    ...((): Partial<Combatant> => { const v = views.find((x) => isImza(x.subclassId) && x.level >= 3); return v ? { imza: imzaId(v.subclassId) as string } : {}; })(),
    // Görev ASTROLOG-BURC: seçili burç (230 ve altı savaşta `burcBaslat` siler).
    ...((): Partial<Combatant> => { const b = sheetBurc(sheet); return b ? { burc: b } : {}; })(),
    // Görev P0: ek paket ilkelleri ve yaratıkları (veri savaşçıda; düğmeler/pasifler `withPaket`).
    // Görev MC4: çoklu sınıfta her sınıfın paket alt sınıfı kendi seviyesiyle (torbalar birleşir).
    ...((): Partial<Combatant> => { const bag = views.map((v) => paketBag(v)).reduce<PaketBag | undefined>((a, b) => (a && b ? mergeBags(a, b) : a ?? b), undefined); return bag ? { paket: bag } : {}; })(),
    // Kuyruk 19 (Irresistible Offense): artırılan skor (Overwhelming Strike).
    ...((): Partial<Combatant> => {
      const adv = (sheet.advancements ?? []).find((a) => a.featId === 'boon-of-irresistible-offense');
      if (!adv) return {};
      const ab = (Object.keys(adv.abilities ?? {})[0] ?? 'str') as 'str' | 'dex';
      return { boonScore: d.scores[ab] ?? 20 };
    })(),
    // Monk (Görev P-Monk; veriden): bonus Unarmed Strike, Focus eylemleri, Uncanny Metabolism, Deflect Attacks,
    // Slow Fall, Stunning Strike, Open Hand Technique.
    ...(unarmed && hasBonusUnarmed(sheet) ? { bonusStrike: unarmed } : {}),
    ...(kit.focusActions.length > 0 ? { focusActions: kit.focusActions } : {}),
    ...(kit.metabolism ? { metabolism: { ...kit.metabolism, max: resources[kit.metabolism.refill] ?? 0 } } : {}),
    ...(kit.deflect ? { deflect: {
      dice: kit.deflect.dice, bonus: d.modifiers.dex + lvlOf(kit.features.find((f) => f.mechanic?.deflect)?.key), types: kit.deflect.types,
      // Geri yöneltme: Focus, iki Martial Arts zarı + DEX, DEX save (DC 8 + WIS + yetkinlik; Monk DC'si).
      ...(kit.deflect.redirect && kit.martialArts ? { redirect: {
        resource: kit.deflect.redirect.resource, save: kit.deflect.redirect.save,
        dice: `${kit.deflect.redirect.dieCount}d${kit.martialArts.die.split('d')[1] ?? '6'}`, dc: 8 + d.modifiers.wis + d.proficiency,
      } } : {}),
    } } : {}),
    ...(kit.fallReduction > 0 ? { fallReduction: kit.fallReduction } : {}),
    ...(kit.stunning ? { stunning: { resource: kit.stunning.resource, save: kit.stunning.save, dc: 8 + d.modifiers[kit.stunning.dcAbility] + d.proficiency, condition: kit.stunning.condition } } : {}),
    ...(kit.openHand.length > 0 ? { openHand: kit.openHand } : {}),
    // K11: sınıf büyüsü olarak seçilenler (sınıfın SRD listesinde; Innate Sorcery yalnızca bunlara).
    ...((): Partial<Combatant> => {
      // Görev MC4: çoklu sınıfta Innate Sorcery'yi veren sınıfın büyüleri (büyünün sınıf bağıyla, MC3 `spellClassOf`).
      const innateCls = multi ? keyClassOf(kit.features.find((f) => f.key.endsWith(':innate-sorcery'))?.key ?? '') : sheet.classId;
      const code = multi ? (innateCls ? getClass(innateCls).spellCode : undefined) : cls.spellCode;
      const bound = multi ? mcImpl().spellClassMap(sheet) : {};
      const own = code ? (sheet.spellNames ?? []).filter((n) => spells.find((x) => x.name === n)?.classes.includes(code) && (!multi || bound[n] === innateCls)) : [];
      // Görev B93 (SRD 5.2.1 s. 65; kullanıcı onayı, K11 sapması kalktı): sınıf/alt sınıf özelliğinin her zaman hazır
      // büyüleri (Draconic Spells) Sorcerer büyüsü sayılır; Innate Sorcery sürüm 93+'da bunlara da (`classSpellsAlways`).
      const always = code ? kit.alwaysPrepared.filter((n) => !own.includes(n)) : [];
      return { ...(own.length ? { classSpells: own } : {}), ...(own.length && always.length ? { classSpellsAlways: always } : {}) };
    })(),
    // Görev SORCERER: seçilen Metamagic seçenekleri ve bedelleri; Font of Magic puan tavanı.
    ...((): Partial<Combatant> => {
      const mm = kit.metamagic;
      const chosen = mm ? (sheet.metamagic ?? []).filter((id) => mm.costs[id] !== undefined).slice(0, mm.count) : [];
      const cap = Object.fromEntries(Object.entries(resources).filter(([id]) => resourceDef(id)?.cap));
      return { ...(chosen.length ? { metamagic: Object.fromEntries(chosen.map((id) => [id, (mm as NonNullable<typeof mm>).costs[id] as number])) } : {}),
        ...(Object.keys(cap).length ? { resourceCap: cap } : {}) };
    })(),
    // Tepkiler (Görev R1): sınıf özellikleri ve tepki büyüleri; fırsat saldırısı herkeste.
    ...((): Partial<Combatant> => { const r = [...sheetReactions(kit, known), ...lineageReactions(lineage, d.modifiers.con)]; return r.length ? { reactions: r } : {}; })(),
    sneakTurn: null,
    size: race.sizes.includes('M') ? 'M' : 'S',
    proficiency: d.proficiency,
    // Dragonborn Breath Weapon (Görev R4; data/races.json): miras direnci hasar türü, DC 8 + CON + yetkinlik.
    ...breathOf(sheet, d.modifiers.con, d.proficiency),
    // Görev F: pasif özellik işaretleri ve kritik eşiği (veriden).
    ...((): Partial<Combatant> => { const t = [...new Set([...kit.traits, ...inv.traits, ...featEffects(sheetFeats(sheet)).traits,
      // Kuyruk 19: Poisoner's Kit taşıyan (Cunning Strike: Poison).
      ...((sheet.itemNames ?? []).includes("Poisoner's Kit") ? ['poisoners-kit'] : []),
      ...(kit.traits.includes('wild-companion') && !known.includes('Find Familiar') && !freeSpells.includes('Find Familiar') ? ['wild-companion-only'] : [])])]; return t.length > 0 ? { traits: t } : {}; })(),
    // Görev WARLOCK: slotsuz büyüler ve cantrip değişiklikleri (Agonizing, Repelling, Spear).
    ...(Object.keys(inv.atWill).length ? { atWill: inv.atWill } : {}),
    ...(Object.keys(inv.cantripMods).length ? { cantripMods: inv.cantripMods } : {}),
    ...(kit.critOn < 20 ? { critOn: kit.critOn } : {}),
    ...(kit.extraBonus > 0 ? { extraBonus: kit.extraBonus } : {}),
  };
}

/** Canavarın yetkinlik bonusu CR'den (SRD 5.2.1): 0–4: +2, 5–8: +3, 9–12: +4, 13–16: +5, ... */
export function crProficiency(cr: string): number {
  const n = cr.includes('/') ? 0 : Number(cr);
  return Number.isFinite(n) ? 2 + Math.floor(Math.max(0, n - 1) / 4) : 2;
}

/** Kuyruk K73c: canavarın kazma hızı (ft; verinin "Hız: Burrow N ft" notundan) ya da 0. */
export function monsterBurrowFt(monster: Pick<Monster, 'unsupported'>): number {
  for (const u of monster.unsupported ?? []) {
    const m = /^Hız:.*\bBurrow (\d+) ft/.exec(u);
    if (m) return Number(m[1]);
  }
  return 0;
}

export function combatantFromMonster(
  monster0: Monster,
  /** Görev D1: `kuralSurumu` (yoksa yeni savaşın sürümü `defaultRuleVersion()`): < 86'da SRD düzeltmesi öncesi veri. */
  opts: { id: string; name?: string; height?: Height; kuralSurumu?: number },
): Combatant {
  const v = opts.kuralSurumu ?? defaultRuleVersion();
  // Görev MONSTER-BOSS-DENGE (120): 119 ve altında değişen katalog bosslarının eski kaydı.
  const monster = monsterAt(bossDengeMonster(gemTamMonster(gemTam3Monster(gemTam2Monster(monster0, v), v), v), v), v);
  // KATALOG-1 F: özgün katalog canavarında (SRD tablosunda yok) tür ve yüzme hızı kendi kaydından.
  const type = creatureTypeAt(monster.id, v) ?? monster.creatureType;
  const swimFt = swimSpeedAt(monster.id, v) ?? monster.swim;
  const mods = {} as Scores;
  for (const a of ABILITIES) mods[a as Ability] = abilityModifier(monster.abilities[a]);
  const who = { skills: monster.skills ?? {}, modifiers: mods };
  const relentless = !!monster.ozel?.relentless && v >= Math.max(KANCA122_VERSION, monster.ozel.surum ?? 0);
  // Görev BOSS-ATOLYESI (B, 124+): Game Master'ın kayıtlı canavarı şablonun kimliğiyle savaşır (şablonun yetenek/tepki/efsanevi/
  // büyü/ek verisi); değerler kaydın kendisinden (kopya: savaş kaydı kayıtlı canavardan bağımsız). 123 ve altı: kendi kimliği.
  const sablon = v >= BOSS_ATOLYE_VERSION && monster.sablon ? monster.sablon : undefined;
  const kayit: Combatant = {
    id: opts.id,
    monsterId: sablon ?? monster.id,
    ...(sablon ? { ozel: { id: monster.id, kapali: [...(monster.kapali ?? [])], notlar: [...(monster.unsupported ?? [])] } } : {}),
    ...(monster.egitimli ? { egitimli: true as const } : {}),
    // SRD yaratık türü (Divine Smite, Protection from Evil and Good; data/canavar-turleri.json; Görev D1: sürüme göre).
    ...(type ? { creatureType: type } : {}),
    name: opts.name ?? monster.name,
    avatar: monsterAvatar(monster),
    side: 'enemies',
    ownerId: null,
    ac: monster.ac,
    hp: monster.hp,
    maxHp: monster.hp,
    speed: monster.speed,
    ...(swimFt ? { swimFt } : {}),
    // KAPSAM103 (103+; SRD 5.2.1 stat bloğu "Initiative +X"): canavarın inisiyatifi stat bloğundan (yetkinlik/özellik dahil);
    // alan yoksa (özel canavar) ya da eski savaşta DEX değiştiricisi.
    initiativeBonus: v >= KAPSAM103_VERSION && monster.initiative !== undefined ? monster.initiative : mods.dex,
    initiative: 0,
    height: opts.height ?? 0,
    pos: null,
    movementUsed: 0,
    fly: monster.fly ?? 0,
    strScore: monster.abilities.str,
    run: null,
    hidden: null,
    stealthDisadvantage: false,
    heavyArmor: false,
    darkvision: monster.darkvision ?? 0,
    civilian: false,
    mapStatus: FRESH_MAP_STATUS,
    economy: FRESH_ECONOMY,
    attacksPerAction: 1,
    bonusActions: monster.bonusActions ?? [],
    conditions: [],
    modifiers: mods,
    saves: { ...mods, ...monster.saves },
    skills: { ...monster.skills },
    climbMod: Math.max(skillBonus(who, 'athletics'), skillBonus(who, 'acrobatics')),
    spellSlots: [0, 0, 0, 0, 0, 0, 0, 0, 0],
    resistances: monster.resistances ?? [],
    immunities: monster.immunities ?? [],
    vulnerabilities: monster.vulnerabilities ?? [],
    packTactics: monster.packTactics ?? false,
    // Görev KATALOG-F0 (107+): yarı can fazı bloğu (kopya; replay veri dosyasından bağımsız).
    ...(monster.faz2 && v >= Math.max(FAZ2_VERSION, monster.faz2.surum ?? 0) ? { faz2: faz2Kopya(monster.faz2, v) } : {}),
    // Görev BOSS-ATOLYESI (124+): sıralı fazlar (görseller çözülür) ve iki savunma (kopya; replay veri dosyasından bağımsız).
    ...(v >= BOSS_ATOLYE_VERSION ? bossGuardsOf(monster) : {}),
    ...(monsterPhase(monster.traits) ? { phase: monsterPhase(monster.traits) } : {}),
    // Kuyruk 19: özel duyular (SRD; verideki "Duyu: Blindsight 30 ft…" notundan): görüş kuralları ve yapay zekâ.
    ...(monsterSenses(monster) ? { senses: monsterSenses(monster) } : {}),
    // Kuyruk K73c: kazma hızı (verinin "Hız: Burrow N ft" notundan); yalnız 64+ kuralları okur.
    ...(monsterBurrowFt(monster) ? { burrowFt: monsterBurrowFt(monster) } : {}),
    level: 0,
    spellMod: 0,
    spellSaveDc: null,
    spellAttack: null,
    spellNames: [],
    casterTag: monster.name.toLowerCase(),
    // Görev NEFES-IKI-KIP (171+): nefesin kipleri ayrı girdi, koniler sonda; 170 ve altında yalnız çizgi nefes.
    attacks: kipliSaldirilar(monster.attacks, v).map((a) => ({
      name: a.name,
      bonus: a.bonus,
      damageDice: a.damageDice,
      damageType: a.damageType,
      save: a.save,
      rider: a.rider,
      recharge: a.recharge,
      repeat: a.repeat ?? 1,
      ...(a.bonusAction ? { bonusAction: true } : {}),
      ...(a.buyulu ? { buyulu: true } : {}),
      ranged: a.ranged ?? false,
      ...(a.reachFt !== undefined ? { reachFt: a.reachFt } : {}),
      ...(a.range ? { range: a.range } : {}),
      // Alanlı save saldırısı (nefes, koni, çizgi…; Görev R4).
      ...(a.save && (a.area ?? monsterAttackArea(a.damage)) ? { area: a.area ?? monsterAttackArea(a.damage) } : {}),
      ...kipAlanlari(a),
      ...(v >= METIN_DUZELT2_VERSION ? { ...(a.dostGecici ? { dostGecici: a.dostGecici } : {}), ...(a.tuttugu ? { tuttugu: a.tuttugu } : {}) } : {}),
      text: a.damage,
    })),
    multiattack: monster.multiattack ?? false,
    undeadFortitude: monster.undeadFortitude ?? false,
    regeneration: monster.regeneration ?? 0,
    rechargeUsed: [],
    regenBlocked: false,
    regenPending: false,
    // Görev YENILENME-149 (149+, SRD 5.2.1): 0 HP'den kalkma yalnız listedeki canavarda (Troll, Troll Limb).
    ...(v >= YENILENME_VERSION && monster.regeneration ? { regenSifir: sifirdanKalkar(sablon ?? monster.id) } : {}),
    // Görev YENILENME-151 (151+, SRD 5.2.1): ateş/asidin yenilenmeyi kesmesi de yalnız aynı listede (Troll ailesi).
    ...(v >= YENILENME151_VERSION && monster.regeneration ? { regenAtesAsit: sifirdanKalkar(sablon ?? monster.id) } : {}),
    life: 'alive',
    deathSaves: { successes: 0, failures: 0 },
    weaponOptions: [],
    concentration: null,
    // Kuyruk 43: Legendary Resistance (N/Day) stat bloğundan.
    resources: ((n) => (n > 0 || relentless ? { ...(n > 0 ? { legendaryResistance: n } : {}), ...(relentless ? { relentlessEndurance: 1 } : {}) } : NO_RESOURCES))(Number(/Legendary Resistance \((\d+)\/Day/.exec(monster.traits ?? '')?.[1] ?? 0)),
    // KANCA-122 (122+): `ozel.relentless` savaşta bir kez 0 → 1 HP (Relentless Endurance yolu, `damage-effects.ts`).
    ...(relentless ? { traits: ['relentless-endurance'] } : {}),
    sneakAttackDice: 0,
    sneakTurn: null,
    // Tepkiler (Görev R1): Parry, Protective Magic… (data/monster-reactions.json).
    ...monsterReactionFields(sablon ?? monster.id, sablon ? monster.kapali : undefined),
    size: monster.size ?? 'M',
    proficiency: crProficiency(monster.cr),
  };
  return v >= KOZMIK_VERSION ? kayittanSuzul(kayit, monster.suzulme) : kayit;
}

/** Haritalı savaş seçenekleri: harita, varyant (varsayılan ilki) ve yatay aynalama. */
/**
 * Kuyruk 16 K16B: haritanın hazır yüzeyleri → alanlar. Yüzey türü (`kind`) `data/yuzeyler.json`'dan (DC, ad); kalıcı alan
 * büyüsü (`spell`) büyü verisinden. Hepsi sahipsiz (`casterId: 'harita'`), süresiz ve konsantrasyonsuz; taraf düşman
 * (alan kuralında "düşmanlara" hedeflemesi olan büyüler herkese işler). Bilinmeyen tür/büyü sessizce atlanır.
 */
function presetZones(list: ReadonlyArray<{ kind?: string; spell?: string; hexes: Offset[] }>): SpellZone[] {
  const kinds = (yuzeyler as unknown as { kinds: Record<string, { tr: string; dc: number }> }).kinds;
  const n: Record<string, number> = {};
  return list.flatMap((x): SpellZone[] => {
    if (x.kind && kinds[x.kind]) {
      n[x.kind] = (n[x.kind] ?? 0) + 1;
      const def = kinds[x.kind] as { tr: string; dc: number };
      return [{ id: `surface:${x.kind}:${n[x.kind]}`, spellId: `surface:${x.kind}`, name: def.tr, casterId: 'harita', side: 'enemies', dc: def.dc, slotLevel: 0, hexes: x.hexes, surface: x.kind as SurfaceKind }];
    }
    const sp = x.spell ? spells.find((s) => s.id === x.spell) : undefined;
    if (!sp || !sp.mechanics.zone) return [];
    n[sp.id] = (n[sp.id] ?? 0) + 1;
    return [{ id: `harita:${sp.id}:${n[sp.id]}`, spellId: sp.id, name: sp.name, casterId: 'harita', side: 'enemies', dc: 13, slotLevel: sp.level, hexes: x.hexes }];
  });
}

/** Kuyruk 16 K16E: yeni savaşın kural sürümü (simülasyon eski sürümü ölçmek için değiştirir). */
// Kuyruk 19: değer modül yüklenirken değil ilk kullanımda okunur. `create.ts` içe aktarma döngülerinde (desert, forest,
// wilds, summons…) `ruleVersion.ts`'ten önce değerlendirilebiliyor; `CURRENT_RULES` o an henüz yok (TDZ) ve Game Master
// ekranı açılmıyordu.
let ruleOverride: number | null = null;
export const setDefaultRuleVersion = (v: number): void => { ruleOverride = v === CURRENT_RULES ? null : v; };
export const defaultRuleVersion = (): number => ruleOverride ?? CURRENT_RULES;

export interface MapChoice {
  id: string;
  variantId?: string;
  mirrored?: boolean;
  /** Açılacak isteğe bağlı kurallar (karanlık, masumları koru). */
  options?: string[];
  /** Masumları koru açıksa masum sayısı (kuraldaki en az/en çok aralığına sıkıştırılır). */
  civilians?: number;
  /** Sıkı kural: masumların en az yarısı (haritanın oranı) ölürse düşmanlar kazanır. Varsayılan kapalı. */
  strictObjective?: boolean;
  /** Uyuyan ejderha varyantı: ejderhanın canavar kimliği (kuraldaki `dragons` listesinden). */
  dragon?: string;
  /** Yapay zekâ düşmanlarının ejderhayı uyandırma kipi ve `chance` yüzdesi (varsayılan: varyantın JSON'u). */
  dragonWake?: DragonWakeMode;
  dragonWakeChance?: number;
  /** Masum görünümlerinin karışık atanma tohumu (arayüz rastgele verir; başlangıç olayında saklanır). Varsayılan 1. */
  civilianArtSeed?: number;
  /** Kuyruk 24: Game Master'ın harita mekaniği anahtarları ve parametreleri (`ruleControl.ts`). */
  ruleToggles?: Record<string, boolean>;
  ruleParams?: Record<string, Record<string, number | string>>;
  /** HAVA-H1: Game Master'ın seçtiği hava ("yok" ya da boş: alan yazılmaz). HAVA-H3: 125+ savaşta mekaniği `hava.ts`. */
  weather?: string;
  /** HAVA-H3-EK: kapalı haritada hava Game Master kararıyla tavan altında da işler. */
  weatherIndoor?: boolean;
}

/**
 * Görev D1 (kural sürümü 86): canavar savaşçısını sürümün verisine çeker. Savaşçılar `startBattle`'dan önce kurulur
 * (Game Master ekranı, simülasyon, testler); sürüm < 86 savaşta güncel veriden kurulmuş savaşçının SRD düzeltmesi geçen
 * alanları (tür, değiştiriciler, kurtarmalar, STR puanı, tırmanma değiştiricisi, yüzme hızı, saldırı tekrarı) eski
 * değerlere döner. Alan güncel veriyle aynı değilse (çağrı seçimi, sonradan değişiklik) dokunulmaz; tekrar çağrılabilir.
 */
export function srdD1Revert(c: Combatant, v: number): Combatant {
  if (v >= SRD_D1_VERSION || !c.monsterId || !hasSrdD1(c.monsterId)) return c;
  let m: Monster;
  try { m = getMonster(c.monsterId); } catch { return c; }
  const now = combatantFromMonster(m, { id: c.id, kuralSurumu: SRD_D1_VERSION });
  const old = combatantFromMonster(m, { id: c.id, kuralSurumu: v });
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const out: Combatant = { ...c };
  for (const k of ['creatureType', 'modifiers', 'saves', 'strScore', 'climbMod', 'swimFt'] as const) {
    if (same(c[k], now[k]) && !same(now[k], old[k])) {
      if (old[k] === undefined) delete out[k];
      else (out as unknown as Record<string, unknown>)[k] = old[k];
    }
  }
  if (c.attacks.length === now.attacks.length) {
    out.attacks = c.attacks.map((a, i) => (a.repeat === now.attacks[i]?.repeat && old.attacks[i] && old.attacks[i]!.repeat !== a.repeat ? { ...a, repeat: old.attacks[i]!.repeat } : a));
  }
  return out;
}

/** Görev WS92: canavar saldırılarının hasar zarı savaşın kural sürümündeki veriden (92'de "1d2" → "1" düzeltmesi geri alınır). */
export function ws92DiceRevert(c: Combatant, v: number): Combatant {
  if (v >= WS92_VERSION || !c.monsterId || !hasSrdD1(c.monsterId)) return c;
  let m: Monster;
  try { m = getMonster(c.monsterId); } catch { return c; }
  const old = monsterAt(m, v);
  if (old === m) return c;
  let changed = false;
  const attacks = c.attacks.map((a) => {
    const now = m.attacks.find((x) => x.name === a.name)?.damageDice;
    const was = old.attacks.find((x) => x.name === a.name)?.damageDice;
    if (now === undefined || was === undefined || now === was || a.damageDice !== now) return a;
    changed = true;
    return { ...a, damageDice: was };
  });
  return changed ? { ...c, attacks } : c;
}

/** Korunacak masum (GM yönetir, silahsız, eylem yapmaz). Değerler haritanın `objective` kuralından. */
/** Görev B94 (A2): `combatantFromSheet`'in save'lere yazdığı kendi aura bonusunu çıkarır (işaret `auraOwnLive`). */
export function unbakeOwnAura(c: Combatant): Combatant {
  if (!c.traits?.includes('aura-of-protection') || c.auraOwnLive) return c;
  const b = Math.max(1, c.modifiers.cha);
  return { ...c, auraOwnLive: true, saves: Object.fromEntries(Object.entries(c.saves).map(([k, v]) => [k, v - b])) as Combatant['saves'] };
}

/** Görev V2-HARITA B2: masum hızı veride ft (`speedFt`); eski altıgen anahtarı (`speedHexes`) da okunur (varsayılan 30 ft). */
export function civilianCombatant(index: number, stats: { hp: number; ac: number; speedFt?: number; speedHexes?: number }, gorselId = defaultCivilianLook(index)): Combatant {
  const look = civilianLook(gorselId);
  return {
    id: `masum${index}`, name: `Masum ${index}`, avatar: { src: look?.image ?? 'avatars/masum.webp', bg: '#8a7a4a', label: 'M' },
    ...(look ? { gorselId: look.id } : {}),
    side: 'party', ownerId: null, civilian: true, ac: stats.ac, hp: stats.hp, maxHp: stats.hp, speed: dataFt(stats, 'speedFt', 'speedHexes') ?? 30,
    initiativeBonus: 0, initiative: 0, height: 0, pos: null, movementUsed: 0, fly: 0, strScore: 10, run: null, hidden: null,
    stealthDisadvantage: false, darkvision: 0, heavyArmor: false, mapStatus: FRESH_MAP_STATUS, economy: FRESH_ECONOMY,
    attacksPerAction: 1, bonusActions: [], conditions: [],
    modifiers: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 }, saves: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
    skills: {}, climbMod: 0, spellSlots: [0, 0, 0, 0, 0, 0, 0, 0, 0], resistances: [], immunities: [], vulnerabilities: [],
    packTactics: false, level: 0, spellMod: 0, spellSaveDc: null, spellAttack: null, spellNames: [], casterTag: 'civilian',
    attacks: [], multiattack: false, undeadFortitude: false, regeneration: 0, rechargeUsed: [], regenBlocked: false,
    regenPending: false, life: 'alive', deathSaves: { successes: 0, failures: 0 }, weaponOptions: [],
    concentration: null, resources: NO_RESOURCES, sneakAttackDice: 0, sneakTurn: null, size: 'M', proficiency: 2,
  };
}

/**
 * Herkes için initiative atar, sıralar ve ilk durumu "battle_started" olayı olarak döndürür.
 * Harita verilirse savaş kurulum aşamasında başlar ve ortam haritadan gelir.
 */
/** Kuyruk 43: Gargantuan'ın 19 altıgeni yalnızca orta/geniş haritada (en az 21×11; V2-HARITA B3: fiziksel sınır, 3 ft'te 35×18). */
/** Görev V2-HARITA B2: çok altıgen varsayılan açık mı (`data/ayak-izi.json` `cokAltigenVarsayilan`; 5 ft haritada hayır). */
export const multiHexDefault = (hexFeet: number | undefined): boolean => hexFeet !== undefined && (ayakIzi.cokAltigenVarsayilan as number[]).includes(hexFeet);

export function multiHexWide(map: { tiles?: string[] }, hexFeet: number | undefined): boolean {
  return gargantuanFits({ cols: map.tiles?.[0]?.length ?? 0, rows: map.tiles?.length ?? 0 }, { hexFeet });
}

/**
 * Harita durumunun başlangıcı (savaş başı; Kuyruk 18 H4: kat değişiminde yeni katın haritası da buradan, aynı Game Master
 * anahtarlarıyla).
 */
export function buildMapState(m: ReturnType<typeof getMap>, variantId: string, toggles: Record<string, boolean>, params?: Record<string, Record<string, unknown>>,
  options?: string[], surum?: number, /** DERINLIKLER-BAGLA: savaş bayrakları (bayraklı nesneler). */ flags: readonly string[] = []): MapState {
  // DERINLIKLER-BAGLA: bayrağı olan savaşta bayraklı kapının altıgeni geçit (`o`) olur (haritada duvar; bayraksız hiç açılmaz).
  const opened = m.objects.filter((o) => o.bayrak && flags.includes(o.bayrak));
  const tiles = opened.length ? m.tiles.map((row, r) => [...row].map((ch, c) => (opened.some((o) => o.at.col === c && o.at.row === r) ? 'o' : ch)).join('')) : [...m.tiles];
  return {
    id: m.id, variantId, mirrored: m.mirrored, tiles,
    ...(m.izgara === 2 ? { izgara: 2 as const } : {}),
    // LAV-GOLU-153: dondurulmuş eski hâli olan haritanın güncel hâli (153+ savaşında `getMap` bunu verir).
    ...(m.haritaSurum !== undefined ? { haritaSurum: m.haritaSurum } : {}),
    ...(options && options.length > 0 ? { options: [...options] } : {}),
    // Görev K13B: sefer haritasının ev kuralları (Klasik haritada yok).
    ...(m.seferKurallari.length ? { seferKurallari: [...m.seferKurallari] } : {}),
    // Görev S2: hazır nesneler (kimlik tür + sıra; HP veriden).
    ...(m.objects.length ? { objects: presetObjects(m.objects, flags) } : {}),
    // Kuyruk 16 K16B: hazır yüzeyler (yalnızca `surfaces` alanı olan haritada; eski haritalarda alan yok).
    ...(m.surfaces?.length ? { zones: presetZones(m.surfaces) } : {}),
    // Kuyruk 24: Game Master'ın mekanik anahtarları/parametreleri (yalnızca varsayılandan farklılar).
    // KARAR101: varsayılan savaşın kural sürümüne göre (`acikSurum`).
    ...controlState(m.id, variantId, toggles, params as never, surum),
    // Kuyruk 26: yükseklik katmanı (yalnızca katmanlı haritada; eski haritalarda alan yok).
    ...(m.heights ? { heights: m.heights.map((row) => [...row]) } : {}),
    ...(m.ramps?.length ? { ramps: m.ramps.map((h) => `${h.col},${h.row}`) } : {}),
    ...(m.dikRampa?.length ? { dikRampa: m.dikRampa.map((h) => `${h.col},${h.row}`) } : {}),
  };
}

export function startBattle(
  id: string,
  environmentId: string,
  participants: Combatant[],
  rng: Rng,
  opts: { map?: MapChoice; diceMode?: DiceMode; multiHex?: boolean; /** Kuyruk K58 G5: yapay zekâ zorluğu (kayıtta). */ yz?: BattleState['yz']; yuzeyEtkilesimi?: boolean; kuralSurumu?: number; houseRules?: Record<string, boolean>; goals?: Goals | null; groupStates?: Record<string, { state?: GroupState; links?: string[] }>;
    /** Kuyruk KQ3 NA1: Taşıma yükü oda kuralı (nesne ağırlığı sınırı; kapalı ya da yoksa sınır yok). */ tasima?: 'off' | 'srd' | 'tiered';
    /** Kuyruk 31: Serüven savaşı: bitince keşfe devam ve çıkış altıgenleri. */ explore?: { exits: Offset[] };
    /** HARITA-HEDEF: seçilen önerinin nesneleri (haritanın nesnelerine eklenir; başlangıç durumunun içinde, replay aynı). */ ekNesneler?: Parameters<typeof presetObjects>[0];
    /** DERINLIKLER-BAGLA: yolculuk/Serüven bayrakları savaş başında (bayraklı nesne ve `floorLink`; olayın içinde, replay aynı). */ flags?: string[] } = {},
): { state: BattleState; events: BattleEvent[] } {
  let map: MapState | undefined;
  let env = environmentId;
  let goals: Goals | undefined = opts.goals ?? undefined;
  let groups: SleepGroup[] | undefined;
  // Görev V2-HARITA B: haritanın altıgen genişliği (yalnız 5'ten farklıysa durumda).
  let hexFeet: number | undefined;
  // Eski kimlik ya da bilinmeyen harita/varyant çökmez, varsayılana düşer.
  if (opts.map) opts = { ...opts, map: { ...opts.map, ...resolveMapChoice(opts.map.id, opts.map.variantId) } };
  if (opts.map) {
    // Kuyruk 19 (-2): aynalama yalnızca kural sürümü < 16 savaşlarda (eski sim/test kurulumları); yeni savaş aynalanmaz.
    // Eski aynalı kayıtlar başlangıç olayındaki zeminle oynar, buraya gelmez.
    const mirrored = (opts.kuralSurumu ?? defaultRuleVersion()) < 16 && (opts.map.mirrored ?? false);
    const m = getMap(opts.map.id, { mirrored, izgara: izgaraSurumu(opts.kuralSurumu ?? defaultRuleVersion()), surum: opts.kuralSurumu ?? defaultRuleVersion(), ...(opts.map.variantId ? { variantId: opts.map.variantId } : {}) });
    const variant = opts.map.variantId ? m.variants.find((v) => v.id === opts.map?.variantId) : m.variants[0];
    if (!variant) throw new Error(`Harita varyantı bulunamadı: "${opts.map.variantId ?? ''}"`);
    map = buildMapState(m, variant.id, opts.map.ruleToggles ?? defaultRuleToggles(), opts.map.ruleParams, opts.map.options, opts.kuralSurumu ?? defaultRuleVersion(), opts.flags ?? []);
    if (opts.ekNesneler?.length) map = { ...map, objects: [...(map.objects ?? []), ...presetObjects(opts.ekNesneler)] };
    if (opts.map.weather && opts.map.weather !== 'yok') {
      map.weather = opts.map.weather;
      if (opts.map.weatherIndoor) map.weatherIndoor = true;
    }
    env = environmentFor(m, variant.id);
    // PR-B3: haritanın altıgen genişliği yalnız 133+ savaşta (132 ve altı 5 ft).
    hexFeet = hexV2On({ kuralSurumu: opts.kuralSurumu ?? defaultRuleVersion() }) ? m.hexFeet : undefined;
    if (opts.goals === undefined && m.goals) goals = goalsFromData(m.goals);
    groups = groupsFrom(m.groups, opts.groupStates);
    const objective = variant.rules.find((r) => r.id === 'objective');
    if (objective && map.options?.includes('objective')) {
      const c = objective.civilians as { min: number; max: number; default?: number; hp: number; ac: number; speedFt?: number; speedHexes?: number };
      const n = Math.min(c.max, Math.max(c.min, Math.round(opts.map.civilians ?? c.default ?? c.min)));
      // 0 masum: kural açık olsa da masum ve sayaç yok.
      if (n > 0) {
        // Görünümler tohumla karışık (savaşın kendi zarlarını tüketmez); 8'den fazla masumda sıra yeniden başlar.
        // GM kurulumda değiştirebilir (`choose_civilian_art`).
        const seed = opts.map.civilianArtSeed ?? 1;
        participants = [...participants, ...Array.from({ length: n }, (_, i) => civilianCombatant(i + 1, c, defaultCivilianLook(i + 1, seed)))];
        map.objective = {
          total: n, needed: Math.ceil(n * (objective.minSurvivorsRatio as number)),
          ...(opts.map.strictObjective ? { strict: true } : {}),
        };
      }
    }
    // Uyuyan ejderha (`sleepingDragon`): düşman tarafına uyur halde eklenir; yeri kuralın `at`ı.
    const sleeping = variant.rules.find((r) => r.id === 'sleepingDragon');
    if (sleeping) {
      const allowed = (sleeping.dragons as string[] | undefined) ?? [String(sleeping.dragon)];
      const pick = opts.map.dragon && allowed.includes(opts.map.dragon) ? opts.map.dragon : String(sleeping.dragon);
      const mon = getMonster(pick);
      participants = [...participants, {
        ...combatantFromMonster(mon, { id: DRAGON_ID, name: mon.name }),
        asleep: true,
      }];
      const pct = opts.map.dragonWakeChance ?? (typeof sleeping.chancePct === 'number' ? sleeping.chancePct : 2);
      map.dragon = {
        id: DRAGON_ID, mode: opts.map.dragonWake ?? ((sleeping.dragonWake as DragonWakeMode | undefined) ?? 'never'),
        chancePct: Math.max(0, Math.min(100, Math.round(pct))),
      };
    }
  }
  // Remarkable Athlete (Champion; Görev F): inisiyatifte avantaj.
  const rules = opts.kuralSurumu ?? defaultRuleVersion();
  // Görev D1: sürüm < 86 savaşta canavarlar SRD düzeltmesi öncesi veriyle (eski kayıt/simülasyon aynı).
  if (rules < SRD_D1_VERSION) participants = participants.map((p) => srdD1Revert(p, rules));
  // Görev WS92: 92'de düzeltilen saldırı zarı (sabit 1 hasar) daha eski kural sürümüyle başlayan savaşta eski değerle.
  if (rules < WS92_VERSION) participants = participants.map((p) => ws92DiceRevert(p, rules));
  // Görev NEFES-IKI-KIP: 170 ve altı savaşta yalnız çizgi nefes (koni kipi, ortak şarj ve 171 saldırıları yok); METIN-DUZELT PR C: 202
  // ve altında sütun kipi yok.
  if (rules < METIN_DUZELT3_VERSION) participants = participants.map((p) => nefesKipRevert(p, rules));
  // Görev B94 (A2, sürüm 94+): Aura of Protection'ın Paladin'e kendi bonusu sheet'ten çıkar, aura yolundan (`auraSaveOf`)
  // gelir: Incapacitated/0 HP iken sürmez (SRD 5.2.1 s. 55).
  if (rules >= B94_VERSION) participants = participants.map(unbakeOwnAura);
  // Görev B95-B (97+): durum görmeyen sınıf yardımcıları (Relentless Rage…) için savaşçı işareti.
  if (rules >= SINIF97_VERSION) participants = participants.map((p) => ({ ...p, sinif97: true }));
  // KAPSAM103 (103+): durum görmeyen sınıf yardımcıları (Empowered Evocation, Gift of the Depths) için savaşçı işareti.
  if (rules >= KAPSAM103_VERSION) participants = participants.map((p) => ({ ...p, k103: true }));
  // Görev BECERI-SRD: 143 ve altı savaşta yetkinsiz beceri listesi taşınmaz (Reliable Talent eski kuralla).
  if (rules < BECERI_SRD_VERSION) participants = participants.map((p) => (p.nonProfSkills ? (({ nonProfSkills: _n, ...rest }) => rest)(p) : p));
  // Görev CANAVAR-ESYA PR 2: 207 ve altı savaşta dolu yuva tablosu taşınmaz (eşya yuvayı eski kuralla verir).
  if (rules < YUVA_IADE_VERSION) participants = participants.map((p) => (p.yuvaTam ? (({ yuvaTam: _y, ...rest }) => rest)(p) : p));
  // Görev ELDIVEN-AILESI: 233 ve altı savaşta eldivenin bonusu ve taşı yok.
  if (rules < ELDIVEN_VERSION) participants = participants.map(eldivensiz);
  // Görev PAKET-DUZELT-155: paket ilkellerinin sürüm katmanı (`s155`; 155+ ilkele yazılır, altında atılır).
  participants = participants.map((p) => paket155(p, rules));
  // Görev KATALOG-F0: 106 ve altı savaşta yarı can fazı bloğu taşınmaz (eski kurallar aynen).
  if (rules < FAZ2_VERSION) participants = participants.map((p) => (p.faz2 ? (({ faz2: _f, ...rest }) => rest)(p) : p));
  // Görev BOSS-ATOLYESI: 123 ve altı savaşta fazlar ve iki savunma taşınmaz (eski kurallar aynen).
  if (rules < BOSS_ATOLYE_VERSION) participants = participants.map(stripBossGuards);
  // Görev TE99 (99+, SRD 5.2.1 s. 90 Two-Handed): kalkan takılıyken iki elli silah seçeneği saldırı listesinden çıkar
  // (yapay zekâ, fırsat saldırısı, Hazırla aynı listeden); arayüz nedeniyle gösterir (`shieldBlocked`).
  // Görev TE99: eşya bonusu bağı (`te99Alt`) sürüme göre; Javelin of Lightning (99+) Javelin seçeneğine Lightning türü.
  // Görev KARAR104 (A10, 104+): silah eşyası bonusu yalnız bağlı silaha (`k104Alt`); isabet ekleri `k104` işaretiyle (`itemHitsFor`).
  participants = participants.map((p) => !p.weaponOptions.some((o) => o.te99Alt || o.k104Alt) ? p
    : { ...p, weaponOptions: p.weaponOptions.map(({ te99Alt, k104Alt, ...o }) => (rules >= KARAR104_VERSION && k104Alt ? k104Alt : rules >= TE99_VERSION && te99Alt ? te99Alt : o)) });
  if (rules >= KARAR104_VERSION) participants = participants.map((p) => ({ ...p, k104: true }));
  // KARAR101: kalkan tak/çıkar yalnız 101+ savaşta (eski savaşta alan yok: durum eskisiyle aynı).
  if (rules < KARAR101_VERSION) participants = participants.map((p) => { if (p.shieldAc === undefined) return p; const { shieldAc: _s, ...rest } = p; return rest; });
  // KARAR101 (101+; SRD 5.2.1 s. 85 Stone's Endurance "When you take damage, you can take a Reaction"): her hasarda tepki
  // (`damageEffects`); isabet tepkisi yolundan çıkar.
  if (rules >= KARAR101_VERSION) participants = participants.map((p) => !p.reactions?.some((r) => r.id === STONE_ID) ? p
    : { ...p, reactions: p.reactions.map((r) => (r.id === STONE_ID ? { ...r, anyDamage: true } : r)) });
  if (rules >= TE99_VERSION) participants = participants.map((p) => {
    const swap = (p.itemHits ?? []).filter((h) => h.replaceType && h.weaponId);
    if (swap.length) p = { ...p, weaponOptions: p.weaponOptions.map((o) => { const h = swap.find((x) => (x.bound !== undefined ? x.bound : x.weaponId) === o.weaponId); return h ? { ...o, altDamageType: h.type } : o; }) };
    const blocked = p.weaponOptions.filter((o) => o.shieldBusy);
    return blocked.length ? { ...p, weaponOptions: p.weaponOptions.filter((o) => !o.shieldBusy), shieldBlocked: blocked } : p;
  });
  // KANCA-122 (A1c, 122+): eşyanın zorunlu türü (`onHit.forceType`): bağlı silahın (yoksa `weaponId`) seçeneklerinde hasar türü o,
  // tür seçeneği (`altDamageType`, TE99 `replaceType`) kalkar; 121 ve altı en iyi tür karşılaştırması aynen.
  if (rules >= KANCA122_VERSION) participants = participants.map((p) => {
    const force = (p.itemHits ?? []).filter((h) => h.forceType);
    if (!force.length) return p;
    // Görev SILAH-AILELERI (154+): Pact of the Blade'in tür seçeneği (`altDamageTypes`) de kalkar (taşlı Pakt Kılıcı: bütün hasar taşın türünde).
    const forced = (o: AttackOption) => { const h = force.find((x) => !!o.weaponId && (x.bound !== undefined ? x.bound : x.weaponId) === o.weaponId); if (!h) return o; const { altDamageType: _a, ...rest } = o;
      if (rules >= SILAH_AILE_VERSION) delete (rest as { altDamageTypes?: string[] }).altDamageTypes;
      return { ...rest, damageType: h.forceType as string }; };
    return { ...p, weaponOptions: p.weaponOptions.map(forced), ...(p.shieldBlocked ? { shieldBlocked: p.shieldBlocked.map(forced) } : {}) };
  });
  // Görev B94 (sürüm 94+, SRD 5.2.1 s. 46 Natural Recovery: "a spell … from your Circle Spells feature"): seçili arazinin dışındaki
  // daire büyüleri slotsuz yapılmaz. 93 ve altı savaşta eski liste (`freeSpellsPre94` geri eklenir).
  participants = participants.map((p) => {
    if (!p.freeSpellsPre94) return p;
    const { freeSpellsPre94: old, ...rest } = p;
    return rules >= B94_VERSION ? rest as Combatant : { ...rest, freeSpells: { ...old, ...(p.freeSpells ?? {}) } } as Combatant;
  });
  // Görev ASTROLOG-BURC (231+): Koç inisiyatif bonusu ve Boğa geçici canı.
  participants = participants.map((p) => burcBaslat(p, rules));
  const rolled = participants.map((p) => {
    const tag = rollTag(rng, { kind: 'initiative', by: p.id, bonus: p.initiativeBonus });
    // Kuyruk 17 H: inisiyatif atılırken Incapacitated olan dezavantajlı atar (SRD 5.2.1 Incapacitated "Surprised");
    // avantajla birlikte birbirini götürür. Durumsuz yaratıkta zar sayısı eskisiyle aynı (eski senaryolar bit bit aynı).
    // Kuyruk 16 K16E (kural sürümü 2): inisiyatif atılırken Invisible olan avantajlı atar (SRD 5.2.1 Invisible "Surprise").
    // Kuyruk 39: Feral Instinct (Barbarian 7) aynı kanca.
    const adv = p.traits?.includes('remarkable-athlete') === true || p.traits?.includes('feral-instinct') === true || (rules >= 2 && p.conditions.includes('Invisible'))
      // Kuyruk 19 (Rod of Alertness, Sentinel Shield, Weapon of Warning): inisiyatif avantajı (`srdK19`).
      || (p.traits?.includes('initiative-advantage') === true && !!globalRule({ map, kuralSurumu: rules } as unknown as BattleState, 'srdK19'))
      // Kuyruk P9: ek paket `zarEtkisi.inisiyatifAvantaji` (sürüm 38+).
      || (rules >= 38 && paketInitAdv(p));
    // Görev TE99 (sürüm 99+, SRD 5.2.1 s. 13 inisiyatif DEX kontrolü; s. 92 Armor Training "any D20 Test that involves …
    // Dexterity"): DEX kontrol dezavantajı (eğitimsiz zırh, ağır yük) inisiyatifte de.
    // Görev YAKINDA-SIFIR Tur 5 (136+, Elixir of Vigilance): baskına uğramaz (Incapacitated başlasa da dezavantaj yok).
    const dis = (isIncapacitated(p.conditions) && !(rules >= YAKINDA_VERSION && (p.effects ?? []).some((e) => e.noSurprise136))) || (rules >= TE99_VERSION && (p.effects ?? []).some((e) => e.checkDis?.includes('dex')));
    const d = adv !== dis ? rollD20(adv ? 'advantage' : 'disadvantage', tag).kept : rollDie(20, tag);
    // Bitkinlik (Görev S1): inisiyatif DEX kontrolü, −2 × seviye.
    // Kuyruk AS1b (sürüm 71): iç mekân haritasında alt soyun inisiyatif farkı.
    return { ...p, initiative: d + p.initiativeBonus + soyInitMod(p, { kuralSurumu: rules, map }) - exhaustionD20Penalty(p.exhaustion) };
  });
  // Aynı toplamda, listede önce gelen önce oynar (sıralama kararlıdır).
  // Görev KATALOG-GUC-TAM (109+): Hunter Soul Bond (bağlı yaratık Avcı'nın ardına).
  const sorted = soulBondSetup({ kuralSurumu: rules }, [...rolled].sort((a, b) => b.initiative - a.initiative));
  const combatants: Record<string, Combatant> = {};
  for (const c of sorted) combatants[c.id] = c;
  const state: BattleState = {
    id,
    environmentId: env,
    status: map ? 'setup' : 'active',
    ...(map ? { map } : {}),
    round: 1,
    order: sorted.map((c) => c.id),
    turnIndex: 0,
    combatants,
    ...(opts.diceMode && opts.diceMode !== 'auto' ? { diceMode: opts.diceMode } : {}),
    ...(opts.explore ? { explore: opts.explore } : {}),
    ...(opts.flags?.length ? { flags: [...opts.flags] } : {}),
    ...(opts.yz ? { yz: opts.yz } : {}),
    ...(hexFeet !== undefined && hexFeet !== HEX_FEET_DEFAULT ? { hexFeet } : {}),
    ...((opts.multiHex ?? multiHexDefault(hexFeet)) && map ? { multiHex: true, ...(multiHexWide(map, hexFeet) ? {} : { multiHexMax: 'H' as const }) } : {}),
    // Görev Y1: yüzey etkileşimi varsayılan açık; yalnızca kapatılınca yazılır.
    ...(opts.yuzeyEtkilesimi === false ? { yuzeyEtkilesimi: false } : {}),
    // Kuyruk 16 K16E: kural sürümü (1 yazılmaz: eski durumla bit bit aynı).
    ...(rules >= 2 ? { kuralSurumu: rules } : {}),
    // Görev K13B: Game Master'ın kurulumda seçtiği ev kuralları.
    ...(opts.houseRules ? { houseRules: { ...opts.houseRules } } : {}),
    // Görev S3: hedefler: Game Master'ın listesi (null = hedefsiz), yoksa haritanın hazır hedefleri.
    ...(goals ? { goals } : {}),
    ...(opts.tasima ? { tasima: opts.tasima } : {}),
    // Görev S4: uyuyan/habersiz gruplar (üyeler savaş başında, `groups_formed`).
    ...(groups ? { groups } : {}),
  };
  // Kuyruk 24: Orman mekaniklerinin savaş başı kısmı (alarm grupları, kütük siperi, nehir; kural sürümü 3 ve Game Master anahtarı).
  // Kuyruk K48: Moral tam modu (ev kuralı + sürüm 20): karakterlere havuz; kapalıysa kayıtlı Moral alanı silinir.
  const built = syncBurc(kendiMerkezliDugmeler(withPaket(withImza(withKaradul(withMorale(withSoy(withYurt(withCelestial(stripItemsWhenOff(map ? applyForestStart(state) : state))))))))));
  // Mekanik matris (sürüm 83+): durum bilmeyen save yolları için sürüm işareti baştan (sonra `syncAuras` korur; replay aynı).
  const m83 = matrisOn(built);
  const g96 = genel96On(built);
  const t99 = te99On(built);
  // Görev HEROIC-INSPIRATION-TAM (112+): oyuncu karakterleri (kâğıttan; canavar ve çağrı değil) Heroic Inspiration'ı işaretsiz kullanır.
  const h112 = heroic112On(built);
  // METIN-DUZELT PR C (203+): kurtarma avantajı Legendary Resistance'tan önce sayılır.
  const v203 = metinDuzelt3On(built);
  const final = m83 || g96 ? { ...built, combatants: Object.fromEntries(Object.entries(built.combatants).map(([k, c]) => [k, { ...c, ...(m83 ? { srd83: true as const } : {}), ...(g96 ? { srd96: true as const } : {}), ...(t99 ? { te99: true as const } : {}), ...(v203 && lrSonraOf(c) ? { lrSonra: true as const } : {}),
    ...(h112 && c.raceId && !c.monsterId && !c.summon && !c.civilian ? { hi112: true as const } : {}) }])) } : built;
  // Görev SAKATLIK-S1 (111+, ev kuralı `sakatlik`): parti kâğıtlarına sakatlanabilir işareti (kapalıyken durum aynen).
  // Görev YOLDAS-SAVAS: yoldaşın kayıtlı kalan hakları (kurulum hakları doldurduktan sonra).
  const marked = yoldaslariBaslat(withSakatlikMarks(final));
  return { state: marked, events: [{ type: 'battle_started', state: marked }] };
}

/**
 * Görev B93: `spellPicks` içinde `fromBook: true` olan seçimler (Spell Mastery, Signature Spells): büyü kitabındaki (eski
 * kayıtta hazırlananlar) seçilen büyü her zaman hazır. Seçim yoksa ya da kitapta değilse eklenmez (kaynak hazırlanandan seçer).
 */
/** Görev B93: SRD kaydında Ritual etiketi olan büyü (veride `srd: "spells:<kimlik>"`). */
function srdRitual(name: string): boolean {
  const id = spells.find((x) => x.name === name)?.srd?.replace(/^spells:/, '');
  return !!id && !!(srdSpells.spells as Array<{ id: string; ritual?: boolean }>).find((x) => x.id === id)?.ritual;
}

export function bookPicks(sheet: CharacterSheet): string[] {
  const out: string[] = [];
  const book = new Set([...(sheet.spellbook ?? []), ...(sheet.spellNames ?? [])]);
  for (const f of gainedFeatures(sheet.classId, sheet.level, sheet.subclassId)) {
    for (const p of f.mechanic?.spellPicks ?? []) {
      if (!p.fromBook || sheet.level < (p.minClassLevel ?? 1)) continue;
      const chosen = sheet.featureChoices?.[`${f.key}/${p.slot}`];
      const sp = chosen ? spells.find((x) => x.name === chosen) : undefined;
      if (sp && book.has(sp.name) && sp.level === p.level && sp.classes.includes(p.cls ?? 'Wiz') && (!p.castingTime || sp.castingTime === p.castingTime) && !out.includes(sp.name)) out.push(sp.name);
    }
  }
  return out;
}

/** Kuyruk 19 (görev 3): `spellPicks` içinde `all: true` olan seçimler (Mystic Arcanum): seviye eşiğine ulaşılmışsa seçilen ya da ilk uygun büyü. */
function arcanumPicks(sheet: CharacterSheet): string[] {
  const out: string[] = [];
  for (const f of gainedFeatures(sheet.classId, sheet.level, sheet.subclassId)) {
    for (const p of f.mechanic?.spellPicks ?? []) {
      if (!p.all || sheet.level < (p.minClassLevel ?? 1)) continue;
      const chosen = sheet.featureChoices?.[`${f.key}/${p.slot}`];
      const pool = spells.filter((x) => x.level === p.level && x.classes.includes(p.cls ?? 'Wiz'));
      const pick = pool.find((x) => x.name === chosen) ?? pool.find((x) => !x.mechanics.offCombat);
      if (pick && !out.includes(pick.name)) out.push(pick.name);
    }
  }
  return out;
}


/** YAKINDA-SIFIR Tur 4: yan el seçeneğinin hasarına artı yetenek değiştiricisi (yalnız "XdY±N" biçiminde; eksi değiştirici eklenmez). */
function withOffhandMod136(o: AttackOption): AttackOption {
  const m = /^(\d+d\d+)([+-]\d+)?$/.exec(o.damage);
  const mod = o.abilityMod ?? 0;
  if (!m || mod <= 0) return o;
  const flat = Number(m[2] ?? 0) + mod;
  return { ...o, damage: `${m[1]}${flat > 0 ? '+' : ''}${flat === 0 ? '' : flat}` };
}

/**
 * Görev YAKINDA-SIFIR (136+): eşya silahının özellik değişimi (`silahOzelligi`; bağlı silahın seçeneklerine, sürüm seçenekleri dahil):
 * yetenek (Finesse benzeri strDex, strInt, büyü yeteneği ya da sabit), hasar türü, Heavy yok, erişim. Yetenek değişiminde saldırı
 * bonusu ve hasar sabiti farkla güncellenir.
 */
/** Görev BUMERANG PR 1 (147+): bağlı silahın menzilli (atış) seçeneğine bumerang kuralı (sürüm seçenekleri dahil). */
function withBumerang(o: AttackOption, list: Array<{ silah: string | null | undefined; bekleme: number }>): AttackOption {
  const hit = o.weaponId && !o.spell ? list.find((x) => x.silah === o.weaponId) : undefined;
  if (!hit) return o;
  const one = (opt: AttackOption): AttackOption => (opt.ranged ? { ...opt, bumerang: { bekleme: hit.bekleme } } : opt);
  return { ...one(o), ...(o.te99Alt ? { te99Alt: one(o.te99Alt) } : {}), ...(o.k104Alt ? { k104Alt: one(o.k104Alt) } : {}) };
}

/** METIN-DUZELT PR B (201+): bağlı silahın kritik aralığı, 5 ft içindeki düşmanın dezavantajı olmaması, ustalığı, eşya bonusu. */
function withSilahEk(o: AttackOption, list: Array<NonNullable<Item['silahEk']> & { silah: string }>): AttackOption {
  return list.filter((x) => x.silah === o.weaponId && !o.spell).reduce((q, x) => ({
    ...(x.bonus ? withWeaponBonus(q, x.bonus) : q),
    ...(x.kritik ? { critOn: Math.min(q.critOn ?? 20, x.kritik) } : {}),
    ...(x.yakinDezYok && q.ranged ? { noAdjacentDis: true } : {}),
    ...(x.ustalik && q.mastery && masteryWorks(x.ustalik as MasteryId) ? { mastery: x.ustalik as MasteryId } : {}),
  }), o);
}

function withWeaponProps136(o: AttackOption, c: Combatant, list: Array<{ silah: string | null | undefined; props: WeaponProps136 }>): AttackOption {
  if (!o.weaponId || o.weaponId === 'unarmed-strike' || o.spell) return o;
  const hits = list.filter((x) => x.silah === undefined ? false : x.silah === o.weaponId);
  if (!hits.length) return o;
  const one = (opt: AttackOption): AttackOption => {
    let out = { ...opt };
    for (const { props } of hits) {
      if (props.yetenek && out.abilityMod !== undefined) {
        const m = c.modifiers;
        const pick: Record<string, number> = { strDex: Math.max(m.str, m.dex), strInt: Math.max(m.str, m.int), buyu: Math.max(m.int, m.wis, m.cha),
          str: m.str, dex: m.dex, int: m.int, wis: m.wis, cha: m.cha };
        const next0 = pick[props.yetenek] ?? out.abilityMod;
        // Kargış Bağı (CHA): eşyanın verdiği seçenek daha düşükse CHA kalır.
        const next = out.ability === 'cha' ? Math.max(next0, out.abilityMod) : next0;
        const delta = next - out.abilityMod;
        if (delta !== 0) {
          const mm = /^(.*?)([+-]\d+)?$/.exec(out.damage);
          const head = mm?.[1] ?? out.damage;
          const k = Number(mm?.[2] ?? 0) + delta;
          const damage = /^\s*-?\d+\s*$/.test(out.damage) ? out.damage : k === 0 ? head : `${head}${k > 0 ? '+' : ''}${k}`;
          out = { ...out, attackBonus: out.attackBonus + delta, damage, abilityMod: next, ...(props.yetenek === 'strDex' ? { finesse: true, ability: m.str >= m.dex ? 'str' as const : 'dex' as const } : {}) };
        }
        if (props.yetenek === 'strDex') out = { ...out, finesse: true };
      }
      if (props.hasarTuru) out = { ...out, damageType: props.hasarTuru };
      if (props.agirYok && out.heavyDis) { const { heavyDis: _h, ...rest } = out; out = rest; }
      if (props.erisimFt && !out.ranged) out = { ...out, reachFt: props.erisimFt };
      // Kilit turu (136): hasar zarı (iki elle tutulan seçenekte `zarIkiEl`), ustalık (karakter bu silahta ustalık seçtiyse),
      // Light, Two-Handed (iki el: Great Weapon Fighting zarı ve kalkan kuralı taban silahınki), menzil.
      const die = out.twoHands && props.zarIkiEl ? props.zarIkiEl : props.zar;
      if (die) {
        const swap = (d: string | undefined) => (d ? d.replace(/^\s*\d+d\d+/, die) : d);
        out = { ...out, damage: swap(out.damage) as string, ...(out.weaponDamage ? { weaponDamage: swap(out.weaponDamage) } : {}) };
      }
      if (props.ustalik && out.mastery && masteryWorks(props.ustalik as MasteryId)) out = { ...out, mastery: props.ustalik as MasteryId };
      if (props.ustalikSec && out.mastery) out = { ...out, masterySec: props.ustalikSec as MasteryId[] };
      if (props.hafif) out = { ...out, light: true };
      if (props.ikiEl && !out.ranged) out = { ...out, twoHands: true };
      if (props.menzil && out.ranged) out = { ...out, range: props.menzil };
    }
    return out;
  };
  const base = one(o);
  return { ...base, ...(o.te99Alt ? { te99Alt: one(o.te99Alt) } : {}), ...(o.k104Alt ? { k104Alt: one(o.k104Alt) } : {}) };
}
